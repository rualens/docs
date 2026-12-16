---
title: Quick start
description: Run RuaLens on your computer with Docker Compose and import your first DMARC reports.
sidebar:
  order: 4
---

This guide runs RuaLens on your computer and takes you to your first imported report in about ten minutes. To run
it on a server with HTTPS, follow the [installation guide](/install/) afterwards.

## Requirements

- Docker with Compose 2.24.4 or later (Docker Desktop on macOS and Windows, inside WSL on Windows).
- `curl` and `openssl`.
- About 2 GB of free memory.

## 1. Start RuaLens

```sh
curl -fsSLO https://github.com/rualens/rualens/releases/latest/download/install.sh
sh install.sh --local
```

`install.sh` asks a few questions, such as the installation folder, `./rualens` by default, and the administrator's
email: press Enter to keep the defaults. It checks Docker and the ports, downloads the latest release and checks its
signature, writes `.env` with random secrets, starts RuaLens and waits until it is ready, which takes a minute or two
the first time. It ends with the address, the administrator's email and password. Keep them: the password is not shown
again, and it is in `.env` as `RUALENS_ADMIN_PASSWORD`.

The commands of the next sections run in the installation folder:

```sh
cd rualens
docker compose ps -a
```

Every service should be running, and `bootstrap` should have exited with code 0 once it has configured sign-in.

:::note
Compose names the stack `rualens`, so `install.sh` stops if Docker already has another RuaLens stack on this
machine: the two would share their containers and data.
:::

## 2. Sign in

Open [http://localhost:8080](http://localhost:8080). You are sent to the sign-in page at `auth.localhost:8080`:
enter the administrator's email, then the password printed by `install.sh`.

Chrome, Firefox and Safari resolve `*.localhost` to your own computer. If your browser cannot open
`auth.localhost`, add this line to `/etc/hosts`:

```txt
127.0.0.1 auth.localhost
```

## 3. Create your organization

On the welcome page, enter a name, such as your company's, and select **Create**. You become the owner of the
organization, and the dashboard opens on a **Get started** checklist.

## 4. Add a domain

Select **Add domain** and enter a domain you send mail as, such as `example.com`. RuaLens checks its DNS records
right away; open it from **Domains** to see its DMARC, SPF and DKIM records and what to fix.

Domains are also added by themselves when reports for them arrive, so this step is optional.

## 5. Import reports

You have two ways to get reports into RuaLens.

### Import report files

If you already receive DMARC reports by email, save a few of them, attachments or whole messages, and import them:
select **Import report files** on the dashboard, or **Import reports** on the **Aggregate reports** and **Sources**
pages, or press <kbd>⌘</kbd> <kbd>K</kbd> (<kbd>Ctrl</kbd> <kbd>K</kbd>) and search for it. RuaLens accepts DMARC
XML, TLS report JSON, `.gz` and `.zip` archives and whole `.eml` messages, up to 50 files at a time.

No reports yet? Generate a set of realistic sample reports for the reserved `example.com` and `example.org` domains
and import the zip file:

```sh
curl -fsSLO https://raw.githubusercontent.com/rualens/rualens/main/scripts/generate-sample-reports.py
python3 generate-sample-reports.py --days 60 --out sample-reports.zip
```

The dialog lists each report as imported, already present or invalid. Open the **Dashboard**: the charts, domains
and top senders are filled in.

### Connect the mailbox that receives your reports

To have reports imported every day, connect the mailbox that the `rua` address of your domains delivers to:

1. Open **Sources** and select **Add source**.
2. Choose the kind of source: **IMAP mailbox** works with any mailbox that has a username and password. Gmail and
   Microsoft 365 appear once their apps are set up on the server, see
   [Mailbox connectors](/install/mailbox-connectors/).
3. For IMAP, enter the server, port, username and password, and the folder to read (the inbox by default).
4. Save. The first check starts right away; the source then checks the mailbox once a day.

By default a new source marks the messages it has read and moves those with reports to `Inbox/DMARC/Processed`.
You can change this under **After import**.

## 6. Publish the `rua` address

Receivers send aggregate reports to the address in the `rua` tag of your DMARC record. Point it at the mailbox you
connected, for example:

```txt
_dmarc.example.com. TXT "v=DMARC1; p=none; rua=mailto:dmarc@example.com"
```

Reports arrive the next day, as receivers send them once a day. If the mailbox is in another domain than the one
the record is for, that domain must also publish an authorization record; the DNS check of the domain names the
record to publish (see [Reports to another domain](/getting-started/dmarc/#reports-to-another-domain)).

## Explore without your own data

The [live demo](https://demo.rualens.app) runs the latest release with sample data.

## Stop or remove the stack

In the installation folder:

```sh
docker compose stop      # stop, keeping the data
docker compose down -v   # remove the containers and delete all the data
```

After `down -v`, delete the folder too before installing again.

## Next steps

- Install RuaLens on a server with HTTPS: [Installation](/install/).
- Learn the pages of the app: [User guide](/guide/).
