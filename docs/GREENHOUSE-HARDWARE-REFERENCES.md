# Smart greenhouse hardware reconstruction

These models support directory-37, which remains unregistered until its complete assembly and operating lesson pass verification. The completed-workshop total is 85/150.

## Soil probe

- Manufacturer product: https://www.dfrobot.com/product-1385.html
- Manufacturer specification: https://wiki.dfrobot.com/sen0193/
- Manufacturer schematic, SEN0193 V1.0: https://dfimg.dfrobot.com/wiki/17627/SEN0193_capacitive-soil-moisture-sensor_schematics_1.0.pdf

The product specifies a 98 × 23 mm probe and PH2.0-3P interface. The schematic assigns J1.1 to GND, J1.2 to VCC and J1.3 to analog output; it identifies the TLC555 oscillator, XC6206P302 regulator, diode and supporting component values. The complete schematic page was rendered and visually reviewed. Component population positions, PCB outline detail, thickness and connector envelope are authored reconstructions, not manufacturer PCB or 3D CAD. Match a real part's cable key and labels before wiring. The 60 mm removable insertion mark is an explicit workshop aid, not a factory reference line.

The electrode remains covered. The model does not depict bare resistive forks or exposed decorative electrode spirals as the sensing surface. The upper electronics remain outside the inserted blade region.

## Air-temperature sensor

- Analog Devices TMP35/TMP36/TMP37 Rev. H: https://www.analog.com/media/en/technical-documentation/data-sheets/TMP35_36_37.pdf
- Manufacturer-authored Rev. F copy hosted by Arduino: https://www.arduino.cc/documents/datasheets/TEMP-TMP35_36_37.pdf

Rev. F pages 1 and 18 were rendered and visually reviewed for the bottom-view pin assignment and TO-92 outline. Rev. H's pin configuration was cross-checked. The authored model presents its flat face toward +Z, with leads down: −X pin 1 is +VS, centre pin 2 is VOUT and +X pin 3 is GND. The greenhouse signal destination is A1, separate from soil A0. Nominal lead pitch is 1.27 mm; the selected lead length is 12.7 mm. Rendered package dimensions, including the authored bevel, are checked against the published package ranges. This is educational geometry, not a manufacturer 3D CAD or fit certificate.

## Verification scope

Three focused data/pin-role checks and targeted strict TypeScript pass. `scripts/inspect-greenhouse-sensors.cjs` verifies every one of the 26 selectable physical owners, actual-pointer selection, actual material highlighting, attached labels and the corresponding explanation. It also checks the probe PCB/header-floor openings, separated contacts, TMP36 lead centres and package envelope, plus desktop/390 px layout. The private fixture allows separately inspecting the long soil probe and the small temperature package without altering their physical proportions.

The enclosure, guarded fan, pump, two driver paths, external wiring, sources, assembled physical poses, calibration interface, dashboard and complete working demo still require integration and verification before workshop publication.

## Exhaust fan

- Component reference already used in the guide: https://www.adafruit.com/product/3368

The product specifies a 5 V brushless fan with a 30 × 30 × 8 mm envelope and 80 mm leads. The internal blade/stator geometry, mounting pitch, service-loop shape, two-position connector, guard and fastening set are authored reconstructions. They are not manufacturer mating CAD or a certified finger guard. Blade pitch varies along the authored blade; motion is deliberately displayed in slow motion rather than presented as measured RPM. The fixed rear motor support, label and leads do not rotate with the hub/blades.

The two lead curves each retain their nominal length and stay separate. The rotor's measured radial envelope remains inside the frame aperture and its front remains behind the guard. Four bored mounting stacks support the guard on hollow sleeves. A selected blade's actual surface anchor follows its motion; pausing retains the phase and fixed cable position. Guard removal is disabled during the inspection playback, and playback is disabled with the inspection guard removed. This application rule is not a real electrical guard switch.

## Separate MOSFET drivers

Both loads use separate instances of the purchased Adafruit STEMMA MOSFET board already reconstructed for the crane. The retained Eagle layout and hardware attribution remain in `public/licenses/adafruit-mosfet-driver.txt`.

The renderer now accepts optional part-ID and highlight-colour settings; the original crane settings remain its defaults. New pump/fan instances have independent owner IDs, supply indicators and command indicators. Pump explanations identify D5; fan explanations identify D6. Each instance has ten selectable component groups. The native check compares geometry buffers and board-local transforms with the default crane instance, checks all 30 labelled groups across the three boards, and tests independent signal/supply LED emission. This is a component compatibility check; the greenhouse fitting/session must still supply real connection and source validity.

## Pump and watering transport

