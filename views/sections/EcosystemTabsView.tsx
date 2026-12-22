'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type TransitionEvent } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, ChartColumn, ChevronDown, Globe, MapPin, Stethoscope, UsersRound, type LucideIcon } from 'lucide-react';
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
    intro: {
      eyebrow: 'Our Proprietary Panels',
      heading: 'Bringing Diverse Audiences and Research Communities Together',
      paragraphs: [
        'At Unimrkt Research, we believe meaningful research begins with access to the right people. Our proprietary panels bring together diverse consumer communities, verified industry professionals and engaged respondents, creating opportunities for businesses to gain valuable perspectives across different research requirements.',
        'Supported by technology-driven platforms, robust profiling processes and innovative engagement methods, our panels are designed to make audience access more targeted, research participation more effective and insight generation more meaningful.',
        'From understanding consumer opinions and behaviours to accessing senior industry expertise and exploring new ways of engaging audiences, our proprietary ecosystem offers distinct approaches to connecting research with the people who matter.',
      ],
    },
    cardsHeading: 'Explore Our Panels',
    cards: [
      {
        ...defaultCard('opinion-edge', 'Opinion Edge', 'Global Research Panel', 'globe', '/services',
          'Opinion Edge is Unimrkt’s proprietary global research panel, connecting businesses with a vast and responsive community of engaged respondents. Through extensive respondent profiling, demographic information and behavioural mapping, it enables businesses to reach relevant audiences and gather actionable consumer insights. With a presence across 50+ markets and profiling across 200 attributes, Opinion Edge supports targeted research through a well-established respondent network.'),
        linkLabel: 'Explore Opinion Edge',
      },
      {
        ...defaultCard('expert-iq', 'Expert IQ', 'AI-Based Invite-Only Platform', 'briefcase', '/contact',
          'Expert IQ is an AI-based, invite-only platform designed to connect businesses with verified CXOs and senior industry leaders. It brings together experienced decision-makers who share the knowledge and professional expertise they have developed throughout their careers. With a focus on verified C-suite professionals, invite-only onboarding and human-verified research, Expert IQ provides access to valuable leadership perspectives through online surveys, telephonic interviews and in-depth discussions.'),
        linkLabel: 'Explore Expert IQ',
      },
      {
        ...defaultCard('scoop', 'Scoop', 'Gamified Consumer Intelligence', 'users', '/contact',
          'Scoop is an AI-powered, gamified consumer intelligence platform that reimagines the traditional research experience. By replacing conventional questionnaires with interactive experiences, it encourages consumers to explore, respond, participate and engage. Through features such as challenges, streaks, badges and rewards, Scoop makes research more engaging while capturing different consumer signals, including what people do, show, choose and experience.'),
        linkLabel: 'Explore Scoop',
      },
    ],
    footer: {
      heading: 'A Different Approach to Every Research Need',
      paragraphs: [
        'Every research requirement calls for the right audience and the right approach. Our proprietary panels combine dedicated respondent communities, specialised expertise and innovative technology to support different research objectives.',
        'Whether it is reaching consumers across markets, connecting with senior decision-makers or creating more engaging research experiences, Unimrkt’s proprietary panels bring diverse perspectives within reach.',
      ],
    },
    cta: {
      heading: 'Let’s Connect',
      body: 'Looking to reach the right audience for your next research project? Connect with Unimrkt Research to explore how our proprietary panels can support your research objectives and deliver meaningful insights.',
      label: 'Connect With Us',
      href: '/contact',
    },
  },
];

/* The card is a container with a "stretched" Explore link (its ::after covers the whole card), so the whole card stays
 * clickable while a Read more / Read less <button> can sit above it — a button inside an <a> is invalid HTML. Keyboard
 * focus on the Explore link lights the card up exactly as the old whole-card link did (`has-[a:focus-visible]`). */
const CARD_CLASS =
  'group relative flex h-full flex-col justify-between gap-8 rounded-2xl border border-white/25 bg-slate-950/45 p-6 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:-translate-y-1 hover:border-red-400/70 hover:bg-slate-950/55 has-[a:focus-visible]:-translate-y-1 has-[a:focus-visible]:border-red-500/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-red-500/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7 lg:p-8';

const EXPLORE_CLASS =
  'inline-flex items-center gap-1.5 self-start text-[13px] font-bold uppercase tracking-[0.08em] text-white transition-colors duration-300 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none group-hover:text-red-400';

