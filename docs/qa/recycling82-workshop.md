# Recycling vending workshop — private implementation

Status: mechanical study only, not registered or counted as a completed workshop. The published five-stage guide is unchanged. The release remains 119 workshops of the frozen 150; 31 phase-one and 61 phase-two workshops remain.

## Verified 2026-12-11

The separate authored miniature includes a bored reading chamber, hinged hold floor, inclined swivelling trough, three fixed chutes, three raised collection trays and distinct bottle/can samples. Part ownership supports selecting and highlighting actual surfaces. Atlas purple controls and responsive camera framing are used in the private fixture at `/scripts/fixtures/recycling82.html`.

`tests/recycling82-surfaces.test.mjs` passes five checks covering transformed geometry, hidden/partly drawn/nonplanar floor rejection, actual support and release, an observed obstruction, and settled collection contact. These checks use Three meshes, not a tag-to-bin assignment.

`scripts/check-recycling82-mechanics.cjs` ran against local Vite in native Chrome. The same 40mm bottle rests on the actual closed gate at y=130. With actual gate pitch 35 degrees and trough yaw -35/0/+35 degrees, integration over the observed rendered surfaces settles it in bins 0/1/2 at y=35. Adding the actual optional obstruction stops it on the corresponding branch at approximately y=72.10, with no collection. All eight authored support floors were observed without faults. No browser exceptions occurred; the browser closed explicitly.

`scripts/check-recycling82-controls.cjs` verifies a real pointer click on the Return tray front wall and the wall material changing to the selected purple; live Blue bottle placement, hold, gate release and bottle-bin collection; reset; and no document overflow at 390px. Desktop and full-page phone screenshots were reviewed. Review found cropped bins/labels on the first phone capture despite the overflow assertion passing. Responsive camera fitting was added and the browser check rerun; the reviewed second capture contains the full base, bins and labels.

Native checks require Playwright available in the runtime (`NODE_PATH` may be needed); each opens exactly one Chrome and closes it before exit. They are private development checks, not production release certification.

## Remaining before publication

- Complete the full swept-clearance check and remaining frame fastenings. Two authored servo units, bored mounting plates, wall stand-offs/fasteners, under-deck supports and stepped drive couplings are now fitted and checked as described below; load capacity and torque remain outside the motion approximation.
- Fitted Rev B APDS9960 board, white lamp and four beam pairs now have geometry checks below. Remaining: actual supply/return/data harness, prepared sensor/servo pigtails and endpoints, independent servo source, current limiting and powered detection/calibration.
- Individually inspectable wiring with observed continuity and disconnected-contact behavior.
- Observed color calibration and intake/exit detection, matched Arduino program, upload and automatic cycle; correct exits alone award points; physical jams, invalid readings and wrong exits must fail safely.
- Retained stepwise assembly animation, complete learning explanations, matched component images and the five existing guide stages.
- Full working narrative, Stop/reset/replay and fault recovery; desktop/phone public-route verification and production build checks.

The motion approximation keeps an upright miniature bottom support point on measured rectangles with gravity and friction. It is not a rigid-body tipping, deformation, load or servo torque simulation. It has no sample tag or selected-bin input. A settled tray contact is only a mechanical result; no electronic reward is implemented yet.

## Servo fitting checkpoint — 2026-12-11

Added separate side-mounted gate and vertical under-deck swivel drives using the detailed authored micro-servo component. Their gear trains, output shafts, control boards, feedback parts, prepared lead exits, brackets, couplings and mounting fasteners have distinct project-prefixed selection IDs and explanations. This is reference geometry, not manufacturer CAD. No electrical enable or powered operation is claimed yet.

Frame review found the earlier collar/rail join and chamber-top join were not actually in contact. The collar underside is now y=200 and meets both rails and the extended chamber walls. Tower posts were moved outside the side-drive envelope; upper rails span them. The left reading wall and servo bracket have two additional real mounting bores. Two bored 19mm stand-offs bridge their faces, with long shafts, washers and inner nuts. Four supports carry the swivel servo bracket from the base.

`scripts/check-recycling82-servo-fit.cjs` passed in native Chrome: six actual plate bore/window ray checks; collar/rail and wall joins; bracket/spacer/wall face joins and two actual wall-bore rays; all four under-deck supports meeting base and plate; both output axes coaxial with their loads; hold coupling meeting the hinge end and swivel coupling reaching the disc underside. Manual load poses also turn the corresponding couplings. These finite checks are not a complete swept-volume or fastening-strength analysis.

