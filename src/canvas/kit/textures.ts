import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

/** Couleur + relief (carte de normales) d'une même surface. */
export interface SurfaceMaps {
  map: Texture;
  normalMap: Texture;
}

/** Générateur pseudo-aléatoire déterministe : mêmes textures à chaque visite. */
export function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');
  return [c, ctx];
}

function toTexture(c: HTMLCanvasElement, color = true, repeat = false): CanvasTexture {
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  if (repeat) {
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
  }
  t.anisotropy = 4;
  return t;
}

/** Laque pailletée (« sparkle ») des fûts : fond profond + paillettes claires. */
export function sparkleTexture(base: string): Texture {
  const [c, ctx] = canvas(256, 256);
  const r = rng(11);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    ctx.fillStyle =
      v > 0.82 ? 'rgba(210,255,240,0.55)' : v > 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(120,230,200,0.18)';
    ctx.fillRect(r() * 256, r() * 256, 1 + r() * 1.4, 1 + r() * 1.4);
  }
  return toTexture(c, true, true);
}

/** Peau de frappe sablée : blanc cassé marbré, cercle central plus sombre en option. */
export function headTexture(dot: boolean): Texture {
  const [c, ctx] = canvas(512, 512);
  const r = rng(dot ? 21 : 22);
  ctx.fillStyle = '#ece3d2';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,100,80'},${0.05 + r() * 0.06})`;
    ctx.fillRect(r() * 512, r() * 512, 2, 2);
  }
  // Zone de frappe usée au centre.
  const g = ctx.createRadialGradient(256, 256, 10, 256, 256, 200);
  g.addColorStop(0, 'rgba(110,90,70,0.16)');
  g.addColorStop(1, 'rgba(110,90,70,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  if (dot) {
    ctx.fillStyle = 'rgba(40,30,25,0.55)';
    ctx.beginPath();
    ctx.arc(256, 256, 62, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

/** Sillons de tournage des cymbales, le long du profil (axe V de la LatheGeometry). */
export function cymbalTexture(): Texture {
  const [c, ctx] = canvas(32, 1024);
  const r = rng(31);
  for (let y = 0; y < 1024; y++) {
    const l = 0.78 + Math.sin(y * 0.9) * 0.08 + (r() - 0.5) * 0.18;
    const v = Math.round(255 * Math.min(1, Math.max(0.45, l)));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 32, 1);
  }
  const t = toTexture(c, true, true);
  t.repeat.set(24, 1);
  return t;
}

/** Relief des sillons de tournage (même répartition que cymbalTexture). */
export function cymbalNormal(): Texture {
  const [c, ctx] = canvas(8, 1024);
  const r = rng(32);
  for (let y = 0; y < 1024; y++) {
    const v = Math.round(255 * (0.5 + Math.sin(y * 1.7) * 0.28 + (r() - 0.5) * 0.4));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 8, 1);
  }
  const t = normalFromHeight(c, 1.4);
  t.repeat.set(8, 1);
  return t;
}

/**
 * Carte de normales calculée depuis une carte de hauteur en niveaux de gris (filtre de Sobel).
 * Le relief capte la lumière rasante : c'est ce qui donne de la matière au bois, au tissu, au métal.
 */
