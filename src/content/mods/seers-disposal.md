---
title: Seer's Disposal
---

A quick, clean disposal inventory for permanently destroying unwanted items instead of littering.

**Warning:** Items placed in the disposal inventory are permanently destroyed when it closes, including if you log out, disconnect, die, or the server crashes while the disposal inventory is open. 

**Do not put anything inside that you might want to keep.**

## What it does

- **Double-chest sized bin:** Open a dedicated disposal inventory from anywhere with `/disposal`.
- **Optional client key binding:** Vanilla players can join and use the command normally. Installing the mod on your client adds a key binding (`Open Disposal` under the **Inventory** category) that runs `/disposal` for you.
- **Disposed count:** Reports how many items were destroyed, including items nested inside shulker boxes or bundles.
- **Configurable text:** Inventory title and messages can be reworded or translated.

## Player commands

<ul class="ref-list">
  <li>
    <p><code>/disposal</code></p>
    <p class="ref-desc">Opens the disposal inventory.</p>
  </li>
</ul>

### Optional client key binding

<ul class="ref-list">
  <li>
    <p><code>Open Disposal</code></p>
    <p class="ref-meta">Category: <code>INVENTORY</code></p>
    <p class="ref-desc">Opens the disposal inventory without typing the command.</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for server configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-disposal/config.yml` (see `config.dist.yml` next to it for every setting and default). All values support [Text Placeholder API formatting](https://placeholders.pb4.eu/user/text-format/).

<ul class="ref-list">
  <li>
    <p><code>title</code></p>
    <p class="ref-meta">Default: <code>Disposal</code></p>
    <p class="ref-desc">Title of the disposal inventory.</p>
  </li>
  <li>
    <p><code>messages.disposed</code></p>
    <p class="ref-meta">Default: <code>Items disposed: ${count}</code></p>
    <p class="ref-desc">Shown when items are destroyed. <code>${count}</code> includes nested items inside shulker boxes and bundles.</p>
  </li>
  <li>
    <p><code>messages.spectating</code></p>
    <p class="ref-meta">Default: <code>You can't use Disposal while spectating</code></p>
    <p class="ref-desc">Shown if a spectator tries to open the inventory.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_disposal.items_disposed</code></p>
    <p class="ref-desc">Total number of items disposed of (including items inside containers such as shulker boxes and bundles).</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### DisposalEvents.DISPOSED

Fired when items are permanently destroyed through the disposal inventory. Only fires when at least one item was disposed of.

```text
dev.seeruk.bundle.disposal.api.DisposalEvents.DISPOSED
```

**Callback signature:**

```java
void onDisposed(Player player, List<ItemStack> items);
```

<ul class="ref-list">
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The player who disposed of the items.</p>
  </li>
  <li>
    <p><code>items</code></p>
    <p class="ref-desc">The items that were destroyed.</p>
  </li>
</ul>

</details>
