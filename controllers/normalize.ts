/**
 * The ONLY file that knows Strapi's wire format, besides mocks/* (which
 * fabricate that same wire format). v4-vs-v5 differences are meant to be
 * branched here and nowhere else. Per FRONTEND_SPEC.md §4.2.
 */
import { toBrowserMediaUrl, toImageModel } from './image';
import type {
  StrapiBlock,
  StrapiFeatureItem,
  StrapiGlobal,
  StrapiIndustryItem,
  StrapiLink,
  StrapiNavItem,
  StrapiPageResponse,
  StrapiPageSlugsResponse,
  StrapiGlobalResponse,
  StrapiSeo,
  StrapiTestimonial,
} from '@/models/strapi';
import type {
  BlockModel,
  ChatWidgetModel,
  FeatureModel,
  FooterModel,
  GlobalModel,
  IndustryItemModel,
  LinkModel,
  NavigationItemModel,
  NavigationModel,
  PageModel,
  PageSlugModel,
  SeoModel,
  TestimonialModel,
} from '@/models/domain';
import type {
  StrapiServiceDetail,
  StrapiServiceDetailResponse,
  StrapiServiceListResponse,
  StrapiServiceSlugsResponse,
  StrapiServiceStatItem,
  StrapiServiceTreeResponse,
  ServiceDetail,
  ServiceSlugModel,
  ServiceStatItemModel,
  ServiceSummary,
  ServiceTreeItemModel,
} from '@/models/service';
import type {
  StrapiIndustryDetailResponse,
  StrapiIndustryDetailCard,
  StrapiIndustryListResponse,
  StrapiIndustrySlugsResponse,
  StrapiTrustLogo,
  IndustryDetail,
  IndustryDetailCardModel,
  IndustrySlugModel,
  IndustrySummary,
  TrustLogoModel,
  StrapiHeroSection,
  StrapiOverviewSection,
  StrapiWhyResearchSection,
  StrapiExpertiseSection,
  StrapiChallengesSection,
  StrapiWhoWeServeSection,
  StrapiMethodologiesSection,
  StrapiEmpowerSection,
  StrapiEnquirySection,
  StrapiBlogsBandSection,
  StrapiFaqSection,
  StrapiCaseStudiesSection,
  StrapiAboutSection,
  StrapiCtaBannerSection,
  StrapiSeoSection,
} from '@/models/industry';
import type { StrapiGalleryItemListResponse, GalleryImage } from '@/models/gallery';
import type { StrapiOurCompanyPageResponse, OurCompanySettings } from '@/models/ourCompanyPage';
import type { StrapiContactPageResponse, StrapiOfficeLocation, ContactPageSettings, OfficeLocationModel } from '@/models/contactPage';
import type { StrapiWorkWithUsPageResponse, StrapiJobListing, WorkWithUsSettings, JobListingModel } from '@/models/workWithUsPage';
import type {
  StrapiCaseStudy,
  StrapiCaseStudyListResponse,
  StrapiCaseStudyDetailResponse,
  CaseStudySummary,
  CaseStudyDetail,
} from '@/models/caseStudy';
import type {
  StrapiCaseStudyPageResponse,
  StrapiCaseStudyTestimonialCard,
  CaseStudyPageSettings,
  CaseStudyTestimonialCardModel,
} from '@/models/caseStudyPage';
import type {
  StrapiPrivacyPolicyPageResponse,
  StrapiPrivacyPolicyTocItem,
  StrapiPrivacyPolicyListItem,
  PrivacyPolicyPageSettings,
  PrivacyPolicyTocItemModel,
  PrivacyPolicyListItemModel,
} from '@/models/privacyPolicyPage';
import type { StrapiTeamMember, StrapiTeamMemberListResponse, TeamMemberModel } from '@/models/teamMember';
import type { StrapiOurTeamPageResponse, OurTeamPageSettings } from '@/models/ourTeamPage';
import type {
  StrapiBlogDetailResponse,
  StrapiBlogListResponse,
  StrapiBlogSlugsResponse,
  StrapiBlogSummary,
  StrapiBlocksContent,
  StrapiBlocksNode,
  BlogDetail,
  BlogSlugModel,
  BlogSummary,
} from '@/models/blog';
import type { StrapiCategory, StrapiCategoryListResponse, CategoryModel } from '@/models/category';
import type { FaqItemModel, ClosingBandsSettings, ImageModel } from '@/models/domain';
import type { StrapiClosingBands } from '@/models/strapi';
import type { StrapiBlogPageResponse, BlogPageSettings } from '@/models/blogPage';
import type { StrapiGalleryPageResponse, GalleryPageSettings } from '@/models/galleryPage';
// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

export function normalizeLink(link: StrapiLink): LinkModel {
  return {
    id: `link-${link.id}`,
    label: link.label,
    href: link.href,
    isExternal: link.isExternal,
    variant: link.variant,
  };
}

export function normalizeNavItem(item: StrapiNavItem): NavigationItemModel {
  // A typed URL wins; otherwise the picked Page's own path (so a renamed slug follows automatically).
  const pageHref = item.page?.slug ? (item.page.slug === 'home' ? '/' : `/${item.page.slug}`) : undefined;
  return {
    id: `nav-${item.id}`,
    label: item.label,
    href: item.href || pageHref || '#',
    isExternal: item.isExternal,
    menuType: item.menuType ?? undefined,
    showIndicator: item.showIndicator ?? false,
    // Strapi components cap nesting at one level — every child is
    // hardcoded to an empty children array rather than recursed further.
    children: (item.children ?? []).map((child) => ({
      id: `nav-${child.id}`,
      label: child.label,
      href: child.href,
      isExternal: child.isExternal,
      children: [],
      showIndicator: false,
    })),
  };
}

export function normalizeSeo(seo: StrapiSeo | null | undefined, fallbackTitle: string): SeoModel | undefined {
  if (!seo) return undefined;
  return {
    title: seo.metaTitle || fallbackTitle,
    description: seo.metaDescription,
    shareImage: toImageModel(seo.shareImage, fallbackTitle),
    keywords: seo.keywords
      ? seo.keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : [],
    noIndex: !!seo.preventIndexing,
  };
}

export function normalizeTestimonial(t: StrapiTestimonial): TestimonialModel {
  return {
    id: `testimonial-${t.id}`,
    quote: t.quote,
    authorName: t.authorName,
    authorRole: t.authorRole ?? undefined,
    company: t.company ?? undefined,
    avatar: toImageModel(t.avatar, t.authorName),
    companyLogo: toImageModel(t.companyLogo, t.company ?? t.authorName),
    rating: t.rating ?? 5,
  };
}

export function normalizeFeatureItem(item: StrapiFeatureItem): FeatureModel {
  return {
    id: `feature-${item.id}`,
    title: item.title,
    description: item.description,
    icon: toImageModel(item.icon, item.title),
    iconIdentifier: item.iconIdentifier ?? undefined,
    link: item.link ? normalizeLink(item.link) : undefined,
    statValue: item.statValue ?? undefined,
    statLabel: item.statLabel ?? undefined,
    // Existing feature-grid rows created before `order` existed have no
    // value for it at the DB level (a schema default only applies to new
    // rows) — falls back to 0, same as every other optional-turned-field
    // in this file.
    order: item.order ?? 0,
  };
}

/** blocks.industry-item — reused by both blocks.industry-grid (dynamic
 * zone) and the industries/[slug] detail page's Methodologies/Case
 * Studies grids (neither of which is a dynamic-zone block). */
export function normalizeIndustryItem(item: StrapiIndustryItem): IndustryItemModel {
  return {
    id: `industry-${item.id}`,
    title: item.title,
    description: item.description ?? undefined,
    image: toImageModel(item.image, item.title),
    accentColor: item.accentColor ?? '#7f3856',
  };
}

/** industries.detail-card — the recurring "title + short description +
 * either a photo or a line icon" card shape used by /industries/[slug]'s
 * Why-Research/Expertise/Challenges/Who-We-Serve grids. */
