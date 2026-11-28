import 'server-only';

import { getTranslations } from 'next-intl/server';
import { DEFAULT_LOCALE, type SupportedLocale } from 'portfolio-content-model';

import type { ValidatedContact } from '@/features/contact/engine/validate-contact-submission';

import { buildEmailSummary } from './build-email-summary';
import {
  AutoresponderEmail,
  DeliveryAlertEmail,
  NotificationEmail,
  type EmailSignatureLink,
} from './contact-email-templates';
import type { EmailMessage } from './email-sender';

const MAX_SUBJECT_NAME_LENGTH = 80;

/** Remove quebras de linha do nome antes de ir para o assunto — evita header injection. */
function toSubjectSafeName(name: string): string {
  return name.replace(/[\r\n]+/g, ' ').slice(0, MAX_SUBJECT_NAME_LENGTH);
}

export type ProfileLinks = { linkedinUrl: string; githubUrl: string };

async function buildSignatureLinks(locale: SupportedLocale, links: ProfileLinks): Promise<EmailSignatureLink[]> {
  const t = await getTranslations({ locale, namespace: 'pro.contactPage' });
  return [
    { label: t('linkedin'), url: links.linkedinUrl },
    { label: t('github'), url: links.githubUrl },
  ];
}

/** Aviso para quem atende — sempre no idioma padrão do site, independente do idioma do lead. */
export async function buildNotificationEmail(contact: ValidatedContact, to: string): Promise<EmailMessage> {
  const t = await getTranslations({ locale: DEFAULT_LOCALE, namespace: 'pro.contactEmail.notification' });
  return {
    to,
    replyTo: contact.email,
    subject: t('subject', { name: toSubjectSafeName(contact.visitorName) }),
    body: <NotificationEmail heading={t('heading')} summary={await buildEmailSummary(contact, DEFAULT_LOCALE)} />,
  };
}

/** Confirmação para o lead, no idioma em que ele conversou. */
export async function buildAutoresponderEmail(
  contact: ValidatedContact,
  replyTo: string,
  profileLinks: ProfileLinks,
): Promise<EmailMessage> {
  const t = await getTranslations({ locale: contact.locale, namespace: 'pro.contactEmail.autoresponder' });
  const props = {
    greeting: t('greeting', { name: contact.visitorName }),
    body: t('body'),
    closing: t('closing'),
    signature: t('signature'),
    links: await buildSignatureLinks(contact.locale, profileLinks),
  };
  return { to: contact.email, replyTo, subject: t('subject'), body: <AutoresponderEmail {...props} /> };
}

/** Aviso de que o autoresponder não saiu para o lead (melhor esforço). */
export async function buildDeliveryAlertEmail(leadEmail: string, to: string): Promise<EmailMessage> {
  const t = await getTranslations({ locale: DEFAULT_LOCALE, namespace: 'pro.contactEmail.deliveryAlert' });
  return {
    to,
    subject: t('subject'),
    body: <DeliveryAlertEmail heading={t('heading')} body={t('body', { email: leadEmail })} />,
  };
}
