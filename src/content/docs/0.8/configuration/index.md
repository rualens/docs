---
title: Configuration
description: Where the settings of RuaLens live, how to change them, and the
  settings it stores by itself.
sidebar:
  order: 1
slug: 0.8/configuration
---

RuaLens is configured with environment variables, and instance administrators change some settings in the app (see
[below](#settings-in-the-app-or-in-the-environment)). In the Docker Compose stack the variables come from three
places:

* **`deploy/.env`**, written by `setup.sh`: the URLs, the certificates, the secrets, the image versions and the
  settings most installations change. See [The .env file](/0.8/configuration/env-file/).
* **`deploy/compose.yml`**, which passes the containers the values of `.env` and sets the internal addresses
  itself. Do not edit it: a checkout of a new release would conflict with your changes.
* **`deploy/compose.override.yml`**, a file of your own for the settings `compose.yml` does not pass, such as the
  worker's concurrency or the check intervals. See
  [Settings that are not in `.env`](/0.8/install/production/#settings-that-are-not-in-env).

[RuaLens variables](/0.8/configuration/variables/) lists every `RUALENS_*` variable with its default, and tells which
of the three places sets it.

## Applying a change

Run `docker compose up -d` in the `deploy` folder after changing `.env` or `compose.override.yml`. Compose
recreates the containers whose settings changed and leaves the others running. Many wrong values stop the
container with a message such as `config: RUALENS_SMTP_FROM must be an email address`, which `docker compose logs`
shows; a number or a duration that cannot be read falls back to its default instead.

To check the values a container receives, without starting anything:

```sh
docker compose config api
```

Settings of the sign-in providers of the bundled Zitadel are applied by `bootstrap`, which runs once at each start
of the stack: after changing them, run `docker compose up -d bootstrap`.

## Settings in the app or in the environment

:::note[Added in v0.8]
Before v0.8, these settings were read from the environment only, and changing them needed a restart.
:::

Instance administrators set the settings every organization shares in the [Instance page](/0.8/guide/instance/). Each
section of the page can instead come from the environment: while one of its variables below is set, the whole
section takes its values from the environment, any value saved in the app is ignored, and the page shows the section
read-only, with secrets hidden. Unset the variables and run `docker compose up -d` to manage the section in the app
again.

| Section | Variables that lock it | Other variables of the section |
| --- | --- | --- |
| [Organization creation](/0.8/guide/instance/#general) | `RUALENS_ALLOW_ORG_CREATION` | |
| [Sign-up](/0.8/guide/instance/#general) | `RUALENS_REGISTRATION` | |
| [Email language](/0.8/guide/instance/#general) | `RUALENS_DEFAULT_LOCALE` | |
| [Retention of new organizations](/0.8/guide/instance/#general) | any `RUALENS_RETENTION_*_DAYS` | the other `RUALENS_RETENTION_*_DAYS`, which keep their default when unset |
| [Uploads](/0.8/guide/instance/#general) | `RUALENS_MAX_UPLOAD_MB` | |
| [Email server](/0.8/guide/instance/#email) | `RUALENS_SMTP_HOST` | `RUALENS_SMTP_PORT`, `RUALENS_SMTP_TLS`, `RUALENS_SMTP_USERNAME`, `RUALENS_SMTP_PASSWORD`, `RUALENS_SMTP_FROM` |
| [Google app](/0.8/guide/instance/#mailbox-apps) | `RUALENS_GOOGLE_CLIENT_ID` | `RUALENS_GOOGLE_CLIENT_SECRET` |
| [Microsoft 365 app](/0.8/guide/instance/#mailbox-apps) | `RUALENS_MICROSOFT_CLIENT_ID` | `RUALENS_MICROSOFT_CLIENT_SECRET`, `RUALENS_MICROSOFT_TENANT` |

Settings saved in the app are stored in the `instance_settings` table of the `rualens` database, with the SMTP
password and the client secrets encrypted with `RUALENS_ENCRYPTION_KEY`. The API and the worker read them again
within 30 seconds of a change, without a restart.

## Settings of an organization

Most settings belong to an organization and are changed in the interface, under **Settings**, by its owners and
admins (data retention by owners only): members and invitations, groups and API tokens, notifications, data
retention, the brand colour and logo, and the defaults of the pages. The instance settings only give the defaults of
new organizations, as the retention of new organizations does.

## Settings RuaLens stores

`bootstrap` sets up the bundled Zitadel at every start of the stack: it creates or updates the RuaLens project and
its OIDC application, with the sign-in redirect URIs taken from `RUALENS_PUBLIC_URL`, the address of the login pages,
the sign-in providers of the `RUALENS_IDP_*` variables, the actions that forward the groups of those providers, and
the RuaLens colours and symbol of Zitadel's emails and console. It records what it created
in the `settings` table of the `rualens` database:

| Key | Content |
| --- | --- |
| `oidc.client_id` | Client ID of the web interface in Zitadel, used when `RUALENS_OIDC_CLIENT_ID` is empty. |
| `oidc.project_id` | ID of the RuaLens project in Zitadel, accepted as an audience of access tokens. |
| `zitadel.idps` | IDs of the sign-in providers `bootstrap` manages, so that it updates them instead of creating new ones. |
| `zitadel.actions` | IDs and signing keys of the actions through which Zitadel forwards the groups of the providers and asks RuaLens whether a new account may be created, and the ID of the login's service user. |
| `zitadel.branding` | Version of the RuaLens colours and symbol last applied to Zitadel's emails and console, so that `bootstrap` applies them again only when a release changes them. Added in v0.8. |
| `providers.version` | Written by the worker: version of the catalog of known providers the sending servers were matched with. A release with a new catalog matches them again. |

These values are not settings to edit: change the variables and restart `bootstrap`, which brings Zitadel and the
table in step. Changing `RUALENS_PUBLIC_URL`, for example, only needs `docker compose up -d`: `bootstrap` updates the
redirect URIs of the application.

The table moves with the database in a [backup](/0.8/upgrade/backups/). A provider removed from the variables stays
recorded, so that adding it back later does not create a duplicate in Zitadel.
