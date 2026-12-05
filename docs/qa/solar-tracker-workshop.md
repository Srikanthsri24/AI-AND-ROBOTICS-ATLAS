# Dual-axis solar tracker workshop — in development

`directory-60` is the next frozen Phase 1 guide. It is not registered as a completed sixth workshop. Verified publication totals remain 105/150, with 45 Phase 1 workshops and 61 Phase 2 guides pending.

## Controller foundation

`src/data/solar-tracker-controller.ts` models the unchanged downloadable `dual_axis_solar_tracker.ino`. It consumes four explicit 10-bit ADC readings; simulated lamp-to-ADC optics will remain a separate teaching model. The controller retains 50 ms tracking and 1000 ms serial intervals, inclusive 36-count deadband, level-140 dark admission, two-degree steps, pan 45–135° and tilt 55–125°. Weather does not steer either axis. A missing sensor at setup continues to print unavailable weather while steering remains active; a later successful reading cannot silently change that boot decision.

The host checker compiles the actual sketch, stubbing Arduino IO and the weather library. Host `unsigned long` is explicitly given AVR uint32 width. Serial float formatting follows AVR single-precision rounding/digit extraction rather than host iostream or JavaScript `toFixed`; the initial host decimal-tie mismatch was caught and corrected. This is a host behavioral comparison, not an AVR binary or PWM/I²C timing emulator.

Six controller tests pass, including **24,014 sketch-loop snapshots** across sensor directions, irregular clocks, both boot-presence outcomes, ADC settling call order, serial text, unsigned rollover, dark hold and travel limits. The sketch intentionally performs one step on a late loop, rather than a burst of invented catch-up commands. Focused strict TypeScript passes.

## Photo-matched weather-board foundation

The existing SHT31-D component photo shows the seven-header, two-socket STEMMA QT revision. The official Eagle board is retained with its upstream README, full license and SHA-256 under `asset-sources/solar-tracker-sht31`. The offline extractor reproduces 18 source placements, 134 copper segments, the header identities, four actual mounting bores and the eight-edge thermal-isolation slot. Three source-layout tests pass.

The source outline is 25.4 × 17.78 mm, despite a conflicting smaller width in the current product listing. The source board and real header pitch govern this model. Heights, filter pores and socket/header interiors are authored teaching envelopes. See `asset-sources/solar-tracker-sht31/SOURCE-NOTES.md` for the adaptation scope and attribution.

The private unpowered inspection fixture is `/scripts/fixtures/tracker-sht31.html`. It provides 20 individually explained actual owners, optional prepared headers, underside inspection and material highlighting. This fixture does not yet supply the tracker mechanics, animated assembly, powered wiring or finished demo. Native Chrome checks now pass at **1300/390 px**: all 20 metadata owners have nonempty actual geometry; all four PCB bores and the thermal slot admit a ray while the sensor island remains solid; every actual owner surface can be clicked from a different selection and highlights its material with a matching explanation, including the underside address jumper. Optional prepared headers and no horizontal overflow are verified; no page errors occur. The test corrects its fixture font base URL, uses pixel-stable interior hit points instead of subpixel ring edges, and returns to the top after underside inspection before testing the filter. These were fixture/automation corrections, not a weakening of the geometry assertions. A visual review confirms the black board, open slot, white filter, gold header and outward-facing hollow side sockets.

Evidence: `/tmp/solar-tracker-foundation-tests.log` (9 tests), `/tmp/solar-tracker-foundation-types.log` (focused strict TypeScript), `/tmp/tracker-sht31-native.log` (both widths), `/tmp/tracker-sht31-1300.png`, `/tmp/tracker-sht31-390.png`. The source artifact and native inspection script are retained in the repository.

## Mechanical fit-study checkpoint

