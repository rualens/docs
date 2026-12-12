---
title: Domains
description: The domains of an organization, their DNS checks, SPF analysis, DNS
  history and the policy rollout from none to reject.
sidebar:
  order: 5
slug: 0.9/guide/domains
---

## The domain list

Domains are added on their own when their first report arrives. Add one ahead of time with **Add domain** to check
its DNS records before any report comes in.

![The Domains page with Add in bulk and Add domain buttons, a search box and five domains, each with its DMARC policy, pass rate, a trend line, messages over 30 days, the time of the last report and a status: Healthy for lumen-outfitters.example and lumenshop.example, Low pass rate for lumen-events.example and lumen.example, No recent reports for lumen-travel.example, which has had none yet.](../../../../assets/guide/0.9/domains.png)

Each row shows the published policy, the DMARC pass rate with its trend, the messages of the last 30 days, the last
report and a status: **Healthy**, **Low pass rate**, **No recent reports** or **No connected source**, when no
source receives the domain's reports. Deleting a domain, from its menu, deletes its reports as well.

## Adding domains in bulk

:::note[Added in v0.9]
Adding domains in bulk is new in RuaLens 0.9.
:::

**Add in bulk**, next to **Add domain**, adds up to 1,000 domains at once. Paste the names, one per line, or choose a
CSV or text file, whose first column is read. Lines that are not domain names are listed first, marked **Invalid** or
**Repeated**; domains the organization already has are marked **Already there**.

![The Add domains in bulk dialog with five pasted lines, among them lumenshop.example, which the organization already has, and "not a domain"; the report address dmarc@lumen-outfitters.example, the option to publish the DMARC records through the connected DNS providers turned on, and the Add 5 domains button.](../../../../assets/guide/0.9/domains-bulk.png)

Give the **Report address (rua)**, the address of a mailbox a [source](/0.9/guide/sources/) reads, to have RuaLens list
the records each domain needs: its DMARC record and, when the address is on another domain, the
`_report._dmarc` record that lets that domain receive the reports. With **Publish the DMARC records through the
connected DNS providers** turned on, RuaLens publishes them through the [DNS providers](/0.9/guide/dns-providers/) that
serve the zones:

* a domain without a DMARC record gets `v=DMARC1; p=none; rua=mailto:…`;
* a domain with one keeps its record and its policy, with the address added to its `rua` tag;
* the authorization record is published when a connection serves the zone of the report address.

Each record shows what happened: **Created**, **Updated**, **Already published**, **Failed** with the error, or
**Publish by hand** when no connection serves its zone; copy those to your DNS.

## A domain

A domain's page starts with five cards, one per DNS check, and the buttons to open the dashboard on this domain and
to run **Check DNS** now. RuaLens checks the DNS records of every domain every six hours by default.

| Card | What it checks |
| --- | --- |
| **DMARC** | The record exists and is valid, its policy and alignment, and whether a source reads the `rua` address. |
| **SPF** | The number of DNS lookups, out of the 10 receivers allow, the void lookups and how the record ends. |
| **DKIM** | The keys of the selectors seen in reports, and their strength. |
| **MTA-STS** | Whether inbound TLS is enforced, with MTA-STS and TLS-RPT. |
| **BIMI** | Whether a logo is published for inboxes that show one; it needs `p=quarantine` or `p=reject`. |

The tabs below hold the details: **Overview**, **DNS records**, **Senders**, **Reports** and **History**.

### Waiting for the first report

:::note[Added in v0.9]
The onboarding of a new domain is new in RuaLens 0.9.
:::

Until its first aggregate report arrives, a domain's page shows the steps that bring it in, each done, pending or with
the problem to fix:

| Step | Done when |
| --- | --- |
| **DMARC record published** | One valid DMARC record is published at `_dmarc.<domain>`. |
| **Reports sent to a mailbox RuaLens reads** | The `rua` tag holds the address of a mailbox a source reads. |
| **External destinations accept the reports** | Every `rua` address on another domain is authorized by a `_report._dmarc` record of that domain. |
| **A source fetches the reports** | An enabled source receives the domain's reports and its last check succeeded. |
| **First aggregate report received** | A report has arrived. |

![The overview of lumen-travel.example, added on Dec 8, 2026 with no report yet: the card Waiting for the first report, marked No report after 3 days, with DMARC record published, reports sent to dmarc@lumen-outfitters.example, external destinations accepting the reports and the source DMARC mailbox done, and First aggregate report received still pending; below, the policy rollout at monitor.](../../../../assets/guide/0.9/domain-onboarding.png)