Pump reference: https://www.adafruit.com/product/3910. Published figures are 5–6 V, approximately 500 mA, up to 100 mL/min, 27.8 mm motor diameter, 66.8 mm overall length, 50 mm mounting pitch with 3.7 mm holes, and nominal 3.5 mm ID / 5 mm OD tubing. The product includes barbed couplers. The retained pump reconstruction uses these envelopes; its three-roller teaching cutaway is authored rather than manufacturer internal CAD.

The pump renderer accepts an optional owner prefix; its original `tap-` default and geometry are preserved. The greenhouse uses distinct `greenhouse-` IDs. Both external hoses terminate against a 2 mm union collar below the pump leads. Authored hollow shafts extend inside the silicone; small barb interference represents the elastic tubing fit, not a certified connector CAD tolerance. The raised bracket has a motor clearance opening and two flange mounting bores. An open reservoir bridge locates the submerged intake; a separate stand supports the outlet above either receiver.

`greenhouse-fluid.ts` retains ordered air/water segments, a fixed nominal pipe capacity, a measured-example 1 mL/s displacement rate, explicit airborne drops, residual reservoir water below the intake, and separate pot/cup/tray/overflow inventories. It conserves water through priming, source-off settling and receiver changes. It is a classroom plug-flow transport model, not CFD or a pump performance guarantee. Internal pinch deformation is displayed separately; the transport capacity is not recalculated from each compressed mesh. Example pot retention (60 mL) and drainage (0.4 mL/s) are authored scenario values, not measured soil properties. Delivery does not alter the probe ADC automatically.

The plumbing renderer shows open hollow hoses and unions, a pot with a bottom drain and raised feet, a graduated receiver with a closed floor, visible water levels and transported water fronts. The receiving position derives from the fluid state's receiver choice. Moving a receiver requires pump OFF and no airborne water. This private fixture switches between prepared receiver poses; the full greenhouse still needs its ordered assembly and receiver-transfer animation, electrical circuit/source validation, calibration and program/demo integration before publication.

Six transport tests cover priming, delayed delivery, OFF settling, air intake, partition invariance, receiver retention and bounded collection/overflow. Four existing peristaltic geometry tests pass. Targeted strict TypeScript and the private native plumbing inspection pass: 19 plumbing owners plus 11 pump owners receive actual mesh picks, material highlights, surface labels and explanations, including water surfaces once filled. The clicked roller anchor follows physical rotation. Desktop and 390 px layouts pass. Endpoint sampling is clamped to the real hose curve to prevent floating-point overshoot at a fully filled line.

The retained tap pump also passed its original native check after prefix support: all 11 default-ID parts remain selectable/highlighted, including the closed cover, and the selected roller surface label still follows rotation. Actual rendered greenhouse ray checks prove the motor bracket clearance, both union lumens, reservoir guide bore and pot drain remain open; the calibration cup floor remains closed, the 30 owner IDs are distinct, and the rendered reservoir height agrees with its volume.

## Wiring-dependent operation core

`greenhouse-circuit.ts` defines 21 removable conductor connections, four distinct five-contact breadboard strips, shield-to-Uno continuity when seated, driver VIN/OUT+ continuity, and separate signal/reference/supply/output checks for each load. Sensor supply, ground and analog paths must all connect. The separate load-positive strip is never joined to the sensor-positive strip; a common negative conductor supplies the signal reference. Its fitted-wire set and connector seating must eventually come from verified physical assembly, not a synthetic ready button.

`greenhouse-operation.ts` advances the existing sketch-matched controller and water transport together in canonical 1 ms steps. Only a commanded load with valid supply, signal, common reference and both output leads accumulates powered time. Load disconnection does not restart the Uno pulse, erase physical water or invent a fresh priming state. USB loss resets the controller while physical water and falling drops persist. Fan phase is a slow-motion explanatory display rather than measured RPM.

Six focused operation tests pass, including individual removal of every defined conductor, absent sources/program, unseated shield, immediate zero-time power loss, an exact 1,400 ms powered pulse, reconnecting during the existing pulse, and 30,000 ms partition invariance with conserved water. Targeted strict TypeScript passes. This proves the operation core, not 3D contact placement: board mounting, all 21 external conductor geometries/endpoints, source mating, enclosure, calibration and production workshop integration remain unfinished.

## Combined mechanical layout checkpoint

`GreenhouseBench` combines the purchased-board reconstructions, sensors, guarded fan and watering bench with an authored clear enclosure. The Uno/shield, two drivers and mini breadboard occupy the dry left side. The probe is placed at `[135,33,45]` mm: its 60 mm reference mark meets the actual soil surface at Y=93 mm. Rendered lower PCB vertices retain a minimum 2.8763 mm radial clearance from the tapered pot's inner wall. Upper electronics remain above soil. The TMP36 has a separate rear support clip; its leads still need their individually insulated harness.

