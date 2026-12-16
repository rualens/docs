---
title: Senders
description: The services and servers sending mail as your domains, known
  providers, approved senders and why their mail fails.
sidebar:
  order: 6
slug: 0.11/guide/senders
---

The Senders page groups every server seen in the aggregate reports into senders: the services and networks that send
mail as your domains. Approving the ones you use is what lets RuaLens tell your own mail from spoofing.

![The Senders page: 16 senders from 27 IP addresses, 8 needing review, 7 approved and 3,099 failing messages from unapproved senders; the tabs All, Needs review, Passing and Approved, and the list with SendGrid, Mailchimp, Google Workspace, Amazon SES and others, each with its kind, status, messages, DMARC pass, DKIM and SPF rates.](../../../../assets/guide/0.11/senders.png)

## How servers are grouped

| Kind | Grouped by |
| --- | --- |
| **Known provider** | A service RuaLens recognizes from its reverse DNS or network, such as Google Workspace, Microsoft 365, SendGrid or Amazon SES. |
| **Reverse DNS domain** | The domain of the servers' reverse DNS, such as your own mail servers. |
| **Network** | The network (autonomous system) of servers without a useful reverse DNS. The country and network need the GeoIP databases set up by the administrator. |
| **IP address** | A single server that fits none of the above. |

**Forwards mail** marks providers whose users forward part of your mail to other mailboxes, which breaks SPF.

## Status

Each sender gets a status from its authentication results, and whether you approved it:

| Status | Meaning |
| --- | --- |
| **Passing** | Its mail passes DMARC. |
| **Misconfigured** | A sender you approved, or a known provider, whose mail does not align with your domain. Fix its DKIM or SPF. |
| **Forwarding** | Mail relayed by forwarding or mailing lists. Usually harmless. |
| **Unverified** | A server that authenticates for another domain, or that RuaLens cannot identify. |
| **Spoofing** | A server outside your approved senders and known providers, passing neither DKIM nor SPF. |

**Needs review** lists the failing senders you have not approved: approve the ones you use and fix them, and the
rest is spoofing that your policy should block.

## A sender

Click a sender for its details:

![The details of Mailgun: Misconfigured and not approved, 2,610 messages with 97.4% DMARC pass, 0% DKIM aligned and 97% SPF aligned; Why it fails explains that Mailgun signs mail for lumen-events.example with its own domain and links a setup guide; then its IP addresses and the DKIM and SPF domains with their results; an Approve sender button at the bottom.](../../../../assets/guide/0.11/sender-detail.png)

* **Why it fails** explains the failure in plain words, how many messages it affects, and what to change, with a link
  to the provider's setup guide when RuaLens knows it. A typical case: a service signs your mail with its own DKIM
  domain, so DKIM does not align with yours.
* **IP addresses** lists the servers of the sender, with their reverse DNS, country and messages.
* **Authentication** lists the DKIM domains (with the selector) and the SPF domains receivers reported for its mail,
  each marked aligned or not.

## Approved senders

**Approve sender…** marks a sender as one you use, for all your domains or one of them, with an optional note.
Depending on the sender, the approval covers every server of a known provider, every server whose reverse DNS is a
domain or a subdomain of it (including servers seen later), or an IP address. **Approved senders**, at the top of
the page, lists the approvals and adds an IP range by hand with **Approve range**.

![The Approved senders panel listing Google Workspace for all domains, SendGrid, Zendesk, the IP range 192.0.2.25/32 and the servers in alpine-club.example for lumen-outfitters.example, and Mailchimp and Amazon SES for lumenshop.example, each with the date and a note such as "ERP invoice relay in the Hamburg office", and the form to approve an IP range.](../../../../assets/guide/0.11/approved-senders.png)

Approving changes how RuaLens reads failures: an approved sender that fails is **Misconfigured**, something to fix
before tightening the policy, and the [policy rollout](/0.11/guide/domains/#policy-rollout) measures the pass rate of the
approved senders. Approving a sender never changes your DNS: to let it pass DMARC, set up DKIM or SPF for your domain
in the service, as **Why it fails** describes.

Only owners and admins approve senders. **Export CSV** downloads the list.
