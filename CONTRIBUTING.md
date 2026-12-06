# Contributing to the RuaLens documentation

Thanks for helping improve the documentation! Fixes, clarifications and new pages are welcome.

## Before you start

- For a small fix, use the "Edit page" link at the bottom of the page, or open a pull request directly.
- For a new page or a larger change, open an issue first so we can agree on the approach.
- Bugs in RuaLens itself belong in the [RuaLens issues](https://github.com/rualens/rualens/issues). Security problems
  must not be reported in public issues; see [SECURITY.md](https://github.com/rualens/rualens/blob/main/SECURITY.md).

## Writing

- Write in English, in short sentences, and address the reader as "you".
- Check commands and settings against the current release of RuaLens.
- Use `example.com` domains and documentation IP ranges (RFC 5737 / RFC 3849) in examples, never real personal data
  or real third-party domains.
- Link only to public sites and repositories.
- Give every image an alt text.

## Pull requests

- Keep each pull request focused on one change.
- Run `pnpm build` and check the pages with `pnpm preview`.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages, for example
  `docs: explain the PROXY_TLS modes`.

## License

The text of the documentation is licensed under [CC BY 4.0](LICENSE); code samples are licensed under the
[AGPL-3.0](https://github.com/rualens/rualens/blob/main/LICENSE), the license of RuaLens.
