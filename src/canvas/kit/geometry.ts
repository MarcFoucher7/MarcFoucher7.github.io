import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const UP = new Vector3(0, 1, 0);

/** Cylindre orienté entre deux points (tube de pied, tirant, jambe). */
export function rod(a: Vector3, b: Vector3, radius: number, segments = 10): BufferGeometry {
  const dir = new Vector3().subVectors(b, a);
  const length = dir.length();
  const g = new CylinderGeometry(radius, radius, length, segments, 1, false);
  const q = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
  const m = new Matrix4().compose(
    new Vector3().addVectors(a, b).multiplyScalar(0.5),
    q,
    new Vector3(1, 1, 1),
  );
  g.applyMatrix4(m);
  return g;
}

/** Fusionne en une seule géométrie (un seul draw call), en ne gardant que position/normal/uv. */
export function merge(parts: BufferGeometry[]): BufferGeometry {
  const clean = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    for (const name of Object.keys(g.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    }
    return g;
  });
  const merged = mergeGeometries(clean, false);
  if (!merged) throw new Error('Fusion de géométries impossible');
  return merged;
}

/**
 * Cercle de fût. Métal : profil « triple flange » tourné (rebord haut roulé, collerette
 * basse où passent les tiges). Bois (grosse caisse) : bandeau à chants arrondis.
 * Le plan de la peau est en y = 0, le cercle monte vers +Y.
 */
export function hoopGeometry(radius: number, wood: boolean): BufferGeometry {
  const r = radius;
  const pts = wood
    ? [
        [r + 0.004, -0.03],
        [r + 0.017, -0.03],
        [r + 0.02, -0.026],
        [r + 0.02, 0.012],
        [r + 0.017, 0.016],
        [r + 0.006, 0.016],
        [r + 0.003, 0.012],
        [r + 0.004, -0.03],
      ]
    : [
        [r + 0.0135, -0.0135],
        [r + 0.0135, -0.0115],
        [r + 0.0045, -0.0105],
        [r + 0.0045, 0.0075],
        [r + 0.0025, 0.0105],
        [r - 0.0005, 0.0105],
        [r - 0.001, 0.0085],
        [r + 0.002, 0.007],
        [r + 0.002, -0.0125],
        [r + 0.0135, -0.0135],
      ];
  const g = new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)),
    wood ? 72 : 80,
  );
  g.computeVertexNormals();
  return g;
}

/**
 * Peau avec sa collerette : surface plane, puis le film redescend sous le cercle.
 * UV planaires (texture ronde centrée), normale vers +Y.
 */
export function headGeometry(radius: number): BufferGeometry {
  const r = radius;
  const pts = [
    [r + 0.001, -0.016],
    [r + 0.001, -0.007],
    [r * 0.992, -0.002],
    [r * 0.972, 0],
    [r * 0.5, 0],
    [0.0004, 0],
  ];
  const g = new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)),
    72,
  );
  const pos = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / (2 * r) + 0.5, -pos.getZ(i) / (2 * r) + 0.5);
  }
  g.computeVertexNormals();
  return g;
}

/** Baguette : manche, épaule effilée, olive. Axe Y, longueur 41 cm. */
export function stickGeometry(): BufferGeometry {
  const pts = [
    [0.0004, 0],
    [0.0062, 0.002],
    [0.0072, 0.02],
    [0.0072, 0.3],
    [0.0036, 0.385],
    [0.0034, 0.392],
    [0.0052, 0.4],
    [0.0048, 0.408],
    [0.0004, 0.412],
  ];
  return new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)),
    10,
  );
}

/** Coquille de cymbale : profil cloche + bombé + bord, tourné autour de Y. */
export function cymbalGeometry(radius: number, bell: number, bow: number): LatheGeometry {
  const pts: Vector2[] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = t * radius;
    let y: number;
    if (r < bell) {
      // Cloche : dôme arrondi.
      const k = r / bell;
      y = bow + bell * 0.42 * Math.sqrt(Math.max(0, 1 - k * k * k));
    } else {
      // Bombé : décroissance douce vers le bord.
      const k = (r - bell) / (radius - bell);
      y = bow * (1 - Math.pow(k, 0.8));
    }
    pts.push(new Vector2(Math.max(r, 0.0005), y));
  }
  return new LatheGeometry(pts, 96);
}

/**
 * Pied trépied : jambes à double entretoise, tube bas large et tube haut plus fin
 * (télescopique), colliers de serrage à vis papillon.
 */
export function tripodGeometry(height: number, spread: number, collar = 0.32): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const hub = new Vector3(0, collar, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const foot = new Vector3(Math.cos(a) * spread, 0.02, Math.sin(a) * spread);
    parts.push(rod(hub, foot, 0.0075, 8));
    // Entretoise vers le collier bas.
    parts.push(
      rod(
        new Vector3(0, collar * 0.42, 0),
        foot
          .clone()
          .multiplyScalar(0.58)
          .setY(collar * 0.44),
        0.0045,
        6,
      ),
    );
  }
  const split = Math.max(collar + 0.08, height * 0.58);
  parts.push(rod(new Vector3(0, collar * 0.3, 0), new Vector3(0, split, 0), 0.0125, 12));
  parts.push(rod(new Vector3(0, split - 0.04, 0), new Vector3(0, height, 0), 0.0095, 12));
  for (const [y, rad] of [
    [collar, 0.019],
    [collar * 0.42, 0.016],
    [split, 0.017],
  ] as const) {
    const c = new CylinderGeometry(rad, rad, 0.034, 14);
    c.translate(0, y, 0);
    parts.push(c);
    // Vis papillon.
    const screw = new CylinderGeometry(0.004, 0.004, 0.03, 6);
    screw.rotateZ(Math.PI / 2);
    screw.translate(rad + 0.012, y, 0);
    parts.push(screw);
    const wing = new BoxGeometry(0.006, 0.026, 0.012);
    wing.translate(rad + 0.03, y, 0);
    parts.push(wing);
  }
  return merge(parts);
}

