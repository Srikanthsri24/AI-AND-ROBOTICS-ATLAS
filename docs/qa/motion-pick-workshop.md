# Motion-controlled pick-and-place workshop — in development

`directory-75` is not registered as a completed workshop. The verified release count remains **112/150** Phase 1 workshops, with **38** Phase 1 workshops and **61** unpublished Phase 2 guides pending. This checkpoint adds private development modules; it changes no public route or completion inventory.

## Controller and clock

`src/data/motion-pick-controller.ts` follows the retained `public/project-files/motion_pick_place.ino`. It models the actual 24-sample calibration, partial failed offsets, permanent invalid-reading latch, release-Enable mode interlock, integer sonar clearance, drive polarity/PWM, one-degree-per-loop lift/jaw requests and diagnostic formatting. It does not silently add debounce, gyro fusion, neutral-before-rearm or recovery behaviour absent from the sketch.

`scripts/check-motion-pick-sketch-parity.cjs` compiles the retained sketch with host I/O adapters. Its 18,015 snapshots across 15 boots compare supplied bus/echo costs, source timing, output state, ordered GPIO/PWM writes, Servo requests and serial bytes. Host float/libm behaviour is not an AVR instruction-level emulator; calibration offsets have an explicit numerical tolerance. Requested servo pulse widths are not shaft feedback. Mapping assumptions use the pinned [Servo 1.2.2 header](https://raw.githubusercontent.com/arduino-libraries/Servo/1.2.2/src/Servo.h) and diagnostic rounding follows [AVR core 1.8.6 Print.cpp](https://raw.githubusercontent.com/arduino/ArduinoCore-avr/1.8.6/cores/arduino/Print.cpp).

`src/data/motion-pick-runtime.ts` bridges source iterations to a monotonic scene clock. It samples inputs once per source-loop start, applies completed decisions after the supplied bus/echo wait, and retains their outputs during the trailing 18 ms delay. Low render frequency does not discard source iterations or accelerate servo stepping. Returned events identify newly completed loop decisions, not individual timestamped electrical edges. Startup/calibration still needs an interactive scene adapter; this runtime deliberately accepts an already completed boot state.

## Handheld pad foundation

`MotionPickPad.tsx` uses the retained source-layout Adafruit MPU-6050 component, with project-specific part IDs and explanations. The support has actual matching bores for four M2 retainers and both tactile switches. The source sensor coordinate basis is mapped into the handheld model and rotated using its gravity vector, preserving both source atan2 slopes. Selected owners recolour actual meshes; button caps have a 0.22 mm visual depression.

This is an authored educational model, not a scanned product. It has not yet received native browser visual/picking acceptance. The pad component does not invent attached jumper wires. The complete tether, rover electronics and three independent supply paths, drivetrain, lift/tendon/jaw mechanism, calibrated runtime UI, physical payload interaction, assembly journey and working finished demo are still required before publication. Do not count this foundation as workshop 113.

## Reproduction

Run `node --test tests/motion-pick-controller.test.mjs tests/motion-pick-runtime.test.mjs tests/motion-pick-pad.test.mjs` for 19 focused checks, then `node scripts/check-motion-pick-sketch-parity.cjs` for the compiled-sketch comparison. The focused checks cover failure/rearm conditions, timing and frame-rate independence, simultaneous tilt-axis mapping, physical bore clearance and project-specific labels. They do not prove rendered realism or browser click targeting.
