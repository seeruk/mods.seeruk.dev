---
title: Seer's Nicks
---

A simple and opinionated server-side nickname mod with basic colour formatting, clear identity indicators, and built-in anti-impersonation checks.

## What it does

- **Self-assigned nicknames:** Any player can set or reset their own nickname with colours, gradients, and `<rainbow>`.
- **Clear identity:** Nicknames are always prefixed with `≈` wherever shown (chat, death messages, advancements, and tab list). Hovering over a nickname in chat shows the player's real username, and name tags above heads stay unchanged.
- **Anti-impersonation:** Prevents nicknames from matching or resembling another player's username or nickname (ignoring case, formatting, accents, invisible characters, and lookalike Cyrillic/Greek letters). If a new player joins matching an existing nickname, that nickname is automatically reset.
- **Admin controls:** Admins (permission level 2) can set or reset anyone's nickname, including offline players, with any formatting.

## Player commands

Nicknames can be up to 15 visible characters (excluding formatting tags and the `≈` prefix), cannot start or end with spaces, cannot contain invisible characters, and allow at most 3 stacked accents per character.

<ul class="ref-list">
  <li>
    <p><code>/nick set &lt;nickname&gt;</code></p>
    <p class="ref-desc">Sets your nickname (supports basic colours, gradients, and <code>&lt;rainbow&gt;</code>).</p>
  </li>
  <li>
    <p><code>/nick reset</code></p>
    <p class="ref-desc">Resets your nickname back to your username.</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for admin commands, configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Admin guide &amp; commands</summary>

<ul class="ref-list">
  <li>
    <p><code>/nick player &lt;player&gt; set &lt;nickname&gt;</code></p>
    <p class="ref-desc">Sets another player's nickname (works offline and allows all formatting tags; ignores username/nickname uniqueness rules).</p>
  </li>
  <li>
    <p><code>/nick player &lt;player&gt; reset</code></p>
    <p class="ref-desc">Resets another player's nickname (works offline).</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-nicks/config.yml` (see `config.dist.yml` next to it for every setting and default). All values support [Text Placeholder API formatting](https://placeholders.pb4.eu/user/text-format/).

<ul class="ref-list">
  <li>
    <p><code>tab_list_name</code></p>
    <p class="ref-desc">How a nicknamed player appears in the tab list. Supports <code>${nickname}</code> and <code>${username}</code>.</p>
  </li>
  <li>
    <p><code>messages.set</code> / <code>messages.reset</code> / <code>messages.no_nickname</code> / <code>messages.released</code></p>
    <p class="ref-desc">Feedback when setting (<code>${nickname}</code>), resetting, or losing a nickname when a matching username joins.</p>
  </li>
  <li>
    <p><code>messages.blank</code> / <code>surrounding_whitespace</code> / <code>invisible_characters</code></p>
    <p class="ref-desc">Validation errors for empty, padded, or invisible-character nicknames.</p>
  </li>
  <li>
    <p><code>messages.too_long</code> / <code>messages.too_many_accents</code></p>
    <p class="ref-desc">Limit errors using <code>${max_length}</code>, <code>${length}</code>, and <code>${max_accents}</code>.</p>
  </li>
  <li>
    <p><code>messages.username_taken</code> / <code>messages.nickname_taken</code></p>
    <p class="ref-desc">Shown when a nickname matches or resembles another player's username or nickname.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_nicks.nicknames_set</code></p>
    <p class="ref-desc">Number of times a player's nickname has been set to a new value (resets are not counted).</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

#### NicksEvents.CHANGED

Fired when a player's nickname changes. The player may be offline if changed by an admin, so they are passed as a `NameAndId`.

```text
dev.seeruk.bundle.nicks.api.NicksEvents.CHANGED
```

**Callback signature:**

```java
void onNickChanged(MinecraftServer server, NameAndId player, Optional<Component> original, Optional<Component> edited);
```

<ul class="ref-list">
  <li>
    <p><code>server</code></p>
    <p class="ref-desc">The server where the nickname changed.</p>
  </li>
  <li>
    <p><code>player</code></p>
    <p class="ref-desc">The player whose nickname changed.</p>
  </li>
  <li>
    <p><code>original</code></p>
    <p class="ref-desc">The previous nickname, if any.</p>
  </li>
  <li>
    <p><code>edited</code></p>
    <p class="ref-desc">The new nickname, if any.</p>
  </li>
</ul>

</details>
