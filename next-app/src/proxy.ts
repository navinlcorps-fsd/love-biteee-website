// Gives every page request its own one-time key (nonce) and sends the strict Content-Security-Policy with it.
// Same rules as the old site's _headers file, plus the nonce, so Next's own start-up scripts are allowed and nothing else inline is.
import { NextResponse, type NextRequest } from 'next/server';

const POLICY = (nonce: string, dev: boolean) =>
  `default-src 'self'; script-src 'self' 'nonce-${nonce}' https://checkout.razorpay.com https://challenges.cloudflare.com${dev ? " 'unsafe-eval'" : ''}; style-src 'self'; img-src 'self' data: https://*.supabase.co; font-src 'self'; connect-src 'self' https://*.supabase.co https://api.razorpay.com https://lumberjack.razorpay.com https://challenges.cloudflare.com; frame-src https://api.razorpay.com https://checkout.razorpay.com https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = POLICY(nonce, process.env.NODE_ENV === 'development');
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('content-security-policy', csp);
  return response;
}

export const config = {
  matcher: [{ source: '/((?!_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)', missing: [{ type: 'header', key: 'next-router-prefetch' }, { type: 'header', key: 'purpose', value: 'prefetch' }] }],
};
