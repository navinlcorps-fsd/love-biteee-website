// Error monitoring without a third-party account: every server error and browser error is stored in
// the error_log table, and the admin gets an email (at most once an hour per kind of error).
import { sb, allow } from './sb';
import { sendMail } from './mail';
import { esc } from './util';
import type { Env } from './env';
const cut = (s: unknown, n: number): string => String(s == null ? '' : s).slice(0, n);
export async function logError(env: Env, source: string, err: unknown, extra: { url?: string; ua?: string } = {}): Promise<void> {
  try {
    const e = err as { message?: string; stack?: string } | string | null;
    const message = cut((e && typeof e === 'object' && e.message) || e, 500), stack = cut(e && typeof e === 'object' ? e.stack : '', 3000);
    console.error(source, message);
    const db = sb(env); if (!db) return;
    if (!(await allow(env, 'err:' + source, 60, 60))) return;      // cap how much one burst can store
    await db.insert('error_log', { source: cut(source, 40), message, stack: stack || null, url: cut(extra.url, 300) || null, ua: cut(extra.ua, 200) || null });
    const kind = (source + '|' + message.replace(/[0-9a-f-]{8,}/gi, '#')).slice(0, 100);
    if (env.DIETITIAN_EMAIL && (await allow(env, 'errmail:' + kind, 1, 3600)))
      await sendMail(env, { to: env.DIETITIAN_EMAIL, subject: 'Love biteee error: ' + cut(message, 60), html: '<p>An error was recorded on the site.</p><p><b>' + esc(source) + '</b>: ' + esc(message) + '</p><p>' + esc(cut(extra.url, 200)) + '</p><p>See the Errors tab in the review dashboard.</p>' });
  } catch { /* monitoring must never break the request */ }
}
