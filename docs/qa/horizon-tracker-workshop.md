# Single-axis solar tracker — release QA

Project: `directory-66`, Automatic Solar Tracker Using Sensors.

Current status: **released as workshop111/150** in the frozen Phase1 cohort. All six public stages, matched component references, continuous assembly, source-driven programming and working demo are integrated and verified. See the final **Public six-stage release** section for current evidence. Earlier development sections below are retained as historical implementation checkpoints.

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

- Thirty-one focused controller, optics, mechanical-gate, electrical-layout, USB and unloaded-preparation tests pass, including the slow-frame Scan-press regression.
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

The earlier mechanism-only fixture still uses a virtual electrical harness. The new electrical fixture models the actual prepared circuit and its removable connections, and now includes visible, ordered USB-A/B fitting with actual seated-contact power gating. The browser still simulates logic and motor response; it does not power real hardware. An open A0 input is explicitly invalid; the preview substitutes0 counts without claiming to predict real floating-input voltage. Light counts use a relative divider model and actual aperture geometry, not calibrated lux or measured panel output. No hardware is powered, sketch uploaded or service contacted by the browser. Source-based software behavior and local rendered interaction checks do not establish a finished physical product or photorealistic equivalence to the reference video.

## USB and unloaded preparation integration

The project-specific USB-A/B cable reuses the existing shared connector geometry unchanged. Its illustrated350mm jacket remains continuous through independent host and Uno plug travel. The computer platform clears the earlier servo and circuit leads; parked plug grips rest on separate fitted supports. Host-first insertion and Uno-first removal keep the controller off until both plugs are seated.

A new unloaded fixture uses the real servo, Uno, USB and separate5V source with only the D9/common-reference leads. The horn, divider and Scan switch are absent. The fixed-centre sketch moves the visible output index from17° to0°; the student records the settled index, turns both sources off and removes both USB plugs before lifting the intact three-pole test lead. Slow motion is explicitly0.2× playback. It does not imply a measured servo speed.

Native Chrome checks pass at1300px and390px for the actual eight USB contact pairs, fourteen USB/support owners, fixed rendered cable length, ordered logic gating and pause. Both widths also pass visible intermediate output motion, actual spline selection/highlight/caption, observed-neutral gating, source-off connector release and exact pause during the test-plug lift. Full application TypeScript passes.

Development entries:

- `http://127.0.0.1:5190/scripts/fixtures/horizon-neutral-study.html`
- `http://127.0.0.1:5190/scripts/fixtures/horizon-guided-study.html`

The joined entry retains the frame and circuit in memory while reviewing earlier chapters. A frame with introduced wiring is read-only during review; sources must be off and plugs fully clear before leaving the circuit. Reset invalidates old child callbacks so departing circuit cleanup cannot restore a cleared build. These previews remain outside the published registry.

Joined-flow checks pass at1300px and390px: actual preparation and physical-disconnection handoff, all20 frame fittings, all24 electrical fittings, thirteen observed scan positions, locked departure/reset while powered, retained frame/circuit/actual pose during review, and a clean reset after child cleanup. No page errors or horizontal overflow were observed. Versioned browser checkpoints now retain physical progress, flash/UI choices and deliberately lifted plugs. USB/power requests, controller RAM and timers are not saved. Any unfinished fitting restores paused. Native desktop/phone reload checks pass for the actual checked build, paused partial fitting, resume, saved completed count and clearing progress. A separate explicitly seeded circuit inspection verifies the retained40° head, lifted actual REF plug, sources off, both USB plugs free and a fresh controller session. It does not count as learner completion.

Camera checks sample three points during each of44 fitting actions at both widths:132 bounds checks per viewport keep the actual moving owner inside the view. Mechanical framing includes both the lifted and seated bounds in world coordinates, including the tilted panel frame. Restored complete wiring opens in the wider circuit view. The complete scan/review/reset workflow passes again after this refinement.

The checkpoint decoder rejects invalid schema, chapter/assembly combinations, out-of-range poses, unintroduced plug faults and impossible loaded-program states. It rebuilds an allowlisted object, discarding supplied source/controller fields. Thirty-one tracker tests and five existing USB regression tests pass. Full application TypeScript passes after persistence integration.

Evidence: [USB connections](evidence/horizon-usb-native.txt), [unloaded preparation](evidence/horizon-neutral-native.txt), [joined flow and fitting framing](evidence/horizon-guided-native.txt), [reload recovery](evidence/horizon-checkpoint-native.txt), [31 focused tests](evidence/horizon-guided-tests.txt), [5 shared USB regressions](evidence/horizon-usb-regressions.txt), [desktop joined view](evidence/horizon-guided-desktop.png), [phone joined view](evidence/horizon-guided-phone.png).

