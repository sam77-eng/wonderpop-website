import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality, QualityTier } from '../../hooks/useQuality';
import { SERVICES_DATA } from '../../data/wonderpopData';
import { ServiceModelMesh } from './ServiceModels';
import { sceneBridge } from './sceneBridge';
import { Move3D } from 'lucide-react';

interface Service3DCanvasProps {
  activeIndex: number;
  isSectionVisible: boolean;
}

export const Service3DCanvas: React.FC<Service3DCanvasProps> = ({
  activeIndex,
  isSectionVisible,
}) => {
  const { quality, stepDown, isTouch } = useQuality();
  const [tabVisible, setTabVisible] = useState(true);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    sceneBridge.isDragging = true;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    sceneBridge.dragRotY = Math.max(-0.95, Math.min(0.95, dx * 0.009));
    sceneBridge.dragRotX = Math.max(-0.45, Math.min(0.45, dy * 0.005));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    sceneBridge.isDragging = false;
  };

  const dpr: [number, number] =
    quality === 'high' ? [1, 1.5] : quality === 'medium' ? [1, 1] : [0.75, 1];

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
    >
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        dpr={dpr}
        frameloop={
          !tabVisible || !isSectionVisible
            ? 'never'
            : quality === 'low'
            ? 'demand'
            : 'always'
        }
        gl={{
          antialias: quality === 'high',
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = 'pan-y';
        }}
      >
        <PerformanceMonitor bounds={() => [45, 60]} onDecline={() => stepDown()} />
        <ServicesSceneInner activeIndex={activeIndex} quality={quality} isTouch={isTouch} />
      </Canvas>

      {/* Drag to explore pill centered cleanly below model */}
      <div className="absolute bottom-1 sm:bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center gap-2 pointer-events-none select-none text-white/90 shadow-md z-20">
        <Move3D size={14} className="text-[#FF6B4A] animate-pulse" />
        <span className="text-xs font-semibold tracking-wider uppercase">Drag to explore</span>
      </div>
    </div>
  );
};

const ServicesSceneInner: React.FC<{
  activeIndex: number;
  quality: QualityTier;
  isTouch: boolean;
}> = ({ activeIndex, quality, isTouch }) => {
  const { gl, scene, camera, invalidate } = useThree();
  const stageRef = useRef<THREE.Group>(null);
  const modelRefs = useRef<(THREE.Group | null)[]>([]);
  const isLow = quality === 'low';

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore
      }
    }, 100);
    return () => clearTimeout(id);
  }, [gl, scene, camera]);

  useEffect(() => {
    if (isLow) invalidate();
  }, [activeIndex, isLow, invalidate]);

  useFrame((state, delta) => {
    const stage = stageRef.current;
    if (!stage) return;

    if (!sceneBridge.isDragging) {
      sceneBridge.dragRotX = THREE.MathUtils.damp(sceneBridge.dragRotX, 0, 4, delta);
      sceneBridge.dragRotY = THREE.MathUtils.damp(sceneBridge.dragRotY, 0, 4, delta);
    }

    const cursorTiltY = isTouch || isLow ? 0 : sceneBridge.pointerX * 0.35;
    const cursorTiltX = isTouch || isLow ? 0 : sceneBridge.pointerY * 0.2;
    const idleFloatY = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.12;

    stage.position.y = idleFloatY;
    stage.rotation.y = THREE.MathUtils.damp(
      stage.rotation.y,
      sceneBridge.dragRotY + cursorTiltY + Math.sin(state.clock.getElapsedTime() * 0.65) * 0.25,
      6,
      delta
    );
    stage.rotation.x = THREE.MathUtils.damp(
      stage.rotation.x,
      sceneBridge.dragRotX + cursorTiltX,
      6,
      delta
    );

    for (let i = 0; i < SERVICES_DATA.length; i++) {
      const grp = modelRefs.current[i];
      if (!grp) continue;
      const isAct = i === activeIndex;

      if (isAct) {
        grp.visible = true;
        grp.scale.x = THREE.MathUtils.damp(grp.scale.x, 1, 5.5, delta);
        grp.scale.y = THREE.MathUtils.damp(grp.scale.y, 1, 5.5, delta);
        grp.scale.z = THREE.MathUtils.damp(grp.scale.z, 1, 5.5, delta);
        grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, 0, 5, delta);
      } else {
        grp.scale.x = THREE.MathUtils.damp(grp.scale.x, 0, 7, delta);
        grp.scale.y = THREE.MathUtils.damp(grp.scale.y, 0, 7, delta);
        grp.scale.z = THREE.MathUtils.damp(grp.scale.z, 0, 7, delta);
        grp.rotation.y = THREE.MathUtils.damp(grp.rotation.y, Math.PI * 0.75, 7, delta);
        if (grp.scale.x < 0.03) {
          grp.visible = false;
        }
      }
    }
  });

  return (
    <>
      <ambientLight intensity={isLow ? 1.15 : 0.85} />
      <directionalLight position={[4, 6, 6]} intensity={1.4} />
      {!isLow && (
        <>
          <directionalLight position={[-5, 3, 4]} color="#FF6B4A" intensity={1.6} />
          <directionalLight position={[4, -4, -3]} color="#7C5CFF" intensity={1.8} />
          <Environment preset="city" />
          <ServiceBurstParticles activeIndex={activeIndex} />
        </>
      )}

      <group ref={stageRef}>
        {SERVICES_DATA.map((service, idx) => (
          <group
            key={service.id}
            ref={(el) => (modelRefs.current[idx] = el)}
            visible={idx === 0}
            scale={idx === 0 ? [1, 1, 1] : [0, 0, 0]}
          >
            <ServiceModelMesh
              type={service.modelType}
              primary={service.color}
              accent={service.accentColor}
              quality={quality}
            />
          </group>
        ))}
      </group>
    </>
  );
};

const ServiceBurstParticles: React.FC<{ activeIndex: number }> = ({ activeIndex }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const burstRef = useRef(0);

  useEffect(() => {
    burstRef.current = 1;
  }, [activeIndex]);

  const seeds = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const theta = (i / 36) * Math.PI * 2;
        const phi = Math.acos(2 * ((i * 7) % 36) / 36 - 1);
        return {
          dx: Math.sin(phi) * Math.cos(theta),
          dy: Math.sin(phi) * Math.sin(theta),
          dz: Math.cos(phi),
        };
      }),
    []
  );

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    burstRef.current = THREE.MathUtils.damp(burstRef.current, 0, 3.8, delta);
    const spread = (1 - burstRef.current) * 2.6;
    const s = burstRef.current * 0.055;

    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i];
      dummy.position.set(p.dx * spread, p.dy * spread, p.dz * spread);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, seeds.length]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} />
    </instancedMesh>
  );
};
