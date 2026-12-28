# airtrap

[![Buy me a Gemini subscription](https://img.shields.io/badge/Sponsor-Buy%20me%20a%20Gemini%20subscription-ea4aaa?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/FloppySoft)

**Your smart TV works for you, right? Cute.**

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

## Why you'll like it


All of it runs on an **ESP32-C3 SuperMini OLED** (SSD1306 0.41" OLED). That's the whole parts list.

- **Instantly usable.** Boots with well-known blocklist presets ready to go — PlayStation, Samsung, LG, Roku, Android TV, generic ads & telemetry. One click, less snitching.
- **Airgap first.** The router starts fully offline. Internet only flows when you flip the physical kill switch, and the firewall is fail-closed — "off" actually means off.
- **See your devices snitch.** Training Mode shows every DNS request your target device makes, live, on the built-in OLED and the admin UI. Allow it, block it, move on with your life.
- **You (don't) own your TV.** It may still report to its real owners — but now it has to ask your permission first.
- **Hackable on purpose.** Profile packs let you rebrand and retarget everything — SSID, hostnames, presets, logos, even custom HTTP endpoints — without touching core code. Build your own `ps5-router`, TV jail, or whatever your gadgets deserve.


## Quick Start

1. **Build & flash** (full commands in [features.md](features.md)):
   ```bash
   npm run build:policy && npm run build
   npm run flash && npm run flash:policy
   ```
2. **Join Wi-Fi** `airtrap` (password `airtrap!`).
3. **Open** `http://airtrap.local/` and watch the DNS requests roll in.
4. **Set an admin password** under *Admin Security* — it's open by default for frictionless first boot, which is only charming on a network you trust.

Fresh boots ship a neutral, empty policy — nothing gets blocked until you pick a preset or train your own.

## Under the Hood

Fail-closed hybrid DNS + IPv4 firewall, A/B CRC-verified flash policy slots, dynamic `target.local` aliases, quicklinks with live TCP probes, and an OLED with a rotating 3D logo (because a firewall can have personality).

The full feature list, build & flash details, security notes, blocklist sources, and the fork/customization guide live in **[features.md](features.md)**. Packet flow, DNS decisions, tasks, and policy storage are diagrammed in **[architecture.md](architecture.md)**.

## Development Methodology

This project is **SDD-certified** ([Slop-Driven Development](slop-manifesto.md)). The cycle is *red, red, green, green, reslop*.

It's like TDD, except the certificate is self-issued and the tests exist to catch the AI's mistakes, not yours. Rest assured: **147 host tests passing, cppcheck clean** — this is rigorously verified slop.

## License

[MITNC-1.1](LICENSE) (`LicenseRef-MITNC-1.1`, source-available). Community blocklists keep their own licenses — see [features.md](features.md#community-blocklists--licensing).
