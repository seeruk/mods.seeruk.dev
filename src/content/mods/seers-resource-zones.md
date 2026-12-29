---
title: Seer's Resource Zones
---

Marks groups of chunks inside the normal dimensions as **resource zones**, letting players know those areas will be reset periodically while keeping their locations fixed.

Because resource zones stay in the same place inside the Overworld, Nether, and End, you can safely build permanent transport routes (like Nether ice highways or portals) right up to them and still gather fresh terrain whenever admins reset the zone.

## What it does

- **Clear action bar warning:** While you are inside a resource zone, a notice stays in your action bar so you always know anything built there will eventually be reset.
- **Visible zone borders:** Turn borders on with a command to see where zones start and end.
- **Optional client visuals:** Vanilla players see particle outlines near them. Installing the mod on your client replaces those particles with crisp, world-border-style translucent walls visible across your full render distance.
- **Live web map support:** When [Scry](/scry/) is installed, zones appear directly on the web map with their name and description.
- **Safe resets:** When admins reset a zone, anyone who logged out inside it is moved back to their respawn point (or world spawn) on next join and told why.

## Player commands

Borders are off by default, and the server remembers your choice once you turn them on.

<ul class="ref-list">
  <li>
    <p><code>/resourcezones borders</code></p>
    <p class="ref-desc">Shows whether borders are on and your particle settings.</p>
  </li>
  <li>
    <p><code>/resourcezones borders &lt;on|off&gt;</code></p>
    <p class="ref-desc">Turns zone borders on or off (walls with the client mod, particles otherwise).</p>
  </li>
  <li>
    <p><code>/resourcezones borders particles</code></p>
    <p class="ref-desc">Shows your fallback particle settings.</p>
  </li>
  <li>
    <p><code>/resourcezones borders particles &lt;low|medium|high&gt;</code></p>
    <p class="ref-desc">Sets particle density when using particle outlines.</p>
  </li>
  <li>
    <p><code>/resourcezones borders particles style &lt;band|wall&gt;</code></p>
    <p class="ref-desc">Chooses a short band at your height or a taller wall.</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for server editing and reset instructions, configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Admin guide &amp; commands</summary>

**Tip:** Biome flood-fill (`/resourcezones add biome <biome>`) is usually the fastest way to create a zone, since most resource zones follow a biome boundary. You can also stage individual chunks, rectangles, or fly-through edits using the commands below.

Changes are staged before saving so you can review them with chunk markers before committing. Changes are discarded if you log out before committing.

<ul class="ref-list">
  <li>
    <p><code>/resourcezones add [x1 z1 [x2 z2]]</code></p>
    <p class="ref-desc">Stages adding your chunk, the chunk at <code>x1 z1</code>, or the rectangle to <code>x2 z2</code>.</p>
  </li>
  <li>
    <p><code>/resourcezones add biome &lt;biome&gt; [radius] [x z]</code></p>
    <p class="ref-desc">Stages flood-filling connected <code>2×2</code> chunk tiles matching <code>&lt;biome&gt;</code>.</p>
  </li>
  <li>
    <p><code>/resourcezones remove [x1 z1 [x2 z2]]</code></p>
    <p class="ref-desc">Stages removing your chunk, the chunk at <code>x1 z1</code>, or the rectangle to <code>x2 z2</code>.</p>
  </li>
  <li>
    <p><code>/resourcezones remove biome &lt;biome&gt; [radius] [x z]</code></p>
    <p class="ref-desc">Stages removing connected <code>2×2</code> tiles in zones matching <code>&lt;biome&gt;</code>.</p>
  </li>
  <li>
    <p><code>/resourcezones remove zone [x z]</code></p>
    <p class="ref-desc">Stages removing the entire resource zone connected to your chunk or <code>x z</code>.</p>
  </li>
  <li>
    <p><code>/resourcezones edit</code></p>
    <p class="ref-desc">Shows what you are currently editing.</p>
  </li>
  <li>
    <p><code>/resourcezones edit &lt;add|remove&gt;</code></p>
    <p class="ref-desc">Starts marking chunks as you fly over them.</p>
  </li>
  <li>
    <p><code>/resourcezones edit pause</code></p>
    <p class="ref-desc">Pauses fly-through marking while keeping staged changes.</p>
  </li>
  <li>
    <p><code>/resourcezones commit</code></p>
    <p class="ref-desc">Saves all staged changes and exits editing mode.</p>
  </li>
  <li>
    <p><code>/resourcezones discard</code></p>
    <p class="ref-desc">Throws away staged changes and exits editing mode.</p>
  </li>
</ul>

### Editing tips

- Biome flood-fills default to a radius of 32 chunks (max 128) and sample the biome generator across build height on a `2×2` horizontal grid every 16 blocks vertically without loading chunks.
- Rectangle commands include every chunk touched by the two block corners (up to 16,384 chunks per command).
- When editing from the server console, at least `x1 z1` is required, changes apply immediately without staging, and commands target the Overworld unless wrapped in `/execute in <dimension> run ...`.

### Resetting zones

Whenever zones change (and on server start), each dimension's zone chunks are exported as an MCA Selector selection file, such as `resource-zones/minecraft/overworld.csv`. The mod never deletes chunks itself.

