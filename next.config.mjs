// Plain JavaScript, not next.config.ts — this project targets Next.js 14
// (next.config.ts support requires Next 15+).
//
// IP-aware image whitelist (mandate #1): the Strapi backend for this
// project is a remote LAN instance, reachable at more than one address
// depending on network path (`10.50.1.2` primary, `10.40.27.11` alternate),
// plus `localhost` for local-Strapi development. All three stay whitelisted
// unconditionally so switching NEXT_PUBLIC_STRAPI_ASSET_URL between them
// never requires touching this file. Whatever host that env var currently
// points at is folded in too, so a not-yet-listed LAN IP or a future public
// CDN domain (set NEXT_PUBLIC_STRAPI_ASSET_URL to it) still resolves
// without a code change.

const KNOWN_STRAPI_HOSTS = ['10.50.1.2', '10.40.27.11', 'localhost'];

function deriveAssetHost() {
  try {
    return new URL(process.env.NEXT_PUBLIC_STRAPI_ASSET_URL ?? 'http://localhost:1337').hostname;
  } catch {
    return 'localhost';
  }
}

const remoteHosts = Array.from(new Set([...KNOWN_STRAPI_HOSTS, deriveAssetHost()]));

/** @type {import('next').NextConfig} */
// Security headers. HSTS, X-Frame-Options, X-Content-Type-Options and Referrer-Policy are already added by the
// staging edge proxy in front of nginx, so they are not repeated here (duplicates confuse some browsers).
// The CSP ships as REPORT-ONLY first: violations show in the browser console without blocking anything.
// Once a few days of browsing show no violations, rename the key to `Content-Security-Policy` to enforce.
// Allowed third parties: Google reCAPTCHA (views/ui/RecaptchaBox.tsx) and OpenStreetMap tiles
// (views/contact/OfficeMap.tsx). Strapi media is same-origin (/uploads via the reverse proxy).
const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  // Next.js 14 injects inline bootstrap scripts; no nonce pipeline exists yet, so 'unsafe-inline' stays for now.
  "script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://www.gstatic.com",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' https://www.google.com",
  "frame-src https://www.google.com https://recaptcha.google.com",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy-Report-Only', value: CSP },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
];

const nextConfig = {
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  // Background footage is static and named by content: let browsers/CDNs reuse it for a day
  // instead of revalidating (Next's default for /public is max-age=0).
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      { source: '/videos/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      // Static artwork in /public (not content-hashed, so a day + background revalidation rather than immutable).
      ...['/images/:path*', '/icons/:path*', '/figma-home/:path*', '/figma-contact/:path*', '/figma-industries/:path*', '/figma-wwu/:path*'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      })),
    ];
  },
  images: {
    // Serve AVIF where the browser supports it, WebP otherwise (smaller than the JPEG/PNG sources).
    formats: ['image/avif', 'image/webp'],
    // Optimized variants are reused for a day instead of being revalidated every 60s.
    minimumCacheTTL: 86400,
    remotePatterns: [
      // Strapi's local upload provider serves media at /uploads/** on port 1337.
      ...remoteHosts.map((hostname) => ({
        protocol: 'http',
        hostname,
        port: '1337',
        pathname: '/uploads/**',
      })),
      // Add a production CDN/domain here when one is introduced, e.g.:
      // { protocol: 'https', hostname: 'media.unimrkt-research.com', pathname: '/uploads/**' },
    ],
    // Required for two real cases, not just mock mode: (1) every fixture
    // under mocks/fixtures/media.ts references a locally-bundled SVG
    // placeholder, and (2) Strapi accepts SVG uploads by default, so a
    // real editor's site logo is quite plausibly an .svg. Next's image
    // optimizer refuses SVG sources unless explicitly opted in (they can't
    // be re-encoded like a raster format, and an arbitrary SVG can carry
    // a script) — contentDispositionType/CSP below keep that opt-in from
    // also becoming an XSS vector for a maliciously-uploaded SVG.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
