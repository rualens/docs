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
pnpm check:config  # the configuration reference lists every RUALENS_* variable of the latest release
```

`pnpm check:config` reads the latest release of rualens/rualens; while that repository is private, run it with
`GITHUB_TOKEN=$(gh auth token)`. `RUALENS_TAG=v0.6.1` checks another release.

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

## CI and deployment

`ci.yml` runs on pull requests, on `main` and every Monday: it builds the site (a broken internal link fails the
build), audits the production dependencies, checks the workflows with zizmor and checks that the configuration
reference lists every `RUALENS_*` variable of the latest RuaLens release. The `ci` job sums up the results and is the check to
require. On `main`, once every check passed, its `deploy` job mirrors the `dist/` built by that run to the
site's folder over SFTP and deletes the files that are no longer in it. One deployment runs at a time.

The deployment only writes to an empty folder or to one holding the `.rualens-docs` marker that every build contains,
so a wrong path cannot wipe another site of the hosting.

**Rollback:** open the CI run of the commit to go back to and choose "Re-run all jobs": it deploys that commit's build
again. Artifacts are kept for 30 days; for an older commit, revert it on `main` instead.

### Setup

1. On OVH, in the **FTP-SSH** tab of the hosting, note the SFTP server and the FTP user (an additional user limited
   to `rualens/docs` if the plan offers one). The folder must be empty, or hold `.rualens-docs`, before the first
   deployment.
2. Get the server's host key and compare its fingerprint with the one shown by OVH:
   `ssh-keyscan -t ed25519 <server> 2>/dev/null` (then `ssh-keygen -lf -` on that line).
3. On GitHub, in **Settings → Environments**, create `production`, limited to the `main` branch, with:
   - secrets `SFTP_HOST`, `SFTP_USER`, `SFTP_PASSWORD` and `SFTP_KNOWN_HOSTS` (the `ssh-keyscan` line);
   - variable `SFTP_PATH`: the site's folder as seen by that user, e.g. `rualens/docs` for the main FTP user.
4. While rualens/rualens is private, add the repository secret `RUALENS_READ_TOKEN` in **Settings → Secrets and
   variables → Actions**: a fine-grained token with read access to the contents of rualens/rualens, for the
   configuration reference check.
5. In **Settings → Rules**, protect `main` and require the `ci` check.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every page has an "Edit page" link to its source file.

## License

The text of the documentation is licensed under [CC BY 4.0](LICENSE). Code samples in the documentation and the
source code of the site are licensed under [MIT-0](LICENSE-CODE), so you can copy them without attribution.
RuaLens itself is licensed under the [AGPL-3.0](https://github.com/rualens/rualens/blob/main/LICENSE).
