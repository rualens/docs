---
title: Alerts
description: Alerts raised by the alert rules, what they show, and the channels
  and weekly digest that send them.
sidebar:
  order: 3
slug: 0.11/guide/alerts
---

RuaLens runs the alert rules of each organization every hour (an interval the administrator can change), and raises
an alert when a rule's condition is met. An alert resolves on its own when the condition clears.

![The Alerts page with a filter box, five open alerts: a first report missing for lumen-travel.example, a pass rate drop and three new failing senders, each with its type, domain, age and a Details button.](../../../../assets/guide/0.11/alerts.png)

The list filters by type, by text (IP, domain or source) and by state: **Open**, **Resolved** or **All**.

## An alert

**Details** opens the alert: what happened, the evidence behind it, the rule that raised it and a timeline of when it
was opened, notified and resolved. Depending on the type, it links to the domain, sender, source or reports
involved, and for a policy step it gives the DMARC record to publish.

![An open alert, "No report for lumen-travel.example since it was added on Dec 8, 2026", with What happened, the evidence (added 4 days ago, with a threshold of 3 days), the rule First report missing with an Edit rule button, and the timeline Opened, Notified to Security team, Still open.](../../../../assets/guide/0.11/alert-detail.png)

## Alert rules

Owners and admins change the rules in [Settings, Alert rules](/0.11/guide/settings/#alert-rules): each can be turned off,
has thresholds and notifies the channels you pick. The settings list the rules about DMARC data first, then those
about the system: **Source failure** and **API token expiry**.

| Rule | Raised when | Thresholds |
| --- | --- | --- |
| **New failing sender** | An IP not seen recently sends mail failing DMARC on the last complete day. | Minimum failing messages in a day; days an IP counts as known. |
| **Pass rate drop** | A domain's DMARC pass rate on the last complete day falls below its rate over the previous 7 days. | Minimum drop in points; minimum messages in the day and the week before. |
| **Missing reports** | A domain that received aggregate reports stops receiving them. | Days without reports. |
| **First report missing** | A domain added some days ago has not received any aggregate report yet. The alert lists the likely causes, as in the [onboarding](/0.11/guide/domains/#waiting-for-the-first-report) of the domain. | Days since the domain was added (1 to 30, 3 by default). |
| **Source failure** | A source keeps failing, for example because of expired credentials. | Hours without a successful check. |
| **DNS record change** | The DMARC or SPF record of a domain changes, appears or disappears. | Hours the alert stays open after the change. |
| **DKIM key rotation** | A DKIM key has not changed for many months, or a selector stopped appearing in reports while its key is still published (see [DKIM key rotation](/0.11/guide/domains/#dkim-key-rotation)). | Months a key may stay unchanged (1 to 60, 12 by default); days without the selector in reports (7 to 60, 30 by default). |
| **Ready for the next policy step** | A domain meets the criteria for the next step of its [policy rollout](/0.11/guide/domains/#policy-rollout). | |
| **API token expiry** | An [API token](/0.11/api/tokens/) that is not revoked expires within some days. The alert stays open after the token expires, so it is sent once, and resolves when the token is revoked. Added in v0.11. | Days before the expiry (1 to 60, 7 by default). |
| **TLS failures** | Too many senders could not deliver mail to a domain over TLS on the last complete day. | Share of failed sessions; minimum sessions in the day. |

## Notifications

Alerts are sent to the notification channels of the organization: a list of email addresses, a webhook that
receives a signed POST request for each alert, or a Slack, Microsoft Teams or Discord channel, which gets a message
for each alert opened or resolved. Without a channel, alerts are only listed on the Alerts page; the
default rules are turned on when the first channel is added. Set channels up in
[Settings, Notifications](/0.11/guide/settings/#notifications). An email channel can also receive the **weekly digest**,
sent every Monday: pass rates, new senders and open alerts of the last week. The digest goes to email channels only.

Email needs the server's outgoing email set up by the administrator (see [Email](/0.11/install/email/)).
