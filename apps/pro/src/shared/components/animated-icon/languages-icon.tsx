import {
  ICON_LANGUAGES_HOLD_SECONDS,
  ICON_LANGUAGES_LETTER_EXTRA_UNITS,
  ICON_LANGUAGES_SWAP_ARC_UNITS,
  ICON_LANGUAGES_SWAP_SECONDS,
  ICON_LANGUAGES_SWAP_UNITS,
} from '@/shared/animations';
import type { AnimatedIconDefinition, IconAnimate, IconGraphicProps } from './types';

const CYCLE_SECONDS = ICON_LANGUAGES_SWAP_SECONDS * 2 + ICON_LANGUAGES_HOLD_SECONDS;

/** Fração do ciclo em que a troca termina e em que a volta começa (a espera fica entre as duas). */
const SWAP_END_FRACTION = ICON_LANGUAGES_SWAP_SECONDS / CYCLE_SECONDS;
const RETURN_START_FRACTION = (ICON_LANGUAGES_SWAP_SECONDS + ICON_LANGUAGES_HOLD_SECONDS) / CYCLE_SECONDS;
const CYCLE_TIMES = [0, SWAP_END_FRACTION / 2, SWAP_END_FRACTION, RETURN_START_FRACTION, 1 - SWAP_END_FRACTION / 2, 1];

/** Cada metade do arco acelera ou desacelera, então a troca é suave sem parar no meio. */
const CYCLE_EASINGS = ['easeIn', 'easeOut', 'linear', 'easeIn', 'easeOut'] as const;

/** `lucide-languages.svg` inline: o ideograma (`data-ideogram`) e o "A" (`data-letter`) são grupos que se movem. */
function LanguagesGraphic({ sizePixels, ref }: IconGraphicProps) {
  return (
    <svg ref={ref} aria-hidden width={sizePixels} height={sizePixels} viewBox="0 0 24 24" fill="none">
      <g strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="black">
        <g data-ideogram>
          <path d="M7 2H8" />
          <path d="M2 5H14" />
          <path d="M4 14L10 8L12 5" />
          <path d="M5 8L11 14" />
        </g>
        <g data-letter>
          <path d="M22 22L17 12L12 22" />
          <path d="M14 18H20" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Leva um grupo `distance` na diagonal passando por um ponto fora dela (`arcSide` +1 ou -1 escolhe o lado), espera e
 * volta pelo mesmo arco. Lados opostos evitam que os dois grupos se sobreponham no meio do caminho.
 */
const swapGroup = (animate: IconAnimate, selector: string, distance: number, arcSide: 1 | -1) => {
  const half = distance / 2;
  const arc = arcSide * ICON_LANGUAGES_SWAP_ARC_UNITS;
  const x = [0, half + arc, distance, distance, half + arc, 0];
  const y = [0, half - arc, distance, distance, half - arc, 0];
  return animate(selector, { x, y }, { duration: CYCLE_SECONDS, times: CYCLE_TIMES, ease: [...CYCLE_EASINGS] });
};

/** Ideograma (canto superior esquerdo) e "A" (inferior direito) trocam de lugar, esperam 400 ms e voltam. */
const playLanguagesCycle = (animate: IconAnimate) =>
  Promise.all([
    swapGroup(animate, '[data-ideogram]', ICON_LANGUAGES_SWAP_UNITS, 1),
    swapGroup(animate, '[data-letter]', -(ICON_LANGUAGES_SWAP_UNITS + ICON_LANGUAGES_LETTER_EXTRA_UNITS), -1),
  ]);

export const languagesIcon: AnimatedIconDefinition = {
  kind: 'cycle',
  Graphic: LanguagesGraphic,
  playCycle: playLanguagesCycle,
};
