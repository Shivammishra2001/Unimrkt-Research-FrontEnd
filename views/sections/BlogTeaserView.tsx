'use client';

import { useRef } from 'react';
import { Button } from '@/views/ui/Button';
import { StrapiImage } from '@/views/ui/StrapiImage';
import { geometry } from '@/views/ui/stage';
import type { BlogTeaserModel } from '@/models/domain';

const ARROW_MASK =
  'block size-[18px] bg-white [mask-image:url(/figma-home/arrow-mask.png)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]';
const ARROW_BUTTON =
  'flex size-[45px] items-center justify-center rounded-full bg-[#853449] transition-transform hover:scale-105';

/** blocks.blog-teaser — Figma 267:1502 ("Exploring Market Trends"), a
 * 1900x737 canvas: a 861px gradient panel on the left (eyebrow, Inter
 * heading, prev/next circles), cards overlapping it and bleeding off the
 * right edge as a horizontal scroller, and the CTA centered underneath.
 * From lg up it is scaled with container units (views/ui/stage.ts); below
 * lg it stacks. */
export function BlogTeaserView({ block, variant = 'home', compact = false }: { block: BlogTeaserModel; index: number; /** 'blog' = the /blogs frame (Figma 522:4808-4828): 746px band, 13px eyebrow, description line, arrows at y336. */ variant?: 'home' | 'blog' | 'post'; /** /services and /services/[slug] (Figma 1231:77069 y8385-9015, 474:5731 y6316-6946): no CTA row, so the band ends at the cards' bottom edge (630px at 1900), whatever the panel variant. */ compact?: boolean }) {
  // 'post' = /blogs/[slug] (Figma 1499:16864-16884): same panel as 'blog' but the band is 648px tall.
  const blogFrame = variant === 'blog' || variant === 'post';
  const trackRef = useRef<HTMLUListElement>(null);
  const hasCta = block.actions.length > 0;

  function scrollBy(direction: 1 | -1) {
    const track = trackRef.current;
    const card = track?.querySelector('li');
    if (!track || !card) return;
    const step = card.clientWidth + 34;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  // Heading breaks after its first word: "Exploring" / "Market Trends".
  const [firstWord, ...restWords] = block.heading.split(' ');

  return (
    <section
      id={block.anchorId}
      className="relative overflow-hidden bg-white text-slate-900 lg:[container-type:inline-size]"
    >
      {/* From lg the cards (and the CTA under them) are in normal flow, so the band is as tall as the cards really are:
          the card text keeps a 14px floor, so on laptops a card can outgrow its 492:510 box, and the old fixed band
          height + absolutely placed CTA (y686) let the button ride up over the excerpts. The bottom padding reproduces
          each variant's Figma band height when the cards sit at their designed size (cards end at y630 of 1900):
          compact 630, post 648, home 737, blog 746; with a CTA row, 56px gap above the button and 50px below it. */}
      <div
        className={`relative flex flex-col gap-8 pb-12 lg:block ${
          hasCta ? 'lg:pb-[max(24px,2.6316cqw)]' : compact ? 'lg:pb-0' : variant === 'post' ? 'lg:pb-[0.9474cqw]' : blogFrame ? 'lg:pb-[6.1053cqw]' : 'lg:pb-[5.6316cqw]'
        }`}
      >
        <div
          className="relative overflow-hidden bg-gradient-to-r from-gradient-from to-gradient-to px-6 py-10 text-white sm:px-10 lg:absolute lg:left-[var(--l)] lg:top-[var(--t)] lg:h-[var(--h)] lg:w-[var(--w)] lg:p-0"
          style={geometry({ l: 0, t: 0, w: 861, h: 462 })}
        >
          {/* Same wallpaper-over-gradient treatment as the services band (Figma 267:1505), luminosity @ 20%. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figma-home/services-gradient-wallpaper.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div
            className="relative lg:absolute lg:left-[var(--l)] lg:top-[var(--t)]"
            style={geometry({ l: 150, t: blogFrame ? 103.3 : 145 })}
          >
            {block.eyebrow && (
              <p className={`font-nav font-semibold leading-[1.1] text-white lg:text-[length:var(--fs)] ${blogFrame ? 'text-[13px] uppercase' : 'text-[18px]'}`} style={geometry({ fs: blogFrame ? 13 : 18 })}>
                {block.eyebrow}
              </p>
            )}
            {/* Inter, the only non-Montserrat heading on the page. */}
            <h2
              className={`mt-2 font-nav text-3xl font-semibold sm:text-4xl !leading-[1.2] tracking-[-0.0192em] lg:text-[length:var(--fs)] ${blogFrame ? 'lg:mt-[0.5789cqw]' : 'lg:mt-[0.65cqw]'}`}
              style={geometry({ fs: 52 })}
            >
              {firstWord}
              {restWords.length > 0 && (
                <>
                  {' '}
                  <br className="max-sm:hidden" />
                  {restWords.join(' ')}
                </>
              )}
            </h2>
            {/* compact (the services pages): the box keeps 310px when the 13px floor would otherwise push the line into the arrows. */}
            {blogFrame && block.description && (
              <p className={`mt-4 max-w-[334px] font-sans text-[14px] font-normal leading-[1.4] text-white/90 lg:mt-[0.8211cqw] lg:text-[length:var(--fs)] ${compact ? 'lg:max-w-[max(17.5789cqw,310px)]' : 'lg:max-w-[17.5789cqw]'}`} style={geometry({ fs: 14 })}>
                {block.description}
              </p>
            )}
          </div>
          <div
            className="relative mt-8 flex gap-[10px] lg:absolute lg:left-[var(--l)] lg:top-[var(--t)] lg:mt-0"
            style={geometry({ l: 150, t: blogFrame ? 336 : 322 })}
          >
            <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous post" className={ARROW_BUTTON}>
              <span className={ARROW_MASK} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label="Next post" className={ARROW_BUTTON}>
              <span className={`${ARROW_MASK} -scale-x-100`} aria-hidden="true" />
            </button>
          </div>
        </div>

        <ul
          ref={trackRef}
          // scroll-px matches px so the resting position is already a valid snap point: without it the browser snaps the
          // first card on load (a programmatic scroll before first paint), which stops Chrome recording LCP (NO_LCP).
          // lg: in flow (ml = canvas x563, pt = y120 over the panel) so the band grows with the cards; the padding strip
          // over the panel passes clicks through to it (pointer-events-none on the track, back on for the cards).
          className="relative flex snap-x snap-mandatory scroll-px-4 gap-[34px] overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] sm:scroll-px-6 sm:px-6 lg:pointer-events-none lg:ml-[var(--l)] lg:scroll-px-0 lg:gap-[1.7895cqw] lg:p-0 lg:pt-[var(--t)] [&::-webkit-scrollbar]:hidden"
          style={geometry({ l: 563, t: 120 })}
        >
          {block.posts.map((post) => (
            <li key={post.id} className="w-[80vw] max-w-[300px] shrink-0 sm:w-72 sm:max-w-none snap-start lg:pointer-events-auto lg:w-[25.8947cqw]">
              <a
                href={post.href}
                className="block h-full rounded-blog border border-card-border bg-white p-[26px] pt-[29px] shadow-blog lg:aspect-[492/510] lg:rounded-[1.2632cqw] lg:p-[1.3684cqw] lg:pt-[1.5263cqw]"
              >
                <div className="relative aspect-[440/291] overflow-hidden rounded-[24px] bg-slate-100 lg:rounded-[1.2632cqw]">
                  {post.image && (
                    <StrapiImage image={post.image} sizes="(min-width: 1024px) 24vw, 288px" fill className="object-cover" />
                  )}
                </div>
                <div className="mt-5 lg:mt-[1.2cqw] lg:px-[0.2cqw] lg:text-[length:var(--fs)]" style={geometry({ fs: 16, minFs: 14 })}>
                  {/* From lg the card is a fixed-aspect box scaled with the band, while the text keeps a 14px floor —
                      clamp it so it ends on a whole line (with an ellipsis) instead of being sliced by the card edge. */}
                  <h3 className="text-[20px] lg:text-[1.25em] font-semibold leading-[1.34] text-ink2 lg:line-clamp-3 lg:pr-[0.5cqw] xl:line-clamp-2 min-[1700px]:line-clamp-3">{post.title}</h3>
                  {post.excerpt && (
                    <p className="mt-4 text-[14px] leading-[1.43] text-black opacity-70 lg:mt-[0.9cqw] lg:line-clamp-2 lg:text-[0.875em] lg:max-xl:hidden">{post.excerpt}</p>
                  )}
                </div>
              </a>
            </li>
          ))}
        </ul>

        {hasCta && (
          // Centred under the cards, in flow: never over them (Figma's y686 = 56px below the cards' y630 bottom).
          <div className="relative flex justify-center px-4 lg:mt-[max(24px,2.9474cqw)] lg:px-0">
            {block.actions.map((action) => (
              <Button key={action.id} link={action} variant={action.variant} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
