---
title: Reports
description: Aggregate, failure and TLS reports, their details, importing report
  files and exporting to CSV.
sidebar:
  order: 4
slug: 0.11/guide/reports
---

The **Reports** group of the sidebar holds the three kinds of reports receivers send. Each list follows the domain and
period menus at the top right. See [DMARC in five minutes](/0.11/getting-started/dmarc/) for what each kind contains.

## Aggregate reports

Daily summaries that receivers send to the `rua` address of your DMARC record: for each sending server, how many
messages it sent as your domain and how they fared.

![The Aggregate reports page with Export CSV and Import buttons, a filter box, the tabs All 430 and With failures 391, and a table of reports with period, domain, reporter, messages, failed messages and DMARC pass rate.](../../../../assets/guide/0.11/aggregate.png)

The list sorts by any column. **With failures** keeps the reports that have failing messages, and the filter box
searches by reporter. Open a report for its details:

![An aggregate report from Yahoo for lumenshop.example on Dec 11, 2026: 266 messages, 57.9% DMARC pass, 57 quarantined; the reporter, the published policy p=quarantine with pct=50, and the records with each source IP, its reverse DNS and network, approval status, messages, disposition, DKIM and SPF results and the identifiers.](../../../../assets/guide/0.11/aggregate-detail.png)

* **Reporter** and **Published policy**: who sent the report and the DMARC policy it saw for your domain.
* **Records**: one row per sending source, with its IP address, reverse DNS, country and network, whether an
  approved sender covers it, the number of messages, what the receiver did with them (the disposition), the DKIM and
  SPF results and the domains they were checked for. A receiver's **override** explains why it applied another
  disposition than your policy, such as `sampled_out` when `pct` is below 100.
* **View XML** shows the report as received, **Download** saves it. Both need the original report, kept as long as
  the [retention](/0.11/guide/settings/#data--privacy) of original reports allows.

## Failure reports

Per-message reports of DMARC failures, sent to the `ruf` address of your DMARC record. Few receivers send them, and
only when the record asks for them.

![The Failure reports page listing one report: arrival time, From "Lumen Outfitters" with the subject "Lumen Outfitters gift card - claim now", source IP 203.0.113.140, the domain, the verdict Spoofing, the failure DMARC and the delivery Rejected.](../../../../assets/guide/0.11/failure.png)

Each report gets a **verdict**, the same classification as on the dashboard:

| Verdict | Meaning |
| --- | --- |
| **Spoofing** | Sent from a server outside your approved senders and known providers, passing neither DKIM nor SPF. |
| **Misconfigured** | Sent by an approved sender or a known provider that does not authenticate as your domain. |
| **Forwarding** | Relayed by a forwarding service or mailing list. The original sender may be legitimate. |
| **Unverified** | Sent from a server RuaLens does not know, which authenticated as another domain. |

The **Delivery** column says what the receiver did with the message: rejected, sent to spam, delivered, blocked by
policy or not reported. The details of a report show the source, the message's addresses and subject, the
authentication results as the receiver recorded them and the original headers.

![A failure report: the verdict Spoofing with its explanation, the delivery Rejected, the source AS64505 203.0.113.140 Lotus VPS in Vietnam, the message's header from, envelope from, envelope to and subject, the failure details and the Authentication-Results header.](../../../../assets/guide/0.11/failure-detail.png)

Failure reports describe real messages, sometimes with personal data. Owners can have it redacted in
[Settings, Data & privacy](/0.11/guide/settings/#data--privacy).

## TLS reports

TLS reports (TLS-RPT) tell whether the servers delivering mail to your MX hosts could use TLS. Receivers send them to
the address in the `_smtp._tls` record of your domain.

![The TLS reports page: 51.9K sessions in 58 reports, 98.3% TLS success with 867 failed sessions, no MTA-STS policy applied, the TLS success rate per day, failures by result (STARTTLS not supported) and by MX host, and the list of reports.](../../../../assets/guide/0.11/tls.png)

The page sums up the sessions of the period, the success rate per day, and the failures by result and by MX host. A
failure such as **STARTTLS not supported** on one MX host points to a server to fix. The **MTA-STS sessions** figure
counts the sessions that applied your MTA-STS policy, if you publish one. Each report opens with its sessions,
policies and failures, and **View JSON** shows it as received.

## Importing reports

Reports usually arrive through a [source](/0.11/guide/sources/). To add report files you already have, choose **Import**
on the Aggregate reports page, or **Import files** on the Sources page.

![The Import reports dialog: DMARC XML, TLS report JSON, .gz, .zip or whole .eml messages, up to 50 files at a time, with a drop zone and a Choose files button.](../../../../assets/guide/0.11/import.png)

The dialog takes DMARC XML, TLS report JSON, `.gz` and `.zip` archives and whole `.eml` messages, up to 50 files at
a time. It lists the result of each file: **Imported**, **Already present** for a report RuaLens already has, or
**Invalid**. Domains are added when their first report arrives.

A file or an email may expand to 128 MiB and 1,000 entries or attachments across its nesting levels, such as a
`.zip` inside an email; beyond that it is refused as **Invalid** (changed in v0.11).

## Exporting to CSV

**Export CSV**, on the Aggregate and Failure reports pages and on the Senders page, downloads what the page shows,
with its filters, as a CSV file for a spreadsheet. The [API](/0.11/api/#csv-exports) gives the same data to scripts.
