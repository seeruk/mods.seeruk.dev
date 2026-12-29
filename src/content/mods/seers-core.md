---
title: Seer's Core
---

Shared core library mod used across Seer's Mod Bundle. You do not need to configure anything directly; the [Download Builder](/downloads/) includes it automatically whenever another mod requires it.

## What it does

- **Safer world data saves:** Writes Vanilla's `data/`, `stats/`, and `advancements/` files to a temporary file first and moves them into place atomically, preventing half-written or corrupted files after a crash.
- **Shared action bar notices:** Lets multiple mods display persistent reminders in the action bar without overwriting each other, while allowing one-off messages to interrupt normally.
- **Consistent tab list names:** Coordinates tab list styling and ordering across mods (for example, nicknames and `[AFK]` markers).
- **Config and scoreboard helpers:** Provides shared YAML config loading (`config.yml` + `config.dist.yml`) and consistent scoreboard objective registration.
- **Shared events and storage:** Adds player, client, stat, and background-work events alongside safe path-checked file storage helpers.

## Admin &amp; developer reference

Expand any section below for details about world data saving and offline scoreboard matching.

<details class="doc-section">
<summary>World data saves &amp; offline stats</summary>

### Atomic world data saves

Vanilla normally overwrites files in `world/data/` (scoreboard, maps, `/data` storage, raids, world border), `stats/`, and `advancements/` in place. A crash mid-write can leave an unreadable file, which Vanilla treats as empty.

Seer's Core changes this to write each file beside the original first and move it into place, matching how Vanilla already saves `level.dat` and player data. File names, contents, and save times are unchanged, and chunks are unaffected. If a crash leaves a `.tmp` file behind, it is safe to delete.

### Offline scoreboard stats

Mods such as Seer's Leaders and Seer's Digest use Vanilla's profile cache (up to 1,000 profiles) to match saved scoreboard scores to offline players. If a player's profile is missing from the cache, their totals are omitted until the server sees their username again, though their scores remain safely in the scoreboard.

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### API

Seer's Core is built primarily to support mods in this bundle and does not guarantee backwards compatibility between releases. Browse the [source repository on GitHub](https://github.com/seeruk/bundle/tree/main/seers-core) for usage examples across the other mods.

</details>
