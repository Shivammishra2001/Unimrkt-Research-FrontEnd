'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import Image, { getImageProps } from 'next/image';
import { Button } from '@/views/ui/Button';
import { StrapiImage } from '@/views/ui/StrapiImage';
import { LoopingVideo, type VideoSource } from '@/views/ui/LoopingVideo';
import type { HeroModel, LinkModel } from '@/models/domain';

/** One selectable row of the hero's right-hand list plus the left-hand copy it drives. */
export interface HeroSlide {
  id: string;
  /** Category badge, e.g. "Market Intelligence". */
  tag?: string;
  /** Main headline. */
  title: string;
  description?: string;
  /** Row label. */
  label: string;
  slug: string;
  /** Row icon (Figma export), if one exists for this slug. */
  icon?: string;
  ctaLink?: LinkModel;
}

/** Slugs that have a Figma-exported icon under /figma-home/hero/. */
const ICON_SLUGS = new Set([
  'online-bulletin-board',
  'intercept-interview',
  'country-research',
  'competitive-intelligence',
  'survey-programming',
  'in-depth-interview',
  'telephonic-interview',
]);

const slugify = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Builds the slide dataset from the CMS block. Each side-menu row supplies its
 * own tag / headline / description / CTA label; any field it leaves empty falls
 * back to the hero block's own eyebrow / heading / subheading / first action,
 * so a hero authored before per-row copy existed renders exactly as before.
 */
export function buildHeroSlides(block: HeroModel): HeroSlide[] {
  return block.sideMenu.map((item) => {
    const slug = slugify(item.label);
    const fallbackCta = block.actions[0];
    const ctaLink: LinkModel | undefined = item.ctaLabel
      ? { id: `cta-${item.id}`, label: item.ctaLabel, href: item.href, isExternal: false, variant: 'primary' }
      : fallbackCta;
    return {
      id: item.id,
      tag: item.tag ?? block.eyebrow,
      title: item.headline ?? block.heading,
      description: item.description ?? block.subheading,
      label: item.label,
      slug,
      // The row's Icon from Strapi wins; otherwise the Figma pictogram matched by the row label.
      icon: item.icon?.src ?? (ICON_SLUGS.has(slug) ? `/figma-home/hero/${slug}.svg` : undefined),
      ctaLink,
    };
  });
}

// --- side-list geometry (Figma 1794:16996..17140) ---------------------------
// Rows fan out along an arc around the selected one. `top` is measured from the
// list's top edge (Figma y 255); distances past 3 park just outside the box.
const SLOT_TOP: Record<number, number> = { [-3]: 0, [-2]: 60, [-1]: 120, 0: 186, 1: 277, 2: 337, 3: 397 };
const LIST_HEIGHT = 437;
const OFFSET_LEFT = [0, 57, 74, 91] as const;

const TILE_SHADOW_SM =
  'shadow-[inset_1.929px_1.929px_1.607px_-2.25px_rgba(255,255,255,0.5),inset_-2.25px_-2.25px_1.286px_-1.929px_rgba(255,255,255,0.3),inset_0px_0px_1.286px_0.321px_rgba(255,255,255,0.15)]';
const TILE_SHADOW_LG =
  'shadow-[inset_3.086px_3.086px_2.571px_-3.6px_rgba(255,255,255,0.5),inset_-3.6px_-3.6px_2.057px_-3.086px_rgba(255,255,255,0.3),inset_0px_0px_2.057px_0.514px_rgba(255,255,255,0.15)]';

