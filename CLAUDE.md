# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The documentation site of RuaLens (see `../rualens` for the product), served at https://docs.rualens.app. Everything
in the repo — pages, code, comments, commit messages — is written in English.

## Commands

Node 24 and pnpm 12, pinned via `packageManager`; `devEngines.runtime` makes pnpm download Node 24 when the installed
Node is older.

```sh
pnpm install
pnpm dev       # http://localhost:4321
pnpm build     # static output in dist/, with the Pagefind search index
pnpm preview
pnpm apache    # dist/ served by Apache with its .htaccess, like production (Docker)
pnpm check:config  # configuration reference vs RUALENS_* variables of the latest release (RUALENS_TAG=<tag>)
pnpm sync-openapi  # src/openapi/rualens.yaml from the latest release (RUALENS_REF=<tag or branch>)
```

## Architecture

- Astro + Starlight, static output with the `directory` build format (`/install/` is `install/index.html`). No
  client-side JavaScript beyond Starlight's and its plugins' own; search is Pagefind, built at build time.
- `src/content/docs/`: the pages, one folder per sidebar section (`getting-started`, `install`, `upgrade`,
  `configuration`, `guide`, `api`). The sidebar in `astro.config.mjs` autogenerates each section from its folder;
  each section starts with its `index.md`.
- `src/components/`: Starlight overrides. `SocialIcons.astro` adds the Website and Demo links to the header;
  `Footer.astro` adds the website-like footer below Starlight's own (edit link, pagination).
- `src/data/site.ts`: the public links used by the components.
- Hosting: Apache on the OVH web hosting (see `MAINTAINING.md`). `public/.htaccess` holds the redirects, caching and
  security headers; `integrations/csp-hashes.mjs` writes the hashes of the inline scripts into its CSP after the
  build. Stylesheets are never inlined (`build.inlineStylesheets: 'never'`), so `style-src` needs no hashes. After a
  Starlight upgrade or a change to `.htaccess`, check with `pnpm apache` that nothing is blocked.
- `src/styles/theme.css`: the brand tokens of the website mapped to Starlight's `--sl-color-*` variables, for light
  and dark. The header is dark in both themes, like the website's. The tokens come from `src/styles/global.css` of
  the website (colours from `docs/brand` in the main repo): keep the two in step.
- Versions (`starlight-versions`): the pages in `src/content/docs/` document the latest minor release of RuaLens
  (`current.label` in `astro.config.mjs`); each older minor release is archived under `src/content/docs/<x.y>/`,
  with its images in `src/assets/**/<x.y>/` and its sidebar in `src/content/versions/<x.y>.json`, and is served under
  `/<x.y>/`. Archives are generated, never written by hand, and only receive fixes; new content goes to the current
  pages. What a minor release adds or changes is marked in the current pages with an aside, `:::note[Added in
  v0.7]` or `:::note[Changed in v0.7]`; the asides of a release are removed when the next release archives it.
- At each minor release, before updating any page for it: add the release being replaced at the top of `versions`
  (`{ slug: '0.7', label: 'v0.7' }`), set `current.label` to the new release, run `pnpm build` (it archives the
  current pages once), and commit the generated files. Patch releases are not archived.
  The API reference is generated for the current version only: add the archived slug to the redirect of
  `/<x.y>/api/reference/` in `public/.htaccess`, and after the archive run `pnpm sync-openapi`.
- Upgrade pages: a RuaLens minor release with a breaking change or a step to do by hand gets
  `src/content/docs/upgrade/versions/v<major>-<minor>.md` ("Upgrading to vX.Y", sidebar label `vX.Y`, shown in the
  "Upgrade paths" group), in the milestone of that release and listed
  at the top of `upgrade/index.md`; a release with neither gets none. Check it against `git diff` of `deploy/` and the
  migrations between the two releases, and run the upgrade on a test stack following the page.
- `src/assets/` and `public/`: logo and favicons copied from `docs/brand` and `ui/public` of the main repo.
- API reference: `starlight-openapi` generates `/api/reference/` from `src/openapi/rualens.yaml`, which
  `scripts/sync-openapi.mjs` copies from `core/internal/api/openapi.yaml` of a release and never by hand. The script
  writes the `x-rualens-min-role` of each operation into its description, since the plugin does not show extensions,
  and refuses a specification that is not MIT-0. The merged copy always comes from a release tag; a branch
  (`RUALENS_REF=main`) is only for previews. The end of `theme.css` fixes the plugin's colours that fall below 4.5:1.
