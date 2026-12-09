// Guard for browser runs on the local stand: refuse to start (exit 3) unless the API is local
// and the served bundle was built against that local API, not the cloud project.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function assertLocalStand(env, distDir = 'dist-local') {
  const fail = (why) => {
    console.error(`REFUSING TO RUN: ${why}`);
    process.exit(3);
  };
  if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(env.url ?? '')) fail(`Supabase URL is not local: ${env.url}`);
  let js = [];
  try {
    js = readdirSync(join(distDir, 'assets')).filter((f) => f.endsWith('.js'));
  } catch {
    fail(`no build in ${distDir}/assets`);
  }
  const bundle = js.map((f) => readFileSync(join(distDir, 'assets', f), 'utf8')).join('\n');
  if (!bundle.includes(env.url)) fail(`${distDir} was not built with ${env.url}`);
  if (/https:\/\/[a-z0-9]+\.supabase\.co/.test(bundle)) fail(`${distDir} contains a cloud Supabase URL`);
}
