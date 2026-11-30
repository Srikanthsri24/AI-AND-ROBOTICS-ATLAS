# Toshali visitor exhibit — development checkpoints

Directory-51 is now released after the checkpoints below. Current verified totals are 98/150 Phase 1 workshops, 52 pending, and 61 unpublished Phase 2 guides. See toshali-bench-release.md for final gates. Earlier checkpoint notes describe their earlier states.

## Implemented

A unique authored exhibit table with braced legs, prepared all-in-one computer/stand/base, keyboard and individual keys, hollow keyboard socket and plug, flexible lead, three supported photograph frames and printed example cards. The existing local photographs retain their aspect ratios and attribution data. The screen shows the completed request, actual ranked scores and selected photograph. A moving light on the printed workflow is explicitly a slowed software annotation, not current or a physical packet.

Five learner-driven placements and keyboard insertion precede visitor trials. The controller calls the shared matcher (now extended with the exact-count lead check described below): NFKC/case/accent handling, token overlap, 0.5 similarity cutoff and 0.2 lead. Results commit only when the presentation completes. Pause/stop, per-request one-time feedback, detached exports, bounded recent history, persistent achieved coverage, navigation retention and new-exhibit reset are implemented. Feedback does not train the matcher. Typed text remains separate from the last completed result. Long or unsupported-script input is shown in the HTML panel rather than forcing an unsupported 3D font.

The local fixture is scripts/fixtures/toshali-bench.html, with leave/return controls. The public five-stage Toshali guide is unchanged; there is no sixth-stage registration yet.

## Evidence

- Six controller tests pass: readiness/deferred placement; all supplied craft, ambiguous and unfamiliar cases; Unicode/accent behavior and input guards; pause/cancel/busy handling; request-bound feedback; detached export/history/coverage.
- Focused strict TypeScript with no-unused checks passes for ToshaliBench.tsx and its imports.
- Native desktop Chrome: all eighteen actual owner groups select, highlight and label; five placements, moving terminal label, keyboard insertion, all five reference cases, feedback/report download, retained state and reset pass. Whole-exhibit render reviewed.
- Final native 390×844 Chrome: all eighteen groups and the actual result photograph select/highlight; the photo itself changes tint. The selected terminal surface label follows its real placement. Cable centreline is 260 mm within 0.06 mm at staged/seated endpoints. All five cases, bound feedback, actual downloaded session report, departure during a paused in-flight request, retained completed state and clean reset pass. No page errors or horizontal overflow.
- The offline check exposed a missing arrow glyph that caused Troika to request a CDN fallback font. The 3D placard now uses numbered steps; existing local Noto Sans and Noto Sans Oriya cover the provided content. The final phone run made no external HTTP requests and had no failed asset responses. The terminal's Odia/result-photo close-up and whole-exhibit phone render were reviewed.

## Remaining before registration

The token/decision explanation gate is now implemented and verified below. Verify fixture seating, plug/contact fits and cable clearance across motion, and refine any physical detail those checks expose. Complete the public six-stage integration, full project TypeScript/build, real downloaded matcher-package execution and independent compiled desktop/phone workflow. Register only after these gates pass.

This is an authored classroom exhibit, not an official venue reconstruction, trained language model, hardware controller or certified installation. No production build, registration or deployment was performed for this private foundation.


## Student-readable explanation checkpoint

The result now exposes the actual useful words after shared normalization, ignored request words, repeated-word removal, each craft’s strongest example, its token list, shared words and the exact overlap numerator/denominator. Separate pass/retry cards explain the 50% cutoff and 20-point lead. No-overlap rows explicitly say there is no overlapping example instead of inventing an empty comparison. An expandable limitation note demonstrates that “not pattachitra” still matches the craft name; this is word overlap, not semantic understanding or photo classification. Session downloads include each request’s explanation.

Found and fixed a real boundary defect in the shared matcher: 1 − 0.8 is slightly below 0.2 in binary floating arithmetic, incorrectly rejecting a mathematically exact one-fifth lead. The lead predicate now compares exact integer word-count fractions against 1/5 with internal BigInt cross-products. Public scores remain ordinary numbers and exports contain no BigInt. The existing supplied outcomes and downloadable matcher checker remain valid.

Eleven controller/explanation tests pass, including known counts, mixed/unfamiliar/empty requests, Odia and full-width normalization, repeated words, exact 20-point acceptance, a genuinely smaller lead rejection, exact 50% acceptance, detached explanation export and execution of the original downloadable verification package. Focused strict TypeScript passes for both the private bench and existing public five-stage wrapper.

Native desktop and phone checks validate actual rendered token chips, fractions, rule flags and all five reference decisions, plus the existing eighteen part groups, assembly, result-photo selection and session flow. The final 390×844 run additionally submits a 120-character unbroken word and unsupported-script request: both return unfamiliar without horizontal overflow, external requests or failed assets. The actual downloaded JSON includes the mixed-request explanation. Interrupted departure, retained completed requests and reset pass. The phone mixed-decision screenshot was reviewed.

This checkpoint does not register the workshop or claim its pending physical/compiled gates complete. Counts remain 97/150 Phase 1, 53 pending, with 61 Phase 2 unpublished.

## Physical fitting and cable-motion checkpoint

Refined the prepared fixtures: four seated keyboard feet, readable key legends, a flush support-to-computer-base face, retained example-card holders, rear frame fixings and correctly seated frame spacers. The memoized keyboard keeps static key/text geometry independent of the visitor animation clock. Cable geometry is now a testable fixed-length helper with an explicit too-short route guard and insertion-progress validation.

Twelve tests pass, including the 260 mm cord at 81 poses with independently sampled length, both endpoints and table clearance. Focused strict TypeScript passes. Native Chrome drives all five real fixture placements and connector insertion, then measures 128 actual seating/backing faces: maximum absolute gap approximately 0.00001073 mm, below 0.001 mm tolerance. The four plug/socket pads meet within the same tolerance with 0.70 × 6.00 mm overlap. Shell clearances are about 0.650 mm vertically and 1.250 mm laterally. All three photo planes preserve their source image aspect ratios and use sRGB textures.

The native audit also checks 81 cable insertion poses with 385 centreline samples each against conservative bounds of the actual other meshes, excluding its own prepared connectors. Minimum sampled insulation-to-bound gap is about 5.600 mm. Actual fixture X/Z bounds are separated by at least 32 mm, so their vertical-only placement paths do not intersect one another. Their minimum table clearance is zero within numerical tolerance. Evidence and scope are in toshali-fixture-fit.json; these are authored teaching fixtures, not manufacturer CAD or cable dynamics.

The keyboard close-up was visually reviewed. The complete final 390×844 check passes actual part highlighting/labels, moving terminal labels, all reference explanations, long/unsupported input, download, interrupted departure/retention/reset, no overflow and zero external/failed asset requests. This clears the private physical gate; public six-stage integration and full compiled release gates remain before registration.
