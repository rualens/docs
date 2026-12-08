---
title: API
description: The RuaLens REST API, its authentication, roles, errors, filters
  and pagination, and where to find each operation.
sidebar:
  order: 1
slug: 0.7/api
---

The web interface of RuaLens is built on a REST API, and scripts and other tools can call the same API: to export
reports on a schedule, feed a dashboard, add domains from a DNS pipeline or upload reports from another system.

The [reference](https://github.com/rualens/rualens/blob/v0.7.0/core/internal/api/openapi.yaml) lists every operation, with its parameters, request and response bodies, errors and
the minimum role it needs. It is generated from the OpenAPI 3.1 description of the API, which every RuaLens server
also serves at `/api/v1/openapi.yaml`, without authentication, for the version it runs. Its license is MIT-0: generate
clients from it freely.

:::note[Added in v0.7]
The OpenAPI description, `/api/v1/openapi.yaml` and the reference are new in RuaLens 0.7. The rest of this page also
applies to 0.6 (see the [v0.6 API pages](/0.6/api/)).
:::

## Base URL

The API is served by your RuaLens server, under `/api/v1` of the address you open RuaLens at:

```
https://dmarc.example.com/api/v1
```

Most operations belong to an organization and sit under `/api/v1/orgs/{orgID}`. The ID of an organization is in the
address bar of the web interface, after `/o/`.

## Authentication

Every operation except a few public ones takes a bearer token in the `Authorization` header:

```sh
curl -H "Authorization: Bearer $RUALENS_TOKEN" \
  "https://dmarc.example.com/api/v1/orgs/$ORG_ID/domains"
```

The token is either:

* an **API token** of the organization, for scripts and integrations: see [API tokens](/0.7/api/tokens/);
* an **OIDC access token** issued by the identity provider of your RuaLens server to a signed-in user, as the web
  interface sends. Some operations, such as managing members or tokens, accept only this kind.

Each operation of the reference lists the kinds of token it accepts.

## Roles

An operation of an organization needs a minimum role in it: `viewer`, `admin` or `owner`, each including the ones
before it (see [Organizations and roles](/0.7/getting-started/how-it-works/#organizations-and-roles)). The reference gives
it for each operation. A caller below the role gets `403 forbidden`. A caller who is not a member of the
organization, or a token of another organization, gets `404 not_found`, so the existence of an organization is never
revealed.

## Errors

Errors answer with an HTTP status and a JSON body:

```json
{ "error": { "code": "not_found", "message": "not found" } }
```

The `code` is stable, for programs to test; the `message` is English text for people and can change.

| Status | Codes | When |
| --- | --- | --- |
| 400 | `bad_request` | The request is invalid: a missing field, a value out of range, a malformed date. |
| 401 | `unauthorized` | The token is missing, unknown, revoked or expired. |
| 403 | `forbidden`, `token_forbidden`, `email_unverified` | The role is too low, an API token called an operation reserved to users, or the user's email address is not verified. |
| 404 | `not_found` | The organization or the resource does not exist, or the caller cannot see it. |
| 409 | `conflict` | The change conflicts with the current state, such as a domain that already exists. |
| 410 | `gone` | Data retention deleted the original file of a report. |
| 413 | `too_large` | The body is too large. |
| 429 | `rate_limited` | Too many requests of this kind, such as resending an invitation. |
| 503 | `unavailable` | The server cannot answer for now, for example while its database is unreachable. |
| 500 | `internal` | An unexpected failure. The server log has the details. |

## Dates and filters

Times are RFC 3339 in UTC, such as `2026-12-07T09:30:00Z`.

The lists of reports and the statistics take the same filters:

| Parameter | Meaning |
| --- | --- |
| `from`, `to` | The period, as UTC days (`YYYY-MM-DD`), both included. By default the last 30 days up to today. |
| `domain_id` | Only these domains. The parameter can repeat, and each value can list several IDs separated by commas: `domain_id=ID1,ID2`. All domains when left out. |

## Pagination

Lists answer one page at a time, with the items and the total:

```json
{ "items": [ … ], "total": 429 }
```

`limit` sets the size of a page (50 by default, at most 500 for most lists) and `offset` the number of items to skip. The audit
log, which can grow long, pages with a cursor instead: pass the `next_cursor` of a page as `cursor` to get the next
one.

## CSV exports

The lists of aggregate reports, failure reports and senders also answer in CSV with `format=csv`: the export covers
every item matching the filters, without pages. For aggregate reports it has one row per record:

```sh
curl -H "Authorization: Bearer $RUALENS_TOKEN" \
  "https://dmarc.example.com/api/v1/orgs/$ORG_ID/reports?format=csv&from=2026-11-01&to=2026-11-30" \
  -o records.csv
```
