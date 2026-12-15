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
        className="group flex h-full flex-col justify-between gap-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-[2px] transition-all duration-300 hover:-translate-y-1 hover:border-red-500/50 hover:bg-white/[0.07] hover:shadow-[0_18px_40px_-18px_rgba(225,29,72,0.45)] focus-visible:-translate-y-1 focus-visible:border-red-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7 lg:p-8"
      >
        <div>
          <span
            className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#D9232E]/25 to-white/[0.03] text-white transition-colors duration-300 group-hover:border-red-500/40 group-hover:from-[#D9232E]/45"
            aria-hidden="true"
          >
            <Icon className="size-6" strokeWidth={1.75} />
          </span>
          <p className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-red-400">{card.tag}</p>
          <h3 className="mt-2 text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-white lg:text-2xl">{card.title}</h3>
          <p className="mt-3 text-[15px] leading-[1.7] text-white/70">{card.description}</p>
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
 * blocks.cta, so no schema change is needed: the CMS background photo / video, if any, is kept as a faint texture and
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
      className="relative overflow-hidden bg-[#0B0D13] py-16 text-white sm:py-20 lg:py-24"
    >
      {/* Optional CMS texture (the old banner photo/video), very faint. */}
      {block.background && (
        <StrapiImage image={block.background} sizes="100vw" fill className="object-cover opacity-[0.08] mix-blend-luminosity" />
      )}
      {block.backgroundVideo && (
        <LoopingVideo
          sources={[{ src: block.backgroundVideo, type: 'video/mp4' }]}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.08]"
        />
      )}
      {/* Crimson + slate glows over the midnight base. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(60% 55% at 50% 0%, rgba(217,35,46,0.20) 0%, rgba(217,35,46,0) 70%), radial-gradient(45% 60% at 100% 100%, rgba(71,85,105,0.22) 0%, rgba(71,85,105,0) 70%), linear-gradient(180deg, rgba(17,20,30,0) 0%, #11141E 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[760px] text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-red-300">
            <span className="size-1.5 rounded-full bg-[#E11D48]" aria-hidden="true" />
            Our Ecosystem
          </p>
          <h2 className="mt-5 text-3xl font-semibold capitalize !leading-[1.15] tracking-[-0.03em] text-white sm:text-4xl lg:text-[46px]">
            One Network, Every Audience
          </h2>
          <p className="mx-auto mt-4 max-w-[620px] text-[15px] leading-[1.8] text-white/70 lg:text-base">
            The Unimrkt group of research brands and our own proprietary panels, giving you verified respondents from
            boardrooms to rural India.
          </p>
        </div>

        {/* Segmented tab switcher. */}
        <div className="mt-10 flex justify-center lg:mt-12">
          <div
            role="tablist"
            aria-label="Unimrkt ecosystem"
            onKeyDown={onKeyDown}
            className="flex w-full max-w-[520px] rounded-full border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-[2px]"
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
                  className={`min-h-11 flex-1 rounded-full px-3 py-2.5 text-center text-[13px] font-semibold leading-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D13] sm:px-5 sm:text-sm ${
                    selected
                      ? 'bg-gradient-to-r from-[#D9232E] to-[#E11D48] text-white shadow-[0_8px_24px_-8px_rgba(225,29,72,0.7)]'
                      : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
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