The enclosure has separate left/right/rear/roof panels, a real hose-entry bore, low fresh-air slots, an upper rear aperture/screen and an internal fan cradle. The cradle supports the fixed fan frame rather than its rotor or pigtails. It is deliberately separated from the rear wall to clear the fixed wiring; this is not a sealed or measured-flow duct. The front has two separate service tracks. The left pane translates 96 mm behind the right pane; their actual faces retain 1.5 mm separation. Its recessed finger opening has no projecting handle to catch the other pane.

The Uno PCB centre is Y=30 mm and shield PCB bottom is Y=43.6 mm. This clears the main ICSP plastic body and provides measurable six-pin engagement. Native inspection verifies all 32 lower/upper header axes and all six main ICSP pin centres, plus a continuous metal path through each of the 38 contact sets. The greenhouse opts into extended stacking-socket springs and a crossbar in the Uno renderer. The original default socket geometry remains unchanged; a separate hidden legacy instance verifies all 32 original three-metal-piece sockets and their original 2 mm spring / 2.5 mm stem heights. ICSP socket springs on the greenhouse shield now meet the actual reconstructed 0.55 mm male pins. These are authored nominal contacts with small elastic mating allowances, not manufacturer-certified connector tolerances.

Four hollow bottom supports and upper spacers retain the controller stack. Native geometry checks verify the shaft/head, washer/head and washer/shield seating planes. One shield mounting centre differs from the Uno CAD by 0.127 mm; the retained shaft fits within both 3.2 mm clearance bores. The driver supports use each board's two actual mounting holes. The mini board remains a 170-contact model with separate five-contact clips.

`scripts/inspect-greenhouse-bench.cjs` passes all 18 new enclosure/support/breadboard owner selections, actual material highlighting, attached surface labels and explanations, moving-pane anchor displacement, real open wall bores, rendered probe clearance, all 38 header/ICSP contact sets, original default socket checks, screw seating and desktop/390 px layout. The adjusted watering bench also re-passes its 30-part native inspection. Twelve fluid/operation data checks and targeted strict TypeScript pass.

### Receiver fitting verification

The pot staging pad is at `[-10,18,185]`, the stowed cup at `[-120,17,185]`, and the outlet support post is at X=195 mm. `greenhouse-receiver-fitting.ts` defines twelve distinct carrying actions with instructions explaining why the cup or plant takes each route. The cup clears the tray, exits through the left service passage and is raised outside the cabinet before passing over the staged plant. The pot is lifted to base Y=31 mm so its feet clear the tray rim, passes through X=76, moves behind the watering crossbar at Z=30, centres at X=125, then rests at Y=18. Soil, stems and leaves stay with the pot. The outlet remains fixed above the receiving area.

The delivery hose now follows the rear and right sides instead of passing across the plant-entry corridor. Five hollow retaining clips and their brackets support this route. The authored nominal line volume is 10.7588 mL (intake 3.1517, pump/joins 1.4474, outlet 6.1598). Calibration must visibly prime this line before counting collected water; at the 1 mL/s example flow the first 1,400 ms watering pulse cannot deliver water to the receiver. The transport tests and native inspection derive their priming interval from this actual route capacity.

`inspect-greenhouse-receiver.cjs` passes 795 rendered placements across the twelve actions, with at most 2 mm translation between samples. Actual triangle/solid checks cover nine cup meshes and 42 plant/pot meshes against 2,123 fixed physical meshes and each other. Fixed-obstacle geometry references, position-buffer versions, instance-matrix versions, parent identities and world matrices are checked before reusing their bounds, so a changed obstacle cannot silently disappear from the inspection. The paths clear the tray rim, frame/panes, hose and retaining brackets. This is bounded rendered sampling, not a proof of every continuous intermediate point.

The full twelve-step browser playback reaches its final placement; the software-rendered inspection takes about 41 seconds. A performance revision retains the detailed bench and changes the two receiver transforms instead of rebuilding the full hardware on each animation frame. Both actual cup and pot picks and moving surface anchors pass. Motion is applied before the label frame callback; the rendered target is checked against the current clicked surface point. Pause retains progress exactly. Playback, the progress slider and reset are unavailable with the service pane closed; the pane cannot close on an occupied doorway. Desktop/390 px layout and the 31-owner watering-bench regression, including the five open retainer passages, pass. Twelve fluid/operation tests and targeted strict TypeScript pass.

