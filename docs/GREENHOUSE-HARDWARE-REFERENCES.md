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
