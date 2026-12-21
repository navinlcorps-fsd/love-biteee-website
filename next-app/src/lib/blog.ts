// Server-rendered blog pages (good for search engines) built from the shared page template.
import { esc } from './util';
import { sb, type Row } from './sb';
import type { Env } from './env';

const inline = (s: string) => esc(s)
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) => '<a href="' + u + '" rel="noopener nofollow">' + t + '</a>');
// Plain-text writing: blank line = new paragraph, "## " heading, "### " sub-heading, "- " list, ![alt](https://image).
export function renderBody(src: unknown): string {
  return String(src || '').replace(/\r/g, '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => {
    if (/^## /.test(b)) return '<h2>' + inline(b.slice(3)) + '</h2>';
    if (/^### /.test(b)) return '<h3>' + inline(b.slice(4)) + '</h3>';
    const img = /^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/.exec(b);
    if (img) { let okHost = false; try { okHost = /(^|\.)supabase\.co$/i.test(new URL(img[2]).hostname); } catch { /* bad url */ } if (okHost) return '<p><img class="blogimg" src="' + esc(img[2]) + '" alt="' + esc(img[1]) + '" loading="lazy"></p>'; }
    const lines = b.split('\n'); if (lines.every(l => /^- /.test(l))) return '<ul>' + lines.map(l => '<li>' + inline(l.slice(2)) + '</li>').join('') + '</ul>';
    return '<p>' + lines.map(inline).join('<br>') + '</p>';
  }).join('\n');
}
export const fmt = (d?: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
export async function published(env: Env, query: string): Promise<Row[]> { const db = sb(env); if (!db) return []; try { return (await db.select('blog_posts', 'status=eq.published&' + query)) || []; } catch { return []; } }
