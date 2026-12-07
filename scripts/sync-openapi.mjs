// Copies the OpenAPI specification of the latest RuaLens release to src/openapi/rualens.yaml, the
// source of the API reference. RUALENS_REF picks another tag, or a branch to preview unreleased
// changes; the reference that is merged always comes from a release.
//
//   GITHUB_TOKEN=$(gh auth token) pnpm sync-openapi
//
// The specification is MIT-0, unlike the rest of RuaLens (AGPL-3.0), so it can live in this
// repository.

import { writeFileSync } from 'node:fs';
import { parseDocument } from 'yaml';
import { apiHeaders, latestTag, repo } from './rualens-release.mjs';

const path = 'core/internal/api/openapi.yaml';
const target = new URL('../src/openapi/rualens.yaml', import.meta.url);

const ref = process.env.RUALENS_REF || (await latestTag());
if (!ref) {
  console.error(`No release of ${repo} is visible: while it is private, set GITHUB_TOKEN (GITHUB_TOKEN=$(gh auth token)).`);
  process.exit(1);
}

const res = await fetch(`https://api.github.com/repos/${repo}/contents/${path}?ref=${encodeURIComponent(ref)}`, {
  headers: apiHeaders('application/vnd.github.raw+json'),
});
if (res.status === 404) {
  console.error(`${path} is not in ${repo} at ${ref}: the specification first ships with v0.7.0.`);
  process.exit(1);
}
if (!res.ok) throw new Error(`GitHub API: ${res.status} ${await res.text()}`);
let spec = await res.text();

if (!spec.includes('SPDX-License-Identifier: MIT-0')) {
  console.error(`${path} at ${ref} is not licensed under MIT-0: it cannot be copied here.`);
  process.exit(1);
}

// The server fills in info.version; for a release tag, use its version.
const version = /^v(\d+\.\d+\.\d+.*)$/.exec(ref)?.[1];
if (version) spec = spec.replace('version: 0.0.0-dev\n', `version: '${version}'\n`);

// starlight-openapi does not show the x-rualens-min-role extension: state the role at the start of
// each operation's description, which it renders.
const doc = parseDocument(spec);
const methods = ['get', 'put', 'post', 'delete', 'patch'];
let roles = 0;
for (const pathItem of doc.get('paths').items) {
  for (const method of methods) {
    const operation = pathItem.value.get(method);
    const role = operation?.get('x-rualens-min-role');
    if (!role) continue;
    const description = operation.get('description');
    operation.set('description', `**Minimum role:** \`${role}\`.${description ? `\n\n${description.trimEnd()}` : ''}\n`);
    roles++;
  }
}
if (roles === 0) throw new Error('no x-rualens-min-role found: has the specification changed?');

writeFileSync(target, `# Synced from ${repo} ${ref} by scripts/sync-openapi.mjs: do not edit.\n${doc.toString({ lineWidth: 0 })}`);
console.log(`src/openapi/rualens.yaml: ${repo} ${ref}`);
