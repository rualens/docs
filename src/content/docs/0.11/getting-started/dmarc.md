---
title: DMARC in five minutes
description: A short primer on SPF, DKIM, DMARC and the aggregate, failure and
  TLS reports RuaLens reads.
sidebar:
  label: DMARC primer
  order: 2
slug: 0.11/getting-started/dmarc
---

Anyone can send an email that claims to come from your domain. DMARC lets you tell receivers how to check that a
message really comes from you, what to do when it does not, and where to send reports about what they saw.

## SPF and DKIM

DMARC builds on two older mechanisms. Both are published in DNS.

* **SPF** (Sender Policy Framework) lists the servers allowed to send mail for a domain. The receiver checks the
  address of the server that delivered the message against the SPF record of the domain in the envelope sender
  (the `Return-Path`), which is not the address people see.

  ```txt
  example.com. TXT "v=spf1 include:_spf.google.com include:amazonses.com -all"
  ```

* **DKIM** (DomainKeys Identified Mail) signs each message with a private key. The receiver fetches the public key
  from DNS, at `<selector>._domainkey.<domain>`, and checks the signature. A valid signature proves that the signing
  domain sent the message and that it was not changed on the way.

## DMARC and alignment

Neither SPF nor DKIM looks at the `From:` address that people see. DMARC closes that gap with **alignment**: a
message passes DMARC when SPF or DKIM passes **for the domain in the `From:` address** (or, in relaxed mode, for a
domain under the same organizational domain, such as `mail.example.com` for `example.com`).

A message sent by a newsletter service can pass SPF for the service's own domain and still fail DMARC, because that
domain does not align with yours. This is the most common reason legitimate mail fails, and what RuaLens calls a
*misconfigured* sender.

The DMARC record of a domain is a TXT record at `_dmarc.<domain>`:

```txt
_dmarc.example.com. TXT "v=DMARC1; p=none; rua=mailto:dmarc@example.com"
```

| Tag | Meaning |
|---|---|
| `p` | Policy for mail that fails: `none` (only report), `quarantine` (usually the spam folder) or `reject` |
| `sp` | Policy for subdomains, when it differs from `p` |
| `pct` | Share of failing mail the policy applies to, to enforce it gradually |
| `rua` | Where to send aggregate reports |
| `ruf` | Where to send failure reports |
| `adkim`, `aspf` | Alignment mode for DKIM and SPF: `r` (relaxed, default) or `s` (strict) |

The usual path is to start with `p=none`, read the reports until every legitimate sender passes, then move to
`quarantine` and finally to `reject`. RuaLens guides each domain through these steps.

## Reports

### Aggregate reports (`rua`)

Receivers that support DMARC send a daily XML report to the addresses in `rua`. It covers one domain and one day,
and lists, for each sending IP address, how many messages it sent, the SPF and DKIM results, and what the receiver
did with them. It contains no message content. Aggregate reports are what RuaLens is built around: most large
receivers send them.

### Failure reports (`ruf`)

Some receivers send a report for each message that fails, in the ARF format. Failure reports contain the headers,
and sometimes the content, of real messages, so few receivers send them, and those that do often remove personal
data. RuaLens can redact them further before storing them.

### SMTP TLS reports (TLS-RPT)

TLS reports are not part of DMARC. They tell whether senders could deliver mail **to** your domain over an
encrypted connection, as your MTA-STS policy asks. You ask for them with a TXT record at `_smtp._tls.<domain>`:

```txt
_smtp._tls.example.com. TXT "v=TLSRPTv1; rua=mailto:dmarc@example.com"
```

RuaLens reads TLS reports from the same mailboxes as DMARC reports.

## Reports to another domain

When the `rua` address is in another domain, for example a dedicated reports domain, receivers only send reports
there once that domain agrees to receive them, with a TXT record:

```txt
example.com._report._dmarc.reports.example.net. TXT "v=DMARC1"
```

RuaLens checks for this record and names the one to publish when it is missing.

## Further reading

* [RFC 7489](https://www.rfc-editor.org/rfc/rfc7489): DMARC.
* [RFC 7208](https://www.rfc-editor.org/rfc/rfc7208): SPF.
* [RFC 6376](https://www.rfc-editor.org/rfc/rfc6376): DKIM.
* [RFC 8460](https://www.rfc-editor.org/rfc/rfc8460): SMTP TLS reporting.
