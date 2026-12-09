import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferAttribute,
  IcosahedronGeometry,
  MathUtils,
  MeshPhysicalMaterial,
  Quaternion,
  Vector3,
  type Group,
} from 'three';
import { useApp } from '../../store/app';
import { d20Texture, d20Uv } from '../kit/textures';
import { D20_SPOT, TABLE } from './table';

const SIZE = 0.085;
const TABLE_TOP = TABLE.top;
const UP = new Vector3(0, 1, 0);
const FONT = 'Big Shoulders Display Variable';

/** Une orientation par étape : une face différente vers le haut, puis un quart de tour. */
function faceOrientations(): Quaternion[] {
  const g = new IcosahedronGeometry(1, 0);
  const pos = g.getAttribute('position');
  const normals: Vector3[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const a = new Vector3().fromBufferAttribute(pos, i);
    const b = new Vector3().fromBufferAttribute(pos, i + 1);
    const c = new Vector3().fromBufferAttribute(pos, i + 2);
    normals.push(a.add(b).add(c).normalize());
  }
  g.dispose();
  return [0, 7, 13, 4, 17, 10].map((index, k) => {
    const n = normals[index] as Vector3;
    const q = new Quaternion().setFromUnitVectors(n, UP);
    return new Quaternion().setFromAxisAngle(UP, k * 1.3).multiply(q);
  });
}

/** Icosaèdre dont chaque face pointe sur son numéro ; les faces opposées totalisent 21. */
function dieGeometry(): IcosahedronGeometry {
  const g = new IcosahedronGeometry(SIZE, 0);
  const pos = g.getAttribute('position');
  const faces = pos.count / 3;
  const normals: Vector3[] = [];
  for (let f = 0; f < faces; f++) {
    const n = new Vector3();
    for (let k = 0; k < 3; k++) n.add(new Vector3().fromBufferAttribute(pos, f * 3 + k));
    normals.push(n.normalize());
  }
  const value = new Array<number>(faces).fill(0);
  let next = 1;
  for (let f = 0; f < faces; f++) {
    if (value[f] !== 0) continue;
    const n = normals[f] as Vector3;
    const opposite = normals.findIndex((m) => m.dot(n) < -0.99);
    value[f] = next;
    if (opposite >= 0) value[opposite] = 21 - next;
    next++;
  }
  const uv = new Float32Array(pos.count * 2);
  for (let f = 0; f < faces; f++) {
    d20Uv((value[f] ?? 1) - 1).forEach(([u, v], k) => {
      uv[(f * 3 + k) * 2] = u;
      uv[(f * 3 + k) * 2 + 1] = v;
    });
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
}

/**
 * Le D20 posé sur le guéridon, clin d'œil aux dés 3D du stage ALL4TEC : résine ambrée,
 * faces numérotées. Il roule (slerp de quaternions) à chaque étape de l'étude de cas.
 */
export function D20() {
  const ref = useRef<Group>(null);
  const geo = useMemo(() => dieGeometry(), []);
  const mat = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: '#e0661f',
        roughness: 0.22,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        flatShading: true,
        emissive: '#ff5a1a',
        emissiveIntensity: 0.05,
      }),
    [],
  );
  // Les numéros attendent la police d'affichage (même principe que le logo de grosse caisse).
  useEffect(() => {
    let alive = true;
    let tex: ReturnType<typeof d20Texture> | null = null;
    const paint = (): void => {
      if (!alive) return;
      tex = d20Texture(FONT);
      mat.color.set('#ffffff');
      mat.map = tex;
      mat.needsUpdate = true;
    };
    document.fonts.load(`800 70px "${FONT}"`).then(paint, paint);
    return () => {
      alive = false;
      tex?.dispose();
    };
  }, [mat]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const orientations = useMemo(() => faceOrientations(), []);
  const roll = useRef({ step: -1, age: 9 });

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const { stageStep } = useApp.getState();
    if (stageStep !== roll.current.step) {
      roll.current = { step: stageStep, age: 0 };
    }
    roll.current.age += delta;
    const target = orientations[stageStep] ?? (orientations[0] as Quaternion);
    g.quaternion.slerp(target, 1 - Math.exp(-delta * 7));
    // Petit saut au lancer.
    const t = roll.current.age;
    const hop = t < 0.5 ? Math.sin((t / 0.5) * Math.PI) * 0.08 : 0;
    g.position.y = MathUtils.lerp(
      g.position.y,
      TABLE_TOP + SIZE * 0.8 + hop,
      1 - Math.exp(-delta * 18),
    );
  });

  return (
    <group ref={ref} position={[D20_SPOT[0], TABLE_TOP + SIZE * 0.8, D20_SPOT[1]]}>
      <mesh geometry={geo} material={mat} castShadow />
    </group>
  );
}
