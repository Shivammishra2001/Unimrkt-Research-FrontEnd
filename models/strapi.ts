/**
 * Raw Strapi v5 DTOs — the wire format exactly as the backend returns it
 * (flat attributes, no `data.attributes` nesting; `documentId` alongside
 * the numeric `id`). Per FRONTEND_SPEC.md §5.2 / API_SPECIFICATION.md §1.3.
 *
 * Views must never import from this file — only controllers/normalize.ts
 * and controllers/strapi.ts (plus mocks/*, which fabricate this exact
 * shape) are allowed to know these field names.
 */

export interface StrapiResponse<T> {
  data: T;
  meta: Record<string, unknown>;
}

export interface StrapiMediaFormat {
  url: string;
  width: number;
  height: number;
  mime: string;
  size: number;
}

export interface StrapiMedia {
  id: number;
  documentId?: string;
  url: string;
  alternativeText: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  mime: string;
  formats: {
    thumbnail?: StrapiMediaFormat;
    small?: StrapiMediaFormat;
    medium?: StrapiMediaFormat;
    large?: StrapiMediaFormat;
  } | null;
}

export type LinkVariant = 'primary' | 'secondary' | 'ghost' | 'link';
export type BlockTheme = 'light' | 'dark' | 'accent';

export interface StrapiLink {
  id: number;
  label: string;
  href: string;
  isExternal: boolean;
  variant: LinkVariant;
}

export interface StrapiNavChildItem {
  id: number;
  label: string;
  href: string;
  isExternal: boolean;
}

export type StrapiNavMenuType = 'link' | 'dropdown' | 'services_mega_menu' | 'industries_mega_menu';

export interface StrapiNavItem {
  id: number;
  label: string;
  /** Optional since a picked Page can supply the URL. */
  href: string | null;
  isExternal: boolean;
  children: StrapiNavChildItem[];
  showIndicator?: boolean;
  menuType?: StrapiNavMenuType | null;
  isVisible?: boolean | null;
  page?: { slug: string; title?: string; isActive?: boolean | null } | null;
}

/** shared.blog-band / shared.faq-band / shared.final-cta — on Global and (as overrides) on pages. */
export interface StrapiClosingBands {
  blogBand?: { eyebrow: string | null; heading: string | null; description: string | null } | null;
  faqBand?: { heading: string | null; cta: StrapiLink | null } | null;
  finalCta?: { heading: string | null; body: string | null; action: StrapiLink | null } | null;
}

export interface StrapiServicesMenu {
  eyebrow: string | null;
  autoIncludeNew: boolean | null;
  overviewLabel?: string | null;
  categories: Array<{ id: number; label: string | null; description: string | null; isVisible: boolean | null; service: { slug: string; title: string } | null }>;
  exploreLink: StrapiLink | null;
  ctaLink: StrapiLink | null;
}

export interface StrapiIndustriesMenu {
  eyebrow: string | null;
  intro: string | null;
  groups: Array<{ id: number; label: string; industries: Array<{ slug: string; title: string }> }>;
  otherGroupLabel: string | null;
  viewAllLink: StrapiLink | null;
  ctaLink: StrapiLink | null;
}

export interface StrapiSeo {
  id: number;
  metaTitle: string;
  metaDescription: string;
  shareImage: StrapiMedia | null;
  keywords: string | null;
  preventIndexing: boolean;
}

export interface StrapiTestimonial {
  id: number;
  documentId?: string;
  quote: string;
  authorName: string;
  authorRole: string | null;
  company: string | null;
  avatar: StrapiMedia | null;
  companyLogo: StrapiMedia | null;
  rating: number | null;
  featured: boolean;
}

interface StrapiBlockBase {
  id: number;
  anchorId?: string | null;
  theme?: BlockTheme | null;
}

export interface StrapiHeroBlock extends StrapiBlockBase {
  __component: 'blocks.hero';
  eyebrow: string | null;
  heading: string;
  subheading: string | null;
  media: StrapiMedia | null;
  mediaAlignment: 'right' | 'left' | 'below' | 'background';
  actions: StrapiLink[];
  sideMenu?: StrapiServiceBandItem[];
  headingSize?: 'display' | 'h2' | null;
  statValue?: string | null;
  statLabel?: string | null;
}

