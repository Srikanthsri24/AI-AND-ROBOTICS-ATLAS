> Historical private checkpoints, superseded by the completed [analytics workshop release](analytics-bench-release.md).

# Python analytics bench — private checkpoints

Earlier sections describe the initial prototype; the connector/continuity checkpoint below records the current implementation.

Target: directory-47, Python Apps for Computer Vision and Predictive Modeling. The existing five-stage public guide and original reference data/algorithms are unchanged. The sixth workshop is private and unregistered: Phase 1 remains 93/150, with 57 awaiting workshops; all 61 Phase 2 guides remain unpublished.

This is a distinct inspection-and-stopping-estimate bench. A modelled camera gantry and downward lens face a platen displaying the actual supplied 12 × 9 grayscale values. The console displays progressive four-neighbour flood-fill labels. Separate training and held-out cards feed a plotted line and an illustrative rover on a centimetre ruler. The rover has four treaded tyres, hubs, motor housings, axles, chassis/deck and a pack. Predicted and measured-example flags remain separate. The plot has physical stand feet/posts; the camera has a support arm and routed USB lead. Seventeen important owner groups are directly selectable with material highlighting and surface labels.

The controller actually computes a flood-fill visitation trace, least-squares fit from only the five training rows and error on the two held-out rows. Results and seated stations commit only after their motions finish. Changes invalidate the relevant result; busy input mutations are blocked. Driving requires training and evaluation. Motion is a constant-deceleration illustration slowed four times, ending at the model estimate. Tyres rotate by displacement/radius. This motion is not an independent physical trial and cannot validate the fitted model. Camera input is the supplied sample, not a live sensor or rendered optical capture. The teaching props are authored geometry, not manufacturer CAD.

Evidence so far:
- Six tests pass. All three images at every integer cutoff 0–255 agree with the original reference labels/counts; each trace visits all 108 cells once. Expected separated/touching/dim cases pass.
- Fit/predictions/error agree with the existing guide. Altering held-out distances does not alter the fit. Invalid input, cancellation, delayed commitment, input invalidation and dense/sparse timing are checked.
- Quarter-speed duration, mid-travel distance/speed and final stopping position agree with the stated kinematics.
- Focused strict TypeScript passes for runtime/model/UI.
- Desktop native browser flow passes four station motions; counts 3,2,2,3 for the four teaching cases; guarded evaluation; slope 0.416; held-out MAE 0.814; actual rover displacement and tyre rotation; all seventeen real part pointer/highlight/label checks; no page errors or horizontal overflow. Whole-bench and track screenshots reviewed. Visual review identified and corrected an unsupported plot display by adding stand feet/posts.

Private preview: http://127.0.0.1:5190/scripts/fixtures/analytics-bench.html

Remaining before release: finish connector assembly/routing interactions, inspect model clearances throughout fitting, improve visual scan/training explanations, verify moving rover surface labels and cancellation in the browser, add stage-return persistence and a clean reset, integrate the actual custom six-stage wrapper/audit route, then run full TypeScript, build and compiled desktop/phone verification. The 390px native follow-up also passes all seventeen selections and the full computation/driving flow. Actual geometry verifies both plot feet contact the bench and both posts contact their feet. A phone viewport screenshot and hit test verify the sticky scene remains visible and the driving control remains clickable. Do not count this workshop complete yet.

## Connector assembly, moving labels and continuity checkpoint

Two independently animated USB plugs now seat into actual open sockets. Each plug has a hollow metal shell, a contact tongue, insulated grip and strain relief. The camera socket is on its rear; the console socket is on the console rear. The cable deforms with both moving ends and leaves each strain relief along its insertion axis. It is introduced only after the camera and console fixtures are seated. Image scanning requires both ends; disconnecting invalidates the previous scan. Local regression remains independent of camera transfer.

Eight runtime/maths tests and focused strict TypeScript pass. The expanded native workflow verifies insertion commitment, the actual camera-plug surface label during insertion, the rover surface label during travel, Stop holding its actual position, state retention across component departure/remount and clean new-bench reset. There are now 21 directly selectable owners, including both sockets and both plugs.

Geometry review found the original console-side route intersected a gantry upright. Moving the console socket to the rear resolves it. Actual seated shell geometry has 0.5 mm side/vertical opening clearance and 1.15 mm clearance to the socket backing. Both plug origins align exactly with their sockets. A 301-point tube-centre sample, accounting for its 2.2 mm radius, clears the checked bench/gantry/camera/console/platen surfaces by at least 0.663 mm. This is sampled authored-geometry evidence, not a continuous collision proof. The complete 390px native flow passes all 21 real selections, all computations, moving labels, stop/retention/reset and accessible sticky-scene controls without page errors or horizontal overflow.

Still private and unregistered. Remaining release work includes clarity/visual refinement, verification throughout fitting and connector travel, in-flight departure/cancellation checks, actual sixth-stage wrapper and inventory integration, full TypeScript/build and standalone compiled desktop/phone verification. Existing production dist remains the publishing-studio release.

The final desktop rerun of the rear-socket implementation also passes the full expanded workflow and all 21 actual selections. Moving-label predicates preload the inspection helpers and poll synchronously during the active motion, preventing asynchronous predicate timing from being mistaken for a completed sample. The selected triangle's world point and marker position are compared within the same observation.

Final verification for this checkpoint: the corrected synchronous moving-label checks and the complete rear-socket workflow pass on both desktop and 390px. All eight tests and focused strict TypeScript including the navigation fixture pass. No public registration or production-dist changes are included.
