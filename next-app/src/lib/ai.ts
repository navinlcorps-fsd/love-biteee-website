// The AI only writes dish names and tips. Calories, protein, allergens and costs are computed in code.
import { fetchT, clean } from './util';
import type { Env } from './env';
import { buildSystemPrompt } from './agent/skills';
// OpenAI (GPT-6 Luna) is the default. Groq or NVIDIA run only when AI_PROVIDER names them.
const provider = (env: Env) => (env.AI_PROVIDER === 'nvidia' ? 'nvidia' : env.AI_PROVIDER === 'groq' ? 'groq' : 'openai');
export async function aiNames(env: Env, { days, goal, diet, lang }: { days: unknown[][]; goal?: string; diet?: string; lang?: string }): Promise<{ days: string[][]; tips: string[] } | null> {
  // AI_PROVIDER picks openai (default), groq or nvidia. All three speak the same chat format.
  const p = provider(env);
  const key = p === 'nvidia' ? env.NVIDIA_API_KEY : p === 'openai' ? env.OPENAI_API_KEY : env.GROQ_API_KEY;
  if (!key) return null;
  const url = p === 'nvidia' ? 'https://integrate.api.nvidia.com/v1/chat/completions' : p === 'openai' ? 'https://api.openai.com/v1/chat/completions' : 'https://api.groq.com/openai/v1/chat/completions';
  const model = p === 'nvidia' ? (env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-lightning-30b-a3b') : p === 'openai' ? (env.OPENAI_MODEL || 'gpt-6-luna').replace(/^openai\//, '')   /* OpenAI rejects "openai/..." (that is the Groq naming) */ : (env.GROQ_MODEL || 'openai/gpt-oss-120b');
  // OpenAI's newer models reject temperature and max_tokens, so send only what every model accepts.
  const tuning = p === 'openai' ? { max_completion_tokens: 1800 } : { temperature: 0.4, max_tokens: 1800, ...(p === 'groq' ? { reasoning_effort: 'low' } : {}) };
  const language = lang === 'ta' ? 'Tamil' : 'English';
  const system = buildSystemPrompt(language);
  try {
    const r = await fetchT(url, {
      method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({ model, ...tuning, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify({ goal, diet, days }) }] }),
    }, Number(env.AI_TIMEOUT_MS) || 15000);
    if (!r.ok) { console.warn('ai: HTTP', r.status, provider(env), (await r.text().catch(() => '')).slice(0, 300)); return null; }
    const out = JSON.parse(((await r.json()) as { choices: { message: { content: string } }[] }).choices[0].message.content) as { days: unknown[]; tips?: unknown[] };
    const ok = Array.isArray(out.days) && out.days.length === days.length && out.days.every((d, i) => Array.isArray(d) && d.length === days[i].length && d.every(n => typeof n === 'string' && n.trim()));
    if (!ok) { console.warn('ai: reply did not match the plan shape', provider(env)); return null; }
    return { days: (out.days as unknown[][]).map(d => d.map(n => clean(n))), tips: Array.isArray(out.tips) ? out.tips.filter(t => typeof t === 'string').slice(0, 3).map(t => clean(t, 220)) : [] };
  } catch (e) { console.warn('ai: failed', provider(env), e instanceof Error ? e.message : ''); return null; }
}
