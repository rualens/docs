---
title: Installation
description: Requirements and an overview of installing RuaLens on a server with Docker Compose.
sidebar:
  label: Overview and requirements
  order: 1
---

RuaLens ships as a Docker Compose stack in the
[`deploy/`](https://github.com/rualens/rualens/tree/main/deploy) folder of its repository, published with each
release as a signed deploy bundle. `install.sh` downloads it, writes the `.env` file and starts the stack. The same
stack runs on a laptop for a trial and on a server in production: what changes is the `.env` file.

To try RuaLens on your computer first, follow the [quick start](/getting-started/quick-start/).

## Requirements

| | Minimum | Recommended |
|---|---|---|
| CPU | 1 vCPU | 2 vCPU |
| Memory | 1 GB | 2 GB or more |
| Disk | 5 GB | 20 GB, more for many domains or a long retention |
| Software | Docker Engine with Compose 2.24.4 or later, `curl`, `openssl`, `tar` | |

The whole stack uses about 400 MB of memory when idle; the images take about 1.3 GB of disk. The database grows with
the number of sending IP addresses and days kept, not with the number of messages: a year of reports for a handful
of domains takes a few hundred megabytes. Data older than a year is deleted by default, see
[data retention](/configuration/variables/#data-retention).

Linux on x86-64 or ARM64 is the usual choice; the images are published for both.

### DNS names

With the bundled sign-in service (Zitadel), RuaLens answers on two host names, both pointing to the server:

| Name | Example | Serves |
|---|---|---|
| App | `dmarc.example.com` | The web app and the API |
| Auth | `auth.example.com` | Sign-in: login page, accounts, OpenID Connect |

With [another OpenID Connect provider](/install/sign-in/#using-another-oidc-provider) instead of Zitadel, only the
app name is needed.

### Ports

| Port | Use |
|---|---|
| 443 (TCP and UDP) | HTTPS, set with `PROXY_HTTPS_PORT` |
| 80 | Redirect to HTTPS and Let's Encrypt challenges, set with `PROXY_HTTP_PORT` |

Outgoing connections: the mailboxes' servers (IMAP on 993, or the Gmail and Microsoft Graph APIs over HTTPS), DNS,
your SMTP server, webhook receivers, Let's Encrypt and the container registries (`ghcr.io`, Docker Hub).

## What gets installed

| Service | Image |
|---|---|
| `api`, `worker`, `scheduler`, `bootstrap` | `ghcr.io/rualens/rualens-core` |
| `ui` | `ghcr.io/rualens/rualens-ui` |
| `proxy` | `caddy` |
| `postgres` | `postgres:17-alpine` |
| `valkey` | `valkey/valkey` |
| `zitadel-api` | `ghcr.io/zitadel/zitadel` |
| `zitadel-login` | `ghcr.io/rualens/rualens-login`: the sign-in, sign-up, password reset and MFA pages of Zitadel, in the RuaLens style |

The `api` applies the database migrations when it starts. `bootstrap` runs once at each `docker compose up`: it
configures sign-in in Zitadel (the RuaLens app and the sign-in providers), then exits. See [How RuaLens works](/getting-started/how-it-works/) for what each service does.

## Steps

1. [Production with HTTPS](/install/production/): `install.sh`, host names, certificates, image versions and extra
   settings.
2. [Email](/install/email/): an SMTP server for invitations, alerts and the weekly digest.
3. [Mailbox connectors](/install/mailbox-connectors/): IMAP, and the OAuth apps for Gmail and Microsoft 365.
4. [Sign-in](/install/sign-in/): Google, Microsoft or another provider, and roles from groups.
5. [Scaling and enrichment](/install/scaling/): more workers, and country and network of sending servers.

Then set up [backups](/upgrade/backups/), and check the installation from time to time with
[`install.sh --check`](/upgrade/check/).
