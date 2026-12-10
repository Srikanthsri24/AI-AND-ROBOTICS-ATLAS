# Contactless gesture-controlled lamp — directory80

Status: released directory80 sixth workshop. The registry now contains118 of the frozen150 Phase1 projects;32Phase1 workshops and61Phase2 guides remain. All six public stages use the same lamp geometry, matched kit references and host-tested Arduino source. The overall211-guide goal remains active.

## Component and optical foundation

The project has its own card base, slotted support foot, two separate support webs/strips, hollow bored shade, removable diffuser, three white LEDs with separately selectable leads, three formed220Ω limiters, four molded3mm optical housings, two mounting rails, actual mounting bores/fixings, prepared pigtail adapters, source-layout Uno and170-contact mini board. The original local Adafruit2167 pair photo informed the molded housing form; dimensions are authored nominal teaching geometry, not a factory CAD certification. Standard Uno/breadboard component geometry is reused; the whole workbench is specific to this lamp.

Native desktop and390px checks pass178 described physical owners /1130 retained nontext geometries. A narrow actual card mesh blocks left or right separately; a broad one blocks both. Moving the left receiver sideways misaligns only that path. Finite ray endpoints come from the retained sphere surfaces and transformed optical axes, not UI phase flags. The model treats solids/apertures nominally; it does not solve infrared photometry.

The support foot contains two actual rectangular slots. Native source-mesh raycasts find open slot centers and solid rims; each support web meets its own horizontal strip with zero gap and4.5mm overlap along the joint. The strips meet the top-cap edges while avoiding the six LED-lead bores. This corrects a gap found during visual review.

Desktop andphone actual pointer clicks on the optical lens, an LED anode and Uno D2 select the intended source owner, tint that actual geometry and retain the original mesh/geometry objects. The source Uno palette uses`#b78be8`; the authored lamp parts use`#bd95f4`. A first test expected the latter on the Uno too; it was corrected to the shared source's actual palette, with the exact pointer/owner check retained. Both browser jobs exited0 and explicitly closed.

Captures: `evidence/gesture-lamp-kit-desktop.png`, `evidence/gesture-lamp-kit-phone.png`. Fixture: `/scripts/fixtures/gesture-lamp.html`. The fixture explicitly remains unpowered; no LED current or firmware completion is fabricated.

## Controller and connection plan

`gesture-lamp-program.ts` matches the physical sketch's unarmed startup: both paths must stay clear70ms. Ordered interruption within650ms changes exactly one of four PWM levels0/85/170/255, with bounded levels. Simultaneous and incomplete gestures do not change brightness. uint32 timer rollover, power/known-input faults and independent branch currents are covered. Browser known-open-circuit stopping remains distinct from the behavior of a physically floating input.

`gesture-lamp-connections.ts` defines23 distinct leads, three independent220Ω limiters, seven Uno connections, ten sensor-adapter connections and six prepared LED tails. All physical contacts/holes are unique, including fixed resistor legs. Column2 A–E supplies four optical housings; column3 distributes ground through two explicit bridges to the right pair and the LED returns. No imaginary continuous mini-board power rails are used.

`gesture-lamp-circuit.ts` tests connectivity from supplied observations. Every lead opening affects its intended branch; each LED needs its own resistor and return. These tests prove the intended circuit graph, **not** yet the existence of rendered wiring or observed metal contact.

Nine focused tests pass across program, connections and continuous card-pose plans. The pose plans cross, lift, return and lower continuously. The broad card approaches above the paths and lowers across both together; it does not teleport laterally through both receivers. Native playback verifies the resulting actual scene trace: left-to-right `00→10→00→01→00`, reverse `00→01→00→10→00`, broad `00→11→00`, hold `00→10→00` lasting over650ms. The four trials used88/88/100/88 measured frames, had no scene teleports or page errors, and passed with teaching rays enabled. The browser explicitly closed.

## Release verification