The private `/scripts/fixtures/tracker-mechanics.html` now provides the four molded-kit pieces, two hollow translucent blue SG90-size cases, separate gear covers and identification labels, fixed white horns/splines, short shaft retainers, actual bored mounting ears, a common-axis opposite pivot, bracket windows and a lightweight backing. The P123 has procedural ETFE material detail and two separately insulated rear pads with clearance windows in the backing. The old guide's incorrect reference to a panel output connector is corrected to match its existing photo and the manufacturer's two-pad specification.

The base is 37 × 33 × 3 mm with the published 30 × 26 mm fixing centres; the zero-tilt platform top is 67 mm, the platform is 38 × 36 mm, and the panel is 65.5 mm square. Manufacturer envelope dimensions are retained; wall profiles, package heights, service fits and hardware lengths are authored teaching geometry, not fabrication CAD. See `solar-tracker-mechanical-sources.md` for references and scope.

The kinematic hierarchy follows the assembly guide: the base and pan output/horn stay fixed while the inverted pan case/cradle turn; the tilt horn/output remain in that cradle while the second case and platform tilt. The opposite pivot remains on the same axis. There are **30 explained actual owners**, in addition to the 20 weather-board owners from the earlier checkpoint. Manual sliders are explicitly unpowered inspection controls, not a completed tracking demonstration.

Geometry review corrected a pan-ear/fork clash with an actual clearance opening and bored ear seats. The fixed tilt horn sits in an open inner recess with a retained outer web; mounting screws meet real ear/carrier bores rather than passing through a solid motor body. Case screw heads sit outside the housing. Label anchors and leaders update from the actual selected geometry every frame, including while both axes move.

Five mechanical unit tests pass, covering dimensions, limits, coaxial pivots and rigid panel motion throughout the angle range. Focused strict TypeScript passes. Native inspection checks the four open base bores, tilt mounting bores/window, solid mounting land, backing-pad windows, horn recess/web and pan-ear opening. It also checks fixed reference frames, actual model points against the kinematic reference at both limits and home, panel clearance above the bench and live-label anchors. All 30 actual surface clicks/highlights/explanations pass at **1300 and 390 px**, independently of dropdown selection, using framing and different inspection directions where necessary. Native checks also pass with the final pan-ear clearance opening and continuously updated label anchors. A phone visual review caught cropping after restoring the panel; camera fitting now waits for the scene geometry and accounts for viewport aspect. A separate restored-panel test projects every mechanical mesh bounding-box corner into the camera at home and both combined travel limits. All six desktop/phone cases stay inside the viewport, including depth clipping bounds, with no horizontal page overflow or page errors in the full inspection.

Evidence: `/tmp/tracker-mechanics-unit.log`, `/tmp/tracker-mechanics-types.log`, `/tmp/tracker-mechanics-native.log`, `/tmp/tracker-framing-native.log`, `/tmp/tracker-mechanics-{width}.png`; retained verifier `scripts/inspect-tracker-mechanics.cjs`. The inventory audit remains unchanged at 105/150 with Phase 2 unpublished.

## Four-sensor head and prepared-link checkpoint

The private `/scripts/fixtures/tracker-head.html` adds **23 explained actual owners**: an under-backing outrigger and insulating carrier, two interlocking 20 mm shade strips, four 5 mm CdS cells, five downward contacts and ten prepared links. Eight cell leads and five header pins pass through thirteen actual carrier holes. The supply bus has exposed metal, branch/signal jackets stop before exposed core ends and solder fillets, and the four sensing nodes stay separate. Four fixed 10 kΩ ground returns and the moving tether remain required; the fixture calls its values illustrative predictions rather than a powered-circuit output.

The working kit uses 35° horn indexing and the actual printed TOP/TL/TR/BL/BR layout so the unchanged sketch's steering signs move toward a forward lamp. Its physical tilt workspace is 0–70°. Extending beyond the original unindexed fit study exposed a carrier/pan-case clash. The authored pivot, ear and carrier envelopes now clear that range while retaining the 67 mm zero-tilt platform height. Actual moving triangle surfaces are sampled against the pan cap at seventeen poses in each configuration. The prepared link curves pass 0.3 mm centre-sampling against each other, allowing only deliberate solder junctions, plus carrier/header housing envelope checks. These are sampled teaching-geometry checks, not fabrication-certified collision analysis. See `solar-tracker-head-design.md` for the exact scope, wiring and coordinate conventions.

