# Solar tracker sensing head — prepared teaching kit

The head is an authored classroom assembly, not a vendor PCB. It uses four 5 mm CdS-style cells, two interlocking 20 mm card shade strips, an insulating carrier with thirteen real holes, and a five-contact downward header. The four 10 kΩ return resistors belong on the fixed breadboard, not this moving head.

## Orientation and horn indexing

Follow the actual TL/A0, TR/A1, BL/A2 and BR/A3 marks. The printed TOP edge is beside TL/TR. In local model coordinates TOP is +Z; with the working kit's 35° horn indexing, brighter TOP cells cause the unchanged sketch's positive tilt command to move the panel toward the lamp. A forward-facing lamp workspace avoids the reversed azimuth response that an unindexed, backwards-facing head can produce. The private original mechanical inspection still uses zero indexing to inspect the kit shape.

The working indexed physical range is 0–70° for the sketch's 55–125° tilt commands. Pan commands remain 45–135°. Source envelope dimensions remain unchanged, including a 67 mm zero-tilt platform top. An expanded-range review exposed a clash not covered by the earlier ±35° fit study. The authored pivot/carrier/ear envelopes are revised, rather than hiding the intersection or shrinking the sketch's limits. These are teaching envelopes, not manufacturer fabrication CAD. The revised authored pivot is at 55 mm; its platform top is 12 mm above it. The original payload study coordinates are translated by `trackerMechanics.payloadOffset` (−8 mm), so the head and panel attach to the corrected carrier without changing their internal wiring geometry. The narrower authored mounting ears fit below the platform; the carrier clears the pan case through the expanded range.

## Prepared wiring

A bare common supply bus joins two left and two right supply branches. One red feed joins that bus to the 5 V header. Four separately coloured sense links join the other CdS legs to their own TL/TR/BL/BR contacts. This is ten prepared links in total. The electrical graph does not treat the CdS resistances or the future fixed 10 kΩ resistors as zero-ohm wires. Opening a prepared feed/branch/sense link affects its actual graph nodes; signal contacts remain independent.

Core ends are exposed before the solder fillets. The jacket paths use bounded quadratic corners, not splines that overshoot the carrier. Different routing levels clear crossings, and the paths go around the actual header housings. The two lightweight supporting rails sit under the backing on thin adhesive films; their feet hold the sensor carrier above them.

## Optical teaching model

The six finite card volumes match the two rendered half-slot shapes. Thirteen sample points on each active cell area trace toward a common directional lamp. The same world direction positions the scene light. The code transforms that direction through the actual pan/tilt orientation and indexed horn before testing shadows.

The illustrative CdS curve uses 10 kΩ at normalized full illumination, a 1 MΩ dark clamp and a small ambient term; it is not a measured part or lux calibration. Ideal ADC predictions use the real divider relationship `1023 × 10k / (10k + CdS resistance)`. Predictions assume the still-to-be-built fixed returns and power path; the private fixture clearly says it is not a powered circuit.

Do not promise an arbitrary angular accuracy from balanced readings. The sketch stops when each pair difference is within 36 counts. Near a vertical lamp, azimuth is weakly observable; finite cell area, the shade geometry and ADC response also create an angular dead zone. Tests therefore check actual sign, error reduction, deadband and improving normal alignment, rather than inventing an exact pan angle.

Begin with the lamp centred, then move it gradually. A large off-axis cold start can shade three cells so heavily that their average is below DARK=140 even with one bright cell. The unchanged sketch correctly holds in this case; centring the lamp restores acquisition. Weather readings remain independent of steering.

## Release boundary

The sensing-head inspection is private development. The fixed breadboard/resistors, Uno and servo distribution, actual moving tether, guided mechanical/electrical assembly, programming/power gates, persisted workshop, trials, narrated demo and compiled public six-stage release remain required. Do not register directory-60 until those are complete.
