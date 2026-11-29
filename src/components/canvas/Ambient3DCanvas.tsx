import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useQuality, QualityTier } from '../../hooks/useQuality';
import { sceneBridge } from './sceneBridge';

const BRAND_COLORS = ['#4B2DB8', '#FF6B4A', '#2EC4B6', '#FFD23F', '#FF9BD0', '#7C5CFF'];

export const Ambient3DCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { quality, stepDown, isTouch } = useQuality();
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

  const dpr: [number, number] =
    quality === 'high' ? [1, 1.5] : quality === 'medium' ? [1, 1] : [0.75, 1];

  return (
    <div
      ref={containerRef}
      className="sticky top-0 h-[100vh] w-full pointer-events-none z-0 select-none"
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 9.5], fov: 45 }}
        dpr={dpr}
        frameloop={!tabVisible || !isVisible ? 'never' : quality === 'low' ? 'demand' : 'always'}
        gl={{
          antialias: quality === 'high',
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <PerformanceMonitor bounds={() => [45, 60]} onDecline={() => stepDown()} />
        <AmbientSceneContents quality={quality} isTouch={isTouch} />
      </Canvas>
    </div>
  );
};

const AmbientSceneContents: React.FC<{ quality: QualityTier; isTouch: boolean }> = ({
  quality,
  isTouch,
}) => {
  const { size, invalidate } = useThree();
  const isLow = quality === 'low';
  const isMobile = size.width < 768;

  useEffect(() => {
    if (!isLow) return;
    const trigger = () => invalidate();
    window.addEventListener('pointermove', trigger, { passive: true });
    window.addEventListener('scroll', trigger, { passive: true });
    return () => {
      window.removeEventListener('pointermove', trigger);
      window.removeEventListener('scroll', trigger);
    };
  }, [isLow, invalidate]);

  useFrame((state, delta) => {
    const targetX = isTouch ? 0 : sceneBridge.pointerX * 0.22;
    const targetY = isTouch ? 0 : -sceneBridge.pointerY * 0.14;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 4, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 4, delta);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={isLow ? 1.1 : 0.85} />
      <directionalLight position={[4, 6, 6]} intensity={1.3} />
      {!isLow && (
        <>
          <directionalLight position={[-5, 3, 4]} color="#FF6B4A" intensity={1.5} />
          <Environment preset="city" />
        </>
      )}

      <MarginShapes quality={quality} isMobile={isMobile} />
      {!isLow && <AmbientDust count={quality === 'high' ? 75 : 35} />}
    </>
  );
};

const MarginShapes: React.FC<{ quality: QualityTier; isMobile: boolean }> = ({
  quality,
  isMobile,
}) => {
  const groupRefs = useRef<(THREE.Mesh | null)[]>([]);
  const count = quality === 'low' ? (isMobile ? 4 : 6) : isMobile ? 6 : 10;

  const { geometries, materials, seeds } = useMemo(() => {
    const geos = [
      new THREE.IcosahedronGeometry(0.42, 0),
      new THREE.TorusGeometry(0.36, 0.12, 12, 24),
      new THREE.OctahedronGeometry(0.4, 0),
      new THREE.TorusKnotGeometry(0.3, 0.09, 36, 10),
      new THREE.SphereGeometry(0.3, 16, 16),
    ];

    const mats = BRAND_COLORS.map((c) =>
      quality === 'low'
        ? new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.4,
            metalness: 0.2,
            transparent: true,
            opacity: 0.5,
          })
        : new THREE.MeshPhysicalMaterial({
            color: c,
            roughness: 0.22,
            metalness: 0.45,
            clearcoat: 0.7,
            transparent: true,
            opacity: 0.52,
          })
    );

    const s = Array.from({ length: 10 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      marginX: (i % 2 === 0 ? -1 : 1) * (4.5 + (i % 3) * 0.85),
      marginY: ((i % 5) - 2) * 1.25,
      speed: 0.35 + (i % 4) * 0.12,
      scale: 0.55 + (i % 3) * 0.16,
    }));

    return { geometries: geos, materials: mats, seeds: s };
  }, [quality]);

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

      const targetX = isMobile ? seed.side * 2.35 : seed.marginX;
      const targetY = seed.marginY + Math.sin(t * seed.speed + i) * 0.32;
      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, 5, delta);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, targetY, 5, delta);
      mesh.position.z = -1.6 - (i % 3) * 0.6;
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

const AmbientDust: React.FC<{ count: number }> = ({ count }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 13,
        y: (Math.random() - 0.5) * 8,
        z: -2 - Math.random() * 2,
        speed: 0.2 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        scale: 0.018 + (i % 3) * 0.01,
      })),
    [count]
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.18,
        p.y + Math.cos(t * p.speed + p.phase) * 0.18,
        p.z
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#7C5CFF" transparent opacity={0.35} />
    </instancedMesh>
  );
};
