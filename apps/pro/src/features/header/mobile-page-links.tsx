'use client';
import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';

import { Link, usePathname } from '@/i18n/navigation';
import { IconOrAnimated } from '@/shared/components/icon-or-animated';
import { ScrambleText } from '@/shared/components/scramble-text';
import { ISLAND_NAV_ITEMS, isActiveRoute } from './nav-items';

const PAGE_LINK_ICON_PIXELS = 22;
const PAGE_LINK_CLASS =
  'flex items-center gap-md font-portfolio text-md font-regular text-alpha-black-100 focus-visible:outline-none';

type MobilePageLinksProps = { onNavigate: (href: string) => void };

/** Clique "normal": com Ctrl/Cmd/Shift/Alt ou botão do meio o navegador abre em outra aba/janela, sem interceptar. */
function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * Lista de páginas do menu mobile. O item da rota atual fica em destaque (`aria-current`) e qualquer
 * clique simples fecha o drawer e delega a navegação a `onNavigate(href)`, que a adia até o fim da animação.
 * @example <MobilePageLinks onNavigate={(href) => closeThenNavigate(href)} />
 */
export function MobilePageLinks({ onNavigate }: MobilePageLinksProps) {
  const t = useTranslations('pro.nav');
  const pathname = usePathname();

  return (
    <nav aria-label={t('home')} className="flex flex-col gap-lg">
      {ISLAND_NAV_ITEMS.map(({ key, href, icon }) => {
        const isActive = isActiveRoute(pathname, href);
        const content = (
          <>
            <IconOrAnimated icon={icon} sizePixels={PAGE_LINK_ICON_PIXELS} trigger="parent" />
            <span>
              <ScrambleText>{t(key)}</ScrambleText>
            </span>
          </>
        );
        // A página atual não é um link: já estamos nela, então fica desativada.
        if (isActive) {
          return (
            <span
              key={key}
              aria-current="page"
              aria-disabled="true"
              className={`${PAGE_LINK_CLASS} cursor-not-allowed opacity-20`}
            >
              {content}
            </span>
          );
        }
        return (
          <Link
            key={key}
            href={href}
            onClick={(event) => {
              if (!isPlainLeftClick(event)) return;
              event.preventDefault();
              onNavigate(href);
            }}
            className={`${PAGE_LINK_CLASS} focus-visible:text-alpha-black-70`}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