export function normalFromHeight(
  source: HTMLCanvasElement,
  strength: number,
  repeat = true,
): CanvasTexture {
  const w = source.width;
  const h = source.height;
  const src = source.getContext('2d')?.getImageData(0, 0, w, h).data;
  const [c, ctx] = canvas(w, h);
  if (!src) return toTexture(c, false, repeat);
  const out = ctx.createImageData(w, h);
  const at = (x: number, y: number): number =>
    (src[(((y + h) % h) * w + ((x + w) % w)) * 4] ?? 0) / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx =
        at(x + 1, y - 1) +
        2 * at(x + 1, y) +
        at(x + 1, y + 1) -
        (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const dy =
        at(x - 1, y + 1) +
        2 * at(x, y + 1) +
        at(x + 1, y + 1) -
        (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      const nx = -dx * strength;
      const ny = dy * strength;
      const len = Math.hypot(nx, ny, 1);
      const i = (y * w + x) * 4;
      out.data[i] = Math.round((nx / len) * 127.5 + 127.5);
      out.data[i + 1] = Math.round((ny / len) * 127.5 + 127.5);
      out.data[i + 2] = Math.round((1 / len) * 127.5 + 127.5);
      out.data[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return toTexture(c, false, repeat);
}

/** Grain fin répétable (peaux sablées, tissu, mousse) : bruit lissé en carte de normales. */
export function grainNormal(seed: number, size = 128, strength = 1.6): Texture {
  const [c, ctx] = canvas(size, size);
  const r = rng(seed);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = Math.round(r() * 255);
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return normalFromHeight(c, strength);
}

/** Trame tissée répétable (tapis, panneaux de tissu). */
export function weaveNormal(): Texture {
  const [c, ctx] = canvas(64, 64);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const over = (x + y) % 2 === 0;
      const g = ctx.createLinearGradient(
        x * 8,
        y * 8,
        x * 8 + (over ? 8 : 0),
        y * 8 + (over ? 0 : 8),
      );
      g.addColorStop(0, '#3a3a3a');
      g.addColorStop(0.5, '#e0e0e0');
      g.addColorStop(1, '#3a3a3a');
      ctx.fillStyle = g;
      ctx.fillRect(x * 8, y * 8, 8, 8);
    }
  }
  const t = normalFromHeight(c, 2.2);
  t.repeat.set(52, 42);
  return t;
}

/** Parquet de chêne : lames de longueur variable, veinage, joints creusés. */
export function floorTextures(): SurfaceMaps {
  const S = 1024;
  const [c, ctx] = canvas(S, S);
  const [hc, hx] = canvas(S, S);
  const r = rng(41);
  const rows = 8;
  const h = S / rows;
  // Une tuile couvre 2 m : lames de 25 cm de large, de 1 à 2 m de long.
  hx.fillStyle = '#9a9a9a';
  hx.fillRect(0, 0, S, S);
  for (let row = 0; row < rows; row++) {
    let x = -r() * 300;
    while (x < S) {
      const w = 520 + r() * 480;
      const tone = r();
      const cr = 104 + tone * 22;
      const cg = 68 + tone * 16;
      const cb = 42 + tone * 10;
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, row * h, w, h);
      // Veinage : filets sombres et clairs qui ondulent le long de la lame.
      for (let k = 0; k < 60; k++) {
        const dark = r() > 0.35;
        const alpha = 0.02 + r() * 0.05;
        ctx.strokeStyle = dark ? `rgba(30,14,6,${alpha})` : `rgba(255,214,160,${alpha * 0.7})`;
        hx.strokeStyle = dark ? `rgba(0,0,0,${alpha * 1.6})` : `rgba(255,255,255,${alpha})`;
        const lw = 0.5 + r() * 1.1;
        ctx.lineWidth = lw;
        hx.lineWidth = lw;
        const y0 = row * h + r() * h;
        const amp = 0.6 + r() * 2.4;
        const ph = r() * 20;
        ctx.beginPath();
        hx.beginPath();
        ctx.moveTo(x, y0);
        hx.moveTo(x, y0);
        for (let q = 0; q <= w; q += 24) {
          const yy = y0 + Math.sin(q * 0.006 + ph) * amp;
          ctx.lineTo(x + q, yy);
          hx.lineTo(x + q, yy);
        }
        ctx.stroke();
        hx.stroke();
      }
      // Joint en bout de lame.
      ctx.fillStyle = 'rgba(18,8,4,0.75)';
      ctx.fillRect(x, row * h, 2, h);
      hx.fillStyle = '#000';
      hx.fillRect(x - 1, row * h, 4, h);
      x += w;
    }
    ctx.fillStyle = 'rgba(18,8,4,0.7)';
    ctx.fillRect(0, row * h, S, 2);
    hx.fillStyle = '#000';
    hx.fillRect(0, row * h - 1, S, 4);
  }
  const map = toTexture(c, true, true);
  const normalMap = normalFromHeight(hc, 1.6);
  map.repeat.set(6, 6);
  normalMap.repeat.set(6, 6);
  map.anisotropy = 8;
  normalMap.anisotropy = 8;
  return { map, normalMap };
}

/** Ombre de contact douce (occlusion ambiante simulée) : disque sombre à bord fondu. */
export function contactShadowTexture(): Texture {
  const [c, ctx] = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.85)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.5)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return toTexture(c);
}

