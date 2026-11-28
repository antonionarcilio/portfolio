import Image, { type StaticImageData } from 'next/image';

import { AnimatedIcon } from '@/shared/components/animated-icon/animated-icon';
import type { AnimatedIconName } from '@/shared/components/animated-icon/animated-icon-registry';
import type { AnimatedIconTrigger } from '@/shared/components/animated-icon/types';

/** Ícone vindo de dado: imagem estática importada ou nome de um ícone do catálogo animado. */
export type IconSource = StaticImageData | AnimatedIconName;

type IconOrAnimatedProps = {
  icon: IconSource;
  sizePixels: number;
  /** Só vale para ícone animado; `controlled` (sem `isPlaying`) o mantém parado. */
  trigger?: AnimatedIconTrigger;
  className?: string;
};

/**
 * Renderiza um `IconSource` decorativo: nome (string) vira `AnimatedIcon`; imagem importada vira `Image`.
 * Centraliza o ternário para que dados com `icon` aceitem os dois tipos sem repetir a lógica em cada tela.
 * @example <IconOrAnimated icon={item.icon} sizePixels={14} trigger="parent" />
 */
export function IconOrAnimated({ icon, sizePixels, trigger = 'parent', className }: IconOrAnimatedProps) {
  if (typeof icon === 'string') {
    return <AnimatedIcon name={icon} sizePixels={sizePixels} trigger={trigger} className={className} />;
  }
  return <Image src={icon} alt="" aria-hidden width={sizePixels} height={sizePixels} className={className} />;
}
