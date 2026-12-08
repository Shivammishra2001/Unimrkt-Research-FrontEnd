import { Breadcrumb } from '@/views/ui/Breadcrumb';
import { Button } from '@/views/ui/Button';
import Image from 'next/image';
import type { ResolvedContact } from './fallback';

/** /contact hero + breadcrumb — Figma node 637:10433 (y0-828). 768px #040112 hero with the photo (the phone/mail/@
 * circles are baked into it), a 40% #010913 wash, the 1064px left shade and the 255px top fade; the header floats over it.
 * Content at x=217: badge y261, 60/72px title (cap-top 331, 828px wide), 818px intro (482), 286x60 button (552). */
export function HeroSection({ hero }: { hero: ResolvedContact['hero'] }) {
  return (
    <>
      {/* Height: fluid min-h ramp shared by every inner-page hero (as on
          /gallery) instead of a fixed 768px, so the hero fits short laptop
          viewports (1280x645) and still grows with long copy. */}
      <section className="relative w-full bg-[#040112] text-white flex min-h-[480px] flex-col justify-end sm:min-h-[540px] lg:min-h-[580px] xl:min-h-[640px] 2xl:min-h-[720px]">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Figma 640:11255: the raw 1984x1181 photo at (0, -117) in the 1900x768 frame, 70%. Strapi's Hero Image when set
              (seed:approved-media swaps the old pre-darkened export for this raw photo), else the local copy. */}
          <div className="absolute inset-0 opacity-70">
            <Image src={hero.image?.src ?? '/images/contact/contact-hero-photo.jpg'} alt="" fill priority sizes="100vw" className="object-cover object-right" />
          </div>
          <div className="absolute inset-0 bg-[#010913]/40" />
          <div
            className="absolute inset-y-0 left-0 w-[1064px] max-w-full opacity-70"
            style={{ backgroundImage: 'linear-gradient(to left, rgba(0,0,0,0) 0%, #02050e 63%)' }}
          />
          <div
            className="absolute inset-x-0 top-0 h-[255px] opacity-90"
            style={{ backgroundImage: 'linear-gradient(to bottom, #06070d 37%, rgba(6,7,13,0) 100%)' }}
          />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[1466px] px-4 pb-14 pt-32 sm:px-6 sm:pb-16 lg:px-8 lg:pb-[72px] lg:pt-40 min-[1500px]:px-0">
          <p className="inline-flex h-10 items-center gap-3 whitespace-nowrap rounded-lg border border-white/10 bg-white/10 px-[17px] py-[9px] font-sans text-[13px] font-bold uppercase leading-[15.6px] tracking-[3px] text-white backdrop-blur-[2px]">
            <span className="size-2 shrink-0 rounded-full bg-[#a82c31]" aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="mt-[14.5px] max-w-[828px] font-sans text-[36px] font-semibold capitalize leading-[43px] text-white sm:text-[48px] sm:leading-[58px] lg:text-[60px] lg:leading-[72px] lg:tracking-[-3px]">
            {hero.heading}
          </h1>
          <p className="mt-[12.8px] max-w-[818px] font-sans text-[16px] font-normal leading-[30.4px] text-white/80">{hero.subheading}</p>
          <div className="mt-8 lg:mt-[49.3px]">
            <Button link={hero.cta} />
          </div>
        </div>
      </section>

      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
    </>
  );
}
