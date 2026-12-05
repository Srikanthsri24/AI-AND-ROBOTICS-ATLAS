# Solar tracker controller checkpoint

Private directory-60 work; not a released sixth-stage workshop.

The controller reuses the retained Arduino UNO-TH Rev3e PCB layout (`src/data/uno-r3-board-layout.json`, original CAD hash `599de43d9f8a0e1474564f75c732b474fee696529cf7f0cb38ab2511b51261f3`, CC BY-SA 4.0 attribution in the artifact). PCB outline, copper, component placements, 32 socket coordinates and four 3.2 mm mounting bores come from that source. Component heights, socket interiors and fasteners are educational envelopes, not manufacturer mechanical CAD.

`TrackerUno.tsx` places the board datum at [95,8.8,85] mm. The PCB bottom is 8 mm and top 9.6 mm above the bench. Four insulating posts have 3 mm outer radius, 1.2 mm bore and 8 mm height. Screw shafts have 1 mm radius, ending at PCB top; bored heads begin at 9.6 mm. Both ICSP headers retain their source rotations (R270 and R180). The 32 female sockets have top height 18.1 mm and real open cavities; no single solid block substitutes for the header row.

The inspector contains 43 physical owners: eleven board/support groups and 32 individual sockets. The redundant whole-header owner is omitted from the menu because its children already own every selectable surface. Project descriptions explicitly cover A0–A3 TL/TR/BL/BR, D9 pan, D10 tilt, A4/A5 weather, duplicate SDA/SCL, USB-fed sensor 5 V, common reference and separate servo positive.

Verification:

- Three `solar-tracker-uno.test.mjs` tests pass: all source socket/support coordinates, ICSP rotations, six nominal-length controller-wire curves through 16 independent end poses, vertical plug tangents, and circuit admission with individual disconnected leads, missing head connection or USB off.
- `inspect-tracker-uno.cjs` ray-clicks all 43 real physical owners, checks purple material highlighting and nontrivial explanations, at 1300 and 390 px; no page errors.
- `inspect-tracker-uno-geometry.cjs` confirms all 32 actual socket openings and contact-top heights, source placement, and open PCB/support bores for all four mounts, at both widths. Desktop screenshot reviewed.
- Focused strict TypeScript passes for controller, private fixture and new logic-wire renderer.

Evidence: `/tmp/tracker-uno-unit.log`, `/tmp/tracker-uno-types.log`, `/tmp/tracker-logic-types.log`, `/tmp/tracker-uno-native.log`, `/tmp/tracker-uno-geometry.log`, `/tmp/tracker-uno-{1300,390}.png`.

The six logic leads have data and a renderer, but no completed integrated fitting screen or native motion/clearance verification yet. Four ADC leads and sensor 5 V have prepared 200 mm insulated spans; ground has 150 mm. Their fitted 401-point sampled check showed a minimum 1.64 mm jacket gap. This is preliminary sampled evidence only. Uno plug contact requires withdrawal below 1.7 mm and breadboard below 2.5 mm, based on the authored male-pin/female-contact envelopes; actual rendered overlap needs its next native check. The readiness graph requires USB, supply, ground, the matching ADC lead and matching prepared head/divider path; it never connects servo positive.

Remaining: integrate the six leads with the existing detailed mechanism, head, tether and divider; check actual click/highlight, contact overlap, pause/undo and hardware/interwire clearance. Then add SHT31 wiring, rated separate servo distribution, USB/programming, source-sketch tracking/weather trials, saved assembly and full six-stage release verification. Published workshop count remains 105/150; the 61 Phase 2 guides remain unpublished.
