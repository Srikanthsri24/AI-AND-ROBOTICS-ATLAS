# Solar tracker guided assembly checkpoint

Private entry: `scripts/fixtures/tracker-assembly.html`. The tracker is still unregistered in the public workshop list. This checkpoint adds an actual ordered assembly, not just a reveal of the prepared trial.

## Eighty fitting actions

`solar-tracker-assembly.ts` authors 80 ordered actions across the pan/tilt mechanism, panel/head, controller mounting, four light dividers, five head service leads, six Uno leads, fixed weather board and four weather leads, separate servo source, three command/reference leads and two whole servo plugs.

The mechanical sequence lifts the kit for the underside output screw, lowers it over a service opening, secures four separate fixture screws, separates the unscrewed fork halves, lowers the indexed tilt unit with its attached factory lead, closes the forks, then fits the joining/output/pivot fasteners. Panel staging exposes its unused pads before separate insulation and mounting. The teacher-prepared head and pre-centred servo kit are explicitly named; the physical preparation section supplies `solar_tracker_servo_centre.ino` rather than implying an unpowered motor can centre itself.

Each action has why/how/check text, actual part focus, reversible eased placement and pause. Each independent wire end receives its own insertion. Source labels include exact Uno pins and breadboard holes. Completed and next-preview parts are available; future assemblies stay hidden and are omitted from the picker. Clear highlight restores normal materials. Restart is reversible through Restore previous build.

## Real geometry and contacts

The shared renderers have an optional controlled timeline mode. Legacy independent fitting remains the default. The master timeline updates stable motion records before the renderer frames; component geometry follows the actual interpolated connector poses, not a progress-only graphic. Mechanical offsets convert world displacement through each actual parent transform. Both factory leads travel with their servo subassemblies, retaining source-outlet alignment.

The worktop has an actual central service opening and four actual fixing bores. Four new authored fixture screws pass through the source-layout base-hole pattern, with heads seated above the base. The underside retainer projects approximately 0.78 mm below the base and clears the central opening rather than passing through a solid floor. This is a prepared classroom mounting fixture, not manufacturer mounting/load certification.

The initial 10 mm temporary fork separation brushed the tilt lead by approximately 0.05 mm during lowering. The temporary separation is now 12 mm per side; final assembled datums are unchanged. Three sampled staged/mid-fit/seated configurations pass a 1001-point jacket-to-actual-triangle clearance check against the relevant open-fork/pan hardware, with 0.32 mm jacket radius and 0.01 mm tolerance. This is sampled evidence, not exhaustive collision/stress proof.

The source slides horizontally under the free servo plugs. Lowering it vertically would have swept pins through their housings; that draft was corrected before publication. Staged/mid-fit/final source bounds remain more than 2 mm below both actual free plug housings. Base/worktop ray checks prove all five openings, fixture shafts fit their bores, and four head bottoms meet the base top at Y3 mm.

## Admission, undo and saving

Assembly remains unpowered throughout fitting. Trial admission requires the finished step count, no active fitting, all final placements visible/zero-offset, all four physical divider/supply/sense paths, weather supply/return/bus and both servo plug/command/reference paths. The QA metadata distinguishes actual power-off circuit state from hypothetical powered admission.

The completed configuration itself is passed into the live model. It is not silently replaced with an unrelated generic circuit. The trial starts with USB and motor output off and has been exercised through programming and physical two-axis lamp acquisition.

Only finished checkpoints are serialized as version 1 under `atlas-tracker-assembly-v1`. Malformed, incompatible, fractional or out-of-range records reset safely to the beginning. An in-flight reload resumes the last finished action. A real immediate-reload test exposed a React-effect save race; writes now occur synchronously at the completion boundary, before that finished state is exposed to the view. Undo/redo and immediate reload at the final step pass on desktop and phone. Browser storage failure leaves the current session usable and is shown in the UI.

Assembly progress persists. The practice-installed program state currently restarts when leaving the trial; the interface says so. That continuity and the public guide/route integration are still release work.

