import type { useAnimate } from 'framer-motion';

import {
  QUALITY_MOSQUITO_MAXIMUM_HOVER_SECONDS,
  QUALITY_MOSQUITO_MAXIMUM_LEG_SECONDS,
  QUALITY_MOSQUITO_MINIMUM_LEG_MILLISECONDS,
  QUALITY_MOSQUITO_MINIMUM_LEG_SECONDS,
  QUALITY_MOSQUITO_RANGE_UNITS,
  QUALITY_MOSQUITO_WOBBLE_UNITS,
} from '@/shared/animations';
import type { MosquitoHome } from './quality-mosquitos-data';

/** `animate` escopado ao <svg> dos mosquitos (`useAnimate`). */
export type MosquitoAnimate = ReturnType<typeof useAnimate>[1];

type Point = { x: number; y: number };

/** Sorteio uniforme em [minimum, maximum). Cada mosquito sorteia sozinho, então nenhum depende do outro. */
function randomBetween(minimum: number, maximum: number): number {
  return minimum + Math.random() * (maximum - minimum);
}

/** Um ponto aleatório dentro do círculo de voo do mosquito (centrado na posição de origem dele). */
function pickDestination(home: MosquitoHome): Point {
  const angle = randomBetween(0, Math.PI * 2);
  const distance = Math.sqrt(Math.random()) * QUALITY_MOSQUITO_RANGE_UNITS;
  return { x: home.centerX + Math.cos(angle) * distance, y: home.centerY + Math.sin(angle) * distance };
}

/** Ponto do meio do trecho: o meio da reta empurrado para o lado, o que faz o voo curvar em vez de andar em linha reta. */
function pickCurvePoint(start: Point, end: Point): Point {
  const wobble = randomBetween(-QUALITY_MOSQUITO_WOBBLE_UNITS, QUALITY_MOSQUITO_WOBBLE_UNITS);
  const lengthX = end.x - start.x;
  const lengthY = end.y - start.y;
  const length = Math.hypot(lengthX, lengthY) || 1;
  return {
    x: (start.x + end.x) / 2 - (lengthY / length) * wobble,
    y: (start.y + end.y) / 2 + (lengthX / length) * wobble,
  };
}

/** Onde o mosquito está agora: lido do DOM, então um voo retomado continua de onde parou, sem pulo. */
function readPosition(element: Element): Point {
  return { x: Number(element.getAttribute('cx')), y: Number(element.getAttribute('cy')) };
}

/**
 * Faz um mosquito sobrevoar a própria área para sempre: sorteia um destino, voa até lá numa curva, paira um instante e
 * repete. Os valores de `animate` são sempre listas (`[de, ..., para]`): em SVG o Framer assumiria o alvo como ponto
 * de partida. Se o componente desmontar, o `useAnimate` para as animações e a promessa nunca resolve.
 * @example void flyMosquito(animate, element, QUALITY_MOSQUITO_HOMES[0]);
 */
export async function flyMosquito(animate: MosquitoAnimate, element: Element, home: MosquitoHome): Promise<void> {
  for (;;) {
    const startedAt = performance.now();
    const start = readPosition(element);
    const destination = pickDestination(home);
    const middle = pickCurvePoint(start, destination);
    await animate(
      element,
      { cx: [start.x, middle.x, destination.x], cy: [start.y, middle.y, destination.y] },
      {
        duration: randomBetween(QUALITY_MOSQUITO_MINIMUM_LEG_SECONDS, QUALITY_MOSQUITO_MAXIMUM_LEG_SECONDS),
        ease: 'easeInOut',
        delay: randomBetween(0, QUALITY_MOSQUITO_MAXIMUM_HOVER_SECONDS),
      },
    );
    if (performance.now() - startedAt < QUALITY_MOSQUITO_MINIMUM_LEG_MILLISECONDS) return;
  }
}
