# Cloudflare

Look up a zone, check its status and nameservers, and inspect DNS records.
With DNS Write, a Sprite can also create a record or edit one by ID.

## Setup

1. Create a dedicated user API token under **User settings → API credentials
   → API tokens** in Cloudflare. Restrict it to the zones the Sprite needs.
2. For inventory, grant **DNS Read**. For changes, use a separate token
   with **DNS Write** restricted to one zone. It can also read records.
   Add **Zone Read** to discover zones by name, or copy the
   [zone ID](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/)
   from Cloudflare and go straight to its records. See the
   [permission reference](https://developers.cloudflare.com/fundamentals/api/reference/permissions/).
3. Save the token in Sprites. Verification checks the token's status only.
   A successful read does not confirm write access.

**Existing connections** with DNS Write tokens can use the new routes as
soon as the connector is updated. Use a DNS Read token for any connection
that should stay read-only.

## Inspect a hostname

Set `GATEWAY` to the connection URL without a trailing slash. Set `ZONE_ID`
to the target zone ID and `HOSTNAME` to a fully qualified record name.

```sh
curl -fsS --get "$GATEWAY/zones/$ZONE_ID/dns_records" \
  --data-urlencode "name=$HOSTNAME" --data-urlencode "type=A" \
  --data-urlencode 'cursor=' --data-urlencode 'per_page=20'
```

For each result, check `id`, `name`, `type`, `content` and `proxied`. Use
the record ID to request details. To continue a DNS list, URL-encode the
returned `result_info.cursor` as the next `cursor` with the same filters.
Zone lists use `page` and `per_page`.

## Create and edit a test record

Set `ZONE_ID` to a test zone and replace `_sprites-check.example.com` with
an unused name in that zone. This creates a real TXT record. Its value can
become public.

```sh
curl -fsS "$GATEWAY/zones/$ZONE_ID/dns_records" \
  --json '{"type":"TXT","name":"_sprites-check.example.com","content":"\"sprites-test\"","ttl":300}'
```

Check `success` and `errors`, then set `RECORD_ID` to the returned `result.id`.
Read the record back and confirm its name, type and value before editing.

```sh
record="$GATEWAY/zones/$ZONE_ID/dns_records/$RECORD_ID"
curl -fsS "$record"
```

Save the original fields. For the TXT record you just created, keep its
type and change only the [comment](https://developers.cloudflare.com/dns/manage-dns-records/reference/record-attributes/).
Comments are available on primary and partial zones and do not change DNS answers.

```sh
curl -fsS --request PATCH "$record" --json '{"type":"TXT","comment":"Checked in staging"}'
curl -fsS "$record"
```

After a timeout, check by name and type or by ID before retrying. The
write may have succeeded. Remove the test record in Cloudflare when done.
TTL controls caching and does not remove the record.

## Scope and data visibility

The connector forwards five GET routes and two single-record writes.
Zone responses can include account metadata. DNS records can expose origin
addresses, verification values, comments and tags.

The route list does not restrict names, record types or editable fields.
Within the token's zones, writes can redirect web traffic or email, expose
an origin by changing proxy status, or publish domain verification records.
Each request changes one record, but a Sprite can make multiple requests.

The connector accepts 32-character hexadecimal zone and record IDs. This
keeps literal paths such as `dns_records/export` and `dns_records/usage`
from matching a record ID. The manifest examples use 32 As for a zone and
32 Bs for a record. Replace them with IDs from Cloudflare.

The connector excludes `PUT`, `DELETE`, batches, imports, exports, scans,
zone settings, cache changes, deployments, storage, databases, logs and
account management.

Cloudflare lists no separate API fee for token verification, zone lookups
or DNS record operations. [Record quotas](https://developers.cloudflare.com/dns/manage-dns-records/#dns-records-quota)
depend on your plan. DNS changes can affect billable traffic.

## API references

All paths are relative to `https://api.cloudflare.com/client/v4`. Append them
to the Sprites gateway URL without repeating `/client/v4`.

### Token check

| Path | Method and API reference |
| --- | --- |
| `/user/tokens/verify` | [GET](https://developers.cloudflare.com/api/user/tokens/methods/verify/) |

### Zone inventory

| Path | Method and API reference |
| --- | --- |
| `/zones` | [GET](https://developers.cloudflare.com/api/zones/methods/list/) |
| `/zones/:zone_id` | [GET](https://developers.cloudflare.com/api/zones/methods/get/) |

### DNS records

| Path | Method and API reference |
| --- | --- |
| `/zones/:zone_id/dns_records` | [GET](https://developers.cloudflare.com/api/dns/records/methods/list/) · [POST](https://developers.cloudflare.com/api/dns/records/methods/create/) |
| `/zones/:zone_id/dns_records/:dns_record_id` | [GET](https://developers.cloudflare.com/api/dns/records/methods/get/) · [PATCH](https://developers.cloudflare.com/api/dns/records/methods/edit/) |

## Verification

Use a dedicated [user API token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
restricted to the resources you intend to share. The gateway sends it as a
bearer token. [Account tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/)
need an account ID to verify, which the fixed probe cannot supply.

With the secret already in the environment, run

```sh
node scripts/check-connectors.mjs cloudflare
npx --yes ajv-cli@5 validate --spec=draft2020 --strict=false -s v1/schema.json -d connectors/cloudflare/connector.json
node scripts/probe.mjs cloudflare --key-env CLOUDFLARE_API_TOKEN
```

The [documented success response](https://developers.cloudflare.com/api/user/tokens/methods/verify/) must report
`success: true`, a nonempty token ID, `active` status and an empty `errors`
array. Verification does not check product permissions. A rejected token
returns 401. A malformed bearer header can instead return 400 with code
6003. Other 400 responses and access restrictions are left distinct.

[Rate limits](https://developers.cloudflare.com/fundamentals/api/reference/limits/)
are shared across calls. Inspect `ratelimit` and `ratelimit-policy`, honor
`retry-after` on 429 and keep `cf-ray` for support.

## Icons

The cloud logo comes from the navigation header of the
[Cloudflare press kit](https://www.cloudflare.com/press/press-kit/).
`icon.svg` uses the two original paths and colors. `mark.svg` uses the
same paths in `currentColor`.

The logo belongs to Cloudflare, Inc. This community connector is unaffiliated.
[Cloudflare's trademark guidelines](https://www.cloudflare.com/trademark/)
require written permission for logo use. No separate redistribution
license or written permission has been verified. Confirm permission
before shipping these icons.