The head's two rendered shade strips agree with six finite-volume shadow boxes. Thirteen active-area samples per cell feed an explicitly illustrative CdS/divider model. Nine gradually moved forward-lamp cases converge to the sketch's count deadband with improved normal alignment. A far off-axis cold start can shade three cells enough to trigger DARK=140; the test and UI preserve this real sketch behaviour and explain centring the lamp before moving it gradually. Weather does not steer either axis. Angular accuracy and absolute lux calibration are not inferred from balanced counts.

Final checks:

- All **22 `solar-tracker-*.test.mjs` tests** pass, including the earlier actual-sketch host comparison and reproducible SHT31 source layout. Focused strict TypeScript passes for the controller, source board and both new fixtures.
- At **1300/390 px**, all 23 head surfaces are physically clicked from a different selection, highlight their actual material and show their explanations. The thirteen open holes, mounted indexed orientation, moving labels and 648 card-ray parity cases per width pass. There are no page errors or horizontal overflow.
- After the carrier revision, all 30 original mechanical surfaces pass their desktop/phone checks again. Their source dimensions, mounting bores/window, horn recess, fixed reference frames and rigid panel are rechecked. Restored full-mechanism framing passes at home and both combined limits on desktop/phone.
- A visual follow-up found that the front view naturally hides cells behind the tall shade strips. The default head view now looks along the actual face normal; captions sit outside the carrier and leaders use real sensor-face or route-centre anchors. All four cell centres are independently ray-verified and clicked at both widths. The rendered first leader point matches each actual sensor anchor within 0.0001 mm in the follow-up check. Core geometry/23-part checks preceded this final caption/camera-only refinement; the focused face-view check verifies the refinement.

Evidence: `/tmp/tracker-all-foundation-tests.log`, `/tmp/tracker-final-types.log`, `/tmp/tracker-head-caption-types.log`, `/tmp/tracker-head-routing.log`, `/tmp/tracker-head-native.log`, `/tmp/tracker-mechanics-native.log`, `/tmp/tracker-framing-native.log`, `/tmp/tracker-head-face.log`. Reviewed images include `/tmp/tracker-head-1300.png` and `/tmp/tracker-head-face-390.png`. Retained scripts are `inspect-tracker-head.cjs`, `inspect-tracker-head-routing.cjs` and `inspect-tracker-head-face.cjs` alongside the original mechanism/framing verifiers.

The public workshop count remains **105/150**. Directory-60 stays unregistered until the complete guided build, actual wired runtime and finished demo pass release checks.

## Fixed divider breadboard checkpoint

The private `/scripts/fixtures/tracker-divider.html` now adds **31 explained actual owners** on a drilled 400-contact board: independent strip/rail groups, four banded 10 kΩ resistors, four insulated return spans and eight separately selectable tinned tips/sleeves. D4/G4, D11/G11, D18/G18 and D25/G25 bridge the centre trench. The four J-row returns enter separate openings on the front return bus. The prepared 5 V strip remains isolated and unpowered.

Twelve animated actions fit the four double-lead resistors and eight return tips. Actual spring overlap controls nominal path continuity before the final pose is reached. The progress counter waits for full seating. Pause retains the current pose/clock, undo reverses the real part movement, and future components are hidden with raycast rejection. The visible cards update on contact changes and correctly report each nominal 10 kΩ branch to the return bus; they do not invent voltage or ADC data without the later power/ground/head connections.

Each return has a 35 mm insulated span and two 5.2 mm bare tails. An analytic arc-length constraint changes the service bow as either tip moves. The renderer updates the existing tube positions/normals while retaining the geometry, position array and index buffer. The body leads, tips, actual sleeve bores and spring strips have separate relevant inspection geometry. Metal-strip captions anchor to an actual rendered instance, and wire captions anchor to their real curve.

