---
title: API tokens
description: Create API tokens for scripts and integrations, what they can
  reach, and how to revoke them.
sidebar:
  order: 2
slug: 0.11/api/tokens
---

An API token lets a script or another tool call the API of one organization without an interactive sign-in.

## Creating a token

Owners and admins create tokens in [Settings, Groups & tokens](/0.11/guide/settings/#groups--tokens), with a name, a role
and an optional expiry date. A signed-in user can also create one with the API:

```sh
curl -X POST -H "Authorization: Bearer $ACCESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"name": "Nightly export", "role": "viewer", "expires_at": "2027-06-30T00:00:00Z"}' \
  "https://dmarc.example.com/api/v1/orgs/$ORG_ID/api-tokens"
```

* `role` is `viewer`, to read reports and statistics, or `admin`, to also change domains, sources, notification
  channels, alert rules and approved senders, and upload reports.
* `expires_at` is optional: without it the token is valid until it is revoked.

The token, such as `rl_mfrggzdfmztwq_9tY…`, is shown once, when it is created: RuaLens keeps only a hash of it. Store
it in the secret store of the tool that uses it.

## What a token can do

A token:

* reaches only the organization it was created in: other organizations answer `404`;
* acts with its own role, whoever created it, and keeps working when its creator leaves the organization;
* cannot call the operations that manage people, tokens and the organization itself: the current user, creating
  organizations, changing or deleting the organization, members, invitations, group mappings, API tokens, the
  organization's settings and the OAuth connection of mailboxes. They answer `403 token_forbidden`. The
  [reference](https://github.com/rualens/rualens/blob/v0.11.0/core/internal/api/openapi.yaml) lists these operations with the `oidc` scheme only.

A request with an unknown, revoked or expired token answers `401`.

## Managing tokens

The settings list every token with its prefix, role, creator, expiry and last use, as does
`GET /api/v1/orgs/{orgID}/api-tokens`, and mark the tokens that expire within 14 days. The
[API token expiry](/0.11/guide/alerts/#alert-rules) alert rule warns the organization's channels a week before a token
expires (added in v0.11). Revoking a token stops it right away. The changes made with a token appear in the
[audit log](/0.11/guide/settings/#audit-log) with the token as their author.
