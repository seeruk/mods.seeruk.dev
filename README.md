# mods.seeruk.dev

Documentation and downloads site for Seer's Minecraft mods (`seeruk/bundle`) and `seeruk/scry`, built with Astro, React islands, and plain CSS tokens, deployed to Cloudflare Workers (Static Assets).

## Local development

Requires Node 26+.

```bash
npm install
npm run dev
```

`npm run build` automatically runs `scripts/sync-releases.ts` first to fetch `release-meta.json` assets from GitHub Releases and resolve third-party Modrinth dependencies. Set `GITHUB_TOKEN` locally to avoid GitHub API rate limits, or run `npm run sync -- --offline` to reuse the cached manifest.

### PixelArtIcons Pro

This repo keeps the full PixelArtIcons pack out of git. After installing dependencies (or updating `pixelarticons`), upgrade the installed package locally with:

```bash
PIXELARTICONS_LICENSE_KEY="your-key" npm run icons:upgrade
```

In Fish shell:

```fish
env PIXELARTICONS_LICENSE_KEY="your-key" npm run icons:upgrade
```

If `PIXELARTICONS_LICENSE_KEY` is already exported in your shell (for example in `~/.zshrc`, or `set -gx PIXELARTICONS_LICENSE_KEY "your-key"` in `~/.config/fish/config.fish`), just run `npm run icons:upgrade`.

## Useful scripts

- `npm run sync`: Fetch and validate release metadata from GitHub Releases and Modrinth.
- `npm run icons:upgrade`: Upgrade `node_modules/pixelarticons` using `PIXELARTICONS_LICENSE_KEY`.
- `npm run check`: Run `astro check` and `tsc --noEmit`.
- `npm run build`: Sync metadata and build the static site to `./dist`.
- `npm run check:deploy`: Validate the Cloudflare Workers config with `wrangler deploy --dry-run`.
- `npm run preview:worker`: Preview `./dist` locally with Wrangler.

## Release metadata contract

See [`src/lib/schema.ts`](src/lib/schema.ts) (`ReleaseMetaSchema`). Releases without a `release-meta.json` asset are skipped.

## CI / Deployment secrets

Repository secrets in `seeruk/mods.seeruk.dev`:

- `CLOUDFLARE_API_TOKEN` (required) with **Account → Workers Scripts → Edit** (add **User → User Details → Read** if needed by Wrangler).
- `CLOUDFLARE_ACCOUNT_ID` (required) Cloudflare account ID.
- `PIXELARTICONS_LICENSE_KEY` (optional) used by `deploy.yml` to run `npm run icons:upgrade` after `npm ci`.

The Worker configuration lives in [`wrangler.jsonc`](wrangler.jsonc) using Workers Static Assets (`./dist`), with no server-side entrypoint. Attach the `mods.seeruk.dev` custom domain in the Cloudflare dashboard under the Worker's **Settings → Domains & Routes**.

To trigger a rebuild from `seeruk/bundle` or `seeruk/scry`, add a fine-grained PAT with **Actions: Read and write** on `seeruk/mods.seeruk.dev` as `DOCS_DISPATCH_TOKEN` in those repos and dispatch `deploy.yml`.

## Licence

[AGPL 3.0](LICENSE)