Receivers send aggregate reports once a day, so the first one usually arrives within two days of publishing the DMARC
record. When none has come some days after the domain was added, the card says so and the
[First report missing](/0.9/guide/alerts/#alert-rules) alert lists the likely causes.

### Overview

![The overview of lumenshop.example: the five DNS cards (DMARC OK, SPF 2/10, DKIM 2 keys, MTA-STS and BIMI not set up), the tabs, and the policy rollout at step 3 of 5, Quarantine 50% since Nov 21, 2026, not ready yet: one blocker, 784 failing messages from senders that look legitimate but are not approved, and the record to publish for quarantine 100% with Apply and Copy buttons.](../../../../assets/guide/0.9/domain-overview.png)

The overview shows the [policy rollout](#policy-rollout), the domain's figures and pass rates over the period, where
dashed vertical lines mark DNS changes, and the **findings**: every problem or note the DNS checks found, marked
**warning** or **info**. A domain that no source receives reports for gets a box to add the mailbox its `rua`
address points to, or to link the domain to an existing source.

### DNS records

The records as published, looked up live, each with a **Copy** button and its findings:

![The DNS records tab of lumen-outfitters.example: the five DNS cards, a line saying that the records are in the zone lumen-outfitters.example connected through Demo DNS, then the DMARC record v=DMARC1; p=reject with rua and ruf addresses, and a table explaining each tag with its value and meaning.](../../../../assets/guide/0.9/domain-dns.png)

* **DMARC**: every tag with its value, its default when absent, and its meaning. RuaLens also checks that the report
  addresses accept the reports: a `rua` or `ruf` address on another domain needs that domain to publish a
  `_report._dmarc` authorization record, or receivers do not send the reports.
* **SPF**: the record and the tree of its includes, with the DNS lookups each one costs. Receivers stop evaluating
  SPF after 10 lookups and treat the result as an error, so the tree shows where they go.
* **DKIM**: the keys of the selectors seen in reports of the last 90 days, with their type and size. A selector that
  reports do not show yet can be added by hand under the list.
* **MTA-STS and TLS-RPT**: the records, and a summary of the TLS reports of the domain. RuaLens says when TLS reports
  go to an address no source reads.
* **BIMI**: the record and, when one is published, the logo and its checks.

### Applying a suggested fix

:::note[Added in v0.9]
Applying a fix through a DNS provider is new in RuaLens 0.9.
:::

Many findings come with the record that fixes them: a missing or broken DMARC record, an SPF record with a missing or
permissive `all` or a repeated include, a TLS-RPT record sending reports to the DMARC report address, a new MTA-STS id, or the authorization
record of an external report destination. When a connected [DNS provider](/0.9/guide/dns-providers/) serves the record's zone, owners and admins see
**Apply** next to it.

**Apply** shows the record as it is published and as it will be, and the connection and zone that will change. RuaLens
checks the domain again before showing it, and **Apply the change** changes only that record: other TXT records at the
same name stay as they are, and RuaLens refuses the change when the record changed at the provider in the meantime.
The change shows at once in the domain's [History](#history) and in the audit log. DNS resolvers may keep returning the
old record until its TTL expires, so the checks can show it for a while.

![The Apply dialog for the TXT record of lumen-travel.example: the published SPF record v=spf1 include:\_spf.google.com and the new one ending with ~all, changed through the Demo DNS connection in the zone lumen-travel.example, with the Cancel and Apply the change buttons.](../../../../assets/guide/0.9/dns-fix.png)

![The SPF lookups of lumen-outfitters.example: 6 of 10 DNS lookups and 0 of 2 void lookups, and the tree of the record's includes, from \_spf.google.com with its three netblocks to sendgrid.net and mail.zendesk.com, each with its record and its lookups; below, the DKIM keys with a warning for a 1,024-bit key.](../../../../assets/guide/0.9/domain-spf.png)

### Senders and Reports

The **Senders** tab lists the services and servers sending as this domain, as on the [Senders](/0.9/guide/senders/)
page. The **Reports** tab lists its aggregate reports, the latest first.

### History

Every change the periodic checks found in the DMARC, SPF, DKIM, MTA-STS, TLS-RPT and BIMI records, with the old and
the new value. The **DNS record change** [alert rule](/0.9/guide/alerts/#alert-rules) notifies these changes.

![The History tab of lumenshop.example: the DMARC record changed on Nov 21, 2026 from p=none to p=quarantine; pct=50, and the first values seen of the DMARC, DKIM, BIMI, TLS-RPT, MTA-STS and SPF records.](../../../../assets/guide/0.9/domain-history.png)

## Policy rollout

DMARC protects a domain only once its policy asks receivers to quarantine or reject failing mail. Moving there too
fast blocks your own mail, so RuaLens moves each domain through five steps:

| Step | Policy |
| --- | --- |
| Monitor | `p=none` |
| Quarantine 25% | `p=quarantine; pct=25` |
| Quarantine 50% | `p=quarantine; pct=50` |
| Quarantine 100% | `p=quarantine` |
| Reject | `p=reject` |

The rollout card shows the current step and since when, and whether the domain is ready for the next one. A domain is
ready when, over the last 30 days:

* the approved senders pass DMARC for at least 98% of their mail;
* failing mail from senders that look legitimate but are not approved stays below 1% of the messages;
* the current policy has applied long enough for reports to show its effect.

Until then, **Before the next step** lists what blocks it, with a link to fix it, usually on the
[Senders](/0.9/guide/senders/) page. When the domain is ready, the card gives the DMARC record to publish for the next
step. Publish it at your DNS provider: the rollout moves on after the next DNS check finds it. The
**Ready for the next policy step** alert rule tells you when a domain is ready.

When a connected [DNS provider](/0.9/guide/dns-providers/) serves the domain's zone, **Apply** publishes the next step's
record after you confirm, as for a [suggested fix](#applying-a-suggested-fix), and the time at the new step counts from
then. A step the domain is not ready for needs a second confirmation, **Apply it anyway**, after the list of what still
blocks it.

![The Apply dialog for the next policy step of lumen-events.example: the record at \_dmarc.lumen-events.example moves from p=none to p=quarantine; pct=25, a warning that the step is not safe yet because two things still block it, and the Apply it anyway checkbox.](../../../../assets/guide/0.9/rollout-apply.png)

![The policy rollout of lumen-events.example, not ready yet: at monitor for 25 days, 3,365 messages, no approved senders and 823 failing messages from unapproved senders that look legitimate; two blockers ask to approve senders on the Senders page, and the record for quarantine 25% is suggested once they are resolved, with Apply and Copy buttons.](../../../../assets/guide/0.9/domain-blockers.png)

Subdomains follow the domain's policy unless the record sets `sp=` for them.
