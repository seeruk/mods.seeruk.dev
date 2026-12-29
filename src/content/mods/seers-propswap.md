---
title: Seer's PropSwap
---

Debug-stick-style block tweaking on regular tools. Unlink fences from blocks, disconnect glass panes, flip stairs and barrels, toggle lit furnaces, split beds, and lock your edits so neighbouring block updates never undo them.

## What it does

- **Toggleable safety:** PropSwap starts disabled when you join and automatically turns itself off after 5 minutes of inactivity.
- **Locked edits:** Changed blocks stay locked in place even when adjacent blocks update. Breaking or replacing with a different block clears the lock.
- **Protection-friendly:** Respects claim mods that implement Patbox's [Common Protection API](https://github.com/Patbox/common-protection-api) (bundled).
- **Optional client mod:** Vanilla clients can join and use PropSwap normally. Installing it on your client stops flickering and phantom sounds while swapping or placing blocks next to locked ones.
- **Datapack-driven tools:** Uses `seers-propswap:tool/*` block tags (including Vanilla `minecraft:mineable/*` tags by default, plus axes for beds and pickaxes for glass panes).

## Player commands

<ul class="ref-list">
  <li>
    <p><code>/propswap</code></p>
    <p class="ref-desc">Toggles PropSwap mode on or off for you.</p>
  </li>
</ul>

### Supported blocks

While PropSwap is enabled, right-click (use) a block while holding its matching tool:

<ul class="ref-list">
  <li>
    <p><strong>Fences, glass panes, bars</strong></p>
    <p class="ref-desc">Click toggles that side or arm; crouch-click toggles every side.</p>
  </li>
  <li>
    <p><strong>Walls</strong></p>
    <p class="ref-desc">Click cycles the arm (<code>none</code>, <code>low</code>, <code>tall</code>); crouch-click toggles the post (or every side from the top/bottom). Walls always keep a post if nothing else would remain.</p>
  </li>
  <li>
    <p><strong>Stairs</strong></p>
    <p class="ref-desc">Click cycles shape including corners; crouch-click cycles backwards.</p>
  </li>
  <li>
    <p><strong>Mushroom blocks &amp; stems</strong></p>
    <p class="ref-desc">Click toggles the clicked face between pores and skin.</p>
  </li>
  <li>
    <p><strong>Pillars (logs, basalt, etc.)</strong></p>
    <p class="ref-desc">Click cycles axis; crouch-click cycles backwards.</p>
  </li>
  <li>
    <p><strong>Furnaces &amp; smokers</strong></p>
    <p class="ref-desc">Click toggles whether the block appears lit.</p>
  </li>
  <li>
    <p><strong>Barrels</strong></p>
    <p class="ref-desc">Click faces the clicked side (or flips it); crouch-click toggles forced open.</p>
  </li>
  <li>
    <p><strong>Beds</strong></p>
    <p class="ref-desc">Click splits a bed into two independent halves (costs a matching bed in Survival; each half drops a bed when broken), then flips the clicked half for free.</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for server configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-propswap/config.yml` (see `config.dist.yml` next to it for every setting and default). All messages support [Text Placeholder API formatting](https://placeholders.pb4.eu/user/text-format/).

<ul class="ref-list">
  <li>
    <p><code>messages.reminder</code> / <code>enabled</code> / <code>disabled</code></p>
    <p class="ref-desc">Action bar reminder while enabled with a tool held, plus toggle feedback messages.</p>
  </li>
  <li>
    <p><code>messages.disabled_when_idle</code></p>
    <p class="ref-meta">Default: <code>PropSwap disabled after ${minutes} minutes without use</code></p>
    <p class="ref-desc">Shown when PropSwap turns itself off after inactivity.</p>
  </li>
  <li>
    <p><code>messages.wall_needs_post_or_side</code></p>
    <p class="ref-desc">Shown when removing a wall's post would leave it invisible.</p>
  </li>
  <li>
    <p><code>messages.bed_needed</code> / <code>messages.bed_split</code></p>
    <p class="ref-desc">Feedback when splitting beds (<code>${bed}</code> names the required bed).</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_propswap.blocks_swapped</code></p>
    <p class="ref-desc">Total number of blocks a player has PropSwapped.</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### PropSwapEvents.SWAPPED

Fired immediately after a player changes a block with PropSwap.

```text
dev.seeruk.bundle.propswap.api.PropSwapEvents.SWAPPED
```

**Callback signature:**

```java
void onSwapped(Player player, Level level, BlockPos pos, BlockState original, BlockState swapped);
```

<ul class="ref-list">
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The player who PropSwapped the block.</p>
  </li>
  <li>
    <p><code>level</code></p>
    <p class="ref-desc">The level containing the block.</p>
  </li>
  <li>
    <p><code>pos</code></p>
    <p class="ref-desc">The block position.</p>
  </li>
  <li>
    <p><code>original</code></p>
    <p class="ref-desc">Block state before the swap.</p>
  </li>
  <li>
    <p><code>swapped</code></p>
    <p class="ref-desc">Block state after the swap.</p>
  </li>
</ul>

</details>
