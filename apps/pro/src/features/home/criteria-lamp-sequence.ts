import {
  CRITERIA_LAMP_OFF_SECONDS,
  CRITERIA_LAMP_ON_SECONDS,
  NEON_MINIMUM_ROUND_MILLISECONDS,
} from '@/shared/animations';
import { igniteBulb, shutOffBulbs, type NeonAnimate } from '@/shared/neon-bulb';
import { CRITERIA_LAMP_NAME } from './criteria-lamp-filament';

/**
 * Liga e desliga a lâmpada em loop: a ilustração estática é a da lâmpada acesa, então ela fica acesa 10 s e apaga;
 * 5 s depois acende de novo (com o neon subindo aos poucos) e fica acesa outros 10 s, e assim por diante. Se o
 * componente desmontar no meio, o `useAnimate` para as animações e a promessa nunca resolve.
 * @example await playCriteriaLampLoop(animate);
 */
export async function playCriteriaLampLoop(animate: NeonAnimate): Promise<void> {
  for (;;) {
    const startedAt = performance.now();
    await shutOffBulbs(animate, [CRITERIA_LAMP_NAME], CRITERIA_LAMP_ON_SECONDS);
    await igniteBulb(animate, CRITERIA_LAMP_NAME, CRITERIA_LAMP_OFF_SECONDS);
    if (performance.now() - startedAt < NEON_MINIMUM_ROUND_MILLISECONDS) return;
  }
}
