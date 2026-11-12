import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  MathUtils,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  RingGeometry,
  TorusGeometry,
  Vector3,
  type InstancedMesh,
  type Material,
  type Mesh,
  type MeshPhysicalMaterial,
  type MeshStandardMaterial,
} from 'three';
import { PIECE_IDS, type PieceId } from '../../kit/ids';
import { kitState } from '../state';
import { headGeometry, hoopGeometry, lugGeometry, merge, tensionRodGeometry } from './geometry';
import type { DrumShape } from './layout';
import type { KitMaterials } from './materials';

interface DrumProps {
  id: PieceId;
  shape: DrumShape;
  mats: KitMaterials;
  /** Peau du dessus personnalisée (logo de la grosse caisse). */
  topHead?: Material;
}

const HIGHLIGHT = new Color('#3fd9c6');
const ONE = new Vector3(1, 1, 1);
const Y_AXIS = new Vector3(0, 1, 0);
const FLIP = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI);

/**
 * Un fût complet, axe local Y : coque laquée, intérieur bois, peaux, cercles, tirants.
 * Chaque composant s'écarte le long de l'axe dans la vue éclatée ; la peau s'illumine
 * et une onde la parcourt à chaque frappe.
 */
export function Drum({ id, shape, mats, topHead }: DrumProps) {
  const { radius: r, depth: d, lugs, woodHoop = false, dot = false } = shape;
  const doubleLugs = d > 0.3;
  const lugCount = doubleLugs ? lugs * 2 : lugs;
  // Coquilles : une longue au centre (caisse claire, toms) ou deux courtes (fûts profonds).
  const lugLen = doubleLugs ? 0.046 : Math.min(0.075, d * 0.42);
  const lugY = doubleLugs ? d / 2 - 0.085 : 0;
  // Hauteur de la tête de tige par rapport au plan de la peau, et longueur jusqu'à la coquille.
  const rodTop = woodHoop ? 0.02 : -0.0085;
  const rodLen = Math.max(0.02, d / 2 + rodTop - (lugY + lugLen / 2) + 0.008);
  const rodRadius = woodHoop ? r + 0.0235 : r + 0.009;

  const geo = useMemo(() => {
    const head = headGeometry(r);
    // Intérieur du fût et chanfreins (épaisseur du bois visible dans la vue éclatée).
    const edge = new RingGeometry(r - 0.007, r, 80, 1);
    const inner = merge([
      new CylinderGeometry(r - 0.007, r - 0.007, d, 80, 1, true),
      edge
        .clone()
        .rotateX(-Math.PI / 2)
        .translate(0, d / 2, 0),
      edge
        .clone()
        .rotateX(Math.PI / 2)
        .translate(0, -d / 2, 0),
    ]);
    edge.dispose();
    // Badge et œillet d'évent, entre deux coquilles.
    const theta = (id === 'kick' ? Math.PI : 0) - Math.PI / lugs;
    const arc = 0.036 / r;
    const plate = new CylinderGeometry(
      r + 0.0012,
      r + 0.0012,
      0.026,
      8,
      1,
      true,
      theta - arc / 2,
      arc,
    );
    const vent = new TorusGeometry(0.0045, 0.0016, 6, 14);
    const va = theta + arc * 1.2;
    vent.rotateY(va);
    vent.translate(Math.sin(va) * (r + 0.001), 0, Math.cos(va) * (r + 0.001));
    return {
      shell: new CylinderGeometry(r, r, d, 80, 1, true),
      inner,
      top: head,
      bottom: head.clone().rotateX(Math.PI),
      hoop: hoopGeometry(r, woodHoop),
      lug: lugGeometry(lugLen),
      rod: tensionRodGeometry(rodLen, woodHoop),
      badge: merge([plate, vent]),
      ring: new RingGeometry(0.9, 1, 64).rotateX(-Math.PI / 2),
    };
  }, [id, r, d, lugs, woodHoop, lugLen, rodLen]);

  const mat = useMemo(
    () => ({
      shell: mats.lacquer.clone() as MeshPhysicalMaterial,
      head: (dot ? mats.headDot : mats.head).clone() as MeshStandardMaterial,
      ring: new MeshBasicMaterial({
        color: '#ffb35c',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
        blending: AdditiveBlending,
      }),
    }),
    [mats, dot],
  );

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mat).forEach((m) => m.dispose());
    },
    [geo, mat],
  );

  const topHoop = useRef<Mesh>(null);
  const bottomHoop = useRef<Mesh>(null);
  const topHeadRef = useRef<Mesh>(null);
  const bottomHeadRef = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const lugMesh = useRef<InstancedMesh>(null);
  const rodMesh = useRef<InstancedMesh>(null);
  const last = useRef(-1);

  const tmp = useMemo(
    () => ({ m: new Matrix4(), p: new Vector3(), q: new Quaternion(), qf: new Quaternion() }),
    [],
  );

  /** Place tirants et tiges en fonction de l'éclatement (seulement quand il change). */
  const layoutLugs = (e: number): void => {
    const lm = lugMesh.current;
    const rm = rodMesh.current;
    if (!lm || !rm) return;
    const out = e * 0.07;
    const hoopShift = e * (0.22 + d * 0.45);
    for (let i = 0; i < lugs; i++) {
      const a = (i / lugs) * Math.PI * 2 + Math.PI / lugs;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      // +X local vers l'extérieur du fût.
      tmp.q.setFromAxisAngle(Y_AXIS, -a);
      tmp.qf.copy(tmp.q).multiply(FLIP);
      const lr = r + 0.0048 + out;
      if (doubleLugs) {
        lm.setMatrixAt(i * 2, tmp.m.compose(tmp.p.set(cos * lr, lugY, sin * lr), tmp.q, ONE));
        lm.setMatrixAt(i * 2 + 1, tmp.m.compose(tmp.p.set(cos * lr, -lugY, sin * lr), tmp.q, ONE));
      } else {
        lm.setMatrixAt(i, tmp.m.compose(tmp.p.set(cos * lr, 0, sin * lr), tmp.q, ONE));
      }
      const rr = rodRadius + out * (woodHoop ? 0 : 1);
      const yTop = d / 2 + rodTop + hoopShift;
      rm.setMatrixAt(i * 2, tmp.m.compose(tmp.p.set(cos * rr, yTop, sin * rr), tmp.q, ONE));
      rm.setMatrixAt(i * 2 + 1, tmp.m.compose(tmp.p.set(cos * rr, -yTop, sin * rr), tmp.qf, ONE));
    }
    lm.instanceMatrix.needsUpdate = true;
    rm.instanceMatrix.needsUpdate = true;
  };

  useFrame((_, delta) => {
    const e = kitState.explode;
    if (Math.abs(e - last.current) > 0.0005) {
      layoutLugs(e);
      last.current = e;
    }
    const hoopShift = e * (0.22 + d * 0.45);
    const headShift = e * (0.11 + d * 0.25);
    const energy = kitState.energy[id];
    // La peau s'enfonce puis revient (amortissement rapide).
    const flex = -0.006 * energy.value * Math.cos(energy.age * 55) * Math.exp(-energy.age * 9);
    if (topHoop.current) topHoop.current.position.y = d / 2 + 0.002 + hoopShift;
    if (bottomHoop.current) bottomHoop.current.position.y = -d / 2 - 0.002 - hoopShift;
    if (topHeadRef.current) topHeadRef.current.position.y = d / 2 + 0.001 + headShift + flex;
    if (bottomHeadRef.current) bottomHeadRef.current.position.y = -d / 2 - 0.001 - headShift;

    const glow = energy.value * 0.9;
    const target = topHead ?? mat.head;
    if ('emissiveIntensity' in target) {
      (target as MeshStandardMaterial).emissiveIntensity = glow;
    }

    // Onde circulaire sur la peau.
    if (ring.current) {
      const age = energy.age;
      const k = Math.min(1, age / 0.45);
      ring.current.position.y = d / 2 + 0.004 + headShift + flex;
      ring.current.scale.setScalar(r * (0.12 + 0.86 * Math.sqrt(k)));
      mat.ring.opacity = energy.value * (1 - k) * 0.95;
      ring.current.visible = mat.ring.opacity > 0.01;
    }

    // Surbrillance au survol ou quand la pièce est mise en avant.
    const lit = kitState.hovered === id || PIECE_IDS[kitState.focus] === id;
    mat.shell.emissive.copy(HIGHLIGHT);
    mat.shell.emissiveIntensity = MathUtils.damp(
      mat.shell.emissiveIntensity,
      lit ? 0.22 : 0,
      8,
      delta,
    );
  });

  const hoopMaterial = woodHoop ? mat.shell : mats.chrome;

  return (
    <group>
      <mesh geometry={geo.shell} material={mat.shell} castShadow receiveShadow />
      <mesh geometry={geo.inner} material={mats.wood} />
      <mesh ref={topHeadRef} geometry={geo.top} material={topHead ?? mat.head} receiveShadow />
      <mesh ref={bottomHeadRef} geometry={geo.bottom} material={woodHoop ? mat.head : mats.reso} />
      <mesh ref={topHoop} geometry={geo.hoop} material={hoopMaterial} castShadow />
      <mesh ref={bottomHoop} geometry={geo.hoop} material={hoopMaterial} rotation-x={Math.PI} />
      <instancedMesh ref={lugMesh} args={[geo.lug, mats.chrome, lugCount]} castShadow />
      <instancedMesh ref={rodMesh} args={[geo.rod, mats.chrome, lugs * 2]} castShadow />
      <mesh geometry={geo.badge} material={mats.badge} />
      <mesh ref={ring} geometry={geo.ring} material={mat.ring} visible={false} />
    </group>
  );
}
