/**
 * Os cinco mosquitos de `n133-working.svg` (eram os caminhos Vector_61 a Vector_65, círculos pretos de ~1,4 unidade),
 * removidos dali: agora são desenhados por `QualityMosquitos`, no mesmo lugar, para poderem voar. Posições e raios
 * no viewBox da ilustração.
 */
export const QUALITY_ILLUSTRATION_VIEWBOX = '0 0 272.009 354.087';

export type MosquitoHome = { id: string; centerX: number; centerY: number; radius: number };

export const QUALITY_MOSQUITO_HOMES: readonly MosquitoHome[] = [
  { id: 'mosquito-1', centerX: 121.613, centerY: 163.848, radius: 1.425 },
  { id: 'mosquito-2', centerX: 131.895, centerY: 196.241, radius: 0.885 },
  { id: 'mosquito-3', centerX: 171.69, centerY: 189.289, radius: 1.148 },
  { id: 'mosquito-4', centerX: 110.49, centerY: 220.376, radius: 1.418 },
  { id: 'mosquito-5', centerX: 181.463, centerY: 246.319, radius: 1.103 },
];
