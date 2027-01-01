# Regional METAR

<img width="150" alt="Works with TRMNL" src="https://trmnl.com/images/brand/badges/light/works-with-trmnl/trmnl-badge-works-with-light.svg" />

See VFR, MVFR, IFR and LIFR conditions around your home airport on [TRMNL](https://trmnl.com). The map pairs nearby stations with your latest METAR, including ceiling, visibility, wind and altimeter setting.

![San Francisco Bay Area flight categories within 50 NM of San Carlos, with KSQL reporting MVFR](screenshots/bay-area.png)

<details>
<summary>Portrait and compact layouts</summary>

| Full portrait | Horizontal half | Quadrant |
| :---: | :---: | :---: |
| <img src="screenshots/portrait.png" width="210" alt="Bay Area map above the KSQL observation"> | <img src="screenshots/half.png" width="340" alt="KSQL readings and eight nearby stations"> | <img src="screenshots/quadrant.png" width="180" alt="KSQL readings in a single column"> |

</details>

## Setup

1. Enter a four-character METAR station ID such as `KSQL`, `KTEB` or `YSSY`. No API key is needed.
2. Start with **50 NM**. Try 25 NM in busy airspace or 100 NM where stations are sparse.
3. Choose units and a stale-report cutoff (default **90 minutes**). Optionally prioritize or hide stations by code.

The double ring marks home. **?** means the report lacks a flight category. A plain **×** or **N/A** means the report is missing or stale.

**NEARBY CACHED** means the regional refresh failed. Nearby reports keep their original timestamps and expire at your cutoff. **HOME ONLY** means no usable regional snapshot was available.

> **For awareness only.** Check the UTC timestamps. An offline display can retain old weather. Use an official briefing before flight.

**Data** · [NOAA Aviation Weather Center](https://aviationweather.gov/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [NASA GIBS](https://earthdata.nasa.gov/gibs) · [Terrain credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)

[Report an issue](https://github.com/daniel-luan/regional-metar/issues) · [Source](src/) · [Preview locally with trmnlp](https://github.com/usetrmnl/trmnlp)
