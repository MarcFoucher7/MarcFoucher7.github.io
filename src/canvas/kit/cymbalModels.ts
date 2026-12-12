import { BufferGeometry, Float32BufferAttribute, type Mesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/** Pièces d'une cymbale modélisée avec Sculta (tools/models/cymbals.py). */
export interface CymbalModel {
  shell: BufferGeometry;
  metal: BufferGeometry;
  felt: BufferGeometry;
}

const URL = '/models/cymbals.glb';
let pending: Promise<Map<string, CymbalModel>> | null = null;

/**
 * Remet une géométrie quantifiée (meshopt, KHR_mesh_quantization) en Float32 et y applique
 * la transformation du nœud : les composants n'utilisent que la géométrie.
 */
function bake(mesh: Mesh): BufferGeometry {
  mesh.updateWorldMatrix(true, false);
  const src = mesh.geometry;
  const out = new BufferGeometry();
  for (const name of ['position', 'normal'] as const) {
    const a = src.getAttribute(name);
    if (!a) continue;
    const arr = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) {
      arr[i * 3] = a.getX(i);
      arr[i * 3 + 1] = a.getY(i);
      arr[i * 3 + 2] = a.getZ(i);
    }
    out.setAttribute(name, new Float32BufferAttribute(arr, 3));
  }
  if (src.index) out.setIndex(Array.from(src.index.array));
  out.applyMatrix4(mesh.matrixWorld);
  return out;
}

/**
 * UV de tournage : u autour de l'axe, v le long du rayon. Les sillons de la texture
 * cymbalTexture() tombent alors en cercles concentriques, comme sur la LatheGeometry.
 */
function latheUv(g: BufferGeometry): void {
  const p = g.getAttribute('position');
  g.computeBoundingBox();
  const box = g.boundingBox;
  const radius = box ? Math.max(box.max.x, -box.min.x) : 1;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    uv[i * 2] = Math.atan2(z, x) / (Math.PI * 2) + 0.5;
    uv[i * 2 + 1] = Math.hypot(x, z) / radius;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
}

/**
 * Charge une seule fois les cymbales modélisées (70 ko). En cas d'échec, la promesse est
 * rejetée et les composants gardent la version procédurale. Les géométries vivent aussi
 * longtemps que la page (partagées, jamais recréées).
 */
export function loadCymbalModels(): Promise<Map<string, CymbalModel>> {
  pending ??= new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(URL)
    .then((gltf) => {
      const parts = new Map<string, BufferGeometry>();
      gltf.scene.traverse((o) => {
        const mesh = o as Mesh;
        if (mesh.isMesh) parts.set(mesh.name, bake(mesh));
      });
      const models = new Map<string, CymbalModel>();
      for (const id of ['crash', 'ride']) {
        const shell = parts.get(`${id}_shell`);
        const metal = parts.get(`${id}_metal`);
        const felt = parts.get(`${id}_felt`);
        if (!shell || !metal || !felt) continue;
        latheUv(shell);
        models.set(id, { shell, metal, felt });
      }
      return models;
    });
  return pending;
}