This fixture is assembly-path inspection with both sources OFF, no airborne drops and the probe not fitted. Its progress slider is inspection replay, not an earned learner calibration/fitting record. The complete source/connection session and production UI must still supply those conditions and commit the receiver state only after the fitting sequence. Directory-37 remains unregistered and excluded from completed counts.

### Probe insertion checkpoint

`greenhouse-probe-fitting.ts` now defines seven actions. The loose probe enters the open left passage at a 30-degree carrying angle with tip positions `[76,151,185]` to `[76,151,60]`, moves sideways to `[135,151,60]` above the hose, reduces its angle to 12 degrees inside the compartment, lowers to `[135,103,60]`, approaches `[135,103,45]`, enters the soil to `[135,33,45]`, and gently straightens below the watering bar. Carrying above the hose avoids a collision that a low sideways transfer would cause. The cable remains disconnected during insertion.

The authored pot and receiver wall profiles now explicitly close their hollow revolved cross-sections. The added closing faces join existing floor/rim material rather than filling the hollow interior or drain. This prevents an open lip from being incorrectly treated as a solid cavity during containment checks. The watering bench's 31-owner native regression passes after this geometry correction, including the open pot drain and closed cup floor.

The probe path passes 285 rendered placements with a conservative maximum 2 mm translation/rotation surface displacement between samples (using a 110 mm rotation radius). Soil contact is intentional; the pot walls, foliage, hose, brackets, frame/panes and other physical hardware remain collision obstacles. Every non-blade upper component remains above Y=106.4346 mm, at least 13.4346 mm above the Y=93 mm soil surface. Native checks prove the final tip `[135,33,45]`, vertical orientation and depth-mark/soil-plane coincidence.

All 22 physical soil-probe owner IDs match the explanation records and pass actual pointer selection, material highlighting and attached labels while the loose probe is visible. A separate native check clicks R4 in the assembled pose, rotates the retained probe mesh, and verifies that its surface anchor moves while the rendered target has zero measured world-position error. The target is intentionally small for these miniature components. Seven-step playback completes in about 24.4 seconds in the software-rendered browser; exact pause retention, occupied-doorway closure prevention, closed-pane motion guards, desktop/390 px layout and targeted strict TypeScript pass. These inspections use prepared source-OFF states and do not earn learner calibration or wiring records.

### Prepared soil-probe harness checkpoint

`GreenhouseSoilHarness` adds a project-specific three-contact cable housing, asymmetric alignment rib, individual spring contacts/crimps, copper conductors, black/red/yellow insulated leads, hollow male-end grips and a separate rubber wall grommet. The upper sensor entry is centred at Y=150, Z=-20 mm through the left panel; the existing lower hose entry is unchanged. J1.1 ground connects to B6, J1.2 sensor supply to B3, and J1.3 analog output to shield A0. These are three separate electrical paths. The mini board now carries an Atlas workshop coordinate legend, rather than implying a manufacturer-supplied printed legend.

This is an authored **prepared 600 mm classroom harness**, not a claim about the cable bundled with SEN0193 or certified connector tolerances. Its three parallel paths pass through the grommet and have distinct dry-side service loops. Each path retains 600 mm length while either end is fitted. The spring and conductor mating allowances are nominal reconstructions. Separate contact overlap and fully seated state are retained: a partially inserted conductor can touch metal before it is fully seated.

Two focused tests pass, including 33 routed states with closest-segment checks between all three jackets. Native inspection passes 17 rendered fitting poses, checking actual mating-metal depths/transverse engagement, keyed-housing clearance, lead length, copper-to-crimp and copper-to-jumper continuity, and cable clearance against the fixed bench and grommet. The wrong housing orientation is blocked by the actual key geometry. All 12 harness owners pass real pointer selection, material highlighting and attached explanations. The selected jumper label follows its moving surface with zero measured target error. Full four-action replay completes in about 21 seconds in the software-rendered browser, with final metal seating checked after playback, exact pause retention, closed-pane motion guards and 390 px layout. Fixed a cross-root completion race by stopping only after the final connector pose is rendered, rather than alongside the pending cursor update. Targeted strict TypeScript passes.

The fixture deliberately starts **pre-threaded**, with the probe already positioned and sources disconnected. It does not prove feeding the individual jumper ends through the wall, earn learner assembly records, or operate the complete greenhouse. Threading, physical source/network connectors, the other circuit wires, calibration and full production integration remain pending. Directory-37 is still private and the completed count remains 85/150.

### Fitting completion safeguard regression

