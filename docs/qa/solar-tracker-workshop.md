# Dual-axis solar tracker workshop — in development

`directory-60` is the next frozen Phase 1 guide. It is not registered as a completed sixth workshop. Verified publication totals remain 105/150, with 45 Phase 1 workshops and 61 Phase 2 guides pending.

## Controller foundation

`src/data/solar-tracker-controller.ts` models the unchanged downloadable `dual_axis_solar_tracker.ino`. It consumes four explicit 10-bit ADC readings; simulated lamp-to-ADC optics will remain a separate teaching model. The controller retains 50 ms tracking and 1000 ms serial intervals, inclusive 36-count deadband, level-140 dark admission, two-degree steps, pan 45–135° and tilt 55–125°. Weather does not steer either axis. A missing sensor at setup continues to print unavailable weather while steering remains active; a later successful reading cannot silently change that boot decision.

The host checker compiles the actual sketch, stubbing Arduino IO and the weather library. Host `unsigned long` is explicitly given AVR uint32 width. Serial float formatting follows AVR single-precision rounding/digit extraction rather than host iostream or JavaScript `toFixed`; the initial host decimal-tie mismatch was caught and corrected. This is a host behavioral comparison, not an AVR binary or PWM/I²C timing emulator.

Six controller tests pass, including **24,014 sketch-loop snapshots** across sensor directions, irregular clocks, both boot-presence outcomes, ADC settling call order, serial text, unsigned rollover, dark hold and travel limits. The sketch intentionally performs one step on a late loop, rather than a burst of invented catch-up commands. Focused strict TypeScript passes.

## Photo-matched weather-board foundation

The existing SHT31-D component photo shows the seven-header, two-socket STEMMA QT revision. The official Eagle board is retained with its upstream README, full license and SHA-256 under `asset-sources/solar-tracker-sht31`. The offline extractor reproduces 18 source placements, 134 copper segments, the header identities, four actual mounting bores and the eight-edge thermal-isolation slot. Three source-layout tests pass.

The source outline is 25.4 × 17.78 mm, despite a conflicting smaller width in the current product listing. The source board and real header pitch govern this model. Heights, filter pores and socket/header interiors are authored teaching envelopes. See `asset-sources/solar-tracker-sht31/SOURCE-NOTES.md` for the adaptation scope and attribution.

The private unpowered inspection fixture is `/scripts/fixtures/tracker-sht31.html`. It provides 20 individually explained actual owners, optional prepared headers, underside inspection and material highlighting. This fixture does not yet supply the tracker mechanics, animated assembly, powered wiring or finished demo. Native Chrome checks now pass at **1300/390 px**: all 20 metadata owners have nonempty actual geometry; all four PCB bores and the thermal slot admit a ray while the sensor island remains solid; every actual owner surface can be clicked from a different selection and highlights its material with a matching explanation, including the underside address jumper. Optional prepared headers and no horizontal overflow are verified; no page errors occur. The test corrects its fixture font base URL, uses pixel-stable interior hit points instead of subpixel ring edges, and returns to the top after underside inspection before testing the filter. These were fixture/automation corrections, not a weakening of the geometry assertions. A visual review confirms the black board, open slot, white filter, gold header and outward-facing hollow side sockets.

Evidence: `/tmp/solar-tracker-foundation-tests.log` (9 tests), `/tmp/solar-tracker-foundation-types.log` (focused strict TypeScript), `/tmp/tracker-sht31-native.log` (both widths), `/tmp/tracker-sht31-1300.png`, `/tmp/tracker-sht31-390.png`. The source artifact and native inspection script are retained in the repository.

## Remaining release work

Detailed photo-matched pan/tilt mechanics with actual output-axis pivots and fasteners; lightweight panel/backing and quadrant dividers; source-layout Uno and rated servo distribution; actual weather and four light-divider wiring with pivot service loops; sequential assembly/undo/pause and physical lead seating; USB and guarded simulated programming; scene-derived power/continuity admission; sketch-derived tracking, dark hold and weather trials; safe saved checkpoints; matching five-stage guide and narrated working finished demo; compiled desktop/phone six-stage checks. Register only after those requirements pass. The existing simplified fifth-stage demo is not evidence that the new workshop is complete.
