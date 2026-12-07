# RuaLens documentation

The source of [docs.rualens.app](https://docs.rualens.app), the documentation of
[RuaLens](https://github.com/rualens/rualens), the open-source DMARC report analyzer you host yourself.

Built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build).

## Run it locally

You need Node 24 and pnpm 12. If your Node is older, pnpm downloads Node 24 for this project.

```sh
pnpm install
pnpm dev       # http://localhost:4321
```

The pages are Markdown and MDX files in `src/content/docs/`, with one folder per sidebar section. Pages under a
version folder such as `src/content/docs/0.6/` are archives of older releases: change the current pages instead.

## Contributing

Fixes and new pages are welcome. For a small fix, use the "Edit page" link at the bottom of any page. For anything
larger, read [CONTRIBUTING.md](CONTRIBUTING.md) first. Bugs in RuaLens itself belong in the
[RuaLens issues](https://github.com/rualens/rualens/issues).

Maintainers: releases, hosting and deployment are described in [MAINTAINING.md](MAINTAINING.md).

## License

The text is licensed under [CC BY 4.0](LICENSE). Code samples and the site's source code are licensed under
[MIT-0](LICENSE-CODE), so you can copy them without attribution. RuaLens itself is licensed under the
[AGPL-3.0](https://github.com/rualens/rualens/blob/main/LICENSE), except its OpenAPI specification, copied here as
`src/openapi/rualens.yaml`, which is licensed under MIT-0.
