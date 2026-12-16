---
title: Settings
description: Organization settings, members and invitations, group mappings and
  API tokens, notifications, alert rules, data retention and privacy, and the
  audit log.
sidebar:
  order: 9
slug: 0.11/guide/settings
---

**Settings** holds the settings of the current organization, one tab per area. Viewers see them but cannot change
them; what owners and admins can change is noted under each tab.

## General

![The General tab of Lumen Outfitters: the organization's name, its logo with Replace and Remove, the brand colour #C2410C with a preview, and the defaults Default period Last 30 days and Week starts on Monday.](../../../../assets/guide/0.11/settings-general.png)

* **Organization**: the name, used in notifications, a logo (PNG, JPEG or SVG up to 512 KB, shown in the sidebar)
  and a brand colour for the chart series. Status colours stay green, amber and red, so a brand colour never hides a
  failure.
* **Defaults**: the period pages open with, unless a link sets another one, and the first day of the week in the date
  picker.

## Members

![The Members tab: six members with their role and since when, one whose role comes from a group; the legend of the roles; and a pending invitation for nina.berg@lumen-outfitters.example as viewer, expiring Dec 17, 2026, with Resend and Revoke.](../../../../assets/guide/0.11/settings-members.png)

The members of the organization and their role: **Owner** (everything), **Admin** (domains, sources, alerts,
invitations, API tokens and the audit log) or **Viewer** (reports and statistics, read only). See
[Organizations and roles](/0.11/getting-started/how-it-works/#organizations-and-roles).

**Invite member** invites an email address with a role, and emails the invitation when the server's outgoing email
is set up. The invited user joins after signing in with that address, verified; the invitation also appears on their [Welcome page](/0.11/guide/#the-welcome-page).
Invitations expire after 7 days; **Resend** renews them. Owners change roles and remove members. A role that comes
from a group mapping is changed in the mapping.

## Groups & tokens

![The Groups & tokens tab: two group mappings, lumen-security as Admin and lumen-staff as Viewer, and two API tokens, Terraform DNS pipeline with the admin role and an expiry date, and Grafana exporter with the viewer role, each with its creator and when it was last used.](../../../../assets/guide/0.11/settings-access.png)

* **Group mappings** give a role to the members of a group of your identity provider: they join with that role when
  they sign in, and leave when they leave the group. The highest role wins. Owners manage them; the administrator
  sets up the groups claim (see [Roles from groups](/0.11/install/sign-in/#roles-from-groups)).
* **API tokens** let scripts and other tools call the API of the organization, with the admin or viewer role and an
  optional expiry date. The token is shown once, when it is created. **How to use them** shows how to send it.
  Tokens that expire within 14 days are marked (added in v0.11). Revoking a token stops it right away. See
  [API tokens](/0.11/api/tokens/).

## Notifications

![The Notifications tab: five channels, Discord alerts, Ops on Teams and Security on Slack with the logo of their service, Ops chat, a webhook, and Security team, an email channel with two addresses that receives the weekly digest, each with its last delivery and a Send test button.](../../../../assets/guide/0.11/settings-notifications.png)

The channels that receive the [alerts](/0.11/guide/alerts/#notifications):

* **Email**: up to 20 addresses, and whether the channel receives the weekly digest. Email channels need the
  server's outgoing email.
* **Webhook**: a URL that receives a signed POST request for each alert. The signing secret is shown once; the
  `X-RuaLens-Signature` header is an HMAC-SHA256 of the timestamp and the body, for the receiver to check.
* **Slack**, **Microsoft Teams** and **Discord**: the incoming webhook URL of a channel, which receives a message for
  each alert, opened and resolved, with a button to open it in RuaLens. Anyone with the URL can post to the channel,
  so RuaLens stores it encrypted and never shows it again; editing the channel keeps it unless a new one is entered.

| Service | Where to create the URL | Accepted URLs |
| --- | --- | --- |
| Slack | Create a Slack app with incoming webhooks turned on, and add a webhook to the channel. | `https://hooks.slack.com/services/…` (and `hooks.slack-gov.com`) |
| Microsoft Teams | In the channel, open **Workflows** and choose **Post to a channel when a webhook request is received**, then copy its URL. | Workflow URLs on `*.logic.azure.com`, `*.powerplatform.com` or `*.powerautomate.com`, and connector URLs on `*.webhook.office.com` |
| Discord | In the channel settings, **Integrations**, **Webhooks**, **New Webhook**, then **Copy Webhook URL**. | `https://discord.com/api/webhooks/…` (and `discordapp.com`, `ptb.discord.com`, `canary.discord.com`) |

![The Add channel dialog with Microsoft Teams chosen among Email, Webhook, Slack, Microsoft Teams and Discord: the name, the webhook URL with where to find it in Teams, and the language of the alerts.](../../../../assets/guide/0.11/chat-channel.png)

Email and chat channels have a language for their messages. **Send test** sends a test message and shows the last delivery.

## Alert rules

![The Alert rules tab in two sections: DMARC data, with eight rules from DKIM key rotation to TLS failures, and System, with Source failure and API token expiry (Days before the expiry: 7); each rule has its switch, description, thresholds such as Days without reports: 3, the channels it notifies and an Edit button.](../../../../assets/guide/0.11/settings-alerts.png)

Which alerts are raised, their thresholds and the channels each one notifies, in two sections: the rules about DMARC
data, then those about the system (changed in v0.11). **Edit** turns a rule on or off and
changes its thresholds and channels. The [Alerts](/0.11/guide/alerts/#alert-rules) page describes every rule.

## Data & privacy

![The Data & privacy tab: the retention of aggregate reports, failure reports, original reports, daily statistics and the audit log, each with the date of its oldest data, and the privacy option Redact personal data in failure reports.](../../../../assets/guide/0.11/settings-data.png)

* **Data retention**: how long the organization keeps each kind of data, from 30 days (7 for original reports) to
  10 years, or forever. Older data is deleted every day. Daily statistics keep the charts and trends when the reports
  behind them are deleted, so they can be kept longer than the reports.
* **Privacy**: **Redact personal data in failure reports** masks the part before the @ of every address and does not
  store the subject, the body and the headers other than authentication and routing ones. The domains, IP addresses
  and authentication results needed to fix failures stay.

Only owners change this tab.

## Audit log

![The Audit log tab with filters by member or token and by action, and the list of changes with action, time, actor and target.](../../../../assets/guide/0.11/settings-audit.png)

Who changed what in the organization: members, invitations, domains, approved senders, sources, channels, alert
rules, tokens and settings, with the time, the member or token that made the change, and its target. Filter it by
actor, by action and by date. Owners and admins see it; its retention is set under **Data & privacy**.

## Danger zone

**Delete organization** deletes every domain, source, report, alert, member and setting of the organization for
good. Mailboxes stop being read, API tokens stop working and members lose access right away. Only owners can do it;
export what you need to keep first.