`recycling82ObserveDriveCouplings` reads actual shaft and bore vertices, transformed axes and seating faces. Native mutations verified rejection of a hidden or undrawn coupling, a 0.4mm transverse displacement, an enlarged input bore, a hidden load shaft and an inconsistent output/load angle; restoring the geometry restores the observed connection. This reports coupling continuity only, not an electrically enabled or mechanically certified drive.

All three rendered gravity routes and their physical obstructions were rechecked after the frame/drive changes. The live-control/click-highlight/reset/phone test and five surface unit tests passed. The phone and servo-fitting screenshots were reviewed. Targeted strict TypeScript validation of the private study and its import closure passed. The workshop remains private and the completed count stays 119/150.

## Color reader and four beam pairs — 2026-12-11

The breakout now uses the Adafruit APDS9960 Rev B planar PCB source, rather than an arbitrary sensor-board silhouette. `src/data/apds9960-revb-layout.json` records the source URL, SHA-256, attribution, 17.78mm outline dimensions, two 2.5mm mounting drills, six header pads, SMD positions, 102 routed segments and nine vias. Pin order is VIN / 3Vo / GND / SCL / SDA / INT. This explicit revision has no QT sockets. Planar layout and its visualization adaptation carry CC-BY-SA-3.0 attribution and license under `public/licenses`. Package heights, fitted header, materials and optical surface appearance are authored approximations. Manufacturer references: https://github.com/adafruit/Adafruit-APDS9960-Breakout-PCB and https://learn.adafruit.com/adafruit-apds9960-breakout/pinouts .

A separate white 5mm reference LED fits its own chamber opening. It stays unlit until the resistor and actual supply/return wiring are implemented. Its locating flange, longer anode and shorter cathode are separately selectable. No illumination current, color calibration or powered RGB reading is claimed yet.

`scripts/check-recycling82-color-fit.cjs` passed native Chrome geometry checks for board dimensions, actual contact pitch/exposed ends, both stand-off and washer contact faces, both PCB and wall mounting holes, receiver y/z alignment and its sightline through the aperture to each actual sample tag. The lamp flange meets the outside wall, its dome reaches inside and its separate hole is clear. A real pointer click on the exposed INT terminal selected its ID and changed that metal's material to purple. The standalone component capture (mount hardware omitted) was reviewed; the six labelled pins, optical package, regulator and discrete parts are visible.

Four authored ideal break-beam pairs now fit the intake and Bottle/Can/Return exit walls. Their housings, front/rear covers, lenses, internal boards, separate 5V/GND/(OUT) pads and two mounting shafts/washers/nuts are retained project-specific objects. Their package dimensions are authored reference geometry, not manufacturer CAD. Actual lens faces define finite rays; a real intersection with the receiving lens is required. All visible scene meshes can obstruct the path. No category, chosen route, controller phase or supply flag is an input to this optical geometry check. Electrical availability is still pending.

`scripts/check-recycling82-beams.cjs` passed all four clear/aligned paths through the actual wall openings, interruption by the same bottle at each path, clear restoration after removal, rejection of offset/hidden/undrawn windows, and the two actual wall fastener bores for every unit.

`scripts/check-recycling82-live-passages.cjs` initially exposed two intake interruptions for the bottle: the former off-centre z=-4mm path saw the cap and wide body with the narrow neck passing clear. The beam and its real mounting/window bores were moved to z=0. The repeated native test then integrated all three actual sample units through all three physical routes using measured floor surfaces and 5ms steps. Every one of the nine cases settled in the route's physical tray with exactly one intake interruption and one matching exit interruption; unrelated exit paths remained clear. This is geometric passage evidence, not reward/control-program verification.

The private study now shows the four line-of-sight states with Bottle/Can/Return names and an explicit notice that supply/output leads are not fitted. Selecting a real part anchors a label beside its retained mesh bounds and highlights that part. Native click-highlight/live-release/reset checks passed again at desktop and 390px; the updated phone screenshot was reviewed and shows the selected tray label inside the canvas. Five surface unit tests and targeted strict TypeScript validation passed. All native browsers closed explicitly.

Completed inventory remains 119/150. This private study is not a newly registered workshop or a production release. Still required: full harness and powered optics, observed color/illumination calibration, matched program and USB workflow, automatic/fault cycles, retained guided assembly, matched guide images/content, public-route and production checks.

## Controller, series resistor and first ten leads — 2026-12-11

