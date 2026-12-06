# Animatronic hand — private foundation

Status: not released. The published workshop inventory remains 107 of 150.

The private fixture is `/scripts/fixtures/mimic-preview.html` on the local development server. It is not linked from the application or included as a production entry point.

## Verified

- The behavioral controller is compared with the retained `animatronic_mimic_hand.ino` compiled with host Arduino stubs, including noisy ADC samples, button debounce, calibration rejection, independent channels, servo writes and unsigned clock rollover. This verifies behavior, not AVR cycle timing.
- Nine controller/mechanics tests pass. The cord solver conserves each digit's prepared tendon length through the 90–115 degree horn range; horn radius is 12 mm. It does not substitute a large arbitrary curl for the sketch's small servo sweep.
- Native browser checks at 1300 px and 390 px pass source calibration, independent point pose, rendered fingertip/horn coordinates, rendered cord lengths, pause and horizontal overflow checks.
- Actual mesh clicks and highlights pass for the proximal link, distal tape hinge, horn, nylon tendon, return elastic, glove input and Uno MCU at both sizes. Thin threads can be inspected using a close-up camera without enlarging their geometry.

## Required before release

- Complete the physical electrical harness, five 10 kΩ dividers, calibration pushbutton, USB logic connection and separate rated servo-power distribution with common ground.
- Improve glove, servo mount and mechanical assembly details and final visual presentation.
- Add guided assembly animations, explicit wiring and calibration instructions, matching component images and a source-aligned finished demo.
- Verify all public stages, return navigation, persistence and desktop/mobile interactions before registering workshop 108.

The flex resistance curve and equal joint compliance are illustrative assumptions. Friction, elastic force, manufacturing tolerances and actuator current are not simulated.
