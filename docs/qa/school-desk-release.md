# School ERP/CRM sixth workshop

Project: `directory-48`, Multi-tenant School ERP and CRM Web Applications.

SchoolWorkspaceWorkshop now owns six actual routes, with SchoolDesk lazy-loaded in its sixth stage. GuidedProjects dispatches this guide into that wrapper. The inventory verifier checks the imported project ID, dispatch/stage prop, six routes, real render branch and lazy module. No unused generic Build branch has been added.

The desk and Finished demo are separate hands-on exercises, explicitly described in the sixth stage. Desk choices, records, results, display order, activity and camera preset survive visits to other guide stages. Leaving during an operation cancels the unfinished action. Start a new school desk restores the original fictional data and layout.

The scene contains two separate school archives, a workstation displaying actual scoped rows, three individual role badges and a reader, a school selector, permission gate/barrier, data routes/token and admissions-status rail/cards. All eighteen owner groups have real-surface selection, highlighting, labels and purpose/connection explanations. Default read/attendance framing shows the selected school's active route; close-ups remain available. Four prepared stations lower onto the desk, badges transfer through stable mesh identities, and admissions cards pull clear, lift, travel and settle on top of destination stacks. Their label says Pending until the shared rule engine commits the change. Cancelling restores the old card and status.

The controller calls the original createSession/scopeRecords/setAttendance/advanceInquiry functions, with delayed commitment, a busy context lock and rechecking before commit. It demonstrates administrator, teacher and student scopes; denied cross-school/class/role writes leave data unchanged. This is a browser-only lesson with fictional data and authored physical software metaphors. It is not a real login, hosted ERP, security appliance, electrical network or server authorization boundary.

Verified development evidence:
- Twelve controller/motion tests pass, covering scopes, mutations/denials, admissions progression/terminal state, cancellation, context locks, cloned initial data, timing, pause, selector direction, stable badge endpoints, pending card status, top-of-stack display order and pull-before-lift behavior.
- Focused strict TypeScript passes, including both development fixtures.
- Desktop and 390px application workflows verify all six stages, mounts, paused token selection, actual moving badge/card labels, cancellation/rollback, permission scopes, rejected writes, successful attendance/admissions edits, unchanged other-school data, in-flight departure, retained activity/view/data and a clean reset. All eighteen owner groups are selected/highlighted/labelled. No page errors or horizontal overflow; phone scene/control hit tests pass.
- Rendered geometry checks cover 84 station-fit samples, 404 request/gate positions, 126 badge-swap positions and 1,010 admissions-card positions across ten seeded scenarios, including lower/middle source-stack removal and occupied destinations. The gate route and card transfer were corrected after detected intersections. The sampled checks pass; minimum token clearance to the checked fixtures is 4.5 mm. See school-desk-motion-geometry.json and the replay script for scope, tolerance and summary. These are sampled authored-geometry checks, not a continuous collision or manufacturing proof.

Production verification completed:
- Full `tsc -b` and the final Vite production build pass. The existing large-chunk advisory remains non-fatal.
- Independent compiled desktop and 390px workflows pass on the final rebuilt dist without browser source-module imports. They verify all six routes, mounts, active-route token visibility, actual token selection/highlight/label, pause/resume, administrator updates, teacher class scope, blocked cross-class/school writes, student own-row read-only scope, hidden admissions, school changes, one-stage admissions, interrupted-edit return, retained activity/view/data/layout order and reset. No page errors or horizontal overflow.
- Both workflows download the seed JSON and JavaScript engine from Components, fetch the check script, and execute that downloaded package successfully with Node. Role permissions, scoped updates and school separation checks pass.
- Final compiled layout/flow/token screenshots were reviewed. The phone control hit test and selected label states pass.
- Hover review fixed pale backgrounds with white text in both school and analytics controls. Colour cross-fades are removed from these widgets while shadow/transform transitions remain. Eight settled hover states across both sizes have white text on RGB(96,58,146), contrast 8.341:1; immediate selected text stays white. See `workshop-button-hover.json` for the scoped measurements.
- Frozen scope: 211 original guides, 150 published. This release raises Phase 1 to 95 verified registered workshops, leaving 55; all 61 Phase 2 guides remain unpublished. Next is directory-49.

Normal local development remains on port 5190. The temporary compiled preview is stopped after verification. No AWS configuration was changed.

Local workshop: http://127.0.0.1:5190/#/project-builder/directory-48/workshop
