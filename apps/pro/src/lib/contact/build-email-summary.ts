import 'server-only';

import { getTranslations } from 'next-intl/server';
import type { SupportedLocale } from 'portfolio-content-model';

import type { AnswerMap } from '@/features/contact/engine/answer-reader';
import { groupSummarySteps, type SummaryGroup } from '@/features/contact/engine/build-summary';
import { resolvePath } from '@/features/contact/engine/conversation-path';
import { FLOW_MESSAGES_NAMESPACE } from '@/features/contact/engine/flow-message-keys';
import { createFlowTexts, type FilledField, type FlowTexts } from '@/features/contact/engine/flow-texts';
import type { FieldKind } from '@/features/contact/engine/flow-types';
import type { ValidatedContact } from '@/features/contact/engine/validate-contact-submission';

import type { EmailSummaryEntry, EmailSummaryLine } from './contact-email-templates';

/**
 * Endereço que o valor abre ao clicar: e-mail (`mailto:`), telefone (`tel:`, já gravado em E.164) e site (só http(s),
 * que é o que o validador aceita; qualquer outro esquema vira texto simples).
 * @example linkFor('email', 'ana@x.com') // 'mailto:ana@x.com'
 */
export function linkFor(kind: FieldKind, storedValue: string): string | undefined {
  if (kind === 'email') return `mailto:${storedValue}`;
  if (kind === 'tel') return `tel:${storedValue}`;
  if (kind === 'url' && /^https?:\/\//i.test(storedValue)) return storedValue;
  return undefined;
}

type StepValues = { fields: FilledField[]; step: SummaryGroup['steps'][number] }[];

function fieldEntry({ field, text, storedValue }: FilledField): EmailSummaryEntry {
  return { text, href: linkFor(field.kind, storedValue) };
}

/**
 * Os valores de um bloco, na ordem do caminho. Etapa de campos entrega um valor por campo preenchido (com link, e com
 * o rótulo do campo quando o bloco tem mais de um: "E-mail" e "WhatsApp" lado a lado); etapa de opções entrega as
 * linhas da resposta, como na revisão do chat.
 */
function groupEntries(group: SummaryGroup, answers: AnswerMap, texts: FlowTexts): EmailSummaryEntry[] {
  const fieldValues: StepValues = group.steps.map((step) => {
    const answer = answers[step.key];
    return { step, fields: answer ? texts.fieldValues(step, answer) : [] };
  });
  const hasSeveralFields = fieldValues.reduce((total, { fields }) => total + fields.length, 0) > 1;
  return group.steps.flatMap((step, index) => {
    const answer = answers[step.key];
    if (!answer) return [];
    const { fields } = fieldValues[index];
    if (fields.length === 0) return texts.answerLines(step, answer).map((text) => ({ text }));
    return fields.map((filled) => ({
      ...fieldEntry(filled),
      caption: hasSeveralFields ? texts.fieldLabel(step, filled.field.id) : undefined,
    }));
  });
}

/**
 * O mesmo resumo da revisão do chat (blocos e rótulos), no idioma de quem atende, mas com cada valor identificado
 * e clicável. Etapa pulada aparece como "Não informado", igual à tela.
 * @example const lines = await buildEmailSummary(contact, DEFAULT_LOCALE);
 */
export async function buildEmailSummary(
  contact: ValidatedContact,
  locale: SupportedLocale,
): Promise<EmailSummaryLine[]> {
  const texts = createFlowTexts(
    await getTranslations({ locale, namespace: FLOW_MESSAGES_NAMESPACE }),
    contact.visitorName,
    contact.answers,
  );
  const labels = await getTranslations({ locale, namespace: 'pro.contactEmail.labels' });
  const review = await getTranslations({ locale, namespace: 'pro.contactChat.review' });
  const groupLines = groupSummarySteps(resolvePath(contact.answers)).flatMap((group) => {
    const firstStep = group.steps[0];
    if (!firstStep) return [];
    const entries = groupEntries(group, contact.answers, texts);
    return [
      {
        label: texts.summaryLabel(firstStep),
        entries: entries.length > 0 ? entries : [{ text: review('notInformed') }],
      },
    ];
  });
  return [{ label: labels('name'), entries: [{ text: contact.visitorName }] }, ...groupLines];
}
