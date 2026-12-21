import { getCloudflareContext } from '@opennextjs/cloudflare';

// Names only. Values come from Cloudflare secrets in production and from .dev.vars locally.
export interface Env {
  SUPABASE_URL?: string; SUPABASE_ANON_KEY?: string; SUPABASE_SERVICE_ROLE_KEY?: string;
  GROQ_API_KEY?: string; GROQ_MODEL?: string; NVIDIA_API_KEY?: string; NVIDIA_MODEL?: string; OPENAI_API_KEY?: string; OPENAI_MODEL?: string; AI_PROVIDER?: string; AI_TIMEOUT_MS?: string;
  RESEND_API_KEY?: string; MAIL_FROM?: string; DIETITIAN_EMAIL?: string; DOCTOR_EMAIL?: string;
  RAZORPAY_KEY_ID?: string; RAZORPAY_KEY_SECRET?: string; RAZORPAY_WEBHOOK_SECRET?: string;
  TURNSTILE_SITE_KEY?: string; TURNSTILE_SECRET?: string;
  SITE_URL?: string; REQUIRE_2FA?: string;
}
export const getEnv = (): Env => getCloudflareContext().env as unknown as Env;
