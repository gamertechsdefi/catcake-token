'use client';

import { forwardRef } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';

type GroupProps = ThreeElements['group'];

/** A gold coin with the CatCake logo stamped on both faces. */
export const CatCoin = forwardRef<THREE.Group, GroupProps>(function CatCoin(props, ref) {
  const logo = useTexture('/images/logo.jpg');
  logo.colorSpace = THREE.SRGBColorSpace;
  return (
    <group ref={ref} {...props}>
      {/* rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, 0.22, 48]} />
        <meshStandardMaterial color="#f5b70a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh>
        <torusGeometry args={[1, 0.12, 16, 48]} />
        <meshStandardMaterial color="#fcd34d" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* faces */}
      <mesh position={[0, 0, 0.112]}>
        <circleGeometry args={[0.84, 48]} />
        <meshStandardMaterial map={logo} roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, -0.112]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.84, 48]} />
        <meshStandardMaterial map={logo} roughness={0.5} metalness={0.1} />
      </mesh>
    </group>
  );
});