## Programming and recorded experiments

The private circuit/guided entries now explain Arduino C++ preparation, Uno/port selection, the two distinct sketches, D9/A0/D2 wiring,115200-baud Serial Monitor,300ms settling, eight-read averages, tie-breaking,180-count dim fallback and25-second automatic repetition. Download links remain local.

Seven ordered experiments cover right/left light movement, the covered aperture, loss of servo power, an actual lifted REF plug, repaired-path verification and a button-free automatic sweep. Each observation starts from a valid required setup and must obtain a fresh thirteen-position source-controller sweep. The evidence records actual sampled poses, counts, retained heading before/after, physical final pose, trigger origin and input configuration. Changes to the setup or controller session invalidate an unfinished observation. The automatic trial requires no manual press and an actual automatic trigger.

Completed observations freeze their actual samples for review; a later automatic scan cannot overwrite the already captured result. Versioned browser checkpoints retain validated ordered observations, while power and controller RAM restart off/empty. Partial builds with no observations remain restorable. New/undone circuit builds clear their old evidence.

An end-to-end reference-wire test exposed an expired virtual button timestamp surviving USB loss. A focused regression reproduces the old8250ms timestamp instead of0. The runtime now releases the simulated button when USB logic drops, preventing an unrequested manual scan on reboot. The unchanged Arduino controller still matches3,650 host-executed source snapshots.

All36 tracker tests pass, including all seven source-driven observations, stale/changed/session-invalid rejection, modified sample rejection, ordered save/restore and the USB button-release regression. Full application TypeScript passes. Native desktop and phone checks pass all seven experiments, the actual lifted REF contact, thirteen samples per observation and unpowered reload of the complete evidence. No page errors or horizontal overflow were observed. The initial completed hardware in this native fixture is explicitly seeded for inspection; it does not prove a learner built the assembly or change the released registry.

Evidence: [complete desktop/phone experiments](evidence/horizon-learning-native.txt), [36 focused tests](evidence/horizon-learning-tests.txt), [Arduino source parity](evidence/horizon-learning-parity.txt), [button-reset regression before fix](evidence/horizon-button-reboot-before.txt), [desktop observations](evidence/horizon-learning-desktop.png), [phone observations](evidence/horizon-learning-phone.png). The tracker remains private/unregistered pending matched public component references and complete six-stage release verification.

## Finished demonstration development

Entry: `http://127.0.0.1:5190/scripts/fixtures/horizon-working-demo.html`. This is an explicitly prepared example, independent of the learner’s saved assembly, code and observations. It remains outside the public guide until reference assets and integration are complete.

Seventeen captioned cues run the same controller, optical model, seated-contact USB and separate-source circuit as the workshop. Five actual sweeps finish at+40°,−40°,−40° under the cover,−40° with motor power off, then+20° after restoration. The movie pauses at its final result rather than pretending the physical sketch stops repeating. Replay/reset start a fresh prepared demonstration.

The lamp moves along its real tabletop arc. A solid removable cap lifts from its supported parking point, travels above the panel, approaches the hood from the front and reverses that route when removed. Its parked point stays fixed in world coordinates; its closed point follows the actual yaw. Sampled geometry checks clear the expanded panel envelope across thirteen headings and101 travel positions per heading. The source/commanded heading remains separate from observed motor pose.

After the story, Try it yourself provides a moving lamp target, fresh Scan, motor-source toggle and animated cover handling. The physical Scan cap and source switch operate these same inputs. The controller clock is explicitly paused while the cap is being handled; once the cap reaches its endpoint, normal timed searches resume. The interactive controls never change saved learner progress.

Search/return cues now frame the mechanism closely; overview cues show the full setup and dedicated views show the USB/computer, wiring and lifted-cap route. The actual lamp, panel, command and motor-source state remain on the canvas. Phone layouts keep the story caption near the view; Scan, cap and power actions bring the relevant hardware into view. The direction scale is now printed on the worktop surface instead of floating with the fitted base.

All40 focused tests and application TypeScript pass. An earlier complete desktop/phone browser pass covered the five real sweeps, exact in-flight pause, actual surface labels/highlights, hands-on inputs, replay/reset and untouched learner storage; its final Node cleanup required interruption after Chrome had exited. The final verifier waits for browser-disconnect events and passes on both1300px and390px with normal exit0 and a confirmed closed browser. It verifies all13 grounded worktop ticks, the moving assembly’s projected close-up footprint (about44% desktop /62% phone), exact pause, actual cap/sensor/servo/reference selections, all five story sweeps, hands-on power/lamp/Scan/cover tests, replay/reset and untouched learner storage.