The cable-support review and public integration are complete for this project, as recorded below. The initial foundation/harness/assembly sections are historical development evidence. The current public release is the six-stage guide, not the initial unpowered fixture.

## Rendered harness and receiver mounts (2026-12-10)

The receiver preview now has actual paired capsule slots with 8 mm travel, hollow pedestals and separate bored underside clamp nuts. Native top-plate-only raycasts found open screw centers at offsets 0, 4 and 8 mm, solid plate rims, and zero nut-to-underside gaps on both mounts. This replaces the previously documented circular-hole preview limitation.

The workbench has 23 rendered individual leads, 46 ends (30 male removable, 10 female removable and six prepared solder tails), three independently observed fixed resistors, and 299 described owners / 1460 retained nontext geometries before the later USB/worksheet addition. Source Uno fork leaves, mini-board instanced springs, female clips and actual adapter rods determine engagement. Actual jacket/core rings join the crimp ends. Fixed solder joints remain distinct from removable plugs. Enclosed prepared sensor pigtail bonds are nominally intact.

Native `inspect-gesture-lamp-harness.cjs` passed every one of the 40 removable-end withdrawals and reseats: each withdrawal removed its own lead's conductivity, leaving 22/23, and every reseat restored 46 seated ends and 23 conducting leads. Eight millimetres of receiver alignment travel preserved the electrical contacts while misaligning only that optical path. An actual pointer click on the exposed female metal selected and tinted the intended contact; sliding its grip aside preserved conductivity. All retained geometry identities survived the checks. No page errors; browser explicitly closed, exit0.

The project-specific baked settled routes match the exact current port fingerprint. The offline planner and actual native retained tube-ring envelope check both reported no faults or pair proximity findings across 8740 jacket segments. This checks settled wire-to-wire clearance, not fixed-hardware clearance, dynamic swept motion, gravity, stress or a manufacturer certification. The final ground-feed refinement reserves all other settled routes before solving its approach.

Eleven focused CPU tests pass. The first strict-equality withdrawal assertion encountered 11.999999999999998 mm from floating-point subtraction; it now uses a 1e-9 mm tolerance while retaining the exact contact-family counts and fixed-tail rejection. Incremental TypeScript verification passed after the harness and after the initial USB/runtime addition. The full public build command's earlier type-check was stopped for duration; the standalone Vite upload build succeeded. These checks do not release this private candidate.

The private powered extension is now under native verification. USB, upload and light output must not be claimed verified until its recorded native audit passes. Public registration remains unchanged at117.


## Observed USB, controller and three-LED output

The programming computer and 500 mm factory cable now use this lamp's Uno transform and a project-specific exterior service route. The computer feet stay on the bench. The shared real USB-A/B component geometry is reused, not a shared whole-project model. Uno contacts are exposed as four separate owners, selectable in their actual geometry. The first powered audit timed out because those source contact owners had not been enabled; the source board's contact-level mapping was enabled, and the rerun passed. No power flag was substituted for that failure.

Native `inspect-gesture-lamp-powered.cjs` passed all eight actual USB contact interfaces, intact retained jacket endpoints, host enable and contact-gated teaching upload. Actual animated card motion produced levels1,2,1 for brighter/brighter/dimmer, while broad and timeout trials preserved level1. Each level1 branch carried nominal3.030303 mA and level2 carried6.060606 mA. Disconnecting one actual anode plug extinguished only its LED branch. Disconnecting USB removed all currents; fitting it again restarted the stored sketch at level0 after its clear-path startup. No page errors; exit0 and explicit browser close.

The lamp has three individual white LED meshes, a removable emissive diffuser and three current-driven downlights illuminating a paper worksheet. Light appearance uses a nominal illustrative scale, not a lux measurement. Following screenshot review the display light scale was increased and a lamp-only framing control was added; the final presentation audit separately checks that version.