/** Visual state per distance from the selected row (0 = selected). */
const STEPS = [
  { gap: 'gap-[14px]', tile: 'size-[60px] rounded-[14px]', icon: 'size-[36px]', shadow: TILE_SHADOW_LG, text: 'text-[24px]', tileOpacity: 'opacity-100', textOpacity: 'opacity-100' },
  { gap: 'gap-[15px]', tile: 'size-10 rounded-[9px]', icon: 'size-6', shadow: TILE_SHADOW_SM, text: 'text-[18px]', tileOpacity: 'opacity-60', textOpacity: 'opacity-35' },
  { gap: 'gap-[15px]', tile: 'size-10 rounded-[9px]', icon: 'size-6', shadow: TILE_SHADOW_SM, text: 'text-[18px]', tileOpacity: 'opacity-50', textOpacity: 'opacity-25' },
  { gap: 'gap-[15px]', tile: 'size-10 rounded-[9px]', icon: 'size-6', shadow: TILE_SHADOW_SM, text: 'text-[18px]', tileOpacity: 'opacity-20', textOpacity: 'opacity-15' },
] as const;

/** useLayoutEffect on the client (runs before paint), useEffect on the server (no SSR warning). */
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const WHEEL_COOLDOWN_MS = 350;
/** Time each row stays selected before the hero advances on its own (2026-12-15: 1.8s for every slide). */
const AUTO_ADVANCE_MS = 1800;
/** Row motion along the arc: a crisp 300ms ease-out into the beam. */
const ROW_MS = 300;
const ROW_EASE_FN = 'cubic-bezier(0.22,1,0.36,1)';
const ROW_EASE = 'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';
/** Vertical pointer travel (px) that counts as one step when dragging the list. */
const DRAG_STEP_PX = 40;

/**
 * blocks.hero, `mediaAlignment: 'background'` — Figma 1794:16926. A full-bleed
 * background (looping muted video when one is available, else the photo), the
 * left-hand copy block and the right-hand selector list.
 *
 * The hero also advances on its own every AUTO_ADVANCE_MS and loops (the row that wraps from one end of the arc to
 * the other fades in at its new slot instead of popping). It holds still only
 * while the pointer is directly over a row / chip / the CTA, while a row has
 * keyboard focus, or while the hero is off-screen or the tab is hidden. It is
 * deliberately NOT gated on prefers-reduced-motion: Windows "animation effects
 * off" reports `reduce`, which froze the list for those visitors. Any manual
 * pick restarts the timer.
 *
 * Selecting a row (click, ↑/↓, the mouse wheel, or a vertical drag over the list) crossfades the
 * left-hand badge / headline / description / CTA to that row's copy. All slides
 * sit in ONE stacked grid cell, so the column is as tall as the tallest slide
 * from the first paint and switching never moves anything; the list is a
 * fixed-height box whose rows are absolutely positioned, so it can't shift
 * either.
 */
