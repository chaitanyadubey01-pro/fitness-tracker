import React from 'react';
import { ContactShadows } from '@react-three/drei';

export const SceneLighting: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.62} color="#dce6f7" />
      <hemisphereLight args={['#8ac0ff', '#16233d', 0.85]} />
      <directionalLight
        position={[3.5, 5.5, 4.5]}
        intensity={1.75}
        color="#f8fafc"
        castShadow
      />
      <directionalLight
        position={[-4, 3, -3]}
        intensity={1.15}
        color="#3b82f6"
      />
      <pointLight position={[0, 0.8, 3.2]} intensity={0.7} color="#93c5fd" distance={10} />
      <pointLight position={[0, 1.5, -2.5]} intensity={1.2} color="#10f5a0" distance={8} />
      <ContactShadows
        position={[0, -1.61, 0]}
        opacity={0.35}
        scale={3.6}
        blur={2.4}
        far={2.6}
        color="#040a16"
      />
    </>
  );
};
