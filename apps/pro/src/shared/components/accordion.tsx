'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useId, useState, type ReactNode } from 'react';

import { ACCORDION_TRANSITION, accordionArrowVariants, accordionPanelVariants } from '@/shared/animations';
import { AnimatedIcon } from '@/shared/components/animated-icon/animated-icon';
import { ScrambleText } from '@/shared/components/scramble-text';

type AccordionProps = {
  label: string;
  defaultExpanded?: boolean;
  /** Modo controlado: quando informado, `defaultExpanded` é ignorado e o pai decide o estado via `onToggle`. */
  expanded?: boolean;
  onToggle?: () => void;
  children: ReactNode;
};

/**
 * Collapsible section: a header row with an arrow and a bottom-bordered panel. Each instance
 * toggles independently, so several can be open at once, unless `expanded`/`onToggle` make it controlled
 * (ex.: acordeão exclusivo no menu mobile).
 * @example <Accordion label="Stack" defaultExpanded><p>WordPress</p></Accordion>
 */
export function Accordion({
  label,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onToggle,
  children,
}: AccordionProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;
  const panelId = useId();
  const state = expanded ? 'expanded' : 'collapsed';

  return (
    <div className="group/accordion flex w-full flex-col items-start">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        data-animated-icon-host
        onClick={onToggle ?? (() => setInternalExpanded((previous) => !previous))}
        className="flex w-full items-center justify-between border-b border-alpha-black-30 pb-[8.5px] pr-sm pt-sm text-left font-portfolio text-lg font-semibold text-alpha-black-100 text-pretty hover:text-alpha-black-70 focus-visible:text-alpha-black-70 focus-visible:outline-none group-last/accordion:aria-[expanded=false]:border-b-0"
      >
        <span>
          <ScrambleText>{label}</ScrambleText>
        </span>
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={state}
          variants={accordionArrowVariants}
          transition={ACCORDION_TRANSITION}
          className="flex size-[18px] shrink-0 items-center justify-center"
        >
          <AnimatedIcon name="arrow-left" sizePixels={18} trigger="parent" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            role="region"
            key="panel"
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={accordionPanelVariants}
            transition={ACCORDION_TRANSITION}
            className="w-full overflow-hidden"
          >
            {/* The last accordion drops its closing divider (the panel's when open, the header's when closed) so the
                list does not end with a stray rule. */}
            <div className="border-b border-alpha-black-30 py-[18px] group-last/accordion:border-b-0">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