Verification:

- All **33 focused tests** pass: 29 tracker tests plus four existing classroom circuit checks. This includes seven new divider tests for independent strips/finite resistance, 12-action fitting, individual tip failures, early contact, pause/reversal, 100 cable poses and component availability. Focused strict TypeScript passes.
- Native Chrome passes at **1300/390 px** for all 12 actual placements, hidden future-part selection rejection, pause without time rollback, real tip/spring overlap before step completion, the BR card's early visible 10 kΩ update, final tip coordinates, fixed wire length/buffer ownership and actual undo/refit. The explicitly unpowered cutaway and responsive layout pass without page errors.
- All **31 physical owners** are independently clicked from another selection at both widths, highlight the actual material and display their explanation. The shell is tested in normal mode; hidden contacts use the explicitly selected cutaway.
- A separate geometry check ray-tests **all 400 actual top-shell openings**. Tube-ring centres recover each real rendered wire's endpoints and length at staged, partially fitted and final poses; the rendered chord sum stays within 0.01 mm of its authored 35 mm span and the insulation stays above the plastic. The caption's first leader point matches a real metal-strip instance.
- Screenshots of the normal fitted bench and phone cutaway were reviewed. The shared breadboard change is an optional CPU-glyph setting used by this wrapper; its existing defaults, hole geometry and contact mapping are retained.

Evidence: `/tmp/tracker-divider-unit.log`, `/tmp/tracker-divider-regression.log` (33 tests), `/tmp/tracker-divider-types.log`, `/tmp/tracker-divider-native.log`, `/tmp/tracker-divider-parts.log`, `/tmp/tracker-divider-geometry.log`; images `/tmp/tracker-divider-fitted-1300.png` and `/tmp/tracker-divider-cutaway-390.png`. See `solar-tracker-divider-design.md` for exact holes, graph semantics, dimensions and teaching-envelope limits. The three retained native scripts are `inspect-tracker-divider.cjs`, `inspect-tracker-divider-parts.cjs` and `inspect-tracker-divider-geometry.cjs`.

The fixed return subassembly is ready for integration. The moving head tether, Uno/ADC/power connections, complete workshop assembly/programming/trials, persistence and narrated demo remain unfinished. Directory-60 stays unregistered; the total remains 105/150 workshops with 61 Phase 2 guides unpublished.

## Remaining release work

Integrate the detailed pan/tilt, panel, four-cell head and 12-action fixed divider bench into public assembly; add the source-layout Uno and rated servo distribution; build the actual head tether, ADC/reference feeds and weather wiring with pivot service loops; sequential assembly/undo/pause and physical lead seating; USB and guarded simulated programming; scene-derived power/continuity admission; sketch-derived tracking, dark hold and weather trials; safe saved checkpoints; matching five-stage guide and narrated working finished demo; compiled desktop/phone six-stage checks. Register only after those requirements pass. The existing simplified fifth-stage demo is not evidence that the new workshop is complete.

## Moving tether data checkpoint

The private tether data now defines five independently disconnectable 350 mm service leads, indexed head transforms retaining square-pin roll, bounded insertion/pause, and passive continuity. A workspace grid checks fixed analytic length and both connector endpoints through 25 pan/tilt combinations with three withdrawal poses per lead. Contact tests verify head and breadboard thresholds independently and preserve the four nominal 10 kΩ returns. ADC connection holes moved to C4/C11/C18/C25 to clear resistor leads while retaining their matching input strips. Eleven focused divider/tether tests pass.

This checkpoint is mathematical and electrical groundwork only. The tether renderer, actual hardware/lead clearance, connector animation, native click/highlight tests and complete public workshop integration remain pending. It does not increase the published workshop count.

## Moving tether renderer checkpoint

