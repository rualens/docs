---
title: Upgrading
description: Upgrade RuaLens to a new release, and go back to the previous one
  if you need to.
sidebar:
  order: 1
slug: 0.11/upgrade
---

RuaLens follows [Semantic Versioning](https://semver.org/). Until 1.0, a minor release (0.9 to 0.10) can contain
breaking changes, while a patch release (0.10.0 to 0.10.1) only fixes problems. Upgrade one minor release at a time
or straight to the latest one: the database migrations of every release in between run in order.

A minor release with a breaking change or a step to do by hand has its own page, to read before upgrading past it:

* [Upgrading to v0.11](/0.11/upgrade/versions/v0-11/)
* [Upgrading to v0.8](/0.11/upgrade/versions/v0-8/)
* [Upgrading to v0.7](/0.11/upgrade/versions/v0-7/)

## Before you start

1. Read the upgrade page of every minor release between yours and the new one (listed above), and the
   [changelog](https://github.com/rualens/rualens/blob/main/CHANGELOG.md), in particular its **Changed**,
   **Removed** and **Security** sections.
2. [Take a backup](/0.11/upgrade/backups/). It is the only way back: see [Going back](#going-back).
3. Check the version you run:

   ```sh
   curl -s https://dmarc.example.com/api/v1/config
   ```

## Upgrade

In the `deploy` folder, check out the new release:

```sh
git status
git fetch --tags
git checkout v0.11.0
```

`git status` must not list modified files. Keep your own settings in `.env` and in files of your own such as
`compose.override.yml` (see [Production with HTTPS](/0.11/install/production/)): a checkout leaves them in place.

Compare `.env.example` of the new release with your `.env`, and add any new setting:

```sh
git diff v0.10.0 v0.11.0 -- .env.example compose.yml
```

Set the new version in `.env`:

```sh
RUALENS_VERSION=0.11.0
```

Then pull the images and restart the stack. To check the images of the new release first, follow
[Verify the images](/0.11/install/production/#verify-the-images) with its version before `docker compose up -d`.

```sh
docker compose pull
docker compose up -d
docker compose ps -a
```

`bootstrap` should exit with code 0 and the other services should be running. Check the new version with
`curl -s https://dmarc.example.com/api/v1/config`.

## Database migrations

The `api` service and the `bootstrap` service apply the migrations of the new release when they start, before they
serve anything. Their logs list each migration:

```sh
docker compose logs api | grep migration
```

```txt
api-1  | {"level":"INFO","msg":"applied migration","version":37,"file":"00037_update_feed.sql",…}
api-1  | {"level":"INFO","msg":"applied migration","version":38,"file":"00038_security_emails.sql",…}
api-1  | {"level":"INFO","msg":"rualens started","command":"api","version":"0.11.0"}
```

If a migration fails, the service stops with the error in its log and the database keeps the migrations that were
applied before it. Report the error in an [issue](https://github.com/rualens/rualens/issues), then go back to the
previous release as described below.

Zitadel migrates its own database in the same way when a release brings a new Zitadel version. Each RuaLens release
sets the Zitadel version in `compose.yml`, the one its login pages are built for: Zitadel is upgraded with RuaLens,
never on its own.

## Going back

RuaLens has no command to undo migrations, and an older release is not made to run on a database migrated by a
newer one. To go back, restore the backup taken before the upgrade, with the previous release checked out:

```sh
git checkout v0.9.0
```

Set `RUALENS_VERSION=0.9.0` in `.env`, then follow [Restore](/0.11/upgrade/backups/#restore). Reports and changes that
arrived after the backup are lost.
