import { useTranslations } from 'next-intl';

import filterIcon from '@/_assets/icons/solar-filter.svg';
import { Chip } from '@/shared/components/chip';
import { ScrambleText } from '@/shared/components/scramble-text';
import { CriteriaIllustration } from './criteria-illustration';

export function CriteriaSection() {
  const t = useTranslations('pro.home');

  return (
    <section className="mx-auto flex w-full max-w-content flex-col items-center justify-center gap-2xl max-tablet:gap-0 rounded-4xl desktop:flex-row">
      <CriteriaIllustration />

      <div className="flex flex-col gap-lg items-start w-full max-w-text">
        <Chip label={t('criteriaChip')} iconLeading={filterIcon} variant="outline-v1" size="lg" />
        <h2 className="text-display-md font-regular font-portfolio-title text-alpha-black-100">
          <ScrambleText>{t('criteriaHeading')}</ScrambleText>
        </h2>
        <p className="text-md font-regular font-portfolio text-alpha-black-100">
          <ScrambleText>{t('criteriaBody')}</ScrambleText>
        </p>
      </div>
    </section>
  );
}
