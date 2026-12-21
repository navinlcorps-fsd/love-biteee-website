import { NOT_FOUND_HTML } from '@/lib/notFoundHtml';

// Anything that is not a page, API route or file gets the old branded 404 page, with a 404 status.
const notFound = () => new Response(NOT_FOUND_HTML, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
export const GET = notFound;
export const HEAD = notFound;
