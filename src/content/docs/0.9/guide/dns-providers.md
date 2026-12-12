---
title: DNS providers
description: Connect the accounts that host your DNS zones, so RuaLens can
  publish suggested fixes and policy steps after you confirm, with the
  credentials and permissions each provider needs.
sidebar:
  order: 8
slug: 0.9/guide/dns-providers
---

:::note[Added in v0.9]
DNS providers are new in RuaLens 0.9. Before, every record RuaLens suggested had to be copied to the DNS by hand.
:::

A DNS provider connection is an account at the service that hosts the zones of your domains. With one, RuaLens
publishes the records it suggests instead of leaving them for you to copy:

* the [suggested fixes](/0.9/guide/domains/#applying-a-suggested-fix) of the DNS checks;
* the next step of the [policy rollout](/0.9/guide/domains/#policy-rollout);
* the DMARC and authorization records of [domains added in bulk](/0.9/guide/domains/#adding-domains-in-bulk).

RuaLens changes a record only after you confirm the change, and only TXT records: the DMARC, SPF, TLS-RPT and
MTA-STS records, and the `_report._dmarc` records that authorize an external report destination. Other TXT records at the same
name, such as a site verification, are left as they are. Every change is recorded in the audit log of the
organization, with the old and the new record.

![The DNS providers page with a Connect provider button and one connection, Demo DNS, an RFC 2136 server marked Connected, with its five zones entered by hand, the domains of the organization they serve, when it was last checked, and the Edit and Check buttons.](../../../../assets/guide/0.9/dns-providers.png)

## Connecting a provider

Owners and admins open **DNS providers** under **Setup** in the sidebar and click **Connect provider**. The form asks
for a name, the provider and its credentials. Before saving, RuaLens connects with them and lists the zones of the
account; a connection that fails is not saved. The credentials are stored encrypted and never shown again: leave a
secret field empty when editing a connection to keep it.

![The Connect provider form for Cloudflare: a name and an API token, with a note on creating a token limited to reading the zones and editing their DNS records.](../../../../assets/guide/0.9/dns-connect.png)

Each connection lists its zones and the domains of the organization they serve. A domain uses the connection with the
zone closest to it: a connection holding `example.com` serves `example.com` and `mail.example.com`, unless another one
holds `mail.example.com` itself. **Check** connects again and refreshes the zones; a connection whose last check failed
shows **Failing** with the error. **Remove** forgets the credentials and changes nothing at the provider.

Some providers cannot list the zones of an account: their form asks for the zones, one per line, and the list shows
them as **entered by hand**. Add a zone there when you move a domain to that account.

:::tip[Least privilege]
Create credentials for RuaLens alone, with only the permissions the tables below give: reading the zones and editing
their records. Where the provider allows it, limit them to the zones of your domains.
:::

## Servers on a private network

RuaLens refuses to connect to private, loopback and link-local addresses, so that a URL given in the form cannot reach
the services of its own network. To connect a DNS server or control panel on your network, such as a BIND server or a
PowerDNS API on `10.0.0.53`, set [`RUALENS_DNS_ALLOW_PRIVATE`](/0.9/configuration/variables/#dns-providers) to `true`.

Every call to a provider times out after a minute.

## Providers

The **Zones** column says whether RuaLens lists the zones of the account or they are entered by hand.

### Cloud platforms

| Provider | Credentials | Least permissions | Zones |
| --- | --- | --- | --- |
| **Amazon Route 53** | Access key ID and secret access key of an IAM user. | `route53:ListHostedZones`, `route53:ListResourceRecordSets` and `route53:ChangeResourceRecordSets`, optionally limited to the hosted zones of your domains. | Listed |
| **Azure DNS** | Tenant ID, client ID and client secret of an app registration, the subscription ID, and optionally the resource group of the zones. | The **DNS Zone Contributor** role on the resource group of the zones, or on the subscription when no resource group is given. | Listed |
| **Google Cloud DNS** | The JSON key of a service account, and the project ID when the zones are in another project. | The **DNS Administrator** role, or a custom role with `dns.managedZones.list`, `dns.resourceRecordSets.*` and `dns.changes.create`. | Listed |
| **Oracle Cloud Infrastructure DNS** | Tenancy OCID, user OCID, the fingerprint and PEM private key of an API key of the user, its passphrase if any, the region, and the compartment OCID of the zones (the tenancy when empty). | A group policy such as `Allow group rualens to manage dns in compartment dns`. | Listed |
| **Alibaba Cloud DNS** | AccessKey ID and secret of a RAM user, and optionally the region. | The `AliyunDNSFullAccess` policy. | By hand |
| **Tencent Cloud DNSPod** | SecretId and SecretKey of a CAM user. | The `QcloudDNSPodFullAccess` policy. | By hand |
| **Huawei Cloud DNS** | Access key ID and secret of an IAM user, and optionally the region. | The **DNS FullAccess** policy. | By hand |
| **OpenStack Designate** | The Identity (Keystone) v3 URL of the cloud, from its `clouds.yaml` or openrc file, an application credential ID and secret, and the region when the cloud has more than one. | An application credential of the project holding the zones, with a role allowed to change records (usually `member`). | Listed |
| **Exoscale** | API key and secret. | An IAM role allowing `list-dns-domains`, `list-dns-domain-records`, `create-dns-domain-record` and `delete-dns-domain-record`. | Listed |

### Managed DNS

| Provider | Credentials | Least permissions | Zones |
| --- | --- | --- | --- |
| **Cloudflare** | An API token. | **Zone: Read** and **DNS: Edit**, for all zones or only those of your domains. | Listed |
| **Akamai Edge DNS** | The host, client token, access token and client secret of an API client. | **READ-WRITE** access to the Edge DNS API (DNS—Zone Record Management). | Listed |
| **IBM NS1 Connect** | An API key. | **View zones** and **Manage zones**, optionally limited to the zones of your domains. | Listed |
| **Constellix** | API key and secret key, from **Edit My Info** in the portal. | The keys have the access of the user they belong to. | Listed |
| **DNS Made Easy** | API key and secret key, from the account information. | The keys have the access of the user they belong to. | By hand |
| **ClouDNS** | The auth ID of an API user, or the auth ID of an API sub-user, and its password. | An API sub-user limited to the zones of your domains. | Listed |
| **Bunny DNS** | The API key of the account, under **Account settings**. | The key has the access of the account. | Listed |
| **Gcore** | A permanent API token. | A token of a user with the **Engineers** role. | By hand |
| **easyDNS** | API token and key, from the REST API section of the account. | The keys have the access of the account. | By hand |
| **LuaDNS** | The account email and an API key from the account settings. | The key has the access of the account. | Listed |
| **DNSimple** | An account access token, not a user token, and optionally the account ID (found from the token when empty). | An account token; DNSimple tokens are not scoped further. | By hand |
| **deSEC** | A token. | No extra permission: leave **Create domains**, **Delete domains** and **Manage tokens** off, and optionally limit the token to the TXT records of your domains with a token policy. | Listed |

### Hosting providers

| Provider | Credentials | Least permissions | Zones |
| --- | --- | --- | --- |
| **OVHcloud** | The endpoint, and the application key, application secret and consumer key of an application created at the endpoint's `createToken` page. | `GET`, `POST` and `DELETE` on `/domain/zone/*`, or on `/domain/zone/<zone>/*` for each of your zones. | By hand |
| **Hetzner** | A Hetzner Console API token. | A **Read & Write** token of the project holding the zones. Zones still on the old DNS Console must be moved to a project first. | Listed |
| **DigitalOcean** | A personal access token. | The `domain:read`, `domain:create`, `domain:update` and `domain:delete` scopes. | By hand |
| **Akamai Cloud (Linode)** | A personal access token. | **Read/Write** access to **Domains** only. | Listed |
| **Vultr** | The personal access API key. | The key has the access of the user: allow the IP address of the RuaLens server in its access control. | Listed |
| **Scaleway** | The secret key of an API key, and the organization ID. | An IAM policy with the `DomainsDNSFullAccess` permission set. | By hand |
| **IONOS** | A key of the IONOS DNS API, in the form `prefix.secret`, from the developer portal. | DNS API keys are not scoped further. | Listed |
| **Infomaniak** | A token of the Infomaniak API. | The `domain:read` and `dns:write` scopes. | By hand |
| **netcup** | The customer number, and an API key and API password from the Customer Control Panel. | API keys have the access of the customer account. | By hand |
| **Hostinger** | An API token from the API page of hPanel's account settings. | Tokens have the access of the account. | Listed |
| **TransIP** | The login name and the private key of a key pair created in the API settings of the control panel. | A key pair; restrict it to the IP address of the RuaLens server when the server's address is fixed. | Listed |
| **LeaseWeb** | An API key from the Customer Portal, under **API Keys**. | Keys have the access of the account. | Listed |
| **DreamHost** | An API key. | Only the `dns-list_records`, `dns-add_record` and `dns-remove_record` functions. | Listed |
| **Netlify DNS** | A personal access token. | A token of a member of the team that owns the DNS zones. | Listed |
| **Vercel** | An access token. | A token scoped to the team or account that owns the domains. | By hand |

### Registrars

| Provider | Credentials | Least permissions | Zones |
| --- | --- | --- | --- |
| **Gandi** | A personal access token. | The **Manage domain name technical configurations** permission, optionally limited to your domains. | By hand |
| **Porkbun** | API key and secret API key. | Turn on **API Access** for each domain in the domain management page; the others stay out of reach. | Listed |
| **Name.com** | The username and a production API token. | Tokens have the access of the account. | Listed |
| **NameSilo** | An API key from the API Manager. | Keys have the access of the account; restrict the key to the IP address of the RuaLens server. | By hand |
| **INWX** | The username and password, and the shared secret of the two-factor authentication when it is on. | A sub-account limited to the DNS of your domains. | By hand |
| **Spaceship** | API key and secret. | The **DNS records** read and write permissions. | By hand |
| **Domeneshop** | API token and secret, from the API page of the control panel. | Tokens have the access of the account. | Listed |
| **Loopia** | An API username and password. | An API user with `getZoneRecords`, `addZoneRecord` and `removeZoneRecord` only. | By hand |
| **Mythic Beasts** | API key ID and secret. | A key with DNS API access to your zones only. | By hand |
| **GoDaddy** | A production API key and secret. | GoDaddy opens its DNS API only to accounts with at least 10 domains or a Discount Domain Club plan. | By hand |
| **Namecheap** | The username, an API key and the public IP address of the RuaLens server. | Namecheap opens its API to accounts that meet its requirements, and only from the IP addresses on the API allowlist of the profile: add the server's address there. | By hand |

### Self-hosted servers and control panels

These usually run on your own network: see [Servers on a private network](#servers-on-a-private-network).

| Provider | Credentials | Least permissions | Zones |
| --- | --- | --- | --- |
| **RFC 2136 dynamic updates** (BIND, Knot, PowerDNS, Windows DNS) | The primary server of the zones with its port (`ns1.example.com:53`), and the name, algorithm and base64 secret of a TSIG key. | A TSIG key allowed to update the zones and to transfer them (AXFR), which is how RuaLens reads the records. In BIND, `update-policy { grant rualens-key zonesub TXT; };` and `allow-transfer { key rualens-key; };`. | By hand |
| **PowerDNS** | The URL of the PowerDNS Authoritative web server with the API turned on, the server ID (`localhost` by default) and the `api-key` of its configuration. | The API key has full access to the server: put the API behind a reverse proxy with https and restrict it to the RuaLens server. | Listed |
| **BlueCat Address Manager** | The Address Manager URL, an API username and password, the configuration and the DNS view. | A user with API access and change rights on the zones. | By hand |
| **Mail-in-a-Box** | The box URL, and the email and password of an administrator. | Only administrators can change DNS records. The account must not use two-factor authentication, as the API accepts no one-time code. | Listed |
| **cPanel** | The cPanel URL (port 2083), the username of the account that owns the domains and an API token from **Security**, **Manage API Tokens**. | A token of the account that owns the domains, optionally with an expiry. | Listed |
| **Plesk** | The Plesk URL (port 8443) and a secret key, made with `plesk bin secret_key --create` or through the REST API. | Secret keys act as the administrator: restrict the key to the IP address of the RuaLens server with `-ip-address`. | Listed |
| **DirectAdmin** | The DirectAdmin URL (port 2222), the username and a login key. | A login key allowed to run `CMD_API_DNS_CONTROL` and `CMD_API_SHOW_DOMAINS` only. | By hand |
| **ISPConfig** | The URL of the remote API (`https://panel.example.com:8080/remote/json.php`), and a remote user and password. | A remote user with the **DNS zone functions** and **DNS txt functions** only. | Listed |

Missing a provider? [Open an issue](https://github.com/rualens/rualens/issues/new) with its name and a link to its
API documentation.