`TrackerTether.tsx` now renders five separately selectable jackets and ten real hollow/square-pin connector ends. Head receptacles follow full indexed pan/tilt orientation; board plugs follow independent insertion. Frame updates preserve geometry, index and position-buffer ownership. The private `tracker-tether.html` bench combines the detailed mechanism/head and restored divider, with individual plug controls, both axis controls and an actual-location selected-part caption.

`inspect-tracker-tether.cjs` passes at 1300/390 px: all ten physical plug placements, both combined travel extremes and home, retained rendered buffers and nominal 350 mm lengths, no page errors or horizontal overflow. This script tests control-driven motion, not actual part ray-clicks, conductor/hardware clearance or pause. Screenshots `/tmp/tracker-tether-1300.png` and `/tmp/tracker-tether-390.png` show the routed service loops; their angular appearance needs refinement before release. Direct part click/highlight, exact connector overlaps, dense interlead/hardware clearance and assembly integration remain pending. The workshop is not registered and the published count remains 105.

The previous full TypeScript plus Vite production build has finished successfully. The upload folder contains that earlier public snapshot; this private harness checkpoint is not a released workshop.

## Harness selection and clearance verification

The moving leads now use broader rounded service bends (up to 28 mm at the rear turns), still solved to 350 mm. Five tether tests pass, including a 25-pose, 401-point-per-lead fitted jacket separation sample. The closest sampled centreline separation was 2.54 mm (1.64 mm jacket gap). This is sampled evidence, not an exhaustive continuous collision proof or gravity simulation.

Native `inspect-tracker-tether-parts.cjs` independently ray-clicks all 15 actual jacket/plug owners at 1300 and 390 px, starting from another selection, and verifies actual material highlighting plus explanation text. `inspect-tracker-tether-clearance.cjs` passes 14 poses (seven pan/tilt combinations, seated and fully withdrawn ends): 1001 centreline samples per lead checked against actual mechanism/head/divider triangles, including per-instance breadboard contacts, at 0.45 mm jacket radius with 0.01 mm tolerance. It does not cover every intermediate fitting or servo angle.

The updated motion script additionally pauses an actual partly withdrawn TL head plug, confirms its pose remains frozen, resumes and refits it, then checks fixed lengths and buffer ownership at both combined limits and home, on desktop and phone. All browser jobs finished and closed. The desktop screenshot was reviewed: the former tight rear corners are now broader curved bends. The private inspector now includes a focus control and anchors plug labels on the body rather than the wire exit. Focused strict TypeScript passes.

Evidence: `/tmp/tracker-tether-unit.log`, `/tmp/tracker-tether-fixture-types.log`, `/tmp/tracker-tether-parts.log`, `/tmp/tracker-tether-clearance.log`, `/tmp/tracker-tether-native.log`; screenshots `/tmp/tracker-tether-1300.png` and `/tmp/tracker-tether-390.png`. Remaining release work is still the complete Uno/weather/servo power and signal integration, guided assembly, programming, trials, persistence and six-stage verification. Directory-60 remains private; count remains 105/150.

## Source-layout Uno checkpoint

The tracker now has a dedicated source-layout Uno wrapper with 32 individually explained sockets, correct ICSP orientations, bored supports and aligned screws. All 43 physical owners pass actual ray-click/highlight/explanation checks at desktop/phone widths. All socket cavities and four PCB/support bores pass native geometry checks; the controller screenshot was reviewed. Three new data tests and focused strict TypeScript pass. Six controller leads have preliminary fixed-length data and a renderer, but their integrated native fitting/contact/clearance verification is still pending. See `solar-tracker-controller-layout.md` for evidence and exact remaining scope. Directory-60 stays private; count remains 105.

## Integrated controller lead verification

