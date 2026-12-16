---
title: Sign-in
description: Offer sign-in with Google, Microsoft or another provider, use Entra ID or Keycloak directly, and map identity provider groups to roles.
sidebar:
  order: 5
---

RuaLens signs users in with OpenID Connect. The stack includes [Zitadel](https://zitadel.com), which handles
accounts, passwords, MFA and passkeys out of the box, with login pages in the style of RuaLens. You can:

- keep Zitadel and add **"Sign in with Google, Microsoft or another provider"** buttons to its login page;
- or replace Zitadel with **your own OpenID Connect provider**, such as Entra ID or Keycloak.

Either way, organizations, roles and invitations are kept in RuaLens, and users are created on their first
sign-in.

## The login pages

The `zitadel-login` service runs the RuaLens login, `ghcr.io/rualens/rualens-login`: Zitadel's login pages,
restyled like RuaLens, for signing in and up, resetting a password, verifying an email address, and setting up and
using MFA (authenticator apps, security keys and passkeys). They follow the browser's language, in every language
Zitadel offers, and its light or dark theme. Authenticator apps list their codes under "RuaLens".

![The RuaLens login page: on the left the RuaLens logo, Welcome back!, an Email field with Back and Continue, the language and the theme; on the right a panel that presents RuaLens with a chart of DMARC results.](../../../assets/install/login.png)

The login image is built for one Zitadel release, which `compose.yml` pins, and is tagged like the other images with
`RUALENS_VERSION`. The emails Zitadel sends, such as email verification and password reset, and the Zitadel console
use the RuaLens colours and symbol as well: `bootstrap` sets them.

### Lockout and passwords

The sign-in page shows how many attempts were made out of those allowed, and that the account is locked once they are
used up. A locked account signs in again once an administrator unlocks it in the Zitadel console, at
`<AUTH_PUBLIC_URL>/ui/console`, or once its password is reset.

`bootstrap` sets these policies once, and only while they still have Zitadel's defaults: policies changed in the
Zitadel console are kept.

## Sign-up

Instance administrators choose who can create an account in [Instance → General](/guide/instance/#general), or with
`RUALENS_REGISTRATION` in `.env`:

| Sign-up | Who can create an account |
| --- | --- |
| Anyone (`open`, the default) | Anyone who reaches the login page. Without an invitation they land on the Welcome page, where they can create an organization if [organization creation](/guide/instance/#general) allows it. |
| Invited users only (`invited`) | Email addresses with a pending invitation, and the users of an identity provider whose groups include one a [group mapping](/guide/settings/#groups--tokens) gives a role. Others are told to ask for an invitation. |
| Nobody (`closed`) | Nobody: the login page offers no sign-up, and administrators create the accounts in the Zitadel console at `<AUTH_PUBLIC_URL>/ui/console`. |

Zitadel asks RuaLens before it creates an account through the login page, so the setting also covers the first
sign-in with Google, Microsoft or another provider. Accounts created in the Zitadel console are never refused, and
users who already have an account sign in as before. With [another OIDC provider](#using-another-oidc-provider), the
provider decides who has an account, and the setting has no effect.

## Sign-in providers on the bundled Zitadel

`bootstrap` creates the providers from the `RUALENS_IDP_*` variables in `.env`, and keeps them in sync. Register
`<AUTH_PUBLIC_URL>/idps/callback` as the redirect URI at each provider, for example
`https://auth.example.com/idps/callback`, then apply the change:

```sh
docker compose up -d bootstrap
```

Users are created on their first sign-in, and an existing user with the same email is linked to the provider.

| Provider | Setup |
|---|---|
| **Google** | In the [Google Cloud console](https://console.cloud.google.com/apis/credentials), create an OAuth client of type **Web application**. Set `RUALENS_IDP_GOOGLE_CLIENT_ID` and `RUALENS_IDP_GOOGLE_CLIENT_SECRET`. |
| **Microsoft (Entra ID)** | Create an app registration with a **Web** redirect URI and a client secret. Set `RUALENS_IDP_ENTRA_CLIENT_ID` and `RUALENS_IDP_ENTRA_CLIENT_SECRET`. Set `RUALENS_IDP_ENTRA_TENANT_ID` to admit only your tenant; when empty, any work or school account can sign in. |
| **Any OIDC provider** (Keycloak, Okta, Authentik…) | Create a confidential client. Set `RUALENS_IDP_OIDC_ISSUER`, `RUALENS_IDP_OIDC_CLIENT_ID`, `RUALENS_IDP_OIDC_CLIENT_SECRET` and the button label `RUALENS_IDP_OIDC_NAME`; `RUALENS_IDP_OIDC_SCOPES` if it needs other scopes than `openid profile email`. |

With `RUALENS_IDP_ONLY=true` the username and password form is hidden, so everyone signs in through a provider.
Sign in once with a provider account for the administrator first.

Removing a provider's variables takes it off the login page but keeps it in Zitadel, so linked accounts survive if
it comes back. Providers added by hand in the Zitadel console are left alone.

### A provider on your own network

Zitadel refuses to connect to private and loopback addresses. A provider on your network, such as a Keycloak on the
LAN, needs a shorter deny list in `compose.override.yml`, keeping the ranges you do not use:

```yaml
services:
  zitadel-api:
    environment:
      # Zitadel's default list without 10.0.0.0/8, where the provider runs.
      ZITADEL_HTTPCLIENT_DENYLIST: "localhost,0.0.0.0/8,100.64.0.0/10,127.0.0.0/8,169.254.0.0/16,172.16.0.0/12,192.168.0.0/16,198.18.0.0/15,::/128,::1/128,fc00::/7,fe80::/10"
```

## Using another OIDC provider

RuaLens works with any OpenID Connect provider that issues JWT access tokens: Entra ID, Keycloak, Authentik, Okta
and others. The stack then runs without Zitadel, and only needs the app's host name.

1. Install with `install.sh --external-idp --oidc-issuer <issuer URL> --oidc-client-id <client ID>` (or answer `n`
   when it asks about the bundled Zitadel), with `--admin-email` the email of your account at the provider. It
   writes `COMPOSE_FILE=compose.yml:compose.external-idp.yml`, the issuer, the client ID and the audiences of
   `--oidc-audiences` into `.env`. In an existing `.env`, uncomment that line and set the variables yourself.
2. Set the other variables below if you need them, and run `docker compose up -d`.

This needs Compose 2.24.4 or later. The Zitadel services and the auth site are disabled, and `AUTH_PUBLIC_URL` and
the `ZITADEL_*` settings are ignored. With `COMPOSE_FILE` set, append `compose.override.yml` to the list if you use
one.

| Variable | Value |
|---|---|
| `RUALENS_OIDC_ISSUER` | The issuer URL |
| `RUALENS_OIDC_CLIENT_ID` | A public client using PKCE, with the redirect URI `<RUALENS_PUBLIC_URL>/auth/callback` |
| `RUALENS_OIDC_AUDIENCES` | Extra accepted `aud` values, if the access token's audience is not the client id |
| `RUALENS_OIDC_SCOPES` | Scopes the web app requests, for example to get an access token for RuaLens |
| `RUALENS_OIDC_TRUST_EMAIL` | `true` if the provider only issues verified emails but does not send `email_verified` |

The web app may connect to any HTTPS origin, so a provider served over HTTPS needs nothing more. For a provider
served over plain HTTP, for example on a test network, add its URL to `RUALENS_CSP_CONNECT_SRC` of the `ui` service
in `compose.override.yml`.

The user's email and name are read from the access token and, when the provider accepts that token there, from its
userinfo endpoint. Invitations are matched on verified emails only.

Google cannot be used directly: its access tokens are opaque, so RuaLens cannot check that they were issued for it,
and a browser app cannot keep the client secret Google requires. Add Google to the bundled Zitadel instead, as
above.

### Entra ID

1. In the [Microsoft Entra admin center](https://entra.microsoft.com), create an app registration with a
   **Single-page application** redirect URI `<RUALENS_PUBLIC_URL>/auth/callback`.
2. Under **Expose an API**, set the Application ID URI (`api://<client id>`) and add a scope named `access`.
3. In the **Manifest**, set `"requestedAccessTokenVersion": 2`, so access tokens carry the same issuer as the
   discovery document.
4. Under **Token configuration**, add the optional claims `email` and `upn` to the access token.
5. Set:

   ```sh
   RUALENS_OIDC_ISSUER=https://login.microsoftonline.com/<tenant id>/v2.0
   RUALENS_OIDC_CLIENT_ID=<client id>
   RUALENS_OIDC_SCOPES="openid profile email offline_access api://<client id>/access"
   RUALENS_OIDC_TRUST_EMAIL=true
   ```

Entra ID does not send `email_verified`. With `RUALENS_OIDC_TRUST_EMAIL=true` the emails of your tenant are trusted,
which is right for a single-tenant app; leave it off when guests or other tenants can sign in.

### Keycloak

1. In your realm, create an OpenID Connect client with **Client authentication** off, **Standard flow** on and the
   PKCE method `S256`. Set the redirect URI to `<RUALENS_PUBLIC_URL>/auth/callback` and the web origin to
   `<RUALENS_PUBLIC_URL>`.
2. Access tokens get the audience `account` by default. Add an **Audience** mapper to the client's dedicated scope
   with the client itself as included audience, or set `RUALENS_OIDC_AUDIENCES=account`.
3. Set:

   ```sh
   RUALENS_OIDC_ISSUER=https://<keycloak host>/realms/<realm>
   RUALENS_OIDC_CLIENT_ID=<client id>
   ```

## Roles from groups

Organization owners can grant roles to the groups of the identity provider, under **Settings → Groups & tokens**:
every member of a mapped group becomes a member of the organization with the mapped role, and the highest role wins
when several groups are mapped.

- The groups are read from the `RUALENS_OIDC_GROUPS_CLAIM` claim (default `groups`) of the access token and of
  userinfo at sign-in, and again every hour while the user is active. A change to the mappings applies at once to
  everyone whose groups are known.
- The claim may be a list, a single string or an object whose keys are the groups (such as Zitadel's
  `urn:zitadel:iam:org:project:roles`). A dotted path reads nested claims, for example `realm_access.roles` for
  Keycloak realm roles.
- Memberships from mappings follow the groups: they are updated or removed when the groups change, and cannot be
  edited by hand. Manual memberships (the creator of an organization, accepted invitations) are never changed.
- The last owner of an organization is never removed or demoted by a mapping.

### Through the bundled Zitadel

The groups that Google, Microsoft or another provider sends at sign-in are forwarded to RuaLens automatically.
`bootstrap` installs Zitadel actions that send each external sign-in to the API, and RuaLens adds the groups of the
user's last external sign-in to the `groups` claim of the tokens Zitadel issues.

- `RUALENS_IDP_GROUPS_CLAIM` (default `groups`) names the claim the providers send the groups in; set up the
  providers as below.
- Zitadel reaches the API over an internal network in `198.51.100.0/24`, a range reserved for documentation that
  Zitadel does not refuse. Change it with `RUALENS_ACTIONS_SUBNET` if it clashes, for example with a second stack on
  the same host.
- Users who signed in before the actions were installed get their groups at their next sign-in.
- To see which claims a provider sends, set `RUALENS_LOG_LEVEL=debug` and look for `identity provider sign-in` in the
  API logs (`docker compose logs api`): it lists the claim names and how many groups were found.

### Entra ID groups

Under **Token configuration**, add a groups claim for the access token, and through the bundled Zitadel for the ID
token as well. Entra ID puts at most 200 groups in a token; beyond that it sends a reference instead, and RuaLens
keeps the user's memberships unchanged.

- Choose **Groups assigned to the application** and assign the relevant groups to the enterprise application to stay
  below the limit. Assigning groups needs Entra ID P1 or P2, and without assigned groups the claim is left out.
- Otherwise choose **Security groups**, or **All groups** for Microsoft 365 groups.
- The claim holds group object ids: map the ids, not the names.

### Keycloak groups

Add a **Group Membership** mapper to the client's dedicated scope with the token claim name `groups`, **Full group
path** off, and **Add to access token** and **Add to userinfo** on. To map realm roles instead, set
`RUALENS_OIDC_GROUPS_CLAIM=realm_access.roles`.
