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
- The expanded native check passes 19 actual mesh click/highlight targets at both 1300 px and 390 px, including the breadboard, resistor, both blocks, supply, switch and six representative electrical wires. Calibration, finger geometry and pause checks still pass. This is not a claim that all 37 wire surfaces have been individually exercised.

## Required before release

- Finish the harness presentation, rounded cable bends, strain relief, USB logic connection and supply controls. Current wire routes have been checked against designated endpoints; full collision and all-wire interaction coverage remain pending.
- Improve glove, servo mount and mechanical assembly details and final visual presentation.
- Add guided assembly animations, explicit wiring and calibration instructions, matching component images and a source-aligned finished demo.
- Verify all public stages, return navigation, persistence and desktop/mobile interactions before registering workshop 108.

The flex resistance curve and equal joint compliance are illustrative assumptions. Friction, elastic force, manufacturing tolerances and actuator current are not simulated.