## Picking and surface labels

Direct staged clicks, material highlighting, explanations and actual-surface label anchors pass for 14 representative owners at both widths: base, new fixture screws, cradle, tilt carrier, pad insulation, resistor, head connector, Uno plug, weather supports/plug, source enclosure/input and both servo housings. Hidden future parts reject actual mouse clicks as well as being omitted from the picker.

`trackerSurfaceAnchor` skips degenerate triangles, applies actual instance matrices and uses rewritten tube attributes. Three regression tests cover those cases. The native label verifier also excludes degenerate triangles instead of poisoning a valid minimum distance with NaN. Label distances are checked against real rendered triangles within 0.01 mm.

The phone’s fractional canvas origin exposed a separate genuine hit issue: MouseEvent offsets rounded by half a pixel, while the visible-surface calculation used the exact client rectangle. `trackerPointerEvents` now derives rays from client coordinates and the actual canvas rectangle in both assembly and live canvases. The exact failed insulation click passes after correction, followed by the full staged selection checks. It does not use enlarged invisible hit boxes.

## Completed verification

- `inspect-tracker-assembly.cjs`: all 80 actions at 1300/390, selected mid-fit pauses, factory-lead outlet joins, unpowered intermediate states, final path admission, saved reload at step 25, final undo/redo/immediate reload and power-off live handoff. Both pass after fixing atomic saves. The later temporary fork opening change is covered by the targeted geometry script; final datums and timing are unchanged.
- `inspect-tracker-assembly-geometry.cjs`: three tilt-lead/open-fork clearance samples, three horizontal source/free-plug clearance samples, actual base/worktop bores, fixing shaft clearance, head seats and underside retaining-head clearance.
- `inspect-tracker-assembly-parts.cjs`: 28 actual staged selections (14 per width), actual material highlights, explanation text, surface-bound captions, and hidden future-part rejection. Both pass after the client-coordinate fix.
- `inspect-tracker-assembly-handoff.cjs`: reversible restart, atomic storage updates, actual fitted configuration transfer, USB/programming/source sequence and two-axis geometric tracking at both widths.
- Four assembly state tests cover complete forward/reverse traversal, independent endpoints, real final circuit admission, power gates, pause/frame timing and corrupted checkpoints. Three surface-anchor tests cover degenerate geometry, instancing and rewritten wire buffers. The full current suite/build results are recorded below when terminal.

Logs: `/tmp/tracker-assembly-native.log`, `/tmp/tracker-assembly-geometry.log`, `/tmp/tracker-assembly-parts.log`, `/tmp/tracker-assembly-handoff.log`, `/tmp/tracker-assembly-unit.log`, `/tmp/tracker-assembly-types.log`. Native Chrome jobs are terminal and closed. Desktop base/tilt/head-connector views were visually reviewed; the screenshots show actual parts, not replacement diagrams. Images include `/tmp/tracker-assembly-0-1300.png`, `/tmp/tracker-assembly-11-1300.png`, `/tmp/tracker-assembly-38-1300.png`, corresponding phone captures, and `/tmp/tracker-assembly-working-1300.png` / `390.png`.

## Release scope at the private checkpoint (superseded below)

Align the five public guide stages and component mappings with this prepared kit, fixture, off-panel head and indexed carrier; finalize narration/checkpoint continuity and integrate the sixth route; then verify public navigation, filters and responsive behaviour before registering directory-60. The existing 150 published guide / 105 registered workshop inventory remains unchanged. Keep all 45 remaining Phase 1 workshops and 61 Phase 2 guides/workshops in scope (211 total).

## Final build checkpoint

The full tracker suite passes **61/61** together. Full `tsc -b` and Vite production build succeed; the bundle phase took 35.09 seconds. The existing large-chunk warning remains. `dist` is refreshed (677 MB), includes the unchanged-byte centring sketch, and excludes the private fixture. The centring sketch also served byte-for-byte from the local application URL. The inventory audit passes unchanged: 150 published guides, 105 registered workshops, 45 remaining Phase 1 workshops and 61 Phase 2 guides/workshops.