The same render-before-stop safeguard now applies to the earlier receiver and probe inspections. No path or physical geometry changed. UI regressions pass the complete 12-action receiver replay (about 41.6 seconds), all 22 probe-part selections and seven-action probe replay (about 24.2 seconds), exact pause retention, moving labels, pane/doorway guards, final placement and 390 px layouts. Targeted strict TypeScript passes for both fixtures. These results complement the earlier physical path sweeps; they do not replace those sweeps or certify full greenhouse completion.

### Prepared temperature-pigtail checkpoint

`GreenhouseTemperatureHarness` shows the TMP36's original 1.27 mm lead spacing with three separately prepared conductor joints and individual oval insulating sleeves. Three standard 2.54 mm jumper housings would not fit side by side on those legs. In this authored classroom pigtail, each copper tail sits alongside its own leg; the solder fillet bridges their nominal 0.005 mm separation. The outer sleeves remain separate. The classroom part is supplied prepared: the learner does not perform soldering in this workshop. The inspection cutaway removes sleeve rendering to reveal the joints; it does not animate pulling a shrunken sleeve off the joint or earn an assembly record.

The insulated paths are authored 800 mm segments, with additional metal within the prepared joint and jumper termination, not a manufacturer-bundled accessory or a certified harness. TMP36 pin 1 (+VS/red) connects to C3, pin 2 (VOUT/blue) to shield A1, and pin 3 (GND/black) to C6. The soil leads remain in B3, A0 and B6. Separate B/C holes share the appropriate five-contact clips; the two analog inputs stay separate. The temperature cable has a dedicated rubber-lined wall bore at Y=150, Z=-40 mm, 20 mm behind the soil-cable entry. The lower hose bore remains unchanged.

Two focused temperature tests pass for length/endpoints and conductor clearance through 13 fitting states, including separation from all three fitted soil leads. The two soil-harness tests also pass after exporting the unchanged transported-offset curve helper. Native inspection passes 13 rendered fitting poses: actual end/spring overlap and transverse engagement, copper continuity at both terminations, rendered segment length within 0.2 mm, and cable clearance against the actual bench, soil harness and wall grommet. The prepared-joint check measures actual leg/core/fillet overlap and absence of contact with the other sensor pins. This is bounded sampled placement evidence, not a certificate for every continuous intermediate point or real solder quality.

All 13 temperature owners pass actual pointer picking, material highlighting, attached labels and explanations. The male-end label names its destination (C3, C6 or shield A1). The inspection prefers an elevated terminal view to make the board connection clearer. The selected signal-end label follows a 6 mm fitting displacement with zero measured target error. Full three-action replay reaches final rendered contact seating in about 14.2 seconds in the software-rendered browser; replay, exact pause, closed-pane controls, desktop/390 px layouts and targeted strict TypeScript pass. A separate flexible-wire test clicks the actual blue jacket near its moving end, retains the clicked mesh and triangle coordinates while its geometry changes, and measures 10.7513 mm surface motion with zero measured label-target error. Separate close-ups of the prepared joint, sleeve and seated A1 end were reviewed. Memoizing the stationary soil harness prevents rebuilding its geometry during temperature fitting, while retaining actual per-lead motion in its own inspection.

**Still private and incomplete:** this inspection starts with the temperature harness prepared and pre-threaded, and both sources disconnected. It does not prove threading, source mating, the remaining 15 external circuit conductors or the complete operating lesson. The current sensor service-loop paths are authored inspection shapes, not gravity or restraint simulations. Their tall unsupported arches need tidy, supported final cable dressing before the complete workshop meets the approved visual standard. Keep directory-37 unregistered and the total at 85/150.

### Supported cable-dressing revision (private inspection)

The `?loom=1` harness inspections replace the earlier unsupported tall arches with a dry backboard, six fixed hollow cable drums, entry combs, paired service-bend guides and separate output eyelets. Each conductor has two fixed wraps; fitting movement changes a short hanging bend between supported straight landings instead of stretching the conductor or abruptly rewinding a drum. The route is authored, not a gravity simulation. The Atlas purple support kit is an additional classroom assembly, not a manufacturer accessory.

| Prepared conductor | Route-cut insulated length |
| --- | ---: |
| Soil supply | 1230 mm |
| Soil ground | 1210 mm |
| Soil analog signal | 1080 mm |
| Temperature supply | 1350 mm |
| Temperature ground | 1310 mm |
| Temperature analog signal | 1150 mm |

These lengths supersede the legacy 600/800 mm inspection harnesses for the supported layout. Every cut length remains fixed during fitting. The six spool front flanges have open spokes so the real wound jacket remains visible. Separate shafts, rear nuts and washers seat against the actual panel and flange faces. The panel rests on the foot ledges with 0.2 mm clearance on each side of its slots. Four anchor fasteners pass through actual stand-foot bores; paired service supports prevent the short hanging bends from floating in space.

