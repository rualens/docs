---
title: Email
description: Connect RuaLens to an SMTP server for invitations, alerts and the
  weekly digest.
sidebar:
  order: 3
slug: 0.8/install/email
---

RuaLens sends email through an SMTP server you provide: invitations to new members, alert notifications and the
weekly digest. Without an SMTP server these features are off, and invited users see their invitation only when they
sign in.

## In the app

:::note[Added in v0.8]
Before v0.8, the server could only be set in `.env`, as described [below](#in-env).
:::

An [instance administrator](/0.8/guide/instance/) sets the server in **Instance → Email**: host, port (automatic follows
the encryption), encryption, username and password, and the sender. **Send test email** sends a message to your own
address, so check it before relying on it. The API and the worker use a saved server within 30 seconds, without a
restart. **Reset** removes the saved settings, which turns email off.

## In `.env`

Set the server in `.env` instead to keep it out of the app, for example when it is managed with the rest of the
server's configuration. While `RUALENS_SMTP_HOST` is set, the variables below win over the settings saved in the app,
and **Instance → Email** shows them read-only, without the password.

```sh
RUALENS_SMTP_HOST=smtp.example.com
RUALENS_SMTP_PORT=587
RUALENS_SMTP_USERNAME=dmarc@example.com
RUALENS_SMTP_PASSWORD=...
RUALENS_SMTP_FROM="RuaLens <dmarc@example.com>"
RUALENS_SMTP_TLS=starttls
```

| Setting | Values |
|---|---|
| `RUALENS_SMTP_TLS` | `starttls` (default, port 587), `tls` for implicit TLS (port 465), or `none` (port 25) for local relays and test servers such as Mailpit |
| `RUALENS_SMTP_PORT` | Leave empty for the default port of the TLS mode |
| `RUALENS_SMTP_USERNAME`, `RUALENS_SMTP_PASSWORD` | PLAIN authentication; leave empty for none. Credentials are only sent over TLS or to `localhost` |
| `RUALENS_SMTP_FROM` | The sender, with an optional name. Required with `RUALENS_SMTP_HOST` |

Apply the change and send a test email, from the Instance page or with:

```sh
docker compose up -d
docker compose exec worker rualens send-test-email you@example.com
```

The command prints `test email sent to you@example.com` when the server accepted the message. Emails are sent by the
worker, which retries them while the server is unavailable.

## Language

Invitations are written in the inviter's language. Alerts and digests use the language set on each email channel,
in **Settings → Notifications**. Emails to users who have not chosen a language, and channels without one, use
the email language of [Instance → General](/0.8/guide/instance/#general) (English by default; RuaLens ships English and
Italian), or `RUALENS_DEFAULT_LOCALE` when it is set in
[`compose.override.yml`](/0.8/install/production/#settings-that-are-not-in-env).

## Deliverability

RuaLens mail is ordinary transactional mail: send it from a domain whose SPF and DKIM cover your SMTP server, as
you would for any other application. RuaLens will report on it like on any other sender.