- Accessibility: Lighthouse accessibility must score 100 in light and dark; status colours are always paired with an
  icon or a label.

## CI

- `ci.yml`: build (with `starlight-links-validator`, so a broken internal link fails it), `pnpm audit --prod`,
  zizmor, and `config-reference`: `scripts/check-config-reference.mjs` fails when a `RUALENS_*` variable read in
  `core/internal/config`, `core/internal/instance` or `core/cmd` of the latest RuaLens release is missing from `src/content/docs/configuration/`. It also runs every Monday. The `ci`
  job sums up the results and is the check required on `main` by its ruleset. After a RuaLens release, update the configuration pages and
  run `pnpm sync-openapi`.
- On `main`, its `deploy` job mirrors the run's `dist/` artifact to the hosting over SFTP with `lftp mirror --reverse --delete`,
  using the secrets and the `SFTP_PATH` variable of the `production` environment. It refuses a non-empty folder
  without the `.rualens-docs` marker (`public/.rualens-docs`): never remove the marker or that check. It stays a
  job of `ci.yml`: a reusable workflow would not receive the environment's secrets without `secrets: inherit`.
- `cla.yml` and `.github/scripts/cla.mjs`: the CLA check, the same as rualens/rualens but with signatures of its
  own (`signatures/v1/cla.json` on the `cla-signatures` branch); a signature in rualens/rualens does not count here.
  It runs on `workflow_run` of CI and on `issue_comment`, from `main` only, so a change to it takes effect once
  merged. `pull_request_target` is blocked by GitHub on public repositories: do not use it.
- Actions are pinned to a commit SHA with the version in a comment. Workflows must pass zizmor.

## Licenses

The text is CC BY 4.0 (`LICENSE`); code samples and the site's own source code are MIT-0 (`LICENSE-CODE`). Only
RuaLens itself is AGPL-3.0: never put AGPL code in this repository. The OpenAPI specification of RuaLens is
MIT-0, which is why `src/openapi/rualens.yaml` can live here.

## Visibility

This repository is public, like `rualens/rualens`. Its pages, code, issues, pull requests and commits link only to
the public sites (https://www.rualens.app, https://docs.rualens.app, https://demo.rualens.app) and public
repositories, never to the private repositories (`rualens/website`, `rualens/demo`) or their issues. A dependency on
private work is stated in words.

## Issues and branches

The same workflow as `rualens/rualens` (see its CLAUDE.md). When a change also needs work in another RuaLens
repository, follow that repository's CLAUDE.md there.

- Issues are grouped into milestones named after the RuaLens release they belong to (v0.7, …). Each issue describes
  one change, and its title is the Conventional Commits title of that change. Bodies list dependencies
  ("Depends on #N", or `rualens/rualens#N` for the main repository).
- Labels at creation: `enhancement` for feat, `bug` for fix, `documentation` for docs, `ci` for ci, `deploy` for
  changes to the hosting on docs.rualens.app. Pull requests carry no labels.
- One branch and one pull request per issue, named `<type>/<issue>-<slug>` (e.g. `docs/4-getting-started`); changes
  without an issue use `<type>/<slug>`. Branch from an up-to-date `main`, and start an issue only after the issues it
  depends on are merged.
- The pull request targets `main`, uses the issue title as its title, and has `Closes #N` in its body and in the main
  commit (`Refs #N` does not close the issue).
- Never add Claude or AI attribution anywhere: no "Generated with Claude Code" line or similar in pull requests,
  issues, comments, release notes or code, and no `Co-Authored-By` trailer in commits.
- Merge only when CI and the CLA check pass. Merge locally with a fast-forward (`git rebase main`, then
  `git merge --ff-only` and push `main`) so the history stays linear and every commit keeps its GPG signature; GitHub
  marks the pull request as merged. Never use GitHub's merge, squash or rebase buttons.
- If a branch falls behind `main`, rebase it and push with `git push --force-with-lease origin <branch>` as a
  standalone command. Never force-push `main`.
- Before merging, tick the acceptance criteria in the issue body. Issues are closed by the merge, never by hand.
  Delete the branch locally and on GitHub afterwards.

## Commits

Small atomic commits in strict Conventional Commits format, without a scope (`feat: …`, `fix: …`, `build: …`,
`ci: …`, `docs: …`). No `Co-Authored-By` or other AI attribution trailers. Commits are GPG signed.
