import Image from 'next/image';

import workingIllustration from '@/_assets/illustrations/n133-working.svg';
import { QualityMosquitos } from './quality-mosquitos';

/**
 * Ilustração da seção "Qualidade". A imagem estática traz tudo, menos os cinco mosquitos, que `QualityMosquitos` desenha
 * por cima e faz sobrevoar.
 * @example <QualityIllustration />
 */
export function QualityIllustration() {
  return (
    <div className="relative aspect-square w-full max-w-illustration shrink-0 max-tablet:w-[calc(100%-20px)] max-tablet:max-w-[370px] max-tablet:self-start">
      <Image
        src={workingIllustration}
        alt=""
        aria-hidden
        width={390}
        height={390}
        draggable={false}
        className="size-full object-contain pointer-events-none select-none"
      />
      <QualityMosquitos />
    </div>
  );
}
