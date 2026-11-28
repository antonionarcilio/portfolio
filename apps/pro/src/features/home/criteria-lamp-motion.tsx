'use client';
import { useAnimate } from 'framer-motion';
import { useEffect } from 'react';

import { NeonFilament, NeonGlowFilter } from '@/shared/components/neon-filament';
import { CRITERIA_LAMP_FILAMENT_PATH, CRITERIA_LAMP_NAME, CRITERIA_LAMP_VIEWBOX } from './criteria-lamp-filament';
import { playCriteriaLampLoop } from './criteria-lamp-sequence';

/** O `id` do filtro de desfoque desta camada (cada ilustração da página tem o seu). */
const GLOW_FILTER_ID = 'criteria-lamp-glow';

/**
 * Camada de motion da ilustração da seção "Critério", desenhada por cima da imagem estática (mesmo viewBox e mesmo
 * enquadramento). Só é montada quando a seção está à vista (ver `CriteriaLampMotionLoader`).
 * @example <CriteriaLampMotion />
 */
export default function CriteriaLampMotion() {
  const [scope, animate] = useAnimate<SVGSVGElement>();

  useEffect(() => {
    void playCriteriaLampLoop(animate);
  }, [animate]);

  return (
    <svg
      ref={scope}
      aria-hidden
      viewBox={CRITERIA_LAMP_VIEWBOX}
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none absolute inset-0 size-full select-none overflow-visible"
    >
      <defs>
        <NeonGlowFilter id={GLOW_FILTER_ID} />
      </defs>
      <NeonFilament bulb={CRITERIA_LAMP_NAME} outline={CRITERIA_LAMP_FILAMENT_PATH} glowFilterId={GLOW_FILTER_ID} />
    </svg>
  );
}
