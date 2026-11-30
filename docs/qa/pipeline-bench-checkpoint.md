# AI pipeline dashboard workshop — private foundation

Project: directory-49. This checkpoint is not registered as a completed public workshop. Verified workshop totals remain 95/150 in Phase 1, with 55 remaining; Phase 2 retains 61 unpublished guides.

Implemented a project-specific motor telemetry bench with four mountable stations, selectable authored component groups, animated packet routes, shaft motion, validation/rejection, fixed-model inference and a separate freshness/review workflow. The explicit fixture replay clock remains independent of animation time. No live sensors, AI service or backend are used.

Validation at this checkpoint: all six pipeline controller tests pass, including shared-engine parity for four scenarios, missing-input rejection without a score, exact 30.000/30.001-second freshness boundaries, historical timestamps/review, deferred motion commits, cancellation, pause and context guards. Focused strict TypeScript for PipelineBench.tsx and its imported modules passes.

Pending before release: native visual and actual-surface interaction verification, cable/connector and moving geometry review, mobile checks, retained session/reset behaviour, six-stage integration, full application TypeScript/build and independent compiled flows. The private fixture is available at /scripts/fixtures/pipeline-bench.html on the local development server. No production release or deployment is included.

## Native interaction and retained-state checkpoint

Native Chrome desktop and 390 px phone runs pass all 20 actual selectable owner groups, including the moving packet (paused), shaft, fan, guard, pickups, both signal leads, validation checkpoint, cartridge, clock, review lever and result sheet. The check clicks a visible triangle, confirms the selected owner, confirms actual material highlighting and confirms a visible surface label. Shaft and animation-clock poses hold while paused. Four completed replay cases match expected predictions/errors; missing input has no score. Review recording, the exact 30.000/30.001 second source-age boundary, completed history preservation, in-flight departure cancellation and clean reset pass. No page errors or horizontal overflow were observed in those runs.

Packet timing and routes now come from one shared motion module used by the model and tests. The first rendered clearance run caught the original horizontal input path clipping a validation post. The corrected path enters the open gate along Z, holds for validation, then turns away from the posts before travelling across the bench. A separate regression test covers continuity at all timing boundaries, the validation hold and both tray destinations. Seven controller/motion tests pass.

The final desktop native run samples 601 valid and 601 invalid packet-centre poses against the actual transformed bounding boxes of 13 named solid controls/housings. At packet radius 4 mm, minimum measured clearance is 11.999995 mm to the validation panel. This deliberately conservative box test verifies these named obstacles, not every mesh pair or all connector mechanics. The result sheet and rejection tray are intended endpoint contacts and are not included as forbidden solids. Whole-bench renders were inspected at desktop and phone sizes; camera close-ups remain necessary to read small equipment labels on a phone.

Added an explicit new-bench reset and module-session retention of completed results, replay clock, fitted stations, activity and view. Unmount cancels the unfinished action before retaining the session. The new reset clears the scene anchor as well as data. A workshop under construction remains private and is not counted as completed.

Checkpoint gate: full application TypeScript (`tsc -b`) passes. The frozen-scope inventory audit passes at 95 registered Phase 1 workshops, 55 awaiting workshops, and 61 unpublished Phase 2 guides. No production build, public registration or deployment was made in this private checkpoint.

Subsequent release: directory-49 now has its verified public sixth stage. The final ten-test, actual connector/lever geometry and compiled desktop/phone evidence is recorded in `pipeline-bench-release.md`. Earlier private checkpoint counts above are historical.
