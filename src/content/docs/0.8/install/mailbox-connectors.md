---
title: Mailbox connectors
description: Read DMARC reports from IMAP mailboxes, and register the OAuth apps
  for Gmail and Microsoft 365.
sidebar:
  order: 4
slug: 0.8/install/mailbox-connectors
---

A **source** is a mailbox that receives your reports. RuaLens checks each source on a schedule, once a day by
default, and imports the reports it finds. Users add sources in the app, under **Sources**; this page covers what the
server needs for each kind.

| Kind | Needs on the server |
|---|---|
| IMAP mailbox | Nothing: any mailbox with a username and password works |
| Gmail | An OAuth client in Google Cloud |
| Microsoft 365 | An app registration in Microsoft Entra ID |

A kind appears in the **Add source** options only when the server is set up for it.

## IMAP

An IMAP source needs the server, port and security (993 with TLS, or 143 with STARTTLS or, only on a trusted
network, none), the username and password, and the folder to read. For Gmail over IMAP, use an app password. The
password is encrypted in the database with `RUALENS_ENCRYPTION_KEY`, and never returned by the API.

Folder paths can always be separated with `/`, also on servers that separate folders with `.`, for example
`INBOX/DMARC/Processed`.

## OAuth apps for Gmail and Microsoft 365

The Gmail and Microsoft 365 connectors use the providers' APIs and sign in with OAuth, so the server needs an app
registered with each provider you want to offer. For each one:

* register `<RUALENS_PUBLIC_URL>/api/v1/oauth/callback` as the redirect URI, for example
  `https://dmarc.example.com/api/v1/oauth/callback`. **Instance → Mailbox apps** shows it, ready to copy;
* set the client ID and secret in **Instance → Mailbox apps**: the connector appears in **Add source** within 30
  seconds, without a restart. Or set them in `.env`, as shown below, and run `docker compose up -d`: the section of
  that provider then comes from the environment and is read-only in the app.

:::note[Changed in v0.8]
Before v0.8, the apps could only be set in `.env`.
:::

### Gmail

1. In the [Google Cloud console](https://console.cloud.google.com), create or pick a project and enable the
   **Gmail API**.
2. Under **Google Auth Platform → Branding/Audience**, configure the consent screen:
   * **Internal** if the mailboxes belong to your Google Workspace organization: no review and no token expiry;
   * **External** otherwise. While the app is in **Testing**, only the listed test users can connect, and Google
     revokes the authorization after 7 days, so sources must be reconnected every week. Publishing an app that uses
     the restricted `gmail.modify` scope requires Google's verification.
3. Under **Data access**, add the scope `https://www.googleapis.com/auth/gmail.modify`.
4. Under **Clients**, create an OAuth client of type **Web application** with the redirect URI
   `<RUALENS_PUBLIC_URL>/api/v1/oauth/callback`.
5. Enter the client ID and secret under **Google** in **Instance → Mailbox apps**, or set:

   ```sh
   RUALENS_GOOGLE_CLIENT_ID=<client id>
   RUALENS_GOOGLE_CLIENT_SECRET=<client secret>
   ```

A Gmail source reads one label, `INBOX` by default. To pick reports out of a busy mailbox, create a Gmail filter
that applies a label, such as `DMARC`, to messages sent to your `rua` address, and read that label. The label to
move reports to is created if missing: reports get it and lose the label they were read from.

### Microsoft 365

1. In the [Microsoft Entra admin center](https://entra.microsoft.com), open **App registrations → New
   registration**:
   * choose who can sign in: your organization only (single tenant) or any organization (multitenant);
   * add a **Web** redirect URI `<RUALENS_PUBLIC_URL>/api/v1/oauth/callback`.
2. Under **Certificates & secrets**, create a client secret. Note its value and its expiry date: sources stop
   syncing when it expires, until you set a new one.
3. Under **API permissions**, add the delegated Microsoft Graph permissions `offline_access`, `Mail.ReadWrite`,
   `User.Read` (to show the account a source is connected as) and, to read shared mailboxes,
   `Mail.ReadWrite.Shared`. Grant admin consent if your tenant requires it.
4. Enter the client ID, the secret and the tenant under **Microsoft 365** in **Instance → Mailbox apps**, or set:

   ```sh
   RUALENS_MICROSOFT_CLIENT_ID=<Application (client) ID>
   RUALENS_MICROSOFT_CLIENT_SECRET=<secret value>
   RUALENS_MICROSOFT_TENANT=<Directory (tenant) ID>   # or "organizations" for a multitenant app
   ```

When adding the source, leave the shared mailbox empty to read the mailbox of the account you sign in with, or
enter a shared mailbox that account has full access to. The folder is a path such as `Inbox/DMARC`; `Inbox` and the
other standard folders work whatever the mailbox's language. A folder to move processed messages to is created if
missing.

## What happens to the messages

The options are the same for every kind of source, under **After import** in the source form:

* **Move messages with reports to another folder** (or label): only messages that contain a report are moved.
* **Mark processed messages as read**: every message RuaLens has checked.
* **Delete messages without reports**: bounces, replies and newsletters in a mailbox used only for reports. Gmail
  moves them to the Trash, Microsoft 365 to Deleted Items; IMAP deletes them.
* **Delete processed messages**: keeps a dedicated mailbox empty. Every message RuaLens has read, with or without a
  report, is deleted once its reports are stored, never before, so a failed import leaves it in place for the next
  check. It replaces the options above.

A new source reads the inbox once a day, marks messages as read and moves reports to `Inbox/DMARC/Processed`.
A message with a report that cannot be read is never moved or deleted, so it can be inspected.

When a provider revokes the authorization (password change, consent withdrawn, expired token or secret), the source
shows an error and must be reconnected from the **Sources** page.
