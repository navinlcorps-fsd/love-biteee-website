// Compiles the TypeScript browser scripts in src/client into public/*.js (same file names the pages already load).
import { build } from 'esbuild';
import fs from 'node:fs';
const dir = new URL('../src/client/', import.meta.url);
const entries = fs.readdirSync(dir).filter(f => f.endsWith('.ts') && !f.endsWith('.d.ts')).map(f => new URL(f, dir).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
await build({ entryPoints: entries, outdir: new URL('../public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), bundle: true, format: 'iife', target: 'es2019', charset: 'utf8', legalComments: 'none', logLevel: 'warning' });
// A version tag from the built files' content. Pages load /<name>.js?v=<tag>, so a new deploy is never served an hour-old cached script.
import('node:crypto').then(({ createHash }) => {
  const pub = new URL('../public/', import.meta.url);
  const hash = createHash('sha1');
  for (const f of entries.map(e => e.split(/[\\/]/).pop().replace(/\.ts$/, '.js')).sort()) hash.update(fs.readFileSync(new URL(f, pub)));
  const v = hash.digest('hex').slice(0, 10);
  fs.writeFileSync(new URL('../src/lib/clientVersion.ts', import.meta.url), "// Written by scripts/build-client.mjs. Do not edit.\nexport const CLIENT_VERSION = '" + v + "';\n");
  console.log('built', entries.length, 'browser scripts, version', v);
});
