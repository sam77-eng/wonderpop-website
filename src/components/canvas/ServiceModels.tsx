import React, { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { QualityTier } from '../../hooks/useQuality';

interface ModelProps {
  type: string;
  primary: string;
  accent: string;
  quality: QualityTier;
}

export const ServiceModelMesh: React.FC<ModelProps> = ({ type, primary, accent, quality }) => {
  const isHigh = quality === 'high';
  const isLow = quality === 'low';
  const smoothness = isLow ? 1 : 2;

  const mats = useMemo(() => {
    const pCol = new THREE.Color(primary);
    const aCol = new THREE.Color(accent);

    if (isHigh) {
      return {
        primary: new THREE.MeshPhysicalMaterial({ color: pCol, metalness: 0.65, roughness: 0.18, clearcoat: 0.85 }),
        accent: new THREE.MeshPhysicalMaterial({ color: aCol, metalness: 0.72, roughness: 0.16, clearcoat: 0.75 }),
        slate: new THREE.MeshPhysicalMaterial({ color: '#2B2252', metalness: 0.5, roughness: 0.24, clearcoat: 0.5 }),
        white: new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', metalness: 0.8, roughness: 0.1, clearcoat: 0.9 }),
        glass: new THREE.MeshPhysicalMaterial({
          color: '#E6F4FF',
          transmission: 0.7,
          roughness: 0.08,
          transparent: true,
          opacity: 0.7,
        }),
        yellow: new THREE.MeshPhysicalMaterial({ color: '#FFD23F', metalness: 0.55, roughness: 0.2 }),
        pink: new THREE.MeshPhysicalMaterial({ color: '#FF9BD0', metalness: 0.55, roughness: 0.2 }),
        teal: new THREE.MeshPhysicalMaterial({ color: '#2EC4B6', metalness: 0.55, roughness: 0.2 }),
        ring: new THREE.MeshBasicMaterial({ color: pCol, transparent: true, opacity: 0.45 }),
      };
    }

    // Medium & Low: standard materials (no transmission, no clearcoat); Low adds flatShading
    return {
      primary: new THREE.MeshStandardMaterial({ color: pCol, metalness: 0.35, roughness: 0.35, flatShading: isLow }),
      accent: new THREE.MeshStandardMaterial({ color: aCol, metalness: 0.35, roughness: 0.35, flatShading: isLow }),
      slate: new THREE.MeshStandardMaterial({ color: '#2B2252', metalness: 0.25, roughness: 0.45, flatShading: isLow }),
      white: new THREE.MeshStandardMaterial({ color: '#FFFFFF', metalness: 0.3, roughness: 0.3, flatShading: isLow }),
      glass: new THREE.MeshStandardMaterial({ color: '#A6D8FF', roughness: 0.25, transparent: true, opacity: 0.65 }),
      yellow: new THREE.MeshStandardMaterial({ color: '#FFD23F', roughness: 0.35, flatShading: isLow }),
      pink: new THREE.MeshStandardMaterial({ color: '#FF9BD0', roughness: 0.35, flatShading: isLow }),
      teal: new THREE.MeshStandardMaterial({ color: '#2EC4B6', roughness: 0.35, flatShading: isLow }),
      ring: new THREE.MeshBasicMaterial({ color: pCol, transparent: true, opacity: 0.4 }),
    };
  }, [primary, accent, isHigh, isLow]);

  // Dispose materials when this model unmounts (Current + Next strategy)
  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const seg = isHigh ? 24 : isLow ? 12 : 18;

  return (
    <group>
      {renderModelGeometry(type, mats, smoothness, seg, isLow)}

      {/* Soft Glow Ring Under Model */}
      <mesh position={[0, -1.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.035, 10, seg]} />
        <primitive object={mats.ring} attach="material" />
      </mesh>

      {/* Small Orbiting Satellite Shapes (High & Medium only) */}
      {!isLow && (
        <group>
          <mesh position={[1.95, 0.9, 0.4]}>
            <octahedronGeometry args={[0.16, 0]} />
            <primitive object={mats.accent} attach="material" />
          </mesh>
          <mesh position={[-1.85, -0.7, 0.5]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            <primitive object={mats.yellow} attach="material" />
          </mesh>
        </group>
      )}
    </group>
  );
};

function renderModelGeometry(
  type: string,
  m: Record<string, THREE.Material>,
  smoothness: number,
  seg: number,
  isLow: boolean
) {
  switch (type) {
    case 'techSolutions':
      return (
        <group>
          <RoundedBox args={[1.4, 1.4, 1.4]} radius={0.22} smoothness={smoothness}>
            <primitive object={m.primary} attach="material" />
          </RoundedBox>
          <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
            <torusGeometry args={[1.75, 0.08, 10, seg]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <mesh rotation={[-Math.PI / 4, Math.PI / 3, 0]}>
            <torusGeometry args={[2.1, 0.05, 10, seg]} />
            <primitive object={m.white} attach="material" />
          </mesh>
        </group>
      );

    case 'webDesign':
      return (
        <group>
          <RoundedBox args={[2.6, 1.85, 0.18]} radius={0.14} smoothness={smoothness}>
            <primitive object={m.slate} attach="material" />
          </RoundedBox>
          <RoundedBox args={[2.4, 0.3, 0.06]} radius={0.05} smoothness={1} position={[0, 0.65, 0.1]}>
            <primitive object={m.primary} attach="material" />
          </RoundedBox>
          <RoundedBox args={[1.5, 0.85, 0.12]} radius={0.08} smoothness={smoothness} position={[0.3, -0.15, 0.16]}>
            <primitive object={m.accent} attach="material" />
          </RoundedBox>
          <RoundedBox args={[0.65, 0.85, 0.1]} radius={0.08} smoothness={1} position={[-0.85, -0.15, 0.15]}>
            <primitive object={m.yellow} attach="material" />
          </RoundedBox>
        </group>
      );

    case 'webDev':
      return (
        <group>
          <RoundedBox args={[1.55, 1.55, 1.55]} radius={0.2} smoothness={smoothness}>
            <primitive object={m.primary} attach="material" />
          </RoundedBox>
          <RoundedBox args={[2.1, 0.24, 2.1]} radius={0.06} smoothness={1} position={[0, 0.2, 0]}>
            <primitive object={m.accent} attach="material" />
          </RoundedBox>
          <RoundedBox args={[0.24, 2.1, 2.1]} radius={0.06} smoothness={1}>
            <primitive object={m.white} attach="material" />
          </RoundedBox>
        </group>
      );

    case 'appDev':
      return (
        <group>
          <RoundedBox args={[1.55, 2.75, 0.18]} radius={0.18} smoothness={smoothness}>
            <primitive object={m.slate} attach="material" />
          </RoundedBox>
          <RoundedBox args={[1.38, 2.5, 0.06]} radius={0.14} smoothness={smoothness} position={[0, 0, 0.09]}>
            <primitive object={m.primary} attach="material" />
          </RoundedBox>
          {[-0.36, 0.36].map((x, xi) =>
            [-0.55, 0.05, 0.65].map((y, yi) => (
              <RoundedBox
                key={`${xi}-${yi}`}
                args={[0.36, 0.36, 0.07]}
                radius={0.08}
                smoothness={1}
                position={[x, y, 0.14]}
              >
                <primitive object={yi === 0 ? m.accent : yi === 1 ? m.yellow : m.pink} attach="material" />
              </RoundedBox>
            ))
          )}
        </group>
      );

    case 'fullStack':
      return (
        <group>
          {[-0.85, 0, 0.85].map((y, idx) => (
            <RoundedBox key={idx} args={[2.1, 0.38, 1.5]} radius={0.1} smoothness={smoothness} position={[0, y, 0]}>
              <primitive object={idx === 1 ? m.accent : m.primary} attach="material" />
            </RoundedBox>
          ))}
        </group>
      );

    case 'uiux':
      return (
        <group>
          <mesh>
            <sphereGeometry args={[1.15, seg, seg]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.65, 0.08, 10, seg]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <mesh rotation={[0, Math.PI / 3, 0]}>
            <torusGeometry args={[1.95, 0.06, 10, seg]} />
            <primitive object={m.yellow} attach="material" />
          </mesh>
        </group>
      );

    case 'graphicDesign':
      return (
        <group rotation={[0, 0, -Math.PI / 4]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.12, 0.5, 1.7, seg]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          <mesh position={[0, -0.75, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.5, 0.85, seg]} />
            <primitive object={m.white} attach="material" />
          </mesh>
          <mesh position={[0.2, 0.25, 0]}>
            <torusKnotGeometry args={[0.85, 0.14, isLow ? 20 : 32, 8]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    case 'socialMedia':
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[1.2, isLow ? 0 : 1]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          {[0, 1, 2].map((i) => {
            const angle = (i * Math.PI * 2) / 3;
            return (
              <RoundedBox
                key={i}
                args={[0.45, 0.45, 0.2]}
                radius={0.1}
                smoothness={1}
                position={[Math.cos(angle) * 1.8, Math.sin(angle) * 0.7, Math.sin(angle) * 1.2]}
              >
                <primitive object={i === 0 ? m.accent : i === 1 ? m.pink : m.yellow} attach="material" />
              </RoundedBox>
            );
          })}
        </group>
      );

    case 'metaAds':
      return (
        <group rotation={[0, 0, -Math.PI / 4]}>
          <mesh rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[1.1, 2.0, seg]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          <mesh position={[-0.4, -0.55, 0]} rotation={[0, 0, 0.6]}>
            <cylinderGeometry args={[0.14, 0.14, 0.85, 12]} />
            <primitive object={m.white} attach="material" />
          </mesh>
          {[1.4, 1.9].map((r, i) => (
            <mesh key={i} position={[0, 0.85 + i * 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r * 0.4, 0.06, 10, seg, Math.PI]} />
              <primitive object={m.accent} attach="material" />
            </mesh>
          ))}
        </group>
      );

    case 'googleAds':
      return (
        <group>
          <mesh>
            <torusGeometry args={[1.2, 0.14, 12, seg]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          <mesh>
            <circleGeometry args={[1.1, seg]} />
            <primitive object={m.glass} attach="material" />
          </mesh>
          <mesh position={[1.05, -1.05, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <cylinderGeometry args={[0.11, 0.11, 1.2, 12]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <mesh position={[0, 0, -0.18]}>
            <torusGeometry args={[0.6, 0.08, 10, seg]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    case 'seo':
      return (
        <group>
          <mesh position={[-0.15, 0.15, 0]}>
            <torusGeometry args={[1.15, 0.12, 12, seg]} />
            <primitive object={m.teal} attach="material" />
          </mesh>
          <mesh position={[-0.15, 0.15, 0]}>
            <circleGeometry args={[1.05, seg]} />
            <primitive object={m.glass} attach="material" />
          </mesh>
          <mesh position={[0.85, -0.85, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <cylinderGeometry args={[0.1, 0.1, 1.15, 12]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <group position={[-0.15, 0.05, 0.08]}>
            <RoundedBox args={[0.18, 0.45, 0.16]} radius={0.04} smoothness={1} position={[-0.36, -0.35, 0]}>
              <primitive object={m.teal} attach="material" />
            </RoundedBox>
            <RoundedBox args={[0.18, 0.75, 0.16]} radius={0.04} smoothness={1} position={[-0.12, -0.2, 0]}>
              <primitive object={m.yellow} attach="material" />
            </RoundedBox>
            <RoundedBox args={[0.18, 1.1, 0.16]} radius={0.04} smoothness={1} position={[0.12, -0.025, 0]}>
              <primitive object={m.accent} attach="material" />
            </RoundedBox>
            <RoundedBox args={[0.18, 1.4, 0.16]} radius={0.04} smoothness={1} position={[0.36, 0.12, 0]}>
              <primitive object={m.primary} attach="material" />
            </RoundedBox>
          </group>
        </group>
      );

    case 'branding':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[1.5, 0]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]}>
            <torusKnotGeometry args={[1.2, 0.11, isLow ? 20 : 32, 8, 2, 3]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
        </group>
      );

    case 'videoEditing':
      return (
        <group>
          <RoundedBox args={[2.2, 1.5, 0.18]} radius={0.08} smoothness={smoothness}>
            <primitive object={m.slate} attach="material" />
          </RoundedBox>
          <RoundedBox args={[2.2, 0.34, 0.2]} radius={0.06} smoothness={1} position={[0.1, 0.84, 0.05]} rotation={[0, 0, 0.2]}>
            <primitive object={m.primary} attach="material" />
          </RoundedBox>
          {[-0.75, -0.25, 0.25, 0.75].map((sx, idx) => (
            <mesh key={idx} position={[sx + 0.1, 0.84 + sx * 0.04, 0.16]} rotation={[0, 0, 0.6]}>
              <boxGeometry args={[0.14, 0.3, 0.02]} />
              <primitive object={m.white} attach="material" />
            </mesh>
          ))}
          {[-0.6, 0.6].map((rx, idx) => (
            <mesh key={idx} position={[rx, -0.2, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.22, 16]} />
              <primitive object={m.accent} attach="material" />
            </mesh>
          ))}
        </group>
      );

    case 'photography':
      return (
        <group>
          <RoundedBox args={[2.2, 1.45, 0.9]} radius={0.14} smoothness={smoothness}>
            <primitive object={m.primary} attach="material" />
          </RoundedBox>
          <mesh position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.65, 0.65, 0.75, seg]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <mesh position={[0, 0, 1.04]}>
            <circleGeometry args={[0.58, seg]} />
            <primitive object={m.glass} attach="material" />
          </mesh>
          <RoundedBox args={[0.55, 0.32, 0.45]} radius={0.06} smoothness={1} position={[0, 0.88, 0]}>
            <primitive object={m.yellow} attach="material" />
          </RoundedBox>
        </group>
      );

    case 'contentCreation':
    default:
      return (
        <group rotation={[0, 0, Math.PI / 4]}>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, 2.4, 12]} />
            <primitive object={m.accent} attach="material" />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <dodecahedronGeometry args={[0.6, 0]} />
            <primitive object={m.primary} attach="material" />
          </mesh>
          <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.48, 0.06, 10, seg]} />
            <primitive object={m.yellow} attach="material" />
          </mesh>
        </group>
      );
  }
}