Twenty focused routing/intersection tests pass, including all six wires checked against themselves and each other through 29 fitting states, fixed cut lengths, two retained wraps and smooth service-bend changes. Native hardware inspection passes all six panel bores, four stand-foot bores, twelve service-guide passages, seating planes and six front-flange windows. Positive material-control rays distinguish genuine openings from missing parts. The actual outer wire jacket is visible through each spool window. Targeted strict TypeScript passes.

The supported temperature replay passes thirteen rendered contact/continuity/length/clearance poses, all 41 actual part selections with highlighting and attached explanations, full three-action playback, final metal seating, pause, moving-terminal labels, pane guards and phone layout. The matching soil replay also passes all seventeen rendered fitting poses, twelve actual part picks/highlights/labels, asymmetric key rejection, complete four-action playback, final metal seating, exact pause, moving-terminal labels, pane guards and phone layout. The independent actual-pointer deforming-wire check retains the selected blue jacket mesh and triangle through reshaping, measuring 10.7520 mm surface motion and zero label-target error.

Both inspections start with prepared, pre-threaded leads and disconnected sources. They do not yet teach installing/threading the support kit, earn ordered learner records or complete the greenhouse. Keep directory-37 private and the total at 85/150.

### Sensor supply and common-reference jumpers (private inspection)

Three further conductors now have separate copper cores, insulated paths, hollow grips and exposed male pins. Shield 5 V connects to E3 on the sensor supply clip; shield GND-P1 connects to E6 on the sensor ground clip. The D6-to-D13 breadboard bridge joins only the two negative clips (these are board row/column coordinates, not Uno digital pin names). The separate positive load clip remains unconnected to Uno 5 V. Six ordered fitting actions handle each end independently with both sources disconnected.

The supply and sensor-return leads are authored prepared 140 mm jumpers; the common-reference jumper is 80 mm. Their lengths stay fixed while their ends move. The paths approach E3/E6 from a different side than the fitted sensor leads, and the common-reference service bend bows toward the front of the dry board. These are nominal authored cable shapes, not an elastic or gravity solver. Three focused tests pass: lengths and actual terminal endpoints through 25 states; correspondence with the real circuit graph and the effect of removing each reference; and geometric separation from the six fitted sensor conductors and other jumpers through all 25 states. Targeted strict TypeScript passes. Native inspection passes all 25 rendered fitting poses for wire clearance against the actual bench, loom and fitted harnesses, actual six pin/spring contacts and constant rendered length. All nine conductor/end owners pass actual pointer picks, highlights and attached labels. The full six-action replay, exact pause, final contact seating and desktop/390 px layout pass. Breadboard destination labels explicitly identify the board so D6/D13 are not mistaken for Uno digital pins.

This inspection is an intermediate source-OFF wiring lesson. It neither completes the remaining twelve external conductors nor proves USB, load-source or Ethernet mating. The production workshop is still private and unregistered.

### Separate pump and fan input harnesses (private inspection)

Each MOSFET driver now has its own authored prepared three-position housing, upper orientation rib, three separate spring contacts/copper tails, insulated conductors and male jumper ends. The ground, V+ and SIG positions match the existing driver model's input pins. The pair of spring jaws engages the matching male pin; the individual channels keep them apart. Neither input harness is the separate two-position motor output connector. These are nominal classroom reconstructions, not certified connector CAD or a claim about a retail cable bundle.

| Harness conductor | Destination | Prepared insulated length |
| --- | --- | ---: |
| Pump return | Breadboard B13, load-negative clip | 160 mm |
| Pump V+ | Breadboard B10, separate load-positive clip | 190 mm |
| Pump SIG | Shield D5 | 190 mm |
| Fan return | Breadboard C13, load-negative clip | 100 mm |
| Fan V+ | Breadboard E10, separate load-positive clip | 100 mm |
| Fan SIG | Shield D6 | 140 mm |

The existing common-negative jumper joins the negative clips at breadboard D6/D13. It never joins load positive to sensor 5 V. The plug moves straight along its input axis; each destination end then fits separately, making eight ordered actions across the two harnesses. Distinct dry-side approaches and a short fan-out at each plug retain conductor separation. The cut lengths remain constant as the ends move. These are authored flex paths, not gravity or strain simulations.

