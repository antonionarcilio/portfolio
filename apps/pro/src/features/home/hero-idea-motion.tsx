'use client';
import { useAnimate } from 'framer-motion';
import { useEffect } from 'react';

import {
  HERO_BULB_FILAMENT_PATHS,
  HERO_BULB_IGNITION_ORDER,
  HERO_IDEA_VIEWBOX,
  type HeroBulbName,
} from './hero-idea-filaments';
import { playHeroIdeaSequence } from './hero-idea-sequence';

type HeroIdeaMotionProps = {
  /** Frase que a lâmpada do meio pisca em código Morse no fim (vem das mensagens do app). */
  morseMessage: string;
};

/**
 * Cor do filamento aceso (`--color-bulb-on`): é o estado inicial do `core`, igual ao da imagem. É atributo e não
 * `style` de propósito: o Framer escreve a cor animada em outro lugar, e um `style` inline venceria e a congelaria.
 */
const LIT_COLOR = '#ff7c00';

/** Desfoque do halo, em unidades do viewBox (415 de largura): o brilho se espalha pouco, só um halo junto ao filamento. */
const GLOW_BLUR_UNITS = 1.2;

/**
 * Cada lâmpada tem o `core` (o filamento, que começa laranja como na imagem, por cima dela e no mesmo lugar, e
 * depois vai ao preto e volta ao laranja) e o `halo` (o mesmo contorno, laranja e desfocado, que só aparece
 * enquanto ela acende). O contorno fino do `core` esconde a franja do filamento da imagem por baixo.
 */
function BulbFilament({ bulb }: { bulb: HeroBulbName }) {
  const outline = HERO_BULB_FILAMENT_PATHS[bulb];
  return (
    <g data-bulb={bulb}>
      <path
        data-part="halo"
        d={outline}
        className="fill-bulb-on stroke-bulb-on"
        strokeWidth={2}
        filter="url(#hero-idea-glow)"
        style={{ opacity: 0 }}
      />
      <path data-part="core" d={outline} fill={LIT_COLOR} stroke={LIT_COLOR} strokeWidth={0.5} />
    </g>
  );
}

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
        <filter id="hero-idea-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation={GLOW_BLUR_UNITS} />
        </filter>
      </defs>
      {HERO_BULB_IGNITION_ORDER.map((bulb) => (
        <BulbFilament key={bulb} bulb={bulb} />
      ))}
    </svg>
  );
}
