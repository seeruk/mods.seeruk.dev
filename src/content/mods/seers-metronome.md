---
title: Seer's Metronome
---

Keeps Minecraft server ticks running smoothly on time on **macOS** by preventing macOS timer coalescing from waking the server up late.

On Linux and Windows it leaves timing completely to Vanilla, so it is safe to keep installed anywhere. It also works in singleplayer, with no config, system changes, or root access required.

## What it does

- **Steady ticks:** Uses a critical `kqueue` timer so each 50ms tick starts when it is due rather than arriving in late bursts.
- **Vanilla behaviour:** Tick rates, catching up, sprinting, freezing, and tasks all work normally.
- **Zero configuration:** Drop it in `mods/` and look for `(seers-metronome) Initialized` in the server log.

## Admin &amp; developer reference

Expand any section below for background measurements and Java argument details.

<details class="doc-section">
<summary>How it works &amp; measurements</summary>

Between ticks, macOS wakes sleeping programs up late to save power (timer coalescing). Servers started by `launchd` (including via tools launched by `launchd`, such as Supervisor) can wake up roughly **75ms late** even on a 50ms tick budget. The server still averages 20 TPS, so it does not show up as low TPS or high MSPT, but players feel updates arriving in bursts.

Measured wake-up lateness on an empty server on an Apple Silicon MacBook Pro:

<ul class="ref-list">
  <li>
    <p><code>launchd</code> (without / with mod)</p>
    <p class="ref-desc">Median <code>71.3ms</code> → <code>0.1ms</code> (99% within <code>75.1ms</code> → <code>2.1ms</code>).</p>
  </li>
  <li>
    <p><code>launchd</code> as <code>Interactive</code> (without / with mod)</p>
    <p class="ref-desc">Median <code>2.6ms</code> → <code>0.1ms</code> (99% within <code>6.6ms</code> → <code>2.3ms</code>).</p>
  </li>
  <li>
    <p><code>launchd</code> with all cores busy (without / with mod)</p>
    <p class="ref-desc">Median <code>73.6ms</code> → <code>0.2ms</code> (99% within <code>77.5ms</code> → <code>5.7ms</code>).</p>
  </li>
</ul>

Before the server sleeps, the mod arms a critical `kqueue` timer on macOS and wakes the server with a lightweight thread. Vanilla sleep still works normally, so new tasks wake it early as usual, and if the timer ever fails the server still wakes up on its own.

### Native access flag

Because the mod calls macOS directly, Java may warn about native access unless permitted. Add this flag before `-jar` if needed (works without it on Java 25, though later Java versions may require it):

```bash
--enable-native-access=ALL-UNNAMED
```

</details>
