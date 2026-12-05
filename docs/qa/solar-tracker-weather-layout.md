# Solar tracker fixed weather wiring

Private directory-60 checkpoint; the public sixth stage is still unfinished.

The previously verified seven-header, thermally slotted SHT31 board now has a fixed project placement at [170,8.8,50] mm with a 180° yaw. This keeps it separate from the moving light head and aligns the I²C lead pair without a crossover. Source PCB coordinates and pad/net assignments remain unchanged. Two bored insulating posts use the upper plated source holes; the lower holes remain unused. The PCB underside is 8 mm above the bench. Authored M2 shafts, bored heads and posts align with these source holes; these hardware interiors/heights are teaching envelopes rather than manufacturer mechanical CAD.

| Signal | Source | Actual SHT31 header pad | Prepared insulated span |
|---|---|---|---|
| VIN | Breadboard D1, same strip as the separate E1 Uno 5 V feed | 1 / VCC | 200 mm |
| GND | Front return rail hole 22, zero-based slot 21 | 2 / GND | 100 mm |
| SDA | Uno A4 | 4 / SDA | 150 mm |
| SCL | Uno A5 | 3 / SCL | 150 mm |

The ground hole was moved away from the controller return to avoid a very close approach in the first draft. The signal pair uses A4/A5; the duplicate R3 SDA/SCL sockets stay unused. ADDR, RESET and ALERT remain externally unconnected. The source-board default address stays 0x44. Labels explicitly distinguish Breadboard D1 from Uno D1.

The source ends are male pins; each board end is a hollow female sleeve with spring leaves over the actual square header pin. At full insertion, the weather pin top is 15.8 mm and sleeve bottom 12.1 mm, giving 3.7 mm overlap. The female plastic sits 0.025 mm above the factory header body. Contact opens at weather withdrawal 3.7 mm; source-side thresholds are 1.7 mm for Uno sockets or 2.5 mm for breadboard clips. Curves preserve prepared insulated length and vertical exit tangency as either end moves; their arches are authored flexible routes, not a gravity/friction simulation.

`trackerWeatherCircuit` requires USB, the controller sensor-5 V and ground feeds, VIN/GND continuity and both I²C contacts before `readyForProbe`. Light-input leads do not admit or block weather independently. `powered` depends on supply/return even when a bus lead is missing, allowing the eventual LED to distinguish supply from communication. **Readiness is a setup input, not live `weatherReady`: the existing sketch/controller must sample it at boot and retain a missing-at-startup result until reset.** No source is present in this private fitting bench; connected leads are explicitly unpowered.

The registry contains 34 meaningful board/mount/wire owners with project-specific header instructions. Screws/posts physically cover the plated mounting rings in the assembled view. The explicitly labelled mounting-pad inspection hides only those fasteners; guarded mesh raycasts prevent hidden hardware from intercepting clicks. The board/wiring poses and electrical graph do not change in that view.

## Verification

- Three data tests pass: retained pad assignments and fixed transforms; nominal lengths and tangents through 16 independent endpoint combinations per lead; supply, return, bus and USB admission, independence from a disconnected light input, exact contact thresholds and rejection of invalid poses.
- `inspect-tracker-weather.cjs`: all eight actual plug insertions at 1300/390 px; rendered pin/receptacle overlap and source positions; real PCB/support bores; pause without drift, unplug/refit, visible connection status; unchanged geometry/buffer ownership and fixed lengths; no page errors or horizontal overflow.
- `inspect-tracker-weather-parts.cjs`: all 34 physical owners ray-clicked from another selection at both widths, highlighting actual materials and showing explanations. Plated rings use explicit pad inspection; normal hardware is restored for the other checks.
- `inspect-tracker-weather-clearance.cjs`: fourteen fitted/withdrawn pan/tilt combinations. Four jacket paths are compared with other rendered tracker paths/radii using 401 samples each. Hardware and other connector triangles are measured in world-space millimetres using 1001 samples per weather lead, a 0.45 mm jacket radius and 0.01 mm tolerance; this includes scaled Uno geometry and instanced breadboard contacts. This is sampled evidence, not exhaustive continuous collision certification.
- Focused strict TypeScript passes. The integrated desktop screenshot was reviewed.

Logs: `/tmp/tracker-weather-unit.log`, `/tmp/tracker-weather-types.log`, `/tmp/tracker-weather-native.log`, `/tmp/tracker-weather-parts.log`, `/tmp/tracker-weather-clearance.log`. Images: `/tmp/tracker-weather-{1300,390}.png`.

## Panel rendering correction found during review

Nine panel grid strips had retained an old height, floating 8 mm above the relocated ETFE surface. They now sit 0.012 mm above the active face and do not cast artificial stripe shadows. The surface uses filtered/mipmapped, anisotropic texture sampling and separate polygon offsets for the laminate and grid, preventing its near-coplanar face from fighting the grey backing at distant camera views. `inspect-tracker-panel-surface.cjs` verifies all nine strip offsets and material settings at 1300/390 px. Overview and close-up images were reviewed; the previous bright white interference pattern is gone. Evidence: `/tmp/tracker-panel-surface.log`, `/tmp/tracker-panel-overview-{1300,390}.png`, `/tmp/tracker-panel-close-{1300,390}.png`.

Moving three-core servo lead routing is now verified in `solar-tracker-servo-cables.md`; its free plugs remain unconnected.

Remaining release work: independent rated servo supply/distribution and D9/D10/common reference; USB and programming; source-controller-driven light/weather trials; complete sequential assembly, saved checkpoints and undo; aligned guide stages and narrated working demo; desktop/phone six-stage verification. Directory-60 stays unregistered. Published count remains 105/150, with the 61 Phase 2 guides unpublished.
