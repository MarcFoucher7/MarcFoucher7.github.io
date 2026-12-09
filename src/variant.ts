/**
 * Variante « école » : le même site, servi sur /veillard/, avec en plus la rubrique des
 * compétences BUT et de leurs AC. La page publique (/) reste celle des recruteurs.
 * L'attribut est posé par le plugin `schoolPage` de vite.config.ts.
 */
export const SCHOOL = document.documentElement.dataset.variant === 'school';
