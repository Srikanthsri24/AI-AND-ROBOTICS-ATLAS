# Bluetooth-controlled robotic arm — private workshop foundation

Directory-64 is in progress. It is **not registered as workshop 109**. The public inventory remains 108 workshops / 150 original Phase 1 guides; 42 Phase 1 workshops and 61 Phase 2 guides remain. The full 211-guide objective is unchanged.

Development fixture: `/scripts/fixtures/ble-arm-preview.html` on local port 5190. It is outside the production entry points.

## Verified control and motion

`ble-arm-controller.ts` mirrors the retained `public/project-files/bluetooth_robotic_arm.ino`. A host C++ harness compiles that actual source with Arduino/driver stubs, substituting only unsigned 32-bit clock width for the host platform's wider unsigned long. It compares every request, target/current channel, UART read, movement timestamp, accepted-command Serial line count and CRLF byte hash.

The parity test covers 12,000 irregular loops, 1,200 rollover loops and 100 halted-setup observations. UART is one byte per loop. Setup initializes all six channels FULL OFF; H explicitly enables unloaded neutral. Lowercase a–f add two source units and uppercase A–F subtract two, within each channel's source limits. At most one one-unit update occurs per due 25 ms loop. There is no elapsed-time catch-up. S discards pending travel by setting targets to current values. H after arming queues a return rather than jumping the joints. Missing-driver setup stays halted until reboot.

Source units request 8 µs each; they are **not measured servo degrees**. The bench passes requests through the existing nominal PCA9685 register model (25 MHz reference, prescale 121, quantized delivered pulses). The joint response uses an explicitly authored unloaded two-point calibration and 80 ms response, not a manufacturer pulse-angle promise. The source and driver have distinct state.

Four bench integration tests verify explicit H, nominal delivered pulses, six-channel independence, continued travel after phone loss, S behavior, independent actuator power, register retention, smooth visual re-power and USB reboot. The browser uses a bounded teaching FIFO and a ≤5 ms polling quantum; it does not emulate BLE packets, SoftwareSerial's real hardware buffer, AVR cycles or electrical timing.

## Mechanical and electronic scene

The preview composes the existing detailed MG996R-style hardware and articulated metal teaching kit with this project's Uno, Bluefruit and PCA9685 control path. Shared physical components are reused; the bench, command semantics and control state belong to this project. The arm includes bores, cradles, mounting bolts, horns/retainers, six servo cases/splines and a geared opposed-rack gripper. The drilled fixture supports the actual Uno/PCA mounting positions and the Bluefruit's two source-layout bores. Insulating spacers, washers, screws, bored underside nuts and raised feet are separate inspectable hardware.

Uno explanations now identify D2 as radio RX, D3 as the unused SoftwareSerial TX, A4/A5 as I²C, and channels 0–5 as PCA outputs. They do not reuse the hand project's pin assignments. Bluefruit's imported Adafruit layout retains its source attribution/license metadata. Its mode, supply and simulated connection indicators are separate from arming and servo power.

The arm is an authored teaching mechanism, not a dimensional copy of the kit supplier's product. The existing kit reference is a parts-bundle collage; matching assembled/component captures still need to replace it for this guide. MG996R nominal body dimensions (40.7 × 19.7 × 42.9 mm) and 320 mm lead length use the [TowerPro reference](https://towerpro.com.tw/product/mg996r/). Bracket, horn, slot and transmission geometry are authored workshop hardware.

Visual review corrected dark captions, excessive framing space and a real coplanar overlap in the shared servo flange. The flange is now two outboard mounting tabs meeting the housing boundary, rather than a full overlapping plate. Two geometry tests verify that no tab face enters the case footprint and ray-probe all four open mounting slots and their surrounding material. The nominal body envelope, mounting centres and cable length are preserved.

## Verification evidence

