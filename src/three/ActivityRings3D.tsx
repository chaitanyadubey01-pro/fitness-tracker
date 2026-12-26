import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RingProps {
  radius: number;
  tube: number;
  progress: number; // 0..1
  color: string;
  trackColor?: string;
}

const SingleRing3D: React.FC<RingProps> = ({
  radius,
  tube,
  progress,
  color,
  trackColor = '#1e293b',
}) => {
  const safeProgress = Math.max(0.02, Math.min(1, progress));
  const arcGeo = useMemo(
    () => new THREE.TorusGeometry(radius, tube, 16, 64, safeProgress * Math.PI * 2),
    [radius, tube, safeProgress]
  );

  React.useEffect(() => {
    return () => {
      arcGeo.dispose();
    };
  }, [arcGeo]);

  return (
    <group>
      {/* Background track */}
      <mesh>
        <torusGeometry args={[radius, tube * 0.72, 12, 64]} />
        <meshStandardMaterial color={trackColor} roughness={0.55} metalness={0.3} transparent opacity={0.45} />
      </mesh>
      {/* Active progress arc */}
      <mesh geometry={arcGeo} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.48}
          roughness={0.28}
          metalness={0.4}
        />
      </mesh>
    </group>
  );
};

interface RingsGroupProps {
  consistencyPct: number;
  cardioPct: number;
  gymPct: number;
}

const RingsGroup: React.FC<RingsGroupProps> = ({ consistencyPct, cardioPct, gymPct }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.55) * 0.32;
      groupRef.current.rotation.x = Math.cos(t * 0.4) * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      <SingleRing3D radius={1.08} tube={0.095} progress={consistencyPct / 100} color="#10f5a0" />
      <SingleRing3D radius={0.82} tube={0.095} progress={cardioPct / 100} color="#38bdf8" />
      <SingleRing3D radius={0.56} tube={0.095} progress={gymPct / 100} color="#2f80ff" />
    </group>
  );
};

interface ActivityRings3DProps {
  consistencyPct: number;
  cardioCompleted: number;
  gymCompleted: number;
  className?: string;
}

const ActivityRings3D: React.FC<ActivityRings3DProps> = ({
  consistencyPct,
  cardioCompleted,
  gymCompleted,
  className = 'h-[126px] w-[126px]',
}) => {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <Canvas camera={{ position: [0, 0, 3.35], fov: 44 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 4, 4]} intensity={1.3} color="#ffffff" />
        <pointLight position={[-3, -2, 2]} intensity={0.7} color="#2f80ff" />
        <RingsGroup
          consistencyPct={consistencyPct}
          cardioPct={(cardioCompleted / 4) * 100}
          gymPct={(gymCompleted / 3) * 100}
        />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-sm font-bold text-white">{consistencyPct}%</span>
      </div>
    </div>
  );
};

export default ActivityRings3D;
