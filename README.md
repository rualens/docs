# RuaLens documentation

The documentation of [RuaLens](https://github.com/rualens/rualens), the open-source, self-hosted DMARC report
analyzer, served at https://docs.rualens.app.

The site is built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build) and styled like
the [RuaLens website](https://www.rualens.app).

## Development

Node 24 and pnpm 12, pinned via `packageManager`. pnpm downloads Node 24 for this project if the installed Node is
older (`devEngines.runtime` in `package.json`).

```sh
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # static output in dist/, with the Pagefind search index
pnpm preview   # serve dist/
pnpm apache    # serve dist/ with Apache and its .htaccess on http://localhost:8088 (needs Docker)
```

## Structure

| Path | Content |
|---|---|
| `src/content/docs/` | The pages, in Markdown or MDX; one folder per sidebar section |
| `src/components/` | Starlight overrides: header links and footer |
| `src/data/site.ts` | Public links used by the header and footer |
| `src/styles/theme.css` | Brand tokens mapped to Starlight's variables, light and dark |
| `src/assets/`, `public/` | Logo and favicons from [`docs/brand`](https://github.com/rualens/rualens/tree/main/docs/brand) |

## Hosting

The site is a set of static files served by Apache on the OVH web hosting, as its own site of the multisite plan:

- **Multisite entry:** `docs.rualens.app`, with SSL (Let's Encrypt) enabled, pointing to the folder `rualens/docs` of
  the hosting.
- **Content:** the folder holds only the built site (`dist/`). CI builds it on every push to `main` and mirrors it
  to the folder over SFTP. The hosting's Git integration is not used: the Perso plan allows one repository, taken by
  another site.
- **Configuration:** `public/.htaccess`, copied into `dist/` by the build. It sets the 404 page, HTTPS redirect,
  caching (a year for the hashed files in `_astro/` and the Pagefind index, revalidation for pages) and the security
  headers. The CSP allows Starlight's inline scripts by hash: the build replaces `__CSP_SCRIPT_HASHES__` with the
  hashes of the inline scripts it finds in the pages (`integrations/csp-hashes.mjs`), so no `'unsafe-inline'` is
  needed. Pagefind needs `'wasm-unsafe-eval'` and a worker.
- Pages use the directory format: `/install/` serves `install/index.html`, and `/install` redirects to `/install/`.

Check a change to `.htaccess` locally with `pnpm build && pnpm apache`: the pages, the search, the 404 page and the
headers must work with no CSP violation in the browser console.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every page has an "Edit page" link to its source file.

## License

The text of the documentation is licensed under [CC BY 4.0](LICENSE). Code samples in the documentation and the
source code of the site are licensed under [MIT-0](LICENSE-CODE), so you can copy them without attribution.
RuaLens itself is licensed under the [AGPL-3.0](https://github.com/rualens/rualens/blob/main/LICENSE).
