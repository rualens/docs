---
title: Moving to a new server
description: Move RuaLens to another server with its data, users and certificates.
sidebar:
  order: 3
slug: 0.11/upgrade/new-server
---

Moving RuaLens is a [backup](/0.11/upgrade/backups/#back-up) on the old server and a
[restore](/0.11/upgrade/backups/#restore) on the new one, with the same release and the same `.env`.

1. Prepare the new server as in [Requirements](/0.11/install/), with Docker, Compose and `git`.

2. On the old server, check the release you run in `RUALENS_VERSION` of `.env`, stop RuaLens so that no report
   arrives during the move, and take a backup:

   ```sh
   docker compose stop api worker scheduler
   ```

   Then run the commands of [Back up](/0.11/upgrade/backups/#back-up), and copy the `backup` folder to the new server.

3. On the new server, clone the same release and extract your `deploy` folder over the cloned one:

   ```sh
   git clone --branch v0.11.0 https://github.com/rualens/rualens.git
   cd rualens/deploy
   tar xzf /path/to/backup/deploy-files.tar.gz
   mv /path/to/backup .
   ```

   Do not run `setup.sh`: it would create new secrets, and the backup only works with the `.env` it was taken with.

4. Create the containers and volumes without starting them, then follow [Restore](/0.11/upgrade/backups/#restore):

   ```sh
   docker compose create
   ```

5. Point the DNS names of `RUALENS_PUBLIC_URL` and `AUTH_PUBLIC_URL` at the new server. With `PROXY_TLS=auto`, Caddy
   reuses the restored certificates and renews them once the names resolve to the new server.

6. Check that you can sign in, that the domains and reports are there and that the sources connect, then remove the
   old stack with `docker compose down -v` on the old server.

Moving to another release at the same time is two steps: move with the release you run, then
[upgrade](/0.11/upgrade/) on the new server.
