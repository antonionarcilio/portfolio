import type { useAnimate } from 'framer-motion';

import {
  HERO_ALL_ON_HOLD_SECONDS,
  HERO_BULB_GAP_SECONDS,
  HERO_BULB_RAMP_LEVELS,
  HERO_BULB_RAMP_SECONDS,
  HERO_LOOP_RESTART_DELAY_SECONDS,
  HERO_MINIMUM_ROUND_MILLISECONDS,
  HERO_MORSE_START_DELAY_SECONDS,
  HERO_MORSE_SWITCH_SECONDS,
  HERO_MORSE_UNIT_SECONDS,
  HERO_MOTION_START_DELAY_SECONDS,
  HERO_NEON_ENABLED,
  HERO_NEON_HALO_INTENSITY,
  HERO_RELIGHT_DELAY_SECONDS,
  HERO_RELIGHT_SECONDS,
  HERO_SHUTOFF_SECONDS,
  ICON_SOFT_EASING,
} from '@/shared/animations';
import { HERO_BULB_IGNITION_ORDER, type HeroBulbName } from './hero-idea-filaments';
import { buildMorseKeyframes, encodeMorseSignals } from './morse-code';

/** `animate` escopado ao <svg> da camada de motion (`useAnimate`). */
export type HeroAnimate = ReturnType<typeof useAnimate>[1];

/** Laranja pleno do filamento aceso: o mesmo de `--color-bulb-on` (#ff7c00), em RGB para interpolar a cor. */
const BULB_ON_RGB = [255, 124, 0] as const;

/** `core` é o filamento (a cor interna), `halo` é o brilho desfocado ao redor dele. */
type BulbPart = 'core' | 'halo';

