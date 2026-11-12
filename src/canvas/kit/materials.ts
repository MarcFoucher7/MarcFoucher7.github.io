import {
  Color,
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector2,
  type Texture,
} from 'three';
import { cymbalNormal, cymbalTexture, grainNormal, headTexture, sparkleTexture } from './textures';

/** Couleur de laque des fûts : vert émeraude pailleté. */
export const LACQUER = '#0d5b52';

export interface KitMaterials {
  lacquer: MeshPhysicalMaterial;
  wood: MeshStandardMaterial;
  chrome: MeshStandardMaterial;
  brass: MeshStandardMaterial;
  head: MeshStandardMaterial;
  headDot: MeshStandardMaterial;
  reso: MeshStandardMaterial;
  black: MeshStandardMaterial;
  leather: MeshStandardMaterial;
  felt: MeshStandardMaterial;
  badge: MeshStandardMaterial;
  rubber: MeshStandardMaterial;
  stick: MeshStandardMaterial;
  textures: Texture[];
}

/** Crée les matériaux partagés de la batterie (à disposer au démontage). */
export function createKitMaterials(): KitMaterials {
  const sparkle = sparkleTexture(LACQUER);
  sparkle.repeat.set(6, 2);
  const cym = cymbalTexture();
  const headTex = headTexture(false);
  const headDotTex = headTexture(true);
  // Reliefs : paillettes de la laque, grain des peaux sablées, sillons des cymbales.
  const flake = grainNormal(12, 128, 2.4);
  flake.repeat.set(10, 4);
  const coat = grainNormal(23, 128, 0.9);
  coat.repeat.set(14, 14);
  const lathe = cymbalNormal();

  return {
    lacquer: new MeshPhysicalMaterial({
      map: sparkle,
      color: '#ffffff',
      normalMap: flake,
      normalScale: new Vector2(0.35, 0.35),
      roughness: 0.34,
      metalness: 0.35,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1,
    }),
    wood: new MeshStandardMaterial({ color: '#c08a55', roughness: 0.7, side: DoubleSide }),
    chrome: new MeshStandardMaterial({
      color: '#d9dadd',
      metalness: 1,
      roughness: 0.16,
      envMapIntensity: 1.15,
    }),
    brass: new MeshStandardMaterial({
      map: cym,
      color: '#cda04e',
      normalMap: lathe,
      normalScale: new Vector2(0.5, 0.5),
      metalness: 1,
      roughness: 0.34,
      side: DoubleSide,
      envMapIntensity: 1,
    }),
    head: new MeshStandardMaterial({
      map: headTex,
      roughness: 0.82,
      normalMap: coat,
      normalScale: new Vector2(0.25, 0.25),
      side: DoubleSide,
      emissive: new Color('#ffa53d'),
      emissiveIntensity: 0,
    }),
    headDot: new MeshStandardMaterial({
      map: headDotTex,
      roughness: 0.82,
      normalMap: coat,
      normalScale: new Vector2(0.25, 0.25),
      side: DoubleSide,
      emissive: new Color('#ffa53d'),
      emissiveIntensity: 0,
    }),
    reso: new MeshStandardMaterial({
      color: '#d9d2c4',
      roughness: 0.3,
      metalness: 0,
      transparent: true,
      opacity: 0.55,
      side: DoubleSide,
    }),
    black: new MeshStandardMaterial({ color: '#141114', roughness: 0.5, metalness: 0.6 }),
    leather: new MeshStandardMaterial({ color: '#1a1214', roughness: 0.62 }),
    felt: new MeshStandardMaterial({ color: '#7a2230', roughness: 1 }),
    badge: new MeshStandardMaterial({ color: '#c9a25a', metalness: 1, roughness: 0.38 }),
    rubber: new MeshStandardMaterial({ color: '#0e0d0e', roughness: 0.85 }),
    stick: new MeshStandardMaterial({ color: '#d8b98a', roughness: 0.55 }),
    textures: [sparkle, cym, headTex, headDotTex, flake, coat, lathe],
  };
}

export function disposeKitMaterials(m: KitMaterials): void {
  Object.values(m).forEach((v) => {
    if (Array.isArray(v)) v.forEach((t: Texture) => t.dispose());
    else if (v && typeof v === 'object' && 'dispose' in v) (v as { dispose: () => void }).dispose();
  });
}
