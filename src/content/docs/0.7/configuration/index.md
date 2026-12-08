---
title: Configuration
description: Where the settings of RuaLens live, how to change them, and the
  settings it stores by itself.
sidebar:
  order: 1
slug: 0.7/configuration
---

RuaLens is configured with environment variables. In the Docker Compose stack they come from three places:

* **`deploy/.env`**, written by `setup.sh`: the URLs, the certificates, the secrets, the image versions and the
  settings most installations change. See [The .env file](/0.7/configuration/env-file/).
* **`deploy/compose.yml`**, which passes the containers the values of `.env` and sets the internal addresses
  itself. Do not edit it: a checkout of a new release would conflict with your changes.
* **`deploy/compose.override.yml`**, a file of your own for the settings `compose.yml` does not pass, such as the
  default language, the retention of new organizations or the check intervals. See
  [Settings that are not in `.env`](/0.7/install/production/#settings-that-are-not-in-env).

[RuaLens variables](/0.7/configuration/variables/) lists every `RUALENS_*` variable with its default, and tells which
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

## Settings in the interface

Most settings belong to an organization and are changed in the interface, under **Settings**, by its owners and
admins (data retention by owners only): members and invitations, groups and API tokens, notifications, data
retention, the brand colour and logo, and the defaults of the pages. The variables only give the defaults of new
organizations, as the retention variables do.

## Settings RuaLens stores

`bootstrap` sets up the bundled Zitadel at every start of the stack: it creates or updates the RuaLens project and
its OIDC application, with the sign-in redirect URIs taken from `RUALENS_PUBLIC_URL`, the sign-in providers of the
`RUALENS_IDP_*` variables, and the actions that forward the groups of those providers. It records what it created
in the `settings` table of the `rualens` database:

| Key | Content |
| --- | --- |
| `oidc.client_id` | Client ID of the web interface in Zitadel, used when `RUALENS_OIDC_CLIENT_ID` is empty. |
| `oidc.project_id` | ID of the RuaLens project in Zitadel, accepted as an audience of access tokens. |
| `zitadel.idps` | IDs of the sign-in providers `bootstrap` manages, so that it updates them instead of creating new ones. |
| `zitadel.actions` | IDs and signing keys of the actions through which Zitadel forwards the groups of the providers. |
| `providers.version` | Written by the worker: version of the catalog of known providers the sending servers were matched with. A release with a new catalog matches them again. |

These values are not settings to edit: change the variables and restart `bootstrap`, which brings Zitadel and the
table in step. Changing `RUALENS_PUBLIC_URL`, for example, only needs `docker compose up -d`: `bootstrap` updates the
redirect URIs of the application.

The table moves with the database in a [backup](/0.7/upgrade/backups/). A provider removed from the variables stays
recorded, so that adding it back later does not create a duplicate in Zitadel.
