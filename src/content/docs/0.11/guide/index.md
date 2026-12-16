---
title: User guide
description: Find your way around the RuaLens interface, its organizations,
  search and preferences.
sidebar:
  order: 1
slug: 0.11/guide
---

This guide follows the interface page by page. The screenshots come from the
[public demo](https://demo.rualens.app), where you can try every page with sample data from two fictional companies.

![The RuaLens dashboard: the sidebar on the left with the organization Lumen Outfitters and the pages, and on the right the alerts to review, the message and pass rate figures and the charts.](../../../../assets/guide/0.11/dashboard.png)

## The sidebar

The sidebar lists the pages of the current organization, in three groups:

| Group | Pages |
| --- | --- |
| | [Dashboard](/0.11/guide/dashboard/) and [Alerts](/0.11/guide/alerts/), with the number of open alerts |
| **Reports** | [Aggregate, Failure and TLS](/0.11/guide/reports/) reports |
| **Inventory** | [Domains](/0.11/guide/domains/) and [Senders](/0.11/guide/senders/) |
| **Setup** | [Sources](/0.11/guide/sources/), [DNS providers](/0.11/guide/dns-providers/), [Settings](/0.11/guide/settings/) and, for instance administrators, [Instance](/0.11/guide/instance/) |

The button next to the logo collapses the sidebar to icons. **Documentation** opens this site.

## Organizations

Everything in RuaLens belongs to an organization: its domains, sources, reports, alerts and members. The box at the top
of the sidebar shows the current organization, your role in it and how many domains it has. Click it to switch to
another organization; **Other organizations…** opens the list of your organizations and invitations, where you can
also create a new one when the [instance settings](/0.11/guide/instance/#general) allow it.

Your role decides what you can change: viewers read, admins manage domains, sources and alerts, owners also manage
members and data retention. See [Organizations and roles](/0.11/getting-started/how-it-works/#organizations-and-roles).

### The Welcome page

After the first sign-in, a user without an organization lands on the Welcome page. It lists the invitations waiting
for their email address, to accept or decline, and offers to create an organization, which makes them its owner.
When they are not allowed to create organizations, it asks them to have an administrator invite them; the invitation appears
after the next sign-in.

## Search and commands

**Search** at the top of the sidebar, or <kbd>⌘</kbd> <kbd>K</kbd> (<kbd>Ctrl</kbd> <kbd>K</kbd> on Windows and Linux),
opens a palette that jumps to any page or domain and runs common actions: importing reports, adding a domain or a
source, changing the theme.

![The search palette over the dashboard, listing pages, actions such as Import reports and Add domain, themes and the domains of the organization.](../../../../assets/guide/0.11/search.png)

On the list pages, <kbd>/</kbd> moves to the filter box.

## Period and domains

Most pages show the last 30 days of every domain. The two menus at the top right of a page narrow them: **All
domains** picks one or more domains, and the date menu picks another period, such as the last 7 or 90 days, this
month or a custom range. Figures compare the period with the one before it, shown as a percentage or as points next
to each figure. The choice is kept in the address of the page, so a link shows the same view to a colleague.

An owner or admin sets the period pages open with, and the first day of the week, in
[Settings](/0.11/guide/settings/#general).

## Theme and language

The menu under your name, at the bottom of the sidebar, switches between the light and dark theme or follows your
system, changes the language of the interface (English or Italian), and signs you out. It also shows the version of
RuaLens the server runs. The language is saved to your
account, so the emails RuaLens sends you follow it too.

![The menu under the user's name, open with the Theme choices System, Light and Dark, the Language choices Same as browser, English and Italiano, Sign out, and the version, RuaLens 0.9.0.](../../../../assets/guide/0.11/user-menu.png)
