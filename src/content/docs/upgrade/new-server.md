---
title: Moving to a new server
description: Move RuaLens to another server with its data, users and certificates.
sidebar:
  order: 4
---

Moving RuaLens is a [backup](/upgrade/backups/#back-up) on the old server and a
[restore](/upgrade/backups/#restore) on the new one, with the same release and the same `.env`.

1. Prepare the new server as in [Requirements](/install/), with Docker and Compose.
2. On the old server, stop RuaLens so that no report arrives during the move, keeping PostgreSQL running, and take a
   backup in the installation folder:

   ```sh
   docker compose stop api worker scheduler
   ./install.sh --backup ~/rualens-move
   ```

   Copy the archive it wrote to the new server.
3. On the new server, download the install script and restore the backup into a new folder:

   ```sh
   curl -fsSLO https://github.com/rualens/rualens/releases/latest/download/install.sh
   sh install.sh --restore rualens-backup-0.12.0-20261216-020000.tar.gz --dir /opt/rualens
   ```

   The folder must be empty or missing. The restore puts back the files of the old installation folder, `.env`
   included, creates the databases and the volumes, and starts RuaLens with the images of the backup's release. Do
   not install RuaLens first: an installation creates new secrets, and the backup only works with the `.env` it was
   taken with.
4. Point the DNS names of `RUALENS_PUBLIC_URL` and `AUTH_PUBLIC_URL` at the new server. With `PROXY_TLS=auto`, Caddy
   reuses the restored certificates and renews them once the names resolve to the new server.
5. Check that you can sign in, that the domains and reports are there and that the sources connect, and run
   `./install.sh --check` in the new folder. Then remove the old stack with `docker compose down -v` on the old
   server.

Moving to another release at the same time is two steps: move with the release you run, then
[upgrade](/upgrade/) on the new server.

## Without install.sh

With a backup taken [by hand](/upgrade/backups/#back-up-by-hand):

1. On the new server, clone the same release and extract your `deploy` folder over the cloned one:

   ```sh
   git clone --branch v0.12.0 https://github.com/rualens/rualens.git
   cd rualens/deploy
   tar xzf /path/to/backup/deploy-files.tar.gz
   mv /path/to/backup .
   ```

   Do not run `install.sh`: it would create new secrets.
2. Create the containers and volumes without starting them, then follow
   [Restore by hand](/upgrade/backups/#restore-by-hand):

   ```sh
   docker compose create
   ```
