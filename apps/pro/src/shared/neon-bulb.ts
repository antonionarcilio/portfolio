import type { useAnimate } from 'framer-motion';

import {
  ICON_SOFT_EASING,
  NEON_ENABLED,
  NEON_HALO_INTENSITY,
  NEON_RAMP_LEVELS,
  NEON_RAMP_SECONDS,
  NEON_SHUTOFF_SECONDS,
} from '@/shared/animations';

/** `animate` escopado ao <svg> da camada de motion (`useAnimate`). */
export type NeonAnimate = ReturnType<typeof useAnimate>[1];

/** Laranja pleno do filamento aceso: o mesmo de `--color-bulb-on` (#ff7c00), em RGB para interpolar a cor. */
const BULB_ON_RGB = [255, 124, 0] as const;

/** `core` é o filamento (a cor interna), `halo` é o brilho desfocado ao redor dele (ver `NeonFilament`). */
type BulbPart = 'core' | 'halo';

function bulbSelector(bulb: string, part: BulbPart): string {
  return `[data-bulb="${bulb}"] [data-part="${part}"]`;
}

/**
 * Cor do filamento para um nível de brilho: 0 é o preto da ilustração (apagado) e 1 é o laranja pleno; entre os dois
 * a cor vai esquentando (marrom → laranja), como o neon que pega aos poucos.
 * @example bulbColor(0.5) // 'rgb(128, 62, 0)'
 */
export function bulbColor(level: number): string {
  const [red, green, blue] = BULB_ON_RGB.map((channel) => Math.round(channel * level));
  return `rgb(${red}, ${green}, ${blue})`;
}

/** Preenchimento e contorno do filamento na mesma cor: o contorno fino esconde a franja do filamento da imagem. */
function coreColors(levels: number[]): { fill: string[]; stroke: string[] } {
  const colors = levels.map(bulbColor);
  return { fill: colors, stroke: colors };
}

/**
 * Sem neon (`NEON_ENABLED = false`) toda transição vira um corte seco: o valor vai ao final no primeiro instante e
 * segura o resto da duração, então os tempos da sequência continuam os mesmos.
 */
const HARD_CUT_EASING = (): number => 1;

export function neonEasing<Easing>(smoothEasing: Easing): Easing | typeof HARD_CUT_EASING {
  return NEON_ENABLED ? smoothEasing : HARD_CUT_EASING;
}

/**
 * A subida começa em 0 (preto) de propósito: durante o `delay` o Framer já aplica o PRIMEIRO valor da lista, então
 * começar em 0,15 deixaria a lâmpada marrom, e não apagada, enquanto espera (com 5 s de espera, bem visível).
 */
const IGNITION_LEVELS = [0, ...NEON_RAMP_LEVELS];

/**
 * Sem neon a "subida" é um corte seco ao laranja pleno, segurado até o fim. O segundo valor (0,99) difere do
 * primeiro em 1% de propósito: níveis idênticos fariam o Framer pular a animação inteira (e a espera junto).
 */
const HELD_IGNITION_LEVELS = [0, 1, 0.99];
const HELD_IGNITION_TIMES = [0, 0.001, 1];

/**
 * Cor e halo de uma lista de níveis, no mesmo ritmo; o halo usa só `NEON_HALO_INTENSITY` do nível (0 sem neon). Os
 * valores são sempre listas (`[de, ..., para]`): em elemento SVG o Framer lê o valor atual de um atributo que não
 * existe e assumiria o alvo como ponto de partida, e a animação não mudaria nada.
 * @example await animateBulbLevels(animate, 'lamp', [0, 1], { duration: 0.8 });
 */
export function animateBulbLevels(animate: NeonAnimate, bulb: string, levels: number[], options: object) {
  const haloIntensity = NEON_ENABLED ? NEON_HALO_INTENSITY : 0;
  const haloLevels = levels.map((level) => level * haloIntensity);
  return Promise.all([
    animate(bulbSelector(bulb, 'core'), coreColors(levels), options),
    animate(bulbSelector(bulb, 'halo'), { opacity: haloLevels }, options),
  ]);
}

/**
 * Uma lâmpada acende e fica acesa: o filamento sai do preto e esquenta até o laranja pleno, com o halo de neon
 * crescendo. Espera `delaySeconds` antes de começar.
 * @example await igniteBulb(animate, 'lamp', 5);
 */
export async function igniteBulb(animate: NeonAnimate, bulb: string, delaySeconds: number): Promise<void> {
  const rampOptions = { duration: NEON_RAMP_SECONDS, ease: 'linear', delay: delaySeconds } as const;
  const levels = NEON_ENABLED ? IGNITION_LEVELS : HELD_IGNITION_LEVELS;
  const timing = NEON_ENABLED ? {} : { times: HELD_IGNITION_TIMES };
  await animateBulbLevels(animate, bulb, levels, { ...rampOptions, ...timing });
}

/**
 * Apaga as lâmpadas de uma vez: o filamento vai do laranja ao preto e o halo, se houver, some. Se o halo já estava
 * em 0 (a ilustração estática não tem halo), esse `0` não muda nada.
 * @example await shutOffBulbs(animate, ['left', 'right'], 2);
 */
export async function shutOffBulbs(
  animate: NeonAnimate,
  bulbs: readonly string[],
  delaySeconds: number,
): Promise<void> {
  const options = { duration: NEON_SHUTOFF_SECONDS, ease: neonEasing(ICON_SOFT_EASING), delay: delaySeconds };
  const shutoffs = bulbs.map((bulb) =>
    Promise.all([
      animate(bulbSelector(bulb, 'core'), coreColors([1, 0]), options),
      animate(bulbSelector(bulb, 'halo'), { opacity: 0 }, options),
    ]),
  );
  await Promise.all(shutoffs);
}