Two focused tests pass: fixed cut lengths/endpoints/terminal assignments and separate jackets through 33 fitting states against the nine previously fitted sensor/reference conductors and the other five driver leads. Targeted strict TypeScript passes. Native verification passes all 33 rendered fitting poses for actual cable/bench/other-harness clearance, keyed housing clearance, measured male-pin/spring engagement and constant rendered cut length. All 22 housing/key/contact/jacket/end owners pass real pointer selection, material highlighting and attached labels. Complete eight-action replay, exact pause, final contact seating and desktop/390 px layout pass. Reviewed the shield-end close-up; both command leads enter their separately labelled D5/D6 sockets.

The inspection keeps both sources disconnected and begins with sensor/reference wiring fitted. Output leads, regulated source connections, actual threading/dressing assembly and the complete operating workshop remain unfinished. Keep directory-37 hidden and the total at 85/150.

### Pump output leads and release mechanism (private inspection)

Two further prepared conductors now connect the rear pump motor tabs to its own driver OUT+ and OUT−. Each has a hollow insulating motor-tab receptacle, separate upper/lower spring leaves, copper tail, insulated jacket and 8 mm stripped driver end. The positive insulated route is 360 mm; the switched-return route is 350 mm. These are authored classroom cut lengths and nominal receptacle/connector envelopes, not manufacturer-bundled leads or certified connector CAD.

Four actions fit the positive receptacle, positive output, return receptacle and return output. Straight approach sections keep the tab and stripped-end axes aligned. Joined Bézier sections retain tangent directions through the dry-side bends. The revised paths avoid the support stand and existing fan/input wiring. Both lengths stay fixed as the two ends move independently.

The source tab has 3.4 mm nominal axial spring engagement when seated. The stripped driver section rests on the original lower output contact. An additional authored retaining leaf joins the existing upper contact and grips the copper when closed. The actual orange release button depresses and the leaf lifts during insertion, then both return at seating. The common driver renderer accepts this optional press state; its omitted/zero state preserves the previous board geometry. Sensor/input fixtures do not open their output buttons.

Two focused tests pass 17 route states for fixed lengths, terminal axes and jacket separation from all fifteen previously fitted conductors and the other pump wire. Targeted strict TypeScript passes. Native verification passes all 17 rendered fitting poses for actual wire/support/insulator clearance, contact depth, copper continuity, release-button position and open/closed spring engagement. Both final motor-tab and lower driver contacts have 3.4 mm axial overlap; the actual retaining spring contacts the seated copper and clears it while open. All ten wire/receptacle/contact/bare-end/spring owners pass actual pointer picks, highlighting and labels. Full four-action replay, exact pause, final contact seating and desktop/390 px layout pass. The rendered driver-contact close-up was reviewed. No complete-workshop count is earned by this intermediate inspection.

Both sources remain disconnected. The fan output pair, independent load-supply leads, source/network mating, full threading/dressing lesson, calibration/program/operation integration and production verification remain pending.

### Fan output adapter, wall entry and supported leads (private inspection)

The fan now uses an authored prepared two-position right-angle adapter. Its two separate male contacts align with the existing recessed fan contacts; red remains positive and black remains the switched return. The 6 mm insertion travel fully clears the contacts when unplugged. The moulded right-angle exits stay within the enclosure instead of consuming the remaining space toward the right panel. Internal copper tails join the separate 610 mm insulated leads. The exposed driver ends are 8 mm prepared copper sections. This is a matching nominal classroom adapter, not manufacturer-supplied connector CAD or a generic compatibility claim.

Both jackets pass through a dedicated rubber-lined left-wall bore at Y=190, Z=-70 mm. A gradual dry-side rise reaches separate guide passages, with the two service bends on different Z planes. Fixed cut lengths are retained as the shared adapter and two output ends fit. A support bridge rests on the rear portion of the pump bracket's right upright: its foot and the upright have two real aligned pilot passages. The foot avoids the rear mounting plate; its post, bar and guide arms have actual seating faces. Separate washers, heads, shafts and nominal thread geometry retain it. The source inspection starts with these supports and the pre-threaded cable installed; it does not yet earn those assembly records.

The positive end goes to the fan driver's OUT+, and the return goes to OUT−. D6 stays on the separate three-wire input. The actual orange release depresses and its retaining leaf lifts during each end insertion, then closes at seating. Optional fan press state leaves other fixtures' omitted/zero button geometry unchanged.

