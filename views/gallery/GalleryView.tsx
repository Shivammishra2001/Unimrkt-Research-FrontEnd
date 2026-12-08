'use client';

import { Breadcrumb } from '@/views/ui/Breadcrumb';
import { useEffect, useMemo, useState, useCallback } from 'react';
import Image from 'next/image';
import { Button } from '@/views/ui/Button';
import { ChevronIcon } from '@/views/ui/icons/ChevronIcon';
import { CloseIcon } from '@/views/ui/icons/CloseIcon';
import { RefreshIcon } from '@/views/ui/icons/RefreshIcon';
import type { GalleryData, GalleryImage } from '@/models/gallery';
import type { ClosingBandsSettings } from '@/models/domain';
import type { GalleryPageSettings } from '@/models/galleryPage';
import { resolveClosingBands } from '@/views/sections/closingBands';

const PAGE_SIZE = 9;


// Cheap shimmer placeholder — matches the blur-while-loading treatment
// StrapiImage gets from a real blurDataURL, without needing one baked
// into the static fixture. btoa (not Buffer) — this runs client-side too,
// and Buffer isn't a browser global.
function shimmer(w: number, h: number, fill = '#e2e2e2') {
  return `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${fill}"/></svg>`
  )}`;
}

function GalleryLightbox({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const image = images[index];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onNavigate((index - 1 + images.length) % images.length);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [index, images.length, onClose, onNavigate]);

  if (!image) return null;

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- backdrop click-to-close, content stops propagation below
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-8"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-8 sm:top-8"
      >
        <CloseIcon className="size-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((index - 1 + images.length) % images.length);
        }}
        aria-label="Previous image"
        className="absolute left-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
      >
        <ChevronIcon className="size-5 rotate-180" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((index + 1) % images.length);
        }}
        aria-label="Next image"
        className="absolute right-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
      >
        <ChevronIcon className="size-5" aria-hidden="true" />
      </button>

      {/* Intrinsic width/height + viewport caps: the whole photo is always
          visible (letterboxed by the backdrop, never cropped), whatever its
          orientation or the screen size. */}
      <div className="relative flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="92vw"
          className="h-auto max-h-[85vh] w-auto max-w-[92vw] rounded-2xl object-contain"
          placeholder="blur"
          blurDataURL={image.blurDataURL ?? shimmer(image.width, image.height, '#111')}
        />
      </div>
    </div>
  );
}

/** Figma node 827:7897 ("Gallery"). Navbar/Footer are already rendered
 * globally by app/layout.tsx — this view owns only the gallery-specific
 * content between them. Pixel values below are the Figma geometry at the
 * 1900px frame; they collapse to fluid values below `lg`. */
export function GalleryView({ data, globalBands, page = {} }: { data: GalleryData; globalBands?: ClosingBandsSettings; /** Pages → Gallery (empty = built-in copy). */ page?: GalleryPageSettings }) {
  // Closing CTA: Pages → Gallery override, then Global Header, Footer & SEO, then the built-in copy.
  const finalCta = resolveClosingBands(globalBands, page.closingBands).finalCta;
  const heroSrc = page.heroImage?.src ?? '/images/gallery/hero-layer-b.jpg';
  const heroHeading = (page.heroHeading ?? 'Moments that\nshow our journey').split('\n');
  const [activeCategory, setActiveCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredImages = useMemo(
    () => (activeCategory === 'all' ? data.images : data.images.filter((img) => img.category === activeCategory)),
    [data.images, activeCategory]
  );
  const visibleImages = filteredImages.slice(0, visibleCount);
  const hasMore = visibleCount < filteredImages.length;

  const handleCategoryChange = useCallback((categoryId: string) => {
    setActiveCategory(categoryId);
    setVisibleCount(PAGE_SIZE);
  }, []);

  // Body scroll lock while the lightbox is open — same pattern as MobileNav.
  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [lightboxIndex]);

  return (
    <>
      {/* Hero — Figma 827:7965: #040112 base, a 70%-opacity photo, a 40%
          #010913 wash, a left-to-right dark gradient and a top fade that
          sits under the navbar. The photo is a single object-cover layer
          (not the Figma 2163px fixed-offset crop, which cut the subjects
          off on 1280px laptops) with its focal point on the two people at
          the laptop (~62% across, ~45% down the source image). Height is
          a fluid min-h ramp so the hero fits short laptop viewports. */}
      <section className="relative flex min-h-[480px] w-full flex-col justify-end overflow-hidden bg-[#040112] text-white sm:min-h-[540px] lg:min-h-[580px] xl:min-h-[640px] 2xl:min-h-[720px]">
        <Image
          src={heroSrc}
          alt=""
          priority
          fill
          sizes="100vw"
          className="pointer-events-none object-cover object-[62%_center] opacity-70 sm:object-[65%_45%]"
        />
        <div className="absolute inset-0 bg-[#010913]/40" aria-hidden="true" />
        <div
          className="absolute inset-y-0 left-0 w-full opacity-70 lg:w-[62%] lg:max-w-[1064px]"
          style={{ backgroundImage: 'linear-gradient(to right, #02050e 37%, rgba(2,5,14,0) 100%)' }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-[255px] opacity-90"
          style={{ backgroundImage: 'linear-gradient(to bottom, #06070d 37%, rgba(6,7,13,0) 100%)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1466px] px-4 pb-14 pt-32 sm:px-6 sm:pb-16 lg:px-8 lg:pb-[72px] lg:pt-40 min-[1500px]:px-0">
          <p className="inline-flex h-10 w-[178px] items-center gap-3 whitespace-nowrap rounded-lg border border-white/10 bg-white/10 px-[17px] py-[9px] font-sans text-[13px] font-bold uppercase leading-[15.6px] tracking-[3px] text-white backdrop-blur-[2px]">
            <span className="size-2 shrink-0 rounded-full bg-[#a82c31]" aria-hidden="true" />
            {page.heroEyebrow ?? 'Our Gallery'}
          </p>
          <h1 className="mt-[15px] max-w-[748px] font-sans text-[36px] font-semibold capitalize leading-[43px] text-white sm:text-[48px] sm:leading-[58px] lg:text-[60px] lg:leading-[72px] lg:tracking-[-3px]">
            {heroHeading.map((line, i) => (
              <span key={i}>
                {i > 0 && <br className="max-sm:hidden" />}
                {i > 0 ? ' ' : ''}
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-[12px] max-w-[630px] font-sans text-[16px] font-normal leading-[30.4px] text-white/80">
            {page.heroSubheading ?? 'Explore our gallery to see the people, processes and projects that drive our research excellence.'}
          </p>
        </div>
      </section>

      <Breadcrumb items={[{ label: 'Home', href: '/'},{ label: 'Gallery'}]} />

      {/* Heading + filters + grid */}
      <section className="relative overflow-hidden bg-white pt-[57px]">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[1629px] bg-[length:1900px_1411px] bg-[position:center_top] bg-repeat"
          style={{ backgroundImage: "url('/images/gallery/wave-pattern.png')" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-container px-4 sm:px-6 lg:px-8 min-[1700px]:px-0">
          <h2 className="text-center font-sans text-[34px] font-semibold capitalize leading-[41px] tracking-[-1.5px] text-[#02060e] sm:text-[42px] sm:leading-[50px] lg:text-[50px] lg:leading-[60px] lg:tracking-[-3px]">
            {page.gridHeading ?? 'Our Gallery'}
          </h2>

          <div className="mt-[36px] flex flex-wrap justify-center gap-3">
            {data.categories.map((category) => {
              const isActive = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryChange(category.id)}
                  aria-pressed={isActive}
                  className={`flex h-[56px] items-center justify-center rounded-[3px] pb-[10px] pt-[9px] font-sans font-semibold uppercase leading-[normal] transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-gradient-from to-gradient-to px-[30px] text-[13.234px] text-white'
                      : 'border border-[#dedede] bg-white px-[29px] text-[13.125px] text-[#1e1e1e] hover:border-[#be2c28] hover:text-[#be2c28]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {visibleImages.length > 0 ? (
            <div className="mt-[51px] grid grid-cols-1 gap-[26px] sm:grid-cols-2 lg:grid-cols-3">
              {visibleImages.map((image, i) => {
                const globalIndex = filteredImages.indexOf(image);
                return (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setLightboxIndex(globalIndex)}
                    aria-label={`Open ${image.alt}`}
                    className="group relative aspect-[3/2] w-full overflow-hidden rounded-[20px] sm:rounded-[30px]"
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes="(min-width: 1700px) 516px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover object-[center_30%] transform-gpu transition-transform duration-[1000ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] will-change-transform group-hover:scale-110"
                      placeholder="blur"
                      blurDataURL={image.blurDataURL ?? shimmer(image.width, image.height)}
                      priority={i < 3}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="mt-12 text-center opacity-70">No photos in this category yet.</p>
          )}

          {/* Figma 827:7897 draws the button under the grid; it stays put at full strength and just stops responding once every photo is showing. */}
          {filteredImages.length > 0 && (
            <div className="mt-[51px] flex justify-center">
              <button
                type="button"
                disabled={!hasMore}
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex h-[60px] items-center justify-center gap-2 rounded-[4px] bg-gradient-to-r from-gradient-from to-gradient-to px-10 py-[23px] font-sans text-[13px] font-bold uppercase leading-[16.9px] tracking-[0.78px] text-white transition enabled:hover:brightness-110 disabled:cursor-default"
              >
                <RefreshIcon className="size-5 shrink-0" aria-hidden="true" />
                Load More
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA band — Figma 827:7946: 1740x455, r40, #101723 */}
      <section className="bg-white px-4 pb-10 pt-[100px] sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto w-full max-w-[1740px]">
          <div className="relative flex min-h-[455px] flex-col items-center overflow-hidden rounded-[40px] bg-[#101723] px-6 pb-16 pt-16 text-center lg:pb-[106px] lg:pt-[108px]">
            <Image
              src={page.finalCtaImage?.src ?? '/images/gallery/cta-people.jpg'}
              alt=""
              width={1838}
              height={1034}
              sizes="1838px"
              className="pointer-events-none absolute left-[-96px] top-[-203px] max-w-none opacity-20"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[227px] rounded-b-[40px] opacity-70"
              style={{ backgroundImage: 'linear-gradient(to bottom, rgba(8,19,32,0) 0%, #081320 63%)' }}
              aria-hidden="true"
            />
            <h2 className="relative font-sans text-[30px] font-semibold capitalize leading-[34px] text-white sm:text-[36px] sm:leading-[41px] lg:text-[50px] lg:leading-[57px] lg:tracking-[-2px]">
              {finalCta.heading}
            </h2>
            <p className="relative mt-[10px] max-w-[819px] font-sans text-[16px] font-medium leading-[33.6px] text-white">
              {finalCta.body}
            </p>
            <div className="relative mt-9 flex justify-center lg:mt-[47px]">
              <Button link={finalCta.action} variant="secondary" />
            </div>
          </div>
        </div>
      </section>

      {lightboxIndex !== null && (
        <GalleryLightbox
          images={filteredImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
