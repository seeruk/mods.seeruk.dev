---
title: Seer's Chat
---

A simple and opinionated server-side chat mod that adds formatting, item links, and handy utility tags while leaving core chat behaviour and security to Vanilla.

## What it does

- **Message formatting:** Players can use colours, bold, italics, underline, and other safe [Text Placeholder API](https://placeholders.pb4.eu/user/text-format/) tags in chat, `/me`, and `/msg`.
- **Item links:** Share the item in your hand or any armour slot directly inside a message, with full tooltips on hover.
- **Utility tags:** Share your coordinates, last death location, dimension, biome, health, or experience level.
- **Trusted players:** Operators (anyone who can run `/say`) can use all formatting tags, including click/hover actions and [placeholders](https://placeholders.pb4.eu/user/default-placeholders/).
- **Emotes:** Messages sent with Vanilla's `/me` are displayed in grey italics.

## Chat tags

Tags with nothing to show (for example, an empty hand) are left as written.

<ul class="ref-list">
  <li>
    <p><code>&lt;item&gt;</code>, <code>&lt;mainhand&gt;</code>, <code>&lt;offhand&gt;</code></p>
    <p class="ref-desc">Links the item in your main hand or offhand, showing its tooltip on hover.</p>
  </li>
  <li>
    <p><code>&lt;head&gt;</code>, <code>&lt;chest&gt;</code>, <code>&lt;legs&gt;</code>, <code>&lt;feet&gt;</code></p>
    <p class="ref-desc">Links the armour piece in that slot (also works as <code>&lt;item head&gt;</code>, etc.).</p>
  </li>
  <li>
    <p><code>&lt;pos&gt;</code> / <code>&lt;death&gt;</code></p>
    <p class="ref-desc">Shows your current coordinates or where you last died. Hovering shows the dimension; clicking copies the coordinates.</p>
  </li>
  <li>
    <p><code>&lt;dim&gt;</code> / <code>&lt;biome&gt;</code></p>
    <p class="ref-desc">Shows your current dimension (for example, <code>The Nether</code>) or biome.</p>
  </li>
  <li>
    <p><code>&lt;health&gt;</code> / <code>&lt;level&gt;</code></p>
    <p class="ref-desc">Shows your health (for example, <code>❤ 14/20</code>) or experience level (for example, <code>Level 30</code>).</p>
  </li>
</ul>

Chat itself is left to Vanilla, so nicknames show up normally and chat stays signed. Formatted messages are marked as modified by the server; players who restrict chat to secure messages only will see the original text instead.

## Admin &amp; developer reference

Expand any section below for server configuration, statistics, or developer API details.

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-chat/config.yml` (see `config.dist.yml` next to it for every setting and default). They control the wording used when chat tags are expanded.

<ul class="ref-list">
  <li>
    <p><code>tags.level</code></p>
    <p class="ref-desc">Text shown for <code>&lt;level&gt;</code> (for example, <code>Level 30</code>). Supports <code>${level}</code>.</p>
  </li>
  <li>
    <p><code>tags.click_to_copy</code></p>
    <p class="ref-desc">Shown beneath the dimension name when hovering over coordinates.</p>
  </li>
  <li>
    <p><code>tags.dimensions</code></p>
    <p class="ref-desc">List of dimension display names, each with an <code>id</code> and <code>name</code>. Unlisted dimensions are named from their ID (for example, <code>example:mining_world</code> becomes "Mining World"). Replacing the list overrides all entries, so copy the full list to add one.</p>
  </li>
</ul>

All text values support [Text Placeholder API formatting](https://placeholders.pb4.eu/user/text-format/).

</details>

<details class="doc-section">
<summary>Statistics</summary>

<ul class="ref-list">
  <li>
    <p><code>seers_chat.messages_sent</code></p>
    <p class="ref-desc">Total number of chat messages sent by players.</p>
  </li>
  <li>
    <p><code>seers_chat.message_characters</code></p>
    <p class="ref-desc">Total visible characters in chat messages (formatting tags are excluded).</p>
  </li>
  <li>
    <p><code>seers_chat.emotes_sent</code></p>
    <p class="ref-desc">Total number of emotes sent with <code>/me</code>.</p>
  </li>
  <li>
    <p><code>seers_chat.emote_characters</code></p>
    <p class="ref-desc">Total visible characters in emotes (formatting tags are excluded).</p>
  </li>
</ul>

Objectives can be removed while the server is running and will be recreated on restart (resetting values for all players).

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### Events

Seer's Chat does not currently define custom events. Fabric API's `ServerMessageEvents.CHAT_MESSAGE` works directly with this mod and provides broader compatibility.

</details>
