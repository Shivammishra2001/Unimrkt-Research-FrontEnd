import { Breadcrumb } from '@/views/ui/Breadcrumb';
import { Button } from '@/views/ui/Button';
import { StrapiImage } from '@/views/ui/StrapiImage';
import type { ResolvedOurCompany } from './fallback';

/**
 * /our-company hero + breadcrumb — Figma node 617:7561 (y0-828). Same
 * dark full-bleed shell as ServiceDetailHero.tsx, with a 3-level
 * breadcrumb (Home > About Us > Our Company) instead of that node's
 * 2-4 level one — "About Us" links to the real `/about` page (the site
 * nav's own "About unimrkt" target), matching this node's own
 * breadcrumb text exactly.
 */
export function HeroSection({ hero }: { hero: ResolvedOurCompany['hero'] }) {
  return (
    <>
      <section className="relative flex min-h-[480px] w-full flex-col justify-end overflow-hidden text-white sm:min-h-[540px] lg:min-h-[580px] xl:min-h-[640px] 2xl:min-h-[720px]">
        {hero.image ? (
          <StrapiImage image={hero.image} sizes="100vw" priority fill className="object-cover object-[center_30%]" />
        ) : (
          <div className="absolute inset-0 bg-[#040112]" aria-hidden="true" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#040112] via-[#040112]/75 to-[#040112]/40" />
        <div className="absolute inset-0 bg-[#040112]/35" />
        <div className="relative z-10 mx-auto w-full max-w-container px-4 pb-14 pt-32 sm:px-6 sm:pb-16 lg:px-8 lg:pb-[72px] lg:pt-40">
          <p className="inline-flex items-center gap-3 rounded-lg border border-white/10 bg-white/10 px-[17px] py-[9px] backdrop-blur-[2px] font-sans text-[13px] font-bold uppercase tracking-[3px] text-white">
            <span className="size-2 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="mt-3 max-w-[930px] text-4xl font-semibold capitalize leading-[1.2] text-white sm:text-5xl lg:text-[60px] lg:tracking-[-3px]">
            {hero.heading}
          </h1>
          <p className="mt-6 max-w-[884px] text-base leading-[1.9] text-white/85 sm:text-lg">{hero.subheading}</p>
          <div className="mt-8">
            <Button link={hero.cta} />
          </div>
        </div>
      </section>

      <Breadcrumb items={[{ label: 'Home', href: '/'},{ label: 'About Us', href: '/about'},{ label: 'Our Company'}]} />
    </>
  );
}
