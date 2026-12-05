# Solar tracker fixed divider subassembly

This prepared breadboard is one part of directory-60, not a finished or powered workshop. The moving head/tether, Uno, weather connections, servo distribution and USB stages still need their full integration.

## Real placement and separate nodes

The 400-contact board uses the existing drilled 83 × 55 mm classroom board, with a tracker-specific origin and contact identifiers. Its stock holes, two independent five-contact banks and four separate rails remain intact. The new optional CPU glyph setting is enabled only by this tracker wrapper; existing callers keep the previous default.

| Cell | Head input hole | Later Uno ADC hole | 10 kΩ leads | Return-wire hole | Front return rail slot |
| --- | --- | --- | --- | --- | --- |
| TL / A0 | B4 | E4 | D4, G4 | J4 | 2 |
| TR / A1 | B11 | E11 | D11, G11 | J11 | 8 |
| BL / A2 | B18 | E18 | D18, G18 | J18 | 14 |
| BR / A3 | B25 | E25 | D25, G25 | J25 | 20 |

Rail slots above are zero-based source indices, not printed breadboard column numbers. B1/E1 are reserved for the head/Uno 5 V feed. They are not joined to the four sensor-input strips or the return rail in this subassembly.

Each beige axial body has brown/black/orange/gold bands: nominal 10 kΩ ±5%. The formed leads and end caps are actual meshes; they enter the specified openings on opposite sides of the trench. The resistor is non-polarized. Return wires use distinct holes on the lower strips and four separate rail openings.

The passive graph treats the resistors as finite 10 kΩ elements, not wires. With everything fitted, each ADC strip has a nominal 10 kΩ path to the return bus, and two different input strips have a 20 kΩ path through that bus. The later Uno ground feed is still absent. These are computed nominal paths, not measurements from a powered circuit.

## Twelve actual fitting actions

The first four actions lower the individual resistors. The next eight seat the two actual tips of each prepared return wire. Pause retains the current clock/pose; undo lifts the last tip or resistor before removing it from the available component list. Future pieces are hidden and their mesh raycasts reject selection while hidden.

Tinned leads start at Y=6 mm when fitted. The authored spring contacts extend to Y=8.5 mm, so electrical overlap begins before the final target pose is reached. The progress counter still waits for complete seating. Contact changes refresh the visible return-path cards during motion; they are not derived from the completed-step count. The unpowered lesson never invents ADC readings or applies a voltage merely because a stripe is red or blue.

## Wire geometry and material ownership

Each return uses a 35 mm insulated centreline plus two 5.2 mm bare tails. A quadratic service bow changes its rise to preserve the insulated length while either endpoint moves. An analytic arc-length integral and bounded bisection determine the bow; the renderer updates persistent tube position/normal buffers with a fixed index buffer. It does not replace the wire with a straight stretching line.

The two bare tips, their insulating sleeves and each jacket have separate explained owners. Each tip aligns with its actual hole. The jacket remains above the plastic, and the sleeves have real inner bores. The cutaway reveals the independent metal strips under the shell and disables picking on the transparent plastic; normal shell inspection restores its actual surface picking.

## Verification scope

The retained scripts check actual geometry, not only pose targets: native fitting checks use the metal-tip bounding boxes and a real rail spring instance; rendered centreline rings recover the cable endpoints and length; all 400 top-shell holes are ray-tested; actual surface clicks verify all 31 owners. The metal-strip caption anchors to a rendered instance, and wire captions anchor to their curve centre rather than an empty bounding-box centre.

Geometry is an authored teaching envelope. Spring compression, friction, resistor tolerance variation and manufacturing certification are not simulated. The nominal circuit topology, insertion direction, contact admission and inspected mesh relationships are the verified scope.
