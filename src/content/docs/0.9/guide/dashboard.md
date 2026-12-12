---
title: Dashboard
description: The state of DMARC across your domains at a glance, with what needs
  attention first.
sidebar:
  order: 2
slug: 0.9/guide/dashboard
---

The dashboard sums up the period for every domain of the organization, or for the domains picked in the menu at
the top right.

![The dashboard of Lumen Outfitters over the last 30 days: five open alerts under Needs attention, then the figures Messages 144,338, DMARC pass 97.3%, DKIM aligned 95.3%, SPF aligned 59.7% and Blocked 2,143, each with its change, and the Message volume and Pass rates charts.](../../../../assets/guide/0.9/dashboard.png)

## Needs attention

The open [alerts](/0.9/guide/alerts/), the most recent first. **Details** opens an alert, **All alerts** the Alerts page.

## Figures

| Figure | What it counts |
| --- | --- |
| **Messages** | Messages in the aggregate reports of the period, with the number of reports and receivers. |
| **DMARC pass** | Share of messages that passed DMARC, and how many failed. |
| **DKIM aligned** | Share of messages with a DKIM signature that passed and aligns with the From domain. |
| **SPF aligned** | Share of messages whose SPF check passed for a domain aligned with the From domain. |
| **Blocked** | Messages that receivers rejected or quarantined because of your policy. |

Each figure shows its change compared with the previous period of the same length: a percentage for counts, points
(pt) for rates. The colour says whether the change is good or bad: more blocked messages, for example, is shown in
red.

## Charts

**Message volume** shows the messages per day, passed and failed, with the change in failures. **Pass rates** shows
the DMARC, DKIM or SPF pass rate per day, compared with the previous period as a dashed line.

## Failing mail by cause

RuaLens classifies every failing message by its likely cause, from the sender and its authentication results:

![The lower part of the dashboard: Failing mail by cause splits 3,867 failing messages into Spoofing, Misconfiguration, Forwarding and Unverified; Domains lists the five domains with their pass rate and a status, No reports for the newest; Top senders lists the senders with status, messages, DMARC pass, DKIM and SPF.](../../../../assets/guide/0.9/dashboard-causes.png)

| Cause | Meaning |
| --- | --- |
| **Spoofing** | Unknown servers passing neither DKIM nor SPF: someone else sending as your domain. Your policy should stop them. |
| **Misconfiguration** | Your own senders, not yet aligned with your domain. Fix them before tightening the policy. |
| **Forwarding** | Forwarded and mailing list mail, which breaks SPF and sometimes DKIM. Usually harmless. |
| **Unverified** | Servers that authenticate, but for another domain. Approve them if you use them, otherwise treat them as spoofing. |

The classification depends on the senders you approve: see [Senders](/0.9/guide/senders/).

## Domains and top senders

**Domains** lists the domains with their messages, pass rate and a status (**Passing**, **Needs work** or
**Failing**), and how many need attention. **Top senders** lists the services and servers that sent the most mail as your
domains. Both link to their pages for the details.
