import type { ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';

import { ScrambleText } from '@/shared/components/scramble-text';

/**
 * Texto puro ganha o efeito da troca de idioma. Com marcação no meio (um trecho em negrito), o bloco fica sem o
 * efeito: o `ScrambleText` só aceita string e quebraria a linha em volta do negrito.
 */
function withScramble(children: ReactNode): ReactNode {
  return typeof children === 'string' ? <ScrambleText>{children}</ScrambleText> : children;
}

/** Cada elemento do markdown com a tipografia do app (ver `DESIGN.md` → Typography). */
const POLICY_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="font-portfolio-title text-display-md font-regular text-alpha-black-100">{withScramble(children)}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-2xl font-portfolio-title text-display-xs font-regular text-alpha-black-100">
      {withScramble(children)}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-portfolio text-lg font-semibold text-alpha-black-100">{withScramble(children)}</h3>
  ),
  p: ({ children }) => (
    <p className="font-portfolio text-md font-regular text-pretty text-alpha-black-80">{withScramble(children)}</p>
  ),
  ul: ({ children }) => <ul className="flex list-disc flex-col gap-xs pl-xl">{children}</ul>,
  li: ({ children }) => (
    <li className="font-portfolio text-md font-regular text-alpha-black-80">{withScramble(children)}</li>
  ),
  strong: ({ children }) => <strong className="font-semibold text-alpha-black-100">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} className="text-alpha-black-100 underline">
      {children}
    </a>
  ),
};

type PrivacyPolicyContentProps = { markdown: string };

/**
 * A política de privacidade renderizada a partir do markdown de `docs/` (lido no build por `readPrivacyPolicy`).
 * @example <PrivacyPolicyContent markdown={await readPrivacyPolicy(locale)} />
 */
export function PrivacyPolicyContent({ markdown }: PrivacyPolicyContentProps) {
  return (
    <article className="mx-auto flex w-full max-w-[680px] flex-col gap-lg">
      <Markdown components={POLICY_COMPONENTS}>{markdown}</Markdown>
    </article>
  );
}
