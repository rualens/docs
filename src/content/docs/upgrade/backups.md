---
title: Backups and restore
description: Back up and restore RuaLens with install.sh or by hand, and test a restore.
sidebar:
  order: 3
---

## What to back up

| What | Where | Why |
| --- | --- | --- |
| `rualens` database | PostgreSQL | Organizations, domains, reports, sources, alerts. |
| `zitadel` database | PostgreSQL | Users, passwords, sessions and the sign-in settings of the bundled Zitadel. |
| `.env` | `deploy/` | `RUALENS_ENCRYPTION_KEY` and `ZITADEL_MASTERKEY` encrypt secrets stored in the databases and cannot be recovered. |
| `zitadel-bootstrap` volume | Docker | The access tokens RuaLens and the Zitadel login use to call Zitadel. Without them, a restored stack does not start: `bootstrap` stops with an error that names this volume. |
| `caddy-data` volume | Docker | The HTTPS certificates and, with `PROXY_TLS=internal`, the private certificate authority your devices trust. |
| Your own files | `deploy/` | `compose.override.yml`, `certs/` with `PROXY_TLS=custom`, the GeoIP databases in `geoip/`. |

Valkey holds only queues and caches: it needs no backup.

:::caution[Keep `.env` with the databases]
A database restored with another `.env` cannot be used: the mailbox passwords and OAuth tokens of the sources do
not decrypt, and Zitadel does not start. Store the backup somewhere safe, since `.env` and the databases together
give access to every mailbox connected to RuaLens.
:::

## Back up