The exact downloadable `gesture-lamp.ino` uses Arduino C++ on Uno R3, D2/D3 `INPUT_PULLUP`, PWM D5/D6/D9, three separate220Ω resistors and115200 baud. No extra library is needed. Instructions distinguish the frontend teaching upload from programming a physical board with Arduino IDE. The actual downloadable source compiles through the host C++ stub and matches the independently unit-tested frontend controller across1519 ordered/invalid/bounded/rollover input samples. Fourteen focused tests pass, including25 asymmetric USB fit poses preserving500mm cable length. The physical sketch cannot diagnose a floating/open input the same way the browser's known-connection observer can; that distinction remains explicit.


Final presentation audit passed on1440px and390px: downloaded bytes exactly match the host-tested Arduino source, actual animated swipe drives the final light scale, the worksheet's actual surface can be clicked and highlighted onphone, and no horizontal overflow or page errors occurred. Screenshot review caught that framing only the base clipped the lamp head; framing now targets the complete `gl80-bench` group without tinting the entire base. The corrected presentation rerun passed and explicitly closed, exit0. Final incremental TypeScript check passed. Captures: `evidence/gesture-lamp-lit-closeup.png`, `evidence/gesture-lamp-powered-phone.png`.

This remains a private powered candidate, not a completed public workshop. Assembly coaching, cable-support/visual review and public guide-stage alignment remain required. Registered count117 is unchanged; no AWS deployment or new public dist release is claimed.


## Retained 51-step assembly workshop

The private fixture now supports `?assembly=1`:51 project-specific steps for the base, bored supports, source Uno, retainers, mini board, slotted stand, separate webs/strips/shade, three prepared LED-and-tail units, diffuser, rails, four optical housings, separate bolts/underside nuts, three formed limiters,23individual leads, worksheet/card and final inspection. Each step explains why, how and what to check. Bolts descend on their own axes; nuts rise separately through the hollow underside. Prepared soldered tails move with their LED, while their far breadboard plugs stay withdrawn until the named wiring step. The retained jacket and crimp geometry moves with each actual endpoint.

Assembly keeps USB disconnected and the controller disabled. Per-step gates require the expected actual seated-end count, conducting-lead count and independent resistor contacts, as well as settled placement/missing-object checks. The sidebar shows a compact live inspection during assembly; runtime controls appear after final inspection. Selecting a previous assembly step from the powered bench animates both USB plugs fully out before changing component poses.

The first native audit exposed a frame-order error at the first wire: geometry was observed before its updated travel had been applied, producing0conducting leads instead of1. The clock/withdrawal update now runs at−.45, connector/tube updates at−.3, assembly module transforms at−.25 and observations at−.15. This preserves receiver transforms after the hardware update and observes the same-frame fitted metal. The failed audit closed explicitly; the full corrected audit was rerun.

Corrected `inspect-gesture-lamp-assembly.cjs` passed all51 stages at start/midpoint/finish, with no missing or misplaced targets. It observed the expected individual conductivities through all23wires, ending at46seated ends,23conducting leads and3connected limiters. All initial nontext mesh and geometry identities were retained. The completed assembly then passed actual USB/contact-gated upload and an animated swipe that illuminated all three LEDs. Back-stepping kept the model at the final stage until the physical plug motions completed their disconnect; only then did it return to the requested assembly pose. No page errors; exit0 and explicit browser close.

Seventeen focused CPU tests pass, including a gate regression that rejects a missing limiter, an unseated wire, wrong contact counts and misplaced components. Incremental TypeScript check passed. These observations establish nominal authored fit and modeled metal contact, not torque, adhesive cure, structural loading or dynamic cable clearance. The wire-support/visual review and all public-guide-stage alignment remain required before registration. Phone natural-motion/pointer verification is recorded separately when complete.


The final assembly layout places the model first, with a compact current-step caption and instructions alongside it ondesktop; instructions flow after the model onphone. Completing the final inspection collapses the checklist and exposes the runtime controls. This resolves the earlier layout that pushed the viewer beneath the entire coaching section.

