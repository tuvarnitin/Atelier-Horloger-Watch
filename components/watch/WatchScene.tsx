"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { CHAPTER_COUNT, CHAPTER_LAYOUT, MODEL_SCALE, MODEL_URL, POSES } from "@/lib/watch/animationConfig";
import { prepareWatch } from "@/lib/watch/componentRegistry";
import { deriveCamera, effectiveExplode, poseWeights } from "@/lib/watch/derive";
import { clamp01, easeInOut, lerp, smoothstep } from "@/lib/watch/math";
import { scene } from "@/lib/watch/sceneState";
import { setUi, useUi } from "@/lib/watch/uiStore";
import { WatchLighting } from "./WatchLighting";

useGLTF.preload(MODEL_URL);

/* ---- pose quaternions (see POSES in animationConfig for the conventions) ---- */
const AX = new THREE.Vector3(1, 0, 0);
const AY = new THREE.Vector3(0, 1, 0);
const AZ = new THREE.Vector3(0, 0, 1);
const axisQ = (axis: THREE.Vector3, a: number) => new THREE.Quaternion().setFromAxisAngle(axis, a);

/** pitch (screen X) * yaw (screen Y) * base orientation */
const pose = (p: { pitch: number; yaw: number }, base: THREE.Quaternion) =>
  axisQ(AX, p.pitch).multiply(axisQ(AY, p.yaw)).multiply(base);

// Face toward camera: model +Y -> screen +Z. Crown (+X) stays screen right.
const FACE_TO_CAMERA = axisQ(AX, Math.PI / 2);
// Stack axis horizontal: model +Y -> screen LEFT, model +X -> screen UP.
const STACK_HORIZONTAL = axisQ(AZ, Math.PI / 2);

const HERO_Q = pose(POSES.hero, FACE_TO_CAMERA);
const ANATOMY_Q = pose(POSES.anatomy, STACK_HORIZONTAL);
const FINAL_Q = pose(POSES.final, FACE_TO_CAMERA);

const MOBILE_BREAKPOINT = 768;

export function WatchScene() {
  const gltf = useGLTF(MODEL_URL);
  const registry = useMemo(() => prepareWatch(gltf.scene), [gltf.scene]);
  const groupRef = useRef<THREE.Group>(null);

  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const setFrameloop = useThree((s) => s.setFrameloop);
  const { canvasActive } = useUi();

  const work = useMemo(
    () => ({
      q: new THREE.Quaternion(),
      idle: new THREE.Quaternion(),
      euler: new THREE.Euler(),
      focus: new THREE.Vector3(),
      look: new THREE.Vector3(),
      anchor: new THREE.Vector3(),
      ptr: { x: 0, y: 0 },
    }),
    [],
  );

  useEffect(() => {
    setFrameloop(canvasActive ? "always" : "never");
  }, [canvasActive, setFrameloop]);

  useEffect(() => {
    setUi({ modelReady: true });
  }, []);

  // Pointer parallax (fine pointers only; touch devices keep a static hero).
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      scene.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scene.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const s = scene;
    const mobile = size.width < MOBILE_BREAKPOINT;
    s.mobile = mobile;

    /* ---- pose: hero -> anatomy -> final, plus restrained hero-only parallax ---- */
    const w = poseWeights(s);
    work.q.copy(HERO_Q).slerp(ANATOMY_Q, w.stage).slerp(FINAL_Q, w.final);

    const heroWeight = clamp01(1 - w.stage + w.stage * w.final * 0.6);
    const k = 1 - Math.exp(-delta * 4);
    work.ptr.x += (s.pointer.x - work.ptr.x) * k;
    work.ptr.y += (s.pointer.y - work.ptr.y) * k;
    const t = state.clock.elapsedTime;
    work.euler.set(
      work.ptr.y * 0.07 * heroWeight,
      work.ptr.x * 0.14 * heroWeight + Math.sin(t * 0.45) * 0.025 * heroWeight,
      0,
    );
    work.idle.setFromEuler(work.euler);
    group.quaternion.copy(work.idle).multiply(work.q);

    /* ---- parts ---- */
    registry.apply(s);

    /* ---- camera ---- */
    const cam = deriveCamera(s);
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const fovRad = THREE.MathUtils.degToRad(persp.fov);
    const frameScale = mobile ? lerp(0.62, 0.9, easeInOut(s.overview)) : 1;
    const frameWorld = cam.frameWidth * frameScale * MODEL_SCALE;
    const dist = Math.max(0.8, frameWorld / (2 * Math.tan(fovRad / 2) * aspect));
    const halfH = Math.tan(fovRad / 2) * dist;
    const halfW = halfH * aspect;

    work.focus
      .set(cam.focus[0], cam.focus[1], cam.focus[2])
      .multiplyScalar(MODEL_SCALE)
      .applyQuaternion(group.quaternion);

    // Shift the look target so the focus lands right of centre (text sits left)
    // on desktop, or above centre on mobile (text sits below).
    const nx = mobile ? 0 : cam.nx;
    const ny = mobile ? 0.2 * (1 - easeInOut(s.reassemble)) : 0;
    work.look.set(work.focus.x - nx * halfW, work.focus.y - ny * halfH, work.focus.z);
    persp.position.set(work.look.x, work.look.y + dist * 0.08, work.look.z + dist);
    persp.lookAt(work.look);
    persp.updateMatrixWorld();

    /* ---- annotation anchor (screen space) ---- */
    const a = s.active;
    let opacity = 0;
    if (a >= 0 && a < CHAPTER_COUNT) {
      const layout = CHAPTER_LAYOUT[a];
      const e = effectiveExplode(s, a);
      const off = registry.primaryOffset(a);
      work.anchor
        .set(
          layout.anchor[0] - off.x * (1 - e),
          layout.anchor[1] - off.y * (1 - e),
          layout.anchor[2] - off.z * (1 - e),
        )
        .multiplyScalar(MODEL_SCALE)
        .applyQuaternion(group.quaternion)
        .project(persp);
      s.anchor.x = (work.anchor.x * 0.5 + 0.5) * size.width;
      s.anchor.y = (-work.anchor.y * 0.5 + 0.5) * size.height;
      opacity =
        smoothstep(0.75, 1, e) * (1 - smoothstep(0, 0.4, s.overview)) * (1 - smoothstep(0, 0.1, s.reassemble)) * smoothstep(0.9, 1, s.stage);
    }
    s.anchor.opacity = opacity;
  });

  return (
    <>
      <WatchLighting />
      <group ref={groupRef} scale={MODEL_SCALE}>
        <primitive object={gltf.scene} />
      </group>
    </>
  );
}
