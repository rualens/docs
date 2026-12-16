---
title: RuaLens variables
description: Every RUALENS_* environment variable read by the RuaLens
  containers, with its default.
sidebar:
  order: 2
slug: 0.11/configuration/variables
---

The `rualens-core` image runs the `api`, `worker`, `scheduler` and `bootstrap` services, which all read the
variables below. The **Compose** column tells where the Docker Compose stack takes each one from:

* **`.env`**: `compose.yml` passes the value set in `.env`, or the default when it is not set.
* **fixed**: `compose.yml` sets the value itself; change it only if you know why.
* **override**: `compose.yml` does not pass it. Set it in
  [`compose.override.yml`](/0.11/install/production/#settings-that-are-not-in-env) for `api`, `worker` and `scheduler`.

A number or a duration that cannot be read is ignored and the default applies, so check the value after a change.
Durations are written like `30s`, `15m` or `6h`. Booleans are `true` or `false`.

Variables marked **Instance page** can be left unset and changed by instance administrators in the
[Instance page](/0.11/guide/instance/) instead. When set, they win over the values saved there, and the page shows their
section read-only: see [Settings in the app or in the environment](/0.11/configuration/#settings-in-the-app-or-in-the-environment).

## Server

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_PUBLIC_URL` | `http://localhost:8080` | `.env` | URL of the web interface, used in links in emails, OAuth redirect URIs and the sign-in redirects. |
| `RUALENS_LISTEN_ADDR` | `:8000` | override | Address the API listens on, inside the container. The proxy and the health check expect the default. |
| `RUALENS_AUTO_MIGRATE` | `true` | override | Apply the database migrations when `api` starts. With `false`, run `rualens migrate` before starting a new release. |
| `RUALENS_ALLOW_ORG_CREATION` | `everyone` | `.env` | **Instance page.** Who can create organizations: `everyone`, `admins` (instance administrators only) or `nobody` (invitations only); `true` and `false` mean `everyone` and `nobody`. Users can always join an organization they are invited to. Changed in v0.8, which adds `admins` and `nobody`, and no longer sets `true` in `compose.yml`. |
| `RUALENS_REGISTRATION` | `open` | `.env` | **Instance page.** Who can sign up on the login page of the bundled Zitadel: `open`, `invited` (email addresses with a pending invitation, and identity provider users in a mapped group) or `closed`. See [Sign-up](/0.11/install/sign-in/#sign-up). Added in v0.8. |
| `RUALENS_ADMIN_EMAIL` | none | `.env` | The user who signs in with this email, verified, is always an [instance administrator](/0.11/guide/instance/#administrators), and can add others. The bundled Zitadel also creates its first user with it (see [First administrator](/0.11/configuration/env-file/#first-administrator)); with another OIDC provider, set it to the email of your account there. Added in v0.8. |
| `RUALENS_UPDATE_CHECK` | `true` | `.env` | Every hour, the scheduler reads the releases of RuaLens from `https://www.rualens.app/releases/v1.json`, so that instance administrators [hear of updates](/0.11/guide/instance/#updates) and of how urgent their security fixes are. The request carries no version and nothing that identifies the instance; the comparison happens in the instance. Set `false` on installations without internet access. Changed in v0.11, which checks every hour and reads the website instead of GitHub. |
| `RUALENS_SECURITY_NOTIFY_EMAILS` | none | `.env` | Comma-separated email addresses that receive an email about each [security release](/0.11/guide/instance/#security-update-emails) newer than the running version. When set, it replaces the choice made in the Administrators tab of the Instance page. Needs an email server. Added in v0.11. |
| `RUALENS_DEFAULT_LOCALE` | `en` | override | **Instance page.** Language of the emails sent to users and channels that have not chosen one: `en` or `it`. |
| `RUALENS_MAX_UPLOAD_MB` | `25` | override | **Instance page.** Largest report upload accepted through the interface and the API, in MB. |
| `RUALENS_LOG_LEVEL` | `info` | `.env` | `debug`, `info`, `warn` or `error`. |
| `RUALENS_LOG_FORMAT` | `json` | override | `json`, or `text` for logs easier to read in a terminal. |

## Database, queue and encryption

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_DATABASE_URL` | `postgres://rualens:rualens@localhost:5432/rualens?sslmode=disable` | fixed | PostgreSQL connection string. Compose builds it from `RUALENS_DB_PASSWORD`. |
| `RUALENS_REDIS_URL` | `redis://localhost:6379/0` | fixed | Valkey or Redis URL of the job queue. Compose points it at the `valkey` service. |
| `RUALENS_ENCRYPTION_KEY` | none | `.env` | 32 bytes, base64 encoded (`openssl rand -base64 32`). Encrypts the credentials of sources, DNS provider connections and notification channels, and the secrets of the Instance page. Required by `api` and `worker`. To change it, use [`rualens rotate-key`](/0.11/upgrade/backups/#rotating-the-encryption-key): setting another key alone makes the stored credentials unreadable. |
| `RUALENS_NEW_ENCRYPTION_KEY` | none | not set | Read by `rualens rotate-key` only: the key the stored credentials are sealed with again. Pass it to that command, never to the services. Added in v0.11. |

## Sign-in (OIDC)

RuaLens accepts the access tokens of one OpenID Connect provider: the bundled Zitadel, or another one with
`compose.external-idp.yml` (see [Sign-in](/0.11/install/sign-in/)).

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_OIDC_ISSUER` | none | fixed | Issuer URL of the provider. Compose sets `AUTH_PUBLIC_URL`; with `compose.external-idp.yml`, the value in `.env`. Required. |
| `RUALENS_OIDC_INTERNAL_URL` | none | fixed | Private address through which RuaLens reaches the issuer, such as `http://zitadel-api:8080`. Tokens still carry the public issuer. Empty with `compose.external-idp.yml`. |
| `RUALENS_OIDC_CLIENT_ID` | none | `.env` with `compose.external-idp.yml` | Client ID of the web interface, a public client using PKCE. With the bundled Zitadel, leave it empty: `bootstrap` creates the client and stores its ID in the database. |
| `RUALENS_OIDC_AUDIENCES` | none | `.env` with `compose.external-idp.yml` | Other audiences accepted in access tokens, separated by commas, in addition to the client ID. |
| `RUALENS_OIDC_SCOPES` | `openid profile email` | fixed; `.env` with `compose.external-idp.yml` | Scopes the web interface requests. Compose sets `openid profile email offline_access`. |
| `RUALENS_OIDC_TRUST_EMAIL` | `false` | `.env` with `compose.external-idp.yml` | Treat email addresses as verified when the provider does not send `email_verified`, as Entra ID does. |
| `RUALENS_OIDC_GROUPS_CLAIM` | `groups` | `.env` | Claim, or dotted path such as `realm_access.roles`, with the user's groups, used by the group role mappings of organizations. |

## Sign-in providers of the bundled Zitadel

Read by `bootstrap`, which creates the "Sign in with …" buttons on the login page and keeps them in step.
After a change, run `docker compose up -d bootstrap`. See
[Sign-in providers on the bundled Zitadel](/0.11/install/sign-in/#sign-in-providers-on-the-bundled-zitadel).

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_IDP_GOOGLE_CLIENT_ID` | none | `.env` | Google OAuth client. Setting it adds a Google button. |
| `RUALENS_IDP_GOOGLE_CLIENT_SECRET` | none | `.env` | Required with `RUALENS_IDP_GOOGLE_CLIENT_ID`. |
| `RUALENS_IDP_ENTRA_TENANT_ID` | none | `.env` | Entra ID tenant. Empty accepts any work or school account. |
| `RUALENS_IDP_ENTRA_CLIENT_ID` | none | `.env` | Entra ID app. Setting it adds a Microsoft button. |
| `RUALENS_IDP_ENTRA_CLIENT_SECRET` | none | `.env` | Required with `RUALENS_IDP_ENTRA_CLIENT_ID`. |
| `RUALENS_IDP_OIDC_NAME` | `Single sign-on` | `.env` | Label of the button of another OIDC provider. |
| `RUALENS_IDP_OIDC_ISSUER` | none | `.env` | Issuer of another OIDC provider, such as Keycloak, Okta or Authentik. |
| `RUALENS_IDP_OIDC_CLIENT_ID` | none | `.env` | Client of that provider. Setting it adds the button; requires the issuer and the secret. |
| `RUALENS_IDP_OIDC_CLIENT_SECRET` | none | `.env` | Required with `RUALENS_IDP_OIDC_CLIENT_ID`. |
| `RUALENS_IDP_OIDC_SCOPES` | `openid profile email` | `.env` | Scopes requested from that provider, separated by spaces. |
| `RUALENS_IDP_ONLY` | `false` | `.env` | Hide the username and password form when a provider is set. |
| `RUALENS_IDP_GROUPS_CLAIM` | `groups` | `.env` | Claim with the groups in the data the providers send to Zitadel, which forwards them to RuaLens for the group role mappings. |
| `RUALENS_ZITADEL_PAT_FILE` | none | fixed | File with the access token of Zitadel's bootstrap service user, written by Zitadel in the `zitadel-bootstrap` volume. Required by `bootstrap`. |
| `RUALENS_ZITADEL_ACTIONS_URL` | none | fixed | Address at which Zitadel calls the API to forward the groups of identity providers. |

## Mailbox connectors

**Instance page**, one section per provider: OAuth apps for the Gmail and Microsoft 365 sources. A connector is
offered only when its client ID and secret are set, here or in the Instance page. See [OAuth apps for Gmail and Microsoft 365](/0.11/install/mailbox-connectors/#oauth-apps-for-gmail-and-microsoft-365).

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_GOOGLE_CLIENT_ID` | none | `.env` | Google Cloud OAuth client (web application) for Gmail sources. |
| `RUALENS_GOOGLE_CLIENT_SECRET` | none | `.env` | Its secret. |
| `RUALENS_MICROSOFT_CLIENT_ID` | none | `.env` | Entra ID app for Microsoft 365 sources. |
| `RUALENS_MICROSOFT_CLIENT_SECRET` | none | `.env` | Its secret. |
| `RUALENS_MICROSOFT_TENANT` | `common` | `.env` | Directory (tenant) ID or domain of the app, or `common`, `organizations` or `consumers`. |

## IMAP sources

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_IMAP_ALLOW_PRIVATE` | `false` | `.env` | Allow [IMAP sources](/0.11/guide/sources/) to connect to private, loopback and link-local addresses, such as a mail server on the same network. Added in v0.11: before, IMAP sources connected to any address. |

## Email

**Instance page**: outgoing email for invitations, alert notifications and digests. While `RUALENS_SMTP_HOST` is
empty, the email server set in the Instance page is used, and email is off when there is none. See
[Email](/0.11/install/email/).

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_SMTP_HOST` | none | `.env` | SMTP server. |
| `RUALENS_SMTP_PORT` | `587`, `465` or `25` | `.env` | Port; the default follows `RUALENS_SMTP_TLS`. |
| `RUALENS_SMTP_TLS` | `starttls` | `.env` | `starttls`, `tls` (implicit TLS) or `none` (local relays only). |
| `RUALENS_SMTP_USERNAME` | none | `.env` | Username, when the server requires authentication. |
| `RUALENS_SMTP_PASSWORD` | none | `.env` | Password. |
| `RUALENS_SMTP_FROM` | none | `.env` | Sender address, with an optional display name: `RuaLens <dmarc@example.com>`. Required with `RUALENS_SMTP_HOST`. |

## Webhooks

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_WEBHOOK_ALLOW_PRIVATE` | `false` | `.env` | Allow webhook deliveries to private, loopback and link-local addresses, such as a receiver on the same network. While `false`, the other ranges that are not globally reachable, such as the documentation ranges, are refused too (changed in v0.11). |

## DNS providers

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_DNS_ALLOW_PRIVATE` | `false` | `.env` | Allow [DNS provider](/0.11/guide/dns-providers/) connections to private, loopback and link-local addresses, such as a BIND server or a control panel on the same network. While `false`, the other ranges that are not globally reachable are refused too (changed in v0.11). |

## Enrichment

Country and network of the sending servers, from databases in MaxMind DB format placed in `deploy/geoip`. See
[Country and network of senders](/0.11/install/scaling/#country-and-network-of-senders).

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_GEOIP_COUNTRY_DB` | none | `.env` | Path of the country database inside the container, such as `/geoip/dbip-country-lite.mmdb`. |
| `RUALENS_GEOIP_ASN_DB` | none | `.env` | Path of the network (ASN) database, such as `/geoip/dbip-asn-lite.mmdb`. |

## Jobs and intervals

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_WORKER_CONCURRENCY` | `10` | override | Jobs each worker runs at the same time. See [Scaling](/0.11/install/scaling/#scaling). |
| `RUALENS_SCHEDULER_INTERVAL` | `30s` | override | How often the scheduler looks for sources to check, alert rules to run, DNS checks and purges that are due. Each source keeps its own check interval. |
| `RUALENS_ALERT_INTERVAL` | `1h` | override | How often the alert rules of each organization run. At least `1m`. |
| `RUALENS_DNS_CHECK_INTERVAL` | `6h` | override | How often the DNS records of each domain are checked. At least `10m`. |

## Data retention

**Instance page**: how long a new organization keeps each kind of data, in days. Owners change it later in the
organization's settings, under **Data & privacy**. Unset keeps data 365 days; `0` keeps it forever. Parsed data is
kept at least 30 days and original payloads at least 1 day. Setting any of them takes the whole section from the
environment.

| Variable | Default | Compose | Description |
| --- | --- | --- | --- |
| `RUALENS_RETENTION_AGGREGATE_DAYS` | `365` | override | Aggregate and TLS reports, by the end of the period they cover. |
| `RUALENS_RETENTION_FORENSIC_DAYS` | `365` | override | Failure (forensic) reports, by arrival date. |
| `RUALENS_RETENTION_RAW_DAYS` | `365` | override | The original files of every kind of report. |
| `RUALENS_RETENTION_STATS_DAYS` | `365` | override | Daily statistics behind the charts and trends. |
| `RUALENS_RETENTION_AUDIT_DAYS` | `365` | override | Audit log, and the audit log of the instance. |
