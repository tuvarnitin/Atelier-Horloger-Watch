"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Studio lighting with NO network dependency: the reflection environment is
 * built from Lightformers (soft boxes) rather than a downloaded HDRI.
 * The environment is baked once (frames={1}); the key/rim lights are cheap.
 */
export function WatchLighting() {
  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[3.5, 4.5, 6]} intensity={2.1} color="#fff1db" />
      <directionalLight position={[-5, 1.5, 3]} intensity={0.9} color="#a9bbff" />
      <directionalLight position={[0, -3, -4]} intensity={0.6} color="#c7a66a" />
      <Environment resolution={256} frames={1} environmentIntensity={1.15}>
        <color attach="background" args={["#050506"]} />
        {/* overhead strip: long highlights along polished edges */}
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 6, 2]} scale={[14, 2.2, 1]} rotation={[Math.PI / 2, 0, 0]} />
        {/* front soft box */}
        <Lightformer form="rect" intensity={2.2} color="#fff6e6" position={[0, 0.5, 8]} scale={[10, 4, 1]} />
        {/* cool side strips */}
        <Lightformer form="rect" intensity={2.6} color="#b8c8ff" position={[-8, 1, 1]} scale={[1.6, 8, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[8, 1, 1]} scale={[1.6, 8, 1]} rotation={[0, -Math.PI / 2, 0]} />
        {/* warm kicker from below-behind for gold parts */}
        <Lightformer form="circle" intensity={1.6} color="#e6c486" position={[0, -5, -4]} scale={5} />
      </Environment>
    </>
  );
}