Two focused tests pass all thirteen fitting states for fixed length, real wall/guide centre paths and separation from all seventeen earlier conductors and the other fan wire. Targeted strict TypeScript passes. Native hardware checks pass the wall, grommet, guide, foot, upright-pilot and adapter-pin passages, positive material controls beside them, and the foot/post/bar/guide/washer/head seating faces. Native fitting checks pass thirteen rendered positions for actual body/wire clearance against the bench, all other harnesses and new supports, direct contact depths, copper continuity, polarity separation, and release-button/spring movement. The seated fan contacts have 4.8 mm axial engagement; both lower driver contacts have 3.4 mm engagement. All fourteen owners pass actual pointer picks, physical highlighting and surface labels. Full three-action replay, exact pause, final seating and desktop/390 px layouts pass. The actual retaining-leaf/copper close-up and support overview were reviewed. The baseline plumbing regression also passes all 31 actual part picks/highlights/labels, open hose/retainer/union/drain passages, rotor/priming labels, retained receiver-water state, source-OFF state and phone layout after the upright's pilot-bore change.

The remaining external circuit conductors are the two independent load-supply leads. USB/load/Ethernet source mating, complete threading/dressing/build records, calibration/program/operation UI and production verification still remain. Directory-37 stays private and the count stays 85/150.

### Remaining complete workshop integration

Roof/panel fastening details, sensor-harness threading, integration of the supported cable dressing, reference jumpers and driver input harnesses, physical USB/network source mating and ordered integration of the now-authored 21 external conductors, the complete assembly/calibration/program/operating UI and final production-route checks remain pending. Integrate the verified receiver and probe motions into that ordered workflow with actual connection/source conditions. Preserve physical water through source/sketch resets and receiver placement; delivery must not instantly overwrite the soil ADC. Directory-37 remains unregistered and excluded from completed counts until these remaining requirements pass.


### Load-supply development checkpoint — private, verification in progress

The authored sealed 5 V / 2 A example source connects through a centre-positive barrel pair to separate clamp terminals. Red and black fixed-length leads fit the breadboard load strips at A10 and A13, independently of the sensor-positive strip. This is nominal classroom geometry, not manufacturer connector CAD. Screw release, prepared male ends, copper continuity, a strain-relieved cord and independent source/board fitting states are represented. No internal mains parts are exposed.

Three focused tests pass routing, cut lengths, separation from the nineteen existing conductors and the boot end-face joint versus real intrusion. Targeted strict TypeScript and the initial rendered clearance/contact/length pose pass. Full native pose, pointer and replay checks are in progress; do not treat this checkpoint as completed physical assembly or an operational greenhouse. Directory-37 remains unregistered, with the completed total at 85/150.


### Load-supply verification result and fitted-circuit integration

The full native inspection now passes all 21 quarter-stage poses: actual rendered body/insulator/wire clearance, retained cord/feed lengths, source screw opening/closing, individual board spring overlap, copper continuity and isolated centre-positive barrel engagement. Seated A10/A13 contacts have 3 mm axial overlap; positive and negative barrel contacts each have 7 mm. The boot end-face regression uses the exact rendered tube bands and distinguishes a shared face from a real 0.2 mm intrusion. All twenty actual owners pass pointer selection, physical highlighting and attached labels. Full five-action playback, exact pause/resume, final seating and 390 px layout pass. Desktop contact and phone screenshots were reviewed. These checks cover the private fitting fixture, not a complete production lesson.

All 21 external conductors now have private fitting inspections. The typed fitted-circuit adapter consumes those same seven harness states. It requires fully retained endpoints rather than first metal contact, handles shared plugs and gates the load supply on barrel seating. Six focused integration tests and strict TypeScript pass; the combined operation/controller/integration suite passes eighteen tests, including real motor gating after connection removal and downloadable sketch parity. Physical USB/Ethernet mating, ordered installation/threading/build records, roof/panel fastening, calibration/program/operation UI and final production verification remain pending. Keep directory-37 hidden and the completed total at 85/150.


### USB programming computer and cable — private checkpoint

The greenhouse now has a positioned laptop and dry worktop extension beside the main base. USB-B uses the actual Uno X2 face; USB-A mates with the computer's open four-contact tongue. The two hollow shields, supported contact inserts, moulded grips and strain reliefs are separate clickable owners. The authored laptop and nominal connector geometry are educational models, not manufacturer CAD. A 210 mm insulated data cable retains its cut length throughout independent fitting. The host end disengages axially before lifting clear. The fixture leaves both sources OFF and does not claim an upload to physical hardware.

Ten focused USB/circuit tests and strict TypeScript pass. Native inspection passes nine cable-clearance poses against the full bench and prior harnesses, all eight seated contact pairs, twelve actual owner picks/highlights/labels, two-action replay, exact pause/resume and 390 px layout. Desktop and phone renders were reviewed. The source adapter uses the actual two plug withdrawals; an enabled host switch cannot power or operate the Uno through a partly fitted cable. Plug-body/insulator clearance, withdrawn-contact isolation, actual Ethernet mating and complete programming/operation UI remain to verify/integrate. This is still private development; the completed count remains 85/150.
