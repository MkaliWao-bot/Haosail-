import React, { useEffect, useRef, useState } from 'react';
import {
  CreditCard,
  MessageCircle,
  PackageSearch,
  Video,
  Wrench,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export const WhatsAppWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const quickTopics: Array<{
    id: 'general' | 'video-test' | 'lipa-pole-pole' | 'spares';
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'general',
      title: 'Check Stock & Delivery Cost',
      subtitle: 'Nairobi pickup or 47-county dispatch ETA',
      icon: <PackageSearch className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />,
    },
    {
      id: 'video-test',
      title: 'Book Live Video Yard Test',
      subtitle: 'Watch machine run live on WhatsApp video',
      icon: <Video className="h-4 w-4 text-[#004B97] dark:text-sky-400 shrink-0" />,
    },
    {
      id: 'lipa-pole-pole',
      title: 'Lipa Pole Pole & Proforma PDF',
      subtitle: '70% deposit plans & SACCO/bank quotes',
      icon: <CreditCard className="h-4 w-4 text-[#004B97] dark:text-sky-400 shrink-0" />,
    },
    {
      id: 'spares',
      title: 'Spares, Phase Power & Warranty',
      subtitle: '230V / 400V sizing & Nairobi tech support',
      icon: <Wrench className="h-4 w-4 text-[#5A606B] dark:text-slate-300 shrink-0" />,
    },
  ];

  return (
    <div
      ref={containerRef}
      className="hidden md:flex print:hidden fixed bottom-5 left-6 z-40 flex-col items-start gap-2.5"
    >
      {isOpen && (
        <div
          role="dialog"
          aria-label="HaoSail WhatsApp Quick Chat Menu"
          className="w-80 overflow-hidden rounded-lg border border-[#E2E4E8] dark:border-[#262A33] bg-white dark:bg-[#15181E] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#E2E4E8] dark:border-[#262A33] bg-[#0D0F12] px-4 py-3 text-white">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-display font-bold">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                <span>HaoSail WhatsApp Sales Desk</span>
              </div>
              <p className="font-mono text-[11px] text-slate-300 mt-0.5 tabular-nums">
                {STORE_CONFIG.salesPhoneDisplay} · Mon–Sat 8am–6pm
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp menu"
              className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y divide-[#E2E4E8] dark:divide-[#262A33]">
            {quickTopics.map((topic) => (
              <a
                key={topic.id}
                href={buildGeneralWhatsAppUrl(topic.id)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-[#F6F6F4] dark:hover:bg-[#1C2029] transition-colors group"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5">{topic.icon}</div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111315] dark:text-white group-hover:text-[#004B97] dark:group-hover:text-sky-400">
                      {topic.title}
                    </div>
                    <div className="text-[11px] text-[#5A606B] dark:text-slate-400 mt-0.5">
                      {topic.subtitle}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#004B97] dark:group-hover:text-sky-400 shrink-0 mt-0.5" />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={`Chat on WhatsApp (${STORE_CONFIG.salesPhoneDisplay})`}
          className="btn-press inline-flex items-center gap-2.5 rounded-lg border border-emerald-600/30 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-semibold shadow-xl cursor-pointer transition-colors"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>WhatsApp Sales</span>
          <span className="font-mono text-[11px] text-emerald-100 hidden lg:inline tabular-nums">
            {STORE_CONFIG.salesPhoneDisplay}
          </span>
        </button>
      </div>
    </div>
  );
};
