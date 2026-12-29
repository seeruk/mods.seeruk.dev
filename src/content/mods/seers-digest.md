---
title: Seer's Digest
---

A periodic server digest published as a Vanilla book, capturing who played, who is new, server firsts, advancements, deaths, and stat leaders. Players pick up issues from lecterns or buy back issues from villager shops.

## What it does

- **Scheduled issues:** Published daily, weekly, or monthly at a time and timezone you choose.
- **Configurable stats:** Tracks any Vanilla stat or scoreboard objective (including other Seer's mods') using wildcards and exclusions.
- **Server moments:** Records server firsts, advancements, and deaths as the game announced them.
- **Templated book:** Every line is configurable with multiple formats so issues feel varied and lively.
- **Comparisons:** Compares totals against real-world (or custom) benchmarks, such as distance to the moon.
- **Lecterns & shops:** Admins place lecterns where players read and take the latest issue, and villager shops that sell current and collector's back issues.

## How players get issues

There is no command for players to summon a copy; issues are meant to be picked up in the world:

- **Lecterns:** Open a digest lectern to read the latest issue and take up to `copies_per_player` copies (1 by default). Copies cannot be duplicated and lost copies are not replaced.
- **Villager shops:** Buy the latest or older issues from digest shop villagers. Older issues cost progressively more, turning them into collector's items.

Each issue is written once when published and saved permanently with the world. Changes to `book.yml` only affect future issues.

## Admin &amp; developer reference

Expand any section below for admin commands, configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Admin guide &amp; commands</summary>

All commands require operator permissions (level 2).

<ul class="ref-list">
  <li>
    <p><code>/digest publish</code></p>
    <p class="ref-desc">Publishes the current issue immediately and starts the next one from now.</p>
  </li>
  <li>
    <p><code>/digest list [page]</code></p>
    <p class="ref-desc">Lists published issues (10 per page, newest first) with dates and active player counts.</p>
  </li>
  <li>
    <p><code>/digest book [number]</code></p>
    <p class="ref-desc">Gives you a copy of issue <code>number</code>, or previews the next issue if omitted.</p>
  </li>
  <li>
    <p><code>/digest lectern add</code> / <code>remove</code></p>
    <p class="ref-desc">Turns the empty lectern you are looking at into a digest lectern (or back into a normal lectern).</p>
  </li>
  <li>
    <p><code>/digest shop add &lt;id&gt;</code> / <code>remove</code></p>
    <p class="ref-desc">Turns the villager you are looking at into a shop defined in <code>distribution.yml</code> (or back into a normal villager).</p>
  </li>
</ul>

### Scheduling &amp; pausing

If nobody has been active when an issue is due, nothing is published and the next window starts from then. An issue due while the server is stopped is published on next startup.

Vanilla pauses an empty server after 60 seconds by default (`pause-when-empty-seconds`). To publish issues strictly on schedule while empty, set `pause-when-empty-seconds=-1` in `server.properties`.

</details>

<details class="doc-section">
<summary>Configuration</summary>

Settings live across three files in `config/seers-digest/`, each with a `.dist.yml` showing all options and defaults. List settings (such as `groups` or `sections`) replace the whole list, so copy any defaults you want to keep.

### config.yml

<ul class="ref-list">
  <li>
    <p><code>timezone</code></p>
    <p class="ref-meta">Default: <code>UTC</code></p>
    <p class="ref-desc">Time zone used for the publishing schedule and night hours.</p>
  </li>
  <li>
    <p><code>schedule</code></p>
    <p class="ref-meta">Default: Sunday at <code>18:00</code></p>
    <p class="ref-desc">Uses <code>every</code> (<code>day</code>, <code>week</code>, or <code>month</code>), <code>on</code> (weekday, <code>1</code> to <code>31</code>, or <code>last</code>), and <code>at</code>. Changing <code>schedule</code> or <code>timezone</code> restarts the current issue window.</p>
  </li>
  <li>
    <p><code>night_hours</code></p>
    <p class="ref-meta">Default: <code>00:00</code> to <code>06:00</code></p>
    <p class="ref-desc">Time window counted toward <code>seers_digest.night_ticks</code>.</p>
  </li>
  <li>
    <p><code>excluded_players</code></p>
    <p class="ref-meta">Default: <code>[]</code></p>
    <p class="ref-desc">UUIDs or usernames omitted from new issues (for example, admin setup accounts). UUIDs are safer because usernames can change.</p>
  </li>
  <li>
    <p><code>groups</code> / <code>comparisons</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Stat groups (with <code>id</code>, <code>unit</code>, and <code>stats</code> patterns using <code>*</code> and <code>!</code> exclusions) and comparison benchmarks (<code>id</code>, <code>unit</code>, <code>amount</code>).</p>
  </li>
