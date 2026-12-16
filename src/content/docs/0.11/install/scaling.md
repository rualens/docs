---
title: Scaling and enrichment
description: Run more workers for many mailboxes, and add the country and
  network of sending servers with GeoIP databases.
sidebar:
  order: 6
slug: 0.11/install/scaling
---

## Scaling

A single worker is enough for most installations, since sources are checked once a day by default. To read more
mailboxes in parallel, run more worker replicas:

```sh
docker compose up -d --scale worker=4
```

Each worker runs up to `RUALENS_WORKER_CONCURRENCY` jobs at once (10 by default), set in
[`compose.override.yml`](/0.11/install/production/#settings-that-are-not-in-env). A source is never checked by two
workers at the same time.

Running more than one scheduler is safe too: it claims due work in the database, so two schedulers never queue the
same check twice. The database and Valkey are single instances in the Compose stack.

## Country and network of senders

Every sending IP address is looked up in reverse DNS, out of the box. For its country and network (ASN), which help
to recognize senders, put GeoIP databases in the MaxMind DB format in `deploy/geoip/` and point to them in `.env`.
Two free options:

* [DB-IP Lite](https://db-ip.com/db/lite.php): no account needed, licensed under CC BY 4.0, which requires
  attribution.
* [MaxMind GeoLite2](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data): free account required.

```sh
RUALENS_GEOIP_COUNTRY_DB=/geoip/dbip-country-lite.mmdb
RUALENS_GEOIP_ASN_DB=/geoip/dbip-asn-lite.mmdb
```

The paths are inside the containers, where `deploy/geoip/` is mounted as `/geoip`. Run `docker compose up -d` to
apply the change, and restart the worker after updating the files (`docker compose restart worker`); both providers
publish new databases every month.

Lookups are cached for 30 days, and shared by every organization since they only hold public information.
