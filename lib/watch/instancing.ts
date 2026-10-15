import * as THREE from "three";

/**
 * Collapse large runs of identical meshes into InstancedMesh draw calls.
 *
 * The supplied model carries 120 + 120 + 28 identical edge elements (bezel
 * fluting, caseback edge, crown grip) stored as separate mesh nodes inside
 * nodes named "Instances". Each moves together with its parent component, so
 * collapsing them does not change how parts separate: it only removes ~265
 * draw calls. Geometry, materials and transforms are preserved exactly.
 *
 * Safety rules: only meshes that share the SAME geometry and material, only
 * when the holder node has an identity transform, and only above `minCount`.
 */
export function instanceRepeatedMeshes(root: THREE.Object3D, minCount = 8): number {
  let drawCallsSaved = 0;
  const holders: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (o.name.startsWith("Instances") && o.children.length >= minCount) holders.push(o);
  });

  const identity = new THREE.Matrix4();

  for (const holder of holders) {
    holder.updateMatrix();
    if (!holder.matrix.equals(identity)) continue; // not safe to flatten

    const buckets = new Map<string, THREE.Mesh[]>();
    for (const child of [...holder.children]) {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || mesh.children.length > 0) continue;
      const key = `${mesh.geometry.uuid}|${(mesh.material as THREE.Material).uuid}`;
      const list = buckets.get(key);
      if (list) list.push(mesh);
      else buckets.set(key, [mesh]);
    }

    for (const meshes of buckets.values()) {
      if (meshes.length < minCount) continue;
      const first = meshes[0];
      const instanced = new THREE.InstancedMesh(first.geometry, first.material, meshes.length);
      instanced.name = `${holder.name}_instanced`;
      meshes.forEach((mesh, i) => {
        mesh.updateMatrix();
        instanced.setMatrixAt(i, mesh.matrix);
        holder.remove(mesh);
      });
      instanced.instanceMatrix.needsUpdate = true;
      instanced.frustumCulled = false; // bounds of the whole ring are cheap to always draw
      holder.add(instanced);
      drawCallsSaved += meshes.length - 1;
    }
  }
  return drawCallsSaved;
}
