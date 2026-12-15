'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/views/ui/Button';
import { LoopingVideo } from '@/views/ui/LoopingVideo';
import { SendArrowIcon } from '@/views/ui/icons/SendArrowIcon';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CSSProperties, DragEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { cq, geometry } from '@/views/ui/stage';
import type { ServiceBandItemModel, ServiceBandModel } from '@/models/domain';
import { cssImageUrl } from '@/views/ui/cssUrl';

/** Design canvas of Figma 267:3472 (Component 176): 1900 x 657. Text tops below are
 * line-box tops: Figma's trimmed cap-height tops minus the half-leading. */
const CANVAS_H = 657;

const ABS = 'xl:absolute xl:left-[var(--l)] xl:top-[var(--t)] xl:w-[var(--w)]';

const PANEL = { l: 354, w: 510 } as const;
/** Canvas slot left of the gradient panel (the first card). */
const LEFT_SLOT = 11;
/** The rail right of the panel: starts at the panel's right edge, cards from x874 every 343px (331 wide, 12 gap). */
const RAIL = { l: PANEL.l + PANEL.w, padL: 10, padR: 9, gap: 12 } as const;
const CARD = { w: 331, h: 155 } as const;
/** Active-state card height on the 1900px canvas (resting is 155). */
const EXPANDED_H = 250;
/** Headroom above the rail's tallest (expanded) card so hover growth + glow is never clipped by the scroller. */
const RAIL_HEADROOM = '5rem';

/**
 * Horizontal scroller state: arrow-edge flags, step-by-card arrows, mouse drag-to-scroll, and a plain vertical
 * mouse wheel mapped to an eased horizontal scroll (touch, trackpad and shift+wheel scroll natively). The wheel only
 * takes over while the row can still move in that direction — at either end it lets the page scroll. Snap is
 * suspended (data-dragging) while dragging / wheeling and the track then settles on the nearest card.
 */
function useRail() {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const update = useCallback(() => {
    const t = ref.current;
    if (!t) return;
    // The rail scrolls on x only. Its cards' hidden descriptions overhang their resting box, which gives the track a
    // few px of vertical overflow; a wheel at the row's end, a focus jump or a snap settle could scroll that and lift
    // every card off the band's bottom edge (the "dark gap"). overflow-y is hidden, and any programmatic drift is undone.
    if (t.scrollTop !== 0) t.scrollTop = 0;
    const max = t.scrollWidth - t.clientWidth;
    setEdges({ start: t.scrollLeft <= 2, end: t.scrollLeft >= max - 2 });
  }, []);

  // Card snap positions are multiples of one step (the track's scroll-padding equals its padding-left).
  const settle = (t: HTMLElement, x: number) => {
    const s = step();
    const max = t.scrollWidth - t.clientWidth;
    if (s <= 0) return;
    t.scrollTo({ left: x >= max - 1 ? max : Math.min(Math.round(x / s) * s, max), behavior: 'smooth' });
  };

  useEffect(() => {
    const t = ref.current;
    if (!t) return undefined;
    let target = 0;
    let raf = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const animate = () => {
      const diff = target - t.scrollLeft;
      if (Math.abs(diff) <= 1) {
        t.scrollLeft = target;
        raf = 0;
        return;
      }
      t.scrollLeft += Math.sign(diff) * Math.max(1, Math.abs(diff) * 0.2);
      raf = requestAnimationFrame(animate);
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch / browser zoom
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // horizontal trackpad / shift+wheel: native
      const max = t.scrollWidth - t.clientWidth;
      if (max <= 1) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? t.clientWidth : 1;
      const dy = e.deltaY * unit;
      const from = raf ? target : t.scrollLeft;
      if ((dy < 0 && from <= 0) || (dy > 0 && from >= max - 1)) return; // at the end: let the page scroll
      e.preventDefault();
      t.dataset.dragging = 'true';
      target = Math.min(max, Math.max(0, from + dy));
      if (!raf) raf = requestAnimationFrame(animate);
      if (idle) clearTimeout(idle);
      idle = setTimeout(() => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        delete t.dataset.dragging;
        settle(t, target);
      }, 180);
    };
    t.addEventListener('wheel', onWheel, { passive: false });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(t);
    Array.from(t.children).forEach((c) => ro.observe(c));
    return () => {
      ro.disconnect();
      t.removeEventListener('wheel', onWheel);
      if (idle) clearTimeout(idle);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [update]);

  const step = () => {
    const t = ref.current;
    const first = t?.firstElementChild as HTMLElement | null;
    if (!t || !first) return 0;
    return first.offsetWidth + (parseFloat(getComputedStyle(t).columnGap) || 0);
  };

  const scrollByCards = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * step(), behavior: 'smooth' });

  const handlers = {
    onScroll: update,
    onDragStart: (e: DragEvent) => e.preventDefault(),
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.moved) {
        if (Math.abs(dx) < 6) return;
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.dragging = 'true';
      }
      e.currentTarget.scrollLeft = d.left - dx;
    },
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      drag.current = null;
      if (!d?.moved) return;
      const t = e.currentTarget;
      if (t.hasPointerCapture(e.pointerId)) t.releasePointerCapture(e.pointerId);
      delete t.dataset.dragging;
      settle(t, t.scrollLeft);
      // A drag must not also follow the link under the pointer.
      suppressClick.current = true;
      setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => {
      drag.current = null;
      delete e.currentTarget.dataset.dragging;
    },
    onClickCapture: (e: ReactMouseEvent) => {
      if (suppressClick.current) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick.current = false;
      }
    },
  };

  return { ref, edges, overflow: !(edges.start && edges.end), scrollByCards, handlers };
}

