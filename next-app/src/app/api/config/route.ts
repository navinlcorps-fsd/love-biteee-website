// Public values only. The service-role key never leaves the server.
import { json } from '@/lib/util';
import type { Env } from '@/lib/env';
import { route } from '@/lib/route';
const get = (_request: Request, env: Env) => json({ supabaseUrl: env.SUPABASE_URL || '', anonKey: env.SUPABASE_ANON_KEY || '', turnstileSiteKey: env.TURNSTILE_SITE_KEY || '', razorpayKeyId: env.RAZORPAY_KEY_ID || '' });
export const GET = route(get);
