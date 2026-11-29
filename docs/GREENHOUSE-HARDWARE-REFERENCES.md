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
