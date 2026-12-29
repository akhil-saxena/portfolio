# uptime-check

A Cloudflare Worker that runs every two hours. It checks the photo host, the main site, the
photos site, and that `/private/` on the photo host is still blocked. It emails once when
a check starts failing and once when everything recovers (state is kept in KV).

The recipient is a secret, not config, so it is not in this repo. It must be a verified
Email Routing destination on the zone.

```bash
../node_modules/.bin/wrangler secret put TO --config wrangler.jsonc
../node_modules/.bin/wrangler deploy --config wrangler.jsonc
```

To prove a deploy can send mail, deploy once with a `TEST_ONCE` var set to any new value:
the next run sends one test email and records `sent` or `failed` under the `test` key in KV.