Current390px `inspect-gesture-lamp-assembly-phone.cjs` passed natural UI-driven placement, pause with actual elapsed time and matrices frozen across subsequent rendered frames, resume to observed fit, and an actual pointer click/tint on the paused support mesh. It then naturally fitted the first full jumper, observed1conducting lead/8seated ends/3limiters, accepted the per-step gate, and kept USB locked. No page errors or horizontal overflow; exit0 with explicit close. The full51-stage geometry audit preceded this final DOM-only relocation; a separate desktop layout/powered/back-navigation audit checks the relocated controls.


The relocated1440px layout audit passed with the viewer beginning above500px from the page top. It verified final checklist collapse, actual complete contacts, enabled USB/upload controls, an animated powered swipe, opening the completed checklist, and the connected-to-assembly back transition. It had no page errors or overflow and explicitly closed with exit0. Captures and logs are in `evidence/gesture-lamp-assembly-first-step.png`, `evidence/gesture-lamp-assembly-current-layout.png`, `evidence/gesture-lamp-assembly-phone-wire.png`, and the matching `.txt` audit records. Registered workshop count remains117; directory80 is not yet published.


## Matched kit, supported harness and public release

Eight distinct1800×1350 local PNGs are rendered from the actual geometry: source-layout Uno, four molded optical housings/adapters, three LED/resistor sets, prepared structure,170-contact mini board,23-lead routed set, USB/computer and full cover. The six component inspectors filter the same physical owners rather than substitute generic primitives. The LED/resistor kits are separated for identification; all other poses follow the workshop. Actual pointer selection, material highlight and retained geometries passed for all six component groups; the optional routed view exposes all23lead owners. Instanced spring framing uses actual instance bounds; inspection can lift the board shell or expose a crimp grip. No unknown physical owners were found in capture. The photo API declares optional source/product fields for compatibility with the existing gallery; an initial TypeScript union error was fixed without changing the rendered assets.

Two prepared slotted cable guides now support the six vertical LED tails behind the rear stand web. Their flanges meet the actual web with zero gap. Native rays passed through all six intended center paths and hit the solid rims.165 actual retained jacket-vertex samples per guide passed through the physical capsule slots without a plate hit. The added guides are placed at assembly step9; final23-lead/46-end contact checks and both clear optical paths still pass. The structure/cover references were recaptured to include the guides. This validates those settled guide clearances, not gravity, stress or every swept cable/body clearance.

The finished demo uses the same observed USB/contact/upload and actual card/optical controller as the workshop. Six observed actions produce levels1,2,1,1,1,0: brighter, brighter, dimmer, simultaneous-ignore, timeout-ignore, dimmer-to-off. A check requires one new matching controller event, rearmed inputs and all three expected independent currents. Native playback passed all six, then replayed through a fresh disconnect/connect/upload and stopped with zero currents. It does not advance green checks from an animation counter.

The public overview uses the matched cover; components show seven local references across six readiness cards. Assembly provides the selected real component in3D alongside its2D reference and the exact named connection table. Program & test provides board/tool/language steps, timing/PWM explanations and the exact host-tested sketch. The old generic lamp scene and old separately implemented swipe controller were removed; the public demo and sixth workshop share the current model. The public downloadable `contactless_study_lamp.ino` is byte-identical to the tested source.

Normal public1440px navigation passed all six stages, readiness buttons, all seven component images, actual optical-part pointer selection/highlight, code download byte equality, Play/actual USB/upload/gesture/Stop, final workshop gate23leads/46ends/3limiters and390px workshop/back routing with no overflow or page errors. A separate production5191 smoke test passed two Play/Stop cycles through the bundled controller and actual mesh contacts, plus exact code download. Both browsers explicitly closed with exit0.

Final checks:19focused tests pass; final incremental TypeScript check exit0; Vite production build exit0 with the existing large-chunk advisory. The refreshed `dist` folder includes this release. No AWS configuration or deployment was performed. Registry:118unique workshop IDs; nextPhase1 project is directory81, Four-Slot Coin-Operated Cola Vending Machine.
