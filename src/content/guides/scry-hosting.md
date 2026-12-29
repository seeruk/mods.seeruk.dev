---
title: Hosting Scry
description: Set up the Scry connector mod and scryd service (Docker or native binary), put it behind HTTPS, and manage what visitors see.
order: 3
category: Hosting
---

Scry draws live web maps of your Minecraft server in visitors' browsers. It has two parts:

- **Connector (`scry-fabric`):** A Fabric mod on your Minecraft server that sends only what can be seen on your maps in a bespoke, optimised format.
- **Service (`scryd`):** Stores tiles and serves the web map as a single binary or container image. It can run on the same machine as the server or on a separate host.

Scry maps are public by default (no sign-in required). Review **What visitors see** below before sharing your map URL publicly.

## What you need

- A Fabric server (26.4 / 26.4.1, Fabric Loader 0.20.1 or newer, Java 25) with [Fabric API](https://modrinth.com/mod/fabric-api).
- A Linux, macOS, or Windows host for `scryd` (lightweight: maps render in visitors' browsers).
- A domain name and reverse proxy for HTTPS if exposed to the internet.

## Step 1: Set up the service

Grab `scryd` (or the container image details) from the [Scry Service & Docker](/scry/service/) page.

### Option A: Docker Compose

The image `ghcr.io/seeruk/scry` supports `linux/amd64` and `linux/arm64`. It reads `/etc/scry/config.yml` and stores maps in `/data` (running as UID `65532`).

```yaml
services:
  scry:
    image: ghcr.io/seeruk/scry:0.1
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - ./config.yml:/etc/scry/config.yml:ro
      - scry-data:/data

volumes:
  scry-data:
```

If you bind-mount a host directory instead of a named volume, make sure UID `65532` owns it (`chown 65532:65532 data`).

### Option B: Native binary

Unpack the archive and copy `config.dist.yml` to `config.yml`:

```bash
mkdir -p /opt/scry
tar -xzf scryd-0.1.7-linux-amd64.tar.gz -C /opt/scry --strip-components=1
cp /opt/scry/config.dist.yml /opt/scry/config.yml
```

Once configured below, start it with:

```bash
./scryd -config=/opt/scry/config.yml
```

On Linux, you can run it as a `systemd` service under a dedicated `scry` user. On macOS, use `launchd`; on Windows, run `scryd.exe -config=config.yml` via a scheduled task or service wrapper such as NSSM.

## Step 2: Configure the service

Whether you run `scryd` via Docker or as a native binary, create a secret key for each world (no spaces) with:

```bash
openssl rand -hex 32
```

Then configure your `config.yml`:

```yaml
http:
  address: "127.0.0.1:8080"

storage:
  path: /opt/scry/data

worlds:
  - id: my-world
    name: "My World"
    key: "change-this-to-a-long-secret"
```

When using the Docker image, `scryd` always listens on port `8080` and stores data in `/data` regardless of the `http` and `storage` settings in `config.yml`. Restart the service after changing its config.

## Step 3: Put it behind HTTPS

The connector sends its world key on every request, so always use HTTPS over the internet. If the connector runs on the same machine as `scryd`, it can connect directly to `http://127.0.0.1:8080`.

### Caddy

```text
map.example.com {
    reverse_proxy 127.0.0.1:8080
}
```

### nginx

Allow the asset pack upload (up to 128 MB) and keep proxy timeouts above 30 seconds for live updates:

```nginx
server {
    listen 443 ssl;
    server_name map.example.com;

    client_max_body_size 128m;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

## Step 4: Set up the connector

1. Place `scry-fabric-*.jar` and **Fabric API** into your Minecraft server's `mods/` folder.
2. Create `config/scry/config.yml` matching your service world ID and key:

```yaml
service:
  address: "https://map.example.com"
  world: "my-world"
  key: "change-this-to-a-long-secret"

asset_pack:
  accept_minecraft_eula: true
```

3. Start the server. On first start, the connector downloads Minecraft's client files directly from Mojang (about 110 MB) and builds the asset pack locally. It only rebuilds when the game version, connector, or configured resource packs change.

Once started, the connector imports explored chunks automatically (up to 100 chunks/second by default, throttled when the server is busy) and resumes cleanly across restarts.

## What visitors see

Hidden blocks never leave your server. You can also turn off live layers either in the connector (never sent) or in the service (stored, not shown):

<ul class="ref-list">
  <li>
    <p><strong>Players</strong></p>
    <p class="ref-meta">Connector: <code>players.show</code> · Service: <code>show_players</code></p>
    <p class="ref-desc">Live positions and skins (spectators and invisible players are always excluded).</p>
  </li>
  <li>
    <p><strong>Player health &amp; armour</strong></p>
    <p class="ref-meta">Connector: <code>players.show_stats</code> · Service: <code>show_player_stats</code></p>
    <p class="ref-desc">Whether health and armour bars appear next to online players.</p>
  </li>
  <li>
    <p><strong>Named banners</strong></p>
    <p class="ref-meta">Connector: <code>banners.show</code> · Service: <code>show_banners</code></p>
    <p class="ref-desc">Banners renamed in an anvil shown as map markers.</p>
  </li>
  <li>
    <p><strong>Other mods' layers</strong></p>
    <p class="ref-meta">Connector: <code>layers.hidden</code> · Service: <code>show_layers</code></p>
    <p class="ref-desc">Overlays from mods such as Seer's Resource Zones.</p>
  </li>
</ul>

## Admin commands

Operators (permission level 3 or higher) can use:

<ul class="ref-list">
  <li>
    <p><code>/scry import [map]</code></p>
    <p class="ref-desc">Re-imports all maps, or one named map (for example, <code>/scry import nether</code>).</p>
  </li>
  <li>
    <p><code>/scry players hide &lt;player&gt; [completely]</code></p>
    <p class="ref-desc">Hides a player on the map (or stops sending them completely).</p>
  </li>
  <li>
    <p><code>/scry players show &lt;player&gt;</code></p>
    <p class="ref-desc">Shows a hidden player again.</p>
  </li>
  <li>
    <p><code>/scry players hidden</code></p>
    <p class="ref-desc">Lists currently hidden players.</p>
  </li>
</ul>

## Updating

Always update the **service** first, then the **connector**. Use `scryd -version` to check your installed version and `scryd -formats` to print supported connector format versions as JSON.