No source changes were made while a native GPU job was running. The final staged-selection run passes all 28 positive cases and both hidden-part rejections after the client-coordinate correction. The final handoff run passes restart/restore, actual completed-configuration transfer, model programming and two-axis tracking on both widths. Publication remains gated on the release scope above.


## Public workshop integration — 6 December 2026

Directory-60 now owns its sixth public stage at `#/project-builder/directory-60/workshop`. The detailed 80-step assembly transfers the actual completed connections into the live programming/tracking trial. Public mode uses section roots and h2 headings within the application shell; private fixtures remain available. Standalone trials still start prepared, while this route requires the completed assembly. Assembly count persists; browser practice installation intentionally starts afresh when leaving the trial, as the UI states.

The written guide now has ten grouped assembly instructions matching the fixture, inverted pan, 35° carrier index, separate off-panel light head, panel-pad insulation, exact breadboard holes and separate supplies. Its existing component-name mappings are retained. Instructor-prepared supports and fixings are explained on Components. Program & test supplies separate fixed-centering and tracking downloads, physical setup instructions, command limits and boot-latched weather troubleshooting. The servo-centering procedure no longer relies on covering the light cells.

Release checks:
- All ten written assembly selections and both sketch links pass at 1300 and 390 px, without page errors or horizontal overflow.
- The public completed-configuration handoff passes restart/restore, atomic saved progress, power-off entry, programming, weather admission and actual two-axis lamp following at both widths (`/tmp/tracker-public-handoff.log`).
- All 28 staged real-surface clicks, physical highlights and explanations, plus both hidden-future-part rejections, pass on the public route (`/tmp/tracker-public-parts.log`).
- The six-stage navigation regression exposed a real DOM cleanup error when leaving the live trial for Overview. Tracker captions now own a plain DOM node with idempotent removal instead of a nested React label root. Both widths then pass all stage transitions, saved return and no page errors (`/tmp/tracker-public-route.log`). Eight representative real-surface clicks recheck visible caption text, clearing, highlights and the original surface anchor after that fix; both hidden-part checks also pass (`/tmp/tracker-public-caption.log`).
- Shell header/navigation rules previously caused a large blank gap. Scoped styles now restore the workshop's own header and return navigation. Measured return bars are 38 px desktop and 66 px phone, with zero gap before the trial root, block hero layout, 39/27 px hero titles and no overflow. Screenshots `/tmp/tracker-public-layout-1300.png` and `390.png` were visually reviewed.
- The tracker unit suite passes 61/61 (`/tmp/tracker-guide-units.log`). Final source build results are recorded in the release checkpoint below.

Reproduce the public parts check with `TRACKER_ASSEMBLY_URL=http://127.0.0.1:5190/#/project-builder/directory-60/workshop node scripts/inspect-tracker-assembly-parts.cjs`; set `TRACKER_PART_SMOKE=1` for the four caption regression owners per width. The handoff script accepts the same URL override. Run `node scripts/inspect-tracker-public-route.cjs` for the stage/layout regression.

The audited inventory is now **150 published guides / 106 registered workshops**. **44 Phase 1 workshops and all 61 Phase 2 guides/workshops remain pending**. This checkpoint completes the tracker workshop, not the full 211-guide goal. The model retains the earlier documented teaching-envelope and illustrative optical/motor-response limits; no screw-thread/torque, cable physics or calibrated sunlight simulation is claimed.


### Final public release build

Full `tsc -b` and the final Vite build pass; the final bundle phase takes 38.49 seconds. The existing chunk-size warning remains. The refreshed `dist` also passes a production-preview phone check: the lazy workshop loads, the new caption renders, toolbar buttons have 8 px spacing, trial-to-assembly return works, all stage navigation remains functional and completed progress survives return, with no page errors or overflow (`/tmp/tracker-production-route.log`). All native browser jobs are terminal and closed. No model physics, motor behaviour or circuit admission rule changed in this release integration.
