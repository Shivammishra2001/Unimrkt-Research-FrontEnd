import { Breadcrumb } from '@/views/ui/Breadcrumb';
import { StrapiImage } from '@/views/ui/StrapiImage';
import type { ResolvedOurTeam } from './fallback';

/** /our-team hero + breadcrumb — Figma node 1126:54624 (y0-828).
 * Hero group 1126:54628: 768px, #040112 base, the photo at 70% opacity
 * (2050x1033 at 0,-205), a 40% #010913 wash, a left dark gradient
 * (1064px, 80%) and a top fade under the transparent navbar (255px,
 * 85%). The navbar itself is global and goes transparent on this route
 * (views/sections/Navbar.tsx). Breadcrumb is 3 levels (Home > About Us >
 * Our Team); "About Us" links to /our-company, the site's About page. */
export function HeroSection({ hero }: { hero: ResolvedOurTeam['hero'] }) {
  const headingLines = hero.heading.split('\n');

  return (
    <>
      {/* Height: fluid min-h ramp shared by every inner-page hero (as on
          /gallery) instead of a fixed 768px, so the hero fits short laptop
          viewports (1280x645) and still grows with long copy. */}
      <section className="relative w-full overflow-hidden bg-[#040112] text-white flex min-h-[480px] flex-col justify-end sm:min-h-[540px] lg:min-h-[580px] xl:min-h-[640px] 2xl:min-h-[720px]">
        {hero.image && (
          <div className="absolute inset-0 opacity-70">
            <StrapiImage image={hero.image} sizes="100vw" priority fill className="object-cover object-[60%_center]" />
          </div>
        )}
        <div className="absolute inset-0 bg-[#010913]/40" aria-hidden="true" />
        <div
          className="absolute inset-y-0 left-0 w-full opacity-80 lg:w-[1064px]"
          style={{ backgroundImage: 'linear-gradient(to right, #02050e 37%, rgba(2,5,14,0) 100%)' }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-[255px] opacity-[0.85]"
          style={{ backgroundImage: 'linear-gradient(to bottom, #06070d 37%, rgba(6,7,13,0) 100%)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1466px] px-4 pb-14 pt-32 sm:px-6 sm:pb-16 lg:px-8 lg:pb-[72px] lg:pt-40 min-[1500px]:px-0">
          <p className="inline-flex h-10 w-[196px] items-center gap-3 whitespace-nowrap rounded-lg border border-white/10 bg-white/10 px-[17px] py-[9px] font-sans text-[13px] font-bold uppercase leading-[15.6px] tracking-[3px] text-white backdrop-blur-[2px]">
            <span className="size-2 shrink-0 rounded-full bg-[#a82c31]" aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 className="mt-[15px] max-w-[830px] font-sans text-[36px] font-semibold capitalize leading-[43px] text-white sm:text-[48px] sm:leading-[58px] lg:text-[60px] lg:leading-[72px] lg:tracking-[-3px]">
            {headingLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-[10px] max-w-[514px] font-sans text-[16px] font-normal leading-[30.4px] text-white/80">{hero.subheading}</p>
        </div>
      </section>

      <Breadcrumb items={[{ label: 'Home', href: '/'},{ label: 'About Us', href: '/our-company'},{ label: 'Our Team'}]} />
    </>
  );
}
