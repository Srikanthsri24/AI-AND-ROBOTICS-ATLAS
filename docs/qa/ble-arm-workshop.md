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

- All **10** focused tests pass: four retained-source/controller checks, four powered-bench integration checks, two real tab/slot geometry checks.
- Strict TypeScript passes for the complete private fixture closure.
- Native Chrome at 1300 × 1100 and 390 × 844 passes six independent source UART → nominal PCA → actual shaft/link movements. It checks the rendered local rotations against the paused calibrated pose, current/target/request values and nominal ticks. Pausing flushes the displayed pose and freezes the controller.
- Each viewport passes **34** actual surface selections, material highlights, visible labels and role/connection descriptions (**68** total). This covers representative links/servo bodies and horns, gripper, anchors, board ICs/contacts, radio mode/antenna, fasteners, underside nuts and insulating supports. It is not all-part release coverage.
- The final native run passes after the mounting-tab correction, with no page errors or horizontal overflow. Whole-arm, link, case, PCA and phone radio close-ups were visually reviewed.
- The shared detailed-servo regression passes the rendered 40.7 × 42.9 × 19.7 mm envelope, four real open slots, 320 mm lead, actual case/gearcase/mount/lead/contact/plug/horn/retainer/shaft clicks and highlights, and a clicked horn label following real output rotation. Browser disconnection is explicitly awaited.
- The production Vite build passes after the shared geometry fix. The new private fixture is not a production entry point. The existing large-chunk advisory remains non-fatal.

## Required before release

1. Add the complete project-specific physical harness, source/USB hardware, strain relief, labels at both actual endpoints and connectivity-driven behavior. Keep actuator current outside the Uno and sensor breadboard; use appropriately rated distribution and a protected low-voltage supply.
2. Verify moving service loops/actual joins and mechanical clearance over the configured source ranges, including combined joint poses. The current browser run verifies representative poses; it does not establish full swept-volume clearance.
3. Add unloaded centering/calibration, horn indexing, complete animated assembly with clear why/check instructions, and route/reload persistence. Remove preview-only boot-detection controls from the student workflow.
4. Add a realistic full transfer trial tied to the actual rendered gripper and object contact. Do not reuse the old normalized demo's jaw position formula or teleport a block into the jaws.
5. Capture matching component and whole-project images, integrate the selected-part viewer, revise the five public stages around the actual source units/pulses, and add the sixth stage only after desktop/phone and compiled-route verification.

No current/torque/gravity/physical fail-safe or grasp contact model is claimed. Power/pulse loss retains the last visual pose; a real unpowered arm can relax. The private preview currently uses a prechecked virtual connection path while its physical wires are pending.