export interface StrapiContentBlock extends StrapiBlockBase {
  __component: 'blocks.content';
  heading: string | null;
  body: string;
  media: StrapiMedia | null;
  mediaAlignment: 'left' | 'right' | 'below' | 'none';
  contactPrompt?: string | null;
  contactEmail?: string | null;
}

export interface StrapiFeatureItem {
  id: number;
  title: string;
  description: string;
  icon: StrapiMedia | null;
  link: StrapiLink | null;
  // blocks.why-choose-us reuses this same component — feature-grid's
  // items simply never set these.
  iconIdentifier: string | null;
  statValue: string | null;
  statLabel: string | null;
  order: number | null;
}

export interface StrapiFeatureGridBlock extends StrapiBlockBase {
  __component: 'blocks.feature-grid';
  heading: string | null;
  subheading: string | null;
  columns: '2' | '3' | '4';
  items: StrapiFeatureItem[];
}

export interface StrapiTestimonialsBlock extends StrapiBlockBase {
  __component: 'blocks.testimonials';
  heading: string | null;
  subheading: string | null;
  layout: 'grid' | 'carousel' | 'single';
  testimonials?: StrapiTestimonial[];
}

export interface StrapiCtaBlock extends StrapiBlockBase {
  __component: 'blocks.cta';
  heading: string;
  body: string | null;
  actions: StrapiLink[];
  background: StrapiMedia | null;
  backgroundColor?: string | null;
}

export interface StrapiStatItem {
  id: number;
  value: string;
  label: string;
  description?: string | null;
  image?: StrapiMedia | null;
}

export interface StrapiStatsBandBlock extends StrapiBlockBase {
  __component: 'blocks.stats-band';
  heading: string | null;
  items: StrapiStatItem[];
}

export interface StrapiServiceBandItem {
  id: number;
  label: string;
  href: string;
  isActive?: boolean;
  description?: string | null;
  /** Hero side-menu only: copy shown on the left while this row is selected. */
  tag?: string | null;
  headline?: string | null;
  ctaLabel?: string | null;
  icon?: StrapiMedia | null;
}

export interface StrapiServiceBandBlock extends StrapiBlockBase {
  __component: 'blocks.service-band';
  heading: string;
  body: string | null;
  background: StrapiMedia | null;
  cta: StrapiLink | null;
  items: StrapiServiceBandItem[];
}

export interface StrapiIndustryItem {
  id: number;
  title: string;
  description?: string | null;
  image: StrapiMedia | null;
  accentColor: string | null;
}

export interface StrapiIndustryGridBlock extends StrapiBlockBase {
  __component: 'blocks.industry-grid';
  heading: string;
  subheading: string | null;
  background: StrapiMedia | null;
  cta: StrapiLink | null;
  items: StrapiIndustryItem[];
}

export interface StrapiMediaItem {
  id: number;
  media: StrapiMedia | null;
  size: 'large' | 'small';
  videoUrl: string | null;
}

export interface StrapiMediaGalleryBlock extends StrapiBlockBase {
  __component: 'blocks.media-gallery';
  heading: string;
  subheading: string | null;
  actions: StrapiLink[];
  items: StrapiMediaItem[];
}

export interface StrapiFaqItem {
  id: number;
  question: string;
  answer: string;
}

export interface StrapiFaqBlock extends StrapiBlockBase {
  __component: 'blocks.faq';
  heading: string;
  background: StrapiMedia | null;
  items: StrapiFaqItem[];
  cta: StrapiLink | null;
}

export interface StrapiBlogPostItem {
  id: number;
  title: string;
  excerpt: string | null;
  image: StrapiMedia | null;
  href: string;
}

export interface StrapiBlogTeaserBlock extends StrapiBlockBase {
  __component: 'blocks.blog-teaser';
  eyebrow: string | null;
  heading: string;
  actions: StrapiLink[];
  posts: StrapiBlogPostItem[];
}

export interface StrapiWhyChooseUsBlock extends StrapiBlockBase {
  __component: 'blocks.why-choose-us';
  eyebrow: string | null;
  heading: string;
  subheading: string | null;
  description: string | null;
  items: StrapiFeatureItem[];
}

export interface StrapiProcessStepItem {
  id: number;
  stepNumber: string | null;
  title: string;
  description: string;
  icon: StrapiMedia | null;
  iconIdentifier: string | null;
  order: number | null;
}