/** Prev / next controls — shown whenever the row can scroll (or the band has more than 4 services). */
function RailArrows({ rail, show, className = '', style }: { rail: ReturnType<typeof useRail>; show: boolean; className?: string; style?: CSSProperties }) {
  if (!show && !rail.overflow) return null;
  const btn =
    'flex size-11 items-center justify-center rounded-full border border-[#160415]/15 bg-white text-[#160415] shadow-[0_2px_10px_rgba(22,4,21,0.10)] transition-[background-color,border-color,color,opacity,transform] duration-200 hover:scale-105 hover:border-[#cc1f1f] hover:bg-[#cc1f1f] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc1f1f] focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-35 disabled:hover:scale-100 disabled:hover:border-[#160415]/15 disabled:hover:bg-white disabled:hover:text-[#160415] motion-reduce:transition-none';
  return (
    <div className={`items-center justify-end gap-3 ${className}`} style={style}>
      <button type="button" className={btn} aria-label="Previous services" disabled={rail.edges.start} onClick={() => rail.scrollByCards(-1)}>
        <ChevronLeft className="size-6" strokeWidth={2.5} aria-hidden="true" />
      </button>
      <button type="button" className={btn} aria-label="Next services" disabled={rail.edges.end} onClick={() => rail.scrollByCards(1)}>
        <ChevronRight className="size-6" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}

type CardVariant = 'slot' | 'rail' | 'touch';

/** Shared interaction for a service card: hover / focus / tap opens it (state-driven, so it also works
 * where CSS :hover does not — touch screens, DevTools device emulation); a second touch tap follows the link. */
function ServiceCard({
  item,
  variant,
  isActive,
  onActivate,
  onDeactivate,
}: {
  item: ServiceBandItemModel;
  variant: CardVariant;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const pointer = useRef<{ type: string; wasActive: boolean }>({ type: 'mouse', wasActive: false });
  const desktop = variant !== 'touch';

  // Desktop (xl): Figma 267:3472 resting geometry (331x155, flush with the band's bottom edge); the card grows
  // upward (bottom anchored) to EXPANDED_H, the description fades/slides in and the arrow swaps to the red button.
  const shell = desktop
    ? `h-[var(--h)] w-[var(--w)] shrink-0 p-0 transition-[height] duration-300 ease-in-out hover:h-[var(--hx)] data-[active=true]:h-[var(--hx)] focus-visible:h-[var(--hx)] ${
        variant === 'slot' ? 'absolute bottom-0 left-[var(--l)]' : 'relative snap-start'
      }`
    : 'relative min-h-[155px] w-[min(78vw,320px)] shrink-0 snap-start p-6 sm:w-[calc((100%_-_16px)/2)] md:min-h-[172px] lg:w-[calc((100%_-_48px)/4)]';

  return (
    <a
      href={item.href}
      data-active={isActive}
      draggable={false}
      onPointerDown={(e) => {
        pointer.current = { type: e.pointerType, wasActive: isActive };
        onActivate();
      }}
      // Hover always opens the card — never gated on pointer type, so DevTools device mode and hybrid laptops
      // behave like a plain mouse. (A touch tap's replayed mouseenter is harmless: onPointerDown already recorded it.)
      onMouseEnter={onActivate}
      onMouseMove={() => !isActive && onActivate()}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') onDeactivate();
      }}
      onFocus={onActivate}
      onClick={(e) => {
        if (pointer.current.type === 'touch' && !pointer.current.wasActive) e.preventDefault();
        onActivate();
      }}
      className={`group pointer-events-auto z-10 flex cursor-pointer select-none flex-col justify-end gap-3 rounded-t-[5px] bg-[#160415]/50 backdrop-blur-glass motion-reduce:transition-none ${shell}`}
      style={desktop ? ({ ...geometry({ l: LEFT_SLOT, w: CARD.w, h: CARD.h }), '--hx': cq(EXPANDED_H) } as CSSProperties) : undefined}
    >
      <span className="absolute inset-0 rounded-t-[5px] bg-white/[0.07] backdrop-blur-[12px]" aria-hidden="true" />
      <h3
        className={`font-nav font-semibold capitalize leading-[1.24] text-white ${desktop ? 'absolute left-[var(--l)] top-[var(--t)] text-[length:var(--fs)]' : 'relative text-[21px]'}`}
        style={desktop ? geometry({ l: 40, t: 27, fs: 21 }) : undefined}
      >
        {item.label}
      </h3>
      {item.description &&
        (desktop ? (
          <p
            className="pointer-events-none absolute left-[var(--l)] top-[var(--t)] w-[var(--w)] translate-y-2 text-[length:var(--fs)] font-medium leading-[1.6] text-white/80 opacity-0 transition-[opacity,transform] duration-300 ease-in-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 motion-reduce:transition-none"
            style={geometry({ l: 40, t: 70, w: 251, fs: 14 })}
          >
            {item.description}
          </p>
        ) : (
          <p className="relative text-sm font-medium leading-[1.6] text-white/80 transition-[opacity,transform,max-height] duration-300 ease-in-out motion-reduce:transition-none [@media(hover:hover)]:md:max-h-0 [@media(hover:hover)]:md:overflow-hidden [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:group-hover:max-h-40 [@media(hover:hover)]:md:group-data-[active=true]:max-h-40 [@media(hover:hover)]:md:group-hover:opacity-100 [@media(hover:hover)]:md:group-data-[active=true]:opacity-100 [@media(hover:hover)]:md:group-focus-visible:max-h-40 [@media(hover:hover)]:md:group-focus-visible:opacity-100 lg:max-h-0 lg:overflow-hidden lg:opacity-0 lg:group-hover:max-h-40 lg:group-data-[active=true]:max-h-40 lg:group-hover:opacity-100 lg:group-data-[active=true]:opacity-100 lg:group-focus-visible:max-h-40 lg:group-focus-visible:opacity-100">
            {item.description}
          </p>
        ))}
      <span
        className={`relative flex items-center justify-center rounded-[17px] bg-white/[0.04] transition-[background-color,box-shadow] duration-300 ease-in-out group-hover:bg-[#cc1f1f] group-hover:shadow-[0_0_24px_rgba(204,31,31,0.65)] group-focus-visible:bg-[#cc1f1f] group-focus-visible:shadow-[0_0_24px_rgba(204,31,31,0.65)] group-data-[active=true]:bg-[#cc1f1f] group-data-[active=true]:shadow-[0_0_24px_rgba(204,31,31,0.65)] ${
          desktop ? 'absolute bottom-[var(--b)] left-[var(--l)] size-[var(--w)]' : 'size-11'
        }`}
        style={desktop ? ({ ...geometry({ l: 40, w: 44 }), '--b': cq(18) } as CSSProperties) : undefined}
      >
        {/* Authored pointing up-right; a 45deg turn makes it a right arrow when active. */}
        <SendArrowIcon
          className="size-[48%] transition-transform duration-300 ease-in-out group-hover:rotate-45 group-focus-visible:rotate-45 group-data-[active=true]:rotate-45 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </span>
    </a>
  );
}