- All **17** focused tests pass: four retained-source/controller checks, four powered-bench integration checks, five physical logic-harness checks, two USB checks and two real tab/slot geometry checks.
- Strict TypeScript passes for the complete private fixture closure.
- Native Chrome at 1300 × 1100 and 390 × 844 passes six independent source UART → nominal PCA → actual shaft/link movements. It checks the rendered local rotations against the paused calibrated pose, current/target/request values and nominal ticks. Pausing flushes the displayed pose and freezes the controller.
- Each viewport passes **34** actual surface selections, material highlights, visible labels and role/connection descriptions (**68** total). This covers representative links/servo bodies and horns, gripper, anchors, board ICs/contacts, radio mode/antenna, fasteners, underside nuts and insulating supports. It is not all-part release coverage.
- The final native run passes after the mounting-tab correction, with no page errors or horizontal overflow. Whole-arm, link, case, PCA and phone radio close-ups were visually reviewed.
- The shared detailed-servo regression passes the rendered 40.7 × 42.9 × 19.7 mm envelope, four real open slots, 320 mm lead, actual case/gearcase/mount/lead/contact/plug/horn/retainer/shaft clicks and highlights, and a clicked horn label following real output rotation. Browser disconnection is explicitly awaited.
- The production Vite build passes after the shared geometry fix. The new private fixture is not a production entry point. The existing large-chunk advisory remains non-fatal.

## Required before release

1. Finish the six-servo physical harness, actuator source, common reference, strain relief, actual endpoint labels and connectivity-driven behavior. The ten logic leads and the two-ended USB path are now physical. Keep actuator current outside the Uno and sensor breadboard; use appropriately rated distribution and a protected low-voltage supply.
2. Verify moving service loops/actual joins and mechanical clearance over the configured source ranges, including combined joint poses. The current browser run verifies representative poses; it does not establish full swept-volume clearance.
3. Add unloaded centering/calibration, horn indexing, complete animated assembly with clear why/check instructions, and route/reload persistence. Remove preview-only boot-detection controls from the student workflow.
4. Add a realistic full transfer trial tied to the actual rendered gripper and object contact. Do not reuse the old normalized demo's jaw position formula or teleport a block into the jaws.
5. Capture matching component and whole-project images, integrate the selected-part viewer, revise the five public stages around the actual source units/pulses, and add the sixth stage only after desktop/phone and compiled-route verification.

No current/torque/gravity/physical fail-safe or grasp contact model is claimed. Power/pulse loss retains the last visual pose; a real unpowered arm can relax. The six actuator leads and their source are still virtual; the ten logic leads below are physical and connectivity-driven.

## Physical logic harness checkpoint — 6 December 2026

Ten individually routed leads connect Uno 5V/GND to two independent five-hole mini-board ties, PCA VCC/GND/SDA/SCL and Bluefruit VIN/GND/CTS/TXO. Twenty separate actual terminals avoid putting two connectors in one Uno socket. Every lead has a selectable jacket and two selectable connector housings, with hollow female inserts/spring leaves or male pins. Both physical terminal captions follow the fitting parts. The mini-board ties are five-hole groups, not long power rails.

Each connector withdraws independently through 12 mm while the opposite end stays fixed. An eased 1.2 s fitting animation updates retained GPU tube buffers; the cable remains joined to the actual housing exits. A quintic service arch preserves each authored cut length as either end moves. Pause freezes both fitting and the controller. Fitting requires both sources off; live floating grounds, phantom power and transient unplugging are not simulated.

Conservative de Casteljau control-hull envelopes bound the full independent seating travel, including intermediate heights, rather than just checking fitted endpoints. All 45 wire pairs pass a 1.15 mm centreline separation bound against 0.9 mm jacket diameter, using 256 arch subdivisions. Tests also sample every intermediate arch against its enclosing patches. This is clearance between these ten authored wires only; it does not establish full arm, source, servo-loom or manufacturing-tolerance clearance.

