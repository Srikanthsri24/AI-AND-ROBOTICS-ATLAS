# Recycling vending workshop — private implementation

Status: mechanical study only, not registered or counted as a completed workshop. The published five-stage guide is unchanged. The release remains 119 workshops of the frozen 150; 31 phase-one and 61 phase-two workshops remain.

## Verified 2026-12-11

The separate authored miniature includes a bored reading chamber, hinged hold floor, inclined swivelling trough, three fixed chutes, three raised collection trays and distinct bottle/can samples. Part ownership supports selecting and highlighting actual surfaces. Atlas purple controls and responsive camera framing are used in the private fixture at `/scripts/fixtures/recycling82.html`.

`tests/recycling82-surfaces.test.mjs` passes five checks covering transformed geometry, hidden/partly drawn/nonplanar floor rejection, actual support and release, an observed obstruction, and settled collection contact. These checks use Three meshes, not a tag-to-bin assignment.

`scripts/check-recycling82-mechanics.cjs` ran against local Vite in native Chrome. The same 40mm bottle rests on the actual closed gate at y=130. With actual gate pitch 35 degrees and trough yaw -35/0/+35 degrees, integration over the observed rendered surfaces settles it in bins 0/1/2 at y=35. Adding the actual optional obstruction stops it on the corresponding branch at approximately y=72.10, with no collection. All eight authored support floors were observed without faults. No browser exceptions occurred; the browser closed explicitly.

`scripts/check-recycling82-controls.cjs` verifies a real pointer click on the Return tray front wall and the wall material changing to the selected purple; live Blue bottle placement, hold, gate release and bottle-bin collection; reset; and no document overflow at 390px. Desktop and full-page phone screenshots were reviewed. Review found cropped bins/labels on the first phone capture despite the overflow assertion passing. Responsive camera fitting was added and the browser check rerun; the reviewed second capture contains the full base, bins and labels.

Native checks require Playwright available in the runtime (`NODE_PATH` may be needed); each opens exactly one Chrome and closes it before exit. They are private development checks, not production release certification.

## Remaining before publication

- Mechanically fitted servo units, shafts/couplings, mounting hardware and realistic fastening details; check clearances across travel, not just floor trajectories.
- Revision-specific APDS9960 breakout, illumination, intake and three exit optical pairs, actual labels/pads/connectors and independent servo supply/common return.
- Individually inspectable wiring with observed continuity and disconnected-contact behavior.
- Observed color calibration and intake/exit detection, matched Arduino program, upload and automatic cycle; correct exits alone award points; physical jams, invalid readings and wrong exits must fail safely.
- Retained stepwise assembly animation, complete learning explanations, matched component images and the five existing guide stages.
- Full working narrative, Stop/reset/replay and fault recovery; desktop/phone public-route verification and production build checks.

The motion approximation keeps an upright miniature bottom support point on measured rectangles with gravity and friction. It is not a rigid-body tipping, deformation, load or servo torque simulation. It has no sample tag or selected-bin input. A settled tray contact is only a mechanical result; no electronic reward is implemented yet.
