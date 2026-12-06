# Animatronic hand workshop

The hand owns a public sixth-stage workshop at `#/project-builder/directory-63/workshop`. Its component images, selected-component viewer and finished demonstration share the same project-specific geometry. The original 150-guide cohort is unchanged; this is workshop 108. The inventory audit records 42 Phase 1 workshops and 61 Phase 2 guides still pending.

## Model and student flow

- Five independently calibrated flex inputs drive five positional servos through the retained Arduino sketch's actual 90°–115° command range. The articulated card digits conserve their prepared tendon lengths using a 12 mm horn attachment. Dorsal tape hinges, nylon tendons, elastic returns, mounting brackets and palm clamps are visible and inspectable.
- The rounded glove carries five supplier-sized short flex strips with connector strain relief. The nominal flat resistance is 25 kΩ, with a 10 kΩ pull-up per channel. The chosen reference is the [short Adafruit sensor](https://www.adafruit.com/product/1070) and its [linked short-sensor datasheet](https://cdn-shop.adafruit.com/datasheets/SpectraFlex2inch.pdf), not the alternate long-sensor PDF.
- The source-layout Uno has individual pin roles. Explanations distinguish the five ADC inputs, five servo outputs, D2 calibration, RESET, unused headers, shared ground and the separate positive supplies.
- All 37 electrical routes have actual clickable geometry and both terminal captions. Bare pin ends reach the board/header positions. Servo mounts are separated, signal wires pass outside the cases, and motor-current paths bypass the Uno/sensor breadboard. Short connections use perspective-aware framing so neither terminal caption is cropped.
- USB logic and independent servo output have separate switches. Removing USB stops and restarts the controller/calibration. Servo-off separates the command from the displayed actuator pose; re-powering has visible intermediate motion.
- The sixth stage has 78 fitting steps with instructions, checks, pause, replay, previous/next gates and automatic assembly. Electrical tubes reveal along their routes. Completed assembly restores the full wire geometry and the live hand.
- Stable assembly checkpoints survive route changes and reloads. Interrupted animation resumes at a ready step; a fitted step remains fitted. Power, calibration, autoplay and half-fitted transforms are not restored from storage.
- Components resolves eight distinct matching captures. Assembly shows the selected component from the same model. Program & test explains supply separation, centering, upload, calibration, independent-channel testing and diagnosis; the actual included Arduino C++ sketch is readable and downloadable. Finished demo uses the calibrated workbench rather than the previous normalized generic hand.
- Public embedding uses the Atlas colour theme, no development banner or nested main landmark, and an assembly scene that stays below the application header.

## Verification

- All 31 hand tests pass: retained-source host C++ parity (including reads, writes, debounce, calibration rejection, independent channels, serial hashes and rollover), mechanics, electrical endpoints, rounded cables, sensor dimensions/length, component images/masks, assembly state, Uno roles, power behaviour and checkpoint recovery.
- A sampled cable-clearance test checks every rounded harness route against all five actual case/flange/foot/upright envelopes. This is not a claim of complete collision or electrical validation of the whole workbench.
- Native desktop (1300 px) and phone (390 px) workbench checks pass 144 actual-part clicks/highlights/explanations per size (288 total), both terminal captions for all 37 wires per size (74 pairs), independent channel movement, rendered tip/horn coordinates, conserved rendered cord lengths, pause and overflow checks.
- Full native assembly runs pass all 78 steps at both sizes, real fitting/hidden future parts, pause/replay, progressive wire geometry, restoration of all 37 complete wire routes and subsequent source-aligned calibration/tip/cord checks.
- Native power checks pass controller/pose separation, held visual pose with servo output off, smooth re-power, USB stop/reboot and calibration reset at both sizes.
- Native reload checks pass interrupted-step recovery, fitted-step retention, no restored autoplay and fresh calibration at both sizes. Public SPA navigation checks pass all six stages, eight 1600 px component images, selected component switching, readable source, calibrated point gesture and return to the saved assembly step.
- Nine unique 1600 × 1200 captures were refreshed and visually reviewed after the glove, mount and routing changes. Their visible roots, bounds and SHA-256 values are in `mimic-hand-kit-capture.json`.
- Full application TypeScript and the production Vite build pass. The build emits its existing large-chunk advisory; it does not fail.

Native scripts: `inspect-mimic-prototype.cjs`, `inspect-mimic-assembly.cjs`, `inspect-mimic-power.cjs`, `inspect-mimic-checkpoint.cjs`, `inspect-mimic-public.cjs`. Development inspection fixtures remain outside the production entry points.

## Limits

These are authored teaching models, not certified manufacturer CAD. The flex bend/resistance curve, equal joint compliance and motion smoothing are illustrative. The model does not simulate current, friction, elastic force, manufacturing tolerances, USB packets or AVR cycle timing. A de-energized physical hand may relax; the browser holds its last visual pose when servo output is off. Animation does not verify a physical connection or upload firmware to real hardware.

Final production-route verification also passes against the built `dist` on port 5191 at 1300 × 1100 and 390 × 844. Both runs exercise all six stages, component readiness/images and selected model, included code, calibrated independent gesture motion, a visible sticky 3D scene while adjusting controls, saved assembly return and no page errors/overflow. The desktop/mobile renders were reviewed. The development route passes the same final checks.
