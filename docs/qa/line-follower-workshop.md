# Autonomous Line-Following Robot — workshop77

Status: private implementation in progress; no sixth-stage registration. The five-stage guide remains published. The full goal remains150 Phase1 workshops, then61 Phase2 projects with all stages and workshops. Current registered inventory:114/150;36 Phase1 and61 Phase2 pending.

## Firmware behavior foundation

`src/data/line-workshop-controller.ts` follows the downloadable `public/project-files/autonomous_line_following.ino`, including twelve-sample integer ADC averages after the discarded conversion; three independently validated white/black references;120-count minimum contrast; EEPROM persistence;35ms Start debounce;12ms tracking cadence;200ms serial reporting;220 inclusive minimum strength; signed, truncating integer correction and32-bit millis wrap. Starting without calibration is rejected. Lost line disables STBY and latches running off until a new button edge. As in the sketch, stopped PWM registers retain their previous values; effective motor drive is zero while STBY is low. Failed recapture preserves the last valid calibration.

Six focused tests cover reversed polarity, each channel’s contrast, EEPROM copy isolation, switch bounce/held boot input, loss latching, integer steering, threshold boundaries, invalid captures/clocks. `scripts/check-line-controller-parity.cjs` compiles the actual downloadable sketch with Arduino I/O and EEPROM stubs and compares15006 complete snapshots across six scenarios. Outputs compare saved/candidate/EEPROM values, flags, debounce/sample/report timers, PWM registers, STBY and exact serial messages. The only width adaptation replaces host64-bit unsigned long with uint32_t to reproduce AVR millis. Analog capture execution time, power wiring, traction and optical response are excluded; these still require the workshop session and plant.

Evidence:line-controller-unit.txt,line-controller-parity.txt,line-controller-parity.json. The native parity artifact records the SHA256 of the actual sketch. No change to the downloadable sketch is required.

## Specific QTR-MD-03A reference

Manufacturer product4243, not the QTRX/RC or a generic bar:

- Product/specifications:https://www.pololu.com/product/4243/specs
- Front/back and pinout photographs:https://www.pololu.com/product/4243/pictures (0J9304,0J9399)
- Dimension drawing:https://www.pololu.com/file/0J1552/qtr-qtrx-dimensions.pdf, drawing page9,29Sep2025, item4143/4243 row. The actual page was rendered and visually inspected.
- Emitter controls:https://www.pololu.com/docs/0J13/4
- Resources including vendor STEP:https://www.pololu.com/product/4243/resources

The authored footprint in line-qtr-layout.ts uses a21×20mm PCB,1.02mm nominal thickness,1.5mm component protrusion,8mm optical pitch, two2.18mm mounting bores and nine1.02mm connector bores. The front optical face uses channels1,3,5. The six lower pads are GND,VCC,CTRL ODD,OUT1,OUT3,OUT5; three upper pads are CTRL EVEN,OUT2,OUT4. Auxiliary2/4 optical channels are unpopulated on this model. CTRL ODD is left unconnected for default-enabled emitters; auxiliary CTRL EVEN is not used. The public wiring description now explicitly connects OUT1/OUT3/OUT5 to A0/A1/A2 with the corresponding optical channels mounted left/centre/right.

The official STEP archive was downloaded for local engineering reference; its qtr-md-03x.step entry is3518213bytes. It has not been copied into public assets or presented as finished hardware. Specific authored package geometry, true connector contacts, mounting, realistic leads, material/part picking, fitting clearance, workbench session, optical/drive plant, full assembly and native learner review remain required before registration. No new3D model or full workshop is claimed by this controller/footprint checkpoint.

The configured full-project TypeScript check exits0 with identical before/after source fingerprints (line-controller-types-status.json). The inventory audit passes with114 registered render branches; this checkpoint does not register77 or change publication. At this controller-only checkpoint there was no native3D/picking/assembly evidence; subsequent hardware evidence is recorded below.

## Specific sensor hardware study

Added LineQtrHardware.tsx and the private `/scripts/fixtures/line-qtr.html` study, with27 actual part owners: PCB, two PCB mounting rims, nine plated contacts, three optical package housings, three infrared emitters, three receiving windows, three factory bias groups, two unpopulated optical footprints and the emitter-control circuit. Metadata explains each external connection and distinguishes the unused2/4 positions. Header pins, external cables and robot fitting are not represented as already installed.

The PCB is extruded with actual voids; its mounting rim partitions and plated barrels preserve the nominal finished bores rather than placing opaque pads over them. Factory solder lands use a tin/silver finish; package edges, lead terminations and passives have authored bevels. The recessed optical faces are independent actual surfaces, with no visible IR-lamp fiction. Fine package geometry, component placement and mask relief remain authored approximations from the product photographs, not manufacturer CAD or a reproduced production net layout.

Native checks pass at1300px and390px:27 distinct owned targets with full metadata, finite geometry, actual21×20mm board bounds, and275 ray samples across the interior of the nine connector/two mounting openings per width (550 sampled rays total).54 actual pointer clicks are performed after learner-facing part-focus selection. Each requires the event’s actual hit owner, selected mesh material highlight, an attached visible label and the matching explanatory panel. These are focused surface checks, not proof that all27 parts are simultaneously exposed in one camera view. Front/back views, Whole sensor, no horizontal overflow and no browser page errors also pass. The source uses no proxy hit mesh; the camera moves to the actual selected geometry.

Visual review corrected a too-gold contact finish, flat package edges and authored long relief traces that crossed part of a connector opening. The remaining relief is restricted to short optical/bias regions; the expanded radial aperture check passes after the correction. Both updated faces were captured for review. Evidence:line-qtr-hardware-native.txt and line-qtr-types-status.json. The configured TypeScript check exits0 with unchanged before/after source fingerprints. Native browser closes explicitly with exit0.

This is private hardware progress for project77, not a published workshop. Prepared headers/leads, the chassis/drive assemblies, electrical fitting and clearance checks, the physical/optical plant, working session, assembly animation and full learner release review remain outstanding. Counts stay114/150 Phase1, with36 Phase1 and61 Phase2 pending. Full goal remains active; no dist/deployment.
