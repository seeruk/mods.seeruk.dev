---
title: Seer's Shulkers
---

Small, Vanilla-friendly quality-of-life additions for shulker boxes and shulkers entities.

## What it does

- **Unpacking:** Place an empty shulker box (any colour or name) alone in a crafting grid to get 2 shulker shells back. Full boxes cannot be unpacked, so nothing inside is ever lost.
- **Opening in inventory:** Right-click a shulker box in your inventory or ender chest with an empty cursor to open it without placing it. (Does not anger piglins.)
- **Dyeing shulkers:** Right-click a live shulker while holding a dye to recolour it like a sheep. Bedrock parity!
- **Optional client mod:** Vanilla clients can use all three features. Installing the mod on your client lets `Escape` return to your inventory/ender chest, lets it work in creative mode, and removes brief cursor/off-hand visual flickers.

## How to use

- **Unpacking:** Put an empty shulker box in a crafting grid on its own (recipe `seers-shulkers:unpack_shulker_box`). The chest is consumed and you receive 2 shulker shells, which stack to 64.
- **Opening:** Right-click any unlocked, non-loot-table, unstacked shulker box inside your inventory or ender chest. Right-click another box while open to switch straight to it. Changes save immediately.
- **Dyeing:** Right-click a shulker while holding dye (using a colour it already has does nothing and preserves the dye).

## Admin &amp; developer reference

Expand any section below for server configuration.

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-shulkers/config.yml` (see `config.dist.yml` next to it for every setting and default). Changes are read when the server starts.

<ul class="ref-list">
  <li>
    <p><code>unpacking.enabled</code></p>
    <p class="ref-meta">Default: <code>true</code></p>
    <p class="ref-desc">Whether empty shulker boxes can be crafted back into 2 shulker shells.</p>
  </li>
  <li>
    <p><code>opening.enabled</code></p>
    <p class="ref-meta">Default: <code>true</code></p>
    <p class="ref-desc">Whether shulker boxes can be opened directly from your inventory or ender chest.</p>
  </li>
  <li>
    <p><code>dyeing.enabled</code></p>
    <p class="ref-meta">Default: <code>true</code></p>
    <p class="ref-desc">Whether live shulkers can be dyed.</p>
  </li>
</ul>

</details>
