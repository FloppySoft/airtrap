# airtrap

[![Buy me a Gemini subscription](https://img.shields.io/badge/Sponsor-Buy%20me%20a%20Gemini%20subscription-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/FloppySoft)

**Your coffee maker needs an app? Cute.**

<p align="center">
  <img src="docs/assets/airtrap-oled-animated.svg" alt="Animated airtrap PCB: the real 72×40 OLED logs newly blocked domains in training mode" width="280">
  <br>
  <sub>This router can be yours for A Fistful of Dollars.</sub>
</p>

airtrap is a pocket-sized, **airgap-first router** for the Internet of Shit. Put it between your TV, console, or IoT gadget and the internet, and it shows you exactly who your devices are talking to — then lets you teach it what to block, one tap at a time.

Think **Pi-hole, but without sacrificing a weekend to config files**. No Raspberry Pi, no Docker, no YAML. Flash it, join the Wi-Fi, open the admin page. Done.

<p align="center">
  <img src="docs/assets/airtrap-hero.svg" alt="Your TV, console and IoT gadgets send DNS and IPv4 traffic through airtrap. Allowed destinations reach the internet; ads, telemetry and trackers are blocked. Offline by default — internet only when you flip the physical kill switch." width="960">
</p>

## Features

<p align="center">
  <img src="docs/assets/ui-gallery.gif" alt="airtrap mobile web UI: Quicklinks, Firewall training, Firewall, Exceptions" width="320">
</p>

Built for the **ESP32-C3 SuperMini OLED** (`0.42"` `72×40` SSD1306) and headless **C3**, **C6**, and **S3** boards. ESP32, ESP32-S2, ESP32-C2, and ESP32-H2 are not supported). The Web Flasher picks the right build automatically.

<p align="center">
  <img src="docs/assets/supported-boards.svg" alt="Supported ESP32 variants: ESP32-C3, ESP32-C6, ESP32-S3" width="480">
</p>

- **Instantly usable.** Curated blocklist presets for consoles, TVs, and ads/telemetry. One click to enable.
- **Browser install.** Flash from Chrome/Edge with the Web Flasher — no toolchain needed.
- **Airgap first.** Boots offline; internet only flows when you flip the physical kill switch. Fail-closed firewall.
- **Traffic training.** Watch every DNS request live on the OLED and admin UI; allow or block as you go.
- **`target.local` + quicklinks.** A dynamic alias that follows the target's IP, plus service links with reachability probes.
- **Fork-friendly.** Profile packs customize branding, presets, and endpoints without touching core code.

## Cons

- **Limited speed.** Wi-Fi NAPT on an ESP32-C3 is fine for filtering and updates, not max-speed downloads or latency-critical gaming.
- **Limited storage.** 4 MB flash with a 512 KiB Policy v2 slot (~18k–20k typical domains via the browser's binary compiler; the legacy JSON API caps at 1,024 domains per list). The traffic log is a small RAM ring buffer.
- **Not a home router.** Built to isolate and inspect a few devices, not to replace your router, network-wide Pi-hole, or VPN. IPv4 only.

## Quick Start

1. Open the **[airtrap Web Flasher](https://floppysoft.github.io/airtrap/)** in Chrome/Edge/Brave.
2. Plug in your board (use a *data* USB cable) and click **Connect & Install**.
   - Fresh board: check **Erase device**. Updating: leave it unchecked to keep settings.
   - Won't connect? Hold **BOOT**, tap **RST**, release **BOOT**, retry.
3. No Chrome? Grab `airtrap-v*-full.bin` from [Releases](https://github.com/FloppySoft/airtrap/releases) instead.

Then:

1. Join Wi-Fi **`airtrap`** (password `airtrap!`) and open **`http://airtrap.local/`**.
2. **Set an admin password** (*Options → Admin Security*) — it's open by default, which is only charming on a network you trust.
3. **Add your home Wi-Fi** under *Options → Upstream Wi-Fi* (Scan → pick → password → **Save AP**).
4. Connect your TV, console, or coffee maker to `airtrap` and pin it under **Target Config** — that gets you the `target.local` alias, Training Mode, and quicklinks.

**Daily use:**

- **Internet on/off:** the physical **`BOOT`** kill switch (or the web button, if you enable soft mode in *Options*). Every boot starts airgapped.
- **Blocklists:** *Firewall* → pick presets → **Apply Filter Lists**. Fresh boots block nothing until you choose. Allowlist mode for the truly paranoid.
- **Training Mode:** online + pinned target → every unmatched DNS request is blocked and listed under **Traffic**. Tune your rules there.
- **Backup / share:** Export & import your lists as JSON, TXT, or clipboard.
- **Forgot your password?** Factory reset is long-pressing the boot button.

**Developers:** `npm run build:policy && npm run build && npm run flash && npm run flash:policy` — full build, verification, and fork docs in [features.md](features.md).

## Under the Hood

Fail-closed hybrid DNS + IPv4 firewall, A/B CRC-verified flash policy slots, dynamic `target.local` aliases, quicklinks with live TCP probes, and an OLED with a rotating 3D logo (because a firewall can have personality).

The full feature list, build & flash details, security notes, blocklist sources, and the fork/customization guide live in **[features.md](features.md)**. Packet flow, DNS decisions, tasks, and policy storage are diagrammed in **[architecture.md](architecture.md)**.

## Development Methodology

This project is **SDD-certified** ([Slop-Driven Development](https://gist.github.com/FloppySoft/5bce870eef126542f4a89f54bb06eaa1)). The cycle is *red, red, green, green, reslop*.

It's like TDD, except the certificate is self-issued and the tests exist to catch the AI's mistakes, not yours. Rest assured: **147 host tests passing, cppcheck clean** — this is rigorously verified slop.

## License

[MITNC-1.1](LICENSE) (`LicenseRef-MITNC-1.1`, source-available). Community blocklists keep their own licenses — see [features.md](features.md#community-blocklists--licensing).
