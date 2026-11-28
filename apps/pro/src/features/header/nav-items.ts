import houseIcon from '@/_assets/icons/lucide-house.svg';
import caseIcon from '@/_assets/icons/solar-case.svg';
// TEMP: blog oculto
// import notebookIcon from '@/_assets/icons/solar-notebook.svg';
import userIcon from '@/_assets/icons/solar-user.svg';
import type { IconSource } from '@/shared/components/icon-or-animated';

export type NavItemKey = 'home' | 'about' | 'works' | 'blog' | 'contact';

export type NavItem = { key: NavItemKey; href: string; icon: IconSource };

/** Ícones do protótipo tablet do header v2 (Linear / Users / User, School / Case, Notes / Notebook…). */
export const ISLAND_NAV_ITEMS: NavItem[] = [
  { key: 'home', href: '/', icon: houseIcon },
  { key: 'about', href: '/about', icon: userIcon },
  { key: 'works', href: '/works', icon: caseIcon },
  // { key: 'blog', href: '/blog', icon: notebookIcon },
  { key: 'contact', href: '/contact', icon: 'chat-round-line' },
];

/**
 * Só a rota exata é ativa: numa sub-rota (ex.: `/works/x`) nenhum item fica marcado e a pílula
 * some, porque a página de detalhe não é a lista que o item representa.
 */
export function isActiveRoute(pathname: string, href: string): boolean {
  return pathname === href;
}

/**
 * Item de navegação ao qual a rota atual pertence, incluindo sub-rotas (`/works/x` → Trabalhos),
 * ao contrário de `isActiveRoute`. A home só casa com `/` exato, senão casaria com tudo.
 * @example findCurrentNavItem('/works/meu-projeto')?.key // 'works'
 */
export function findCurrentNavItem(pathname: string): NavItem | undefined {
  return ISLAND_NAV_ITEMS.find(({ href }) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  });
}
