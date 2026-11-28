import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { isSupportedLocale } from 'portfolio-content-model';

import { PrivacyPolicyContent } from '@/features/privacy/privacy-policy-content';
import { routing } from '@/i18n/routing';
import { readPrivacyPolicy } from '@/lib/privacy-policy';
import { buildSectionMetadata } from '@/shared/utils/build-section-metadata';

type PageProps = { params: Promise<{ locale: string }> };

/** Estática de propósito: o markdown da política é lido no build, nunca a cada visita. */
export const dynamic = 'force-static';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildSectionMetadata(locale, 'privacy');
}

/** `/privacy`: a política de privacidade, destino do link do aceite na revisão do chat de contato. */
export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  setRequestLocale(locale);

  return (
    <main className="flex flex-col pt-3xl pb-section-end">
      <PrivacyPolicyContent markdown={await readPrivacyPolicy(locale)} />
    </main>
  );
}
