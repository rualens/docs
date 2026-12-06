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
```

## Structure

| Path | Content |
|---|---|
| `src/content/docs/` | The pages, in Markdown or MDX; one folder per sidebar section |
| `src/components/` | Starlight overrides: header links and footer |
| `src/data/site.ts` | Public links used by the header and footer |
| `src/styles/theme.css` | Brand tokens mapped to Starlight's variables, light and dark |
| `src/assets/`, `public/` | Logo and favicons from [`docs/brand`](https://github.com/rualens/rualens/tree/main/docs/brand) |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every page has an "Edit page" link to its source file.

## License

The text of the documentation is licensed under [CC BY 4.0](LICENSE). Code samples in the documentation and the
source code of the site are licensed under [MIT-0](LICENSE-CODE), so you can copy them without attribution.
RuaLens itself is licensed under the [AGPL-3.0](https://github.com/rualens/rualens/blob/main/LICENSE).
