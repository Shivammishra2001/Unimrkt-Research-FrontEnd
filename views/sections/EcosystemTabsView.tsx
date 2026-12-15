'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, ChartColumn, Globe, MapPin, Stethoscope, UsersRound, type LucideIcon } from 'lucide-react';
import type { EcosystemCardModel, EcosystemIcon, EcosystemTabModel, EcosystemTabsModel } from '@/models/domain';
import { StrapiImage } from '@/views/ui/StrapiImage';
import { LoopingVideo } from '@/views/ui/LoopingVideo';

/** Strapi `icon` enumeration -> lucide icon. */
const ICONS: Record<EcosystemIcon, LucideIcon> = {
  chart: ChartColumn,
  globe: Globe,
  medical: Stethoscope,
  briefcase: BriefcaseBusiness,
  users: UsersRound,
  map: MapPin,
};

const defaultCard = (id: string, title: string, tag: string, icon: EcosystemIcon, href: string, description: string): EcosystemCardModel => ({
  id,
  title,
  tag,
  icon,
  href,
  description,
  linkLabel: 'Explore',
  openInNewTab: false,
});

/** Fallback when the block has no tabs in Strapi (or an un-migrated Global Research Panel CTA is rendering this view).
 * Mirrors what backend `npm run seed:ecosystem-tabs` seeds. */
const DEFAULT_TABS: EcosystemTabModel[] = [
  {
    id: 'group',
    label: 'Unimrkt Group',
    cards: [
      defaultCard('unimrkt-research', 'Unimrkt Research', 'Market Research & Consulting', 'chart', '/about',
        'End-to-end quantitative, qualitative and B2B / consumer research that turns data from global markets into clear, decision-ready insight.'),
      defaultCard('healthcare', 'Healthcare', 'Life Sciences & Pharma', 'medical', '/industries',
        'Specialist research with physicians, KOLs, patients and allied healthcare professionals worldwide, built for life-sciences rigour.'),
      defaultCard('bharat', 'Bharat', 'Tier-1, 2 & 3 India Reach', 'map', '/contact',
        'Hyper-local, multilingual coverage of Indian households, including rural and semi-urban respondents across states and socio-economic segments.'),
    ],
  },
  {
    id: 'panel',
    label: "Unimrkt's Proprietary Panel",
    cards: [
      defaultCard('expert-iq', 'Expert IQ', 'B2B & Decision-Makers', 'briefcase', '/contact',
        'Vetted C-suite executives, industry specialists and B2B decision-makers for high-precision qualitative and quantitative studies.'),
      defaultCard('opinion-edge', 'Opinion Edge', 'Global Consumer Insights', 'globe', '/services',
        'Online consumer communities, rapid polling and verified multi-country survey reach for fast, reliable reads on what people think.'),
      defaultCard('scoop', 'Scoop', 'Consumer & Youth Panel', 'users', '/contact',
        'Deeply profiled, double-opted-in consumer respondents for fast-turnaround brand, media and product research.'),
    ],
  },
];

const CARD_CLASS =
  'group flex h-full flex-col justify-between gap-8 rounded-2xl border border-white/25 bg-slate-950/45 p-6 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:-translate-y-1 hover:border-red-400/70 hover:bg-slate-950/55 focus-visible:-translate-y-1 focus-visible:border-red-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7 lg:p-8';

function Card({ card }: { card: EcosystemCardModel }) {
  const Icon = ICONS[card.icon] ?? ChartColumn;
  const body = (
    <>
      <div>
        <span
          className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#D9232E]/25 to-white/[0.03] text-white transition-colors duration-300 group-hover:border-red-500/40 group-hover:from-[#D9232E]/45"
          aria-hidden="true"
        >
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        {card.tag && <p className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-red-300">{card.tag}</p>}
        <h3 className={`${card.tag ? 'mt-2' : 'mt-6'} text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-white lg:text-2xl`}>{card.title}</h3>
        <p className="mt-3 text-[15px] leading-[1.7] text-white/90">{card.description}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors duration-300 group-hover:text-red-400">
        {card.linkLabel}
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </>
  );
  const label = `${card.linkLabel} ${card.title}${card.openInNewTab ? ' (opens in a new tab)' : ''}`;
  return (
    <li className="h-full">
      {card.openInNewTab || /^(https?:)?\/\//i.test(card.href) ? (
        <a
          href={card.href}
          aria-label={label}
          className={CARD_CLASS}
          {...(card.openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {body}
        </a>
      ) : (
        <Link href={card.href} aria-label={label} className={CARD_CLASS}>
          {body}
        </Link>
      )}
    </li>
  );
}

/**
 * Home "Global Research Panel" slot: a tab showcase driven by Strapi `blocks.ecosystem-tabs` (tabs -> cards, plus a
 * background photo / video), shown under frosted-glass cards. Defaults: Unimrkt Group (Unimrkt Research, Healthcare,
 * Bharat) and Unimrkt's Proprietary Panel (Expert IQ, Opinion Edge, Scoop). The anchor stays `global-panel` (the footer
 * links to /#global-panel).
 */
export function EcosystemTabsView({ block }: { block: EcosystemTabsModel; index?: number }) {
  const TABS = block.tabs.length > 0 ? block.tabs : DEFAULT_TABS;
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
                <Card key={card.id} card={card} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
