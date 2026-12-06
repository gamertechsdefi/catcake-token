'use client';

import { Environment, Lightformer } from '@react-three/drei';

/** Warm studio lighting, with a locally-generated env map (no HDR download). */
export default function Lighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 6, 5]} intensity={2} color="#fff7e6" />
      <pointLight position={[-6, -2, 4]} intensity={30} color="#f59e0b" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} color="#fff3c4" position={[0, 5, 5]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#f59e0b" position={[-5, 0, 2]} scale={[3, 8, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[5, 1, 3]} scale={3} />
      </Environment>
    </>
  );
}