A separate controller extension now meets the main base at x=180 and top y=4. It carries the retained source-layout Uno R3 on four bored supports, a 170-contact mini board on its insulating pad, an independent ideal regulated servo source and separate motor positive/return distribution bars. The actual Uno board is not marked powered; USB and upload remain pending. The source switch and output terminals are retained parts, but powered sorting is not enabled.

The lamp has a separate 220Ω reference resistor (red/red/brown/gold) with two formed metal leads inserted at E5/E9. The leads terminate at opposite resistor ends; there is no continuous copper tube shorting through its body. Its two occupied spring contacts spread to the observed lead radius. The later lamp-anode lead belongs on column9, after this series element.

`recycling82-connections.ts` defines the complete intended 42-lead topology. It explicitly states that the plan is not fitted-contact evidence. Logic-positive ties1/3/5 and return ties2/4/6/8 have individual bridges; motor current uses separate bars and the common reference uses its own lead. Five circuit tests verify distinct end terminals (including both fixed resistor legs), isolated positives, the mandatory lamp resistor, loss of logic without motor backfeed, separate signal/reference faults, and downstream bridge isolation. The resistor admission parameter defaults false pending actual contact observation. These topology tests do not certify the unbuilt32 device leads.

Ten core leads are now actually rendered: Uno logic supply/return, two positive bridges, three return bridges, independent motor source positive/return and the common reference. Every lead has its own insulating jacket, copper buffer and two removable contact families. Thirty-two device leads and 26 prepared optical/servo pigtails remain to be fitted. The private UI reports this scope explicitly.

`recycling82ObserveCoreHarness` reads actual pin/spring side faces, depth overlap, fixed bridge/spine/strip joins, connector crimp continuity and tube endpoint buffers. It does not admit requested withdrawal values or UI fit flags. The initial native check rejected all contacts because the first harness placement was outside the observed assembly root; the harness was moved inside the actual kit before the passing tests below. Missing hardware was not waived.

`scripts/check-recycling82-controller-fit.cjs` passed native checks for all four Uno support/foot/PCB/head joins, actual empty PCB mounting bores, the mini-board pad and source-case bearing, all12 distribution post-to-strip joins and roof holes, both formed resistor tips reaching E5/E9, their actual instanced spring spacing and shell apertures. The controller overview capture was reviewed.

`scripts/check-recycling82-core-harness.cjs` then passed all ten conducting leads and20 actual end contacts. Each end was physically withdrawn12mm and restored; the corresponding lead lost and recovered continuity. It rejected an undrawn jacket, displaced wire copper, displaced connector crimp and hidden breadboard spine, then accepted restored geometry. Live UI withdrawal/reseat and grip-only metal inspection also passed. Observed resting metal overlap was approximately1.3mm at Uno contacts,0.6mm at mini-board contacts and4.1mm at female motor contacts, with side gaps below the0.02mm tolerance.

Wire curves use smooth illustrative arches, plus a service corridor for the longer common reference. They do not model fixed cable length, bending stiffness or gravity. `scripts/check-recycling82-core-clearance.cjs` measured their actual resting buffer centre lines by segment distance: the closest pair was logic feed/return at approximately1.89076mm. With0.45mm jacket radii this leaves approximately0.99076mm between the two insulation surfaces. Resting curves also cleared the checked Uno PCB, mini-shell and source/display envelopes. This is a finite resting-curve check, not a complete swept-volume certification.

Scene callbacks were stabilised so ordinary reading updates do not rebuild the hardware tree. Selected-part labels now include actual instance bounds when a breadboard tie is selected. The camera fits the wider extension on phone/desktop. The light's shadow camera now spans the full kit, correcting the former default small shadow volume; the reviewed overview and phone capture show grounded supports and the extension within the canvas.

The live control test exposed a stale collection message in its capture, despite the bottle already resting in its tray. Reporting now updates immediately when support, collection, optical or core-continuity states change, alongside the throttled routine snapshots. The native control check now explicitly waits for the visible “Resting in bottle bin” message before capture. It passed actual part click/highlight, release/collection, reset, the visible tray result and390px overflow checks again. Updated desktop/phone captures were reviewed.

Targeted strict TypeScript validation and the ten circuit/surface unit tests pass. All native browser jobs closed explicitly. No public route, completed-workshop inventory or production build was changed. The count remains119/150; this private workshop still needs its remaining wiring/pigtails, observed resistor/device availability, USB/programming, calibration and automatic/fault cycles, guided assembly/content/images and public/production verification.
