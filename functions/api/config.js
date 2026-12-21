// Public values only. The service-role key never leaves the server.
import { json } from '../_lib/util.js';
export const onRequestGet = ({ env }) => json({ supabaseUrl: env.SUPABASE_URL || '', anonKey: env.SUPABASE_ANON_KEY || '', turnstileSiteKey: env.TURNSTILE_SITE_KEY || '', razorpayKeyId: env.RAZORPAY_KEY_ID || '' });
