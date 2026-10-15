import * as THREE from "three";
import type { SceneState } from "./sceneState";
import { BRACELET_GROUPS, CHAPTER_LAYOUT, ROOT_NODE } from "./animationConfig";
import { braceletAlpha, effectiveExplode } from "./derive";
import { instanceRepeatedMeshes } from "./instancing";

interface Target {
  object: THREE.Object3D;
  /** Original local position, captured once and never modified. */
  origin: THREE.Vector3;
  offset: THREE.Vector3;
}

interface ResolvedChapter {
  id: string;
  targets: Target[];
}

export interface RegistryReport {
  /** Configured nodes that do not exist in the loaded model. */
  missing: string[];
  /** Direct children of the model root that no chapter and no bracelet group claims. */
  unmapped: string[];
  /** Nodes that resolved to more than one object (ambiguous names). */
  ambiguous: string[];
  drawCallsSaved: number;
}

export interface WatchRegistry {
  root: THREE.Object3D;
  chapters: ResolvedChapter[];
  report: RegistryReport;
  /** Primary exploded offset of a chapter (used to make annotations follow the part). */
  primaryOffset: (chapterIndex: number) => THREE.Vector3;
  apply: (state: SceneState) => void;
}

const CACHE_KEY = "__atelierRegistry";

function findDirectChild(root: THREE.Object3D, name: string): THREE.Object3D | undefined {
  return root.children.find((c) => c.name === name);
}

function findAny(root: THREE.Object3D, name: string): THREE.Object3D[] {
  const found: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (o.name === name) found.push(o);
  });
  return found;
}

/**
 * Resolve every configured component against the loaded scene graph, capture
 * immutable original transforms, and return an `apply` function that places
 * each part at original + offset * amount. Positions are always computed from
 * the captured originals, so no drift can accumulate and amount = 0 restores
 * the supplied model exactly.
 */
export function prepareWatch(scene: THREE.Object3D): WatchRegistry {
  const cached = scene.userData[CACHE_KEY] as WatchRegistry | undefined;
  if (cached) return cached;

  const root = scene.getObjectByName(ROOT_NODE);
  if (!root) {
    throw new Error(
      `Model root node "${ROOT_NODE}" was not found. Update ROOT_NODE in lib/watch/animationConfig.ts ` +
        `(run "npm run inspect:glb" to list the node names in your file).`,
    );
  }

  const drawCallsSaved = instanceRepeatedMeshes(root);

  const report: RegistryReport = { missing: [], unmapped: [], ambiguous: [], drawCallsSaved };
  const claimed = new Set<string>(BRACELET_GROUPS);
  const chapters: ResolvedChapter[] = [];

  for (const layout of CHAPTER_LAYOUT) {
    const targets: Target[] = [];
    for (const name of layout.nodes) {
      claimed.add(name);
      const direct = findDirectChild(root, name);
      const matches = direct ? [direct] : findAny(root, name);
      if (matches.length === 0) {
        report.missing.push(`${layout.id}:${name}`);
        continue;
      }
      if (matches.length > 1) report.ambiguous.push(`${layout.id}:${name}`);
      const off = layout.offsets[name] ?? [0, 0, 0];
      targets.push({
        object: matches[0],
        origin: matches[0].position.clone(),
        offset: new THREE.Vector3(off[0], off[1], off[2]),
      });
    }
    chapters.push({ id: layout.id, targets });
  }

  // Nested nodes (e.g. hour_hand) are claimed through their chapter; only flag top-level strays.
  for (const child of root.children) {
    if (!claimed.has(child.name)) report.unmapped.push(child.name || "(unnamed)");
  }

  /* ---- bracelet fader: clone materials so fading never touches other parts ---- */
  const braceletRoots = BRACELET_GROUPS.map((n) => findDirectChild(root, n)).filter(
    (o): o is THREE.Object3D => Boolean(o),
  );
  const cloned = new Map<THREE.Material, THREE.Material>();
  const fadeMats: { mat: THREE.Material; base: number; baseTransparent: boolean }[] = [];
  for (const braceletRoot of braceletRoots) {
    braceletRoot.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const next = list.map((m) => {
        let c = cloned.get(m);
        if (!c) {
          c = m.clone();
          cloned.set(m, c);
          fadeMats.push({ mat: c, base: m.opacity, baseTransparent: m.transparent });
        }
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? next : next[0];
    });
  }
  let lastAlpha = 1;

  const registry: WatchRegistry = {
    root,
    chapters,
    report,
    primaryOffset: (i) => chapters[i]?.targets[0]?.offset ?? new THREE.Vector3(),
    apply: (state) => {
      for (let i = 0; i < chapters.length; i++) {
        const e = effectiveExplode(state, i);
        for (const t of chapters[i].targets) {
          t.object.position.set(
            t.origin.x + t.offset.x * e,
            t.origin.y + t.offset.y * e,
            t.origin.z + t.offset.z * e,
          );
        }
      }

      const alpha = braceletAlpha(state);
      if (Math.abs(alpha - lastAlpha) > 1e-4) {
        lastAlpha = alpha;
        const translucent = alpha < 0.999;
        for (const f of fadeMats) {
          const wantTransparent = f.baseTransparent || translucent;
          if (f.mat.transparent !== wantTransparent) {
            f.mat.transparent = wantTransparent;
            f.mat.needsUpdate = true;
          }
          f.mat.opacity = f.base * alpha;
          f.mat.depthWrite = alpha > 0.98;
        }
        for (const b of braceletRoots) b.visible = alpha > 0.003;
      }
    },
  };

  if (process.env.NODE_ENV !== "production") {
    if (report.missing.length) console.warn("[watch] configured nodes missing from model:", report.missing);
    if (report.ambiguous.length) console.warn("[watch] ambiguous node names:", report.ambiguous);
    if (report.unmapped.length) console.warn("[watch] model groups not mapped to a chapter:", report.unmapped);
    console.info(`[watch] ${chapters.length} chapters resolved, ${drawCallsSaved} draw calls saved by instancing`);
  }

  scene.userData[CACHE_KEY] = registry;
  return registry;
}
