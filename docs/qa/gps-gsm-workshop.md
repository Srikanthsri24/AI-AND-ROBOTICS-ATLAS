# GPS and GSM location tracker — development QA

Project: `directory-67`. **Unpublished sixth stage.** The completed-workshop registry remains111/150; Phase2 remains unpublished. This is a project-specific foundation, not a complete workshop.

## Source behaviour

The retained `public/project-files/gps_gsm_location.ino` remains unchanged. Its counterpart in `gps-gsm-controller.ts` preserves loop order: parsed RMC input, modem-byte polling and timeout,35ms stable-edge debounce, then the two-second diagnostic report. Exactly10,000ms is stale. A press captures immutable float32 coordinates. Incoming replies move SYNC → TEXT_MODE → PROMPT → RESULT, and acceptance requires +CMGS followed by OK. A pending request cannot start another SMS. The sketch retries AT synchronization once, escapes a prompt timeout and never automatically resends a submitted message.

A host-compiled reference checks5,200 loop snapshots across all five phases, invalid/malformed/non-RMC input, fragmented and overlong response lines, exact AT and diagnostic byte streams, timer expiry and uint32 rollover. The shim supplies already parsed RMC data and a serial stream; it does not emulate satellite RF or the entire Adafruit library. Host float formatting is checked against the chosen float32 coordinates, not claimed as an AVR electrical test. The source permits a lone plus through its recipient character filter; the virtual modem rejects it. No interface should call that a valid destination number.

[Compiled sketch comparison](evidence/locator-sketch-parity.txt).

## Separate modem and handset model

`gps-gsm-radio.ts` consumes the counterpart's actual transmitted bytes. It supplies received bytes for the next source loop, rather than bypassing the source state machine. The model has independent battery/KEY, UART, SIM, antenna, registration and handset paths. Authored visual timings are not carrier measurements. Network acceptance and handset receipt are separate events. Loss of the UART after the payload can leave the Mega uncertain even though the simulated network accepts and later delivers the snapshot. Resetting the Mega or removing modem power cannot retract a previously accepted network message. Removing the modem battery before acceptance cancels its queued radio work. No real number is called or messaged.

Full application TypeScript passes with the new controller, radio and source-layout study included. The18 focused tests cover the source guards, parser and deadlines; actual AT-driven radio success and all missing-path failures; uncertain response loss, independent host reset, delayed handset receipt and battery interruption; retained board data and header mapping. [Tests](evidence/locator-foundation-tests.txt).

## Mega board source and visual study

Original: Arduino, [Mega2560 Rev3 documentation and CAD](https://docs.arduino.cc/hardware/mega-2560/). The linked official A000067 archive is retained in `asset-sources/arduino-mega2560`; its bundled license is CC BY-SA4.0. The license and adaptation notice are distributed in `public/third-party/arduino-mega2560`. `scripts/extract-locator-mega-board.py` reproduces metadata and records the board file's SHA-256.

The model follows the retained XY placements, pad rotations, outline including rounded corners,119 through-pad drill openings, six mounting holes and1,773 top/bottom copper segments. It includes the TQFP100 controller and pins,16U2 interface, hollow individually selectable header sockets with internal contacts, shaped hollow USB-B metal shell and insert, barrel-jack opening and centre contact, regulators, capacitors, clocks, reset and status parts. The source's underside GROUND jumper is rendered on the underside. Component heights, colours and contact interiors are authored teaching envelopes, not factory mechanical CAD.

Actual source nets verify Serial1 RX19/TX18, Serial2 RX17/TX16, D7/PH4 and the5V/ground contacts. The entire141-owner inventory has purpose and connection metadata. Native1300px and390px checks frame and click actual rendered surfaces, verify their changed material and visible surface-anchored label, and check the matching explanation.125 actual drilled shape openings are checked. The final shaped USB shell and barrel connector have a subsequent targeted check on both widths. A top-down detail camera permits access to tiny passives behind tall headers without moving those source components. Native verifiers report browser closure and normal exit0.

[All actual owners](evidence/locator-mega-native.txt), [final connector check](evidence/locator-mega-connectors-native.txt), [desktop visual](evidence/locator-mega-desktop.png), [phone visual](evidence/locator-mega-phone.png).

Development viewer: `http://127.0.0.1:5190/scripts/fixtures/locator-mega.html`. It does not mark a project complete or enter the public workshop registry.

## Remaining work before release

Build the project-specific tray and insulating supports; integrate the actual GPS and FONA boards with tracker-specific metadata (the earlier Uno guides' pin references must not leak into this Mega project); fit the antenna, SIM, protected battery, button and real crossed UART/power/ground contacts; animate individually ordered mechanical and wiring actions with clear labels, contact admission and all-sources-off guards. Then add physical USB/preparation, fresh/stale/invalid-fix and network-fault experiments, separate network/handset presentation, safe checkpoints and chapter review, matched component reference images, selected-component assembly views and a narrated full-system demo. Verify all six public routes, desktop/phone interaction, publication filters and the frozen cohort before registering workshop112.