The private controller fitting bench now combines detailed mechanism/head/tether/divider/Uno geometry and six removable leads. Native checks pass at 1300/390 px for all twelve actual plug placements; correct socket/hole positions; rendered Uno/breadboard spring overlap; pause, withdrawal and refit; early visible electrical contact before animation completion; fixed wire lengths and retained buffers; and all eighteen direct physical part clicks/highlights/explanations. Fourteen sampled pan/tilt/seating combinations pass hardware and interwire clearance in world-space millimetres, including the scaled Uno, instanced breadboard contacts and head tether. The fitted desktop screenshot was reviewed. See `solar-tracker-controller-layout.md` for limitations, corrected test scaling and retained scripts/logs.

No USB source or servo/weather wiring has been added, and no workshop route is registered. Next: fixed SHT31 placement and four real bus/supply leads, then independent servo distribution and signals, USB/programming, complete guided assembly/trials/persistence and release verification. The published total remains 105/150.

## Fixed SHT31 wiring checkpoint

The weather board now has fixed source-layout mounting, four independent male-to-female leads, project-specific header explanations and explicit Breadboard/Uno labels. Three data tests and strict TypeScript pass. Native desktop/phone checks pass eight plug insertions, actual pin overlap and mounting bores, pause/unplug/refit, fixed lengths/buffer ownership, and all 34 real part clicks/highlights/explanations. Covered plated mounting rings use an explicit pad inspection with hidden-fastener ray rejection. A fourteen-pose sampled clearance check covers other tracker wires and actual hardware in world-space millimetres. The private circuit remains unpowered, and sensor probe readiness is separate from the sketch’s boot-latched weather availability.

Review also found and corrected floating panel grid lines and far-view depth/texture shimmer. Nine strips now sit on the face; filtered/mipmapped texture sampling and depth offsets render the panel cleanly in reviewed desktop overview/close-up images. See `solar-tracker-weather-layout.md` for source placements, wire mapping, evidence and limits.

Next: actual servo factory leads, separate regulated distribution and reference/signal connections, then USB/programming, full assembly/trials/persistence and release checks. No public workshop route is added; total remains 105/150.

## Moving servo-lead checkpoint

Both case outlets now have three real strain-relief channels and routed three-core leads ending in continuous three-cavity plugs with actual sleeve/spring/crimp contacts. The curves follow the true inverted-pan and indexed-tilt transforms, preserve a nominal 300 mm bundle centerline and fan into the contact pitch. Independent-core intersections and cradle-edge collisions in the first drafts were corrected; the final route passes 38 sampled travel/plug configurations against actual hardware and other wires. All 16 physical owners pass desktop/phone click/highlight/explanation checks, and all 16 labels stay on rendered surfaces at three poses. Two data tests, source-outlet/bore checks and focused strict TypeScript pass.

The free plugs remain explicitly unconnected: this is not yet a powered servo demonstration. `solar-tracker-servo-cables.md` records the source transforms, checks, limits and proposed mating geometry for the next separate 5 V distributor. Next are the actual source/headers, D9/D10/common reference, USB/programming, full assembly/trials/persistence and release checks. Count remains 105/150; the full 211-guide goal is unchanged.

## Separate servo hub and controller coupling checkpoint

The private tracker now includes a separate 5 V source/distributor with actual mating output rows, three command/reference inputs, output display and clickable rocker. Eight independent removable connections, power/command isolation and fitting lockouts pass desktop/phone native checks. All 42 hub/cable/grommet owners pass direct surface click/highlight/explanation checks; all 42 label anchors stay on actual surfaces at three travel poses. Revised low command-lead routing and raised factory guides pass 38 sampled integrated clearance configurations. All 50 tracker data/behaviour tests and focused strict TypeScript pass.

The controller coupling foundation now samples the actual optically shaded head at the physical servo pose, separates requested/actual motion, and preserves weather boot-latching, failed reads, dark hold and USB/upload gates. It remains a tested data foundation, not a released working-demo scene. See `solar-tracker-servo-hub.md` for dimensions, evidence and limitations.

Next: actual USB/programming scene, rendered controller-driven trials, complete sequential assembly/undo/persistence, aligned guide stages and full public release verification. Directory-60 remains private. Inventory audit passes unchanged: 105/150 Phase 1 workshops, 45 Phase 1 pending, then 61 Phase 2 guides/workshops; 211 total scope remains active.

