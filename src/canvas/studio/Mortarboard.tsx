import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Group,
} from 'three';
import { butCompetences } from '../../content/but';
import { useApp } from '../../store/app';
import { merge } from '../kit/geometry';
import { normalFromHeight, weaveNormal } from '../kit/textures';
import { MORTAR_SPOT, TABLE } from './table';

// Dimensions réelles d'un mortier (mètres).
const SKULL_H = 0.07;
const BOARD = 0.245;
const BOARD_T = 0.006;
const TOP = SKULL_H + BOARD_T;
/** Coin du plateau où pend le gland (repère local). */
const CORNER = new Vector3(BOARD / 2 + 0.002, TOP, BOARD / 2 + 0.002);
/** Axe de balancement du gland : le rayon vers le coin (il oscille tangentiellement). */
const SWING_AXIS = new Vector3(1, 0, 1).normalize();
const Y = new Vector3(0, 1, 0);
const STEP = (Math.PI * 2) / butCompetences.length;
/** Orientation au repos : le gland face à la caméra de la rubrique. */
const BASE_YAW = 0.35;

/** Calotte (profil tourné, ourlet en bas) et plateau carré aux arêtes adoucies. */
function capGeometry(): BufferGeometry {
  const profile = [
    new Vector2(0.084, 0.058),
    new Vector2(0.086, 0.004),
    new Vector2(0.089, 0),
    new Vector2(0.093, 0.003),
    new Vector2(0.094, 0.012),
    new Vector2(0.092, 0.016),
    new Vector2(0.095, 0.04),
    new Vector2(0.099, SKULL_H),
    new Vector2(0, SKULL_H),
  ];
  const skull = new LatheGeometry(profile, 48);

  const h = BOARD / 2 - 0.004;
  const r = 0.006;
  const shape = new Shape();
  shape.moveTo(-h + r, -h);
  shape.lineTo(h - r, -h);
  shape.quadraticCurveTo(h, -h, h, -h + r);
  shape.lineTo(h, h - r);
  shape.quadraticCurveTo(h, h, h - r, h);
  shape.lineTo(-h + r, h);
  shape.quadraticCurveTo(-h, h, -h, h - r);
  shape.lineTo(-h, -h + r);
  shape.quadraticCurveTo(-h, -h, -h + r, -h);
  const board = new ExtrudeGeometry(shape, {
    depth: BOARD_T - 0.003,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 4,
  });
  board.rotateX(-Math.PI / 2);
  board.translate(0, SKULL_H + 0.0015, 0);
  // UV du plateau à l'échelle du tissu (la trame se répète tous les ~3 cm).
  const uv = board.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 30, uv.getY(i) * 30);
  return merge([skull, board]);
}

/** Bouton central et cordon qui court sur le plateau jusqu'au coin. */
function cordGeometry(): BufferGeometry {
  const button = new CylinderGeometry(0.011, 0.013, 0.006, 20).translate(0, TOP + 0.003, 0);
  const lift = TOP + 0.0035;
  const path = new CatmullRomCurve3([
    new Vector3(0, lift, 0),
    new Vector3(0.035, lift, 0.045),
    new Vector3(0.08, lift, 0.09),
    new Vector3(CORNER.x, lift - 0.001, CORNER.z),
  ]);
  const cord = new TubeGeometry(path, 24, 0.0022, 6, false);
  return merge([button, cord]);
}

/** Gland : cordon pendant, tête et faisceau de fils (repère : point d'attache au coin). */
function tasselGeometry(): BufferGeometry {
  // Assez court pour pendre sans toucher le plateau du guéridon (7,6 cm sous le coin).
  const drop = new CylinderGeometry(0.002, 0.002, 0.018, 6).translate(0, -0.009, 0);
  const head = new SphereGeometry(0.0072, 16, 10).scale(1, 1.25, 1).translate(0, -0.024, 0);
  const band = new CylinderGeometry(0.0062, 0.0062, 0.005, 16).translate(0, -0.033, 0);
  const strands = new CylinderGeometry(0.006, 0.0115, 0.032, 28, 1, true).translate(0, -0.051, 0);
  const end = new CylinderGeometry(0.0115, 0.0, 0.003, 28).translate(0, -0.0685, 0);
  return merge([drop, head, band, strands, end]);
}

/** Relief des fils du gland : stries verticales. */
function strandNormal(): ReturnType<typeof normalFromHeight> {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 8;
  const ctx = c.getContext('2d');
  if (ctx) {
    for (let x = 0; x < 128; x++) {
      const v = 128 + Math.sin(x * 1.7) * 60 + Math.sin(x * 0.53) * 40;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, 0, 1, 8);
    }
  }
  return normalFromHeight(c, 3);
}