/** Accent "Read more / Read less" toggle (intro + panel cards). */
const TOGGLE_CLASS =
  'relative z-10 inline-flex items-center gap-1 rounded-sm text-[13px] font-semibold tracking-[0.02em] text-red-300 underline-offset-4 transition-colors duration-200 hover:text-red-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none';

function ToggleLabel({ open, subject }: { open: boolean; subject?: string }) {
  return (
    <>
      {open ? 'Read less' : 'Read more'}
      {subject && <span className="sr-only"> about {subject}</span>}
      <ChevronDown
        className={`size-4 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </>
  );
}

/** useLayoutEffect warns during SSR in React 18; same pattern as industries/detail/ExpandableBody. */
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Collapsed description = 4 lines of 15px / 1.7 leading. */
const CLAMP_HEIGHT = '6.8em';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface CardProps {
  card: EcosystemCardModel;
  /** Clamp the description to ~4 lines with a Read more / Read less toggle (Proprietary Panel cards). */
  clamp?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
}

function Card({ card, clamp = false, expanded = false, onToggle }: CardProps) {
  const Icon = ICONS[card.icon] ?? ChartColumn;
  const descId = useId();
  const descRef = useRef<HTMLParagraphElement>(null);
  // Line-clamp (with ellipsis) only once a collapse has finished animating, so collapsing doesn't snap the text.
  const [settled, setSettled] = useState(true);
  // Assume the long panel copy overflows (no toggle pop-in after hydration); corrected by measurement below.
  const [overflows, setOverflows] = useState(true);
  const firstRun = useRef(true);

  // Smooth height animation between the 4-line clamp and the full text.
  useIsoLayoutEffect(() => {
    const el = descRef.current;
    if (!clamp || !el) return;
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (expanded) {
      el.style.maxHeight = `${el.scrollHeight}px`;
      if (prefersReducedMotion()) el.style.maxHeight = 'none';
    } else {
      el.style.maxHeight = `${el.scrollHeight}px`;
      void el.offsetHeight; // commit the start height so the transition runs
      el.style.maxHeight = CLAMP_HEIGHT;
      if (prefersReducedMotion()) setSettled(true);
    }
  }, [clamp, expanded]);

  // Show the toggle only when the clamped text is actually cut off (re-checked on resize).
  useEffect(() => {
    const el = descRef.current;
    if (!clamp || !el || expanded || !settled) return;
    const check = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [clamp, expanded, settled]);

  const onTransitionEnd = (e: TransitionEvent<HTMLParagraphElement>) => {
    if (e.propertyName !== 'max-height' || !descRef.current) return;
    if (expanded) descRef.current.style.maxHeight = 'none'; // follow later resizes
    else setSettled(true);
  };

  const toggle = () => {
    setSettled(false);
    onToggle?.();
  };

  // "Explore Opinion Edge" already names the card; don't announce the title twice.
  const named = card.linkLabel.toLowerCase().includes(card.title.toLowerCase());
  const label = `${named ? card.linkLabel : `${card.linkLabel} ${card.title}`}${card.openInNewTab ? ' (opens in a new tab)' : ''}`;
  const explore = (
    <>
      {card.linkLabel}
      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
    </>
  );

  return (
    <li className="h-full">
      <div className={CARD_CLASS}>
        <div>
          <span
            className="flex size-12 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#D9232E]/25 to-white/[0.03] text-white transition-colors duration-300 group-hover:border-red-500/40 group-hover:from-[#D9232E]/45"
            aria-hidden="true"
          >
            <Icon className="size-6" strokeWidth={1.75} />
          </span>
          {card.tag && <p className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-red-300">{card.tag}</p>}
          <h3 className={`${card.tag ? 'mt-2' : 'mt-6'} text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-white lg:text-2xl`}>{card.title}</h3>
          <p
            ref={descRef}
            id={descId}
            onTransitionEnd={clamp ? onTransitionEnd : undefined}
            className={`mt-3 text-[15px] leading-[1.7] text-white/90${
              clamp
                ? ` max-h-[6.8em] overflow-hidden transition-[max-height] duration-300 ease-out motion-reduce:transition-none${!expanded && settled ? ' line-clamp-4' : ''}`
                : ''
            }`}
          >
            {card.description}
          </p>
          {clamp && (overflows || expanded) && (
            <button type="button" onClick={toggle} aria-expanded={expanded} aria-controls={descId} className={`${TOGGLE_CLASS} mt-3`}>
              <ToggleLabel open={expanded} subject={card.title} />
            </button>
          )}
        </div>
        {card.openInNewTab || /^(https?:)?\/\//i.test(card.href) ? (
          <a
            href={card.href}
            aria-label={label}
            className={EXPLORE_CLASS}
            {...(card.openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {explore}
          </a>
        ) : (
          <Link href={card.href} aria-label={label} className={EXPLORE_CLASS}>
            {explore}
          </Link>
        )}
      </div>
    </li>
  );
}

/** Tab intro: first paragraph always visible; the rest expand smoothly behind Read more / Read less. */
function IntroBody({ paragraphs }: { paragraphs: string[] }) {
  const [open, setOpen] = useState(false);
  const moreId = useId();
  const [first, ...rest] = paragraphs;
  const pClass = 'text-[15px] leading-[1.75] text-white/85 sm:text-base';
  return (
    <>
      {first && <p className={`mt-4 ${pClass}`}>{first}</p>}
      {rest.length > 0 && (
        <>
          <div
            id={moreId}
            aria-hidden={!open}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
              open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              {rest.map((p, pi) => (
                <p key={pi} className={`mt-4 ${pClass}`}>
                  {p}
                </p>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={moreId}
            className={`${TOGGLE_CLASS} mt-3`}
          >
            <ToggleLabel open={open} />
          </button>
        </>
      )}
    </>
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
  // Independent Read more state per card.
  const [openCards, setOpenCards] = useState<ReadonlySet<string>>(() => new Set());
  const toggleCard = (id: string) =>
    setOpenCards((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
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
            {/* Optional intro (Proprietary Panel tab); a cards-only tab like Unimrkt Group renders none of this. */}
            {tab.intro && (
              <header className="mx-auto max-w-4xl animate-fade-up text-center">
                {tab.intro.eyebrow && (
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-red-300">{tab.intro.eyebrow}</p>
                )}
                {tab.intro.heading && (
                  <h3 className="mt-3 text-[26px] font-semibold leading-[1.2] tracking-[-0.01em] text-white sm:text-3xl lg:text-[34px]">
                    {tab.intro.heading}
                  </h3>
                )}
                <IntroBody paragraphs={tab.intro.paragraphs} />
              </header>
            )}
            {tab.cardsHeading && (
              <h3 className={`${tab.intro ? 'mt-8 lg:mt-10' : ''} mb-5 sm:mb-6 text-center text-xl font-semibold text-white sm:text-2xl`}>
                {tab.cardsHeading}
              </h3>
            )}
            {/* All collapsed: cards stretch to equal height (Explore links aligned). Once one expands, `items-start`
                stops its taller row from stretching the collapsed siblings into blank space. */}
            <ul
              className={`${tab.intro && !tab.cardsHeading ? 'mt-10 lg:mt-12' : ''} grid animate-fade-up grid-cols-1 gap-6 md:grid-cols-3${
                tab.cards.some((c) => openCards.has(c.id)) ? ' md:items-start' : ''
              }`}
            >
              {tab.cards.map((card) => (
                <Card
                  key={card.id}
                  card={card}
                  clamp={Boolean(tab.intro)}
                  expanded={openCards.has(card.id)}
                  onToggle={() => toggleCard(card.id)}
                />
              ))}
            </ul>
            {(tab.footer || tab.cta) && (
              <div className="mx-auto mt-10 max-w-4xl animate-fade-up rounded-2xl border border-white/20 bg-slate-950/40 p-6 text-center shadow-[0_12px_36px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 sm:p-8 lg:mt-12 lg:p-10">
                {tab.footer && (
                  <>
                    {tab.footer.heading && (
                      <h3 className="text-xl font-semibold leading-[1.3] text-white sm:text-2xl">{tab.footer.heading}</h3>
                    )}
                    {tab.footer.paragraphs.map((p, pi) => (
                      <p key={pi} className="mt-4 text-[15px] leading-[1.75] text-white/85 sm:text-base">
                        {p}
                      </p>
                    ))}
                  </>
                )}
                {tab.cta && (
                  <div className={tab.footer ? 'mt-8 border-t border-white/15 pt-8' : ''}>
                    {tab.cta.heading && <h3 className="text-xl font-semibold text-white sm:text-2xl">{tab.cta.heading}</h3>}
                    {tab.cta.body && (
                      <p className="mx-auto mt-3 max-w-3xl text-[15px] leading-[1.75] text-white/90 sm:text-base">{tab.cta.body}</p>
                    )}
                    <Link
                      href={tab.cta.href}
                      className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-btn bg-gradient-to-r from-gradient-from to-gradient-to px-8 font-sans text-[13px] font-bold uppercase tracking-[0.06em] text-white shadow-[0_8px_24px_-8px_rgba(190,44,40,0.65)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none"
                    >
                      {tab.cta.label}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