export function normalizeIndustryDetailCard(item: StrapiIndustryDetailCard): IndustryDetailCardModel {
  return {
    id: `industry-card-${item.id}`,
    title: item.title,
    description: item.description ?? undefined,
    image: toImageModel(item.image, item.title),
    icon: toImageModel(item.icon, item.title),
    iconIdentifier: item.iconIdentifier ?? undefined,
  };
}

export function normalizeTrustLogo(item: StrapiTrustLogo): TrustLogoModel {
  return {
    id: `trust-logo-${item.id}`,
    name: item.name,
    image: toImageModel(item.image, item.name),
  };
}

// ---------------------------------------------------------------------------
// Blocks (dynamic zone)
// ---------------------------------------------------------------------------

export function normalizeBlock(block: StrapiBlock): BlockModel | undefined {
  const theme = block.theme ?? 'light';
  const anchorId = block.anchorId ?? undefined;
  const id = `${block.__component}-${block.id}`;

  switch (block.__component) {
    case 'blocks.hero': {
      // media/videoUrl are mutually exclusive — branch on the uploaded
      // file's real mime type, not an assumption; the same `media` field
      // accepts either an image or a video upload.
      const isVideo = block.media?.mime?.startsWith('video/') ?? false;
      return {
        kind: 'hero',
        id,
        anchorId,
        theme,
        eyebrow: block.eyebrow ?? undefined,
        heading: block.heading,
        subheading: block.subheading ?? undefined,
        media: isVideo ? undefined : toImageModel(block.media, block.heading),
        videoUrl: isVideo && block.media ? toBrowserMediaUrl(toImageModel(block.media, block.heading)?.src) : undefined,
        mediaAlignment: block.mediaAlignment,
        actions: (block.actions ?? []).map(normalizeLink),
        sideMenu: (block.sideMenu ?? []).map((item) => ({
          id: `svc-${item.id}`,
          label: item.label,
          href: item.href,
          isActive: item.isActive ?? false,
          description: item.description ?? undefined,
          tag: item.tag ?? undefined,
          headline: item.headline ?? undefined,
          ctaLabel: item.ctaLabel ?? undefined,
          icon: toImageModel(item.icon ?? null, item.label),
        })),
        headingSize: block.headingSize ?? 'display',
        statValue: block.statValue ?? undefined,
        statLabel: block.statLabel ?? undefined,
      };
    }
    case 'blocks.content':
      return {
        kind: 'content',
        id,
        anchorId,
        theme,
        heading: block.heading ?? undefined,
        body: block.body,
        media: toImageModel(block.media, block.heading ?? 'Content image'),
        mediaAlignment: block.mediaAlignment,
        contactPrompt: block.contactPrompt ?? undefined,
        contactEmail: block.contactEmail ?? undefined,
      };
    case 'blocks.feature-grid':
      return {
        kind: 'featureGrid',
        id,
        anchorId,
        theme,
        heading: block.heading ?? undefined,
        subheading: block.subheading ?? undefined,
        columns: Number(block.columns) as 2 | 3 | 4,
        items: (block.items ?? []).map(normalizeFeatureItem),
      };
    case 'blocks.testimonials':
      return {
        kind: 'testimonials',
        id,
        anchorId,
        theme,
        heading: block.heading ?? undefined,
        subheading: block.subheading ?? undefined,
        layout: block.layout,
        // testimonials is a relation, not a repeatable component — guarded
        // because a published-status query can silently omit unpublished
        // entries, coming back as [] or the key missing entirely.
        items: (block.testimonials ?? []).map(normalizeTestimonial),
      };
    case 'blocks.cta':
      return {
        kind: 'cta',
        id,
        anchorId,
        theme,
        heading: block.heading,
        body: block.body ?? undefined,
        actions: (block.actions ?? []).map(normalizeLink),
        // Image or mp4 upload; a video's src goes to `backgroundVideo`.
        ...(block.background?.mime?.startsWith('video/')
          ? { backgroundVideo: toBrowserMediaUrl(toImageModel(block.background, block.heading)?.src) }
          : { background: toImageModel(block.background, block.heading) }),
        backgroundColor: block.backgroundColor ?? undefined,
      };
    case 'blocks.stats-band':
      return {
        kind: 'statsBand',
        id,
        anchorId,
        theme,
        heading: block.heading ?? undefined,
        items: block.items.map((item) => ({
          id: `stat-${item.id}`,
          value: item.value,
          label: item.label,
          description: item.description ?? undefined,
          image: toImageModel(item.image, item.label),
        })),
      };
    case 'blocks.service-band':
      return {
        kind: 'serviceBand',
        id,
        anchorId,
        theme,
        heading: block.heading,
        body: block.body ?? undefined,
        // The background slot accepts an image or an mp4 upload; a video's
        // src goes to `backgroundVideo` so the view renders <video>.
        ...(block.background?.mime?.startsWith('video/')
          ? { backgroundVideo: toBrowserMediaUrl(toImageModel(block.background, block.heading)?.src) }
          : { background: toImageModel(block.background, block.heading) }),
        cta: block.cta ? normalizeLink(block.cta) : undefined,
        items: block.items.map((item) => ({
          id: `svc-${item.id}`,
          label: item.label,
          href: item.href,
          isActive: item.isActive ?? false,
          description: item.description ?? undefined,
        })),
      };
    case 'blocks.industry-grid':
      return {
        kind: 'industryGrid',
        id,
        anchorId,
        theme,
        heading: block.heading,
        subheading: block.subheading ?? undefined,
        // Image or mp4 upload; a video's src goes to `backgroundVideo`.
        ...(block.background?.mime?.startsWith('video/')
          ? { backgroundVideo: toBrowserMediaUrl(toImageModel(block.background, block.heading)?.src) }
          : { background: toImageModel(block.background, block.heading) }),
        cta: block.cta ? normalizeLink(block.cta) : undefined,
        items: block.items.map(normalizeIndustryItem),
      };
    case 'blocks.media-gallery':
      return {
        kind: 'mediaGallery',
        id,
        anchorId,
        theme,
        heading: block.heading,
        subheading: block.subheading ?? undefined,
        actions: (block.actions ?? []).map(normalizeLink),
        items: block.items.map((item) => ({
          id: `media-${item.id}`,
          media: toImageModel(item.media, block.heading),
          size: item.size,
          videoUrl: item.videoUrl ?? undefined,
        })),
      };
    case 'blocks.faq':
      return {
        kind: 'faq',
        id,
        anchorId,
        theme,
        heading: block.heading,
        background: toImageModel(block.background, block.heading),
        items: block.items.map((item) => ({ id: `faq-${item.id}`, question: item.question, answer: item.answer })),
        cta: block.cta ? normalizeLink(block.cta) : undefined,
      };
    case 'blocks.blog-teaser':
      return {
        kind: 'blogTeaser',
        id,
        anchorId,
        theme,
        eyebrow: block.eyebrow ?? undefined,
        heading: block.heading,
        actions: (block.actions ?? []).map(normalizeLink),
        posts: block.posts.map((post) => ({
          id: `post-${post.id}`,
          title: post.title,
          excerpt: post.excerpt ?? undefined,
          image: toImageModel(post.image, post.title),
          href: post.href,
        })),
      };
    case 'blocks.why-choose-us':
      return {
        kind: 'whyChooseUs',
        id,
        anchorId,
        theme,
        eyebrow: block.eyebrow ?? undefined,
        heading: block.heading,
        subheading: block.subheading ?? undefined,
        description: block.description ?? undefined,
        // Editors reorder cards via each item's `order` field rather than
        // drag-and-drop in the CMS's repeatable-component UI.
        items: (block.items ?? []).map(normalizeFeatureItem).sort((a, b) => a.order - b.order),
      };
    case 'blocks.process-steps':
      return {
        kind: 'processSteps',
        id,
        anchorId,
        theme,
        eyebrow: block.eyebrow ?? undefined,
        heading: block.heading,
        subheading: block.subheading ?? undefined,
        steps: (block.steps ?? [])
          .map((step) => ({
            id: `step-${step.id}`,
            stepNumber: step.stepNumber ?? undefined,
            title: step.title,
            description: step.description,
            icon: toImageModel(step.icon, step.title),
            iconIdentifier: step.iconIdentifier ?? undefined,
            order: step.order ?? 0,
          }))
          .sort((a, b) => a.order - b.order),
      };
    case 'blocks.ecosystem-tabs':
      return {
        kind: 'ecosystemTabs',
        id,
        anchorId: anchorId ?? 'global-panel',
        theme,
        // Image or mp4 upload; a video's src goes to `backgroundVideo`.
        ...(block.background?.mime?.startsWith('video/')
          ? { backgroundVideo: toBrowserMediaUrl(toImageModel(block.background, 'Unimrkt ecosystem')?.src) }
          : { background: toImageModel(block.background, 'Unimrkt ecosystem') }),
        tabs: (block.tabs ?? [])
          .map((tab) => {
            const introParagraphs = toParagraphs(tab.introBody);
            const footerParagraphs = toParagraphs(tab.footerBody);
            return {
              id: `eco-tab-${tab.id}`,
              label: tab.label,
              ...(tab.introEyebrow || tab.introHeading || introParagraphs.length
                ? { intro: { eyebrow: tab.introEyebrow || undefined, heading: tab.introHeading || undefined, paragraphs: introParagraphs } }
                : {}),
              cardsHeading: tab.cardsHeading || undefined,
              ...(tab.footerHeading || footerParagraphs.length
                ? { footer: { heading: tab.footerHeading || undefined, paragraphs: footerParagraphs } }
                : {}),
              ...(tab.ctaLabel && tab.ctaUrl
                ? { cta: { heading: tab.ctaHeading || undefined, body: tab.ctaBody || undefined, label: tab.ctaLabel, href: tab.ctaUrl } }
                : {}),
              cards: (tab.cards ?? []).map((card) => ({
                id: `eco-card-${card.id}`,
                tag: card.tag || undefined,
                title: card.title,
                description: card.description,
                icon: card.icon ?? 'chart',
                linkLabel: card.linkLabel || 'Explore',
                href: card.linkUrl,
                openInNewTab: card.openInNewTab ?? false,
              })),
            };
          })
          // A tab with no cards would render an empty panel.
          .filter((tab) => tab.cards.length > 0),
      };
    default:
      // An unknown __component from a newer Strapi deploy is dropped, not
      // crashed on — BlockDispatcher's dev diagnostic (Phase F3) only
      // fires for *known* kinds missing a registered View.
      return undefined;
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function normalizePage(res: StrapiPageResponse): PageModel {
  const { data } = res;
  return {
    title: data.title,
    slug: data.slug,
    isActive: data.isActive !== false,
    seo: normalizeSeo(data.seo, data.title),
    blocks: data.blocks.map(normalizeBlock).filter((b): b is BlockModel => !!b),
  };
}

export function normalizePageSlugs(res: StrapiPageSlugsResponse): PageSlugModel[] {
  return res.data.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }));
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

