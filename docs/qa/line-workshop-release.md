# Autonomous Line-Following Robot — sixth-stage release

Project: `directory-77`. Route: `/#/project-builder/directory-77/workshop`.

The sixth stage contains the project-specific Uno/QTR-MD-03A/TB6612 robot, not a shared rover substitute. Five workshop chapters cover 55 chassis, 10 electronics, 25 power and 40 removable wire-end fittings, then calibration and driving. The guide specifies ten component groups and all 23 separate wire connections. Prepared motor and battery joints stay fixed; logic and motor supplies remain separate.

## Evidence

- **Complete student flow:** `evidence/line-student-journey.json` records a fresh desktop session completing all 130 animations through visible controls, then W/B capture, placement, Start, travel and Stop/coast. No seeded assembly prerequisites or page errors. This predates the subsequent camera visibility-only correction.
- **Camera correction:** `evidence/line-power-fitting-labels.json` checks all 25 final power-fitting positions on desktop and phone. Every selected label is visible and its first ray-hit belongs to that physical part. This fixes an obscured lower shelf screw found in the full journey. It does not sample every intermediate animation frame.
- **Parts and wiring:** `evidence/line-guide-alignment.json` verifies all ten workshop-source component previews, local reference photo loading and 23 connection rows. `line-harness-final-fitting.json` records all 40 ordered wire fits at both widths, actual moving-surface labels, retained geometry and observed 23/23 continuity.
- **Selection:** earlier mechanical/electronics/contact evidence is cataloged in `line-follower-workshop.md`. `line-usb-internal-clicks.json` adds all 12 plug shields/carriers/signal-contact targets at desktop and phone, verifying actual native clicks, material highlighting, surface labels and explanations while retaining geometry.
- **Runtime:** `line-final-drive.json` checks W/B calibration, gated lift/place, integrated body/tyre/shaft/caster motion and Stop/coast at both widths. Model inputs come from the rendered optical field and observed circuit contacts; unresolved states do not invent valid readings.
- **Application integration:** `line-public-local-route.json` checks six stages, ten component photo groups, 23 wiring rows, one naturally completed fitting followed by guide return and paused resume, and separately seeded completed-record run entry with both sources off at 1300/390px. Compact hero/chapter heights and no horizontal overflow are asserted. Initial screenshot review exposed inherited global header/nav sizing; scoped resets corrected it before the passing run.
- **Compiled integration:** `evidence/line-public-compiled-route.json` repeats the six-stage/first-fit/back/resume and safe completed-record run-entry checks against independently served compiled files at both1300/390px. No page errors or horizontal overflow; browser closes explicitly and exits0.
- **Regression/build:** 111 focused line-follower unit tests passed before routing-only integration; incremental TypeScript passes after integration. A Vite production build passes with the bundled Node runtime. The system Node attempt could not load a signed native Rollup dependency; no source workaround was introduced for that environment failure.

## Scope

This is a standalone educational browser model with authored nominal chassis/fasteners, geometric contact admission, a timed model of the supplied Arduino sketch and flat-course wheel dynamics. It does not simulate tightening torque, gear internals, contact force, manufacturer motor dynamics, USB compliance or physical-world safety certification. Reference photographs are labeled references; the custom prepared kit is not certified as an exact photographic product match.

Existing sampled harness/USB clearance evidence is scoped in the development QA history. Continuous or every independently asymmetric wire deformation is not certified. Full natural 130-action completion is desktop-only; phone evidence covers individual chapters, restoration, transitions, ordered wiring, final power-fitting labels, runtime and application routes separately.

Registration and catalog counts are structural facts, not evidence that all other registered workshops meet this release's quality. The original 150-project Phase 1 cohort and 61-project Phase 2 scope are unchanged. No deployment is performed by this release.