/** Faces du D20 : un triangle numéroté par case d'une grille 5 x 4 (voir d20Uv). */
export function d20Texture(display: string): Texture {
  const CELL = 200;
  const [c, ctx] = canvas(CELL * 5, CELL * 4);
  const r = rng(71);
  // Résine ambrée, légèrement marbrée.
  ctx.fillStyle = '#c2571a';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 260; i++) {
    const x = r() * c.width;
    const y = r() * c.height;
    const rad = 20 + r() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const warm = r() > 0.5;
    g.addColorStop(0, warm ? 'rgba(255,170,70,0.2)' : 'rgba(110,30,6,0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 0; n < 20; n++) {
    const cx = (n % 5) * CELL + CELL / 2;
    const cy = Math.floor(n / 5) * CELL + CELL * 0.58;
    const label = String(n + 1);
    ctx.font = `800 ${label.length > 1 ? 62 : 70}px "${display}", Impact, sans-serif`;
    ctx.fillStyle = 'rgba(60,18,4,0.55)';
    ctx.fillText(label, cx + 1.5, cy + 2.5);
    ctx.fillStyle = '#fff1dc';
    ctx.fillText(label, cx, cy);
    // 6 et 9 soulignés, comme sur un vrai dé.
    if (label === '6' || label === '9') ctx.fillRect(cx - 14, cy + 30, 28, 5);
  }
  const t = toTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Coordonnées UV des trois sommets de la face n du D20 dans la grille de d20Texture. */
export function d20Uv(n: number): [number, number][] {
  const u0 = (n % 5) / 5;
  const v0 = 1 - Math.floor(n / 5) / 4;
  const w = 1 / 5;
  const h = 1 / 4;
  return [
    [u0 + w * 0.5, v0 - h * 0.04],
    [u0 + w * 0.04, v0 - h * 0.9],
    [u0 + w * 0.96, v0 - h * 0.9],
  ];
}

/** Tapis de batterie aux couleurs du studio (bordeaux, ambre, sarcelle). */
export function rugTexture(): Texture {
  const [c, ctx] = canvas(1024, 820);
  const W = 1024;
  const H = 820;
  ctx.fillStyle = '#4a141c';
  ctx.fillRect(0, 0, W, H);
  const band = (inset: number, width: number, color: string): void => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  };
  band(18, 22, '#d98a2b');
  band(52, 30, '#1f6e66');
  band(84, 6, '#d98a2b');
  // Frise de losanges dans la bordure sarcelle.
  ctx.fillStyle = '#e9b765';
  for (let x = 70; x < W - 60; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 52);
    ctx.lineTo(x + 9, 43);
    ctx.lineTo(x + 18, 52);
    ctx.lineTo(x + 9, 61);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, H - 52);
    ctx.lineTo(x + 9, H - 61);
    ctx.lineTo(x + 18, H - 52);
    ctx.lineTo(x + 9, H - 43);
    ctx.fill();
  }
  // Médaillon central.
  ctx.save();
  ctx.translate(W / 2, H / 2);
  for (let i = 0; i < 4; i++) {
    const s = 230 - i * 52;
    ctx.fillStyle = ['#7a1f2b', '#d98a2b', '#1f6e66', '#2a0b10'][i] as string;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 1.35, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 1.35, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Usure : poussière claire.
  const r = rng(51);
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = `rgba(255,230,200,${r() * 0.05})`;
    ctx.fillRect(r() * W, r() * H, 2, 2);
  }
  return toTexture(c);
}

/** Peau de résonance de la grosse caisse : le « logo du groupe » au nom de Marc. */
export async function kickLogoTexture(display: string, mono: string): Promise<Texture> {
  const [c, ctx] = canvas(1024, 1024);
  try {
    await Promise.all([
      document.fonts.load(`900 300px "${display}"`),
      document.fonts.load(`400 40px "${mono}"`),
    ]);
  } catch {
    /* polices de repli */
  }
  const g = ctx.createRadialGradient(512, 512, 60, 512, 512, 512);
  g.addColorStop(0, '#2a0f14');
  g.addColorStop(1, '#13070a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = '#ffa53d';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(512, 512, 330, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 512, 300, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffa53d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 330px "${display}", Impact, sans-serif`;
  ctx.fillText('MF', 512, 500);
  ctx.font = `400 34px "${mono}", monospace`;
  ctx.fillStyle = '#f6ead9';
  ctx.fillText('FULLSTACK  /  LAVAL', 512, 690);
  // Texte en arc au-dessus.
  const text = 'MARC FOUCHER  STUDIO  2026';
  ctx.font = `400 40px "${mono}", monospace`;
  const radius = 375;
  const span = Math.PI * 0.62;
  [...text].forEach((ch, i) => {
    const a = -Math.PI / 2 - span / 2 + (span * i) / (text.length - 1);
    ctx.save();
    ctx.translate(512 + Math.cos(a) * radius, 512 + Math.sin(a) * radius);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  return toTexture(c);
}

/** Boîtier lumineux « REC ». */
export function recTexture(mono: string): Texture {
  const [c, ctx] = canvas(256, 96);
  ctx.fillStyle = '#1a0507';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#ff3d3d';
  ctx.beginPath();
  ctx.arc(54, 48, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 52px "${mono}", monospace`;
  ctx.textBaseline = 'middle';
  ctx.fillText('REC', 90, 50);
  return toTexture(c);
}
