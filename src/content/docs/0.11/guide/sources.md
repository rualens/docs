---
title: Sources
description: Connect the mailboxes that receive your reports, over IMAP, Gmail
  or Microsoft 365, or import report files.
sidebar:
  order: 7
slug: 0.11/guide/sources
---

A source is a mailbox that receives your DMARC and TLS reports: the address in the `rua` tag of your DMARC record and
in your TLS-RPT record. RuaLens checks it periodically, imports the reports it finds and handles the messages as you
choose. It only reads the mailbox: it never sends mail from it.

![The Sources page with Import files and Add source buttons, and one IMAP source, DMARC mailbox on imap.lumen-outfitters.example, Healthy: it reads the Inbox and moves messages to Inbox / DMARC / Processed, marks them as read, was checked 2 hours ago, is checked every 24 hours, has imported 2,307 reports for four domains, with Check now and Edit buttons.](../../../../assets/guide/0.11/sources.png)

Each source shows its state, the folder it reads and what happens to the messages, the last and next check, how many
reports it imported and the domains whose reports arrive there. **Check now** checks it right away. A source that
fails, for example because its password changed, shows the error and raises a
[Source failure](/0.11/guide/alerts/#alert-rules) alert after 24 hours by default.

## Adding a source

**Add source** offers the kinds of source the server is set up for:

| Kind | Connection |
| --- | --- |
| **IMAP mailbox** | Any mailbox with a username and password: the server, its port and security (TLS on 993, STARTTLS on 143), and the credentials. For Gmail with IMAP, use an app password. |
| **Gmail** | Sign in with Google and pick the label to read. |
| **Microsoft 365** | Sign in with Microsoft. Shared mailboxes work too. |

:::note[Changed in v0.11]
IMAP sources refuse mail servers on private, loopback and link-local addresses. For a mail server on the local
network, the administrator sets [`RUALENS_IMAP_ALLOW_PRIVATE`](/0.11/configuration/variables/#imap-sources) to `true`.
Messages larger than 64 MiB are skipped without being downloaded.
:::

Gmail and Microsoft 365 appear once the administrator has registered the OAuth apps (see
[Mailbox connectors](/0.11/install/mailbox-connectors/)). The passwords and tokens are stored encrypted.

![The Add source form for an IMAP mailbox: name, IMAP server, port and security, username, password; the domains whose reports arrive here; the folder to read and how often to check; and what to do with processed messages.](../../../../assets/guide/0.11/add-source.png)

The form then asks:

* **Domains**: the domains whose reports arrive in this mailbox. RuaLens detects them from the reports and from the
  `rua` addresses of the domains; add by hand those whose reports reach the mailbox through an alias or a forward, so
  they are not flagged as having no source.
* **Read reports from**: the folder (or label) to check. Only that folder is checked, not its subfolders.
* **Check every**: from 5 minutes to 24 hours. The first check starts right after saving.
* **What to do with processed messages**: delete them, mark them as read, or move the messages with reports to
  another folder; and delete the messages without reports, for a mailbox used only for reports. Deleting keeps the
  reports and their original files in RuaLens.

**Edit** changes these settings later, or pauses the source: a paused source is not checked, and its reports stay.
Deleting a source keeps the reports it imported.

## Importing files

**Import files** adds report files you already have, such as an archive of past reports: DMARC XML, TLS report JSON,
`.gz` and `.zip` archives, or whole `.eml` messages. See [Importing reports](/0.11/guide/reports/#importing-reports).
