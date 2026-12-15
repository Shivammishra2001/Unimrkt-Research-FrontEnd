'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, ChartColumn, Globe, MapPin, Stethoscope, UsersRound, type LucideIcon } from 'lucide-react';
import type { CtaModel } from '@/models/domain';
import { StrapiImage } from '@/views/ui/StrapiImage';
import { LoopingVideo } from '@/views/ui/LoopingVideo';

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
        className="group flex h-full flex-col justify-between gap-8 rounded-2xl border border-white/25 bg-slate-950/45 p-6 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:-translate-y-1 hover:border-red-400/70 hover:bg-slate-950/55 focus-visible:-translate-y-1 focus-visible:border-red-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7 lg:p-8"
      >
        <div>
          <span
            className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#D9232E]/25 to-white/[0.03] text-white transition-colors duration-300 group-hover:border-red-500/40 group-hover:from-[#D9232E]/45"
            aria-hidden="true"
          >
            <Icon className="size-6" strokeWidth={1.75} />
          </span>
          <p className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-red-300">{card.tag}</p>
          <h3 className="mt-2 text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-white lg:text-2xl">{card.title}</h3>
          <p className="mt-3 text-[15px] leading-[1.7] text-white/90">{card.description}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors duration-300 group-hover:text-red-400">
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
 * blocks.cta, so no schema change is needed: the CMS background photo / video, if any, shows clearly under frosted-glass cards and
 * the anchor stays `global-panel` (the footer links to /#global-panel). The tab content itself is defined above.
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
      className="relative overflow-hidden bg-[#141824] py-14 text-white md:py-20"
    >
      {/* CMS background photo / video, clearly visible (2026-12-15). */}
      {block.background && (
        <StrapiImage image={block.background} sizes="100vw" fill className="object-cover opacity-[0.65]" />
      )}
      {block.backgroundVideo && (
        <LoopingVideo
          sources={[{ src: block.backgroundVideo, type: 'video/mp4' }]}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.65]"
        />
      )}
      {/* Mid-dark slate veil: the media stays clearly recognisable while white text and red accents pop. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgba(11, 15, 25, 0.48) 0%, rgba(11, 15, 25, 0.62) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* No visible header (2026-12-15): the section opens on the tab switcher. Screen readers still get a heading. */}
        <h2 className="sr-only">The Unimrkt ecosystem</h2>

        {/* Segmented tab switcher. */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Unimrkt ecosystem"
            onKeyDown={onKeyDown}
            className="flex w-full max-w-[520px] rounded-full border border-white/20 bg-slate-950/35 p-1.5 shadow-lg backdrop-blur-md"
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
                  className={`min-h-11 flex-1 rounded-full px-3 py-2.5 text-center text-[13px] font-semibold leading-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:px-5 sm:text-sm ${
                    selected
                      ? // Exactly the site's primary CTA (Button variant "primary": Browse Blogs / Discover the Unimrkt), plus a soft glow.
                        'bg-gradient-to-r from-gradient-from to-gradient-to text-white shadow-[0_8px_24px_-8px_rgba(190,44,40,0.65)] hover:brightness-110'
                      : 'text-white/85 hover:bg-white/10 hover:text-white'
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