const TRACK =
  'flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none data-[dragging=true]:scroll-auto';

/** blocks.service-band — Figma 267:3472. A dark photo band with a gradient highlight panel and frosted-glass
 * service cards sitting flush along the bottom edge. Any number of Strapi items is supported:
 *  - xl+: the fixed 1900x657 composition scaled with container units (see `cq`). The gradient panel is pinned in
 *    its slot; the first card keeps the slot left of it and every other card sits in a horizontal rail right of it
 *    (exactly the Figma positions for 4 items). Beyond 4 the rail scrolls — trackpad / shift+wheel, mouse drag,
 *    arrow buttons — snapping card by card. The rail is taller than the cards (RAIL_HEADROOM) so the upward hover
 *    growth is never clipped by the scroller's implicit overflow-y.
 *  - below xl: the panel stacks above one snap carousel of all cards (4-up at lg with arrows, 2-up sm, ~1-up phones).
 * This component has no `theme` field on its Strapi schema — it is always dark. */
export function ServiceBandView({ block }: { block: ServiceBandModel; index: number }) {
  const [active, setActive] = useState<string | null>(null);
  const desktopRail = useRail();
  const touchRail = useRail();
  const [first, ...rest] = block.items;
  const many = block.items.length > 4;

  const card = (item: ServiceBandItemModel, variant: CardVariant) => (
    <ServiceCard
      key={`${variant}-${item.id}`}
      item={item}
      variant={variant}
      isActive={active === item.id}
      onActivate={() => setActive(item.id)}
      onDeactivate={() => setActive((a) => (a === item.id ? null : a))}
    />
  );

  return (
    <>
    <section id={block.anchorId} className="relative overflow-hidden bg-[#0b0c0e] text-white xl:[container-type:inline-size]">
      {block.background && (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center xl:[background-position:-5.42cqw_-6.68cqw] xl:[background-size:154.84cqw_auto]"
          style={{ backgroundImage: cssImageUrl(block.background.src) }}
          aria-hidden="true"
        />
      )}
      {block.backgroundVideo && (
        <LoopingVideo sources={[{ src: block.backgroundVideo, type: 'video/mp4' }]} className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover" />
      )}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[#010913]/60" aria-hidden="true" />
      <div className="relative z-10 px-4 py-12 sm:px-6 sm:py-16 lg:py-20 xl:h-[34.5789cqw] xl:p-0">
        {/* The gradient panel — pinned in its canvas slot at xl; never part of a scroller. */}
        <div
          className={`relative z-20 overflow-hidden bg-gradient-to-r from-gradient-from to-gradient-to p-8 xl:h-[var(--h)] xl:p-0 ${ABS}`}
          style={geometry({ l: PANEL.l, t: 0, w: PANEL.w, h: CANVAS_H })}
        >
          {/* Figma 267:3128: wallpaper blended over the panel, luminosity @ 30%. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figma-home/services-gradient-wallpaper.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
          />
          <h2
            className="relative text-3xl font-semibold capitalize !leading-[1.15] tracking-[-0.0208em] text-white sm:text-4xl xl:absolute xl:left-[var(--l)] xl:top-[var(--t)] xl:w-[var(--w)] xl:text-[length:var(--fs)]"
            style={geometry({ l: 64, t: 113, w: 368, fs: 48 })}
          >
            {block.heading}
          </h2>
          {block.body && (
            <p
              className="relative mt-4 text-base font-medium leading-[1.9] text-white/90 xl:absolute xl:left-[var(--l)] xl:top-[var(--t)] xl:mt-0 xl:w-[var(--w)] xl:text-[length:var(--fs)]"
              style={geometry({ l: 64, t: 289, w: 368, fs: 16 })}
            >
              {block.body}
            </p>
          )}
          {block.cta && (
            <div className="relative mt-6 xl:absolute xl:left-[var(--l)] xl:top-[var(--t)] xl:mt-0" style={geometry({ l: 64, t: 482 })}>
              <Button link={block.cta} variant={block.cta.variant} />
            </div>
          )}
        </div>

        {/* xl+: first card left of the panel, the rest in the scrollable rail right of it. */}
        {first && <div className="hidden xl:contents">{card(first, 'slot')}</div>}
        {rest.length > 0 && (
          <div
            ref={desktopRail.ref}
            {...desktopRail.handlers}
            role="group"
            aria-label="Services"
            className={`${TRACK} absolute bottom-0 left-[var(--l)] right-0 m-0 hidden items-end gap-[var(--g)] overflow-y-hidden pb-0 pl-[var(--pl)] pr-[var(--pr)] [scroll-padding-left:var(--pl)] xl:flex`}
            style={
              {
                '--l': cq(RAIL.l),
                '--g': cq(RAIL.gap),
                '--pl': cq(RAIL.padL),
                '--pr': cq(RAIL.padR),
                height: `calc(${cq(EXPANDED_H)} + ${RAIL_HEADROOM})`,
              } as CSSProperties
            }
          >
            {rest.map((item) => card(item, 'rail'))}
          </div>
        )}

        {/* Below xl: one snap carousel of every card, under the panel. pt-6 is the gap to the panel and headroom for
            the button glow; the track's height is auto, so a card growing on hover is never clipped. */}
        <div
          ref={touchRail.ref}
          {...touchRail.handlers}
          role="group"
          aria-label="Services"
          className={`${TRACK} -mx-4 items-end gap-4 scroll-px-4 px-4 pt-6 sm:-mx-6 sm:scroll-px-6 sm:px-6 xl:hidden`}
        >
          {block.items.map((item) => card(item, 'touch'))}
        </div>
      </div>
    </section>
    {/* Prev / next live in the white strip under the band, right edge on the rightmost card's right edge
        (canvas x1891 at xl = the rail's right padding; the band's side padding below xl). Each set renders only
        when its row can scroll, so no empty strip is added otherwise. */}
    <div className="bg-white px-4 sm:px-6 xl:px-0 xl:[container-type:inline-size]">
      <RailArrows rail={desktopRail} show={many} className="hidden pb-2 pt-3 xl:flex xl:pr-[var(--pr)]" style={{ '--pr': cq(RAIL.padR) } as CSSProperties} />
      <RailArrows rail={touchRail} show={many} className="flex pb-2 pt-4 xl:hidden" />
    </div>
    </>
  );
}
