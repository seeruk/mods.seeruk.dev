---
title: Seer's Discord
---

Connects a dedicated Minecraft server to a Discord channel with two-way chat, rich game event embeds, linked item tooltips, and slash commands. In singleplayer or LAN worlds it stays disabled automatically.

## What it does

- **Two-way chat:** Relays chat and `/me` emotes to Discord through webhooks (using player faces from [Mineatar](https://mineatar.io/) and nicknames if installed), and brings Discord messages back into game with formatting, replies, mentions, spoilers, and attachment links.
- **Linked item embeds:** Items linked in chat (for example, via [Seer's Chat](/mods/seers-chat/) `<item>`) appear in Discord as embeds showing their tooltip and colour.
- **Game events:** Relays joins, leaves, deaths, advancements, server start/stop, and events from [Seer's AFK](/mods/seers-afk/), [Digest](/mods/seers-digest/), [Leaders](/mods/seers-leaders/), and [Resource Zones](/mods/seers-resource-zones/).
- **Discord slash commands:** Adds `/players` (or `/playerlist`) and `/status` to check who is online and server TPS/MSPT from Discord.

## Discord commands

By default, slash command replies are visible only to the person who ran them.

<ul class="ref-list">
  <li>
    <p><code>/players</code> / <code>/playerlist</code></p>
    <p class="ref-desc">Lists online players alphabetically with session length, nicknames, and <code>[AFK]</code> markers if Seer's AFK is installed.</p>
  </li>
  <li>
    <p><code>/status</code></p>
    <p class="ref-desc">Shows uptime, player count, version, and TPS/MSPT averaged over 1, 5, and 15 minutes.</p>
  </li>
</ul>

## Admin &amp; developer reference

Expand any section below for bot setup instructions, configuration, or developer API details.

<details class="doc-section">
<summary>Admin guide &amp; setup</summary>

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications) and copy its bot token from the **Bot** page.
2. Enable **Message Content Intent** on the **Bot** page so the bot can read messages in the bridged channel.
3. Under **OAuth2**, invite the bot to your Discord server with scopes `bot` and `applications.commands`, and permissions: **View Channels**, **Send Messages**, **Embed Links**, and **Manage Webhooks**.
4. Enable Developer Mode in Discord settings, right-click the target channel, and choose **Copy Channel ID**.
5. Set `bot_token` and `channel_id` in `config/seers-discord/config.yml` and restart the server.

Check the server log to confirm the bot connected (or see which permission/setting is missing). The server starts either way, keeping Discord disabled until configured properly.

</details>

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-discord/config.yml` (see `config.dist.yml` next to it for every setting and default).

<ul class="ref-list">
  <li>
    <p><code>bot_token</code></p>
    <p class="ref-meta">Default: <code>""</code></p>
    <p class="ref-desc">Your Discord bot token. Keep this secret.</p>
  </li>
  <li>
    <p><code>channel_id</code></p>
    <p class="ref-meta">Default: <code>""</code></p>
    <p class="ref-desc">The Discord channel ID to bridge with in-game chat.</p>
  </li>
  <li>
    <p><code>discord.server</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Display name and avatar used for server event embeds in Discord.</p>
  </li>
  <li>
    <p><code>discord.chat</code> / <code>discord.emote</code></p>
    <p class="ref-meta">Defaults: <code>${message}</code>, <code>_${display_name} ${message}_</code></p>
    <p class="ref-desc">Formats used for player chat and <code>/me</code> emotes sent to Discord.</p>
  </li>
  <li>
    <p><code>discord.events</code> / <code>discord.commands</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">Toggle, reword, and recolour individual game event embeds and slash commands.</p>
  </li>
  <li>
    <p><code>game.chat</code> / <code>game.reply</code> / <code>game.labels</code></p>
    <p class="ref-meta">Default: see <code>config.dist.yml</code></p>
    <p class="ref-desc">How Discord messages, replies, attachments, stickers, and spoilers appear in game. Supports <code>${message}</code>, <code>${display_name}</code>, <code>${username}</code>, <code>${reply}</code>, and <code>${name}</code>.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Developer API &amp; events</summary>

### API

Check whether the Discord bot is currently connected and how many messages failed to send (returns empty if unconfigured or stopped):

```java
dev.seeruk.bundle.discord.api.DiscordStatus.current()
```

### Events

Seer's Discord does not currently define custom events.

</details>
