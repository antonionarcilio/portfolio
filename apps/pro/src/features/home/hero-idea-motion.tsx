'use client';
import { useAnimate } from 'framer-motion';
import { useEffect } from 'react';

import { NeonFilament, NeonGlowFilter } from '@/shared/components/neon-filament';
import { HERO_BULB_FILAMENT_PATHS, HERO_BULB_IGNITION_ORDER, HERO_IDEA_VIEWBOX } from './hero-idea-filaments';
import { playHeroIdeaSequence } from './hero-idea-sequence';

/** O `id` do filtro de desfoque desta camada (cada ilustração da página tem o seu). */
const GLOW_FILTER_ID = 'hero-idea-glow';

type HeroIdeaMotionProps = {
  /** Frase que a lâmpada do meio pisca em código Morse no fim (vem das mensagens do app). */
  morseMessage: string;
};

/**
 * Camada de motion da ilustração do hero, desenhada por cima da imagem estática (mesmo viewBox e mesmo
 * enquadramento `contain`). Só é montada depois da primeira interação (ver `HeroIdeaMotionLoader`), então não
 * entra no LCP nem no JavaScript inicial. Toca em loop enquanto a página estiver aberta.
 * @example <HeroIdeaMotion morseMessage="PARABENS VOCE ACENDEU UMA IDEIA" />
 */
export default function HeroIdeaMotion({ morseMessage }: HeroIdeaMotionProps) {
  const [scope, animate] = useAnimate<SVGSVGElement>();

  useEffect(() => {
    void playHeroIdeaSequence(animate, morseMessage);
  }, [animate, morseMessage]);

  return (
    <svg
      ref={scope}
      aria-hidden
      viewBox={HERO_IDEA_VIEWBOX}
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none absolute inset-0 size-full select-none overflow-visible"
    >
      <defs>
        <NeonGlowFilter id={GLOW_FILTER_ID} />
      </defs>
      {HERO_BULB_IGNITION_ORDER.map((bulb) => (
        <NeonFilament key={bulb} bulb={bulb} outline={HERO_BULB_FILAMENT_PATHS[bulb]} glowFilterId={GLOW_FILTER_ID} />
      ))}
    </svg>
  );
}
