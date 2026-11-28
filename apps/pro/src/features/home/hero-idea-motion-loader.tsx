'use client';
import { useReducedMotion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { useA11y } from '@/shared/contexts/a11y-context';

/** O motion (e o que ele importa) só é baixado depois da primeira interação: nada disso pesa no carregamento. */
const LazyHeroIdeaMotion = dynamic(() => import('./hero-idea-motion'), { ssr: false });

/** Mouse ou toque: em telas sem mouse, o primeiro toque faz o papel do primeiro movimento do ponteiro. */
const FIRST_INTERACTION_EVENTS = ['pointermove', 'touchstart'] as const;

/**
 * `true` depois do primeiro movimento do mouse (ou toque). O listener é passivo e se remove sozinho no primeiro
 * evento, então depois disso não custa nada.
 */
function useFirstInteraction(isEnabled: boolean): boolean {
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    if (!isEnabled || hasInteracted) return;
    const markInteracted = () => setHasInteracted(true);
    const options = { once: true, passive: true } as const;
    FIRST_INTERACTION_EVENTS.forEach((name) => window.addEventListener(name, markInteracted, options));
    return () => FIRST_INTERACTION_EVENTS.forEach((name) => window.removeEventListener(name, markInteracted));
  }, [isEnabled, hasInteracted]);

  return hasInteracted;
}

type HeroIdeaMotionLoaderProps = { morseMessage: string };

/**
 * Liga o motion da ilustração do hero na primeira interação do visitante. Fica de fora com "pausar animações"
 * ou `prefers-reduced-motion`, como o resto do site.
 * @example <HeroIdeaMotionLoader morseMessage={t('heroMorseMessage')} />
 */
export function HeroIdeaMotionLoader({ morseMessage }: HeroIdeaMotionLoaderProps) {
  const { features } = useA11y();
  const shouldReduceMotion = useReducedMotion();
  const isMotionAllowed = !shouldReduceMotion && !features.pauseAnimations;
  const hasInteracted = useFirstInteraction(isMotionAllowed);

  if (!isMotionAllowed || !hasInteracted) return null;
  return <LazyHeroIdeaMotion morseMessage={morseMessage} />;
}