export function HeroSplash({
  block,
  index,
  videoSources,
}: {
  block: HeroModel;
  index: number;
  /** Playable video URLs (best format first); empty → fall back to the image. */
  videoSources: VideoSource[];
}) {
  const slides = useMemo(() => buildHeroSlides(block), [block]);
  const initial = Math.max(
    0,
    block.sideMenu.findIndex((item) => item.isActive),
  );
  const [active, setActive] = useState(initial);
  // Only softens the chip strip's scroll; it no longer gates auto-play or the row motion.
  const reduceMotion = useReducedMotion();
  const count = slides.length;

  // Auto-advance gates.
  const sectionRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastWheel = useRef(0);
  const activeRef = useRef(active);
  activeRef.current = active;

  const select = useCallback(
    (next: number, focus = false) => {
      const clamped = Math.min(Math.max(next, 0), slides.length - 1);
      setActive(clamped);
      if (focus) rowRefs.current[clamped]?.focus();
    },
    [slides.length],
  );

  // Wheel over the list steps the selection — but only while there is somewhere
  // to go, so the page still scrolls normally once the first/last row is reached.
  // (Native listener: React's onWheel is passive and can't preventDefault.)
  useEffect(() => {
    const el = listRef.current;
    if (!el) return undefined;
    function onWheel(e: WheelEvent) {
      const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      if (!dir) return;
      const target = activeRef.current + dir;
      if (target < 0 || target > slides.length - 1) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheel.current < WHEEL_COOLDOWN_MS) return;
      lastWheel.current = now;
      setActive(target);
    }
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [slides.length]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        // Scrolling the hero away under a still pointer fires no pointerleave; don't come back paused.
        if (!entry.isIntersecting) setHovered(false);
      },
      { threshold: 0.05, rootMargin: '100px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // One timeout per selection: a manual pick (or any gate flipping) re-arms it.
  const autoPlay = count > 1 && !hovered && !keyboardFocus && inView && tabVisible;
  useEffect(() => {
    if (!autoPlay) return undefined;
    const timer = window.setTimeout(() => setActive((a) => (a + 1) % count), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [autoPlay, active, count]);

  // Pause only while the pointer is directly over an interactive item (a row, a chip, the CTA); resume on leave.
  const hoverProps = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
  };
  // Keyboard focus (focus-visible only — a mouse click doesn't count) also holds the hero.
  const focusProps = {
    onFocusCapture: (e: FocusEvent) => setKeyboardFocus((e.target as HTMLElement).matches(':focus-visible')),
    onBlurCapture: () => setKeyboardFocus(false),
  };

  // Click-and-drag (mouse, pen or touch) up/down over the list steps the selection, one row per DRAG_STEP_PX, looping.
  const drag = useRef<{ id: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const onListPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    suppressClick.current = false;
    drag.current = { id: e.pointerId, y: e.clientY, moved: false };
  };
  const onListPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) < DRAG_STEP_PX) return;
    if (!d.moved) e.currentTarget.setPointerCapture?.(e.pointerId);
    d.moved = true;
    d.y = e.clientY;
    // Dragging up pulls the next row into the beam, like scrolling a list.
    setActive((a) => (a + (dy < 0 ? 1 : -1) + count) % count);
  };
  const onListPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    suppressClick.current = d.moved;
    drag.current = null;
  };

  // Circular distance from the selected row, so the list loops: after the last
  // row comes the first. A row that wraps from one end to the other snaps
  // instead of sweeping across the whole list.
  const distances = slides.map((_, i) => {
    let d = i - active;
    if (d > count / 2) d -= count;
    else if (d < -count / 2) d += count;
    return d;
  });
  const prevDistances = useRef<number[]>([]);
  useEffect(() => {
    prevDistances.current = distances;
  });

  // A wrapped row jumps (transition-none) to the far end of the arc; fade it in there before paint so it never pops.
  const prevActive = useRef(active);
  useIsoLayoutEffect(() => {
    const from = prevActive.current;
    prevActive.current = active;
    if (from === active) return;
    const circ = (i: number, a: number) => {
      let d = i - a;
      if (d > count / 2) d -= count;
      else if (d < -count / 2) d += count;
      return d;
    };
    rowRefs.current.forEach((el, i) => {
      if (el && Math.abs(circ(i, active) - circ(i, from)) > count / 2) {
        el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: ROW_MS, delay: 80, easing: ROW_EASE_FN, fill: 'backwards' });
      }
    });
  }, [active, count]);

  // Keep the selected chip in view as the hero auto-advances (the strip is narrower than its chips on phones).
  // Scrolls only the strip itself — never the page.
  const chipStripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = chipStripRef.current;
    const chip = strip?.children[active] as HTMLElement | undefined;
    if (!strip || !chip || strip.offsetParent === null || strip.scrollWidth <= strip.clientWidth) return;
    const padLeft = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
    strip.scrollTo({ left: chip.offsetLeft - strip.offsetLeft - padLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [active, reduceMotion]);

  function onListKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      select((active + 1) % count, true);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      select((active - 1 + count) % count, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      select(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      select(slides.length - 1, true);
    }
  }

  const useVideo = videoSources.length > 0;
  // LCP: the hero's still (Strapi hero photo, else the bundled compressed WebP) is painted immediately as a real,
  // high-priority <img> behind the video — a <video> alone is not an LCP candidate, which made Lighthouse report
  // NO_LCP. The same optimized URL is the video's poster, so the browser fetches it once.
  const posterImage = block.media ?? { src: '/images/home/hero-poster.webp', alt: '', width: 1920, height: 1080 };
  const { props: posterProps } = getImageProps({ src: posterImage.src, alt: '', width: posterImage.width, height: posterImage.height, sizes: '100vw', quality: 80 });

  return (
    // Below lg the hero is a full-height column: copy vertically centred, the chip strip pinned to the bottom (clear of
    // the fixed chat launcher at top-[74%]) — no dead band under the chips. lg+ is untouched.
    <section ref={sectionRef} className="relative w-full min-h-screen max-lg:flex max-lg:min-h-[100svh] max-lg:flex-col lg:min-h-[clamp(740px,100svh,1005px)] overflow-hidden bg-[#040112] text-white">
      {/* z-0 background: the still (LCP) with the muted looping video over it; one shared 70% layer so the look is
          unchanged once the video plays. */}
      {useVideo ? (
        <div className="absolute inset-0 z-0 opacity-70">
          <Image src={posterImage.src} alt="" fill sizes="100vw" quality={80} priority fetchPriority="high" className="object-cover" />
          <LoopingVideo sources={videoSources} poster={posterProps.src} preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      ) : block.media ? (
        <StrapiImage image={block.media} sizes="100vw" priority={index === 0} fill className="z-0 object-cover opacity-70" />
      ) : null}
      {/* z-10 wash (#010913 @ 40%) — above the media, below the copy. */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[#010913]/40" aria-hidden="true" />

      <div className="relative z-20 mx-auto flex w-full max-w-[1546px] items-start justify-between gap-10 px-6 pb-10 pt-28 max-lg:flex-1 max-lg:items-center sm:pb-14 sm:pt-36 lg:px-10 lg:pb-0 lg:pt-0 min-[1640px]:px-0">
        {/* Left: one stacked grid cell → fixed height, crossfade between slides. */}
        <div className="grid max-w-[760px] lg:pt-[clamp(190px,36.2svh,364px)]" {...focusProps}>
          {slides.map((slide, i) => {
            const isActive = i === active;
            return (
              <div
                key={slide.id}
                className={`[grid-area:1/1] transition-[opacity,transform] duration-300 ease-out ${
                  isActive ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                }`}
                aria-hidden={!isActive}
                {...(isActive ? {} : ({ inert: '' } as object))}
              >
                {slide.tag && (
                  <p className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-[2px] font-sans text-[12px] font-semibold uppercase leading-[1.2] tracking-[1.5px] text-white">
                    <span className="size-2 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                    {slide.tag}
                  </p>
                )}
                {/* Figma 1794:16932: 60px / semibold / -3px (-0.05em) tracking / 1.2 leading — full size from 1667px; never below 46px on laptops. Vertical offsets are proportional to the viewport height (Figma: 364 / 255 of 1005) so the arc and copy stay in view on short laptop screens without scaling. */}
                <h1 className="mt-3 capitalize text-[clamp(1.75rem,2.5vw,2.5rem)] font-semibold lg:tracking-[-0.03em] !leading-[1.2] text-white">
                  {slide.title}
                </h1>
                {slide.description && (
                  <p className="mt-4 max-w-[480px] text-sm leading-[1.7] text-white/75 lg:text-[15px]">{slide.description}</p>
                )}
                {slide.ctaLink && (
                  <div className="mt-8 flex flex-wrap gap-4 [&_a]:text-[13px] [&_button]:text-[13px]" {...(isActive ? hoverProps : {})}>
                    <Button link={slide.ctaLink} variant={slide.ctaLink.variant} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right (xl+): the selector. Fixed-height box, absolutely placed rows. */}
        {slides.length > 0 && (
          <div
            ref={listRef}
            role="listbox"
            aria-label="Research services"
            aria-orientation="vertical"
            onKeyDown={onListKeyDown}
            onPointerDown={onListPointerDown}
            onPointerMove={onListPointerMove}
            onPointerUp={onListPointerEnd}
            onPointerCancel={onListPointerEnd}
            onClickCapture={(e) => {
              // A drag that stepped the list shouldn't also select the row it was released on.
              if (suppressClick.current) {
                suppressClick.current = false;
                e.stopPropagation();
              }
            }}
            {...focusProps}
            className="relative hidden w-[440px] shrink-0 cursor-grab touch-none select-none active:cursor-grabbing xl:mt-[clamp(110px,25.4svh,255px)] xl:block"
            style={{ height: LIST_HEIGHT }}
          >
            {slides.map((slide, i) => {
              const d = distances[i];
              const wrapped = prevDistances.current[i] !== undefined && Math.abs(d - prevDistances.current[i]) > count / 2;
              const distance = Math.min(Math.abs(d), 3);
              const step = STEPS[distance];
              const visible = Math.abs(d) <= 3;
              const top = visible ? SLOT_TOP[d] : d < 0 ? -90 : LIST_HEIGHT + 40;
              const isActive = d === 0;
              return (
                <button
                  key={slide.id}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => select(i)}
                  {...(visible ? hoverProps : {})}
                  draggable={false}
                  className={`group absolute flex items-center whitespace-nowrap text-left transition-[top,left,opacity] ${ROW_EASE} focus-visible:outline-none ${step.gap} ${
                    visible ? '' : 'pointer-events-none opacity-0'
                  } ${wrapped ? '!transition-none' : ''}`}
                  style={{ top, left: OFFSET_LEFT[distance] }}
                >
                  <span
                    className={`relative flex shrink-0 items-center justify-center bg-white/[0.06] transition-all ${ROW_EASE} group-hover:opacity-100 group-focus-visible:ring-2 group-focus-visible:ring-white/60 ${step.tile} ${step.tileOpacity}`}
                    aria-hidden="true"
                  >
                    {slide.icon && (
                      // next/image so a Strapi upload is fetched through the app (the CMS host is not browser-reachable on every
                      // deployment); the size still comes from the step classes.
                      <Image src={slide.icon} alt="" width={64} height={64} draggable={false} className={`block transition-all ${ROW_EASE} ${step.icon}`} />
                    )}
                    <span className={`pointer-events-none absolute inset-0 rounded-[inherit] ${step.shadow}`} />
                  </span>
                  <span
                    className={`font-bold capitalize leading-[1.2] tracking-[-1px] text-white transition-all ${ROW_EASE} group-hover:opacity-100 ${step.text} ${step.textOpacity}`}
                  >
                    {slide.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Below xl the arc doesn't fit — same selection as a scrolling chip row. */}
      {slides.length > 1 && (
        <div className="relative z-20 px-6 pb-8 sm:pb-12 lg:pr-[76px] xl:hidden" role="tablist" aria-label="Research services" {...focusProps}>
          {/* lg–xl: lg:pr-[76px] stops the strip short of the fixed chat launcher (right-0, 60px wide) so no chip scrolls under it. */}
          {/* Below lg the strip bleeds to the screen edge with a soft right fade, so a clipped chip reads as "scroll". */}
          <div
            ref={chipStripRef}
            className="flex gap-2 overflow-x-auto [scrollbar-width:none] max-lg:-mx-6 max-lg:px-6 max-lg:[mask-image:linear-gradient(to_right,#000_85%,transparent)] [&::-webkit-scrollbar]:hidden"
          >
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => select(i)}
                {...hoverProps}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors max-lg:min-h-11 ${
                  i === active ? 'border-white bg-white text-[#0b042a]' : 'border-white/30 text-white/80 hover:border-white/60'
                }`}
              >
                {slide.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
