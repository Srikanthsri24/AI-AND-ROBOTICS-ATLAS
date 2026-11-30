> Historical private checkpoints; superseded by the completed release in [publishing-studio-release.md](publishing-studio-release.md).

# Publishing studio — first private 3D checkpoint

Target: directory-46, Automated AI Content Generation & Publishing Workflows. Phase 1 remains 92/150 registered workshops; this new studio is deliberately unregistered. The existing five-stage `PublishingWorkshop.tsx`, shared template engine and public pages are unchanged.

The new studio is a project-specific tabletop explanation of a software pipeline, not a claim that furniture runs AI or that an external site has been published. It uses the existing offline template generator. A source clipboard, writing notebook, review page, three separately modelled manual-check buttons, a travelling/lowering rubber stamp, output chassis with an actual open paper mouth, paired feed rollers, tray and growing sheet form four independently seated stations. Actual source facts and draft text appear on the 3D papers/screens. The output unit is explicitly a physical metaphor for a real standalone HTML export. The native HTML iframe displays the generated page.

`publishing-studio-runtime.ts` adds revision-bound manual checks and approval, literal six-fact matching plus the engine's known practice-claim detector, timed fitting/drafting/stamping/exporting, cancellation without incomplete output, immutable historical HTML snapshots, changed-setting invalidation and blocked mutations during a motion. It is not a general fact/privacy detector. A case-insensitive claim-removal helper follows the same detector and preserves surrounding text. The shared original engine is unchanged.

Evidence:
- Five new controller tests and three original engine tests pass (eight total): delayed commitment/cancellation, source mismatch and practice-claim rejection, revision-bound approval, preserved exports, escaped HTML, settings invalidation, busy guards, sparse/dense timing and case-consistent claim removal.
- Focused strict TypeScript passes for the runtime, model and UI.
- `node scripts/inspect-publishing-studio.cjs` passes four fitting motions, a generated visible claim, blocked approval despite ticked checks, claim removal/review invalidation, a valid stamp/export, an actual HTML iframe and old-export preservation after editing.
- The same native script clicks actual triangles and verifies material highlighting, surface-owner anchors and matching visible labels on all 12 owners. It checks the claim before removal and the output sheet after completion. No browser page errors. Whole-bench and output close-up screenshots reviewed.

Private preview: `/scripts/fixtures/publishing-studio.html` on the running 5190 Vite server. The latest published production dist remains the verified camera release. No deployment.

Next work before registration: improve the student-facing guided sequence and direct brief comparison; prove stamp/paper and roller/tray contact/clearance, moving labels, partial-job cancellation and downloadable output bytes; complete phone interaction/layout and state persistence/reset; visually refine the authored teaching props. The original five stages use a special `PublishingWorkshop stage={stage}` route in GuidedProjects rather than generic Build. Integrate a real sixth stage into that wrapper and extend the inventory verifier to inspect that actual route/module; do not add a fake unused generic render branch merely to satisfy the audit. Then complete six-route, full TypeScript, production build, compiled-flow and frozen-cohort checks.

## Motion and cancellation checkpoint

All 11 controller/engine tests and focused strict TypeScript pass. The expanded native browser workflow passes at 390px: all 12 actual part owners support selection, highlighting and visible labels; the selected stamp handle label follows its moving surface; a cancelled print retains its partial sheet until animated discard; a retry produces the approved standalone HTML. Downloaded bytes equal the immutable approved HTML snapshot. Actual geometry checks verify stamp/paper contact, roller/paper/tray contacts, housing clearances and feed rotation. No browser page errors or horizontal overflow were reported. Desktop interaction passed during implementation. The studio remains private and unregistered (92/150 complete); mobile control placement, persistence/reset and real sixth-stage integration still require completion before release.

## Student flow and session continuity

The private studio now shows a concrete robotics-club notice example and a why/how explanation for each station camera view. At phone widths the bench stays visible above the controls; a viewport screenshot and actual hit test verify the Generate control is clickable below the sticky bench. The full 390px native workflow still passes. Completed state survives component departure/remount in the current browser session. Leaving during a fitting motion cancels it without seating an unfinished station. Start a new workshop clears the draft, stations, exports and selected surface anchor. Focused strict TypeScript (including the fixture), all eleven controller/engine tests and the frozen-cohort inventory pass. Counts remain 92 registered, 58 Phase 1 pending and 61 Phase 2 unpublished.

Remaining release work: integrate the real sixth stage through the special publishing wrapper and audit that actual route; verify all six public stages and navigation continuity with application styling; run full TypeScript, production build and compiled-flow checks. This checkpoint does not claim those release checks are complete.
