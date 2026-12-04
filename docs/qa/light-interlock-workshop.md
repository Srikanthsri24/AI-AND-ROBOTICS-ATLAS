# Visible-light interlock workshop — development foundation

`directory-57` is not registered as a completed workshop. The verified catalog remains **103/150**, with **47** Phase 1 workshops and **61** Phase 2 guides outstanding. This checkpoint does not replace the existing public demo or publish an unfinished sixth stage.

## Controller reference

`light-interlock-controller.ts` follows the unchanged downloadable `public/project-files/visible_light_interlock.ino`: D2 and D3 use pull-ups, D9 starts low, serial uses 115200 baud, and a fresh eligible Start press must remain stable for 35 ms. Opening the contact cancels eligibility and switches the output off immediately. Reclosing it never restarts a cycle. Completion occurs at eight seconds using unsigned 32-bit elapsed time. Holding Start at boot requires a release and a fresh press.

The host harness compiles the actual sketch, replacing only Arduino's `unsigned long` spelling with its exact-width host equivalent, `uint32_t`. Recording digital-I/O and Serial stubs verify output state, all retained controller variables and exact serial lines after 8,012 supplied loop calls across two initial states. Cases include bounce and intermediate delays, held presses, lid interruptions, timeout boundaries and millis wraparound. Four controller tests pass. This is host verification of control flow, not compilation with the real Arduino core, certified interlock hardware or measured electrical timing.

## Detailed enclosure

The distinct authored fixture is 200 × 150 × 80 mm, with three-millimetre corrugated card: two kraft skins, open sinusoidal fluted core, deterministic fine paper grain and exposed edges. Two flexible paper-tape hinges have fixed rear-wall patches, moving lid patches and a bending joining span. The platform rests on four pads, and a dry blue demonstration block rests on it. The top edge of the walls meets the underside of the closed lid.

A fixed front-rim housing contains a transparent reed capsule, separately selectable metal reeds and real open end bores for the future leads. The lid carries a separate magnet housing and adhesive pad. The contact signal is calculated from the transformed magnet centre and fixed contact centre. Rendered reeds close or separate with that signal. Disconnecting the input is modelled as an open contact. A cutaway removes the front card face and contact cover for inspection without changing lid/input state.

All 13 important owner groups have their own function and connection explanations and actual material highlighting. The projected caption follows moving geometry. The private fixture is `/scripts/fixtures/light-interlock-enclosure.html`. It contains no completed circuit, LED operation, upload or assembly sequence yet.

Dimensions, paper flex and contact threshold are authored teaching geometry, not manufacturer CAD, measured magnetic hysteresis or structural analysis. Visible light demonstrates control logic; it does not demonstrate disinfection.

## Verification

Two layout tests check hinge mapping, monotonic separation, input disconnect, floor/platform/lid fits and unique explained part IDs. Focused strict TypeScript covers the fixture and its implementation. Native Chrome checks at 1300 and 390 px directly click actual unobscured triangles for all 13 parts, verify material changes and explanations, inspect the actual moving magnet transform, contact state and reed pose across eight lid angles, check attached labels, and reject viewport overflow. Whole-view checks inspect actual visible geometry vertices throughout opening, not merely DOM dimensions.

An initial transform probe read the selection wrapper instead of the magnet-body origin; the probe now reads the actual body. Visual review caught mobile clipping, and aspect-aware whole-enclosure framing corrected it. The seated-interface probe initially sampled when the contact first closed, before the animated lid reached its stop; it now waits for the actual zero-angle stop. These initial failed checks are not passing release evidence.

## Still required before release

- Photo-consistent source-based Uno, breadboard, tactile switch, resistor and visible LED, each with actual electrical contacts and detailed labels.
- Routed contact/LED leads and individual jumpers meeting actual sockets and breadboard holes, including enclosure feed-throughs and retained adhesive joints.
- Project-specific mechanical and wiring placement animations, reverse/cancel behavior and fitting checks.
- Physical USB/programming flow, sketch preparation and connected controller driving the actual LED.
- Student trials for blocked Start, normal eight-second completion, lid interruption, unplugged input and fresh-press recovery; clear readings and explanations.
- Safe navigation/resume, fifth/sixth-stage hardware coherence, compiled desktop/phone verification and final visual review.