export interface StrapiProcessStepsBlock extends StrapiBlockBase {
  __component: 'blocks.process-steps';
  eyebrow: string | null;
  heading: string;
  subheading: string | null;
  steps: StrapiProcessStepItem[];
}

export type StrapiEcosystemIcon = 'chart' | 'globe' | 'medical' | 'briefcase' | 'users' | 'map';

/** blocks.ecosystem-card / blocks.ecosystem-tab / blocks.ecosystem-tabs — the home ecosystem showcase. */
export interface StrapiEcosystemCard {
  id: number;
  tag: string | null;
  title: string;
  description: string;
  icon: StrapiEcosystemIcon | null;
  linkLabel: string | null;
  linkUrl: string;
  openInNewTab: boolean | null;
}

export interface StrapiEcosystemTab {
  id: number;
  label: string;
  introEyebrow?: string | null;
  introHeading?: string | null;
  introBody?: string | null;
  cardsHeading?: string | null;
  cards?: StrapiEcosystemCard[];
  footerHeading?: string | null;
  footerBody?: string | null;
  ctaHeading?: string | null;
  ctaBody?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

export interface StrapiEcosystemTabsBlock extends StrapiBlockBase {
  __component: 'blocks.ecosystem-tabs';
  background: StrapiMedia | null;
  tabs?: StrapiEcosystemTab[];
}

export type StrapiBlock =
  | StrapiHeroBlock
  | StrapiContentBlock
  | StrapiFeatureGridBlock
  | StrapiTestimonialsBlock
  | StrapiCtaBlock
  | StrapiStatsBandBlock
  | StrapiServiceBandBlock
  | StrapiIndustryGridBlock
  | StrapiMediaGalleryBlock
  | StrapiFaqBlock
  | StrapiBlogTeaserBlock
  | StrapiWhyChooseUsBlock
  | StrapiProcessStepsBlock
  | StrapiEcosystemTabsBlock;

export interface StrapiPage {
  id: number;
  /** CMS "Page visibility" switch; null/absent = active. */
  isActive?: boolean | null;
  documentId?: string;
  title: string;
  slug: string;
  seo: StrapiSeo | null;
  blocks: StrapiBlock[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface StrapiPageSlug {
  id: number;
  slug: string;
  updatedAt: string;
}

export interface StrapiFooterColumn {
  id: number;
  heading: string;
  links: StrapiLink[];
}

export interface StrapiGlobal extends StrapiClosingBands {
  id: number;
  documentId?: string;
  siteName: string;
  logo: StrapiMedia;
  logoDark: StrapiMedia | null;
  primaryNav: StrapiNavItem[];
  navCta: StrapiLink | null;
  footerBadges?: StrapiMedia[] | null;
  socialHeading?: string | null;
  chatWidget?: {
    title: string | null;
    status: string | null;
    greeting: string | null;
    quickActions: Array<{
      id: number;
      label: string;
      action?: 'reply' | 'lead_form' | null;
      reply: string;
      highlights?: string | null;
      stats?: string | null;
      linkLabel?: string | null;
      linkHref?: string | null;
      showFormButton?: boolean | null;
    }> | null;
    keywordReplies?: Array<{
      id: number;
      keywords: string;
      reply: string;
      highlights?: string | null;
      linkLabel?: string | null;
      linkHref?: string | null;
      opensForm?: boolean | null;
    }> | null;
    placeholder: string | null;
    acknowledgement: string | null;
    formButtonLabel?: string | null;
    proposalButtonLabel?: string | null;
    formIntro?: string | null;
    serviceOptions?: string | null;
    formSuccess?: string | null;
  } | null;
  servicesMenu?: StrapiServicesMenu | null;
  industriesMenu?: StrapiIndustriesMenu | null;
  footerColumns: StrapiFooterColumn[];
  socialLinks: StrapiLink[];
  copyright: string | null;
  footerTagline: string | null;
  defaultSeo: StrapiSeo;
}

export type StrapiPageResponse = StrapiResponse<StrapiPage>;
export type StrapiPageSlugsResponse = StrapiResponse<StrapiPageSlug[]>;
export type StrapiGlobalResponse = StrapiResponse<StrapiGlobal>;
