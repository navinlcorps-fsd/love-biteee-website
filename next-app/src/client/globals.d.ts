// Globals the site's scripts share through window (each is set by a script loaded earlier on the page).
import type { LB as Engine } from '../engine/engine';
import type { Food } from '../engine/foods';

declare global {
  /** Parsed JSON from our own API or Supabase. Fields are read defensively, so each is optional. */
  type Json = { [k: string]: JsonValue };
  type JsonValue = string | number | boolean | null | undefined | Json | JsonValue[];
  type ApiResult<T = Json> = { status: number; ok: boolean; j: T };
  type AuthConfig = { supabaseUrl?: string; anonKey?: string; turnstileSiteKey?: string; razorpayKeyId?: string };
  type AuthOutcome = { error?: string; confirm?: boolean };

  interface LBAuthApi {
    cfg(): Promise<AuthConfig>;
    email(): string | undefined;
    token(): Promise<string>;
    signIn(email: string, pw: string): Promise<AuthOutcome>;
    signUp(email: string, pw: string): Promise<AuthOutcome>;
    reset(email: string): Promise<unknown>;
    fromLink(): Promise<{ type?: string; email?: string; error?: string } | null>;
    setPassword(pw: string): Promise<AuthOutcome>;
    setSession(j: Session): boolean;
    gotrue<T = Json>(path: string, method?: string, body?: object): Promise<ApiResult<T>>;
    signOut(): void;
    api<T = Json>(path: string, body?: object): Promise<ApiResult<T>>;
  }
  type Session = { access_token?: string; refresh_token?: string | null; expires_in?: number; user?: { email?: string } };
  interface TurnstileWidget { enabled: boolean; reset(): void }
  interface LBTurnstileApi { mount(el: HTMLElement, onToken: (t: string | null) => void): Promise<TurnstileWidget> }
  interface RazorpayInstance { open(): void; on(ev: string, fn: (r: Json) => void): void }
  type RazorpayCtor = new (opts: object) => RazorpayInstance;
  interface TurnstileGlobal { render(el: HTMLElement, opts: object): string; reset(id: string): void }
  type SiteInfo = { business: string; email: string; phone: string; hours: string; address: string; grievanceName: string; grievanceEmail: string };

  var LB: typeof Engine;
  var FOODS: Food[];
  var LBAuth: LBAuthApi;
  var LBTurnstile: LBTurnstileApi;
  var Razorpay: RazorpayCtor;
  var turnstile: TurnstileGlobal;
  var SITE_INFO: SiteInfo;
  var LB_CONTENT: Json;
  var LBcountUp: (el: HTMLElement, to: number, ms: number) => void;
}
export {};
