import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  createLoftedGeometry,
  createSculptedMuscleGeometry,
  FOREARM_PROFILE,
  HEAD_PROFILE,
  SHIN_PROFILE,
  THIGH_PROFILE,
  TORSO_PROFILE,
  UPPER_ARM_PROFILE,
} from './anatomyGeometry';
import { getMuscleById } from '../data/workbookData';

interface MuscleSpec {
  muscleId: string;
  label: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  dims: [number, number, number]; // lengthY, widthX, depthZ
  taperTop?: number;
  taperBottom?: number;
  curveX?: number;
  curveZ?: number;
  mirrorX?: boolean;
  showLabelOnSide?: 'front' | 'back';
}

/**
 * Anatomically seated muscle pads hugging the lofted athletic mannequin silhouette.
 */
const MUSCLE_SPECS: MuscleSpec[] = [
  // Chest (upper, middle, outer pectoral contours)
  { muscleId: 'chest-upper', label: 'Upper Chest', position: [0.135, 0.87, 0.125], rotation: [0.22, 0.16, -0.2], dims: [0.13, 0.145, 0.08], taperTop: 0.72, taperBottom: 0.92, curveZ: -0.02, mirrorX: true },
  { muscleId: 'chest-middle', label: 'Chest', position: [0.145, 0.74, 0.138], rotation: [0.06, 0.22, 0.02], dims: [0.155, 0.155, 0.09], taperTop: 0.95, taperBottom: 0.8, curveZ: -0.025, mirrorX: true, showLabelOnSide: 'front' },
  { muscleId: 'chest-overall', label: 'Outer Chest', position: [0.22, 0.70, 0.105], rotation: [0.05, 0.65, 0.08], dims: [0.15, 0.09, 0.07], taperTop: 0.75, taperBottom: 0.65, mirrorX: true },

  // Shoulders (3-head deltoid cap wrapping the glenohumeral joint)
  { muscleId: 'delts-front', label: 'Front Delts', position: [0.355, 0.90, 0.062], rotation: [0.1, 0.35, -0.18], dims: [0.19, 0.095, 0.08], taperTop: 0.95, taperBottom: 0.45, mirrorX: true },
  { muscleId: 'delts-side', label: 'Shoulders', position: [0.40, 0.90, 0.0], rotation: [0, Math.PI / 2, -0.12], dims: [0.22, 0.115, 0.085], taperTop: 0.92, taperBottom: 0.42, mirrorX: true, showLabelOnSide: 'front' },
  { muscleId: 'delts-rear', label: 'Rear Delts', position: [0.35, 0.90, -0.068], rotation: [-0.08, Math.PI - 0.35, 0.18], dims: [0.185, 0.095, 0.08], taperTop: 0.9, taperBottom: 0.45, mirrorX: true },

  // Back (Traps/upper back, Lats wing, mid back rhomboids/erectors, lower back)
  { muscleId: 'upper-back', label: 'Upper Back', position: [0.11, 0.94, -0.11], rotation: [-0.22, Math.PI + 0.12, 0.32], dims: [0.22, 0.16, 0.075], taperTop: 0.55, taperBottom: 0.95, mirrorX: true, showLabelOnSide: 'back' },
  { muscleId: 'lats', label: 'Lats', position: [0.20, 0.61, -0.105], rotation: [0.06, Math.PI - 0.38, -0.26], dims: [0.42, 0.155, 0.08], taperTop: 0.96, taperBottom: 0.42, mirrorX: true, showLabelOnSide: 'back' },
  { muscleId: 'middle-back', label: 'Middle Back', position: [0.085, 0.64, -0.135], rotation: [0, Math.PI, 0.04], dims: [0.34, 0.105, 0.07], taperTop: 0.9, taperBottom: 0.72, mirrorX: true },
  { muscleId: 'lower-back', label: 'Lower Back', position: [0.075, 0.31, -0.125], rotation: [0.04, Math.PI, 0.02], dims: [0.28, 0.09, 0.068], taperTop: 0.85, taperBottom: 0.75, mirrorX: true, showLabelOnSide: 'back' },

  // Core (Upper abs, Lower abs, Obliques, Deep Core plate)
  { muscleId: 'abs-upper', label: 'Abs', position: [0.056, 0.50, 0.132], rotation: [0.02, 0.08, 0], dims: [0.21, 0.068, 0.05], taperTop: 0.92, taperBottom: 0.9, mirrorX: true, showLabelOnSide: 'front' },
  { muscleId: 'abs-lower', label: 'Lower Abs', position: [0.05, 0.27, 0.125], rotation: [0.05, 0.08, 0.06], dims: [0.23, 0.062, 0.048], taperTop: 0.9, taperBottom: 0.62, mirrorX: true },
  { muscleId: 'obliques', label: 'Obliques', position: [0.168, 0.35, 0.072], rotation: [0.02, 0.92, 0.08], dims: [0.34, 0.11, 0.062], taperTop: 0.88, taperBottom: 0.74, mirrorX: true },
  { muscleId: 'core-deep', label: 'Core', position: [0, 0.37, 0.12], rotation: [0.02, 0, 0], dims: [0.38, 0.125, 0.032], taperTop: 0.88, taperBottom: 0.76 },

  // Arms (Biceps anterior, Triceps posterior, Forearms)
  { muscleId: 'biceps', label: 'Biceps', position: [0.435, 0.63, 0.048], rotation: [0.02, 0.15, -0.14], dims: [0.31, 0.078, 0.07], taperTop: 0.72, taperBottom: 0.65, mirrorX: true, showLabelOnSide: 'front' },
  { muscleId: 'triceps', label: 'Triceps', position: [0.45, 0.64, -0.052], rotation: [0, Math.PI - 0.15, 0.14], dims: [0.33, 0.082, 0.072], taperTop: 0.78, taperBottom: 0.68, mirrorX: true, showLabelOnSide: 'back' },
  { muscleId: 'forearms', label: 'Forearms', position: [0.515, 0.25, 0.028], rotation: [0.04, 0.1, -0.08], dims: [0.34, 0.068, 0.062], taperTop: 0.96, taperBottom: 0.45, mirrorX: true },

  // Hips & Glutes
  { muscleId: 'hip-stabilisers', label: 'Hips', position: [0.225, 0.02, 0.015], rotation: [0, Math.PI / 2, 0.04], dims: [0.24, 0.135, 0.07], taperTop: 0.82, taperBottom: 0.65, mirrorX: true },
  { muscleId: 'glutes', label: 'Glutes', position: [0.12, -0.04, -0.11], rotation: [0.06, Math.PI - 0.18, 0], dims: [0.29, 0.145, 0.115], taperTop: 0.84, taperBottom: 0.88, mirrorX: true, showLabelOnSide: 'back' },

  // Legs (Quadriceps sweep, Hamstrings dual sweep, Calves gastrocnemius)
  { muscleId: 'quadriceps', label: 'Quadriceps', position: [0.168, -0.44, 0.068], rotation: [0.02, 0.08, -0.04], dims: [0.60, 0.12, 0.095], taperTop: 0.94, taperBottom: 0.66, mirrorX: true, showLabelOnSide: 'front' },
  { muscleId: 'hamstrings', label: 'Hamstrings', position: [0.165, -0.45, -0.072], rotation: [-0.02, Math.PI - 0.08, 0.04], dims: [0.56, 0.11, 0.09], taperTop: 0.92, taperBottom: 0.64, mirrorX: true, showLabelOnSide: 'back' },
  { muscleId: 'calves', label: 'Calves', position: [0.172, -1.07, -0.06], rotation: [0, Math.PI, 0], dims: [0.39, 0.085, 0.082], taperTop: 0.95, taperBottom: 0.48, mirrorX: true, showLabelOnSide: 'back' },
];

