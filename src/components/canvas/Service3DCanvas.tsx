import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality, QualityTier } from '../../hooks/useQuality';
import { SERVICES_DATA } from '../../data/wonderpopData';
import { ServiceModelMesh } from './ServiceModels';
import { sceneBridge } from './sceneBridge';
import { perfStats } from './perfStats';
import { Move3D } from 'lucide-react';

interface Service3DCanvasProps {
  activeIndex: number;
  isSectionVisible: boolean;
}

export const Service3DCanvas: React.FC<Service3DCanvasProps> = ({
  activeIndex,
  isSectionVisible,
}) => {
  const { quality, dpr, stepDown, forceLite, isTouch } = useQuality();
  const [tabVisible, setTabVisible] = useState(true);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // On touch devices or LOW tier, disable drag-rotate so vertical scroll is never hijacked
  const allowDrag = !isTouch && quality !== 'low';

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!allowDrag) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    sceneBridge.isDragging = true;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!allowDrag || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    sceneBridge.dragRotY = Math.max(-0.95, Math.min(0.95, dx * 0.009));
    sceneBridge.dragRotX = Math.max(-0.45, Math.min(0.45, dy * 0.005));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    sceneBridge.isDragging = false;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: 'pan-y' }}
      className={`relative w-full h-full flex items-center justify-center select-none ${
        allowDrag ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        dpr={dpr}
        frameloop={!tabVisible || !isSectionVisible ? 'never' : 'demand'}
        gl={{
          antialias: quality === 'high',
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = 'pan-y';
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              forceLite();
            },
            false
          );
        }}
      >
        <PerformanceMonitor bounds={() => [50, 60]} onDecline={() => stepDown()} />
        <ServicesSceneInner
          activeIndex={activeIndex}
          quality={quality}
          isTouch={isTouch}
          isSectionVisible={isSectionVisible}
        />
      </Canvas>

      {/* Drag to explore pill centered below model */}
      {allowDrag && (
        <div className="absolute bottom-1 sm:bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/15 flex items-center gap-2 pointer-events-none select-none text-white/90 shadow-md z-20">
          <Move3D size={14} className="text-[#FF6B4A]" />
          <span className="text-xs font-semibold tracking-wider uppercase">Drag to explore</span>
        </div>
      )}
    </div>
  );
};

const ServicesSceneInner: React.FC<{
  activeIndex: number;
  quality: QualityTier;
  isTouch: boolean;
  isSectionVisible: boolean;
}> = ({ activeIndex, quality, isTouch, isSectionVisible }) => {
  const { gl, invalidate } = useThree();
  const { reportFrameDelta } = useQuality();
  const stageRef = useRef<THREE.Group>(null);
  const currentRef = useRef<THREE.Group>(null);
  const nextRef = useRef<THREE.Group>(null);

  const isHigh = quality === 'high';
  const isLow = quality === 'low';

  // Only build CURRENT and NEXT service models
  const nextIndex = (activeIndex + 1) % SERVICES_DATA.length;
  const currentService = SERVICES_DATA[activeIndex];
  const nextService = SERVICES_DATA[nextIndex];

  // Drive demand frameloop smoothly while section is visible
  useEffect(() => {
    if (!isSectionVisible) return;
    let rafId = 0;
    const tick = () => {
      invalidate();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSectionVisible, invalidate]);

  // Reset spin/scale entrance on activeIndex change
  useEffect(() => {
    if (currentRef.current) {
      currentRef.current.scale.setScalar(0.35);
      currentRef.current.rotation.y = -Math.PI * 0.65;
    }
    invalidate();
  }, [activeIndex, invalidate]);

  useFrame((state, delta) => {
    // Update ?debug=1 perf stats & live FPS downgrade check (zero React state updates)
    reportFrameDelta(delta);
    if (delta > 0 && delta < 0.25) {
      const instantFps = 1 / delta;
      perfStats.fps = perfStats.fps * 0.9 + instantFps * 0.1;
      perfStats.frameTimeMs = perfStats.frameTimeMs * 0.9 + delta * 1000 * 0.1;
    }
    perfStats.drawCalls = gl.info.render.calls;
    perfStats.triangles = gl.info.render.triangles;
    perfStats.geometries = gl.info.memory.geometries;
    perfStats.textures = gl.info.memory.textures;

    const stage = stageRef.current;
    if (!stage) return;

    if (!sceneBridge.isDragging) {
      sceneBridge.dragRotX = THREE.MathUtils.damp(sceneBridge.dragRotX, 0, 4, delta);
      sceneBridge.dragRotY = THREE.MathUtils.damp(sceneBridge.dragRotY, 0, 4, delta);
    }

    const cursorTiltY = isTouch || isLow ? 0 : sceneBridge.pointerX * 0.32;
    const cursorTiltX = isTouch || isLow ? 0 : sceneBridge.pointerY * 0.18;
    const t = state.clock.getElapsedTime();

    stage.position.y = Math.sin(t * 1.35) * 0.11;
    stage.rotation.y = THREE.MathUtils.damp(
      stage.rotation.y,
      sceneBridge.dragRotY + cursorTiltY + Math.sin(t * 0.6) * 0.25,
      6,
      delta
    );
    stage.rotation.x = THREE.MathUtils.damp(
      stage.rotation.x,
      sceneBridge.dragRotX + cursorTiltX,
      6,
      delta
    );

    if (currentRef.current) {
      currentRef.current.scale.x = THREE.MathUtils.damp(currentRef.current.scale.x, 1, 6, delta);
      currentRef.current.scale.y = THREE.MathUtils.damp(currentRef.current.scale.y, 1, 6, delta);
      currentRef.current.scale.z = THREE.MathUtils.damp(currentRef.current.scale.z, 1, 6, delta);
      currentRef.current.rotation.y = THREE.MathUtils.damp(currentRef.current.rotation.y, 0, 5.5, delta);
    }
  });

  const particleCount = isHigh ? 150 : quality === 'medium' ? 60 : 15;

  return (
    <>
      {/* At most 3 lights */}
      <ambientLight intensity={isLow ? 1.15 : 0.85} />
      <directionalLight position={[4, 6, 6]} intensity={1.35} />
      <directionalLight position={[-5, 3, 4]} color="#FF6B4A" intensity={1.5} />

      {/* Environment map ONLY on HIGH tier */}
      {isHigh && <Environment preset="city" />}

      {/* One THREE.Points particle object, count by tier */}
      <ServicePoints count={particleCount} />

      {/* Build ONLY CURRENT and NEXT models */}
      <group ref={stageRef}>
        <group ref={currentRef} key={`cur-${currentService.id}`}>
          <ServiceModelMesh
            type={currentService.modelType}
            primary={currentService.color}
            accent={currentService.accentColor}
            quality={quality}
          />
        </group>

        {/* Pre-mounted NEXT model (hidden until active) */}
        <group ref={nextRef} key={`nxt-${nextService.id}`} visible={false}>
          <ServiceModelMesh
            type={nextService.modelType}
            primary={nextService.color}
            accent={nextService.accentColor}
            quality={quality}
          />
        </group>
      </group>
    </>
  );
};

const ServicePoints: React.FC<{ count: number }> = ({ count }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 9;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 7;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1.5;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.04;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#FFFFFF" transparent opacity={0.45} sizeAttenuation />
    </points>
  );
};
