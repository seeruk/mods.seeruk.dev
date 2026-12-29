---
title: Seer's AFK
---

A lightweight server-side mod that notices when players go idle, marks them as AFK in the tab list, and stops them from holding up sleeping through the night.

## What it does

- **Tab list status:** AFK players are tagged `[AFK]` and moved to the bottom of the tab list.
- **Sleep friendly:** Players who are AFK do not count toward the number of players needed to skip the night.
- **Automatic detection:** Goes idle automatically after the server's configured timeout (5 minutes by default).
- **Broadcast messages:** Lets everyone know when someone goes AFK and when they come back.

## Player commands

<ul class="ref-list">
  <li>
    <p><code>/afk</code></p>
    <p class="ref-desc">Toggles your AFK status immediately.</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for server configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-afk/config.yml` (see `config.dist.yml` next to it for every setting and its default).

<ul class="ref-list">
  <li>
    <p><code>timeout_seconds</code></p>
    <p class="ref-meta">Default: <code>300</code></p>
    <p class="ref-desc">How long a player can be idle before being marked AFK.</p>
  </li>
  <li>
    <p><code>tab_list_name</code></p>
    <p class="ref-meta">Default: <code>${tab_list_name} &lt;gray&gt;[AFK]&lt;/gray&gt;</code></p>
    <p class="ref-desc">How AFK players are shown in the tab list.</p>
  </li>
  <li>
    <p><code>messages.afk</code></p>
    <p class="ref-meta">Default: <code>&lt;yellow&gt;${display_name} is now AFK&lt;/yellow&gt;</code></p>
    <p class="ref-desc">Broadcast when a player goes AFK.</p>
  </li>
  <li>
    <p><code>messages.back</code></p>
    <p class="ref-meta">Default: <code>&lt;yellow&gt;${display_name} is no longer AFK&lt;/yellow&gt;</code></p>
    <p class="ref-desc">Broadcast when a player comes back.</p>
  </li>
</ul>

Messages support [Text Placeholder API formatting](https://placeholders.pb4.eu/user/text-format/). `${tab_list_name}` is the player's normal tab list name (including any nickname), and `${display_name}` is how their name appears in chat (including nickname and team colours).

Vanilla can also kick idle players using `player-idle-timeout` in `server.properties` (in minutes, off by default). If you enable it, set it higher than `timeout_seconds` so players are shown as AFK before being kicked.

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_afk.afk_ticks</code></p>
    <p class="ref-desc">Total number of ticks a player has spent AFK.</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### API

Check whether a player is currently AFK:

```java
dev.seeruk.bundle.afk.api.AfkPlayers.isAfk(player)
```

### Events

#### AfkEvents.STATUS_CHANGED

Fired when a player's AFK status changes, by any means. Not fired when an AFK player disconnects.

```text
dev.seeruk.bundle.afk.api.AfkEvents.STATUS_CHANGED
```

**Callback signature:**

```java
void onStatusChanged(ServerPlayer player, boolean isAfk, AfkReason reason);
```

<ul class="ref-list">
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The player whose AFK status changed.</p>
  </li>
  <li>
    <p><code>isAfk</code></p>
    <p class="ref-desc">The new AFK status.</p>
  </li>
  <li>
    <p><code>reason</code></p>
    <p class="ref-desc">Why it changed: <code>TIMEOUT</code>, <code>ACTIVITY</code>, or <code>COMMAND</code> (<code>/afk</code>).</p>
  </li>
</ul>

</details>
