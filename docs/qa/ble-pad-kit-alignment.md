# Directory78 kit alignment — development reference

The current five-stage guide still describes one general breadboard set and an optional cardboard controller face. Its old `BleGamepadDemo` uses a compact approximate pad and a separate tiled game. These must be aligned with the actual tabletop workshop before release. This document records the target kit; it does not mark that alignment complete.

## Exact workshop kit

| Part | Quantity | Role in this build |
| --- | ---: | --- |
| Original ESP32-DevKitC V4 / ESP32-WROOM-32E,38contacts |1|Six input pins, internal pull-ups and BLE HID sketch |
|170-contact mini breadboard |6|One control each;17columns, separate A–E/F–J ties |
|Prepared four-leg6mm tactile switch |6|Legs formed for E11/E13/F11/F13 on the supplied grid |
|Prepared nonconductive tabletop base |1|Authored300×240×2mm reference |
|Insulating PCB-edge ledge/fence |2|Support at PCB underside17.2mm; outside fences leave headers clear |
|Labelled button extension |6|Four directions and A/B; fitted after wiring |
|Prepared labelled cover |1|Authored1.5mm reference with six control openings and board/USB window |
|Cover support |4|22mm nominal spacer height |
|Cover retainer |4|Nominal placement through matching cover/support bores |
|Prepared female–male lead |7|Six GPIO inputs plus one common GND feed |
|Prepared male–male lead |5|Return daisy chain between the mini boards |
|USB-A to Micro-B data cable |1|Computer power and sketch upload; the authored jacket is220mm |
|Programming computer |1|Local sketch preparation and simulated host display |

Dimensions are authored teaching references, not manufacturing drawings. Use the prepared classroom kit, keep the base flat, and preserve the declared board/connector family. The outside fences locate the PCB; they have no overhanging retention clip. The browser uses the local sketch model and simulated BLE host, without physical flashing or pairing.

## Prepared lead schedule

Lengths below are jacket lengths between the actual boot exits. End housings/crimps are separate parts of each prepared lead. They are not instructions to cut arbitrary bare wire to these dimensions.

| Connection | Family | Jacket length |
| --- | --- | ---: |
|GPIO25 → Up C11|female–male|605mm|
|GPIO26 → Down C11|female–male|695mm|
|GPIO27 → Left C11|female–male|710mm|
|GPIO32 → Right C11|female–male|575mm|
|GPIO33 → A C11|female–male|530mm|
|GPIO14 → B C11|female–male|380mm|
|ESP32 GND → Up H11|female–male|315mm|
|Up I11 → Left H11|male–male|420mm|
|Left I11 → Down H11|male–male|190mm|
|Down I11 → Right H11|male–male|195mm|
|Right I11 → A H11|male–male|185mm|
|A I11 → B H11|male–male|210mm|

Each signal uses C11, which shares a tie with E11. Each incoming return uses H11; outgoing return uses the distinct I11 hole on the same F–J column11 tie. The return order is Up→Left→Down→Right→A→B. No GPIO is wired to5V.

## Pending guide changes

- Update `src/data/ble-gamepad.ts`: exact grouped kit, prepared lead schedule, tabletop outcome, hole-specific assembly and matching part indices.
- Match component photos and selected3Dpreviews to these actual source parts, with quantities rather than six repeated cards for identical hardware.
- Align `BleGamepadTest` and its Arduino C++ instructions with the observed USB/upload/neutral-release workflow; keep the supplied six-pin sketch as the reference.
- Replace the approximate fifth-stage `BleGamepadDemo` with the actual completed source hardware and host exercise. Use an authored reference of that same kit for its hero image.
- Add the sixth public workshop only after guided wiring, closure, paused restoration, natural student-flow and relevant clearance gates pass. Keep incomplete workshop routes unregistered.
