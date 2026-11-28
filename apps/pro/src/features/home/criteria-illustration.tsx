import Image from 'next/image';

import virtualAssistanceIllustration from '@/_assets/illustrations/634-virtual-assistance.svg';
import { CriteriaLampMotionLoader } from './criteria-lamp-motion-loader';

/**
 * Ilustração da seção "Critério", com a lâmpada acesa (filamento laranja). A imagem estática é a base; a camada de
 * motion (`CriteriaLampMotionLoader`) é absoluta por cima dela e liga/desliga a lâmpada em loop.
 * @example <CriteriaIllustration />
 */
export function CriteriaIllustration() {
  return (
    <div className="relative aspect-square w-full max-w-illustration shrink-0 max-tablet:-mb-[40px]">
      <Image src={virtualAssistanceIllustration} alt="" width={390} height={390} aria-hidden className="size-full" />
      <CriteriaLampMotionLoader />
    </div>
  );
}