:::note[Added in v0.12]
`install.sh --backup` and `--restore` are new in RuaLens 0.12. They also work on an installation from a clone, and on
an earlier release with the script of the latest release (see
[Installations without install.sh](/upgrade/check/#installations-without-installsh)).
:::

In the installation folder, while the stack is running:

```sh
./install.sh --backup /var/backups/rualens --keep 14
```

It writes one archive, such as `rualens-backup-0.12.0-20261216-020000.tar.gz` (the release and the UTC time), with:

- both databases, dumped with `pg_dump`, which takes a consistent snapshot without stopping RuaLens;
- the files of the installation folder, `.env` and your own files included, without the backups when they are kept
  in that folder;
- the `zitadel-bootstrap` and `caddy-data` volumes;
- the release, the date and the Compose project, and a `MANIFEST` of the checksums of all of these.

The archive is readable by its owner only. `--keep 14` then removes the oldest backups of the folder beyond the
newest 14; without it, nothing is removed.

Schedule it, for example every night at 2:00 with cron, as a user that can run Docker:

```txt
0 2 * * * cd /opt/rualens && ./install.sh --backup /var/backups/rualens --keep 14 > /dev/null
```

and copy the backups to another machine: a backup on the same disk is lost with it.

## Restore

In the installation folder:

```sh
./install.sh --restore /var/backups/rualens/rualens-backup-0.12.0-20261216-020000.tar.gz
```

It first checks the archive against its manifest, and that the backup is of the release in `RUALENS_VERSION` of
`.env`: to restore a backup of another release, install that release first, or restore in an empty folder. It lists
what it replaces and asks for confirmation; without a terminal, it needs `--yes`. Then it stops RuaLens, restores
the files and `.env`, recreates both databases with the passwords of the restored `.env`, restores the volumes,
starts RuaLens and waits until every service is ready. If a step fails, it lists the steps done and those not done.

Sign in, and check that the sources still connect: open **Sources** and run **Check now** on one of them.

Given an empty or missing folder with `--dir`, the restore creates a new installation there, for example on a new
server (see [Moving to a new server](/upgrade/new-server/)). It stops if Docker already has another RuaLens stack.

## Back up by hand

Without `install.sh`, run these commands in the `deploy` folder while the stack is running. They write everything
into a `backup` folder, which you then copy off the server:

```sh
mkdir -p backup
docker compose exec -T postgres pg_dump -U postgres -Fc rualens > backup/rualens.dump
docker compose exec -T postgres pg_dump -U postgres -Fc zitadel > backup/zitadel.dump
tar czf backup/deploy-files.tar.gz --exclude=./backup .
for v in zitadel-bootstrap caddy-data; do
  docker run --rm -v "rualens_$v:/data:ro" -v "$PWD/backup:/backup" alpine \
    tar czf "/backup/$v.tar.gz" -C /data .
done
```

`deploy-files.tar.gz` holds the whole `deploy` folder, `.env` and your own files included. The volume names start
with the Compose project name, `rualens` unless you set `COMPOSE_PROJECT_NAME`: `docker volume ls` lists them.

`pg_dump` takes a consistent snapshot without stopping RuaLens. Schedule the commands, for example with cron, and
keep several days of backups on another machine.

## Restore by hand

Restore on a stack with the same `.env` and the same RuaLens release as the backup.

Stop RuaLens and Zitadel, keeping only PostgreSQL running:

```sh
docker compose stop
docker compose up -d postgres
```

Replace both databases with the dumps. The roles `rualens` and `zitadel` already exist, created on the first start
of PostgreSQL with the passwords in `.env`:

```sh
for db in rualens zitadel; do
  docker compose exec -T postgres psql -U postgres -v ON_ERROR_STOP=1 \
    -c "DROP DATABASE $db WITH (FORCE)" -c "CREATE DATABASE $db OWNER $db"
  docker compose exec -T postgres pg_restore -U postgres -d $db --exit-on-error < backup/$db.dump
done
```

Restore the two volumes:

```sh
for v in zitadel-bootstrap caddy-data; do
  docker run --rm -v "rualens_$v:/data" -v "$PWD/backup:/backup:ro" alpine \
    sh -c "find /data -mindepth 1 -delete && tar xzf /backup/$v.tar.gz -C /data"
done
```

Then start the stack:

```sh
docker compose up -d
docker compose ps -a
```

`bootstrap` should exit with code 0. Sign in, and check that the sources still connect: open **Sources** and run
**Check now** on one of them.

## Test a restore

A backup you have never restored is a guess. Restore it from time to time on another machine, or on the same
server as a second stack.

On another machine with Docker, restore it in an empty folder:

```sh
curl -fsSLO https://github.com/rualens/rualens/releases/latest/download/install.sh
sh install.sh --restore rualens-backup-0.12.0-20261216-020000.tar.gz --dir ./rualens-test
```

Compare the domains and the latest reports with the running stack, then remove the test stack and its volumes with
`docker compose down -v`, in its folder.

On the same server, `install.sh` refuses to restore next to the running stack, which has the same Compose project
name. Restore by hand instead:

1. Extract the deploy bundle of the release of the backup into another folder (or clone the repository at that
   release and use its `deploy` folder). Extract the backup archive into a `backup` folder there, then extract its
   `deploy.tar.gz` (or `deploy-files.tar.gz`, taken by hand) over the folder.
2. In its `.env`, set another project name and other ports, so that the test stack uses its own containers and
   volumes and leaves the running one alone:

   ```sh
   COMPOSE_PROJECT_NAME=rualens-restore-test
   PROXY_HTTP_PORT=9080
   PROXY_HTTPS_PORT=9443
   RUALENS_ACTIONS_SUBNET=203.0.113.0/24
   ```

   `RUALENS_ACTIONS_SUBNET` must differ from the running stack's, `198.51.100.0/24` by default, or the second
   network does not start.
3. Check that `docker compose config` starts with `name: rualens-restore-test`: every command below acts on that
   project only. Run `docker compose create`, which creates the volumes, then follow
   [Restore by hand](#restore-by-hand) with `rualens-restore-test_` in place of `rualens_` in the volume names.
4. Compare the domains and the latest reports with the running stack, then remove the test stack and its volumes
   with `docker compose down -v`, in its own folder.

The test stack keeps the URLs of `.env`, so a browser reaches the running stack, not the test one. Check the restore
from the server instead, for example by counting the reports:

```sh
docker compose exec -T postgres psql -U postgres -d rualens -c "SELECT count(*) FROM aggregate_reports"
```

## Rotating the encryption key

`RUALENS_ENCRYPTION_KEY` encrypts the credentials of sources, DNS provider connections and notification channels, and
the secrets of the Instance page. Replace it when it may have leaked, or when someone who knew it leaves. In the
`deploy` folder, after a [backup](#back-up):

1. Stop the services that use the key:

   ```sh
   docker compose stop api worker scheduler
   ```

2. Generate a new key and check that every stored value opens with the current one, which changes nothing:

   ```sh
   NEW_KEY=$(openssl rand -base64 32)
   docker compose run --rm --no-deps api rotate-key --dry-run
   ```

3. Encrypt every value again with the new key. The command does it in one transaction and prints how many values of
   each kind it changed; if a value does not open with the current key, it stops and changes nothing.

   ```sh
   docker compose run --rm --no-deps -e RUALENS_NEW_ENCRYPTION_KEY="$NEW_KEY" api rotate-key
   ```

4. Set `RUALENS_ENCRYPTION_KEY` to the new key in `.env` (`echo "$NEW_KEY"` shows it), then start the stack again
   with `docker compose up -d`, and check that the sources still connect.

The new key goes only to the command, through `RUALENS_NEW_ENCRYPTION_KEY`, never as an argument. Keep the old
`.env` with the backups taken before the rotation: they need the old key.
