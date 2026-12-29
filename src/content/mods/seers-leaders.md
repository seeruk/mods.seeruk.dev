---
title: Seer's Leaders
---

In-world leaderboards for your server using mannequins wearing each leader's skin, backed by any Vanilla stats or scoreboard objectives you choose, with optional periodic resets (such as weekly or monthly) and chat boards.

## What it does

- **Leader mannequins:** Place mannequins in a spawn hall or podium wearing the skin of whoever holds each rank, showing their name (or nickname with [Seer's Nicks](/mods/seers-nicks/)), total, and an optional held item.
- **Periodic categories:** Reset categories on a daily, weekly, or monthly schedule so long-running servers stay competitive.
- **Chat leaderboards:** Right-click any leader mannequin (or run `/leaders top <category>`) to view the top players and your own rank.
- **Announcements:** Optionally announce new leaders and periodic winners in chat.

## Player commands

<ul class="ref-list">
  <li>
    <p><code>/leaders top &lt;category&gt;</code></p>
    <p class="ref-desc">Shows the category's top players (10 by default) and your own rank and total if ranked lower.</p>
  </li>
</ul>

Right-clicking a leader mannequin shows the same board in chat without consuming whatever item you are holding.

## Admin &amp; developer reference

Expand any section below for mannequin placement commands, configuration, or developer API details.

<details class="doc-section">
<summary>Admin guide &amp; commands</summary>

All commands below require operator permissions (level 2).

<ul class="ref-list">
  <li>
    <p><code>/leaders place &lt;category&gt; [rank]</code></p>
    <p class="ref-desc">Places a mannequin for <code>rank</code> (default <code>1</code>) on the block you are looking at, facing you.</p>
  </li>
  <li>
    <p><code>/leaders set &lt;category&gt; [rank]</code></p>
    <p class="ref-desc">Updates the leader mannequin you are looking at to show a different category or rank.</p>
  </li>
  <li>
    <p><code>/leaders face</code></p>
    <p class="ref-desc">Turns the leader mannequin you are looking at to face you.</p>
  </li>
  <li>
    <p><code>/leaders remove</code></p>
    <p class="ref-desc">Removes the leader mannequin you are looking at.</p>
  </li>
</ul>

Mannequins are immune to survival damage and pushing, can still be broken in creative, and only refresh while loaded.

To ensure periods end strictly on schedule while the server is empty, set `pause-when-empty-seconds=-1` in `server.properties`.

</details>

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-leaders/config.yml` (see `config.dist.yml` next to it for every setting and default). Setting `periods` or `categories` replaces the entire list, so copy any defaults you want to keep.

<ul class="ref-list">
  <li>
    <p><code>refresh_seconds</code></p>
    <p class="ref-meta">Default: <code>300</code></p>
    <p class="ref-desc">How often leaderboards are recalculated, in seconds.</p>
  </li>
  <li>
    <p><code>timezone</code></p>
    <p class="ref-meta">Default: <code>UTC</code></p>
    <p class="ref-desc">Time zone used for period schedules (for example, <code>Europe/London</code>).</p>
  </li>
  <li>
    <p><code>excluded_players</code></p>
    <p class="ref-meta">Default: <code>[]</code></p>
    <p class="ref-desc">UUIDs or usernames excluded from rankings (UUIDs are safer if usernames change).</p>
  </li>
  <li>
    <p><code>announcement.*</code> / <code>period_announcement.*</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Toggle and format overtake announcements and end-of-period winner summaries.</p>
  </li>
  <li>
    <p><code>board.*</code></p>
    <p class="ref-meta">Default: size <code>10</code>, see <code>config.dist.yml</code></p>
    <p class="ref-desc">Controls board size, header, lines, own-rank wrapper, empty text, and unknown-category text.</p>
  </li>
  <li>
    <p><code>periods</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Named schedules with <code>id</code>, <code>title</code>, <code>every</code> (<code>day</code>, <code>week</code>, <code>month</code>), <code>on</code>, and <code>at</code>.</p>
  </li>
  <li>
    <p><code>categories</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Ranking definitions with <code>id</code>, <code>title</code>, optional <code>period</code>, <code>stats</code> patterns, <code>unit</code> (<code>count</code>, <code>distance</code>, <code>duration</code>), mannequin/board text templates, <code>announce_changes</code>, and optional held <code>item</code>.</p>
  </li>
</ul>

### Stat patterns

Vanilla stats use their scoreboard criterion names (for example, `minecraft.mined:*` or `!minecraft.custom:minecraft.fall_one_cm`), and scoreboard objectives use `scoreboard:<objective>` (such as `scoreboard:seers_chat.messages_sent`).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### LeaderEvents.CHANGED

Fired when a category's leader changes (including resetting to nobody when a new period begins).

```text
dev.seeruk.bundle.leaders.api.LeaderEvents.CHANGED
```

**Callback signature:**

```java
void onLeaderChanged(MinecraftServer server, LeaderEvents.Change change);
```

<ul class="ref-list">
  <li>
    <p><code>server</code></p>
    <p class="ref-desc">The running Minecraft server instance.</p>
  </li>
  <li>
    <p><code>change</code></p>
    <p class="ref-desc">Contains <code>category</code>, <code>title</code>, <code>previous</code>, <code>leader</code>, and <code>announceable</code>.</p>
  </li>
</ul>

#### LeaderEvents.PERIOD_ENDED

Fired when a period ends, once the next period has started.

```text
dev.seeruk.bundle.leaders.api.LeaderEvents.PERIOD_ENDED
```

**Callback signature:**

```java
void onPeriodEnded(MinecraftServer server, LeaderEvents.PeriodEnd end);
```

<ul class="ref-list">
  <li>
    <p><code>server</code></p>
    <p class="ref-desc">The running Minecraft server instance.</p>
  </li>
  <li>
    <p><code>end</code></p>
    <p class="ref-desc">Contains <code>period</code>, <code>title</code>, <code>winners</code>, and <code>announceable</code>.</p>
  </li>
</ul>

</details>
