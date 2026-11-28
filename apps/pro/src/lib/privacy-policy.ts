import 'server-only';

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { SupportedLocale } from 'portfolio-content-model';

/**
 * Texto da política de cada idioma, em markdown, relativo à raiz do app. É editado à mão e muda raramente, por isso
 * fica fora do CMS.
 */
const PRIVACY_POLICY_FILES: Record<SupportedLocale, string> = {
  'pt-BR': 'docs/privacy',
  en: 'docs/privacy.en',
};

/**
 * Lê o markdown da política no idioma pedido. Só roda no build: a página `/privacy` é estática e o site não tem ISR
 * (um conteúdo novo do CMS dispara um novo build pelo Deploy Hook), então mudar o arquivo pede um novo deploy.
 * @example const markdown = await readPrivacyPolicy('pt-BR');
 */
export async function readPrivacyPolicy(locale: SupportedLocale): Promise<string> {
  return readFile(path.join(process.cwd(), PRIVACY_POLICY_FILES[locale]), 'utf8');
}