Physical power/I²C leads determine whether the retained sketch can initialize. A missing connection produces its actual halted setup and requires USB restart after correction. Radio supply loss prevents connection, CTS holds transmitted bytes, and a disconnected TXO loses bytes without arming the MCU. These distinctions follow the [Bluefruit UART pinout](https://learn.adafruit.com/introducing-the-adafruit-bluefruit-le-uart-friend/pinouts): CTS defaults high and must be grounded to enable transmission. Phone pairing alone does not prove MCU receipt.

Native Chrome at 1300 × 1100 and 390 × 844 passes all twenty connector withdrawal/reinsertion sequences per viewport, independent opposite-end positions, pause/resume, retained GPU buffer identity, actual rendered tube-cap/housing joins and fixed centreline lengths. All 30 jacket/end surfaces per viewport are clicked and highlighted (60 total), and both physical endpoint captions are visible for all ten whole-lead views per viewport. Missing SDA, CTS hold, TXO loss, source-off fitting guards, restoration and actual driven-arm movement pass with no page errors or horizontal overflow. The browser disconnection is awaited.

The earlier six-joint/34-surface native regression was rerun with the harness in place and passes at both viewport sizes: 12 independent joint movements and 68 representative hardware picks/highlights/labels. No page errors or horizontal overflow were found.

This remains a private checkpoint, not workshop 109. Complete the remaining actuator source and six moving servo routes, full mechanical clearance, assembly/calibration, matching captures and actual gripper-contact demo before release.

## Physical USB checkpoint — 6 December 2026

The private bench now includes a supported workshop computer and a complete USB-A to USB-B cable. The common detailed USB hardware is reused; its optional cable-curve input lets this project route its own constant-length service loop outside the fixture. Both hollow metal shields, grips, strain reliefs, supported inserts, four contact fingers at each end, host socket and Uno socket remain actual selectable geometry. Host power is separate from Uno logic power. Either open plug prevents logic, PWM initialization and radio operation. After correcting the connection with both sources off, restarting the host initializes FULL OFF and a new H is required. The static frontend does not compile, upload or communicate with real hardware.

Both plug ends independently animate through 12 mm on their actual socket axes. The opposite plug stays fixed, and the 3 mm jacket stays joined to the two real strain-relief exits. A prepared-length quintic service arch takes up the difference without stretching the cable. The tube geometry and position buffer are retained across motion. Fitting requires host and actuator power off, including when an open USB plug has already left the Uno unpowered. Pausing freezes the fitting animation.

The continuous USB seating envelope passes against all ten independently moving logic-lead envelopes at a 2.2 mm centreline separation bound (1.5 mm USB radius + 0.45 mm jumper radius, plus 0.25 mm). Sampled intermediate USB arches lie within the bounding patches. This checks the authored cable-to-logic-harness geometry only; full actuator-loom and moving-mechanism clearance remains outstanding.

Native desktop and 390 × 844 checks pass both independent withdrawal/reinsertion sequences, mid-stroke pause, held opposite ends, actual GPU tube-cap/boot joins, fixed length, retained buffers, four metal contacts at each end engaged when seated and separated when open, missing-plug power guards and the restored FULL OFF/new-H boot. All 14 computer/USB/support surfaces are clicked, highlighted, labelled and explained at each size (28 total). Internal contact inserts are inspected with the relevant plug withdrawn, as explained in the student panel. The common USB's original standalone regression also passes its full default cable, socket, contact, moving-label and power checks after adding the optional path input. Browser disconnections are awaited.

Visual review found overlapping USB captions on the phone. The complete-cable view now shows only the two actual terminal captions, places them apart within the canvas and draws leaders to their physical plugs. Separate desktop/phone native checks verify both captions are visible and non-overlapping and each leader anchor stays within 0.05 screen pixel of the actual projected plug. The final screenshots were reviewed after this correction.

Actuator distribution, all six moving servo routes, full mechanical clearance, unloaded horn indexing, guided assembly, matched captures and the contact-driven transfer demo are still required. Directory-64 remains private and is not counted as workshop 109.
