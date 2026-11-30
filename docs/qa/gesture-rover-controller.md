# Gesture rover — verified controller foundation

Guide `directory-53`, Gesture-Controlled Robot Using Arduino, is in progress. This checkpoint does **not** add a sixth workshop or change the 99 / 150 completed count. A private rendered operating rig now exists; see `gesture-rover-rig-preview.md`. Assembly/floor behavior and full release gates remain pending.

## Implemented

- `gesture-rover-firmware.ts` follows the downloadable sketch: signed 16-bit acceleration, float32 gravity/angle/zero calculations, 24 calibration samples with released Enable, level and span checks, the actual motor direction pins and PWM 105, STBY, drive-write caching, the permanent invalid-reading latch until reset, 180 ms serial checks and nominal 18 ms loops.
- `gesture-rover-playback.ts` collects current input frames over time. It waits 150 ms, samples at 150 through 610 ms, waits the final 20 ms, then records the setup message and immediate first loop at 630 ms. Early calibration failures finish at the actual failed check. Moving the pad or pressing Enable changes subsequently collected frames. Failed wake/range configuration latches immediately. Pause, reset, USB power loss, sparse/dense advance and detached evidence are covered.
- The startup now explicitly writes ACCEL_CONFIG `0x1C = 0` after waking the IMU, selecting the +/-2 g sensitivity assumed by the 16384 counts/g calculation. Previously it only woke the sensor and relied on its retained range. Failed configuration leaves outputs stopped and requires reset. The local served download was byte-compared with this updated source.
- `gesture-rover-pad-pose.ts` derives physical pad orientation from the quantized acceleration ratios and the source board's actual printed axes. Its X arrow points toward decreasing Eagle Y (+scene Z), Y toward increasing Eagle X (+scene X), Z out of the board (+scene Y). The minimal-yaw quaternion reproduces the sensor's gravity direction; independent arbitrary Euler pitch/roll would not. Positive pitch raises the printed X edge, positive roll raises the printed Y edge.

## Evidence

Focused strict TypeScript with unused checks passes. Fifteen firmware/playback/pose tests pass. The host harness compiles the actual `public/project-files/gesture_rover.ino` with instrumented Wire/pin/Serial interfaces and compares **5,628 startup/loop snapshots** against the browser reference: failed wake/configuration, early Enable presses, NACK/short frames, level/unstable calibration, offsets, quantized command boundaries, sign/diagonal cases, g limits, motor pins/PWM/STBY, unchanged-drive caching, latched restoration and serial bytes/timing.

Playback tests additionally verify that all 24 samples must finish their final wait before READY, a change after the last startup sample affects the first live read without rewriting the zero, a sensor fault never resumes reading until reset, and sparse/dense time advancement agrees. Pose tests cover 40 single-axis/diagonal combinations and the actual CAD arrow tips/right-handed axis mapping. These are rotation-math checks, not rendered-model selection checks.

The host is a control-flow reference, not an AVR binary emulator: it uses host libm, float32 PI/arithmetic, negligible I2C/Serial transaction duration and an Arduino-Print-style one-decimal Serial stub. Calibration zeros are compared within 0.00001 degrees; GPIO, PWM, latches, cache counts, nominal timestamps and serial bytes match strictly in the tested cases. The unsigned millis-wrap case is a separate browser-reference test; the host tests do not claim AVR-width unsigned-long wrap emulation. Gravity frames are authored samples, not measured sensor noise or physical motion.

## Sources checked

- [Adafruit MPU-6050 pinouts](https://learn.adafruit.com/mpu6050-6-dof-accelerometer-and-gyro/pinouts): the matched breakout has VIN regulation and I2C level shifting. Do not replace it silently with a generic GY-521 in the model/instructions.
- [Adafruit MPU-6050 register definitions](https://github.com/adafruit/Adafruit_MPU6050/blob/master/Adafruit_MPU6050.h) and [range implementation](https://github.com/adafruit/Adafruit_MPU6050/blob/master/Adafruit_MPU6050.cpp): ACCEL_CONFIG address, range bit position and +/-2 g selection.
- [Arduino AVR Print](https://github.com/arduino/ArduinoCore-avr/blob/master/cores/arduino/Print.cpp): one-decimal rounding/CRLF behavior. Do not reuse the ESP32 printf helper's tie or negative-zero behavior.
- Existing `mpu6050-board-layout.json` and its retained Adafruit attribution: printed X/Y arrow geometry and board-coordinate conversion.

## Original workshop implementation plan (historical)

Build the project-specific chassis, two geared motors/treaded wheels/caster, insulated Uno/TB6612 mounts, switched 4xAA pack, USB bank, raised-wheel stand, labelled IMU/thumb-button pad, breadboard and short five-conductor strain-relieved tether. Separate VM positive from logic 5 V while sharing ground. Match the real board parts, source sockets and guide images. The shared MPU geometry currently has balance-specific IDs/descriptions: adapt IDs/material selection safely, and replace the balance text about gyro fusion/imu.begin() with this sketch's acceleration-only Wire reads.

Show calibrated pad motion, held/released Enable, four wheel commands, neutral/diagonal/excessive stops, sensor fault/reset, raised-wheel checks and a short floor trial. Any pose interpolation must feed the same visible pose into sampled acceleration. Do not mark READY before the final startup wait or automatically recover a latched IMU fault. Keep the sampled-calibration lesson graph distinct from the sketch's actual serial output, which does not print every calibration frame.

Then verify actual-part clicks/highlights and moving labels, support/connector/tether fit, drive/wheel direction and cable clearance, mobile controls and desktop/mobile render quality, all six application routes and retained return/reset behavior, actual compiled downloads and independent production flows. Run full build and inventory audit before registering/counting/releasing the sixth workshop. No cloud deployment is part of this checkpoint.


## Release status

The project-specific sixth stage is implemented and locally released as workshop100/150. Current physical-model, selection, assembly, runtime and compiled public-route verification are recorded in `gesture-rover-rig-preview.md`; the original plan above is retained as history.
