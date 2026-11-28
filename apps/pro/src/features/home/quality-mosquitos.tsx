'use client';
import { useAnimate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

import { useA11y } from '@/shared/contexts/a11y-context';
import { flyMosquito } from './quality-mosquito-flight';
import { QUALITY_ILLUSTRATION_VIEWBOX, QUALITY_MOSQUITO_HOMES } from './quality-mosquitos-data';

/** Fração do quadrado da ilustração que precisa estar visível para os mosquitos começarem a voar. */
const VISIBLE_AMOUNT = 0.4;

/**
 * Os cinco mosquitos da ilustração "Qualidade", desenhados por cima da imagem (mesmo viewBox e mesmo enquadramento).
 * Já vêm no HTML do servidor, nas posições originais, então sem JavaScript ou com "pausar animações" a ilustração é
 * a de sempre. Enquanto a ilustração está à vista (e o movimento é permitido) cada um sobrevoa a própria área, num
 * ritmo sorteado só para ele; ao sair da vista o voo para e, ao voltar, continua de onde parou.
 * @example <QualityMosquitos />
 */
export function QualityMosquitos() {
  const { features } = useA11y();
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: VISIBLE_AMOUNT });
  const [scope, animate] = useAnimate<SVGSVGElement>();
  const isFlying = isInView && !shouldReduceMotion && !features.pauseAnimations;

  useEffect(() => {
    if (!isFlying) return;
    const mosquitos = Array.from(scope.current.querySelectorAll('circle'));
    mosquitos.forEach((element, index) => void flyMosquito(animate, element, QUALITY_MOSQUITO_HOMES[index]));
    return () => scope.animations.forEach((animation) => animation.stop());
  }, [isFlying, animate, scope]);

  return (
    <div ref={containerRef} aria-hidden className="pointer-events-none absolute inset-0">
      <svg
        ref={scope}
        viewBox={QUALITY_ILLUSTRATION_VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        className="size-full select-none overflow-visible"
      >
        {QUALITY_MOSQUITO_HOMES.map(({ id, centerX, centerY, radius }) => (
          <circle key={id} cx={centerX} cy={centerY} r={radius} fill="black" />
        ))}
      </svg>
    </div>
  );
}
