# Bluetooth home workbench — private implementation checkpoint

`directory-52` is **not released as a sixth workshop yet**. Published inventory stays 98 / 150. Preview: `http://127.0.0.1:5190/scripts/fixtures/bluetooth-home-workbench.html`.

The scene is specific to the existing guide: a cutaway card room/porch, source-based Uno R3 and Adafruit Bluefruit LE UART Friend, real-opening 400-contact breadboard, two diffused white LEDs, two separate red/red/brown/gold 220 ohm resistors, thirteen named leads and an illustrated BLE UART phone. Source board layout files retain their original attribution/licensing. The card house, base, supports, phone and preformed wires are authored teaching fixtures, not manufacturer CAD or a reconstruction of a physical installation.

Assembly seats seven fixtures and thirteen jumper leads while USB is disconnected. Lamp/resistor placement requires the house and breadboard. The radio-end jumper housings are hollow female connectors over the breakout's male pins; Uno and breadboard ends are male pins. The breadboard component now accepts optional position, prefix and used ties while preserving its previous defaults for the existing classroom stations.

The controller distinguishes physical lamp outputs from phone status. Delivery commits the actual lamp state before the reply. BLE-only disconnect retains outputs; USB removal clears outputs and the next connection boots LOW. Pausing freezes the instructional action. Stopping or leaving before delivery discards the byte; leaving after delivery retains lamp changes without inventing an acknowledgment. Partial/missing replies invalidate phone status; a complete query restores it. Unknown bytes return ERR without changing the lamps or invalidating an already current status. The signal overlay distinguishes output commands, status queries, ignored line endings and unknown bytes. It never invents outgoing RXI bytes for a completely blocked reply; CTS/RTS are steady logic annotations rather than moving data pulses.

Verification achieved at this checkpoint:

- Focused strict TypeScript with unused checks passes for the workbench and imported modules.
- Ten controller/geometry tests pass. They cover gates, completed vs unfinished actions, pause/stop/departure, reconnect/reboot, incomplete replies, detached exports, command-specific signal overlays, real source sockets and separate circuit columns.
- All seated rendered wire centreline segments (96 subdivisions, matching TubeGeometry) remain farther apart than the combined 0.94 mm insulation radii. Lifted preformed leads retain their centreline length. Socket endpoints and floor clearance are checked across 41 installation poses. This does not yet prove every moving lead clears every other solid part.
- The separate firmware reference has already passed 9,216 comparisons against the unmodified downloadable Arduino sketch; see `bluetooth-home-firmware.md` for nominal timing assumptions.
- Intermediate desktop native checks exercised actual source-board parts, radio pins, breadboard contacts, LED lens/leads, resistors and all wires by ray picking, material highlighting and actual-surface anchors. After changing wire routing heights, the thirteen wires were retested in the browser. The desktop workflow also passed assembly, commands, partial reply recovery, unknown-command status, BLE reconnect, pause, in-flight departure, retained outputs, exported evidence and reset, with no external or failed requests or page errors.
- The final private workflow also passed at 390 × 844: assembly, commands, partial reply recovery, unknown-command status, BLE reconnect, pause/departure/return, export, reset and no horizontal overflow, page errors, external requests or failed requests. This mobile run intentionally skipped the per-part picking loop; it is not evidence of mobile part selection. Its whole-workbench render was reviewed.
- The seated desktop render was reviewed; excessive LED illumination and base shadow acne were corrected, and the zone labels were moved to the visible front floor.

Additional release checks completed after this checkpoint:

- Final native desktop and 390 px mobile workflows pass all 65 actual part selections, material highlights, visible surface labels and matching explanation headings. House and jumper labels follow the actual moving triangle during installation. Both LED materials are checked independently, including ON/OFF changes.
- A fully blocked reply is checked on the rendered wires: CTS/RTS HIGH annotations illuminate, RXI remains unlit and has no invented moving byte. The phone receives no status while the actual lamp change remains.
- `bluetooth-home-fit.json` records 39 measured fixture/socket-end relationships, six female connector bores and spring-contact overlaps, eight populated breadboard socket centres, and 102,869 sampled moving-wire points clear of the authored house walls/roof/posts. The house/phone/board supports seat on the base. LED link routes now stay forward of the roof during lowering. These sampled checks are not a general mechanical collision/physics proof.
- The focused firmware/controller/geometry and shared classroom/board regression run passes 35 tests, including the 9,216-case Arduino comparison.

Remaining release gates: application routing and retained return flows; full TypeScript/production build; independent compiled desktop/mobile workflow, actual-part checks and downloadable sketch parity; final compiled full-page/close-up visual review; inventory audit. The source is staged locally for six-route checks but this checkpoint is not a published workshop release.

This is a static, offline teaching visualization. It does not connect to physical BLE hardware, execute AVR instructions, emulate hardware buffering, or simulate optical/electrical/mechanical physics. Animation is deliberately slowed. Radio status LED timing belongs to the illustrative radio board, separate from the paused instructional command sequence.
