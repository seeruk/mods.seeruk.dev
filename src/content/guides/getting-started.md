---
title: Getting Started
description: Installing Fabric Loader, choosing compatible mod versions, and setting up a client or server.
order: 1
category: Basics
---

All of my mods are currently built for the Fabric mod loader. You can join a server running them with a completely vanilla Minecraft client, or install the optional client-side mods for an improved experience.

## Understanding the badges

Every mod card shows where the mod belongs:

- **Client optional:** Runs on the server, and vanilla players can join without it. Installing the same mod on your client unlocks extra visuals or UI (for example, rendered zone walls in Seer's Resource Zones).
- **Server-side:** Only needs to be installed on the server (and works in singleplayer worlds too). Players do not need it on their client.
- **Dedicated server:** Designed specifically for multiplayer servers (such as Discord integration or live web maps).
- **Library:** Shared code used by other mods. The [Download Builder](/downloads/) includes these automatically whenever needed.

## For players (joining a server)

If you just want the optional client mods for a server running this bundle:

1. Install **Fabric Loader** for the server's Minecraft version using the [Fabric installer](https://fabricmc.net/use/installer/) (or create a Fabric instance in a launcher like Prism Launcher or the Modrinth App).
2. Open the [Download Builder](/downloads/), pick the matching Minecraft version, and press **+ Client optional**.
3. Download every JAR listed in **Your Downloads** (including required third-party dependencies such as **Fabric API** from Modrinth).
4. Drop all of the JARs into your instance's `mods/` folder and launch Minecraft.

## For server owners

1. Install a **Fabric server** for your target Minecraft version.
2. Browse the [Mods](/mods/) page to see what each mod does, or open the [Download Builder](/downloads/) and click **All bundle mods** to start with the full set.
3. Add any extra mods you want (for example, **Scry** if you want live web maps).
4. Download all required JARs, including **Seer's Core** and **Fabric API**, and place them into your server's `mods/` folder.
5. Start the server once to generate default configuration files in `config/`. Each mod writes a `config.dist.yml` alongside `config.yml` so you can always see every available option and its default value.

## Updating mods

When updating to a newer release:

- Check the **Versions** tab on any mod page for its changelog and any `Upgrading` notes.
- Each mod has its own version and only releases when it changes. Use the [Download Builder](/downloads/) for your Minecraft version to grab compatible releases together.
- Verify any downloaded files with SHA-256 checksums or GitHub Actions attestations (a full walkthrough guide is coming soon).
