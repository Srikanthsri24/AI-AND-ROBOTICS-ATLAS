# Headlight harness continuation notes

Historical authoring notes with the current checkpoint below. These notes are not release evidence.

The connection plan in `headlight-connections.ts` has 25 leads: 12 factory-prepared sensor/LED tails with one removable breadboard end, plus 13 jumpers with two removable ends. All 38 removable ends are male contacts because both the Uno and breadboard have female spring sockets. Do not use female Dupont grips on bare round component legs. The 12 component ends need visible permanent solder/core joints and heat-shrink sleeves attached to their actual formed leads.

## Actual prepared-tail endpoints

Derive these from the rendered lead tube endpoint and its world matrix; the numbers below are authoring references only.

- Roof sensor: x=28±1.27, y=64, z=0; tail axis down. Its body is at y=72 and the two leads pass through the actual roof bores. The rear cabin wall now has two real 4 mm wire-pass holes; thread the prepared male grips through before seating the roof. Suggested wall crossing: x=−5, y=50, z=±8. Keep the source model/image/assembly in agreement.
- Forward sensor: x=100, y=52±1.27, z=0; tail axis −X. Route behind the hood then around the cabin at |z|=65, above the bonnet, without crossing the cabin panels.
- Each LED: x=111, y=33∓1.27, z=lampZ±2; tail axis follows the actual bent lead tangent (−3,0,±2), normalized. The cathode uses local side−1 and anode side+1. These tails start below the bonnet top and above the deck. Route them around the cabin side before crossing its front wall. The four current lanes per side use |z|=56.1/57.4/58.7/60, jacket radius≈0.45 mm, with independently authored bend corridors. The bonnet side-wall inner face is |z|=62; the cabin side-wall outer face is |z|=46.

For left-side tails returning to the right-rear breadboard, go through the open gap x≈−25 between the cabin rear wall and Uno front edge, rather than through the board. Author distinct routes, then test actual jackets against the actual panels, connectors and one another. Do not certify routing from these reference lanes alone.

## Connector and spring geometry

`LineHarnessConnector` supplies the retained male contact/grip family and prepared solder/sleeve family. Resolve every endpoint to this project’s own port and connection explanation. Its male contact has a 0.64 mm square shaft and a 0.5 mm tapered tip; grip/boot/jacket references must remain connected during fitting.

The source Uno header leaves have 0.2 mm thickness and rest at x=±0.375 relative to the socket, giving a 0.55 mm gap. As a male tip enters, deflect the actual leaf meshes to a maximum 0.64 mm gap, then observe engagement from actual metal. The source leaf names remain `room-uno-socket-<pin>-leaf-<side>` inside the namespaced `hl-uno-socket-<pin>` owner. Do not change the common Uno factory for this project. Use its wrapper/ref.

The mini-board leaf gap is 0.44 mm at rest. Its fixed resistor leads already open their own gaps to 0.50 mm and the override legs use the source matched-switch profile. Compose the future removable-end cone profile with those fixed contacts; do not overwrite occupied fixed holes. A square male shaft needs a 0.64 mm gap. The current native check independently verifies all 12 fixed resistor tips and their rendered gaps.

The current body is a stationary lighting demonstrator with unpowered display wheels. Preserve this scope. The working demo should request actual virtual illumination/source positions and a held override, then wait for observed circuit/program/LED response. It must not write fake output modes or advance solely because a timer elapsed. The packaged Arduino sketch uses exclusive low/high pairs, A0/A1 hysteresis, a 900 ms clear-road recovery and momentary D2 override. Physical flashing/pairing is separate from the standalone local exercise.

## Implemented settled-routing checkpoint

The private harness has all25 prepared leads and50 actual ends. Two rear-panel bores are modeled. The sensor corridors and lamp lanes enter an open rear bay; the headlight-specific offline router reserves every endpoint/prefix before routing each separate lead. Its JSON is tied to a fingerprint of these precise ports/corridors. The private fixture rejects stale port data rather than silently showing a mismatched route.

The first diagnostic exposed31 jacket proximity pairs; the corrected model has none in the settled tube-ring-envelope check. Fixed-car surface checking also reports no proximity findings. This does not cover moving-wire clearance, jacket strain/bend radius, solid interior containment, connector housings or assembly threading. Those remain separate work, as do powered behavior, calibration, USB/upload and guide/image alignment. See smart-headlights-workshop.md for exact counts and scope.
