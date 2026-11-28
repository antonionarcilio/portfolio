import {
  HERO_ALL_ON_HOLD_SECONDS,
  HERO_BULB_GAP_SECONDS,
  HERO_LOOP_RESTART_DELAY_SECONDS,
  HERO_MORSE_START_DELAY_SECONDS,
  HERO_MORSE_SWITCH_SECONDS,
  HERO_MORSE_UNIT_SECONDS,
  HERO_MOTION_START_DELAY_SECONDS,
  HERO_RELIGHT_DELAY_SECONDS,
  HERO_RELIGHT_SECONDS,
  ICON_SOFT_EASING,
  NEON_MINIMUM_ROUND_MILLISECONDS,
} from '@/shared/animations';
import { animateBulbLevels, igniteBulb, neonEasing, shutOffBulbs, type NeonAnimate } from '@/shared/neon-bulb';
import { HERO_BULB_IGNITION_ORDER } from './hero-idea-filaments';
import { buildMorseKeyframes, encodeMorseSignals } from './morse-code';

/** A lâmpada do meio pisca a mensagem em código Morse (preto ↔ laranja) e termina apagada. */
async function playMorseMessage(animate: NeonAnimate, message: string): Promise<void> {
  const { opacity, times, durationSeconds } = buildMorseKeyframes(
    encodeMorseSignals(message),
    HERO_MORSE_UNIT_SECONDS,
    HERO_MORSE_SWITCH_SECONDS,
  );
  if (durationSeconds === 0) return;
  const options = { duration: durationSeconds, times, ease: 'linear', delay: HERO_MORSE_START_DELAY_SECONDS } as const;
  await animateBulbLevels(animate, 'middle', opacity, options);
}

/** Cada lâmpada acende em ordem (meio, esquerda, direita), com uma pausa antes de cada uma, e continua acesa. */
async function playIgnitions(animate: NeonAnimate): Promise<void> {
  for (const bulb of HERO_BULB_IGNITION_ORDER) {
    await igniteBulb(animate, bulb, HERO_BULB_GAP_SECONDS);
  }
}

/** Religa as três de uma vez, também de forma gradual: a cor interna sobe do preto ao laranja e o halo acende. */
async function relightAllBulbs(animate: NeonAnimate): Promise<void> {
  const options = {
    duration: HERO_RELIGHT_SECONDS,
    ease: neonEasing(ICON_SOFT_EASING),
    delay: HERO_RELIGHT_DELAY_SECONDS,
  };
  await Promise.all(HERO_BULB_IGNITION_ORDER.map((bulb) => animateBulbLevels(animate, bulb, [0, 1], options)));
}

/**
 * Roda a ilustração em loop. A ilustração estática é a de lâmpadas acesas, então cada rodada começa apagando as três;
 * depois cada uma acende em ordem (meio, esquerda, direita) e fica acesa; 2 s com as três acesas, apagam juntas e o
 * meio pisca a mensagem em Morse; as três religam e, 5 s depois, a rodada seguinte recomeça. Se o componente
 * desmontar no meio, o `useAnimate` para as animações e a promessa nunca resolve, então nada continua rodando depois.
 * @example await playHeroIdeaSequence(animate, 'PARABENS VOCE ACENDEU UMA IDEIA');
 */
export async function playHeroIdeaSequence(animate: NeonAnimate, morseMessage: string): Promise<void> {
  let startDelaySeconds = HERO_MOTION_START_DELAY_SECONDS;
  for (;;) {
    const startedAt = performance.now();
    await shutOffBulbs(animate, HERO_BULB_IGNITION_ORDER, startDelaySeconds);
    await playIgnitions(animate);
    await shutOffBulbs(animate, HERO_BULB_IGNITION_ORDER, HERO_ALL_ON_HOLD_SECONDS);
    await playMorseMessage(animate, morseMessage);
    await relightAllBulbs(animate);
    if (performance.now() - startedAt < NEON_MINIMUM_ROUND_MILLISECONDS) return;
    startDelaySeconds = HERO_LOOP_RESTART_DELAY_SECONDS;
  }
}
