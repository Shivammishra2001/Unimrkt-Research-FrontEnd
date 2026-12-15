'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, ChartColumn, Globe, MapPin, Stethoscope, UsersRound, type LucideIcon } from 'lucide-react';
import type { CtaModel } from '@/models/domain';

interface EcosystemCard {
  title: string;
  tag: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

interface EcosystemTab {
  id: string;
  label: string;
  cards: EcosystemCard[];
}

/** Default content — renders without any CMS change. Panel cards go to /contact until each panel has its own page. */
const TABS: EcosystemTab[] = [
  {
    id: 'group',
    label: 'Unimrkt Group',
    cards: [
      {
        title: 'Unimrkt Research',
        tag: 'Market Research & Consulting',
        description:
          'End-to-end quantitative, qualitative and B2B / consumer research that turns data from global markets into clear, decision-ready insight.',
        href: '/about',
        icon: ChartColumn,
      },
      {
        title: 'Opinion Edge',
        tag: 'Global Consumer Insights',
        description:
          'Online consumer communities, rapid polling and verified multi-country survey reach for fast, reliable reads on what people think.',
        href: '/services',
        icon: Globe,
      },
      {
        title: 'Healthcare',
        tag: 'Life Sciences & Pharma',
        description:
          'Specialist research with physicians, KOLs, patients and allied healthcare professionals worldwide, built for life-sciences rigour.',
        href: '/industries',
        icon: Stethoscope,
      },
    ],
  },
  {
    id: 'panel',
    label: "Unimrkt's Proprietary Panel",
    cards: [
      {
        title: 'Expert IQ',
        tag: 'B2B & Decision-Makers',
        description:
          'Vetted C-suite executives, industry specialists and B2B decision-makers for high-precision qualitative and quantitative studies.',
        href: '/contact',
        icon: BriefcaseBusiness,
      },
      {
        title: 'Scoop',
        tag: 'Consumer & Youth Panel',
        description:
          'Deeply profiled, double-opted-in consumer respondents for fast-turnaround brand, media and product research.',
        href: '/contact',
        icon: UsersRound,
      },
      {
        title: 'Bharat',
        tag: 'Tier-1, 2 & 3 India Reach',
        description:
          'Hyper-local, multilingual coverage of Indian households, including rural and semi-urban respondents across states and socio-economic segments.',
        href: '/contact',
        icon: MapPin,
      },
    ],
  },
];

function Card({ card }: { card: EcosystemCard }) {
  const Icon = card.icon;
  return (
    <li className="h-full">
      <Link
        href={card.href}
        aria-label={`Explore ${card.title}`}
        className="group flex h-full flex-col justify-between gap-8 rounded-2xl border border-[#f0edea] bg-[#f7f7f4] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/40 hover:bg-white hover:shadow-[0_18px_40px_-20px_rgba(2,6,14,0.25)] focus-visible:-translate-y-1 focus-visible:border-brand-600/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7 lg:p-8"
      >
        <div>
          <span
            className="flex size-12 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white"
            aria-hidden="true"
          >
            <Icon className="size-6" strokeWidth={1.75} />
          </span>
          <p className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-600">{card.tag}</p>
          <h3 className="mt-2 text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-heading lg:text-2xl">{card.title}</h3>
          <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">{card.description}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-heading transition-colors duration-300 group-hover:text-brand-600">
          Explore
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}

/**
 * Home "Global Research Panel" slot, redesigned as a 2-tab ecosystem showcase: Unimrkt Group (Unimrkt Research,
 * Opinion Edge, Healthcare) and Unimrkt's Proprietary Panel (Expert IQ, Scoop, Bharat). It receives the existing
 * blocks.cta, so no schema change is needed. The surface matches the white Stats band (the CMS background photo / video
 * is no longer drawn), and the anchor stays `global-panel` (the footer links to /#global-panel). The tab content itself is defined above.
 */
export function EcosystemTabsView({ block }: { block: CtaModel }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  const focusTab = (i: number) => {
    const next = (i + TABS.length) % TABS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') focusTab(active + 1);
    else if (e.key === 'ArrowLeft') focusTab(active - 1);
    else if (e.key === 'Home') focusTab(0);
    else if (e.key === 'End') focusTab(TABS.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <section
      id={block.anchorId ?? 'global-panel'}
      // Same surface as the home Stats band (StatsBandView → Section theme "light"): plain white, slate-900 text,
      // no texture or overlay.
      className="relative overflow-hidden bg-white py-14 text-slate-900 md:py-20"
    >

      <div className="relative mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* No visible header (2026-12-15): the section opens on the tab switcher. Screen readers still get a heading. */}
        <h2 className="sr-only">The Unimrkt ecosystem</h2>

        {/* Segmented tab switcher. */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Unimrkt ecosystem"
            onKeyDown={onKeyDown}
            // Dark ink track so the white active pill (the "Talk to Our Experts" button colours) reads on the white band.
            className="flex w-full max-w-[520px] rounded-full bg-ink p-1.5 shadow-[0_10px_30px_-14px_rgba(11,4,42,0.55)]"
          >
            {TABS.map((tab, i) => {
              const selected = i === active;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`min-h-11 flex-1 rounded-full px-3 py-2.5 text-center text-[13px] font-semibold leading-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:px-5 sm:text-sm ${
                    selected
                      ? // Exactly the "Talk to Our Experts" button (Button variant "secondary").
                        'bg-white text-ink hover:bg-slate-100'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {TABS.map((tab, i) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`${baseId}-panel-${tab.id}`}
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            hidden={i !== active}
            className="mt-10 lg:mt-12"
          >
            <ul className="grid animate-fade-up grid-cols-1 gap-6 md:grid-cols-3">
              {tab.cards.map((card) => (
                <Card key={card.title} card={card} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
