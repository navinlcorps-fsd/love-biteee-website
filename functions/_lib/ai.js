// The AI only writes dish names and tips. Calories, protein, allergens and costs are computed in code.
import { fetchT, clean } from './util.js';
export async function aiNames(env, { days, goal, diet, lang }) {
  if (!env.GROQ_API_KEY) return null;
  const language = lang === 'ta' ? 'Tamil' : 'English';
  const system = `You write short menu names for an Indian diet plan. Reply with JSON only: {"days":[[ "meal name", ... ]],"tips":["tip", ...]}.
Rules: "days" must have exactly one array per input day and exactly one name per input meal, in the same order. Each name is max 8 words, appetising, home-style Indian, in ${language}. Use ONLY the listed ingredients, never add new ones. No health claims, no calorie numbers. Give exactly 3 "tips", each one practical sentence in ${language}, max 25 words, no medical advice.`;
  try {
    const r = await fetchT('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { authorization: 'Bearer ' + env.GROQ_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.GROQ_MODEL || 'openai/gpt-oss-120b', temperature: 0.4, max_tokens: 2500, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify({ goal, diet, days }) }] }),
    }, 15000);
    if (!r.ok) return null;
    const out = JSON.parse((await r.json()).choices[0].message.content);
    const ok = Array.isArray(out.days) && out.days.length === days.length && out.days.every((d, i) => Array.isArray(d) && d.length === days[i].length && d.every(n => typeof n === 'string' && n.trim()));
    if (!ok) return null;
    return { days: out.days.map(d => d.map(n => clean(n))), tips: Array.isArray(out.tips) ? out.tips.filter(t => typeof t === 'string').slice(0, 3).map(t => clean(t, 220)) : [] };
  } catch { return null; }
}
