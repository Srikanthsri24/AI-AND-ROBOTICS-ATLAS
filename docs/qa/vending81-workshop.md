# Four-slot coin-operated cola vending machine — directory81

Status: private foundation, **not registered or released**. The public directory81 guide and old demo remain unchanged. The registry remains118 of150 Phase1 workshops;32 Phase1 and61 Phase2 guides remain. This work does not complete the overall211-guide goal.

## Authored mechanical kit

The project-specific cabinet has separate side, back, top and cut front profiles, a removable clear display window, four slotted inclined lanes, five slotted dividers, a shared collection shelf and retaining lip. Eight lightweight dummy cans have separate bodies, wrappers, rims and end geometry. Four separate two-stop rockers carry front/rear stops, bored hubs and detailed standard micro-servo components. Actual bored carriers and washers meet the servo flanges without nominal gaps. This is authored teaching geometry, not manufacturer CAD or a structural/friction certification.

Native source-mesh raycasts verify both floor openings in each lane, solid slot rims, all five divider tongue slots, carrier/flange and washer/head fits. Four optional bored output shafts clear their retaining screw shafts; the standard servo's default output geometry remains unchanged for other projects. Extrusion options now have stable identities, so the same retained meshes/geometries survive selection and pose changes rather than being reconstructed on every rerender.

Can motion reads the actual rendered stop rectangles and optional obstruction, the actual ramp edge, pickup floor and front lip. Small integration steps approximate rolling/drop/tray motion. Native checks release exactly one can from each lane and retain the next one; an actual extra block prevents departure even with the rocker in its release pose. No elapsed animation timer declares a delivered can. The fixture's explicit reload resets its physical inventory; power loss in the eventual workshop must not silently respawn cans.

## Optical foundation

The side-mounted washer guide contains a bored classroom washer, two support ledges and two optical housings. The token optical path crosses the washer's solid rim away from its centre hole. A second pair faces through the actual cabinet wall holes across the common pickup path. The lens orientations and finite ray endpoints are read from the retained source meshes. Moving a receiver sideways changes only that optical path; a request flag does not stand in for interrupted light.

