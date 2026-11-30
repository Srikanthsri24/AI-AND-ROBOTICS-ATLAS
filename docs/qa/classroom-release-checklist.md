# Classroom workshop release gate

Directory-50 remains private. Public Phase 1 workshops: 96/150; 54 pending. Phase 2: 61 unpublished. Preserve the original 211-guide objective.

Verified source checkpoints:

- Corrected complete two-section cable coverage, explicit range assembly order and fixed-length VCC sensor lead. All 29 runtime/circuit/geometry tests pass; focused strict TypeScript passes.
- Native desktop actual eighteen-step assembly plus fitted and sampled moving-body clearance: fifteen cables, 81 poses each, against actual other native mesh triangles. Search-band/sampling limits are in classroom-body-clearance.json.
- Full current-source 390×844 Chrome regression: all 111 unique actual owner selections/highlights/labels; all eighteen fits; both USB supplies and moving surface labels; fixed cord lengths from actual tube ring centres; switch/LED; 25/60 cm measurements; visible edge-on target timeout and recovery; manual route; twenty used breadboard openings; support seating; downloaded observation report with all eighteen steps and learner notes; navigation retention; interrupted fitting departure; reset; no page errors or horizontal overflow. Range-lane phone render visually reviewed.
- Unchanged classroom_switch.ino and classroom_range.ino compile in a strict C++17 host harness. Executed setup/loop checks cover pull-up/output pins and both switch states; TRIG HIGH → 10 µs → LOW, ECHO pulseIn HIGH with 12,000 µs timeout, serial 115200, 250 ms pause, durations 0/1/1458/3499/12000/12001 and reference output parity. This checks the downloadable source's reference behavior, not AVR binary timing or physical hardware.

Before release:

- Integrate ClassroomWorkshop lazily only into the sixth classroom guide stage; keep the existing five authored stages and standalone frontend behavior. Remove private labeling for release.
- Run full project TypeScript and production build after integration.
- Independently check the compiled six-stage application on desktop and phone, including actual guide downloads. Feed the downloaded sketches through scripts/check-classroom-sketches.cjs.
- Audit the original frozen cohort/inventory; only record 97/150 when the workshop passes the integrated release gates. No AWS deployment is included in these local checkpoints.
