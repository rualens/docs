---
title: What is RuaLens
description: RuaLens collects the DMARC reports mailbox providers send about
  your domains and shows who sends mail as you, and whether it passes.
sidebar:
  label: What is RuaLens
  order: 1
slug: 0.10/getting-started
---

RuaLens is an open-source DMARC report analyzer that you host yourself. Mailbox providers such as Gmail, Outlook.com
and Yahoo send daily reports about the mail they receive from your domains. RuaLens collects those reports, from a
mailbox or from files, and turns them into dashboards that answer three questions:

* **Who sends mail as my domains?** Every server and service seen by receivers, grouped by provider, such as Google
  Workspace, Microsoft 365, Amazon SES or Mailchimp, by reverse DNS or by network.
* **Does that mail pass?** The DMARC, DKIM and SPF results of each sender, with the likely cause of each failure:
  a misconfigured sender of yours, forwarding, or spoofing.
* **What should I fix to reach `p=reject`?** Plain-language explanations with the DNS records to publish, checks of
  your DMARC, SPF, DKIM, MTA-STS and BIMI records, and a guided rollout from `p=none` to `p=reject`.

You can try it on the [live demo](https://demo.rualens.app) without installing anything.

## Who it is for

* **Domain owners and IT teams** who want to move their domains to an enforcing DMARC policy without blocking their
  own mail.
* **Managed service providers and agencies** who look after the domains of several customers: each customer is an
  organization with its own domains, sources and members.
* **Anyone who prefers to keep reports in house.** Reports name the servers and, in failure reports, the messages
  that send as your domains. With RuaLens they stay on your server.

## Features

| Area | What RuaLens does |
|---|---|
| Ingestion | Reads reports from IMAP, Gmail and Microsoft 365 mailboxes, or from uploaded files: XML, `.gz`, `.zip` or whole emails |
| Reports | Aggregate (`rua`), failure (`ruf`) and SMTP TLS reports, with every record and the original file |
| Senders | Groups senders by known provider, approves the legitimate ones and explains why the others fail |
| DNS | Checks DMARC, SPF (with the lookup count and include tree), DKIM, MTA-STS, TLS-RPT and BIMI, and keeps a history of changes |
| Policy | Guides each domain from `p=none` through `quarantine` to `reject`, and says when it is ready for the next step |
| Alerts | New failing senders, pass rate drops, missing reports, DNS changes and TLS failures, by email or webhook, plus a weekly digest |
| Teams | Organizations with owner, admin and viewer roles, invitations, single sign-on, role mapping from groups, API tokens and an audit log |
| Privacy | Data retention per organization and redaction of personal data in failure reports |

RuaLens is licensed under the [AGPL-3.0](https://github.com/rualens/rualens/blob/main/LICENSE) and runs with Docker
Compose. Until version 1.0, minor releases may contain breaking changes: read the
[changelog](https://github.com/rualens/rualens/blob/main/CHANGELOG.md) before upgrading.

## Next steps

* New to DMARC? Read the [primer](/0.10/getting-started/dmarc/) first.
* See [how RuaLens works](/0.10/getting-started/how-it-works/).
* Run it on your computer with the [quick start](/0.10/getting-started/quick-start/).
