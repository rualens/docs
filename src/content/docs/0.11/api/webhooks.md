---
title: Webhooks
description: The webhook notifications of RuaLens, their payload and headers,
  verifying the signature, and how deliveries are retried.
sidebar:
  order: 3
slug: 0.11/api/webhooks
---

A webhook [notification channel](/0.11/guide/settings/#notifications) sends each event as a signed HTTP `POST` request with
a JSON body, to feed a chat, an incident tool or your own automation. Owners and admins create webhook channels in
the settings, or with `POST /api/v1/orgs/{orgID}/notification-channels`.

## Payload

```json
{
  "version": 1,
  "id": "5c1d3f0e-8a9b-4f6e-9d2c-1b7a4e3f2c10",
  "type": "alert.opened",
  "created_at": "2026-12-07T09:30:00Z",
  "org": { "id": "0b6f2c8e-3d4a-4c1b-9e5f-7a8d2c1b0e9f", "name": "Lumen Outfitters" },
  "data": { "alert": { … }, "url": "https://dmarc.example.com/o/0b6f2c8e-…/alerts" }
}
```

| Field | Meaning |
| --- | --- |
| `version` | The format of the payload. It changes only with an incompatible change; new fields and new event types can appear within a version, so ignore what you do not know. |
| `id` | The ID of the event. Retries of an event carry the same ID: use it to drop duplicates. |
| `type` | The event type, which sets the content of `data`. |
| `created_at` | When the event happened, in UTC. |
| `org` | The organization of the event. |
| `data` | The details of the event. |

| Event type | Sent when | `data` |
| --- | --- | --- |
| `test` | **Send test** is used on the channel. | `channel`: the name of the channel. |
| `alert.opened` | An alert opens. | `alert`, and `url`: the alerts page of the organization. |
| `alert.resolved` | An alert resolves. | The same. |

## Alerts

The `alert` object of an alert event:

| Field | Meaning |
| --- | --- |
| `id` | The ID of the alert. An alert opens and resolves once: if its cause comes back later, a new alert opens with a new ID. |
| `type` | The [alert rule](/0.11/guide/alerts/#alert-rules) that raised it, below. |
| `subject` | What the alert is about within its type, such as a domain ID or an IP address. |
| `summary` | A one-line description. |
| `details` | Values that depend on the type, below. |
| `state` | `open` or `resolved`. |
| `opened_at`, `resolved_at` | When the alert opened and resolved; `resolved_at` is `null` while it is open. |

| Type | Subject | `details` |
| --- | --- | --- |
| `new_failing_sender` | An IP address | `ip`, `day`, `messages` (failing messages that day for the domains the IP is not approved for), `domains`; `ptr`, `asn`, `as_org` and `country` when known; `dkim` and `spf`: the results receivers reported, each with `domain`, `result`, `aligned` and `messages`. |
| `pass_rate_drop` | A domain ID | `domain_id`, `domain`, `day`, `messages`, `pass_rate`, `baseline_messages`, `baseline_rate` (rates in percent; the baseline is the 7 days before, weighted by volume). |
| `missing_reports` | A domain ID | `domain_id`, `domain`, `last_report_end`: the end of the period of the latest report. |
| `first_report_missing` | A domain ID | `domain_id`, `domain`, `added_at`, `problems`: the likely causes, as codes of the domain's onboarding (empty when every step looks right); `hosts`: external report destinations to check; `sources`: the sources expected to receive the reports. |
| `source_failure` | A source ID | `source_id`, `name`, `kind`, `last_error`, `last_run_at`, `last_success_at` (`null` if it never succeeded). |
| `dns_change` | `<domain ID>:<record type>:<change ID>` | `domain_id`, `domain`, `record_type` (such as `dmarc` or `spf`), `name` (for records with several names per domain, such as DKIM selectors), `previous` and `current` (lists of records, empty when none is published), `changed_at`. |
| `dkim_rotation` | `<domain ID>:<selector>:<reason>` | `domain_id`, `domain`, `selector`, `reason`: `key_old` or `selector_gone`. For `key_old`: `key_since`, when the current key was first seen published, `key_changed` (`false` when the key has not changed since RuaLens started checking the selector, so it is older than `key_since`) and `months`, the threshold. For `selector_gone`: `last_seen`, when reports last showed the selector. |
| `tls_failures` | A domain ID | `domain_id`, `domain`, `day`, `sessions`, `failed`, `failure_rate` (percent), `results`: the failed sessions by result type, such as `certificate-expired` or `starttls-not-supported`, largest first. |
| `token_expiry` | An API token ID | `token_id`, `name`, `prefix`, `expires_at`. Added in v0.11. |
| `rollout_ready` | `<domain ID>:<next step>` | `domain_id`, `domain`, `step` (the index of the current step), `next` (`policy` and `pct`), `record`: the DMARC record to publish, with `type`, `name` and `value`. |

## Headers

| Header | Value |
| --- | --- |
| `Content-Type` | `application/json` |
| `User-Agent` | `RuaLens/<version>` |
| `X-RuaLens-Event` | The event type, as `type` in the body. |
| `X-RuaLens-Timestamp` | The time the request was signed, in Unix seconds. |
| `X-RuaLens-Signature` | `sha256=` followed by the hex HMAC-SHA256 of `<timestamp>.<body>`, keyed with the signing secret of the channel. |

## Verifying the signature

Anyone who knows the address of your receiver can send it requests. Check the signature of each one before acting
on it:

1. Read the raw body of the request, before parsing the JSON: parsing and serializing it again changes the bytes.
2. Compute the HMAC-SHA256 of the timestamp header, a `.` and the body, with the signing secret as the key.
3. Compare `sha256=` and the hex digest with the `X-RuaLens-Signature` header, in constant time.
4. Refuse requests whose timestamp is more than a few minutes from the current time, so a captured request cannot be
   replayed later.

Python:

```python
import hashlib
import hmac
import time


def verify(secret: str, timestamp: str, body: bytes, signature: str, tolerance: int = 300) -> bool:
    if not timestamp.isdigit() or abs(time.time() - int(timestamp)) > tolerance:
        return False
    digest = hmac.new(secret.encode(), timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest("sha256=" + digest, signature)
```

Node.js:

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verify(secret, timestamp, body, signature, tolerance = 300) {
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > tolerance) return false;
  const expected = Buffer.from('sha256=' + createHmac('sha256', secret).update(`${timestamp}.`).update(body).digest('hex'));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
```

`body` is the raw body: `bytes` in Python, a `Buffer` in Node.js, such as `express.raw({ type: 'application/json' })`
gives.

## Signing secret

When a webhook channel is created without a secret, RuaLens generates one and shows it once: in the settings, or in
the `signing_secret` field of the API response. It cannot be read again. To replace it, enter a new one when editing
the channel in the settings. With the API, update the channel with `{"secret": {"signing_secret": "…"}}` to set your
own, of 16 to 256 characters, or with `{"rotate_secret": true}` to have RuaLens generate one, returned once.

## Delivery and retries

* A delivery succeeds when the receiver answers with a `2xx` status within 15 seconds. Answer quickly, and process
  the event afterwards if it takes longer.
* Redirects are not followed: a `3xx` answer is a failure.
* Network errors, timeouts and the statuses `408`, `425`, `429` and `5xx` are retried up to 8 times, waiting 30
  seconds before the first retry and doubling up to an hour, about two hours in all.
* Other `4xx` statuses are not retried: they point to a mistake, such as a wrong address or secret.
* The channel shows the result of its last delivery. Test events are sent right away, are not retried and do not
  change it.

## Private addresses

RuaLens refuses to deliver to private, loopback, link-local and other non-public addresses, so a webhook cannot reach
the internal services of your network. It checks the address the receiver's name resolves to when it connects, and
ignores the proxy settings of the environment. To deliver to a receiver on your own network, the administrator sets
[`RUALENS_WEBHOOK_ALLOW_PRIVATE`](/0.11/configuration/variables/) to `true`.
