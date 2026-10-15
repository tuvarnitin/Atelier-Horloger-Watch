#!/usr/bin/env node
/**
 * Dependency-free GLB inspector.
 *
 *   npm run inspect:glb                       (inspects public/models/atelier-horloger-watch.glb)
 *   node scripts/inspect-glb.mjs path/to.glb  (inspects any GLB)
 *
 * Prints the scene hierarchy (top-level groups), world-space bounding boxes,
 * triangle counts, materials and textures, and flags anything that would break
 * the exploded view: non-identity group transforms, mirrored matrices, merged meshes.
 *
 * Use it after replacing the model to update ROOT_NODE and CHAPTER_LAYOUT in
 * lib/watch/animationConfig.ts.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve(process.argv[2] ?? "public/models/atelier-horloger-watch.glb");
const buf = readFileSync(file);

if (buf.readUInt32LE(0) !== 0x46546c67) {
  console.error("Not a binary glTF (.glb) file:", file);
  process.exit(1);
}

// ---- chunks -----------------------------------------------------------------
let off = 12;
let json = null;
let binStart = 0;
while (off < buf.length) {
  const len = buf.readUInt32LE(off);
  const type = buf.readUInt32LE(off + 4);
  if (type === 0x4e4f534a) json = JSON.parse(buf.subarray(off + 8, off + 8 + len).toString("utf8"));
  if (type === 0x004e4942) binStart = off + 8;
  off += 8 + len;
}
if (!json) {
  console.error("No JSON chunk found.");
  process.exit(1);
}

const { nodes = [], meshes = [], accessors = [], materials = [], textures = [], images = [] } = json;

// ---- math (column-major 4x4) --------------------------------------------------
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
const local = (n) => {
  if (n.matrix) return n.matrix.slice();
  const t = n.translation ?? [0, 0, 0];
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1];
  const s = n.scale ?? [1, 1, 1];
  return [
    (1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0,
    2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
    2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
};
const det3 = (m) =>
  m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2]);
const isIdentity = (n) => {
  const m = local(n);
  const id = I();
  return m.every((v, i) => Math.abs(v - id[i]) < 1e-9);
};
const apply = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];

// ---- geometry -----------------------------------------------------------------
const COMP = { 5120: [Int8Array, 1], 5121: [Uint8Array, 1], 5122: [Int16Array, 2], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5126: [Float32Array, 4] };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function readAccessor(i) {
  const a = accessors[i];
  const bv = json.bufferViews[a.bufferView];
  const [Ctor, size] = COMP[a.componentType];
  const nc = NCOMP[a.type];
  const stride = bv.byteStride ?? size * nc;
  const start = binStart + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out = new Array(a.count * nc);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  for (let e = 0; e < a.count; e++)
    for (let c = 0; c < nc; c++) {
      const p = start + e * stride + c * size;
      out[e * nc + c] =
        Ctor === Float32Array ? dv.getFloat32(p, true)
        : Ctor === Uint32Array ? dv.getUint32(p, true)
        : Ctor === Uint16Array ? dv.getUint16(p, true)
        : Ctor === Int16Array ? dv.getInt16(p, true)
        : Ctor === Uint8Array ? dv.getUint8(p)
        : dv.getInt8(p);
    }
  return out;
}
const tris = (mi) =>
  meshes[mi].primitives.reduce((n, p) => n + (p.indices !== undefined ? accessors[p.indices].count : accessors[p.attributes.POSITION].count) / 3, 0);
const bounds = new Map();
function meshBounds(mi) {
  if (bounds.has(mi)) return bounds.get(mi);
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const p of meshes[mi].primitives) {
    const pos = readAccessor(p.attributes.POSITION);
    for (let i = 0; i < pos.length; i += 3)
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], pos[i + k]);
        hi[k] = Math.max(hi[k], pos[i + k]);
      }
  }
  bounds.set(mi, [lo, hi]);
  return [lo, hi];
}

function collect(i, parent, acc) {
  const n = nodes[i];
  const m = mul(parent, local(n));
  if (n.mesh !== undefined) {
    acc.meshNodes++;
    acc.tris += tris(n.mesh);
    if (det3(m) < 0) acc.mirrored++;
    const [lo, hi] = meshBounds(n.mesh);
    for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) {
      const w = apply(m, [x, y, z]);
      for (let k = 0; k < 3; k++) {
        acc.lo[k] = Math.min(acc.lo[k], w[k]);
        acc.hi[k] = Math.max(acc.hi[k], w[k]);
      }
    }
  }
  for (const c of n.children ?? []) collect(c, m, acc);
  return acc;
}
const fresh = () => ({ meshNodes: 0, tris: 0, mirrored: 0, lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] });
const f = (v) => v.toFixed(2).padStart(8);

// ---- report -------------------------------------------------------------------
console.log(`\nFile: ${file}  (${(buf.length / 1048576).toFixed(2)} MB)`);
console.log(`Generator: ${json.asset?.generator ?? "unknown"}   glTF ${json.asset?.version}`);
console.log(`Extensions used: ${(json.extensionsUsed ?? []).join(", ") || "none"}`);
console.log(`Nodes ${nodes.length}  Meshes ${meshes.length}  Materials ${materials.length}  Textures ${textures.length}  Animations ${(json.animations ?? []).length}  Skins ${(json.skins ?? []).length}`);

const sceneRoots = json.scenes?.[json.scene ?? 0]?.nodes ?? [];
let model = sceneRoots[0];
while (nodes[model]?.children?.length === 1 && !nodes[model].name) model = nodes[model].children[0];
const rootNode = nodes[sceneRoots.length === 1 ? sceneRoots[0] : model];
console.log(`\nScene roots: ${sceneRoots.map((r) => JSON.stringify(nodes[r].name)).join(", ")}`);
console.log(`Likely ROOT_NODE for animationConfig.ts: ${JSON.stringify(rootNode.name)}`);

const groups = rootNode.children ?? [];
console.log(`\n${"group".padEnd(18)}${"meshes".padStart(7)}${"tris".padStart(8)}  ${"min x/y/z".padEnd(26)}${"max x/y/z".padEnd(26)} notes`);
const total = fresh();
for (const g of groups) {
  const acc = collect(g, I(), fresh());
  total.meshNodes += acc.meshNodes;
  total.tris += acc.tris;
  for (let k = 0; k < 3; k++) {
    total.lo[k] = Math.min(total.lo[k], acc.lo[k]);
    total.hi[k] = Math.max(total.hi[k], acc.hi[k]);
  }
  const notes = [];
  if (!isIdentity(nodes[g])) notes.push("NON-IDENTITY group transform: pivots differ from origin");
  if (acc.mirrored) notes.push(`${acc.mirrored} mirrored mesh(es)`);
  if (acc.meshNodes <= 1 && !nodes[g].children?.length) notes.push("single mesh");
  console.log(
    `${(nodes[g].name ?? "(unnamed)").padEnd(18)}${String(acc.meshNodes).padStart(7)}${String(acc.tris).padStart(8)}  ` +
      `${[0, 1, 2].map((k) => f(acc.lo[k])).join("")}  ${[0, 1, 2].map((k) => f(acc.hi[k])).join("")}  ${notes.join("; ")}`,
  );
}
console.log(`\nTotal: ${total.meshNodes} mesh nodes, ${Math.round(total.tris)} triangles`);
console.log(`Overall bounds: min [${total.lo.map((v) => v.toFixed(2))}]  max [${total.hi.map((v) => v.toFixed(2))}]`);

console.log("\nMaterials:");
materials.forEach((m, i) => {
  const p = m.pbrMetallicRoughness ?? {};
  console.log(
    `  ${i}: ${m.name ?? "(unnamed)"}  base=${(p.baseColorFactor ?? []).map((v) => +v.toFixed(2))}  metal=${p.metallicFactor ?? "-"}  rough=${p.roughnessFactor ?? "-"}` +
      `${p.baseColorTexture ? "  textured" : ""}${m.alphaMode && m.alphaMode !== "OPAQUE" ? "  " + m.alphaMode : ""}`,
  );
});
console.log("\nTextures:");
images.forEach((im, i) => {
  const bytes = im.bufferView !== undefined ? json.bufferViews[im.bufferView].byteLength : 0;
  console.log(`  ${i}: ${im.mimeType ?? "?"}  ${(bytes / 1024).toFixed(0)} KB`);
});

if (groups.length < 3) {
  console.log("\nWARNING: very few top-level groups. If the model is one merged mesh it cannot be disassembled per component.");
}
