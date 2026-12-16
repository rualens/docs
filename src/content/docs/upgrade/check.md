---
title: Checking an installation
description: Check the files, the settings, the images and the running stack of RuaLens with install.sh --check.
sidebar:
  order: 2
---

:::note[Added in v0.12]
`install.sh --check` is new in RuaLens 0.12.
:::

`install.sh --check` checks an installation against its release and checks the stack that runs, without changing
anything. Run it in the installation folder, where `install.sh` is, or give the folder with `--dir`:

```sh
./install.sh --check
```

Run it after editing `.env` or a Compose file, before an [upgrade](/upgrade/), and when something does not work. Each
check prints `✓` when it passes, or the problem and what to do about it. The check exits with 0 when everything
passes and with 1 when a check fails, so monitoring can run it, for example every day from cron.

## Files, settings and images

The first part compares the installation with the release in `RUALENS_VERSION` of `.env`. It downloads the signed
deploy bundle of that release and checks its signature, as `install.sh` does when installing; for releases before
0.12.0, which have no bundle, it reads the files of the release's tag on GitHub.

| Check | Fails when |
| --- | --- |
| Version | `RUALENS_VERSION` is not a release, such as `latest`, or the API runs another version than the one `.env` sets. |
| Files | A file of the release, such as `compose.yml` or `Caddyfile`, is missing or changed. Keep your changes in `compose.override.yml` and restore the file from the deploy bundle. Files of your own are not checked. |
| Settings | A setting of `.env.example` of the release is missing from `.env`, or `.env` sets a variable the release does not read, such as a misspelt one. |
| Compose | Compose is older than 2.24.4, or the Compose files, overrides included, change the image, the read-only root file system, the capabilities, `no-new-privileges` or the tmpfs mounts of a RuaLens service. |
| Images | An image of RuaLens that runs is not signed by the release workflow for that release, or was built or loaded on this machine. |

`--no-verify` skips the signatures of the bundle and of the images.

## Running stack

The second part checks the stack that runs:

| Check | Fails when |
| --- | --- |
| Containers | A service is not running or not healthy, or `bootstrap` has not completed. |
| Addresses | The app URL or the sign-in URL does not answer. |
| Certificates | The certificate of a name does not cover it, has expired, or expires within 14 days, or within 2 hours with `PROXY_TLS=internal`, whose certificates last 12 hours and are renewed by Caddy. |
| Sign-in | The API cannot read the OpenID configuration and the keys of the bundled Zitadel or of the external provider. |
| Database and queue | The API does not reach PostgreSQL, Valkey does not answer, or the database schema is older than the release's. |
| Disk | Docker's data has less than 10% free space. |

It warns, without failing, when a name does not resolve or resolves to an address that is not on this server, as
behind a load balancer; with `PROXY_TLS=external` it does not check the names.

`--files` runs only the first part, and `--stack` only the second, for example in a health check that runs every
few minutes:

```sh
./install.sh --check --stack
```

## Before an upgrade

`--target` adds what upgrading to a later release changes:

```sh
./install.sh --check --target 0.13.0
```

After the checks of the installation, it lists the settings of the new release that `.env` lacks, with their
default value, the files of the deploy folder that the release adds, changes or removes, and the
[upgrade pages](/upgrade/#before-you-start) to read. It changes nothing.

## Installations without install.sh

An installation from a clone has `install.sh` in its `deploy` folder from release 0.12.0 on. For an earlier release,
download the script of the latest release outside the clone, so that a later `git checkout` does not find it in the
way, and give it the `deploy` folder:

```sh
curl -fsSLO https://github.com/rualens/rualens/releases/latest/download/install.sh
sh install.sh --check --dir /path/to/rualens/deploy
```

It checks the installation against the files of the release's tag on GitHub.
