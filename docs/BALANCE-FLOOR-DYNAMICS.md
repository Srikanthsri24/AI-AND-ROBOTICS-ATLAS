# Directory-36 balancing floor trial

This is the virtual balancing kit's straight-line teaching plant, driven by the same execution model as its downloadable sketch. It does not interpolate a released chassis back upright. A manual hold is an explicit external constraint; after release, gravity and motor forces determine pitch and travel. Camera tracking follows travel while the floor grid stays fixed.

The mass-matrix formulation follows the coupled-coordinate approach in [MIT Underactuated Robotics, cart-pole dynamics](https://underactuated.mit.edu/acrobot.html). This implementation uses pitch measured from **upright**, adds chassis rotational inertia and rolling wheel inertia, and includes the opposite motor torque on the chassis. Its motor/friction/mass parameters are authored examples, not measured values for a purchased kit.

## Coordinates and parameters

The scalar `x` is longitudinal travel in metres, rendered along world +Z. `theta` is world-X chassis rotation in radians; positive means the top leans toward the sensor side. `v` and `omega` are their derivatives. Wheel radius is 0.0325 m, matching the nominal rendered 65 mm tyre.

| Parameter | Value |
| --- | --- |
| Body mass | 0.42 kg |
| Effective base mass, including rolling inertia | 0.105 kg |
| Body centre of mass above axle | 0.12 m |
| Body inertia about its centre of mass | 0.002 kg·m² |
| Gravity | 9.81 m/s² |
| Combined motor stall-torque envelope | 0.1 N·m |
| No-load relative shaft speed | 20 rad/s |
| Rolling drag | 0.035 N·s/m |
| Pitch drag | 0.0004 N·m·s/rad |
| IMU centre relative to axle | up 0.15783 m, forward 0.025 m |

The IMU offset comes from the actual rendered U1 package centre: [0, 190.33, 25] mm, less the 32.5 mm axle height. A native check measures that point independently. Sensor X follows body-forward, Y follows the axle, and Z follows body-up.

## Forces and integration

For body mass `m`, effective base mass `M`, COM distance `l`, COM inertia `I`, wheel radius `r`, and combined motor torque `tau`:

```
A = M + m
B = m*l*cos(theta)
C = I + m*l*l
F = tau/r + m*l*sin(theta)*omega*omega - rollingDrag*v
G = m*g*l*sin(theta) - tau - pitchDrag*omega
xddot     = (C*F - B*G)/(A*C - B*B)
thetaddot = (A*G - B*F)/(A*C - B*B)
```

A powered nonzero signed request produces torque from duty and the **relative** shaft speed `v/r - omega`; torque is capped at the authored stall envelope. An unpowered bridge or zero request produces no motor torque. The sketch uses the documented high-impedance Stop control combination at zero request. Mechanical drag remains, so removing torque does not reset wheel angle or motion.

A fixed 1 ms RK4 step integrates the coupled mechanical state. The sketch execution model receives sensor samples on the same scaled timeline and retains its own boot-relative clock. Fractional render intervals carry a remainder, so repartitioning the same elapsed time preserves the result. Playback speed scales the elapsed time supplied to both models; it does not change one relative to the other.

The wheels' absolute world rotation is `initialPhase + x/r`. Their rendered rotation **relative to the chassis** is `initialPhase + x/r - theta`. This prevents the wheel from acquiring an extra chassis-pitch rotation. Native tests track real wheel vertices through the composed transforms. The initial-phase argument supports preserving prior raised-wheel orientations during the eventual full-workshop handoff.

## Virtual IMU and controller

The accelerometer sees proper acceleration at U1, including translation, angular acceleration and centripetal terms:

```
ax = xddot*cos(theta) - g*sin(theta) + imuHeight*thetaddot - imuForward*omega*omega
az = g*cos(theta) + xddot*sin(theta) - imuForward*thetaddot - imuHeight*omega*omega
```

The gyro sees `omega` in degrees/second plus a stated +1.50°/s offset. Calibration averages thirty gyro readings, then obtains a fresh level/magnitude reading. The initial and final level must be strictly within ±6° and the accelerometer magnitude within 1 m/s² of standard gravity.

The previous KP=8, KD=0.9 example did not recover a small disturbance with this coupled virtual build. The current downloadable sketch and execution model both use KP=40, KI=300, KD=0.9. Pitch is in degrees, the integral in degree-seconds, and rate in degrees/second. The integral is bounded to ±0.4 degree-seconds and is not allowed to wind further into output saturation. Stop, a raised-wheel check, calibration completion and disarming clear it. These gains describe this virtual kit; real hardware requires its own supported tuning.

When accelerometer magnitude is inconsistent with gravity, the estimator uses its gyro prediction without an acceleration correction. Otherwise it blends 98% prediction and 2% accelerometer angle. A quasi-static reliable acceleration angle can trigger the direct 24° cutoff; during faster motion the filtered estimate provides the cutoff. This avoids treating arbitrary translation/rotation acceleration as a direct gravity-angle measurement. It is not a general sensor-fault solution.

## Geometry, contact and limits

`scripts/extract-balance-floor-contact.cjs` derives a 67-point YZ convex outline from 1,550,005 actual fixed-body/wiring vertices across 1,674 solid/instance entries. It excludes text and the rotating tyres/shafts/retainers, which lie within the wheel envelope. The current first-contact angles are approximately +29.7424° and −32.1782°. Regenerate the asset if the final wiring or chassis geometry changes.

The mechanical trial **pauses at first hardware or wiring contact**. It does not simulate wire crushing, deformation, impacts or a stable post-fall resting pose. The sketch reaches its cutoff before contact in both motor-off fall tests. Native tests independently measure the rendered fixed-body minimum at the terminal pose. This is a constrained straight-line, no-slip example; independent-channel steering, yaw and full tyre contact mechanics are outside this trial.

## Evidence

- `tests/balance-floor-dynamics.test.mjs`: motor work/drag energy identity, torque signs, sensor kinematics, ten-second recovery from both impulse directions, power-off falls, cutoff before contact, no-slip transforms, prior phases and fractional partitioning.
- `tests/pick-balance-session.test.mjs`: compiled downloadable-sketch comparison, including both motor/PWM outputs, integral state, unavailable-device startup, calibration, saturation, separate wheel checks, unreliable acceleration and final-magnitude rejection.
- `scripts/inspect-balance-floor-trial.cjs`: actual source switches, held polarity, reference acquisition, rendered free-body recovery, actual U1 location, real wheel vertices, retained conductors, power-off contact/disarm and phone layout.

This remains a private development preview until the combined directory-36 guide/workshop, state-preserving handoffs, cable dressing, references and final audits are complete.