Final demo evidence: [complete native workflow](evidence/horizon-demo-native.txt), [40 focused tests](evidence/horizon-demo-tests.txt), [desktop](evidence/horizon-demo-desktop.png), [phone](evidence/horizon-demo-phone.png). The new prototype is not yet used by the public Finished demo route. Before public release, finish the matched component reference views/assets and check the retained P123 revision/surface appearance against [Voltaic’s product reference](https://voltaicsystems.com/0-6-watt-6-volt-solar-panel-etfe/) and [official P123 technical drawing](https://voltaicsystems.com/content/Voltaic%20Systems%20P123%20R1G.pdf). Its existing65.5mm authored envelope is retained here; no new manufacturer dimensional claim or electrical-power simulation is introduced.


## Public six-stage release — workshop 111

The solar tracker is now registered as `directory-66`. All six public routes use the detailed mechanism and circuit. Ten unique 1920×1440 reference renders and the cover are generated from the same authored parts used by the selected-component 3D views. These are product teaching illustrations, not manufacturer photographs or certified CAD. Each actual selectable owner explains its purpose and connection. The switch reference includes both pin-pair groups, and formed resistor/LDR leads use round geometry without changing their electrical contact positions.

The public assembly page shows only the selected component in 3D beside its matched 2D reference. The sixth-stage workshop joins unloaded-servo preparation, twenty mechanical fittings and twenty-four electrical fittings. Mobile fitting controls sit over the viewer so the animation stays visible. Moving-part labels update after actual fitting geometry in the same render frame. Leaving a stage or reloading retains the exact paused fitting position. Sources restore off; guarded review cannot undo mechanics after wiring has started. Reset cannot recover an obsolete child checkpoint.

Program & test explicitly presents a prepared coding example, separate from the student's workshop. It explains Arduino C++, IDE steps, the centre sketch, the scanning sketch, D9, INPUT_PULLUP and115200 diagnostics. Both local sketch downloads are checked. Practice uses its own versioned storage key. The narrated Finished demo uses the actual controller and detailed workbench, including five sweeps with results40°,−40°,−40°,−40°,20°, motor-power loss, lifted reference and repaired path. Its seventeen captions and hands-on inputs leave saved learner assembly untouched.

Release verification:

- All42 focused tests and full application TypeScript pass. [Tests](evidence/horizon-release-tests.txt).
- All ten reference files have distinct contents and1920×1440 dimensions; actual owner picking/highlighting and complete visible-owner metadata pass. [Reference rendering](evidence/horizon-matched-reference-render.txt).
- Round-lead refinements retain all22 paired spring contacts, servo contact faces and open wire entries. [Contact regression](evidence/horizon-reference-contact-regression.txt).
- Native1300px/390px continuous flow passes unloaded reference, all44 fittings,132 sampled camera bounds per width, thirteen scan positions, guarded chapter review and reset. This run includes the final same-frame moving-label correction. [Full assembly](evidence/horizon-release-full-assembly-native.txt).
- Compiled public six-stage checks pass on both widths: ten matched component views, actual surface picking and labels, real sketch files, fresh recorded programming practice, full working demo, isolated storage and exact in-flight stage-return/reload/resume. [Compiled routes](evidence/horizon-release-compiled-six-stage.txt).
- Production build passes; existing large-chunk advisory remains. [Build](evidence/horizon-release-production-build.txt). A fresh compiled publication audit after the label correction verifies111 workshops in the unchanged150-project cohort, both filters, the unpublished Phase2 exclusion and the next guide's five-stage-only status. [Publication audit](evidence/horizon-release-publication-native.txt).
- All native verifiers reported browser closure and normal exit0. Existing repository `dist` was not changed; release verification used a temporary build outside the repository.

Visual evidence: [desktop demo](evidence/horizon-public-demo-desktop.png), [phone demo](evidence/horizon-public-demo-phone.png), [desktop selected component](evidence/horizon-public-assembly-desktop.png), [phone selected component](evidence/horizon-public-assembly-phone.png).

Teaching limits remain explicit: authored dimensions/reference revision, nominal visual motion and optical model, no upload to physical hardware and no simulated solar-panel power generation. Panel output pads remain unused and insulated. Earlier private-development statements above describe historical checkpoints and are superseded by this release section.
