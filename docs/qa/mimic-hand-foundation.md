# Animatronic hand — private foundation

Status: not released. The published workshop inventory remains 107 of 150.

The private fixture is `/scripts/fixtures/mimic-preview.html` on the local development server. It is not linked from the application or included as a production entry point.

## Verified

- The behavioral controller is compared with the retained `animatronic_mimic_hand.ino` compiled with host Arduino stubs, including noisy ADC samples, button debounce, calibration rejection, independent channels, servo writes and unsigned clock rollover. This verifies behavior, not AVR cycle timing.
- Nine controller/mechanics tests pass. The cord solver conserves each digit's prepared tendon length through the 90–115 degree horn range; horn radius is 12 mm. It does not substitute a large arbitrary curl for the sketch's small servo sweep.
- Native browser checks at 1300 px and 390 px pass source calibration, independent point pose, rendered fingertip/horn coordinates, rendered cord lengths, pause and horizontal overflow checks.
- Actual mesh clicks and highlights pass for the proximal link, distal tape hinge, horn, nylon tendon, return elastic, glove input and Uno MCU at both sizes. Thin threads can be inspected using a close-up camera without enlarging their geometry.
- The private electrical assembly now includes a five-channel signal breadboard, five colour-banded 10 kΩ resistors, a momentary calibration button, separate servo positive/ground distribution blocks, a regulated-supply representation and 37 individually inspectable wire routes.
- Four electrical tests pass: actual CAD socket endpoints, five independent divider strips, source pin assignment, isolated positive rails, common ground, valid wire segments and upward socket exits. Logic rail feeds use spare breadboard holes. The board is placed beyond the glove cuff and servo signal leads descend outside the Uno perimeter.
- Electrical wires now use rounded tube geometry, retaining their designated endpoints without spline overshoot. A USB-A/USB-B cable fits the displayed Uno socket and a small computer-port representation. Two cable tests pass endpoint, route bounds, tangent continuity and USB alignment checks. This visual model does not simulate USB packets or electrical current.
- The expanded native check passes 56 actual mesh click/highlight targets at each of 1300 px and 390 px (112 checks): all 37 electrical wires, all 12 electrical components including the USB cable/port, plus seven mechanical/Uno targets. Calibration, finger geometry, pause, console and horizontal overflow checks still pass. This does not yet cover all individual mechanical parts.

## Required before release

- Finish harness strain relief and supply controls. Current wire routes and rounded bends have been checked against designated endpoints and all electrical wires have actual-surface interaction coverage; full collision coverage remains pending.
- Improve glove, servo mount and mechanical assembly details and final visual presentation.
- Add guided assembly animations, explicit wiring and calibration instructions, matching component images and a source-aligned finished demo.
- Verify all public stages, return navigation, persistence and desktop/mobile interactions before registering workshop 108.

The flex resistance curve and equal joint compliance are illustrative assumptions. Friction, elastic force, manufacturing tolerances and actuator current are not simulated.
