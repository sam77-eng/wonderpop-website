import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality, QualityTier } from '../../hooks/useQuality';
import { sceneBridge } from './sceneBridge';

const BRAND_COLORS = ['#4B2DB8', '#FF6B4A', '#2EC4B6', '#FFD23F', '#FF9BD0', '#7C5CFF'];

export const Ambient3DCanvas: React.FC<{ pausedByServices?: boolean }> = ({
  pausedByServices = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { quality, dpr, stepDown, isTouch } = useQuality();
  const [isVisible, setIsVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setIsVisible(entries[0].isIntersecting),
      { threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // LITE tier uses zero WebGL
  if (quality === 'lite') return null;

  const active = tabVisible && isVisible && !pausedByServices;

  return (
    <div
      ref={containerRef}
      className="sticky top-0 h-[100svh] w-full pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 9.5], fov: 45 }}
        dpr={dpr}
        frameloop={!active ? 'never' : 'demand'}
        gl={{
          antialias: quality === 'high',
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <PerformanceMonitor bounds={() => [50, 60]} onDecline={() => stepDown()} />
        <AmbientSceneContents quality={quality} isTouch={isTouch} active={active} />
      </Canvas>
    </div>
  );
};

const AmbientSceneContents: React.FC<{
  quality: QualityTier;
  isTouch: boolean;
  active: boolean;
}> = ({ quality, isTouch, active }) => {
  const { size, invalidate } = useThree();
  const isHigh = quality === 'high';
  const isLow = quality === 'low';
  const isMobile = size.width < 768;

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    const tick = () => {
      invalidate();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, invalidate]);

  useFrame((state, delta) => {
    const targetX = isTouch || isLow ? 0 : sceneBridge.pointerX * 0.2;
    const targetY = isTouch || isLow ? 0 : -sceneBridge.pointerY * 0.14;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 4, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 4, delta);
    state.camera.lookAt(0, 0, 0);
  });

  const particleCount = isHigh ? 90 : quality === 'medium' ? 40 : 0;

  return (
    <>
      <ambientLight intensity={isLow ? 1.1 : 0.85} />
      <directionalLight position={[4, 6, 6]} intensity={1.3} />
      <directionalLight position={[-5, 3, 4]} color="#FF6B4A" intensity={1.4} />
      {isHigh && <Environment preset="city" />}

      <MarginShapes quality={quality} isMobile={isMobile} />
      {particleCount > 0 && <AmbientPoints count={particleCount} />}
    </>
  );
};

const MarginShapes: React.FC<{ quality: QualityTier; isMobile: boolean }> = ({
  quality,
  isMobile,
}) => {
  const groupRefs = useRef<(THREE.Mesh | null)[]>([]);
  const isHigh = quality === 'high';
  const isLow = quality === 'low';
  const count = isLow ? (isMobile ? 4 : 6) : isMobile ? 6 : 10;

  const { geometries, materials, seeds } = useMemo(() => {
    const geos = [
      new THREE.IcosahedronGeometry(0.4, 0),
      new THREE.TorusGeometry(0.35, 0.11, 10, 18),
      new THREE.OctahedronGeometry(0.38, 0),
      new THREE.TorusKnotGeometry(0.28, 0.08, 24, 8),
      new THREE.SphereGeometry(0.28, 12, 12),
    ];

    const mats = BRAND_COLORS.map((c) =>
      isHigh
        ? new THREE.MeshPhysicalMaterial({
            color: c,
            roughness: 0.22,
            metalness: 0.45,
            clearcoat: 0.7,
            transparent: true,
            opacity: 0.52,
          })
        : new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.4,
            metalness: 0.25,
            flatShading: isLow,
            transparent: true,
            opacity: 0.5,
          })
    );

    const s = Array.from({ length: 10 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      marginX: (i % 2 === 0 ? -1 : 1) * (5.2 + (i % 3) * 0.7),
      marginY: ((i % 5) - 2) * 1.25,
      speed: 0.35 + (i % 4) * 0.12,
      scale: 0.5 + (i % 3) * 0.14,
    }));

    return { geometries: geos, materials: mats, seeds: s };
  }, [isHigh, isLow]);

  useEffect(() => {
    return () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const mesh = groupRefs.current[i];
      if (!mesh) continue;
      const seed = seeds[i];

      const targetX = isMobile ? seed.side * 2.6 : seed.marginX;
      const targetY = seed.marginY + Math.sin(t * seed.speed + i) * 0.3;
      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, 5, delta);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, targetY, 5, delta);
      mesh.position.z = -2.2 - (i % 3) * 0.6;
      mesh.rotation.x += delta * seed.speed * 0.55;
      mesh.rotation.y += delta * seed.speed * 0.75;
      mesh.scale.setScalar(seed.scale);
    }
  });

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => (groupRefs.current[i] = el)}
          geometry={geometries[i % geometries.length]}
          material={materials[i % materials.length]}
        />
      ))}
    </group>
  );
};

const AmbientPoints: React.FC<{ count: number }> = ({ count }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 13;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 2] = -2 - Math.random() * 2;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.025;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#7C5CFF" transparent opacity={0.35} sizeAttenuation />
    </points>
  );
};
