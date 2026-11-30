import React, { useState } from 'react';
import { ChevronDown, FileText } from 'lucide-react';
import { STOREFRONT_FAQS } from '../data/faqData';

interface BuyerFaqSectionProps {
  onOpenProforma: () => void;
  onOpenAdvisor: () => void;
}

export const BuyerFaqSection: React.FC<BuyerFaqSectionProps> = ({
  onOpenProforma,
  onOpenAdvisor,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>(STOREFRONT_FAQS[0]?.id || '');

  return (
    <section
      id="procurement-faq"
      aria-labelledby="procurement-faq-heading"
      className="border-t border-[#E2E4E8] dark:border-[#262A33] bg-[#F6F6F4] dark:bg-[#0D0F12]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-4 space-y-4">
            <span className="font-mono text-xs text-[#004B97] dark:text-sky-400 font-medium block">
              Technical &amp; Procurement Answers
            </span>
            <h2
              id="procurement-faq-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#111315] dark:text-white tracking-tight"
            >
              Kenyan Workshop Buying Guide &amp; FAQ
            </h2>
            <p className="text-xs text-[#5A606B] dark:text-slate-400 leading-relaxed">
              Verified answers on 400V three-phase power, KRA eTIMS invoicing, SACCO asset financing, and 47-county freight logistics across Kenya.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenProforma}
                className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] hover:border-[#004B97] dark:hover:border-sky-400 px-3.5 py-2 text-xs font-semibold text-[#111315] dark:text-white cursor-pointer whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5 text-[#004B97] dark:text-sky-400" />
                <span>Generate Official Quote</span>
              </button>

              <button
                type="button"
                onClick={onOpenAdvisor}
                className="text-xs font-medium text-[#004B97] dark:text-sky-400 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Ask Technical Desk
              </button>
            </div>
          </div>

          {/* Right Semantic Q&A Grid */}
          <div className="lg:col-span-8 divide-y divide-[#E2E4E8] dark:divide-[#262A33] rounded-md border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E]">
            {STOREFRONT_FAQS.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              return (
                <article key={faq.id} className="px-5 py-4">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${faq.id}-panel`}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="flex w-full items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-[#004B97] dark:text-sky-400 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="font-display text-sm font-bold text-[#111315] dark:text-white">
                          {faq.question}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#5A606B] dark:text-slate-400 transition-transform duration-200 mt-0.5 ${
                          isOpen ? 'rotate-180 text-[#004B97] dark:text-sky-400' : ''
                        }`}
                      />
                    </button>
                  </h3>

                  <div
                    id={`${faq.id}-panel`}
                    className={`mt-2 pl-6 text-xs text-[#5A606B] dark:text-slate-300 leading-relaxed ${
                      isOpen ? 'block' : 'hidden'
                    }`}
                  >
                    {faq.answer}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
