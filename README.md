# mods.seeruk.dev

Static documentation and download site for Seer's Minecraft mods (`seeruk/bundle`) and `seeruk/scry`, built with Astro Starlight and deployed to Cloudflare Workers (Static Assets).

## Local development

Requires Node 26+.

```bash
npm install
npm run dev
```

`npm run build` automatically runs `scripts/sync-releases.ts` first to fetch `release-meta.json` assets from GitHub Releases and resolve third-party Modrinth dependencies. Set `GITHUB_TOKEN` locally to avoid GitHub API rate limits, or run `npm run sync -- --offline` to reuse the cached manifest.

## Release metadata contract

See [`src/lib/schema.ts`](src/lib/schema.ts) (`ReleaseMetaSchema`). Releases without a `release-meta.json` asset are skipped.

## CI / Deployment secrets

Repository secrets required in `seeruk/mods.seeruk.dev`:

- `CLOUDFLARE_API_TOKEN` — custom API token with **Account → Workers Scripts → Edit** (scoped to your account; add **User → User Details → Read** if needed by Wrangler)
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID

The Worker configuration lives in [`wrangler.jsonc`](wrangler.jsonc) using Workers Static Assets (`./dist`), with no server-side entrypoint. Attach the `mods.seeruk.dev` custom domain in the Cloudflare dashboard under the Worker's **Settings → Domains & Routes**.

To trigger a rebuild from `seeruk/bundle` or `seeruk/scry`, add a fine-grained PAT with **Actions: Read and write** on `seeruk/mods.seeruk.dev` as a secret in those repos and dispatch `deploy.yml`.

## Licence

[AGPL 3.0](LICENSE)
