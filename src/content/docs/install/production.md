---
title: Production with HTTPS
description: Install RuaLens on a server with install.sh, with HTTPS, pinned image versions and your own settings.
sidebar:
  order: 2
---

## 1. Install

:::note[Added in v0.12]
`install.sh` is new in RuaLens 0.12. It replaces `setup.sh`, which only runs it and is removed in RuaLens 0.13.
:::

On the server, download the install script and run it:

```sh
curl -fsSLO https://github.com/rualens/rualens/releases/latest/download/install.sh
sh install.sh
```

It asks for what it needs, with a default in brackets that Enter accepts:

1. The installation folder, `./rualens` by default.
2. Whether RuaLens runs on this computer only (answer `n` on a server), then the app URL, such as
   `https://dmarc.example.com`.
3. Whether to sign in with the bundled Zitadel, and its URL, `auth.` followed by the app's domain by default; answer
   `n` for [another OIDC provider](/install/sign-in/#using-another-oidc-provider), and give its issuer and client ID.
4. Where the certificates come from (see [Choose the certificates](#3-choose-the-certificates)): `auto`, `custom`
   with the files of your certificate and its key, `external` with the port the proxy in front forwards to, or
   `internal`.
5. The administrator's email, the release to install (the latest by default), whether to verify the signatures, and
   whether to start RuaLens.

It then shows what it is about to do and asks for confirmation. Before writing anything, it checks:

- Linux or macOS on x86-64 or ARM64, with `curl`, `openssl`, `tar` and `sha256sum` or `shasum`;
- Docker running, usable by this user, with Compose 2.24.4 or later;
- no other RuaLens stack in Docker: Compose names every stack `rualens`, so a second one would share the first one's
  containers and data;
- the ports free, and, with `custom`, a certificate that covers both names, is not expired and matches its key.

It warns when a DNS name does not resolve, or resolves to an address that is not on this server. Then it downloads
the deploy bundle of the release, `rualens-deploy-X.Y.Z.tar.gz`, checks its signature and its files (see
[Verify the script and the bundle](#verify-the-script-and-the-bundle)), writes `.env` with random secrets, readable
by its owner only, downloads the images and checks their signatures, starts the stack and waits until every service
is healthy. It ends with the URL, the administrator's email and a generated password, which is also in `.env` as
`RUALENS_ADMIN_PASSWORD`: change it after signing in. If it stops before starting the stack, it removes what it
wrote.

Without a terminal, as in a provisioning script, it asks nothing: give the answers as options. It lists the options
it misses, exits with 2 and writes nothing. For example:

```sh
sh install.sh --yes --dir /opt/rualens --url https://dmarc.example.com --admin-email you@example.com
```

`--yes` accepts the defaults of the options not given: the sign-in URL `https://auth.example.com`, certificates from
Let's Encrypt, the latest release. `sh install.sh --help` lists every option, among them `--version` for another
release, `--tls`, `--cert` and `--key` for the certificates, `--external-idp` with `--oidc-issuer` and
`--oidc-client-id`, `--admin-password`, and `--no-start` to write the files without starting the stack.

The installation folder holds the files of the release (`compose.yml`, `Caddyfile`, `install.sh` and the others),
`VERSION`, the `MANIFEST` of their checksums, and `.env`. Leave the files of the release as they are, and keep your
own settings in `.env` and in files of your own such as `compose.override.yml`: [`install.sh --check`](/upgrade/check/)
reports a changed file, and an upgrade replaces them.

:::caution[Keep `.env` safe]
`.env` holds `RUALENS_ENCRYPTION_KEY`, which encrypts the mailbox credentials stored in the database, and
`ZITADEL_MASTERKEY`, which encrypts Zitadel's secrets. Neither can be recovered: back up `.env` together with the
database (see [Backups and restore](/upgrade/backups/)). Never change `ZITADEL_MASTERKEY` after the first start.
:::

### Verify the script and the bundle

The release workflow signs `install.sh` and the deploy bundle with [cosign](https://docs.sigstore.dev/cosign/)
keyless signing, from RuaLens 0.12.0. `install.sh` checks the bundle's signature itself, with cosign 3 or later when
it is installed or else with its image, then checks every file of the bundle against its `MANIFEST`; `--no-verify`
skips both, which is meant for a bundle built from a clone, not for a release.

To check the script before running it, download it with its signature and the bundle from the release, and verify
them with cosign 3 or later:

```sh
v=0.12.0
for f in install.sh rualens-deploy-$v.tar.gz; do
  curl -fsSLO "https://github.com/rualens/rualens/releases/download/v$v/$f"
  curl -fsSLO "https://github.com/rualens/rualens/releases/download/v$v/$f.sigstore.json"
  cosign verify-blob "$f" --bundle "$f.sigstore.json" \
    --certificate-identity "https://github.com/rualens/rualens/.github/workflows/release.yml@refs/tags/v$v" \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com
done
sh install.sh --bundle rualens-deploy-$v.tar.gz
```

Each file should print `Verified OK`. Without cosign installed, run it from its image instead: replace `cosign` with
`docker run --rm -v "$PWD:/w" -w /w ghcr.io/sigstore/cosign/cosign:v3.0.2`. `--bundle` installs from the downloaded
bundle instead of downloading it again; its signature is read from the `.sigstore.json` file next to it.

### From a clone

The script also runs in the `deploy` folder of a clone, and installs there, with the clone's files:

```sh
git clone --branch v0.12.0 https://github.com/rualens/rualens.git
cd rualens/deploy
./install.sh
```

An installation from a clone is upgraded with `git checkout` (see [Upgrading](/upgrade/)). Neither `install.sh` nor
an earlier `setup.sh` overwrites an existing `.env`.

## 2. Set the URLs

Point two DNS names at the server, for example `dmarc.example.com` and `auth.example.com`, before installing.
`install.sh` writes the settings below into `.env` from the URLs it is given; set them by hand to change an
installation, or when writing `.env` yourself:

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
  host names, or from a test port such as `:8080` to the final one, only needs the settings above: `bootstrap` moves
  the existing users to the new issuer URL, so they keep their organizations, and points Zitadel to the login pages
  at the new URL.
- `RUALENS_ADMIN_EMAIL` and `RUALENS_ADMIN_PASSWORD` create the first administrator when Zitadel first starts.
  Changing them later does not change that user; manage users in the Zitadel console at
  `<AUTH_PUBLIC_URL>/ui/console`. The user with the verified email `RUALENS_ADMIN_EMAIL` is always an
  [instance administrator](/guide/instance/) of RuaLens.

## 3. Choose the certificates

`PROXY_TLS` tells Caddy where the certificates come from:

| `PROXY_TLS` | Certificates |
|---|---|
| `auto` (default) | Caddy obtains and renews them from Let's Encrypt. The names must be public and ports 80 or 443 reachable from the internet. |
| `internal` | Signed by a local certificate authority that Caddy creates and keeps in the `caddy-data` volume. For internal networks and testing: browsers warn until you trust its root certificate. |
| `custom` | Your own certificate: put the full chain in `deploy/certs/cert.pem` and the key in `deploy/certs/key.pem`. It must cover both host names (several names or a wildcard). After renewing it, run `docker compose restart proxy`. |
| `external` | None: another reverse proxy in front terminates TLS (see [Behind an existing reverse proxy](#behind-an-existing-reverse-proxy)). |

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

### Post-quantum key exchange

With `auto`, `internal` and `custom`, Caddy offers the hybrid post-quantum key exchange X25519MLKEM768 on both host
names, and browsers that support it (current Chrome, Edge, Firefox and Safari) use it, so that traffic recorded
today stays protected against decryption by a future quantum computer. The certificates stay classical (ECDSA or
RSA): browsers do not accept post-quantum certificates yet.

RuaLens offers the same key exchange when it connects to mailboxes, SMTP servers, the Google and Microsoft APIs and
webhook endpoints, and uses it whenever the server supports it.

With `external`, the proxy in front chooses the key exchange (see
[Behind an existing reverse proxy](#behind-an-existing-reverse-proxy)).

## 4. Pin the image version

`.env` ends with the image versions. `install.sh` sets `RUALENS_VERSION` to the release it installs, so that a
restart never pulls a newer release by surprise. Written by hand, set it to the release you cloned:

```sh
RUALENS_VERSION=0.12.0
```

Images are tagged with the full version (`0.12.0`), the minor version (`0.12`, which follows its patch releases) and
`latest`. The Zitadel version is set by `compose.yml` of each release, as the login pages are built for it. See [Upgrading](/upgrade/) before changing it.

### Verify the images

The images of RuaLens 0.11.0 and later are signed with [cosign](https://docs.sigstore.dev/cosign/) and carry a build
provenance attestation. `install.sh` checks the signatures of the RuaLens images before starting them, and
[`install.sh --check`](/upgrade/check/) those of the images that run; the commands below do it by hand. It checks that the images were built by the release workflow of the RuaLens repository, from
the tag of the release, and not altered since. It needs cosign 3 or later, which finds the signatures that cosign 2
does not. With `RUALENS_VERSION=0.12.0`:

```sh
for image in rualens-core rualens-ui rualens-login; do
  cosign verify "ghcr.io/rualens/$image:0.12.0" \
    --certificate-identity "https://github.com/rualens/rualens/.github/workflows/release.yml@refs/tags/v0.12.0" \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com > /dev/null \
    && echo "$image: verified"
done
```

Each image should print `verified`; for any other image, cosign answers `no signatures found` or that the identity
does not match. Without cosign installed, run it from its image instead: replace `cosign` with
`docker run --rm ghcr.io/sigstore/cosign/cosign:v3.0.2`.

The provenance names the workflow, the tag and the commit each architecture was built from:

```sh
docker buildx imagetools inspect ghcr.io/rualens/rualens-core:0.12.0 --format '{{ json .Provenance }}' \
  | jq -r 'to_entries[] | .key + " " + .value.SLSA.buildDefinition.internalParameters.github_workflow_ref
      + " " + .value.SLSA.buildDefinition.internalParameters.github_workflow_sha'
```

```txt
linux/amd64 rualens/rualens/.github/workflows/release.yml@refs/tags/v0.12.0 f4a7ef6d3f0ad61ffc5101df559db54f8bc19418
linux/arm64 rualens/rualens/.github/workflows/release.yml@refs/tags/v0.12.0 f4a7ef6d3f0ad61ffc5101df559db54f8bc19418
```

The commit should be the one the tag points to, which `git ls-remote https://github.com/rualens/rualens.git
'refs/tags/v0.12.0^{}'` shows.

## 5. Start

`install.sh` starts the stack unless it was given `--no-start`. To start it yourself, in the installation folder:

```sh
docker compose up -d
docker compose ps -a
```

Every service should be running, and `bootstrap` should have exited with code 0. Open `RUALENS_PUBLIC_URL` and sign
in with the administrator's email and password. `./install.sh --check` checks the whole installation: see
[Checking an installation](/upgrade/check/).

Once you have created your organization, choose who else can create organizations in the
[Instance page](/guide/instance/#general): everyone, instance administrators only, or nobody, so that only invited
users get in. Users without an organization then see a page asking them to get an invitation.

## Settings that are not in `.env`

`compose.yml` passes the containers the settings most installations need, and instance administrators set the email
server, the mailbox apps, organization creation, the default language, the retention of new organizations and the
upload size in the [Instance page](/guide/instance/). The others, such as the worker's concurrency or the check
intervals, are set in a `compose.override.yml` next to `compose.yml`, which Compose loads by itself:

```yaml
# deploy/compose.override.yml
x-settings: &settings
  RUALENS_WORKER_CONCURRENCY: "20"
  RUALENS_DNS_CHECK_INTERVAL: 12h

services:
  api:
    environment: *settings
  worker:
    environment: *settings
  scheduler:
    environment: *settings
```

Then run `docker compose up -d`. [RuaLens variables](/configuration/variables/) lists every setting. A setting of
the Instance page can also be set this way: its section of the page then becomes read-only (see
[Settings in the app or in the environment](/configuration/#settings-in-the-app-or-in-the-environment)).

The RuaLens containers run without capabilities, with `no-new-privileges` and a read-only root file system: they
write only to their volumes and to tmpfs mounts (`/tmp` for `api`, `worker`, `scheduler` and `bootstrap`; `/data` and
`/config` for `ui`; `/tmp` and `/app/apps/login/.next/cache` for `zitadel-login`). An override that adds a path a
container writes to, such as a file mounted for writing, needs a volume or a tmpfs mount for it.

If `.env` sets `COMPOSE_FILE` (as with [another OIDC provider](/install/sign-in/#using-another-oidc-provider)),
Compose no longer loads `compose.override.yml` by itself: append it to the list, for example
`COMPOSE_FILE=compose.yml:compose.external-idp.yml:compose.override.yml`.

## Behind an existing reverse proxy

When another reverse proxy (nginx, Traefik, a load balancer) already holds port 443, let it terminate TLS and forward
plain HTTP to RuaLens. In `.env`, keep the `https://` URLs and set:

```sh
RUALENS_PUBLIC_URL=https://dmarc.example.com
AUTH_PUBLIC_URL=https://auth.example.com
PROXY_TLS=external
PROXY_HTTP_PORT=8080
ZITADEL_DOMAIN=auth.example.com
ZITADEL_EXTERNALPORT=443
ZITADEL_EXTERNALSECURE=true
ZITADEL_PUBLIC_SCHEME=https
```

With `PROXY_TLS=external`, the `proxy` service serves both host names over plain HTTP on `PROXY_HTTP_PORT`, without
redirecting to HTTPS, while the URLs keep `https://`. Configure the proxy in front to:

- forward both host names to `PROXY_HTTP_PORT` of the server running RuaLens, keeping the original `Host` header;
- set `X-Forwarded-Proto: https` and `X-Forwarded-For`;
- allow HTTP/1.1 upgrades and long requests: uploading report archives can take a while;
- send `Strict-Transport-Security`, for example `max-age=31536000`. On HTTPS sites the `proxy` service sends it
  itself, but with `PROXY_TLS=external` it only sees plain HTTP.

RuaLens trusts the `X-Forwarded-*` headers only from private networks. If the proxy reaches RuaLens from another
address, list its addresses or CIDR ranges, separated by spaces, in `PROXY_TRUSTED_PROXIES`.

:::caution
Only the proxy in front may reach `PROXY_HTTP_PORT`: it serves RuaLens without TLS. Block it in the firewall, or,
when the proxy runs on the same server, publish it on the loopback address only, in `compose.override.yml` (this
needs Compose 2.24.4 or later):

```yaml
services:
  proxy:
    ports: !override
      - "127.0.0.1:8080:8080"
```
:::

For example with nginx on the same server, for both host names (the certificate must cover both):

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

server {
    listen 80;
    server_name dmarc.example.com auth.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name dmarc.example.com auth.example.com;
    ssl_certificate     /etc/ssl/rualens/fullchain.pem;
    ssl_certificate_key /etc/ssl/rualens/privkey.pem;

    client_max_body_size 100m;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_read_timeout 300s;
        add_header Strict-Transport-Security "max-age=31536000" always;
        proxy_send_timeout 300s;
    }
}
```

The proxy in front also decides whether browsers get the
[post-quantum key exchange](#post-quantum-key-exchange): nginx built with OpenSSL 3.5 or later offers it by default,
older versions do not.

## Backups

The data is in PostgreSQL, in the `rualens` and `zitadel` databases. Back them up together with `.env` and the
`zitadel-bootstrap` and `caddy-data` volumes. `./install.sh --backup DIR` writes all of them into one archive:
[Backups and restore](/upgrade/backups/) explains how to schedule it, how to restore and how to test a restore.