The molded 3mm optical form and nominal range were checked against [Adafruit product2167](https://www.adafruit.com/product/2167). The authored package and ray model do not certify real photometric performance. Native tests verify a single continuous washer interruption, clear rest positions, and a released can crossing the shared path. These are **unpowered geometric ray checks**, not completed sensor wiring or firmware-driven vending.

## Controller and physical code

The pure controller debounces all six active-low inputs, including busy buttons, with18ms qualification. Startup-held inputs do not count as new edges. It implements prices1/2/2/3, capped classroom credit, two initial software-stock units per lane,650ms release commands,220ms return settling and1600ms chute-confirmation timeout. Only a timely debounced chute event can authorize accounting. Timeout locks while retaining credit and stock. Known browser contact faults are explicitly distinct from what a physical INPUT_PULLUP can diagnose.

The private candidate Arduino source uses the same return interval, timely confirmation boundary and continuously updated button debouncers. Host-compiled exact-source parity passes2425 samples across all four lanes, two sales/empty lane, held busy buttons, insufficient credit, jams and uint32 rollover, plus random inputs. The released public download is deliberately unchanged until the matched electrical workshop is complete.

## Planned wiring graph

The private wiring plan now assigns37 leads and74 distinct physical ends, including two real ground-tie bridges on a170-contact mini board. The optical units use Uno-derived5V; four servo motors use the independent supply through separate copper distribution adapters. The revised plan removes servo motor current from the mini-board ties. One low-current bridge joins the servo return adapter to the Uno reference. Their positive rails stay separate while their returns share the signal reference. Two graph tests require each opened lead to remove an intended path and confirm that a servo command cannot substitute for its missing motor supply. This proves only the planned graph; rendered routing, physical contacts and live circuit observation remain pending.

## Reproducible checks

- `node --test tests/vending81-program.test.mjs tests/vending81-mechanics.test.mjs tests/vending81-sketch.test.mjs tests/vending81-connections.test.mjs`:10 focused tests (controller5, mechanics2, exact C++1, planned wiring2).
- `scripts/inspect-vending81-mechanics.cjs`: actual inventory, aperture/rim rays, flange/washer fits, four pilot bores, four one-can releases, physical obstruction and retained geometry. Browser exits and explicitly closes.
- `scripts/inspect-vending81-optics.cjs`: finite lens alignment/misalignment, washer passage, actual can passage and390px actual-stop pointer click/tint/visible label/no overflow. Browser exits and explicitly closes.
- Fixture: `http://127.0.0.1:5190/scripts/fixtures/vending81.html`.

Final foundation checks:10 focused tests pass; full TypeScript exits0 after the lens rotation and wiring-array corrections; both native jobs exit0 and explicitly close their browsers. Evidence is stored in `evidence/vending81-*`. The initial geometry-retention assertion exposed unstable inline extrusion options, corrected with retained option objects. Type checking also caught lens rotation incorrectly attached to geometry rather than its mesh; the corrected actual lens poses and displacement behavior pass the native optical checks. The initial wiring-plan test caught an unflattened lane array; the original38-lead version passed, then the revised37-lead / separate-distribution plan passed all10 focused tests.

## Real selection switches

Four project-specific tactile switches now occupy the front-frame apertures. Each has a separate bored adapter PCB, hollow casing, bonded support spacers, two separate fixed terminal/contact poles, a moving conductive disc and a cap/stem. The actual disc-to-contact surface gaps are0.5mm at rest and nominally zero when pressed. The observation also requires contact overlap, rather than accepting a displaced disc solely because its axial coordinate matches. Spring return is represented kinematically, not as a mechanical fatigue/load simulation.

Native checks verify eight real PCB holes and their solid rims, all four independent closure/release states, and pressing the actual cap with a pointer. Releasing outside the part or losing window focus releases the preview. The whole part list is accessible through a labelled selector;390px layout has no overflow or page errors. The switches remain an unpowered contact preview until their physical leads are fitted and observed. Evidence: `evidence/vending81-buttons-native.txt`.

## Controller wing and separate distribution

A controller wing now meets the cabinet base edge and supports the retained source-layout Uno on four bored posts/pads with separate screws, the170-contact logic mini board on its adhesive pad, two separate six-pin copper distribution adapters, and a prepared sealed regulated5V classroom source. The source represents ideal internal regulation/current limiting, not simulated mains circuitry. Its two output terminals have actual bored insulating housings and individual metal posts. A selectable sliding actuator changes the source switch pose; voltage/current behavior is not yet integrated with the vending controller.

The first electrical native run failed to initialize because the mini-board part catalog is a Map; iteration was corrected to its values. The corrected job exits0 and explicitly closes:258 described owners /1666 meshes, four PCB-hole/post axes and bearing fits, twelve real distribution roof apertures with solid rims and pin-to-copper joins, actual source-actuator pointer operation, retained geometry and390px actual UnoD2 pointer/tint/visible label/no overflow. Later harness work extends this same rig and its inventory.

Seven bench leads and fourteen removable contact ends are now rendered as retained flexible jacket/copper tubes and actual male/female Dupont contacts. They connect Uno logic feed/return, the two mini-board return bridges, independent source outputs and the common signal reference. Thirty device-side leads remain pending. The observer reads actual drawn buffers, pin/leaf overlap, spring-to-tie joins, distribution-strip bearing and conductor-to-cable endpoints; construction travel is not contact evidence. All fourteen bench ends passed actual withdrawal/reseating, with each opening removing only its own lead while the retained flexible copper/jacket ends continued to meet the moved connector. The full sweep job then timed out on an additional test that tried to move a spring position that the animation rewrites every frame. The corrected focused job deforms the actual spring geometry instead: the observer rejects the displaced metal, recovers on restoration, rejects a removed copper draw range, retains the original meshes/geometries and closes successfully. It also verifies1820 settled tube-ring envelopes with no proximity pairs. These are seven fitted bench leads, not the complete37-lead harness.

A separate final layout job exits0 and explicitly closes: all1820 settled jacket-segment boxes clear1661 visible fixed-hardware mesh boxes; both output insulators have real open bores with solid rims; at390px a real exposed female leaf can be clicked after clearing selection, highlighted and labelled, and its grip can be replaced with all fourteen ends seated. The exposed grip now persists independently of selection until explicitly replaced. This avoids hiding the intended metal target when the selection is cleared. There is no dynamic/swept hardware-clearance or whole-machine circuit claim. Final full TypeScript exits0; all10 focused controller/mechanical/C++/revised-graph tests pass.

Evidence: `evidence/vending81-electrical-*`, `evidence/vending81-rig-harness-*`, `evidence/vending81-rig-layout-native.txt`, `evidence/vending81-female-contact-phone.png`. The original full-sweep evidence includes its later test timeout; only the corrected focused and final layout jobs are claimed as complete passing jobs.

## Required before public release

Finish the device-side pigtails and30 remaining physical leads/contacts, verify routing/clearance and the full common return; connect actual powered servo motion and both receiver signals to the controller; connect the four verified real button contacts and implement retained assembly stages; add contact-gated USB/upload and exact public code/download; make matched component references and all five guide stages; implement a clear observed working story/replay/Stop; verify public desktop/phone routing and production output. Keep directory81 unregistered until these are complete.