/** Patins en caoutchouc d'un trépied (matériau noir, fusionnés à part). */
export function tripodFeetGeometry(spread: number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const foot = new CylinderGeometry(0.013, 0.017, 0.034, 10);
    foot.translate(Math.cos(a) * spread, 0.017, Math.sin(a) * spread);
    parts.push(foot);
  }
  return merge(parts);
}

/** Perche de cymbale (bras incliné) au sommet d'un pied, terminée par le tilter. */
export function boomGeometry(from: Vector3, to: Vector3): BufferGeometry {
  const parts = [rod(from, to, 0.008)];
  const joint = new SphereGeometry(0.02, 12, 10);
  joint.translate(from.x, from.y, from.z);
  parts.push(joint);
  const tilter = new CylinderGeometry(0.012, 0.012, 0.05, 12);
  tilter.translate(to.x, to.y + 0.02, to.z);
  parts.push(tilter);
  return merge(parts);
}

/** Feutres + écrou papillon d'une cymbale (au centre, au-dessus et au-dessous). */
export function feltGeometry(): BufferGeometry {
  const a = new CylinderGeometry(0.02, 0.02, 0.012, 16);
  a.translate(0, 0.03, 0);
  const b = new CylinderGeometry(0.02, 0.02, 0.012, 16);
  b.translate(0, -0.006, 0);
  const wing = new BoxGeometry(0.045, 0.012, 0.008);
  wing.translate(0, 0.045, 0);
  return merge([a, b, wing]);
}

/** Siège du batteur. */
export function throneGeometry(): { seat: BufferGeometry; frame: BufferGeometry } {
  const seat = new CylinderGeometry(0.19, 0.17, 0.09, 40);
  seat.translate(0, 0.52, 0);
  const edge = new TorusGeometry(0.18, 0.025, 10, 40);
  edge.rotateX(Math.PI / 2);
  edge.translate(0, 0.545, 0);
  return { seat: merge([seat, edge]), frame: tripodGeometry(0.47, 0.3, 0.2) };
}

/** Pédale de grosse caisse : plaque, cadre, axe et batte (la batte est séparée pour l'animer). */
export function pedalGeometry(): { frame: BufferGeometry; plate: BufferGeometry } {
  const base = new BoxGeometry(0.1, 0.012, 0.32);
  base.translate(0, 0.006, -0.02);
  const p1 = rod(new Vector3(-0.05, 0.01, 0.12), new Vector3(-0.05, 0.2, 0.12), 0.008);
  const p2 = rod(new Vector3(0.05, 0.01, 0.12), new Vector3(0.05, 0.2, 0.12), 0.008);
  const axle = rod(new Vector3(-0.06, 0.2, 0.12), new Vector3(0.06, 0.2, 0.12), 0.006);
  const plate = new BoxGeometry(0.085, 0.01, 0.24);
  plate.rotateX(-0.22);
  plate.translate(0, 0.06, -0.05);
  return { frame: merge([base, p1, p2, axle]), plate };
}

/** Batte de pédale (pivot à l'origine). */
export function beaterGeometry(): BufferGeometry {
  const shaft = rod(new Vector3(0, 0, 0), new Vector3(0, 0.2, 0), 0.004);
  const head = new SphereGeometry(0.026, 14, 10);
  head.scale(1, 1.1, 0.8);
  head.translate(0, 0.21, 0);
  return merge([shaft, head]);
}

/** Coquille de tirant : corps bombé plaqué contre le fût (axe Y, face avant en +X). */
export function lugGeometry(length: number): BufferGeometry {
  const body = new CapsuleGeometry(0.0062, Math.max(0.004, length - 0.0124), 4, 10);
  body.scale(0.85, 1, 1.15);
  return body;
}

/**
 * Tige de tension : le haut de la géométrie (y = 0) est la tête, la tige descend vers -Y.
 * Avec `claw`, une griffe coiffe le cercle en bois (grosse caisse) et la tête devient une clé en T.
 */
export function tensionRodGeometry(length: number, claw = false): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const shaft = new CylinderGeometry(0.0024, 0.0024, length, 6);
  shaft.translate(0, -length / 2, 0);
  parts.push(shaft);
  if (claw) {
    const hook = new BoxGeometry(0.03, 0.01, 0.016);
    hook.translate(-0.008, 0.004, 0);
    const lip = new BoxGeometry(0.006, 0.02, 0.016);
    lip.translate(-0.021, -0.004, 0);
    const back = new BoxGeometry(0.008, 0.05, 0.014);
    back.translate(0.004, -0.02, 0);
    const tee = new CylinderGeometry(0.003, 0.003, 0.034, 6);
    tee.rotateX(Math.PI / 2);
    tee.translate(0, 0.016, 0);
    const stem = new CylinderGeometry(0.0035, 0.0035, 0.014, 6);
    stem.translate(0, 0.01, 0);
    parts.push(hook, lip, back, tee, stem);
  } else {
    const head = new BoxGeometry(0.0062, 0.007, 0.0062);
    head.translate(0, 0.0035, 0);
    const washer = new CylinderGeometry(0.0052, 0.0052, 0.0016, 10);
    parts.push(head, washer);
  }
  return merge(parts);
}
