// Reads the LOCAL Supabase URL and keys from `supabase status` (never the cloud project).
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');

export function localEnv() {
  // `sg docker` lets a session that predates the docker-group membership reach the daemon.
  const cmd = `npx supabase status --workdir ${join(ROOT, 'scripts/local-supabase')} -o json`;
  const raw = execSync(process.env.SG_DOCKER === '0' ? cmd : `sg docker -c "${cmd}"`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const s = JSON.parse(raw.slice(raw.indexOf('{')));
  const url = s.API_URL;
  if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error(`refusing non-local Supabase URL: ${url}`);
  return { url, anon: s.ANON_KEY, service: s.SERVICE_ROLE_KEY, dbUrl: s.DB_URL, mailpit: s.MAILPIT_URL ?? s.INBUCKET_URL };
}
