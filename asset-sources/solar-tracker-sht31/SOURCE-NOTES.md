# Solar tracker weather-board source

The existing component image `public/images/project-parts/sht31-d.jpg` shows the black **seven-header STEMMA QT revision** of Adafruit product 2857. The retained Eagle board matches the side sockets, header order, mounting holes and thermal isolation slot. The older non-QT board is not substituted.

- Upstream: https://github.com/adafruit/Adafruit-SHT31-Sensor-Breakout-PCB
- Source file: `Adafruit SHT31-D STEMMA QT Breakout.brd`
- SHA-256: `bf37330d46a9f6ef9a0516d99991d94d1f1447412caadaed982c892c748d6c10`
- Upstream README and full CC BY-SA 3.0 license are retained unmodified.
- Designer: Limor Fried/Ladyada for Adafruit Industries.
- Run `python3 scripts/importers/solar-tracker-sht31.py` to reproduce the layout offline.

## Adaptation

Source XY, pad sizes, seven header identities, 18 placements, 134 copper paths, four actual mounting bores and the eight-edge thermal slot are extracted. The source outline for this pictured revision is **25.4 × 17.78 mm**. The product page currently lists 12.7 × 18 mm, which conflicts with this retained board and the seven 2.54 mm-spaced pins. Use the actual source outline rather than scaling the header pitch to fit that listing.

The model uses a 1.6 mm authored PCB thickness. Package heights, sensor filter texture, connector interiors and header bodies are authored educational envelopes, not supplied manufacturer mechanical CAD. Optional prepared headers are a presentation choice. The sensor is unpowered in this inspection fixture, and no measurements are implied by its display.

CC BY-SA adaptation: `src/data/solar-tracker-sht31-layout.json`, `src/data/solar-tracker-sht31.ts`, and `src/modules/TrackerSht31Board.tsx`. Preserve these notices with redistribution. The private development fixture is not yet a completed or registered public workshop.
