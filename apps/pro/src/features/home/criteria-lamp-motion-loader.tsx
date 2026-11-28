'use client';
import { useInView, useReducedMotion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useRef } from 'react';

import { useA11y } from '@/shared/contexts/a11y-context';

/** O motion só é baixado quando a seção aparece na tela: nada disso pesa no carregamento da página. */
const LazyCriteriaLampMotion = dynamic(() => import('./criteria-lamp-motion'), { ssr: false });

/** Fração do quadrado da ilustração que precisa estar visível para a lâmpada começar a piscar. */
const VISIBLE_AMOUNT = 0.4;

/**
 * Liga o motion da lâmpada enquanto a ilustração está à vista e o desmonta ao sair da tela (o `useAnimate` para as
 * animações), então nada roda fora da vista; ao voltar, recomeça com a lâmpada acesa. Fica de fora com "pausar
 * animações" ou `prefers-reduced-motion`, como o resto do site.
 * @example <CriteriaLampMotionLoader />
 */
export function CriteriaLampMotionLoader() {
  const { features } = useA11y();
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: VISIBLE_AMOUNT });
  const isMotionAllowed = !shouldReduceMotion && !features.pauseAnimations;

  return (
    <div ref={containerRef} aria-hidden className="pointer-events-none absolute inset-0">
      {isMotionAllowed && isInView && <LazyCriteriaLampMotion />}
    </div>
  );
}
