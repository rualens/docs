---
title: Instance
description: The settings every organization shares, the instance
  administrators, the status of the processes and queues, and update notices.
sidebar:
  order: 10
slug: 0.11/guide/instance
---

**Instance** holds what every organization of the server shares: the email server, the apps of the mailbox
connectors, who can create organizations and the defaults of new ones. It also shows whether the server works. Only
instance administrators see it, under **Setup** in the sidebar, in whichever organization they are.

Being an instance administrator does not give access to organizations: an administrator sees only the organizations
they belong to, with their role there.

## Administrators

The user whose verified email is `RUALENS_ADMIN_EMAIL` is always an instance administrator, marked as set by that
variable: see [RuaLens variables](/0.11/configuration/variables/#server). They add others by email, among the users who
have signed in to RuaLens at least once, and remove them. Every administrator can do the same. The **Security update
emails** switch under each administrator chooses who receives the [security update emails](#security-update-emails).

![The Administrators tab of the Instance page, with Add administrator, owner@demo.rualens.app marked You and always an administrator, set with RUALENS_ADMIN_EMAIL, with Security update emails turned on, and Adrian Kowalski, added by the owner, with Security update emails turned off and a Remove button.](../../../../assets/guide/0.11/instance-admins.png)

## General

![The General tab: Organization creation set to Everyone, Sign-up set to Anyone, each with a Save button, the Accounts in Zitadel card with Open the Zitadel console, and the Email language set to English.](../../../../assets/guide/0.11/instance-general.png)

* **Organization creation**: who can create organizations: everyone, instance administrators only, or nobody, so
  that users get in only through invitations. Users can always join an organization they are invited to.
* **Sign-up**: who can create an account on the login page: anyone, invited users only, or nobody. Invited users
  are the email addresses with a pending invitation, and the users of an identity provider whose group a
  [group mapping](/0.11/guide/settings/#groups--tokens) gives a role. With nobody, the login page offers no sign-up and
  administrators create the accounts in the Zitadel console. The setting also covers the first sign-in with Google,
  Microsoft or another provider, and applies to the bundled Zitadel only. See [Sign-up](/0.11/install/sign-in/#sign-up).
* **Email language**: the language of emails to users and notification channels that have not chosen one.
* **Retention of new organizations**: how long new organizations keep each kind of data, in days, from 30 days (7
  for original reports) to 10 years, or `0` to keep it forever. Owners change it afterwards for their organization,
  in [Settings → Data & privacy](/0.11/guide/settings/#data--privacy). The audit log retention also applies to the audit
  log of the instance.
* **Uploads**: the largest set of report files that can be uploaded at once, in MB.

### Accounts in Zitadel

The administrator of the bundled Zitadel, the user whose verified email is `RUALENS_ADMIN_EMAIL`, also sees
**Open the Zitadel console**. Other instance administrators do not, and neither does anyone when RuaLens signs in
through [another OIDC provider](/0.11/install/sign-in/#using-another-oidc-provider).

The console gives full control over sign-in, and a wrong change there can stop RuaLens from working for everyone:
open it only if you know what you are doing, or if RuaLens support has asked you to. The button shows this warning
first.

![The warning shown before the Zitadel console opens: a caution that a wrong change can stop RuaLens from working, what can be done there, what must not be touched, a note that only the administrator of Zitadel sees the button, and the Cancel and Open the console buttons.](../../../../assets/guide/0.11/instance-console.png)

| Safe to change | Do not touch |
| --- | --- |
| User accounts: create them (needed when sign-up is closed), lock, unlock or delete them. | The **RuaLens** project and its application: RuaLens creates them again at the next start, with a new client, and everyone must sign in again. Renamed, they are duplicated. |
| A user's password, MFA and sessions. | The **Login client** service user and its token: without them, nobody can sign in. |
| The password, lockout and MFA policies, for example to require MFA for everyone. | The domains of the instance: Zitadel then answers "Instance not found". |
| | Your own account: with another email you are no longer an instance administrator of RuaLens, and deleting it can leave Zitadel without an administrator. |
| | The sign-in providers, actions and branding RuaLens sets up: RuaLens overwrites changes to them at the next start. |

## Email

The SMTP server RuaLens sends invitations, alerts and digests through. **Send test email** sends a message to your
address. Without a host, email is off. See [Email](/0.11/install/email/).

![The Email tab with the host smtp.lumen-outfitters.example, port 587, STARTTLS, a username, a password already set, the sender, and the Save, Remove password, Send test email and Reset buttons.](../../../../assets/guide/0.11/instance-email.png)

## Mailbox apps

The Google OAuth client and the Microsoft Entra ID app that Gmail and Microsoft 365 sources sign in with, and the
redirect URI to register with both. A connector appears in **Add source** once its app is saved, and is hidden
without one. Removing a saved app stops the sources that use it until an app is set again. See
[OAuth apps for Gmail and Microsoft 365](/0.11/install/mailbox-connectors/#oauth-apps-for-gmail-and-microsoft-365).

![The Mailbox apps tab with the redirect URI https://dmarc.example.com/api/v1/oauth/callback and a Copy button, and empty forms for the Google OAuth client and the Microsoft 365 Entra ID app, whose tenant is common.](../../../../assets/guide/0.11/instance-mailbox-apps.png)

## Settings from the environment

Each section of **General**, **Email** and **Mailbox apps** can come from environment variables instead. While its
variables are set, the section shows their values read-only, with secrets hidden, and names the variables to change.
See [Settings in the app or in the environment](/0.11/configuration/#settings-in-the-app-or-in-the-environment).

Saved settings apply to the API and the worker within 30 seconds, without a restart. **Reset** removes the values
saved in a section, so its defaults apply again.

## Status

Whether the server works, in four parts:

* **Services**: the API, worker and scheduler processes, with their state, version, start time and last heartbeat.
  Each process records that it runs every 30 seconds, and is down after 2 minutes without news. A process that stops
  cleanly, such as a container replaced by an upgrade, leaves the list; one that crashed stays, down, until its role
  runs again.
* **Task queues**: the work the worker has yet to do or could not finish: pending, scheduled, retrying and failed
  tasks of each queue, and how many were done and failed today.
* **Versions**: the version of the app and of the interface, the database schema with any pending migration, and the
  latest release when a newer one exists. An interface that differs from the app usually needs a reload of the page;
  if it stays, update the `rualens-ui` image to the version of the others.
* **Mailbox sources**: the sources of every organization, with their state, last success and last error. Failing
  sources come first.

![The Status tab: the API, worker and scheduler running, with their processes, version 0.11.0 and when each was last seen, the default and low task queues with nothing pending or failed, and the versions of the app, the interface and the database schema, with migrations applied; update checks are off.](../../../../assets/guide/0.11/instance-status.png)

When a process is down, a source is failing or an update is available, the **Instance** item of the sidebar carries
a mark, red for problems and amber for warnings.

## Updates

:::note[Changed in v0.11]
Before RuaLens 0.11, the check asked GitHub once a day for the latest release only, and did not tell security
releases apart.
:::

Every hour the scheduler reads the releases of RuaLens from `https://www.rualens.app/releases/v1.json`. The request
carries no version and nothing that identifies the instance: the instance compares the releases with the version it
runs. A file that has not changed since the last check is not downloaded again.

When newer stable releases exist, instance administrators see a notice at the top of every page, with a link to the
release notes. A chip with an icon tells how urgent the update is, from the most severe security fix among the
releases the instance is missing:

| Chip | Meaning |
| --- | --- |
| **Critical**, **High**, **Medium**, **Low** | A missing release fixes a security problem of that severity: update as soon as possible. The severity comes from the advisory of the fix, as explained in the [security policy](https://github.com/rualens/rualens/blob/main/SECURITY.md#severity). |
| **Security** | A missing release has security fixes without a severity, such as updated dependencies. |
| **Update** | The missing releases have no security fixes. |

The notice can be dismissed; for a security update it comes back a day later. **Status** keeps listing the missing
releases with their security fixes. The user menu shows the version that runs.

Set `RUALENS_UPDATE_CHECK=false` to turn the check off, for example on a server without internet access. To
upgrade, see [Upgrading](/0.11/upgrade/).

### Security update emails

:::note[Added in v0.11]
Security update emails are new in RuaLens 0.11.
:::

Instance administrators can also receive an email about each security release newer than the running version, with
its severity, its security fixes and links to the release notes and the upgrade guide, in their language. Each
release is emailed once. In the [Administrators](#administrators) tab, a switch under each administrator chooses who
receives them; the `RUALENS_ADMIN_EMAIL` administrator does by default. `RUALENS_SECURITY_NOTIFY_EMAILS` sets the
recipients from the environment instead, and the switches are then read-only. The emails need an
[email server](#email).

## Audit log

Who added or removed instance administrators and who changed the instance settings, with the time. Its retention
follows the audit log retention of [General](#general).

![The audit log of the instance with three events by owner@demo.rualens.app: Instance settings changed twice on the Email server, and Instance administrator added for admin@demo.rualens.app.](../../../../assets/guide/0.11/instance-audit.png)
