# Solar tracker moving servo leads

Private directory-60 checkpoint. The leads are **free and unconnected**; no servo source/distributor or USB source exists in this prototype. It is not a released workshop or powered servo demonstration.

`TrackerServoCables.tsx` adds two project-specific moving three-core leads, continuous three-cavity female housings and six inspectable sleeve/spring/crimp contacts. Brown is motor return, red separate servo power and orange the D9 pan / D10 tilt command. Each complete plug moves as one housing, not three separately inserted poles. The normal and raised free-plug positions are routing tests, not electrical connection states.

The source outlet follows the actual inverted case hierarchy:

- Pan: raw outlet → Rx(180°) → pan shaft [0,6,0] → pan yaw.
- Tilt: raw outlet → Rz(−90°) → [19,0,0] → indexed platform Rx → tilt pivot [0,55,15] → pan yaw.
- Raw X is 19.04 mm at the strain-relief mouth. Pan core spacing is 0.9 mm along raw Y; tilt spacing is 1.2 mm along raw Z. The existing 2.5 × 3 × 4 mm rubber envelopes now contain three real 0.35 mm-radius channels, aligned with the 0.32 mm-radius conductor jackets.

The pan lead passes through the right cradle window. The tilt lead passes through the left triangular opening; its guide shifts from Z 5.2 to 11 mm through the indexed 0–70° platform range to keep the whole bundle clear of both edges. The initial fixed route touched the upper/side web and was corrected against actual rendered triangles; the bracket was not cut away to conceal that failure.

The prepared **bundle centerline** retains 300 mm as either axis or free plug moves. Three offset curves use parallel-transported frames, gradual twist and a short fan-out to 2.54 mm contact pitch. This replaced intersecting independently solved core routes. Individual offset-core lengths can differ as the bundle shape changes; this is an authored visual service bundle, not an elastic-conductor or manufacturing-length simulation. Source grommet, wire and contact dimensions are educational envelopes, not SG90 manufacturer CAD or electrical ratings.

## Verification

- Two data tests pass across both axes, nine combined angle cases and three plug heights: nominal centerline length, every core's source and plug endpoint, real inverted/indexed transforms and invalid-pose rejection.
- `inspect-tracker-servo-cables.cjs` passes at 1300/390 px: rendered core starts match the actual grommet mesh transforms through five poses; six physical channels ray-test open; rendered ends meet the corresponding actual plug contacts; 300 mm centerlines survive travel and free-plug raising/lowering; no page errors or horizontal overflow.
- `inspect-tracker-servo-clearance.cjs` passes **38 configurations**: fifteen tilt positions in 5° increments at pan 90°, plus four combined pan/tilt limits, with both normal and raised plugs. Six core paths are compared with all other rendered tracker wire paths/radii using 401 samples each. Hardware and other contacts use 1001 samples per core against world-space triangles at radius 0.32 mm and 0.01 mm tolerance. The corresponding own contact is excluded as the intended copper termination; other poles and housing surfaces are checked. This is sampled evidence, not exhaustive continuous collision/stress certification.
- `inspect-tracker-servo-parts.cjs` passes all 16 actual jacket, housing, contact and grommet ray-click/highlight/explanation checks at both widths. Hollow contacts are accessible through their real openings.
- `inspect-tracker-servo-labels.cjs` checks all 16 selected label anchors against actual rendered triangles at three poses and both widths, within 0.01 mm. Jackets use a rendered tube vertex and other parts an actual triangle centroid; labels do not use a hollow housing's bounding-box centre.
- Focused strict TypeScript passes. An initial integrated overview was reviewed; final route corrections are covered by the current clearance checks.

Evidence: `/tmp/tracker-servo-unit.log`, `/tmp/tracker-servo-types.log`, `/tmp/tracker-servo-native.log`, `/tmp/tracker-servo-clearance.log`, `/tmp/tracker-servo-parts.log`, `/tmp/tracker-servo-labels.log`; initial overview images `/tmp/tracker-servo-cables-1300.png` and `/tmp/tracker-servo-cables-390.png`. All native browser jobs finished and closed.

## Next integration — planned, not implemented

Add a separate regulated **5 V** source/distributor with individually explained output switch, indicator, two three-pin male outputs and separate command/reference inputs. Match the real kit's current capability; the authored enclosure does not certify a rating. Keep its positive rail separate from Uno sensor 5 V and keep motor return current off the breadboard.

The prepared free-plug datums are pan [−10,28.55,80] and tilt [−30,28.55,80] mm, with pole X offsets −2.54 / 0 / +2.54 for GND / +5 V / command. A proposed source enclosure around [−20,0,85] mm, approximately 60 × 38 × 20 mm, can place output-header plastic tops at Y22.5 and male tips at Y26.25. The female sleeve bottom at Y22.55 would then give 3.7 mm overlap and a 0.05 mm plastic gap. These are **mating targets only; no headers or supply are present yet**.

Bring D9, D10 and an unused Uno GND socket (GND-P2 is available) to dedicated source-side command/reference contacts. Motor supply presence, common reference, each whole-plug contact and each command path must remain separate conditions; later USB/programming must also be required before simulated commands move the axes. Do not reuse a 6 V source label or connect its positive to Uno 5 V.

Then finish USB/programming, controller-derived light/weather trials, sequential assembly/undo and saved checkpoints, aligned guide stages, narrated working demo and full six-stage desktop/phone release verification. Directory-60 remains unregistered. The original scope remains 150 Phase 1 workshops, then 61 Phase 2 guides/workshops: 211 total. Current published workshop count remains 105/150.
