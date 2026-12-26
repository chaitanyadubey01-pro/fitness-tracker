import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { AnatomyModel } from './AnatomyModel';
import { SceneLighting } from './SceneLighting';

export type CameraPreset = 'front' | 'back' | 'left' | 'right' | 'reset';

export const CAMERA_PRESETS: Record<CameraPreset, [number, number, number]> = {
  front: [0, 0.16, 5.9],
  back: [0, 0.16, -5.9],
  left: [-5.6, 0.16, 0.15],
  right: [5.6, 0.16, 0.15],
  reset: [1.55, 0.35, 5.6],
};

interface CameraRigProps {
  preset: CameraPreset;
  transitionTrigger: number;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}

const CameraRig: React.FC<CameraRigProps> = ({ preset, transitionTrigger, controlsRef }) => {
  const targetSpherical = useRef(new THREE.Spherical().setFromVector3(new THREE.Vector3(...CAMERA_PRESETS[preset])));
  const currentSpherical = useRef(new THREE.Spherical());
  const targetCenter = useRef(new THREE.Vector3(0, -0.06, 0));
  const isTransitioning = useRef(false);

  useEffect(() => {
    targetSpherical.current.setFromVector3(new THREE.Vector3(...CAMERA_PRESETS[preset]));
    isTransitioning.current = true;
  }, [preset, transitionTrigger]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const cam = controlsRef.current.object;
    const alpha = Math.min(1, delta * 7.5);

    // Spherical orbit interpolation prevents zooming straight through the body on Front <-> Back flips
    currentSpherical.current.setFromVector3(cam.position.clone().sub(controlsRef.current.target));

    let dTheta = targetSpherical.current.theta - currentSpherical.current.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;

    currentSpherical.current.theta += dTheta * alpha;
    currentSpherical.current.phi += (targetSpherical.current.phi - currentSpherical.current.phi) * alpha;
    currentSpherical.current.radius += (targetSpherical.current.radius - currentSpherical.current.radius) * alpha;

    controlsRef.current.target.lerp(targetCenter.current, alpha);
    cam.position.setFromSpherical(currentSpherical.current).add(controlsRef.current.target);
    controlsRef.current.update();

    const closeEnough =
      Math.abs(dTheta) < 0.015 &&
      Math.abs(targetSpherical.current.phi - currentSpherical.current.phi) < 0.015 &&
      Math.abs(targetSpherical.current.radius - currentSpherical.current.radius) < 0.04;

    if (closeEnough) {
      isTransitioning.current = false;
    }
  });

  return null;
};

interface AnatomySceneProps {
  selectedMuscleId: string | null;
  primaryMuscleIds?: string[];
  secondaryMuscleIds?: string[];
  onSelectMuscle: (muscleId: string) => void;
  autoRotateSlow?: boolean;
  showLabels?: boolean;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
}

const AnatomyScene: React.FC<AnatomySceneProps> = ({
  selectedMuscleId,
  primaryMuscleIds = [],
  secondaryMuscleIds = [],
  onSelectMuscle,
  autoRotateSlow = false,
  showLabels = false,
  cameraPreset,
  cameraTrigger,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const labelSide = cameraPreset === 'back' ? 'back' : 'front';

  return (
    <Canvas
      camera={{ position: CAMERA_PRESETS[cameraPreset], fov: 38 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'none' }}
    >
      <SceneLighting />
      <AnatomyModel
        selectedMuscleId={selectedMuscleId}
        primaryMuscleIds={primaryMuscleIds}
        secondaryMuscleIds={secondaryMuscleIds}
        onSelectMuscle={onSelectMuscle}
        autoRotateSlow={autoRotateSlow}
        showLabels={showLabels}
        labelSide={labelSide}
      />
      <CameraRig
        preset={cameraPreset}
        transitionTrigger={cameraTrigger}
        controlsRef={controlsRef}
      />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={3.0}
        maxDistance={8.5}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.8}
        target={[0, -0.06, 0]}
      />
    </Canvas>
  );
};

export default AnatomyScene;
