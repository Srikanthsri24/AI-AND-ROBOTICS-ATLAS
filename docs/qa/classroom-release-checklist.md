# Classroom workshop release verification

Directory-50 now has a registered sixth 3D Workshop. Verified Phase 1 workshops: **97/150**, **53 remaining**. Phase 2: **61 unpublished**. The original 211-guide objective is unchanged.

## Source, geometry and reference checks

- Thirty tests cover runtime, circuit, sensor fixture, complete jumper paths, USB pads/cords and unchanged downloadable Arduino sketch parity. Focused strict TypeScript passes.
- Native desktop actual eighteen-step assembly plus fitted and sampled moving-body clearance: fifteen cables, 81 poses each, against actual other native mesh triangles. Search-band/sampling limits are in classroom-body-clearance.json. The corrected cable-pair tests cover every section, superseding the earlier incomplete 2.50 mm clearance claim.
- Full source 390×844 Chrome regression: all 111 unique actual owner selections/highlights/labels; all eighteen fits; both USB supplies and moving surface labels; fixed cord lengths from actual tube ring centres; switch/LED; 25/60 cm measurements; visible edge-on target timeout and recovery; manual route; twenty used breadboard openings; support seating; downloaded observation report and learner notes; navigation retention; interrupted fitting departure; reset; no page errors or horizontal overflow.
- Unchanged classroom_switch.ino and classroom_range.ino compile in a strict C++17 host harness. Executed setup/loop checks cover pull-up/output pins and both switch states; TRIG HIGH → 10 µs → LOW, ECHO pulseIn HIGH with 12,000 µs timeout, serial 115200, 250 ms pause, durations 0/1/1458/3499/12000/12001 and reference output parity. This checks downloadable source behavior, not AVR binary timing or physical hardware.

## Built application gates

- ClassroomWorkshop is loaded lazily only for the sixth classroom stage. The existing five authored stages and standalone frontend remain available. Private labeling is removed.
- Full project check passed: node node_modules/typescript/bin/tsc -b. Production build passed: node node_modules/vite/bin/vite.js build. Existing large-shared-chunk warnings remain; the classroom workshop is separately split.
- scripts/inspect-classroom-compiled.cjs passed independently against the built application on desktop 1450 and phone 390×844, with no source-module imports in the browser. It checks all six routes, actual sketch/cards/CSV downloads, execution of downloaded sketches in the host harness, eighteen real fit controls, both USB supplies, LED motion and actual surface click/highlight/label, both distances, visible timeout/recovery, manual route, learner notes/report download and return from Program & test to the same workshop state. No page errors, failed assets or horizontal overflow.
- The initial test-camera click needed an explicit camera-matrix refresh. The corrected runner confirms an actual first ray hit before clicking. Both complete runs then passed without a production logic change.
- Visual review prompted a final CSS-only evidence-summary fix. After rebuilding, scripts/inspect-classroom-evidence-layout.cjs passed at both widths with a 20 px label/status gap, status width at least 90 px and no label overflow. The phone evidence screenshot was reviewed. Functional checks precede this CSS-only refinement; final layout checks use the rebuilt assets.
- Inventory audit confirms the original frozen cohort, 97 registered render branches/workshops, 53 remaining Phase 1 workshops and 61 unpublished Phase 2 guides. Inventory proves scope and registration relationships, while the checks above provide behavior/render evidence.

## Scope

The fixture, cable shapes and slowed sound marker are authored teaching references. The edge-on card is a reference missing-return trial; actual echoes depend on room and target conditions. The chassis is explicitly unpowered and manually placed, not autonomously driven. Observations and learner notes are local, not server records or automatic assessment.

The final dist folder is rebuilt. Temporary preview is stopped after verification; development remains on port 5190. No AWS deployment is included. The overall 211-guide goal remains active.
