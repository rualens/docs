// @ts-check
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLACEHOLDER = '__CSP_SCRIPT_HASHES__';
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;

/** @param {string} dir @returns {AsyncGenerator<string>} */
async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

/**
 * Puts the SHA-256 hashes of every inline script of the built pages into the CSP of dist/.htaccess,
 * so the policy allows Starlight's inline scripts without 'unsafe-inline'.
 * @returns {import('astro').AstroIntegration}
 */
export default function cspHashes() {
  return {
    name: 'csp-hashes',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const hashes = new Set();
        for await (const file of htmlFiles(root)) {
          for (const [, body] of (await readFile(file, 'utf8')).matchAll(INLINE_SCRIPT)) {
            if (body.trim()) hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
          }
        }
        const htaccess = join(root, '.htaccess');
        const config = await readFile(htaccess, 'utf8');
        if (!config.includes(PLACEHOLDER)) throw new Error(`${PLACEHOLDER} not found in .htaccess`);
        await writeFile(htaccess, config.replaceAll(PLACEHOLDER, [...hashes].sort().join(' ')));
        logger.info(`${hashes.size} inline script hashes added to the CSP`);
      },
    },
  };
}
