import { ICON_STROKE_DRAW_SECONDS } from '@/shared/animations';
import { drawStrokes } from './stroke-drawing';
import type { AnimatedIconDefinition, IconAnimate, IconGraphicProps } from './types';

/** Ordem do desenho: o balão primeiro, depois a listra de cima e por último a de baixo. */
const CHAT_ROUND_LINE_STROKE_SELECTORS = [
  '[data-stroke="bubble"]',
  '[data-stroke="upper-line"]',
  '[data-stroke="lower-line"]',
] as const;

/**
 * Desenho de solar-chat-round-line.svg inline: balão de conversa redondo com cauda (`bubble`) e duas listras de
 * texto (`upper-line`, `lower-line`). Cor e espessura fixas como no original.
 * O contorno do balão começa na ponta inferior esquerda (a cauda) e segue no sentido horário: o `drawStrokes`
 * desenha a partir do início do caminho, então é a ordem dos pontos no `d` que define de onde o traço sai.
 */
function ChatRoundLineGraphic({ sizePixels, ref }: IconGraphicProps) {
  return (
    <svg ref={ref} aria-hidden width={sizePixels} height={sizePixels} viewBox="0 0 24 24" fill="none">
      <g strokeWidth="1.5" stroke="black">
        <path
          data-stroke="bubble"
          d="M2.58151 19.8267L3.17712 17.6006C3.28001 17.2161 3.22094 16.8088 3.04346 16.4525C2.37562 15.1116 2 13.5997 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C10.4003 22 8.88837 21.6244 7.54753 20.9565C7.19121 20.7791 6.78393 20.72 6.39939 20.8229L4.17335 21.4185C3.20701 21.677 2.32295 20.793 2.58151 19.8267Z"
        />
        <path data-stroke="upper-line" d="M8 10.5H16" strokeLinecap="round" />
        <path data-stroke="lower-line" d="M8 14H13.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * O intervalo entre traços é a própria duração de um traço: o padrão do `drawStrokes` (0,25 s) faria um traço
 * começar antes do anterior terminar, e aqui o desenho deve ser estritamente sequencial (balão, depois cada listra).
 */
const playChatRoundLineCycle = (animate: IconAnimate) =>
  drawStrokes(animate, CHAT_ROUND_LINE_STROKE_SELECTORS, { staggerSeconds: ICON_STROKE_DRAW_SECONDS });

export const chatRoundLineIcon: AnimatedIconDefinition = {
  kind: 'cycle',
  Graphic: ChatRoundLineGraphic,
  playCycle: playChatRoundLineCycle,
};