To reset a zone, stop the server, delete the selected chunks with [MCA Selector](https://github.com/Querz/mcaselector), and start the server again:

```bash
java -jar mcaselector.jar --mode delete --world <world>/dimensions/minecraft/overworld --selection resource-zones/minecraft/overworld.csv
```

When the server starts back up, it detects the reset chunks and moves any players who logged out inside them to their respawn point (or world spawn).

</details>

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-resource-zones/config.yml` (see `config.dist.yml` next to it for every setting and default).

<ul class="ref-list">
  <li>
    <p><code>notice</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Kept in the action bar while a player is in a resource zone.</p>
  </li>
  <li>
    <p><code>borders.colour</code></p>
    <p class="ref-meta">Default: <code>gold</code></p>
    <p class="ref-desc">Colour for rendered walls and fallback particles (name or hex).</p>
  </li>
  <li>
    <p><code>borders.particles.radius_blocks</code></p>
    <p class="ref-meta">Default: <code>16</code></p>
    <p class="ref-desc">Horizontal block radius around each player for particle outlines. Raising this much higher can hit the client particle cap with <code>wall</code> + <code>high</code>.</p>
  </li>
  <li>
    <p><code>messages.borders.*</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Messages for <code>status</code>, <code>turned_on</code>, <code>turned_off</code>, and <code>particles.{settings,intensity_set,style_set}</code>. Supports <code>${state}</code>, <code>${intensity}</code>, and <code>${style}</code>.</p>
  </li>
  <li>
    <p><code>edit.status</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Kept in the action bar while editing zones.</p>
  </li>
  <li>
    <p><code>edit.markers.radius_chunks</code></p>
    <p class="ref-meta">Default: <code>8</code></p>
    <p class="ref-desc">Chunk radius around an editing admin for markers.</p>
  </li>
  <li>
    <p><code>edit.markers.colours.{zone,added,removed}</code></p>
    <p class="ref-meta">Defaults: <code>blue</code>, <code>green</code>, <code>red</code></p>
    <p class="ref-desc">Marker colours for existing zones, staged additions, and staged removals.</p>
  </li>
  <li>
    <p><code>reset.moved_to_respawn_point</code> / <code>reset.moved_to_spawn</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Sent when a player is moved after logging out inside a reset chunk.</p>
  </li>
  <li>
    <p><code>export.folder</code></p>
    <p class="ref-meta">Default: <code>resource-zones</code></p>
    <p class="ref-desc">Folder for exported MCA Selector CSV files inside the server directory.</p>
  </li>
  <li>
    <p><code>scry.layer</code> / <code>scry.colour</code> / <code>scry.name</code> / <code>scry.description</code></p>
    <p class="ref-meta">Defaults: <code>Resource zones</code>, <code>gold</code>, <code>Resource zone</code>, see <code>config.dist.yml</code></p>
    <p class="ref-desc">Appearance on Scry's maps. Names up to 50 characters; descriptions up to 200 characters and support <code>${chunks}</code>.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_resource_zones.zone_ticks</code></p>
    <p class="ref-desc">Total ticks a player has spent in resource zones.</p>
  </li>
  <li>
    <p><code>seers_resource_zones.zone_entries</code></p>
    <p class="ref-desc">Total times a player has entered a resource zone.</p>
  </li>
  <li>
    <p><code>seers_resource_zones.blocks_mined</code></p>
    <p class="ref-desc">Total blocks a player has broken in resource zones.</p>
  </li>
</ul>

Only players in Survival count towards these objectives, and admins editing zones are excluded from zone ticks and entries. Objectives recreate automatically on restart if removed.

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### ResourceZoneEvents.CHANGED

Fired when chunks are added to or removed from a dimension's resource zones. Only fired when they actually change.

```text
dev.seeruk.bundle.resourcezones.api.ResourceZoneEvents.CHANGED
```

**Callback signature:**

```java
void onChanged(MinecraftServer server, ResourceKey<Level> dimension);
```

<ul class="ref-list">
  <li>
    <p><code>server</code></p>
    <p class="ref-desc">The running Minecraft server instance.</p>
  </li>
  <li>
    <p><code>dimension</code></p>
    <p class="ref-desc">The dimension whose resource zones changed.</p>
  </li>
</ul>

#### ResourceZoneEvents.RESET

Fired at most once each time the server starts, if any generated zone chunks were deleted while it was stopped.

```text
dev.seeruk.bundle.resourcezones.api.ResourceZoneEvents.RESET
```

**Callback signature:**

```java
void onReset(MinecraftServer server, Map<ResourceKey<Level>, Set<ChunkPos>> chunks);
```

<ul class="ref-list">
  <li>
    <p><code>server</code></p>
    <p class="ref-desc">The running Minecraft server instance.</p>
  </li>
  <li>
    <p><code>chunks</code></p>
    <p class="ref-desc">Every reset chunk, grouped by dimension.</p>
  </li>
</ul>

#### ResourceZoneEvents.PLAYER_ENTERED and PLAYER_LEFT

Fired when a Survival player enters a resource zone from outside one, or leaves one (excluding edits, logins/logouts, and gamemode changes).

```text
dev.seeruk.bundle.resourcezones.api.ResourceZoneEvents.PLAYER_ENTERED
dev.seeruk.bundle.resourcezones.api.ResourceZoneEvents.PLAYER_LEFT
```

**Callback signature:**

```java
void onPlayerMoved(ServerPlayer player);
```

<ul class="ref-list">
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The Survival player who entered or left a resource zone.</p>
  </li>
</ul>

</details>
