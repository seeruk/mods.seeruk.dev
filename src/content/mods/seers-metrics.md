---
title: Seer's Metrics
---

Exposes Prometheus-compatible health metrics for dedicated Minecraft servers, paired with four ready-to-import Grafana dashboards. Safe to leave installed in singleplayer (it does nothing there).

## What it does

- **Tick health:** Tracks tick durations, late tick delays, pause state, and time since the last tick.
- **Players & world:** Reports online players per dimension, AFK counts (with Seer's AFK), pings, loaded/ticking chunks, entities, block entities, save times, world size, and free disk space.
- **Seer's mods health:** Reports background task durations/failures and Discord bot connection status (with [Seer's Discord](/mods/seers-discord/)).
- **JVM & system:** Exposes heap after GC, allocation rate, GC pauses, CPU usage, and core count.
- **Grafana dashboards:** Four pre-built dashboards (`Overview`, `World`, `Mods`, and `JVM`) ready to import from the repo's `dashboards/` folder.

## Admin &amp; developer reference

Expand any section below for setup instructions, configuration, and exported metric names.

<details class="doc-section">
<summary>Admin guide &amp; setup</summary>

The mod serves only the latest snapshot at `/metrics`. Pair it with [VictoriaMetrics](https://docs.victoriametrics.com/victoriametrics/single-server-victoriametrics/) or [Prometheus](https://prometheus.io/) to collect history, and [Grafana](https://grafana.com/oss/grafana/) to view it.

Check that the endpoint is responding:

```bash
curl http://127.0.0.1:25590/metrics
```

Example `scrape.yml`:

```yaml
scrape_configs:
  - job_name: minecraft
    scrape_interval: 15s
    static_configs:
      - targets: ["127.0.0.1:25590"]
```

Start VictoriaMetrics with a longer retention period (default is 1 month):

```bash
victoria-metrics -promscrape.config=scrape.yml -retentionPeriod=1y
```

### Importing dashboards

1. Add a Prometheus data source in Grafana pointing at your collector (for example, `http://127.0.0.1:8428` for VictoriaMetrics). Match the scrape interval if you changed it.
2. Download the dashboard JSON files from GitHub:
   - <a href="https://github.com/seeruk/bundle/blob/main/seers-metrics/dashboards/overview.json" target="_blank" rel="noreferrer"><code>overview.json</code></a> (start here for overall health)
   - <a href="https://github.com/seeruk/bundle/blob/main/seers-metrics/dashboards/world.json" target="_blank" rel="noreferrer"><code>world.json</code></a> (loaded chunks and entities per dimension)
   - <a href="https://github.com/seeruk/bundle/blob/main/seers-metrics/dashboards/mods.json" target="_blank" rel="noreferrer"><code>mods.json</code></a> (Seer's mods background work and Discord status)
   - <a href="https://github.com/seeruk/bundle/blob/main/seers-metrics/dashboards/jvm.json" target="_blank" rel="noreferrer"><code>jvm.json</code></a> (memory, GC pauses, and threads)
3. Open **Dashboards → New → Import** in Grafana and upload each file.

### What to look for

- **Tick time** is the earliest sign of lag (ticks are due every 50ms).
- **Late ticks** with low tick times suggest something between ticks is stalling the server (chunk loads or host contention).
- **Heap after GC** reflects actual memory needed far better than raw oscillating heap usage.
- For pinpointing exact mod/entity hotspots, pair with a profiler such as [Spark](https://spark.lucko.me/).

</details>

<details class="doc-section">
<summary>Configuration</summary>

Settings live in `config/seers-metrics/config.yml` (see `config.dist.yml` next to it for every setting and default).

<ul class="ref-list">
  <li>
    <p><code>host</code></p>
    <p class="ref-meta">Default: <code>127.0.0.1</code></p>
    <p class="ref-desc">Address to bind to (<code>0.0.0.0</code> exposes on all interfaces). There is no authentication, so firewall it if scraping remotely.</p>
  </li>
  <li>
    <p><code>port</code></p>
    <p class="ref-meta">Default: <code>25590</code></p>
    <p class="ref-desc">HTTP port serving <code>/metrics</code>. Must differ from the Minecraft server port.</p>
  </li>
</ul>

</details>

<details class="doc-section">
<summary>Exported metrics</summary>

### Ticks

<ul class="ref-list">
  <li>
    <p><code>minecraft_tick_duration_seconds</code></p>
    <p class="ref-desc">Histogram of tick durations; rate of <code>_count</code> equals TPS.</p>
  </li>
  <li>
    <p><code>minecraft_tick_delay_seconds</code></p>
    <p class="ref-desc">Histogram of how late each tick started.</p>
  </li>
  <li>
    <p><code>minecraft_last_tick_age_seconds</code> / <code>minecraft_paused</code></p>
    <p class="ref-desc">Seconds since the last tick started (keeps rising when frozen/hung) and empty-pause state.</p>
  </li>
</ul>

### Players &amp; world

<ul class="ref-list">
  <li>
    <p><code>minecraft_players</code>, <code>minecraft_player_joins_total</code>, <code>minecraft_player_leaves_total</code>, <code>minecraft_player_ping_seconds</code></p>
    <p class="ref-desc">Online player count per dimension, join/leave totals, and ping histogram (values under 4ms omitted).</p>
  </li>
  <li>
    <p><code>seers_afk_players</code></p>
    <p class="ref-desc">AFK player count (requires Seer's AFK).</p>
  </li>
  <li>
    <p><code>minecraft_entities</code>, <code>minecraft_ticking_block_entities</code></p>
    <p class="ref-desc">Loaded entity counts (by <code>dimension</code>, <code>type</code>, <code>category</code>) and ticking block entities.</p>
  </li>
  <li>
    <p><code>minecraft_loaded_chunks</code>, <code>minecraft_ticking_chunks</code>, <code>minecraft_waiting_chunks</code>, <code>minecraft_chunk_loads_total</code></p>
    <p class="ref-desc">Chunk counts and loads per dimension (labelled with <code>generated</code>).</p>
  </li>
  <li>
    <p><code>minecraft_save_duration_seconds</code>, <code>minecraft_world_size_bytes</code>, <code>minecraft_world_disk_free_bytes</code></p>
    <p class="ref-desc">Save pause histogram, world size (every 10 minutes), and free disk space.</p>
  </li>
</ul>

### Seer's mods &amp; JVM

<ul class="ref-list">
  <li>
    <p><code>seers_work_duration_seconds</code>, <code>seers_work_failing</code></p>
    <p class="ref-desc">Duration histogram and failure flag for mods' recurring jobs (by <code>mod</code> and <code>name</code>).</p>
  </li>
  <li>
    <p><code>seers_discord_connected</code>, <code>seers_discord_unsent_messages_total</code></p>
    <p class="ref-desc">Discord bot connectivity and failed message counter (requires Seer's Discord).</p>
  </li>
  <li>
    <p><code>jvm_allocated_bytes_total</code>, <code>jvm_gc_pause_seconds</code>, <code>jvm_gc_pauses_total</code>, <code>jvm_heap_after_gc_bytes</code>, <code>system_cpu_usage_ratio</code>, <code>system_cpus</code></p>
    <p class="ref-desc">Core JVM and host metrics alongside standard Prometheus Java library metrics.</p>
  </li>
</ul>

</details>
