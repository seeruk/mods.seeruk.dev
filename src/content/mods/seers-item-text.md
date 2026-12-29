---
title: Seer's Item Text
---

Simple commands that let any player rename items and edit multi-line item lore with rich formatting tags, with no client mod required.

## What it does

- **Item naming:** Set or reset custom names on the item you are holding using [Text Placeholder API](https://placeholders.pb4.eu/user/text-format/) tags (colours, bold, italic, gradients, and more).
- **In-game lore editor:** `/itemlore` opens a Vanilla dialog box with your item's previous raw markup intact so you can easily edit, wrap, and format multiple lines at once.
- **Built-in limits:** Keeps item text tidy by limiting plain-text length, line count, and stacked accent characters (preventing "zalgo" text).

## Player commands

<ul class="ref-list">
  <li>
    <p><code>/itemname set &lt;name&gt;</code></p>
    <p class="ref-desc">Sets the custom name of the item in your main hand.</p>
  </li>
  <li>
    <p><code>/itemname reset</code></p>
    <p class="ref-desc">Resets the item's name back to its default.</p>
  </li>
  <li>
    <p><code>/itemlore</code> / <code>/itemlore edit</code></p>
    <p class="ref-desc">Opens the Vanilla dialog editor for multi-line lore with automatic word wrapping and preserved raw tags.</p>
  </li>
  <li>
    <p><code>/itemlore remove</code></p>
    <p class="ref-desc">Removes all lore from the item in your main hand.</p>
  </li>
</ul>

### Limits

Limits apply to visible plain text, so formatting tags do not count towards them (for example, `<red>Sword</red>` counts as 5 characters).

<ul class="ref-list">
  <li>
    <p><strong>Item name length:</strong> up to <code>50</code> characters.</p>
  </li>
  <li>
    <p><strong>Lore lines:</strong> up to <code>10</code> lines, <code>60</code> characters per line.</p>
  </li>
  <li>
    <p><strong>Accents per character:</strong> up to <code>3</code> stacked marks (enough for scripts like Thai or Hebrew while blocking zalgo text).</p>
  </li>
  <li>
    <p><strong>Lore dialog input:</strong> up to <code>2048</code> raw characters (including formatting tags).</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for server configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-item-text/config.yml` (see `config.dist.yml` next to it for every setting and default). All text supports [Text Placeholder API formatting](https://placeholders.pb4.eu/user/text-format/).

<ul class="ref-list">
  <li>
    <p><code>messages.spectating</code> / <code>messages.no_item</code></p>
    <p class="ref-desc">Shown when a spectator tries to edit or when holding nothing.</p>
  </li>
  <li>
    <p><code>messages.name.*</code></p>
    <p class="ref-desc">Messages for <code>updated</code> (<code>${name}</code>), <code>blank</code>, <code>too_long</code> (<code>${max_length}</code>, <code>${length}</code>), <code>too_many_accents</code> (<code>${max_accents}</code>), and <code>no_custom_name</code>.</p>
  </li>
  <li>
    <p><code>messages.lore.*</code></p>
    <p class="ref-desc">Messages for <code>updated</code> (<code>${lore}</code>), <code>line</code> (<code>${number}</code>, <code>${line}</code>), <code>none</code>, <code>too_many_lines</code> (<code>${max_lines}</code>, <code>${lines}</code>), <code>too_many_accents</code> (<code>${max_accents}</code>), and <code>too_long</code> (<code>${max_length}</code>).</p>
  </li>
  <li>
    <p><code>lore_dialog.*</code></p>
    <p class="ref-desc">Text for the lore editor dialog: <code>title</code>, <code>input</code>, <code>save</code>, <code>hint</code>, and <code>not_as_written</code>.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Statistics</summary>

Statistics only count newly written plain text (words that only move lines when re-wrapped are not recounted, and removing or restyling text does not affect totals).

<ul class="ref-list">
  <li>
    <p><code>seers_item_text.name_characters</code></p>
    <p class="ref-desc">Total characters written in item names.</p>
  </li>
  <li>
    <p><code>seers_item_text.lore_characters</code></p>
    <p class="ref-desc">Total characters written in item lore.</p>
  </li>
  <li>
    <p><code>seers_item_text.items_renamed</code></p>
    <p class="ref-desc">Number of times a player has renamed an item.</p>
  </li>
  <li>
    <p><code>seers_item_text.lore_lines_written</code></p>
    <p class="ref-desc">Number of lore lines with new words written by a player.</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### ItemNameEvents.CHANGED

Fired when an item's custom name changes (either set or reset).

```text
dev.seeruk.bundle.itemtext.api.ItemNameEvents.CHANGED
```

**Callback signature:**

```java
void onNameChanged(Player player, ItemStack item, Optional<Component> original, Optional<Component> edited);
```

<ul class="ref-list">
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The player who modified the name.</p>
  </li>
  <li>
    <p><code>item</code></p>
    <p class="ref-desc">The item that was edited.</p>
  </li>
  <li>
    <p><code>original</code></p>
    <p class="ref-desc">The previous custom name, if any.</p>
  </li>
  <li>
    <p><code>edited</code></p>
    <p class="ref-desc">The new custom name, if any.</p>
  </li>
</ul>

#### ItemLoreEvents.CHANGED

Fired when an item's lore changes in any way.

```text
dev.seeruk.bundle.itemtext.api.ItemLoreEvents.CHANGED
```

**Callback signature:**

```java
void onLoreChanged(Player player, ItemStack item, List<Component> original, List<Component> edited);
```

<ul class="ref-list">
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The player who modified the lore.</p>
  </li>
  <li>
    <p><code>item</code></p>
    <p class="ref-desc">The item that was edited.</p>
  </li>
  <li>
    <p><code>original</code></p>
    <p class="ref-desc">The previous lore lines before editing.</p>
  </li>
  <li>
    <p><code>edited</code></p>
    <p class="ref-desc">The new lore lines after editing.</p>
  </li>
</ul>

</details>