## USB fitting checkpoint

The prepared tracker now has a computer and independently animated USB-A/B plugs, a tracker-specific 650 mm route and actual contact mating. Sixteen sampled travel/fitting clearance configurations pass; both widths pass ordered seating, pause/resume, true physical-power transitions, Uno LED on/off, motor/USB/programming separation, retained cable buffers, all twelve new actual part clicks/highlights/explanations and seated/withdrawn label anchors. Two data tests and focused strict TypeScript pass. See `solar-tracker-usb.md` for evidence and limits.

The private USB study intentionally keeps programming false. Next is the Arduino C++ instruction/programming UI and rendered geometric light-tracking/weather trials, followed by full sequential assembly/persistence, aligned guide stages and release checks. No public route is registered; inventory remains 105/150 Phase 1 plus 61 pending Phase 2 guides/workshops.

## Programming and rendered working trial

The tracker now has Arduino C++ preparation/source/download instructions and a clearly labelled browser practice installation. The integrated prepared model follows a gradually moved lamp using actual card-shadow/divider readings at the physical servo pose. Requested/actual angles, separate motor power, USB reboot, reset, dark hold and independent serial weather reports are visible. All 247 owners are present and named; the rocker, panel, four cell faces and both motor cases pass direct integrated clicks/highlights/explanations. Both widths pass the complete functional flow; phone passes again with the preview kept visible beside the controls. Mechanical geometry is retained during motion, the learning lamp is framed with the kit, and panel glare/shadow artifacts are reduced. See `solar-tracker-live.md` for exact evidence and limits.

This is a private prepared functional trial, not completed assembly. Next: full staged mechanical/wiring assembly with actual contact admission, undo/persistence, aligned five-stage guide content, narrated trials and public sixth-route verification. Directory-60 remains unregistered; 105/150 Phase 1 plus 61 pending Phase 2 is unchanged.

## Eighty-step guided assembly checkpoint

The private tracker now has 80 explicit mechanical/component/wire-end fitting actions, actual part placement and insertion animation, pause, reverse fitting, browser checkpoints, atomic completion saves and reversible restart. The completed configuration passes directly to the live programming/tracking trial. Both widths pass all 80 actions, final undo/redo/immediate reload and power-off handoff; both also pass the restarted/restored assembly through programming and two-axis tracking.

Added prepared worktop service/fixing openings and four fixture screws remove underside interference and stabilize the small base. A sampled clearance test caught a tilt lead brushing the opened fork; temporary separation is now 12 mm per side with unchanged final datums. The source slides beneath free plugs. Actual bores, shaft/head seats and staged clearance samples pass. Fourteen staged owners per width pass direct clicks, highlights, explanations and actual-surface labels; hidden future parts reject clicks. A phone-only half-pixel MouseEvent offset mismatch was corrected with client-rectangle ray coordinates. Degenerate/instanced/live-tube label anchoring is covered by a shared helper and regression cases.

See `solar-tracker-assembly.md` for evidence and limitations. Before publication, align the five existing guide stages/part mappings, finalize continuity/narration and integrate/verify the public sixth route. Directory-60 is still private; 105/150 Phase 1 plus 61 pending Phase 2 remains unchanged.


## Public sixth-stage release — 6 December 2026

The detailed tracker is now integrated at `#/project-builder/directory-60/workshop`, with the guide's ten assembly groups and programming downloads aligned to the prepared kit. Desktop and phone checks pass the actual completed assembly handoff, model installation and two-axis tracking, 28 surface selections, hidden-part rejection, all six stage transitions and saved return. A discovered shell-style collision and route-leaving caption cleanup error are fixed; the caption regression passes at both widths. See `solar-tracker-assembly.md` for exact logs, measured layout checks and model limits. Inventory advances to 106/150 workshops; 44 Phase 1 and 61 Phase 2 workshops remain.
