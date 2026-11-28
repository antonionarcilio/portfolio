import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { Chip } from '@/shared/components/chip';
import { ScrambleText } from '@/shared/components/scramble-text';
import type { ProjectCardSummary } from '@/shared/utils/project-card-summary';

import { RelatedProjectsGrid } from './related-projects-grid';

type RelatedProjectsSectionProps = {
  /** Every project except the current one; the grid draws which ones to show. */
  candidates: ProjectCardSummary[];
};

/**
 * Section 2: "see also" heading, a chip back to the works list and two random works cards.
 * @example <RelatedProjectsSection candidates={selectRelatedCandidates(data.projects, 'portal')} />
 */
export function RelatedProjectsSection({ candidates }: RelatedProjectsSectionProps) {
  const t = useTranslations('pro.projectDetail');

  return (
    <section className="mx-auto flex w-full max-w-content flex-col gap-3xl">
      <div className="flex w-full flex-wrap items-center justify-between gap-lg">
        <h2 className="font-portfolio-title text-display-md font-regular text-alpha-black-100 desktop:whitespace-nowrap">
          <ScrambleText>{t('relatedHeading')}</ScrambleText>
        </h2>
        <Link href="/works" className="rounded-full focus-visible:outline-none" data-animated-icon-host>
          <Chip label={t('relatedViewAll')} animatedIconLeading="arrow-left" size="lg" />
        </Link>
      </div>
      <RelatedProjectsGrid candidates={candidates} />
    </section>
  );
}
