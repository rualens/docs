// Fails when a RUALENS_* variable read by the latest release of RuaLens is missing from the
// configuration reference. The release is the latest one of rualens/rualens on GitHub, or the tag in
// RUALENS_TAG; its core/internal/config and core/cmd are read with a sparse checkout.
//
//   node scripts/check-config-reference.mjs
//
// GITHUB_TOKEN, when set, authenticates the GitHub API request and the clone. While rualens/rualens is
// private and the token cannot read it, no release is visible: the check is skipped with a warning
// and passes. It runs again on its own once the repository is public.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repo = 'rualens/rualens';
const sources = ['core/internal/config', 'core/cmd'];
const reference = new URL('../src/content/docs/configuration/', import.meta.url);

async function latestTag() {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'rualens-docs-ci' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub API: ${res.status} ${await res.text()}`);
  return (await res.json()).tag_name;
}

function goFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.go') && !e.name.endsWith('_test.go'))
    .map((e) => join(e.parentPath, e.name));
}

const tag = process.env.RUALENS_TAG || (await latestTag());
if (!tag) {
  const message = `No release of ${repo} is visible (private repository?): configuration reference check skipped. Locally, run it with GITHUB_TOKEN=$(gh auth token).`;
  console.log(process.env.GITHUB_ACTIONS ? `::warning::${message}` : message);
  process.exit(0);
}
const dir = mkdtempSync(join(tmpdir(), 'rualens-'));
try {
  const env = { ...process.env };
  if (process.env.GITHUB_TOKEN) {
    // Passed in the environment, never on the command line or in .git/config.
    const basic = Buffer.from(`x-access-token:${process.env.GITHUB_TOKEN}`).toString('base64');
    Object.assign(env, {
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basic}`,
    });
  }
  const git = (...args) => execFileSync('git', args, { cwd: dir, env, stdio: ['ignore', 'ignore', 'inherit'] });
  git('-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth=1', '--filter=blob:none', '--sparse', '--branch', tag, `https://github.com/${repo}.git`, '.');
  git('sparse-checkout', 'set', ...sources);

  const variables = new Set();
  for (const source of sources) {
    for (const file of goFiles(join(dir, source))) {
      for (const [, name] of readFileSync(file, 'utf8').matchAll(/"(RUALENS_[A-Z0-9_]+)"/g)) variables.add(name);
    }
  }
  if (variables.size === 0) throw new Error(`no RUALENS_* variable found in ${sources.join(', ')} at ${tag}`);

  const pages = readdirSync(reference)
    .filter((name) => /\.mdx?$/.test(name))
    .map((name) => readFileSync(new URL(name, reference), 'utf8'))
    .join('\n');
  const missing = [...variables].sort().filter((name) => !new RegExp(`\\b${name}\\b`).test(pages));

  if (missing.length > 0) {
    console.error(`Missing from src/content/docs/configuration/ (RuaLens ${tag}):`);
    for (const name of missing) console.error(`  ${name}`);
    process.exit(1);
  }
  console.log(`All ${variables.size} RUALENS_* variables of RuaLens ${tag} are in the configuration reference.`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