interface AnatomyModelProps {
  selectedMuscleId: string | null;
  primaryMuscleIds?: string[];
  secondaryMuscleIds?: string[];
  onSelectMuscle: (muscleId: string) => void;
  autoRotateSlow?: boolean;
  showLabels?: boolean;
  labelSide?: 'front' | 'back';
}

export const AnatomyModel: React.FC<AnatomyModelProps> = ({
  selectedMuscleId,
  primaryMuscleIds = [],
  secondaryMuscleIds = [],
  onSelectMuscle,
  autoRotateSlow = false,
  showLabels = false,
  labelSide = 'front',
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const arcRef = useRef<THREE.Mesh>(null);
  const [hoveredInfo, setHoveredInfo] = useState<{ id: string; pos: [number, number, number] } | null>(null);

  // Build base anatomical body loft geometries once and dispose cleanly on unmount
  const baseGeos = useMemo(() => {
    return {
      torso: createLoftedGeometry(TORSO_PROFILE, 26),
      head: createLoftedGeometry(HEAD_PROFILE, 22),
      thigh: createLoftedGeometry(THIGH_PROFILE, 18),
      shin: createLoftedGeometry(SHIN_PROFILE, 18),
      upperArm: createLoftedGeometry(UPPER_ARM_PROFILE, 16),
      forearm: createLoftedGeometry(FOREARM_PROFILE, 16),
    };
  }, []);

  // Build sculpted muscle geometries once and dispose on unmount
  const muscleItems = useMemo(() => {
    const items: Array<{
      key: string;
      muscleId: string;
      label: string;
      position: [number, number, number];
      rotation: [number, number, number];
      geometry: THREE.BufferGeometry;
      isLabelAnchor: boolean;
      showLabelOnSide?: 'front' | 'back';
    }> = [];

    MUSCLE_SPECS.forEach((spec, idx) => {
      const geo = createSculptedMuscleGeometry(
        spec.dims[0],
        spec.dims[1],
        spec.dims[2],
        spec.curveX ?? 0,
        spec.curveZ ?? 0,
        spec.taperTop ?? 0.75,
        spec.taperBottom ?? 0.65
      );

      items.push({
        key: `${spec.muscleId}-${idx}-R`,
        muscleId: spec.muscleId,
        label: spec.label,
        position: spec.position,
        rotation: spec.rotation ?? [0, 0, 0],
        geometry: geo,
        isLabelAnchor: true,
        showLabelOnSide: spec.showLabelOnSide,
      });

      if (spec.mirrorX) {
        const rot = spec.rotation ?? [0, 0, 0];
        items.push({
          key: `${spec.muscleId}-${idx}-L`,
          muscleId: spec.muscleId,
          label: spec.label,
          position: [-spec.position[0], spec.position[1], spec.position[2]],
          rotation: [rot[0], -rot[1], -rot[2]],
          geometry: geo,
          isLabelAnchor: false,
          showLabelOnSide: undefined,
        });
      }
    });

    return items;
  }, []);

  useEffect(() => {
    return () => {
      Object.values(baseGeos).forEach((g) => g.dispose());
      const disposed = new Set<THREE.BufferGeometry>();
      muscleItems.forEach((m) => {
        if (!disposed.has(m.geometry)) {
          m.geometry.dispose();
          disposed.add(m.geometry);
        }
      });
    };
  }, [baseGeos, muscleItems]);

  const primarySet = useMemo(() => new Set(primaryMuscleIds), [primaryMuscleIds]);
  const secondarySet = useMemo(() => new Set(secondaryMuscleIds), [secondaryMuscleIds]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.15) * 0.018;
      if (autoRotateSlow) {
        groupRef.current.rotation.y += delta * 0.24;
      }
    }
    if (arcRef.current) {
      arcRef.current.rotation.z = t * 0.2;
    }
  });

  const bodyMatProps = {
    color: '#2c3d59',
    roughness: 0.48,
    metalness: 0.28,
  };

  const hoveredMuscle = hoveredInfo ? getMuscleById(hoveredInfo.id) : null;

  return (
    <group>
      {/* Sleek floating sports-tech base rings (minimal, clean) */}
      <group position={[0, -1.62, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.82, 0.88, 0.03, 48]} />
          <meshStandardMaterial color="#0f1b33" metalness={0.55} roughness={0.35} transparent opacity={0.85} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[0.74, 0.775, 64]} />
          <meshBasicMaterial color="#2f80ff" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={arcRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.52, 0.545, 64, 1, 0, Math.PI * 1.2]} />
          <meshBasicMaterial color="#10f5a0" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Human Figure */}
      <group ref={groupRef}>
        {/* Lofted Head & Torso */}
        <mesh geometry={baseGeos.head}>
          <meshStandardMaterial {...bodyMatProps} color="#344666" roughness={0.44} />
        </mesh>
        <mesh geometry={baseGeos.torso}>
          <meshStandardMaterial {...bodyMatProps} />
        </mesh>

        {/* Symmetric Limbs (lofts + joints) */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Arm assembly */}
            <group position={[side * 0.34, 0.90, 0]} rotation={[0, 0, side * 0.14]}>
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshStandardMaterial {...bodyMatProps} />
              </mesh>
              <mesh geometry={baseGeos.upperArm}>
                <meshStandardMaterial {...bodyMatProps} />
              </mesh>
              <mesh position={[0, -0.54, 0]}>
                <sphereGeometry args={[0.056, 14, 14]} />
                <meshStandardMaterial {...bodyMatProps} color="#334565" />
              </mesh>
              <mesh geometry={baseGeos.forearm}>
                <meshStandardMaterial {...bodyMatProps} />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -1.11, 0.015]} scale={[0.62, 1.35, 0.42]}>
                <sphereGeometry args={[0.058, 12, 12]} />
                <meshStandardMaterial {...bodyMatProps} color="#334565" />
              </mesh>
            </group>

            {/* Leg assembly */}
            <group position={[side * 0.165, -0.05, 0]}>
              <mesh geometry={baseGeos.thigh}>
                <meshStandardMaterial {...bodyMatProps} />
              </mesh>
              {/* Knee */}
              <mesh position={[0, -0.82, 0.012]}>
                <sphereGeometry args={[0.072, 14, 14]} />
                <meshStandardMaterial {...bodyMatProps} color="#354869" />
              </mesh>
              <mesh geometry={baseGeos.shin}>
                <meshStandardMaterial {...bodyMatProps} />
              </mesh>
              {/* Sculpted foot */}
              <mesh position={[0, -1.535, 0.068]} scale={[0.78, 0.46, 1.55]}>
                <sphereGeometry args={[0.076, 14, 14]} />
                <meshStandardMaterial {...bodyMatProps} color="#24334d" />
              </mesh>
            </group>
          </group>
        ))}

        {/* Interactive Anatomically Segmented Muscle Pads */}
        {muscleItems.map((part) => {
          const isSelected = selectedMuscleId === part.muscleId;
          const isHovered = hoveredInfo?.id === part.muscleId;
          const isPrimary = primarySet.has(part.muscleId);
          const isSecondary = secondarySet.has(part.muscleId);

          let color = '#33486b';
          let emissive = '#000000';
          let emissiveIntensity = 0;
          let opacity = 0.62;

          if (isSelected) {
            color = '#10f5a0';
            emissive = '#10f5a0';
            emissiveIntensity = 0.72;
            opacity = 0.96;
          } else if (isHovered) {
            color = '#60a5fa';
            emissive = '#2f80ff';
            emissiveIntensity = 0.62;
            opacity = 0.95;
          } else if (isPrimary) {
            color = '#2f80ff';
            emissive = '#2f80ff';
            emissiveIntensity = 0.48;
            opacity = 0.92;
          } else if (isSecondary) {
            color = '#38bdf8';
            emissive = '#0ea5e9';
            emissiveIntensity = 0.32;
            opacity = 0.85;
          }

          return (
            <group key={part.key} position={part.position}>
              <mesh
                geometry={part.geometry}
                rotation={part.rotation}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMuscle(part.muscleId);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredInfo({ id: part.muscleId, pos: part.position });
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHoveredInfo((prev) => (prev?.id === part.muscleId ? null : prev));
                  document.body.style.cursor = 'auto';
                }}
              >
                <meshStandardMaterial
                  color={color}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={0.34}
                  metalness={0.28}
                  transparent
                  opacity={opacity}
                />
              </mesh>

              {/* Optional clean toggleable HTML muscle labels */}
              {showLabels && part.isLabelAnchor && part.showLabelOnSide === labelSide && (
                <Html
                  position={[
                    part.muscleId === 'triceps'
                      ? 0.28
                      : part.muscleId === 'lats'
                      ? -0.04
                      : part.muscleId === 'upper-back'
                      ? 0.0
                      : part.position[0] > 0
                      ? 0.16
                      : 0,
                    part.muscleId === 'upper-back' ? 0.14 : 0,
                    part.position[2] > 0 ? 0.08 : -0.08,
                  ]}
                  center
                  distanceFactor={6.5}
                  style={{ pointerEvents: 'none' }}
                >
                  <div
                    className={`whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[9px] font-semibold backdrop-blur-md transition-all ${
                      isSelected
                        ? 'border-[#10F5A0]/60 bg-[#041d15]/90 text-[#10F5A0]'
                        : isPrimary
                        ? 'border-[#2F80FF]/55 bg-[#091833]/85 text-[#8EC2FF]'
                        : 'border-white/15 bg-[#091122]/80 text-slate-300'
                    }`}
                  >
                    {part.label}
                  </div>
                </Html>
              )}
            </group>
          );
        })}

        {/* Floating hover tooltip */}
        {hoveredInfo && hoveredMuscle && !showLabels && (
          <Html
            position={[hoveredInfo.pos[0], hoveredInfo.pos[1] + 0.14, hoveredInfo.pos[2]]}
            center
            distanceFactor={6.2}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-lg border border-[#2F80FF]/50 bg-[#081020]/92 px-2.5 py-1 text-[10px] font-semibold text-white shadow-xl backdrop-blur-md">
              {hoveredMuscle.name}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};