/** Vrai si le pointeur est sur un élément d'interface : on ne clique pas à travers le texte. */
function blocked(e: ThreeEvent<MouseEvent>): boolean {
  const target = e.nativeEvent.target as HTMLElement | null;
  const { menuOpen, loaded } = useApp.getState();
  return (
    Boolean(target?.closest?.('a, button, input, textarea, select, [data-ui]')) ||
    menuOpen ||
    !loaded
  );
}

/**
 * Mortier posé sur le guéridon (variante /veillard/). Il tourne d'un sixième de tour par
 * compétence BUT (quaternion + slerp) et son gland se balance à chaque changement.
 * Un clic passe à la compétence suivante.
 */
export function Mortarboard() {
  const root = useRef<Group>(null);
  const tassel = useRef<Group>(null);
  const geo = useMemo(
    () => ({ cap: capGeometry(), cord: cordGeometry(), tassel: tasselGeometry() }),
    [],
  );
  const mat = useMemo(() => {
    const weave = weaveNormal();
    const strands = strandNormal();
    return {
      fabric: new MeshPhysicalMaterial({
        color: '#1b171d',
        roughness: 0.82,
        sheen: 1,
        sheenColor: '#6d5a72',
        sheenRoughness: 0.45,
        normalMap: weave,
        normalScale: new Vector2(0.6, 0.6),
      }),
      gold: new MeshStandardMaterial({
        color: '#ff9a2e',
        roughness: 0.5,
        metalness: 0.15,
        emissive: '#ff7a1a',
        emissiveIntensity: 0.08,
        normalMap: strands,
        normalScale: new Vector2(0.8, 0.8),
      }),
      textures: [weave, strands],
    };
  }, []);
  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      mat.fabric.dispose();
      mat.gold.dispose();
      mat.textures.forEach((t) => t.dispose());
    },
    [geo, mat],
  );

  const sim = useMemo(
    () => ({
      target: new Quaternion(),
      yaw: BASE_YAW,
      yawVel: 0,
      swing: 0,
      swingVel: 0,
      index: -1,
      age: 9,
      q: new Quaternion(),
    }),
    [],
  );

  useFrame((state, rawDelta) => {
    const g = root.current;
    const t = tassel.current;
    if (!g || !t) return;
    const delta = Math.min(rawDelta, 0.1);
    const { butIndex } = useApp.getState();
    if (butIndex !== sim.index) {
      sim.index = butIndex;
      sim.age = 0;
      sim.target.setFromAxisAngle(Y, BASE_YAW + butIndex * STEP);
    }
    sim.age += delta;

    // Rotation amortie vers la compétence active, petit soulèvement pendant le geste.
    g.quaternion.slerp(sim.target, 1 - Math.exp(-delta * 5));
    const lift = sim.age < 0.6 ? Math.sin((sim.age / 0.6) * Math.PI) * 0.025 : 0;
    g.position.y = TABLE.top + lift;

    // Vitesse de lacet mesurée → impulsion du pendule (le gland traîne derrière le plateau).
    const yaw = 2 * Math.atan2(g.quaternion.y, g.quaternion.w);
    let dYaw = yaw - sim.yaw;
    dYaw = Math.atan2(Math.sin(dYaw), Math.cos(dYaw));
    sim.yaw = yaw;
    const vel = dYaw / Math.max(delta, 1e-4);
    const accel = (vel - sim.yawVel) / Math.max(delta, 1e-4);
    sim.yawVel = vel;
    const idle = Math.sin(state.clock.elapsedTime * 1.3) * 0.015;
    const force = -38 * (sim.swing - idle) - 2.6 * sim.swingVel - accel * 0.012;
    sim.swingVel += force * delta;
    sim.swing = Math.max(-1, Math.min(1, sim.swing + sim.swingVel * delta));
    t.quaternion.copy(sim.q.setFromAxisAngle(SWING_AXIS, sim.swing));
  });

  const onClick = (e: ThreeEvent<MouseEvent>): void => {
    if (blocked(e)) return;
    e.stopPropagation();
    const { butIndex, setButIndex } = useApp.getState();
    setButIndex((butIndex + 1) % butCompetences.length);
  };

  return (
    <group ref={root} position={[MORTAR_SPOT[0], TABLE.top, MORTAR_SPOT[1]]} onClick={onClick}>
      <mesh geometry={geo.cap} material={mat.fabric} castShadow receiveShadow />
      <mesh geometry={geo.cord} material={mat.gold} castShadow />
      <group ref={tassel} position={[CORNER.x, CORNER.y + 0.0015, CORNER.z]}>
        <mesh geometry={geo.tassel} material={mat.gold} castShadow />
      </group>
    </group>
  );
}
