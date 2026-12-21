// The AI provider switch: each provider gets its own URL, key and body, and no key means no call.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { aiNames } from '../src/lib/ai';

const reply = { choices: [{ message: { content: JSON.stringify({ days: [['A']], tips: [] }) } }] };
const input = { days: [[{}]], goal: 'loss', diet: 'veg' };
afterEach(() => vi.unstubAllGlobals());
async function call(env: Record<string, string>) {
  const f = vi.fn(async () => new Response(JSON.stringify(reply)));
  vi.stubGlobal('fetch', f);
  const out = await aiNames(env as never, input as never);
  const [url, init] = (f.mock.calls[0] ?? []) as unknown as [string, { headers: Record<string, string>; body: string }];
  return { out, url, headers: init?.headers, body: init ? JSON.parse(init.body) : null, called: f.mock.calls.length };
}
describe('aiNames provider', () => {
  it('openai: own url, key, model, no temperature', async () => {
    const r = await call({ AI_PROVIDER: 'openai', OPENAI_API_KEY: 'k-openai' });
    expect(r.url).toBe('https://api.openai.com/v1/chat/completions'); expect(r.headers.authorization).toBe('Bearer k-openai');
    expect(r.body.model).toBe('gpt-6-luna'); expect(r.body.max_completion_tokens).toBe(1800); expect(r.body.temperature).toBeUndefined(); expect(r.out?.days[0][0]).toBe('A');
  });
  it('openai: model can be overridden', async () => { expect((await call({ AI_PROVIDER: 'openai', OPENAI_API_KEY: 'k', OPENAI_MODEL: 'x-model' })).body.model).toBe('x-model'); });
  it('openai: "openai/" prefix removed', async () => { expect((await call({ AI_PROVIDER: 'openai', OPENAI_API_KEY: 'k', OPENAI_MODEL: 'openai/gpt-6-luna' })).body.model).toBe('gpt-6-luna'); });
  it('openai is the default', async () => { expect((await call({ OPENAI_API_KEY: 'o', GROQ_API_KEY: 'g' })).url).toContain('api.openai.com'); });
  it('groq only when named', async () => { const r = await call({ AI_PROVIDER: 'groq', GROQ_API_KEY: 'g' }); expect(r.url).toContain('api.groq.com'); expect(r.body.reasoning_effort).toBe('low'); });
  it('nvidia unchanged', async () => { const r = await call({ AI_PROVIDER: 'nvidia', NVIDIA_API_KEY: 'n' }); expect(r.url).toContain('nvidia.com'); expect(r.body.reasoning_effort).toBeUndefined(); });
  it('openai selected but no key: no call', async () => { const r = await call({ GROQ_API_KEY: 'g' }); expect(r.called).toBe(0); expect(r.out).toBeNull(); });
});
