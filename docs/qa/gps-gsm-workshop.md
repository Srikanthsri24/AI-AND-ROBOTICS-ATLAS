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


## Physical assembly checkpoint

The project-specific private assembly now combines the source-layout Mega, retained GPS carrier and FONA800 on one insulating tray. There are42 ordered actions: sixteen mechanical/preparation actions plus both ends of thirteen individual jumpers. The Mega uses six hollow supports and six retaining screws. The GPS uses its two actual source holes plus two front rests; no additional board holes are invented. The modem uses its two source mounts with clearance under the SIM holder. The battery is parked with its keyed plug physically free, and the optional USB bank is disconnected.

The SIM enters the open edge of the actual underside holder while the loose board is underside-up. The board then turns fully over at45mm clearance before lowering vertically onto its supports. Simultaneously turning and lowering would sweep a board corner through a support; the staged pose avoids that. The SIM remains with its holder throughout the movement.

Breadboard positions are explicit: A1–E1 is the common logic reference; A3–E3 is USB-derived5V. GPS TX/RX cross to Mega19/18 on Serial1; FONA TX/RX cross to Mega17/16 on Serial2. FONA Vio receives logic5V and KEY receives ground. The modem battery positive never joins the Mega5V strip. The Send switch straddles the trench in E8/F8/E10/F10, with D7 at D8 and ground at G8. All physical jumper endpoints are unique.

Every jumper has separate moving male/female connectors, hollow female housings, inspectable metallic contacts and one fixed authored cable length throughout both25mm insertions. Its existing geometry/position/normal buffers are rewritten rather than replaced during movement. The independently placed patch and free u.FL plug retain a160mm coax centreline. The snap connector has a hollow outer shell and centre contact envelope. The prepared battery connector has an open mouth, two contact cavities and a key ridge. The button has a pierced metal cover and a0.22mm cap travel that retains visible clearance above the cover. Source board contact interiors and prepared pin sizes remain authored teaching envelopes, not measured mechanical certification or spring-deformation physics.

Development interlock flags reject fitting and undo with either supply flagged on. These are explicitly labelled guard checks, not a physical power-on interface. No receiver, modem or programming operation runs from these flags yet. Physical USB/battery seating and controller integration still belong to the next checkpoint.

Verification:

- All25 focused controller/radio/source-board/assembly tests pass. New checks cover ordered fitting, exact pause, independent guards, unique endpoints, prepared lengths, staged modem rotation and tracker-specific explanations without borrowed Uno/alert/meter instructions. [Tests](evidence/locator-assembly-tests.txt).
- The full42-action native sequence passes at1300px and390px after geometry memoization. Each fitting target is clicked on its actual rendered surface, its real material changes, and its label and explanation are visible. All42 fitting owners stay in frame through126 sampled animation bounds per width. All visible tagged owners have metadata. Undo, refit, reset, exact paused position, both source guards and no horizontal overflow pass. [Full assembly](evidence/locator-assembly-native.txt).
- A separate final native check verifies26 jumper ends and four switch legs against92 actual metallic spring/contact-box pairs on both widths. These are overlap checks of the authored contact envelopes, not a prediction of physical conductivity or spring force. It also verifies the pressed cap's actual travel/cover clearance and a live insertion's unchanged geometry and attribute-array identities with retained path length. Both runs close the browser and exit0. [Actual contact and buffer check](evidence/locator-assembly-contacts-native.txt).
- Full application TypeScript passes. The public registry and existing repository `dist` remain unchanged. This checkpoint is not an additional completed workshop.

Visuals: [assembled circuit desktop](evidence/locator-assembly-desktop.png), [assembled circuit phone](evidence/locator-assembly-phone.png), [underside SIM desktop](evidence/locator-sim-desktop.png), [underside SIM phone](evidence/locator-sim-phone.png).

Private development route: `http://127.0.0.1:5190/scripts/fixtures/locator-assembly.html`. The explicit `?prepared` reference is used only for isolated contact inspection; the full assembly verifier starts from the genuinely empty tray.

Remaining before workshop112: physical USB-A/B host connection and independent battery connection/disconnection; contact-gated source power and flash preparation; receiver/RMC/age integration; actual AT-byte modem/handset integration and fresh observations; safe saved progress and guarded chapter return; matched component reference views and public assembly/programming routes; narrated full working demo; final six-stage and publication regression. Before finalizing USB mating geometry, review the source package PN61729 against [Amphenol’s primary61729 drawing](https://cdn.amphenol-cs.com/media/wysiwyg/files/drawing/61729.pdf). That primary drawing was located during this checkpoint; its detailed mating dimensions have not yet been transcribed or claimed as verified.
