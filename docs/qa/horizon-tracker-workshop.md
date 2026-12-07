# Single-axis solar tracker — development checkpoint

Project: `directory-66`, Automatic Solar Tracker Using Sensors.

This is a **private mechanism and optical study**, not a released sixth stage. The completed-workshop registry remains **110/150**. The final electrical harness, physical switch and USB assembly, guided programming/trials, saved learner progress, matched component references and public six-stage integration remain pending. Do not count this preview as a completed workshop.

## Implemented

- An independent stationary servo case and indexed rotating output; horn, central retainer, four spacers, carrier, paired cutout card supports, four panel pads, P123-sized payload, separate insulation over both unused output pads, pedestal, opaque open tube, photoresistor, rear cap and retaining bands.
- Twenty ordered, unpowered fitting actions. The empty learner flow requires an observed unloaded centre check followed by both virtual supplies being disconnected. Fitting can be paused and the last completed fitting removed.
- A dedicated fixed-centre preparation sketch, `horizon_servo_centre.ino`. The main sweep sketch is unsuitable for mounting the horn because it starts an automatic scan after 25 seconds; the guide now distinguishes these uploads.
- A source-faithful counterpart of the existing, unchanged `automatic_solar_sweep.ino`: 35ms button debounce, thirteen headings, 300ms settling, eight-read integer mean, source tie-breaking, 180-count acceptance, preserved heading in dim light, 300ms return and 25-second automatic repeat.
- Observed servo pose is independent of commanded heading. The drawn sensing face and optical origin share the same position; the tube aperture controls an authored disk-overlap illumination model. USB logic can continue running while servo power is off, without inventing physical travel.
- Actual-surface selection, material highlight and attached captions, with specific mechanical/electrical connection explanations. The Atlas navy/purple interface includes ordered preparation, assembly, live samples, commanded/actual positions and three practical comparisons.

Local development entry:

`http://127.0.0.1:5190/scripts/fixtures/horizon-workshop-study.html`

Add `?prepared` for an explicitly prepared inspection example. It does not complete a learner build or change the published registry. The fixture is development-only and is not a production application route.

## Verification

- Fifteen focused controller, optics, mechanical-gate and integrated-runtime tests pass.
- `scripts/check-horizon-sketch-parity.cjs` checks 3,650 host-executed loop snapshots of the unchanged Arduino source, including servo commands and serial history. The host shim explicitly uses AVR-width uint32 arithmetic.
- Initial full native Chrome workflows passed at 1300px and 390px: four actual exposed part selections/highlights/captions; thirteen observed sample poses; opposite-side tracking; covered fallback; stationary servo-off sensing; exact pause; unloaded-centre gate; all twenty rendered fitting endpoints and optical handoff; no page errors or horizontal overflow.
- Expanded native checks pass on both widths: every newly seated fitting is selected on its actual surface; all eight additional base/servo/cradle/lamp-cover owners are selectable and visibly highlighted; the drawn sensing face matches the optical origin, the forward ray clears the open hood and an off-axis ray hits the hood wall. Together the two scripts cover all28 metadata owners across their applicable preparation/fitting/finished states. The horn-refit guard and USB clock-reset regression tests also pass. Captions now sit clear of small parts with a leader tied to the rendered surface; secondary-owner native checks pass after this refinement. Full application TypeScript and a production build to a temporary folder pass; the existing user dist folder is untouched. The development-only fixture is intentionally not a production entry.

Evidence: [desktop mechanism](evidence/horizon-study-desktop.png), [phone mechanism](evidence/horizon-study-phone.png), [full native workflow](evidence/horizon-study-native.txt), [secondary part checks](evidence/horizon-study-secondary.txt), [focused tests](evidence/horizon-study-tests.txt).

## Model limits

The servo, card structure, nylon supports and retaining hardware are authored teaching geometry, not manufacturer CAD or fabrication drawings. The P123 envelope retains the earlier project's 65.5 × 65.5 × 3.1mm dimensions; its two pads are unused and separately insulated. The fixed 36° panel tilt and horizontal hood are an educational fixture. The 400°/s virtual servo response is a visible classroom approximation, not a measured servo specification or torque claim. No gravity, bending or stall-current simulation is implied.

The virtual test harness deliberately substitutes for the **not-yet-built electrical circuit** in this private study. Light counts use a relative divider model and actual aperture geometry, not calibrated lux or measured panel output. No hardware is powered, sketch uploaded or service contacted by the browser. Source-based software behavior and local rendered interaction checks do not establish a finished physical product or photorealistic equivalence to the reference video.
