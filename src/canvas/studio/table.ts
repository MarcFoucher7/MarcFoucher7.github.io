import { SCHOOL } from '../../variant';

/** Guéridon : centre (x, z) et hauteur du plateau. */
export const TABLE = { x: -1.35, z: 0.55, top: 0.615 } as const;

/**
 * Emplacements sur le plateau (x, z). Sur /veillard/, le D20 se décale pour laisser
 * la place au mortier, côte à côte face à la caméra (sans se masquer) ; les deux restent
 * entièrement sur le plateau (rayon 0,25 m), à 28 cm l'un de l'autre.
 */
export const D20_SPOT: readonly [number, number] = SCHOOL
  ? [TABLE.x + 0.11, TABLE.z - 0.09]
  : [TABLE.x, TABLE.z];
export const MORTAR_SPOT: readonly [number, number] = [TABLE.x - 0.11, TABLE.z + 0.09];