function bulbSelector(bulb: HeroBulbName, part: BulbPart): string {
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
 * Sem neon (`HERO_NEON_ENABLED = false`) toda transição vira um corte seco: o valor vai ao final no primeiro instante
 * e segura o resto da duração, então os tempos da sequência continuam os mesmos.
 */
const HARD_CUT_EASING = (): number => 1;

function neonEasing<Easing>(smoothEasing: Easing): Easing | typeof HARD_CUT_EASING {
  return HERO_NEON_ENABLED ? smoothEasing : HARD_CUT_EASING;
}

/**
 * Sem neon a "subida" é o laranja pleno segurado: níveis idênticos fariam o Framer pular a animação inteira (e a
 * espera junto), então o segundo valor difere em 1%, o que ninguém enxerga.
 */
const HELD_FULL_LEVELS = [1, 0.99];

/** Cor e halo de uma lista de níveis, no mesmo ritmo; o halo usa só `HERO_NEON_HALO_INTENSITY` do nível (0 sem neon). */
function lightAnimations(animate: HeroAnimate, bulb: HeroBulbName, levels: number[], options: object) {
  const haloIntensity = HERO_NEON_ENABLED ? HERO_NEON_HALO_INTENSITY : 0;
  const haloLevels = levels.map((level) => level * haloIntensity);
  return Promise.all([
    animate(bulbSelector(bulb, 'core'), coreColors(levels), options),
    animate(bulbSelector(bulb, 'halo'), { opacity: haloLevels }, options),
  ]);
}

/**
 * Uma lâmpada acende e fica acesa: o filamento sai do preto e esquenta até o laranja pleno, com o halo de neon
 * crescendo. Os valores são sempre listas (`[de, ..., para]`): em elemento SVG o Framer lê o valor atual de um
 * atributo que não existe e assumiria o alvo como ponto de partida, e a animação não mudaria nada.
 * @example await playBulbIgnition(animate, 'left');
 */
async function playBulbIgnition(animate: HeroAnimate, bulb: HeroBulbName): Promise<void> {
  const ramp = { duration: HERO_BULB_RAMP_SECONDS, ease: 'linear', delay: HERO_BULB_GAP_SECONDS } as const;
  await lightAnimations(animate, bulb, HERO_NEON_ENABLED ? [...HERO_BULB_RAMP_LEVELS] : HELD_FULL_LEVELS, ramp);
}

/** A lâmpada do meio pisca a mensagem em código Morse (preto ↔ laranja) e termina apagada. */
async function playMorseMessage(animate: HeroAnimate, message: string): Promise<void> {
  const { opacity, times, durationSeconds } = buildMorseKeyframes(
    encodeMorseSignals(message),
    HERO_MORSE_UNIT_SECONDS,
    HERO_MORSE_SWITCH_SECONDS,
  );
  if (durationSeconds === 0) return;
  const options = { duration: durationSeconds, times, ease: 'linear', delay: HERO_MORSE_START_DELAY_SECONDS } as const;
  await lightAnimations(animate, 'middle', opacity, options);
}

/** Cada lâmpada acende em ordem (meio, esquerda, direita), com uma pausa antes de cada uma, e continua acesa. */
async function playIgnitions(animate: HeroAnimate): Promise<void> {
  for (const bulb of HERO_BULB_IGNITION_ORDER) {
    await playBulbIgnition(animate, bulb);
  }
}

/**
 * Apaga as três de uma vez: o filamento vai do laranja ao preto e o halo, se houver, some. Na primeira rodada o
 * halo já está em 0 (a ilustração estática não tem halo), então esse `0` não muda nada.
 */
async function shutOffAllBulbs(animate: HeroAnimate, delaySeconds: number): Promise<void> {
  const options = { duration: HERO_SHUTOFF_SECONDS, ease: neonEasing(ICON_SOFT_EASING), delay: delaySeconds };
  const shutoffs = HERO_BULB_IGNITION_ORDER.map((bulb) =>
    Promise.all([
      animate(bulbSelector(bulb, 'core'), coreColors([1, 0]), options),
      animate(bulbSelector(bulb, 'halo'), { opacity: 0 }, options),
    ]),
  );
  await Promise.all(shutoffs);
}

/** Religa as três de uma vez, também de forma gradual: a cor interna sobe do preto ao laranja e o halo acende. */
async function relightAllBulbs(animate: HeroAnimate): Promise<void> {
  const options = {
    duration: HERO_RELIGHT_SECONDS,
    ease: neonEasing(ICON_SOFT_EASING),
    delay: HERO_RELIGHT_DELAY_SECONDS,
  };
  await Promise.all(HERO_BULB_IGNITION_ORDER.map((bulb) => lightAnimations(animate, bulb, [0, 1], options)));
}

/**
 * Roda a ilustração em loop. A ilustração estática é a de lâmpadas acesas, então cada rodada começa apagando as três;
 * depois cada uma acende em ordem (meio, esquerda, direita) e fica acesa; 2 s com as três acesas, apagam juntas e o
 * meio pisca a mensagem em Morse; as três religam e, 5 s depois, a rodada seguinte recomeça. Se o componente
 * desmontar no meio, o `useAnimate` para as animações e a promessa nunca resolve, então nada continua rodando depois.
 * @example await playHeroIdeaSequence(animate, 'PARABENS VOCE ACENDEU UMA IDEIA');
 */
export async function playHeroIdeaSequence(animate: HeroAnimate, morseMessage: string): Promise<void> {
  let startDelaySeconds = HERO_MOTION_START_DELAY_SECONDS;
  for (;;) {
    const startedAt = performance.now();
    await shutOffAllBulbs(animate, startDelaySeconds);
    await playIgnitions(animate);
    await shutOffAllBulbs(animate, HERO_ALL_ON_HOLD_SECONDS);
    await playMorseMessage(animate, morseMessage);
    await relightAllBulbs(animate);
    if (performance.now() - startedAt < HERO_MINIMUM_ROUND_MILLISECONDS) return;
    startDelaySeconds = HERO_LOOP_RESTART_DELAY_SECONDS;
  }
}