function normalizeServiceSummaryFields(data: {
  slug: string;
  title: string;
  summary: string;
  thumbnail: StrapiServiceDetail['thumbnail'];
}): ServiceSummary {
  return {
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    thumbnail: toImageModel(data.thumbnail, data.title),
  };
}

function normalizeServiceStatItem(item: StrapiServiceStatItem): ServiceStatItemModel {
  return {
    id: `service-stat-${item.id}`,
    value: item.value,
    label: item.label,
    iconIdentifier: item.iconIdentifier ?? undefined,
  };
}

export function normalizeServiceDetail(res: StrapiServiceDetailResponse): ServiceDetail {
  const { data } = res;
  return {
    closingBands: normalizeClosingBands(data),
    ...normalizeServiceSummaryFields(data),
    isActive: data.isActive !== false,
    features: (data.features ?? []).map(normalizeFeatureItem),
    seo: normalizeSeo(data.seo, data.title),
    // Category hierarchy (Google Sheet IA migration) — optional on the raw
    // type since the 3 demo services never set these.
    legacyUrl: data.legacyUrl ?? undefined,
    suggestedUrl: data.suggestedUrl ?? undefined,
    parent: data.parent ?? undefined,
    children: (data.children ?? []).map((c) => ({ slug: c.slug, title: c.title, summary: c.summary })),

    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? data.title),
    heroActions: data.heroActions.map(normalizeLink),

    trustHeading: data.trustHeading ?? undefined,
    trustLogos: data.trustLogos.map(normalizeTrustLogo),

    overviewEyebrow: data.overviewEyebrow ?? undefined,
    overviewHeading: data.overviewHeading ?? undefined,
    overviewBody: data.overviewBody ?? undefined,
    overviewImage: toImageModel(data.overviewImage, data.overviewHeading ?? data.title),
    overviewFeatures: data.overviewFeatures.map(normalizeIndustryDetailCard),

    capabilitiesEyebrow: data.capabilitiesEyebrow ?? undefined,
    capabilitiesHeading: data.capabilitiesHeading ?? undefined,
    capabilitiesBody: data.capabilitiesBody ?? undefined,

    credentialsHeading: data.credentialsHeading ?? undefined,
    credentialsBody: data.credentialsBody ?? undefined,
    credentials: data.credentials.map(normalizeServiceStatItem),

    methodologiesEyebrow: data.methodologiesEyebrow ?? undefined,
    methodologiesHeading: data.methodologiesHeading ?? undefined,
    methodologiesBody: data.methodologiesBody || undefined,
    methodologies: data.methodologies.map(normalizeIndustryDetailCard),

    industriesEyebrow: data.industriesEyebrow ?? undefined,
    industriesHeading: data.industriesHeading ?? undefined,
    industriesBody: data.industriesBody ?? undefined,
    industriesServed: data.industriesServed.map(normalizeIndustryDetailCard),

    enquiryEyebrow: data.enquiryEyebrow ?? undefined,
    enquiryHeading: data.enquiryHeading ?? undefined,
    enquiryBody: data.enquiryBody ?? undefined,
    enquiryImage: toImageModel(data.enquiryImage, data.enquiryHeading ?? data.title),

    faqItems: data.faqItems.map((item): FaqItemModel => ({
      id: `service-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),

    aboutEyebrow: data.aboutEyebrow ?? undefined,
    aboutHeading: data.aboutHeading ?? undefined,
    aboutBody: data.aboutBody ?? undefined,

    whyEyebrow: data.whyEyebrow ?? undefined,
    whyHeading: data.whyHeading ?? undefined,
    whyBody: data.whyBody ?? undefined,
    whyItems: (data.whyItems ?? []).map(normalizeIndustryDetailCard),
    measureEyebrow: data.measureEyebrow ?? undefined,
    measureHeading: data.measureHeading ?? undefined,
    measureBody: data.measureBody ?? undefined,
    measureItems: (data.measureItems ?? []).map(normalizeIndustryDetailCard),
    qualityEyebrow: data.qualityEyebrow ?? undefined,
    qualityHeading: data.qualityHeading ?? undefined,
    qualityBody: data.qualityBody ?? undefined,
    qualityImage: toImageModel(data.qualityImage ?? null, data.qualityHeading ?? data.title),
    qualityItems: (data.qualityItems ?? []).map(normalizeIndustryDetailCard),
    techEyebrow: data.techEyebrow ?? undefined,
    techHeading: data.techHeading ?? undefined,
    techBody: data.techBody ?? undefined,
    techPanels: (data.techPanels ?? []).map(normalizeIndustryDetailCard),
  };
}

export function normalizeServiceSlugs(res: StrapiServiceSlugsResponse): ServiceSlugModel[] {
  return res.data.map((s) => ({ slug: s.slug, updatedAt: s.updatedAt }));
}

/** GET /services/tree — Services nav dropdown + category listing (Google
 * Sheet IA migration). Flattens each item's one level of children; never
 * recurses further (the sheet's Services data is exactly 2 levels deep
 * under a top-level category). */
export function normalizeServiceTree(res: StrapiServiceTreeResponse): ServiceTreeItemModel[] {
  return res.data.map((item) => ({
    slug: item.slug,
    title: item.title,
    summary: item.summary,
    thumbnail: toImageModel(item.thumbnail, item.title),
    listingDescription: item.listingDescription?.trim() || undefined,
    listingIcon: toImageModel(item.listingIcon ?? null, item.title),
    children: item.children.map((c) => ({ slug: c.slug, title: c.title, summary: c.summary })),
  }));
}

// ---------------------------------------------------------------------------
// Industry (Google Sheet IA migration)
// ---------------------------------------------------------------------------

function normalizeIndustrySummaryFields(data: {
  slug: string;
  title: string;
  summary: string | null;
  icon: StrapiIndustryDetailResponse['data']['icon'];
}): IndustrySummary {
  return {
    slug: data.slug,
    title: data.title,
    summary: data.summary ?? undefined,
    icon: toImageModel(data.icon, data.title),
  };
}

export function normalizeIndustryList(res: StrapiIndustryListResponse): IndustrySummary[] {
  return res.data.map(normalizeIndustrySummaryFields);
}

export function normalizeIndustryDetail(res: StrapiIndustryDetailResponse): IndustryDetail {
  const { data } = res;
  const sections = data.sections ?? [];
  // Read each section block out of the `sections` dynamic zone back into the
  // flat Domain shape, so fallback.ts and IndustryDetailView stay unchanged.
  const hero = sections.find((s) => s.__component === 'industry-sections.hero') as StrapiHeroSection | undefined;
  const overview = sections.find((s) => s.__component === 'industry-sections.overview') as StrapiOverviewSection | undefined;
  const why = sections.find((s) => s.__component === 'industry-sections.why-research') as StrapiWhyResearchSection | undefined;
  const expertise = sections.find((s) => s.__component === 'industry-sections.expertise') as StrapiExpertiseSection | undefined;
  const challenges = sections.find((s) => s.__component === 'industry-sections.challenges') as StrapiChallengesSection | undefined;
  const whoWeServe = sections.find((s) => s.__component === 'industry-sections.who-we-serve') as StrapiWhoWeServeSection | undefined;
  const methodologies = sections.find((s) => s.__component === 'industry-sections.methodologies') as StrapiMethodologiesSection | undefined;
  const empower = sections.find((s) => s.__component === 'industry-sections.empower') as StrapiEmpowerSection | undefined;
  const enquiry = sections.find((s) => s.__component === 'industry-sections.enquiry') as StrapiEnquirySection | undefined;
  const blogs = sections.find((s) => s.__component === 'industry-sections.blogs-band') as StrapiBlogsBandSection | undefined;
  const faq = sections.find((s) => s.__component === 'industry-sections.faq') as StrapiFaqSection | undefined;
  const caseStudiesSec = sections.find((s) => s.__component === 'industry-sections.case-studies') as StrapiCaseStudiesSection | undefined;
  const about = sections.find((s) => s.__component === 'industry-sections.about') as StrapiAboutSection | undefined;
  const ctaBanner = sections.find((s) => s.__component === 'industry-sections.cta-banner') as StrapiCtaBannerSection | undefined;
  const seo = sections.find((s) => s.__component === 'shared.seo') as StrapiSeoSection | undefined;

  // null/undefined stays undefined so the view treats the section as visible;
  // only an explicit `false` hides it.
  const show = (s?: { showSection?: boolean | null }) => s?.showSection ?? undefined;

  return {
    // Industry closing bands come from the DZ band blocks (empty = inherit Global).
    closingBands: normalizeClosingBands({
      blogBand: blogs ? { eyebrow: blogs.eyebrow, heading: blogs.heading, description: blogs.description } : null,
      faqBand: faq ? { heading: faq.heading, cta: faq.cta } : null,
      finalCta: ctaBanner ? { heading: ctaBanner.heading, body: ctaBanner.body, action: ctaBanner.action } : null,
    }),
    ...normalizeIndustrySummaryFields(data),
    isActive: data.isActive !== false,
    legacyUrl: data.legacyUrl ?? undefined,
    suggestedUrl: data.suggestedUrl ?? undefined,
    seo: normalizeSeo(seo ?? null, data.title),

    showOverview: show(overview),
    showWhyResearch: show(why),
    showExpertise: show(expertise),
    showChallenges: show(challenges),
    showWhoWeServe: show(whoWeServe),
    showMethodologies: show(methodologies),
    showEmpower: show(empower),
    showEnquiry: show(enquiry),
    showBlogs: show(blogs),
    showFaq: show(faq),
    showCaseStudies: show(caseStudiesSec),
    showAbout: show(about),
    showCtaBanner: show(ctaBanner),

    heroEyebrow: hero?.eyebrow ?? undefined,
    heroHeading: hero?.heading ?? undefined,
    heroSubheading: hero?.subheading ?? undefined,
    heroImage: toImageModel(hero?.image ?? null, hero?.heading ?? data.title),
    heroActions: (hero?.actions ?? []).map(normalizeLink),

    trustHeading: overview?.partnersHeading ?? undefined,
    trustLogos: (overview?.partners ?? []).map(normalizeTrustLogo),

    whatWeDoEyebrow: overview?.eyebrow ?? undefined,
    whatWeDoHeading: overview?.heading ?? undefined,
    whatWeDoBody: overview?.body ?? undefined,
    whatWeDoCta: overview?.cta ? normalizeLink(overview.cta) : undefined,
    whatWeDoImage: toImageModel(overview?.image ?? null, overview?.heading ?? data.title),

    whyResearchEyebrow: why?.eyebrow ?? undefined,
    whyResearchHeading: why?.heading ?? undefined,
    whyResearchCards: (why?.cards ?? []).map(normalizeIndustryDetailCard),

    expertiseEyebrow: expertise?.eyebrow ?? undefined,
    expertiseHeading: expertise?.heading ?? undefined,
    expertiseItems: (expertise?.items ?? []).map(normalizeIndustryDetailCard),

    challengesEyebrow: challenges?.eyebrow ?? undefined,
    challengesHeading: challenges?.heading ?? undefined,
    challengesBody: challenges?.body ?? undefined,
    challengesCards: (challenges?.cards ?? []).map(normalizeIndustryDetailCard),

    whoWeServeEyebrow: whoWeServe?.eyebrow ?? undefined,
    whoWeServeHeading: whoWeServe?.heading ?? undefined,
    whoWeServeCards: (whoWeServe?.cards ?? []).map(normalizeIndustryDetailCard),

    methodologiesEyebrow: methodologies?.eyebrow ?? undefined,
    methodologiesHeading: methodologies?.heading ?? undefined,
    methodologiesBody: methodologies?.body ?? undefined,
    methodologies: (methodologies?.items ?? []).map(normalizeIndustryItem),

    empowerEyebrow: empower?.eyebrow ?? undefined,
    empowerHeading: empower?.heading ?? undefined,
    empowerBody: empower?.body ?? undefined,
    empowerCta: empower?.cta ? normalizeLink(empower.cta) : undefined,
    empowerImage: toImageModel(empower?.image ?? null, empower?.heading ?? data.title),

    enquiryEyebrow: enquiry?.eyebrow ?? undefined,
    enquiryHeading: enquiry?.heading ?? undefined,
    enquiryBody: enquiry?.body ?? undefined,
    enquiryImage: toImageModel(enquiry?.image ?? null, enquiry?.heading ?? data.title),

    faqItems: (faq?.items ?? []).map((item): FaqItemModel => ({
      id: `industry-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),

    caseStudiesEyebrow: caseStudiesSec?.eyebrow ?? undefined,
    caseStudiesHeading: caseStudiesSec?.heading ?? undefined,
    caseStudiesBody: caseStudiesSec?.body ?? undefined,
    caseStudiesCta: caseStudiesSec?.cta ? normalizeLink(caseStudiesSec.cta) : undefined,
    caseStudies: (caseStudiesSec?.items ?? []).map(normalizeIndustryItem),

    aboutEyebrow: about?.eyebrow ?? undefined,
    aboutHeading: about?.heading ?? undefined,
    aboutBody: about?.body ?? undefined,
  };
}

export function normalizeIndustrySlugs(res: StrapiIndustrySlugsResponse): IndustrySlugModel[] {
  return res.data.map((i) => ({ slug: i.slug, updatedAt: i.updatedAt }));
}

// ---------------------------------------------------------------------------
// Gallery Item (/gallery page migration off its static fixture)
// ---------------------------------------------------------------------------

/** `gallery-item`'s `category` enum -> the filter-tab id GalleryView's
 * existing client-side filter already keys off (fixtures/gallery.json
 * used this same id scheme, so this is the one place that scheme has to
 * be kept in sync with the enum's exact label strings). */
const GALLERY_CATEGORY_IDS: Record<string, string> = {
  'Team & Culture': 'team-culture',
  'Research Process': 'research-process',
  'Field Work': 'field-work',
  'Client Interactions': 'client-interactions',
  'Events & Conferences': 'events-conferences',
};

export function normalizeGalleryItems(res: StrapiGalleryItemListResponse): GalleryImage[] {
  return res.data
    .map((item): GalleryImage | null => {
      const image = toImageModel(item.image, item.title);
      // No image relation set yet in the CMS — nothing to render, so this
      // entry is dropped rather than shown as a broken card.
      if (!image) return null;
      return {
        id: item.documentId ?? String(item.id),
        src: image.src,
        alt: image.alt,
        category: GALLERY_CATEGORY_IDS[item.category] ?? item.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        width: image.width,
        height: image.height,
        blurDataURL: image.blurDataURL,
      };
    })
    .filter((img): img is GalleryImage => img !== null);
}

// ---------------------------------------------------------------------------
// Category (dynamic replacement for blog's old fixed category enum)
// ---------------------------------------------------------------------------

export function normalizeCategory(data: StrapiCategory): CategoryModel {
  return {
    id: data.documentId ?? String(data.id),
    name: data.name,
    slug: data.slug,
    label: data.shortLabel || data.name,
  };
}

export function normalizeCategoryList(res: StrapiCategoryListResponse): CategoryModel[] {
  return res.data.map(normalizeCategory);
}

// ---------------------------------------------------------------------------
// Blog (/blogs page, Figma node 522:4719)
// ---------------------------------------------------------------------------

function normalizeBlogSummaryFields(data: StrapiBlogSummary): BlogSummary {
  return {
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    category: data.category ? normalizeCategory(data.category) : null,
    coverImage: toImageModel(data.coverImage, data.title),
    order: data.order ?? 0,
    publishedAt: data.publishedAt ?? undefined,
    readTimeMinutes: data.body
      ? Math.max(1, Math.round(extractPlainText(data.body).split(/\s+/).filter(Boolean).length / 200))
      : undefined,
  };
}

export function normalizeBlogList(res: StrapiBlogListResponse): BlogSummary[] {
  return res.data.map(normalizeBlogSummaryFields);
}

/** Concatenates every text leaf in a Blocks tree — used only to estimate
 * read time (~200wpm), not for rendering (RichContent.tsx renders the
 * structured tree directly). */
function extractPlainText(nodes: StrapiBlocksContent): string {
  return nodes.map(nodeText).join(' ');
}
function nodeText(node: StrapiBlocksNode): string {
  if (node.type === 'text') return node.text;
  return node.children.map(nodeText).join(' ');
}

export function normalizeBlogDetail(res: StrapiBlogDetailResponse): BlogDetail {
  const { data } = res;
  const body = data.body ?? [];
  const wordCount = extractPlainText(body).split(/\s+/).filter(Boolean).length;
  return {
    ...normalizeBlogSummaryFields(data),
    author: data.author?.trim() || undefined,
    isActive: data.isActive !== false,
    body,
    faqItems: (data.faqItems ?? []).map((item): FaqItemModel => ({
      id: `blog-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),
    readTimeMinutes: Math.max(1, Math.round(wordCount / 200)),
    publishedAt: data.publishedAt ?? undefined,
    seo: normalizeSeo(data.seo, data.title),
  };
}

export function normalizeBlogSlugs(res: StrapiBlogSlugsResponse): BlogSlugModel[] {
  return res.data.map((b) => ({ slug: b.slug, updatedAt: b.updatedAt }));
}

// ---------------------------------------------------------------------------
// Global
// ---------------------------------------------------------------------------

/** shared.blog-band / faq-band / final-cta (Global defaults or page overrides) — empty strings become undefined so a
 * blank field inherits instead of rendering empty. */
export function normalizeClosingBands(data: StrapiClosingBands): ClosingBandsSettings {
  const t = (v: string | null | undefined) => (v && v.trim() ? v : undefined);
  return {
    blog: data.blogBand ? { eyebrow: t(data.blogBand.eyebrow), heading: t(data.blogBand.heading), description: t(data.blogBand.description) } : undefined,
    faq: data.faqBand ? { heading: t(data.faqBand.heading), cta: data.faqBand.cta ? normalizeLink(data.faqBand.cta) : undefined } : undefined,
    finalCta: data.finalCta
      ? { heading: t(data.finalCta.heading), body: t(data.finalCta.body), action: data.finalCta.action ? normalizeLink(data.finalCta.action) : undefined }
      : undefined,
  };
}

export function normalizeGlobal(res: StrapiGlobalResponse): GlobalModel {
  const data: StrapiGlobal = res.data;

  const navigation: NavigationModel = {
    siteName: data.siteName,
    // Non-null assertion — logo is a required field on the schema.
    logo: toImageModel(data.logo, data.siteName)!,
    logoDark: toImageModel(data.logoDark, data.siteName),
    // "Visible" off hides an item without deleting it.
    items: data.primaryNav.filter((item) => item.isVisible !== false).map(normalizeNavItem),
    cta: data.navCta ? normalizeLink(data.navCta) : undefined,
    servicesMenu: data.servicesMenu
      ? {
          eyebrow: data.servicesMenu.eyebrow || undefined,
          autoIncludeNew: data.servicesMenu.autoIncludeNew !== false,
          overviewLabel: data.servicesMenu.overviewLabel || undefined,
          categories: (data.servicesMenu.categories ?? [])
            .filter((c) => c.service?.slug)
            .map((c) => ({ slug: c.service!.slug, label: c.label || undefined, description: c.description || undefined, isVisible: c.isVisible !== false })),
          exploreLink: data.servicesMenu.exploreLink ? normalizeLink(data.servicesMenu.exploreLink) : undefined,
          ctaLink: data.servicesMenu.ctaLink ? normalizeLink(data.servicesMenu.ctaLink) : undefined,
        }
      : undefined,
    industriesMenu: data.industriesMenu
      ? {
          eyebrow: data.industriesMenu.eyebrow || undefined,
          intro: data.industriesMenu.intro || undefined,
          groups: (data.industriesMenu.groups ?? []).map((g) => ({ label: g.label, slugs: (g.industries ?? []).map((i) => i.slug) })),
          otherGroupLabel: data.industriesMenu.otherGroupLabel || undefined,
          viewAllLink: data.industriesMenu.viewAllLink ? normalizeLink(data.industriesMenu.viewAllLink) : undefined,
          ctaLink: data.industriesMenu.ctaLink ? normalizeLink(data.industriesMenu.ctaLink) : undefined,
        }
      : undefined,
  };

  const footer: FooterModel = {
    columns: data.footerColumns.map((col) => ({
      id: `footer-col-${col.id}`,
      heading: col.heading,
      links: col.links.map(normalizeLink),
    })),
    socialLinks: data.socialLinks.map(normalizeLink),
    copyright: data.copyright ?? undefined,
    logo: navigation.logo,
    tagline: data.footerTagline ?? undefined,
    badges: (data.footerBadges ?? []).map((m) => toImageModel(m, 'Certification')).filter((m): m is ImageModel => !!m),
    socialHeading: data.socialHeading || undefined,
  };

  return {
    navigation,
    footer,
    // Non-null assertion — defaultSeo is a required field on the schema.
    defaultSeo: normalizeSeo(data.defaultSeo, data.siteName)!,
    closingBands: normalizeClosingBands(data),
    chatWidget: data.chatWidget ? normalizeChatWidget(data.chatWidget) : undefined,
  };
}

/** Strapi text fields edited "one per line" → trimmed, non-empty lines. */
function lines(value: string | null | undefined): string[] {
  return (value ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
}

function chatLink(label: string | null | undefined, href: string | null | undefined) {
  return label && href ? { label, href } : undefined;
}

function normalizeChatWidget(c: NonNullable<StrapiGlobal['chatWidget']>): ChatWidgetModel {
  return {
    title: c.title || undefined,
    status: c.status || undefined,
    greeting: c.greeting || undefined,
    quickActions: (c.quickActions ?? []).map((a) => ({
      id: `chat-action-${a.id}`,
      label: a.label,
      action: a.action === 'lead_form' ? 'lead_form' : 'reply',
      reply: a.reply,
      highlights: lines(a.highlights),
      stats: lines(a.stats),
      link: chatLink(a.linkLabel, a.linkHref),
      showFormButton: a.showFormButton !== false,
    })),
    keywordReplies: (c.keywordReplies ?? []).map((k) => ({
      id: `chat-keyword-${k.id}`,
      keywords: k.keywords.split(',').map((w) => w.trim()).filter(Boolean),
      reply: k.reply,
      highlights: lines(k.highlights),
      link: chatLink(k.linkLabel, k.linkHref),
      opensForm: k.opensForm === true,
    })),
    placeholder: c.placeholder || undefined,
    acknowledgement: c.acknowledgement || undefined,
    formButtonLabel: c.formButtonLabel || undefined,
    proposalButtonLabel: c.proposalButtonLabel || undefined,
    formIntro: c.formIntro || undefined,
    serviceOptions: lines(c.serviceOptions),
    formSuccess: c.formSuccess || undefined,
  };
}

// ---------------------------------------------------------------------------
// Our Company page (/our-company, Figma node 617:7561)
// ---------------------------------------------------------------------------

export function normalizeOurCompanyPageSettings(res: StrapiOurCompanyPageResponse): OurCompanySettings {
  const data = res.data;

  return {
    closingBands: normalizeClosingBands(data),
    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? 'Our Company'),
    heroCta: data.heroCta ? normalizeLink(data.heroCta) : undefined,
    statsHeading: data.statsHeading ?? undefined,
    stats: (data.stats ?? []).map(normalizeServiceStatItem),
    aboutEyebrow: data.aboutEyebrow ?? undefined,
    aboutHeading: data.aboutHeading ?? undefined,
    aboutBody: data.aboutBody ?? undefined,
    aboutImage: toImageModel(data.aboutImage, data.aboutHeading ?? 'About Unimrkt'),
    insightsEyebrow: data.insightsEyebrow ?? undefined,
    insightsHeading: data.insightsHeading ?? undefined,
    insightsBody: data.insightsBody ?? undefined,
    insightsCards: (data.insightsCards ?? []).map(normalizeIndustryDetailCard),
    ecosystemEyebrow: data.ecosystemEyebrow ?? undefined,
    ecosystemHeading: data.ecosystemHeading ?? undefined,
    ecosystemSubtext: data.ecosystemSubtext ?? undefined,
    ecosystemCards: (data.ecosystemCards ?? []).map(normalizeIndustryDetailCard),
    valuesEyebrow: data.valuesEyebrow ?? undefined,
    valuesHeading: data.valuesHeading ?? undefined,
    valuesBody: data.valuesBody ?? undefined,
    valuesCards: (data.valuesCards ?? []).map(normalizeIndustryDetailCard),
    industriesEyebrow: data.industriesEyebrow ?? undefined,
    industriesHeading: data.industriesHeading ?? undefined,
    industriesBody: data.industriesBody ?? undefined,
    industriesCards: (data.industriesCards ?? []).map(normalizeIndustryDetailCard),
    faqItems: (data.faqItems ?? []).map((item) => ({
      id: `our-company-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),
    aboutCompanyEyebrow: data.aboutCompanyEyebrow ?? undefined,
    aboutCompanyHeading: data.aboutCompanyHeading ?? undefined,
    aboutCompanyBody: data.aboutCompanyBody ?? undefined,
    seo: normalizeSeo(data.seo, data.heroHeading ?? 'Our Company'),
  };
}

// ---------------------------------------------------------------------------
// Contact page (/contact, Figma node 637:10433)
// ---------------------------------------------------------------------------

/** CMS long text -> paragraphs. Any line break (single Enter or a blank line, LF or CRLF) starts a new paragraph, so
 * however an editor separates them in Strapi works; empty/whitespace-only input -> []. */
function toParagraphs(text: string | null | undefined): string[] {
  return (text ?? '')
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function finiteOrUndefined(value: number | string | null | undefined): number | undefined {
  if (value == null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function normalizeOfficeLocation(office: StrapiOfficeLocation): OfficeLocationModel {
  return {
    id: `office-${office.id}`,
    name: office.name,
    address: office.address,
    email: office.email,
    phone: office.phone,
    phoneLabel: office.phoneLabel ?? undefined,
    featured: office.featured ?? false,
    image: toImageModel(office.image, office.name),
    // Strapi decimals can arrive as strings; anything non-numeric is ignored (the name-matched fallback then applies).
    mapLatitude: finiteOrUndefined(office.mapLatitude),
    mapLongitude: finiteOrUndefined(office.mapLongitude),
    mapLabel: office.mapLabel || undefined,
  };
}

export function normalizeContactPageSettings(res: StrapiContactPageResponse): ContactPageSettings {
  const data = res.data;

  return {
    closingBands: normalizeClosingBands(data),
    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? 'Contact'),
    heroCta: data.heroCta ? normalizeLink(data.heroCta) : undefined,
    statsHeading: data.statsHeading ?? undefined,
    stats: (data.stats ?? []).map(normalizeServiceStatItem),
    officeEyebrow: data.officeEyebrow ?? undefined,
    officeHeading: data.officeHeading ?? undefined,
    offices: (data.offices ?? []).map(normalizeOfficeLocation),
    formEyebrow: data.formEyebrow ?? undefined,
    formHeading: data.formHeading ?? undefined,
    formSubheading: data.formSubheading ?? undefined,
    formImage: toImageModel(data.formImage, data.formHeading ?? 'Contact form'),
    faqItems: (data.faqItems ?? []).map((item) => ({
      id: `contact-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),
    whyEyebrow: data.whyEyebrow || undefined,
    whyHeading: data.whyHeading || undefined,
    whyBody: data.whyBody || undefined,
    whyCards: (data.whyCards ?? []).map(normalizeIndustryDetailCard),
    howEyebrow: data.howEyebrow || undefined,
    howHeading: data.howHeading || undefined,
    howIntro: data.howIntro || undefined,
    howSteps: (data.howSteps ?? []).map(normalizeIndustryDetailCard),
    aboutEyebrow: data.aboutEyebrow || undefined,
    aboutHeading: data.aboutHeading || undefined,
    aboutBody: data.aboutBody || undefined,
    workWithUsHeading: data.workWithUsHeading ?? undefined,
    workWithUsBody: data.workWithUsBody ?? undefined,
    workWithUsCta: data.workWithUsCta ? normalizeLink(data.workWithUsCta) : undefined,
    workWithUsImage: toImageModel(data.workWithUsImage, data.workWithUsHeading ?? 'Work With unimrkt'),
    seo: normalizeSeo(data.seo, data.heroHeading ?? 'Contact'),
  };
}

// ---------------------------------------------------------------------------
// Work With Us page (/work-with-us, Figma node 924:23216)
// ---------------------------------------------------------------------------

function normalizeJobListing(job: StrapiJobListing): JobListingModel {
  return {
    id: `job-${job.id}`,
    title: job.title,
    location: job.location,
    jobType: job.jobType,
    department: job.department,
    postedDate: job.postedDate,
    descriptionItems: job.descriptionItems ?? undefined,
    skillsItems: job.skillsItems ?? undefined,
    qualificationsItems: job.qualificationsItems ?? undefined,
  };
}

export function normalizeWorkWithUsPageSettings(res: StrapiWorkWithUsPageResponse): WorkWithUsSettings {
  const data = res.data;

  return {
    closingBands: normalizeClosingBands(data),
    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? 'Work With Us'),
    heroCta: data.heroCta ? normalizeLink(data.heroCta) : undefined,
    valuesEyebrow: data.valuesEyebrow ?? undefined,
    valuesHeading: data.valuesHeading ?? undefined,
    valuesBody: data.valuesBody ?? undefined,
    valuesCards: (data.valuesCards ?? []).map(normalizeIndustryDetailCard),
    benefitsEyebrow: data.benefitsEyebrow ?? undefined,
    benefitsHeading: data.benefitsHeading ?? undefined,
    benefitsBody: data.benefitsBody ?? undefined,
    benefitsLabel: data.benefitsLabel ?? undefined,
    benefitsImage: toImageModel(data.benefitsImage, data.benefitsHeading ?? 'More Than Just a Job'),
    benefits: (data.benefits ?? []).map(normalizeIndustryDetailCard),
    jobsEyebrow: data.jobsEyebrow ?? undefined,
    jobsHeading: data.jobsHeading ?? undefined,
    jobsBody: data.jobsBody ?? undefined,
    jobs: (data.jobs ?? []).map(normalizeJobListing),
    journeyEyebrow: data.journeyEyebrow ?? undefined,
    journeyHeading: data.journeyHeading ?? undefined,
    journeyBody: data.journeyBody ?? undefined,
    journeySteps: (data.journeySteps ?? []).map(normalizeIndustryDetailCard),
    joinUsHeading: data.joinUsHeading ?? undefined,
    joinUsBody: data.joinUsBody ?? undefined,
    disclaimerHeading: data.disclaimerHeading ?? undefined,
    disclaimerBody: data.disclaimerBody ?? undefined,
    faqItems: (data.faqItems ?? []).map((item) => ({
      id: `wwu-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),
    aboutCareersEyebrow: data.aboutCareersEyebrow ?? undefined,
    aboutCareersHeading: data.aboutCareersHeading ?? undefined,
    aboutCareersBody: data.aboutCareersBody ?? undefined,
    seo: normalizeSeo(data.seo, data.heroHeading ?? 'Work With Us'),
  };
}

// ---------------------------------------------------------------------------
// Case Study (/case-study, Figma node 1023:45614)
// ---------------------------------------------------------------------------

export function normalizeCaseStudy(cs: StrapiCaseStudy): CaseStudySummary {
  return {
    id: `case-study-${cs.id}`,
    slug: cs.slug,
    title: cs.title,
    excerpt: cs.excerpt,
    category: cs.category,
    coverImage: toImageModel(cs.coverImage, cs.title),
  };
}

export function normalizeCaseStudyList(response: StrapiCaseStudyListResponse): CaseStudySummary[] {
  return (response.data ?? []).map(normalizeCaseStudy);
}

// ---------------------------------------------------------------------------
// Case Study detail (/case-study/[slug], Figma node 1107:49842)
// ---------------------------------------------------------------------------

export function normalizeCaseStudyDetail(cs: StrapiCaseStudy): CaseStudyDetail {
  return {
    id: `case-study-${cs.id}`,
    title: cs.title,
    slug: cs.slug,
    isActive: cs.isActive !== false,
    excerpt: cs.excerpt,
    category: cs.category,
    coverImage: toImageModel(cs.coverImage, cs.title),
    heroSubheading: cs.heroSubheading ?? undefined,
    heroImage: toImageModel(cs.heroImage, cs.title),
    trustLogos: (cs.trustLogos ?? []).map(normalizeTrustLogo),
    challengeHeading: cs.challengeHeading ?? undefined,
    challengeBody: cs.challengeBody ?? undefined,
    challengeBullets: cs.challengeBullets ?? undefined,
    challengeClosing: cs.challengeClosing ?? undefined,
    challengePhoto: toImageModel(cs.challengePhoto, cs.title),
    researchQuestionHeading: cs.researchQuestionHeading ?? undefined,
    researchQuestionBody: cs.researchQuestionBody ?? undefined,
    researchQuestionItems: (cs.researchQuestionItems ?? []).map(normalizeIndustryDetailCard),
    approachHeading: cs.approachHeading ?? undefined,
    approachBody: cs.approachBody ?? undefined,
    approachSteps: (cs.approachSteps ?? []).map(normalizeIndustryDetailCard),
    uncoveredHeading: cs.uncoveredHeading ?? undefined,
    uncoveredBody: cs.uncoveredBody ?? undefined,
    uncoveredPanels: (cs.uncoveredPanels ?? []).map(normalizeIndustryDetailCard),
    impactHeading: cs.impactHeading ?? undefined,
    impactBody: cs.impactBody ?? undefined,
    impactImage: toImageModel(cs.impactImage, cs.title),
    impactItems: (cs.impactItems ?? []).map(normalizeIndustryDetailCard),
    faqItems: (cs.faqItems ?? []).map((item) => ({
      id: `case-study-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),
  };
}

export function normalizeCaseStudyDetailResponse(response: StrapiCaseStudyDetailResponse): CaseStudyDetail | null {
  return response.data ? normalizeCaseStudyDetail(response.data) : null;
}

// ---------------------------------------------------------------------------
// Case Study Page settings (singleType) — template-level copy shared by
// every case study on both /case-study and /case-study/[slug], including
// the detail page's "Trusted by Global Businesses" heading.
// ---------------------------------------------------------------------------

function normalizeCaseStudyTestimonialCard(item: StrapiCaseStudyTestimonialCard): CaseStudyTestimonialCardModel {
  return {
    id: `case-study-testimonial-${item.id}`,
    heading: item.heading,
    quote: item.quote,
    roleLine: item.roleLine,
    orgLine: item.orgLine,
  };
}

export function normalizeCaseStudyPageSettings(res: StrapiCaseStudyPageResponse): CaseStudyPageSettings {
  const data = res.data;

  return {
    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? 'Case Studies'),
    heroCta: data.heroCta ? normalizeLink(data.heroCta) : undefined,
    explorerEyebrow: data.explorerEyebrow ?? undefined,
    explorerHeading: data.explorerHeading ?? undefined,
    explorerBody: data.explorerBody ?? undefined,
    allLabel: data.allLabel ?? undefined,
    industriesLabel: data.industriesLabel ?? undefined,
    researchTypeLabel: data.researchTypeLabel ?? undefined,
    approachEyebrow: data.approachEyebrow ?? undefined,
    approachHeading: data.approachHeading ?? undefined,
    approachSteps: (data.approachSteps ?? []).map(normalizeIndustryDetailCard),
    testimonialsEyebrow: data.testimonialsEyebrow ?? undefined,
    testimonialsHeading: data.testimonialsHeading ?? undefined,
    testimonials: (data.testimonials ?? []).map(normalizeCaseStudyTestimonialCard),
    listingFaqHeading: data.listingFaqHeading ?? undefined,
    listingFaqItems: (data.listingFaqItems ?? []).map((item): FaqItemModel => ({
      id: `case-study-page-listing-faq-${item.id}`,
      question: item.question,
      answer: item.answer,
    })),
    aboutEyebrow: data.aboutEyebrow ?? undefined,
    aboutHeading: data.aboutHeading ?? undefined,
    aboutBody: data.aboutBody ?? undefined,
    detailTrustHeading: data.detailTrustHeading ?? undefined,
    detailChallengeEyebrow: data.detailChallengeEyebrow ?? undefined,
    detailChallengeNeedsLabel: data.detailChallengeNeedsLabel ?? undefined,
    detailResearchQuestionEyebrow: data.detailResearchQuestionEyebrow ?? undefined,
    detailApproachEyebrow: data.detailApproachEyebrow ?? undefined,
    detailUncoveredEyebrow: data.detailUncoveredEyebrow ?? undefined,
    detailImpactEyebrow: data.detailImpactEyebrow ?? undefined,
    detailFaqHeading: data.detailFaqHeading ?? undefined,
    detailRelatedEyebrow: data.detailRelatedEyebrow ?? undefined,
    detailRelatedHeading: data.detailRelatedHeading ?? undefined,
    detailRelatedBody: data.detailRelatedBody ?? undefined,
    bottomCtaHeading: data.bottomCtaHeading ?? undefined,
    bottomCtaBody: data.bottomCtaBody ?? undefined,
    bottomCtaAction: data.bottomCtaAction ? normalizeLink(data.bottomCtaAction) : undefined,
  };
}

// ---------------------------------------------------------------------------
// Team Member (/our-team, Figma node 1126:54624)
// ---------------------------------------------------------------------------

export function normalizeTeamMember(item: StrapiTeamMember): TeamMemberModel {
  return {
    id: `team-member-${item.id}`,
    name: item.name,
    role: item.role,
    photo: toImageModel(item.photo, item.name),
    order: item.order,
    bio: item.bio ?? undefined,
    linkedinUrl: item.linkedinUrl ?? undefined,
  };
}

export function normalizeTeamMemberList(res: StrapiTeamMemberListResponse): TeamMemberModel[] {
  return (res.data ?? []).map(normalizeTeamMember);
}

export function normalizeOurTeamPageSettings(res: StrapiOurTeamPageResponse): OurTeamPageSettings {
  const data = res.data;

  return {
    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? 'Our Team'),
    membersHeading: data.membersHeading ?? undefined,
    bottomCtaHeading: data.bottomCtaHeading ?? undefined,
    bottomCtaBody: data.bottomCtaBody ?? undefined,
    bottomCtaAction: data.bottomCtaAction ? normalizeLink(data.bottomCtaAction) : undefined,
    seo: normalizeSeo(data.seo, data.heroHeading ?? 'Our Team'),
  };
}

// ---------------------------------------------------------------------------
// Privacy Policy page (/privacy-policy, Figma node 1114:50556)
// ---------------------------------------------------------------------------

function normalizePrivacyPolicyTocItem(item: StrapiPrivacyPolicyTocItem): PrivacyPolicyTocItemModel {
  return { id: `pp-toc-${item.id}`, label: item.label, anchor: item.anchor };
}

function normalizePrivacyPolicyListItem(item: StrapiPrivacyPolicyListItem): PrivacyPolicyListItemModel {
  return { id: `pp-list-${item.id}`, text: item.text };
}

export function normalizePrivacyPolicyPageSettings(res: StrapiPrivacyPolicyPageResponse): PrivacyPolicyPageSettings {
  const data = res.data;

  return {
    heroEyebrow: data.heroEyebrow ?? undefined,
    heroHeading: data.heroHeading ?? undefined,
    heroSubheading: data.heroSubheading ?? undefined,
    heroImage: toImageModel(data.heroImage, data.heroHeading ?? 'Privacy Policy'),
    introBody: data.introBody ?? undefined,
    tocHeading: data.tocHeading ?? undefined,
    tocItems: (data.tocItems ?? []).map(normalizePrivacyPolicyTocItem),
    qualifiesHeading: data.qualifiesHeading ?? undefined,
    qualifiesBody: data.qualifiesBody ?? undefined,
    lawfulHeading: data.lawfulHeading ?? undefined,
    lawfulIntro: data.lawfulIntro ?? undefined,
    lawfulPurposesList: (data.lawfulPurposesList ?? []).map(normalizePrivacyPolicyListItem),
    lawfulBasisIntro: data.lawfulBasisIntro ?? undefined,
    lawfulBasisList: (data.lawfulBasisList ?? []).map(normalizePrivacyPolicyListItem),
    lawfulClosing: data.lawfulClosing ?? undefined,
    registrationHeading: data.registrationHeading ?? undefined,
    registrationBody: data.registrationBody ?? undefined,
    panelHeading: data.panelHeading ?? undefined,
    panelIntro: data.panelIntro ?? undefined,
    panelDataSourcesList: (data.panelDataSourcesList ?? []).map(normalizePrivacyPolicyListItem),
    panelClosing: data.panelClosing ?? undefined,
    legalHeading: data.legalHeading ?? undefined,
    legalBody: data.legalBody ?? undefined,
    sections: (data.sections ?? []).map((s) => ({ id: `pp-section-${s.id}`, heading: s.heading, anchor: s.anchor.trim(), body: s.body })),
    seo: normalizeSeo(data.seo, data.heroHeading ?? 'Privacy Policy'),
  };
}

// ---------------------------------------------------------------------------
// Pages → Blogs / Gallery (page-content.blog / page-content.gallery)
// ---------------------------------------------------------------------------

const textOrUndefined = (v: string | null | undefined) => (v && v.trim() ? v : undefined);

export function normalizeBlogPageSettings(res: StrapiBlogPageResponse): BlogPageSettings {
  const d = res.data;
  return {
    heroEyebrow: textOrUndefined(d.heroEyebrow),
    heroHeading: textOrUndefined(d.heroHeading),
    heroSubheading: textOrUndefined(d.heroSubheading),
    heroCta: d.heroCta ? normalizeLink(d.heroCta) : undefined,
    heroImage: toImageModel(d.heroImage, d.heroHeading ?? 'Blog'),
    gridHeading: textOrUndefined(d.gridHeading),
    gridIntro: textOrUndefined(d.gridIntro),
    faqItems: (d.faqItems ?? []).map((item): FaqItemModel => ({ id: `blogs-faq-${item.id}`, question: item.question, answer: item.answer })),
    aboutEyebrow: textOrUndefined(d.aboutEyebrow),
    aboutHeading: textOrUndefined(d.aboutHeading),
    aboutBody: textOrUndefined(d.aboutBody),
    postRelatedEyebrow: textOrUndefined(d.postRelatedEyebrow),
    postQuickEnquiryHeading: textOrUndefined(d.postQuickEnquiryHeading),
    postQuickEnquirySubheading: textOrUndefined(d.postQuickEnquirySubheading),
    postRecentPostsHeading: textOrUndefined(d.postRecentPostsHeading),
    postShareLabel: textOrUndefined(d.postShareLabel),
    closingBands: normalizeClosingBands(d),
    seo: normalizeSeo(d.seo, d.heroHeading ?? 'Blog'),
  };
}

export function normalizeGalleryPageSettings(res: StrapiGalleryPageResponse): GalleryPageSettings {
  const d = res.data;
  return {
    heroEyebrow: textOrUndefined(d.heroEyebrow),
    heroHeading: textOrUndefined(d.heroHeading),
    heroSubheading: textOrUndefined(d.heroSubheading),
    heroImage: toImageModel(d.heroImage, d.heroHeading ?? 'Gallery'),
    gridHeading: textOrUndefined(d.gridHeading),
    finalCtaImage: toImageModel(d.finalCtaImage, 'Gallery'),
    closingBands: normalizeClosingBands(d),
    seo: normalizeSeo(d.seo, d.heroHeading ?? 'Gallery'),
  };
}