</ul>

### book.yml

<ul class="ref-list">
  <li>
    <p><code>title</code> / <code>author</code> / <code>date_format</code></p>
    <p class="ref-meta">Defaults: <code>Seer's Digest</code>, <code>The Editors</code>, <code>d MMM yyyy</code></p>
    <p class="ref-desc">Book metadata (title max 25 characters) and Java date pattern.</p>
  </li>
  <li>
    <p><code>cover</code> / <code>contents</code> / <code>continued</code> / <code>name_hover</code></p>
    <p class="ref-meta">Default: see <code>book.dist.yml</code></p>
    <p class="ref-desc">Templates for cover, table of contents, continued headings, and nicknamed player hover text (<code>${username}</code>).</p>
  </li>
  <li>
    <p><code>sections</code></p>
    <p class="ref-meta">Default: see <code>book.dist.yml</code></p>
    <p class="ref-desc">Ordered book sections (fixed <code>entries</code>, <code>list</code> such as <code>deaths</code>/<code>advancements</code>/<code>firsts</code>/<code>new_players</code>/<code>leaders</code>, or group <code>ranking</code>). Books are capped at 100 pages; later sections are omitted first.</p>
  </li>
</ul>

Templates are validated on server startup; an invalid placeholder prevents startup and logs its location.

### distribution.yml

<ul class="ref-list">
  <li>
    <p><code>announcement</code> / <code>messages</code></p>
    <p class="ref-meta">Default: see <code>distribution.dist.yml</code></p>
    <p class="ref-desc">Messages broadcast on publish and shown at lecterns and shops. Supports Text Placeholder API formatting.</p>
  </li>
  <li>
    <p><code>copies_per_player</code></p>
    <p class="ref-meta">Default: <code>1</code></p>
    <p class="ref-desc">Copies of each issue a player can take from a lectern (<code>0</code> for unlimited).</p>
  </li>
  <li>
    <p><code>shops</code></p>
    <p class="ref-meta">Default: see <code>distribution.dist.yml</code></p>
    <p class="ref-desc">Villager shops with <code>id</code>, <code>title</code>, <code>profession</code>, <code>issues.{newest,oldest}</code> (max 30), and <code>price.{item,base,per_issue}</code>.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_digest.night_ticks</code></p>
    <p class="ref-desc">Ticks a player has spent online during configured <code>night_hours</code>.</p>
  </li>
  <li>
    <p><code>seers_digest.nether_visits</code></p>
    <p class="ref-desc">Number of times a player has travelled to the Nether.</p>
  </li>
  <li>
    <p><code>seers_digest.end_visits</code></p>
    <p class="ref-desc">Number of times a player has travelled to the End.</p>
  </li>
  <li>
    <p><code>seers_digest.xp_picked_up</code></p>
    <p class="ref-desc">Experience picked up in orbs, including XP used for Mending repairs.</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### DigestEvents.PUBLISHED

Fired when an issue is published, once the next issue window has started. Not fired if nobody was active.

```text
dev.seeruk.bundle.digest.api.DigestEvents.PUBLISHED
```

**Callback signature:**

```java
void onPublished(MinecraftServer server, Issue issue);
```

<ul class="ref-list">
  <li>
    <p><code>server</code></p>
    <p class="ref-desc">The server on which the issue was published.</p>
  </li>
  <li>
    <p><code>issue</code></p>
    <p class="ref-desc">The published issue: number, title, dates, group results, players, and moments.</p>
  </li>
</ul>

</details>
