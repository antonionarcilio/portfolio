import Image from 'next/image';

import ideaIllustration from '@/_assets/illustrations/n123-idea.svg';
import { HeroIdeaMotionLoader } from './hero-idea-motion-loader';

type HeroIllustrationProps = { morseMessage: string };

/**
 * Ilustração do hero, com as lâmpadas acesas (filamentos laranja). A imagem estática continua sendo o LCP (`fetchPriority="high"`, sem JavaScript por trás); a
 * camada de motion (`HeroIdeaMotionLoader`) é absoluta por cima dela (na primeira interação apaga as lâmpadas e roda a sequência), então não muda o layout (zero CLS).
 * @example <HeroIllustration morseMessage={t('heroMorseMessage')} />
 */
export function HeroIllustration({ morseMessage }: HeroIllustrationProps) {
  return (
    <div className="relative aspect-square w-full max-w-column-wide shrink-0">
      <Image
        src={ideaIllustration}
        alt=""
        aria-hidden
        width={520}
        height={520}
        draggable={false}
        fetchPriority="high"
        loading="eager"
        className="size-full object-contain pointer-events-none select-none"
      />
      <HeroIdeaMotionLoader morseMessage={morseMessage} />
    </div>
  );
}
