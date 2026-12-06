---
title: Production with HTTPS
description: Run RuaLens on a server with HTTPS, pinned image versions and your own settings.
sidebar:
  order: 2
---

## 1. Get the stack

On the server, clone the repository at the release you want to run, and create `.env`:

```sh
git clone --branch v0.6.1 https://github.com/rualens/rualens.git
cd rualens/deploy
./setup.sh
```

`setup.sh` writes `.env` with random secrets and prints the administrator's password. It never overwrites an
existing `.env`.

:::caution[Keep `.env` safe]
`.env` holds `RUALENS_ENCRYPTION_KEY`, which encrypts the mailbox credentials stored in the database, and
`ZITADEL_MASTERKEY`, which encrypts Zitadel's secrets. Neither can be recovered: back up `.env` together with the
database (see [Backups](/upgrade/)). Never change `ZITADEL_MASTERKEY` after the first start.
:::

## 2. Set the URLs

Point two DNS names at the server, for example `dmarc.example.com` and `auth.example.com`, and set them in `.env`:

```sh
RUALENS_PUBLIC_URL=https://dmarc.example.com
AUTH_PUBLIC_URL=https://auth.example.com
PROXY_HTTP_PORT=80
PROXY_HTTPS_PORT=443
ZITADEL_DOMAIN=auth.example.com
ZITADEL_EXTERNALPORT=443
ZITADEL_EXTERNALSECURE=true
ZITADEL_PUBLIC_SCHEME=https
RUALENS_ADMIN_EMAIL=you@example.com
```

- `PROXY_HTTPS_PORT` must be the port of the URLs: 443 when they have none. Plain HTTP on `PROXY_HTTP_PORT`
  redirects to HTTPS.
- `ZITADEL_DOMAIN` must be the host of `AUTH_PUBLIC_URL`. It is fixed when Zitadel first starts: changing the host
  name later makes Zitadel answer "Instance not found". Switching an existing stack from HTTP to HTTPS on the same
  host names only needs the settings above: `bootstrap` moves the existing users to the new issuer URL, so they keep
  their organizations.
- `RUALENS_ADMIN_EMAIL` and `RUALENS_ADMIN_PASSWORD` create the first administrator when Zitadel first starts.
  Changing them later has no effect; manage users in the Zitadel console at `<AUTH_PUBLIC_URL>/ui/console`.

## 3. Choose the certificates

`PROXY_TLS` tells Caddy where the certificates come from:

| `PROXY_TLS` | Certificates |
|---|---|
| `auto` (default) | Caddy obtains and renews them from Let's Encrypt. The names must be public and ports 80 or 443 reachable from the internet. |
| `internal` | Signed by a local certificate authority that Caddy creates and keeps in the `caddy-data` volume. For internal networks and testing: browsers warn until you trust its root certificate. |
| `custom` | Your own certificate: put the full chain in `deploy/certs/cert.pem` and the key in `deploy/certs/key.pem`. It must cover both host names (several names or a wildcard). After renewing it, run `docker compose restart proxy`. |

### Trust the local authority

With `internal`, export Caddy's root certificate and install it on the devices that open RuaLens:

```sh
docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt rualens-root.crt
# macOS:
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain rualens-root.crt
```

On Windows, import it into "Trusted Root Certification Authorities"; on Linux, copy it to
`/usr/local/share/ca-certificates/` and run `update-ca-certificates`. The root stays the same as long as the
`caddy-data` volume is kept.

### Try HTTPS on your computer

Use `https://localhost:8443` and `https://auth.localhost:8443` with `PROXY_HTTPS_PORT=8443`,
`ZITADEL_EXTERNALPORT=8443`, `ZITADEL_EXTERNALSECURE=true`, `ZITADEL_PUBLIC_SCHEME=https` and `PROXY_TLS=internal`.

## 4. Pin the image version

`.env` ends with the image versions. Set `RUALENS_VERSION` to the release you cloned, so that a restart never
pulls a newer release by surprise:

```sh
RUALENS_VERSION=0.6.1
ZITADEL_VERSION=v4.19.5
```

Images are tagged with the full version (`0.6.1`), the minor version (`0.6`, which follows its patch releases) and
`latest`. See [Upgrading](/upgrade/) before changing it.

## 5. Start

```sh
docker compose up -d
docker compose ps -a
```

Every service should be running, and `bootstrap` should have exited with code 0. Open `RUALENS_PUBLIC_URL` and sign
in with the administrator's email and password.

To let only invited users in, set `RUALENS_ALLOW_ORG_CREATION=false` once you have created your organization:
users without an organization then see a page asking them to get an invitation.

## Settings that are not in `.env`

`compose.yml` passes the containers the settings most installations need. The others, such as the default
language, data retention defaults, the worker's concurrency or the check intervals, are set in a
`compose.override.yml` next to `compose.yml`, which Compose loads by itself:

```yaml
# deploy/compose.override.yml
x-settings: &settings
  RUALENS_DEFAULT_LOCALE: it
  RUALENS_RETENTION_AGGREGATE_DAYS: "730"
  RUALENS_WORKER_CONCURRENCY: "20"

services:
  api:
    environment: *settings
  worker:
    environment: *settings
  scheduler:
    environment: *settings
```

Then run `docker compose up -d`. The [configuration reference](/configuration/) lists every setting.

If `.env` sets `COMPOSE_FILE` (as with [another OIDC provider](/install/sign-in/#using-another-oidc-provider)),
Compose no longer loads `compose.override.yml` by itself: append it to the list, for example
`COMPOSE_FILE=compose.yml:compose.external-idp.yml:compose.override.yml`.

## Behind an existing reverse proxy

If another reverse proxy (nginx, Traefik, a load balancer) already receives HTTPS for the server, keep the
`https://` URLs in `.env`, with `ZITADEL_EXTERNALSECURE=true` and `ZITADEL_EXTERNALPORT=443`.

:::caution[Known issue in 0.6]
Forwarding plain HTTP to the `proxy` service does not work in RuaLens 0.6: with `https://` URLs, Caddy answers
plain HTTP with a redirect to HTTPS, so the requests loop. This is tracked in
[rualens/rualens#247](https://github.com/rualens/rualens/issues/247). Until it is fixed, forward HTTPS to Caddy
as below.
:::

1. Set `PROXY_TLS=internal`, so Caddy serves both host names with certificates from its local authority, and
   `PROXY_HTTPS_PORT=443`.
2. When your proxy runs on the same host and already listens on 443, publish Caddy's HTTPS port on a local port
   instead, in `compose.override.yml` (this needs Compose 2.24.4 or later):

   ```yaml
   services:
     proxy:
       ports: !override
         - "127.0.0.1:8443:443"
   ```

3. In your proxy, forward both host names to `https://127.0.0.1:8443` (or the server running RuaLens), keeping the
   original `Host` header and sending it as TLS server name. Trust Caddy's root certificate (see
   [Trust the local authority](#trust-the-local-authority)) or turn off certificate verification for this hop only.

For example with nginx, for both server names:

```nginx
location / {
    proxy_pass https://127.0.0.1:8443;
    proxy_set_header Host $host;
    proxy_ssl_server_name on;
    proxy_ssl_name $host;
    proxy_ssl_trusted_certificate /etc/nginx/rualens-root.crt;
    proxy_ssl_verify on;
    proxy_http_version 1.1;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto https;
}
```

## Backups

All the data is in PostgreSQL, in the `rualens` and `zitadel` databases. Back up both, together with `.env`:

```sh
docker compose exec -T postgres pg_dump -U postgres -Fc rualens > rualens.dump
docker compose exec -T postgres pg_dump -U postgres -Fc zitadel > zitadel.dump
```

[Upgrade and backup](/upgrade/) explains what to back up, how to restore and how to test a restore.
