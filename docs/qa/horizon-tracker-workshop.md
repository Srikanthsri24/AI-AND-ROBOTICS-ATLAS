# Single-axis solar tracker — development checkpoint

Project: `directory-66`, Automatic Solar Tracker Using Sensors.

These are **private mechanism/optics and electrical studies**, not a released sixth stage. The completed-workshop registry remains **110/150**. A continuous combined learner flow, physical USB fitting, student camera/framing polish, guided programming/trials, saved progress, matched component references and public six-stage integration remain pending. Do not count these previews as a completed workshop.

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

- Twenty-two focused controller, optics, mechanical-gate, electrical-layout and integrated-runtime tests pass, including the slow-frame Scan-press regression.
- `scripts/check-horizon-sketch-parity.cjs` checks 3,650 host-executed loop snapshots of the unchanged Arduino source, including servo commands and serial history. The host shim explicitly uses AVR-width uint32 arithmetic.
- Initial full native Chrome workflows passed at 1300px and 390px: four actual exposed part selections/highlights/captions; thirteen observed sample poses; opposite-side tracking; covered fallback; stationary servo-off sensing; exact pause; unloaded-centre gate; all twenty rendered fitting endpoints and optical handoff; no page errors or horizontal overflow.
- Expanded native checks pass on both widths: every newly seated fitting is selected on its actual surface; all eight additional base/servo/cradle/lamp-cover owners are selectable and visibly highlighted; the drawn sensing face matches the optical origin, the forward ray clears the open hood and an off-axis ray hits the hood wall. Together the two scripts cover all28 metadata owners across their applicable preparation/fitting/finished states. The horn-refit guard and USB clock-reset regression tests also pass. Captions now sit clear of small parts with a leader tied to the rendered surface; secondary-owner native checks pass after this refinement. Full application TypeScript and a production build to a temporary folder pass; the existing user dist folder is untouched. The development-only fixture is intentionally not a production entry.

Evidence: [desktop mechanism](evidence/horizon-study-desktop.png), [phone mechanism](evidence/horizon-study-phone.png), [full native workflow](evidence/horizon-study-native.txt), [secondary part checks](evidence/horizon-study-secondary.txt), [focused tests](evidence/horizon-study-tests.txt).

## Electrical development checkpoint

Entry: `http://127.0.0.1:5190/scripts/fixtures/horizon-circuit-study.html`; add `?prepared` for an explicitly prepared inspection example. Its head is prepared independently of the mechanical learner flow. It is not a production application route.

- Twenty-four unpowered electrical fitting actions add the source-layout Uno, four bored supports and retainers, a real 170-contact breadboard, formed10kΩ resistor, four-leg Scan switch, separate regulated5V source/adapter, intact three-pole servo lead, two prepared sensor extensions and seven independently fitted two-ended jumpers.
- The divider, active-low switch, D9 command and common-reference paths have distinct continuity gates. Lifting the actual REF plug leaves code and light sensing operational but prevents physical servo travel. Both sources must be off to change connections. Readiness is conservative: plugs must finish seating.
- Moving sensor leads keep an illustrated220mm path; the three stationary servo conductors retain360mm each. Both ends of each removable jumper retain its declared length during seating. These are prepared teaching lengths, not manufacturer stock-cable claims.
- The sensor joints meet the rendered rear legs; sensor jackets clear the tilted panel in the documented sampled pose range. The servo connector now has actual open cable entries and internal crimp geometry instead of a gap between the jacket and housing.
- Fitting, connector travel and moving labels consume the same live simulation pose. Pausing freezes the current rendered fitting; it no longer waits for a later React view update. A virtual Scan click lasts250ms so two bounded100ms frames can still observe the real35ms debounce.
- Complete native desktop/phone workflows pass: the24-action sequence is verified with applicable actual-surface selections (Uno placement uses its PCB, source placement uses its cover, and the first supports are checked separately), material highlights/captions, actual Scan-cap operation, thirteen commanded/observed samples, fixed-length rendered joints, REF disconnection and restored readiness, exact pause, and no page errors or horizontal overflow.
- Separate native geometry checks pass on both widths:22 pairs of pin/spring bounding-envelope captures, actual raycast contact faces for all three servo poles, and three open jacket entries with housing contact material beside each bore. These are geometric checks, not a contact-force/deformation or electrical-current simulation.
- The unloaded servo cradle now touches the case bottom and the worktop. Its surface fit and the existing eight secondary owners are verified again at desktop/phone widths. Full application TypeScript passes after these additions. The existing user dist is untouched; production release verification remains part of the pending public integration.

Evidence: [desktop circuit](evidence/horizon-circuit-desktop.png), [phone circuit](evidence/horizon-circuit-phone.png), [complete electrical workflow](evidence/horizon-circuit-native.txt), [rendered contacts](evidence/horizon-circuit-contacts.txt), [all22 focused tests](evidence/horizon-circuit-tests.txt), [updated cradle/secondary checks](evidence/horizon-circuit-secondary.txt).

## Model limits

The servo, card structure, nylon supports and retaining hardware are authored teaching geometry, not manufacturer CAD or fabrication drawings. The P123 envelope retains the earlier project's 65.5 × 65.5 × 3.1mm dimensions; its two pads are unused and separately insulated. The fixed 36° panel tilt and horizontal hood are an educational fixture. The 400°/s virtual servo response is a visible classroom approximation, not a measured servo specification or torque claim. No gravity, bending or stall-current simulation is implied.

The earlier mechanism-only fixture still uses a virtual electrical harness. The new electrical fixture models the actual prepared circuit and its removable connections, while substituting a **virtual USB logic source** until physical USB integration is complete. An open A0 input is explicitly invalid; the preview substitutes0 counts without claiming to predict real floating-input voltage. Light counts use a relative divider model and actual aperture geometry, not calibrated lux or measured panel output. No hardware is powered, sketch uploaded or service contacted by the browser. Source-based software behavior and local rendered interaction checks do not establish a finished physical product or photorealistic equivalence to the reference video.
