# photos.akhilsaxena.com

The photography site. A separate static Astro app that reuses the main site's photo
manifest (`../data`), design system and shared source (`../src`, aliased as `@site`).

```bash
# from this folder, using the repo root's node_modules
../node_modules/.bin/astro dev          # http://localhost:4410
../node_modules/.bin/astro build        # writes ./dist
../node_modules/.bin/wrangler deploy --config wrangler.jsonc
```

Deployed as the `photos-site` Worker (static assets only) on `photos.akhilsaxena.com`.
Photo places are set in `src/highlights.ts` until they move into the manifest.
