# Wearable oscilloscope reference hardware

## Classic Nano

- Official source: https://content.arduino.cc/assets/Nano-reference.zip
- Product documentation linking this archive: https://store.arduino.cc/products/arduino-nano
- Archive contains `NanoV3.3.brd` and `NanoV3.3.sch`; the original files and archive are retained unchanged.
- Board SHA-256: `c293b609adabcd987ae6507df710e6a620d7c1dc4b1eed98b4b85810c5fce990`.
- Hardware designed by Arduino. Original copyright/library notices remain in the source. Arduino's open-hardware licensing guidance: https://support.arduino.cc/hc/en-us/articles/4415094490770-Licensing-for-products-based-on-Arduino

## Legacy eight-pin OLED

- Adafruit repository: https://github.com/adafruit/Adafruit-128x64-Monochrome-OLED-PCB
- Pinned revision: `51ef8e242dcf460d5effc298d8565110624e6b23`.
- Selected board: `Adafruit 128x64 Mono OLED PCB v2.brd`.
- SHA-256: `4e1e85a0654c0c1eb384eacaf58ee164fadeef73baedb812d7d5bdc29e4e3c6e`.
- Designed by Limor Fried/Ladyada for Adafruit Industries. Original README and license are retained alongside the board. The upstream design is distributed under Creative Commons Attribution/Share-Alike as described in those files.
- This is the legacy 38 × 28.5 mm, eight-pin variant with prepared I²C mode bridges. Do not substitute the newer STEMMA QT revision's reset assumptions. See https://learn.adafruit.com/monochrome-oled-breakouts/wiring-128x64-oleds

## Adaptation

`scripts/importers/wearable-scope-boards.py` extracts outlines, drill locations, footprints, element placements, tracks and signal/contact identities into `scope-nano-layout.json` and `scope-oled-layout.json`. The teaching models retain those coordinates and expose individual physical contacts. Component heights, finishes, pin bodies, Mini-B interiors and the folded display flex are authored envelopes, not manufacturer mechanical CAD or fabrication files. The temporary inspection stands are separate teaching fixtures, not the wrist mount. Attribution and upstream notices must accompany adaptations.
