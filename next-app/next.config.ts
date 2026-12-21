import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

// Same security headers the old site sent from public/_headers, on every response. The Content-Security-Policy is set per request in src/proxy.ts (it carries a one-time nonce).
export const CSP_BASE = "default-src 'self'; script-src 'self' https://checkout.razorpay.com https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data: https://*.supabase.co; font-src 'self'; connect-src 'self' https://*.supabase.co https://api.razorpay.com https://lumberjack.razorpay.com https://challenges.cloudflare.com; frame-src https://api.razorpay.com https://checkout.razorpay.com https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false, // hides the dev-only Next.js badge
  allowedDevOrigins: ['127.0.0.1'], // dev server only: lets the page hydrate when opened on 127.0.0.1
  trailingSlash: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          // Cross-origin hardening. 'allow-popups' keeps Razorpay's bank/UPI auth popups working.
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          // COEP (require-corp) and CORP (same-origin) are deliberately NOT set: COEP would block Razorpay checkout,
          // Turnstile and Supabase images (no CORP headers from them), and CORP same-origin would break social link previews.
        ],
      },
      { source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/review', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
  async redirects() {
    return [
      // The old host served every page with and without ".html"; ".html" redirected to the clean address.
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/index', destination: '/', permanent: true },
      { source: '/:path((?!api/).*).html', destination: '/:path', permanent: true },
      { source: '/faq', destination: '/plans', permanent: true },
      { source: '/resources', destination: '/programs', permanent: true },
    ];
  },
};
export default nextConfig;
initOpenNextCloudflareForDev();
