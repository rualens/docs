---
title: Upgrading
description: Upgrade RuaLens to a new release, and go back to the previous one if you need to.
sidebar:
  order: 1
---

RuaLens follows [Semantic Versioning](https://semver.org/). Until 1.0, a minor release (0.9 to 0.10) can contain
breaking changes, while a patch release (0.10.0 to 0.10.1) only fixes problems. Upgrade one minor release at a time
or straight to the latest one: the database migrations of every release in between run in order.

A minor release with a breaking change or a step to do by hand has its own page, to read before upgrading past it:

- [Upgrading to v0.11](/upgrade/versions/v0-11/)
- [Upgrading to v0.8](/upgrade/versions/v0-8/)
- [Upgrading to v0.7](/upgrade/versions/v0-7/)

## Before you start

1. Read the upgrade page of every minor release between yours and the new one (listed above), and the
   [changelog](https://github.com/rualens/rualens/blob/main/CHANGELOG.md), in particular its **Changed**,
   **Removed** and **Security** sections.
2. Check the installation and see what the new release changes, in the installation folder:

   ```sh
   ./install.sh --check --target 0.12.0
   ```

   It should report no problem, and it lists the new settings, the changed files and the upgrade pages to read (see
   [Checking an installation](/upgrade/check/)). Before RuaLens 0.12, the folder has no `install.sh`: see
   [Installations without install.sh](/upgrade/check/#installations-without-installsh).
3. [Take a backup](/upgrade/backups/). It is the only way back: see [Going back](#going-back).

## Upgrade

The files of the installation folder are replaced with those of the new release; `.env` and your own files, such as
`compose.override.yml`, stay. How depends on how RuaLens was installed.

### Installed with install.sh

Download the deploy bundle of the new release with its signature, verify it as in
[Verify the script and the bundle](/install/production/#verify-the-script-and-the-bundle), and extract it over the
installation folder:

```sh
v=0.12.0
curl -fsSLO "https://github.com/rualens/rualens/releases/download/v$v/rualens-deploy-$v.tar.gz"
curl -fsSLO "https://github.com/rualens/rualens/releases/download/v$v/rualens-deploy-$v.tar.gz.sigstore.json"
cosign verify-blob "rualens-deploy-$v.tar.gz" --bundle "rualens-deploy-$v.tar.gz.sigstore.json" \
  --certificate-identity "https://github.com/rualens/rualens/.github/workflows/release.yml@refs/tags/v$v" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
tar -xzf "rualens-deploy-$v.tar.gz" -C /opt/rualens
```

with `/opt/rualens` the installation folder. The bundle has no `.env`, so extracting it keeps yours.

### Installed from a clone

In the `deploy` folder, check out the new release:

```sh
git status
git fetch --tags
git checkout v0.12.0
```

`git status` must not list modified files: a checkout leaves `.env` and your own files in place.

### Then

Add the new settings that `--target` listed to `.env`, or compare `.env.example` with your `.env`. Set the new
version in `.env`:

```sh
RUALENS_VERSION=0.12.0
```

Then pull the images and restart the stack. To check the images of the new release first, follow
[Verify the images](/install/production/#verify-the-images) with its version before `docker compose up -d`.

```sh
docker compose pull
docker compose up -d
./install.sh --check
```

The check should pass: every file and setting matches the new release, the images are signed for it, the services
run and the database schema is up to date.

## Database migrations

The `api` service and the `bootstrap` service apply the migrations of the new release when they start, before they
serve anything. Their logs list each migration:

```sh
docker compose logs api | grep migration
```

```txt
api-1  | {"level":"INFO","msg":"applied migration","version":37,"file":"00037_update_feed.sql",…}
api-1  | {"level":"INFO","msg":"applied migration","version":38,"file":"00038_security_emails.sql",…}
api-1  | {"level":"INFO","msg":"rualens started","command":"api","version":"0.12.0"}
```

If a migration fails, the service stops with the error in its log and the database keeps the migrations that were
applied before it. Report the error in an [issue](https://github.com/rualens/rualens/issues), then go back to the
previous release as described below.

Zitadel migrates its own database in the same way when a release brings a new Zitadel version. Each RuaLens release
sets the Zitadel version in `compose.yml`, the one its login pages are built for: Zitadel is upgraded with RuaLens,
never on its own.

## Going back

RuaLens has no command to undo migrations, and an older release is not made to run on a database migrated by a
newer one. To go back, restore the backup taken before the upgrade. In the installation folder, set
`RUALENS_VERSION` in `.env` back to the previous release, then:

```sh
./install.sh --restore /path/to/rualens-backup-0.11.0-20261216-020000.tar.gz
```

A backup taken with `install.sh --backup` holds the files of the installation folder of the release it was taken with,
so the restore puts them back too. It refuses a backup of another release than the one in `.env`. Reports and changes
that arrived after the backup are lost. For a backup taken by hand, check out or extract the previous release, set
`RUALENS_VERSION`, then follow [Restore by hand](/upgrade/backups/#restore-by-hand).
