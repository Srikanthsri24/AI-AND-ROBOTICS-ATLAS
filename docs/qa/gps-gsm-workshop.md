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


## Physical sources and source-driven operation — 7 December 2026 (private)

Added the separate computer/500mm USB-A/B lead, a protected modem battery with a supplied preassembled keyed extension, and an independent receiving handset. Both source plugs start physically free. USB seats host-first and Mega-last, and removes in reverse order. Only fully seated contacts power logic; the battery independently powers the modem. Loading the retained sketch is a browser rehearsal, not a hardware upload. This supplied completed-circuit fixture does not complete learner assembly.

The Mega's X2 socket now has a hollow shell, a chamfered B opening, a centre island and four opposed contacts. Reviewed manufacturer-authored FCI drawing61729 RevT (2007), retained by [Oregon State's engineering group](https://groups.engr.oregonstate.edu/ieee/store/datasheets/Connectors%20and%20IC%20Sockets/USB-B-CONNTECTOR-61729.pdf): nominal outer case12.2×10.3×16mm, B opening8.45×7.78mm and island5.60×3.18mm. This is an older reference drawing, not the current revision located at [Amphenol](https://cdn.amphenol-cs.com/media/wysiwyg/files/drawing/61729.pdf). Contact interiors, grips and service routes remain authored teaching geometry, not certified factory CAD. The source board placement and drills remain unchanged.

The radio rig consumes the retained controller counterpart's actual transmitted AT bytes. GPS supply, crossed UARTs, fresh RMC data, SIM, antenna, network registration and handset availability have separate roles. A Send press captures one immutable position; modem acceptance and later phone receipt are separate events. The authored GPS acquisition interval is3s, followed by1Hz RMC output; neither timing predicts satellite or carrier performance. No real SMS, live location or backend is used.

Verification of this checkpoint:

- All37 focused controller/radio/board/assembly/USB/rig tests pass. Full application TypeScript passes. [Tests](evidence/locator-power-tests.txt).
- Native desktop1300px and phone390px power journeys pass actual source seating/removal,8 USB finger pairs and8 battery contact leaves against2 poles. The actual computer case opening and socket shell align with clearance. Both unplugged sources have zero metallic contact overlap. The rendered USB path stays500mm and both keyed-extension conductors stay280mm. These are authored contact-envelope checks, not conductivity or spring-force predictions. [Power journey](evidence/locator-power-native.txt).
- The actual Send cap, source debounce, immutable submitted coordinates, live position updates, modem acceptance and separate receiving inbox pass at both widths. Strict10s fix expiry blocks a stale send; network failure produces a source-visible modem decline. Pause freezes the complete runtime. USB removal clears the Mega while retaining independent modem power. Both runs close cleanly with no page errors or horizontal overflow.
- All19 new USB/computer/rest/phone owners pass actual surface clicks, real material highlighting, anchored labels and matching purpose/connection explanations at both widths (38 direct selections). The phone USB contact view was corrected after a failed close-up check, and the host socket was aligned to the real case opening. [Surface checks](evidence/locator-power-parts-native.txt).
- Shared default USB rendering passes the existing Horizon native desktop/phone regression without changing older project's default geometry. [Shared regression](evidence/locator-shared-usb-native.txt).
- After the power geometry changes, the full42-action empty-tray assembly regression passes again on desktop and phone:84 actual fitting selections,252 moving-owner camera samples, pause, guards, undo/refit/reset and complete metadata. Both native runs close cleanly. [Assembly regression](evidence/locator-assembly-power-regression.txt).
- The production build passes in an isolated temporary output directory; repository `dist` remains untouched. Its existing large-chunk advisory remains.

Private development route: `http://127.0.0.1:5190/scripts/fixtures/locator-power.html`. [Desktop bench](evidence/locator-power-desktop.png), [phone bench](evidence/locator-power-phone.png), [phone receiving inbox](evidence/locator-power-inbox-phone.png).

This remains private and unregistered. Remaining before workshop112: continuous empty-tray assembly into the operating chapter, guided fresh observations and recorded comparisons, safe sources-off saved progress, matched component images and selected-component Assembly views, all six public stages and the narrated full working demo, then public/production release checks. Verified count remains111/150, with39 Phase1 and61 Phase2 guides pending.


## Continuous student assembly and programming — 7 December 2026 (private)

Added `LocatorWorkshop` with a real empty-tray assembly chapter and a guarded handoff into the same source-driven power bench. The completed assembly object is carried forward; this path never substitutes a supplied prepared circuit. Programming explains Arduino C++, the Mega2560/ATmega2560 choice, Adafruit GPS Library, both9600-baud hardware serial links,115200-baud diagnostics, the initially empty source recipient, real Verify/Upload steps and the separate browser rehearsal. Three descriptive preparation cards replace small checkboxes. A student can load only with both USB ends seated, the modem battery fully disconnected, all three reviews complete and a well-formed fictional destination.

Return to Assembly stays disabled until both physical supplies finish parking and both source intents are off. Undoing or restarting any fitting invalidates preparation. Versioned bounded checkpoints preserve ordered assembly progress, including an interrupted animated fitting. Recovery always starts both supplies physically disconnected, with no source session, GPS fix, pending SMS or phone inbox. Preparation acknowledgements are saved as reviews, not claimed proof of a real installation. Unchanged idle frames do not repeatedly write browser storage. Storage failure is visible.

Verification:

- All42 focused tests pass, including five new checkpoint/loading/return tests. Malformed poses, unsupported versions and premature programming milestones are rejected. Partial poses rebuild through the same guarded operations. [Tests](evidence/locator-student-tests.txt).
- Full application TypeScript passes after the integration.
- Native1300px and390px student journeys pass. These deliberately restore a saved40/42 assembly, animate the last two actual fittings and carry them into programming. They check the empty-tray initial state separately; they do not claim a second full42-action student replay. The previous full42-action desktop/phone renderer regression remains the evidence for all fittings.
- Both new journeys verify the preparation cards, invalid-recipient guard, modem-off loading guard, retained sketch download, actual Send-cap click and handset receipt, physical source-off return, undo invalidation, partial fitting recovery and a final sources-off programming reload with no restored fix or message. No page errors or horizontal overflow; native browser closes normally. [Student journey](evidence/locator-student-native.txt).

Private route: `http://127.0.0.1:5190/scripts/fixtures/locator-workshop.html`. [Desktop operating chapter](evidence/locator-student-desktop.png), [phone operating chapter](evidence/locator-student-phone.png).

Directory67 remains unregistered as a workshop. Next: observation-led experiments with captured comparisons, matched component references/selected-component Assembly views, narrated Finished demo and public six-stage/production verification. Phase1 remains111/150 verified (39 pending); Phase2 remains61 pending. No public availability or repository `dist` change is included.


## Source-evidence experiments and comparisons — 7 December 2026 (private)

Added five ordered student experiments to the continuous workshop: a new fresh receiver report, a frozen message while the live position changes, silence reaching the strict10s cutoff, an explicitly invalid RMC fix, and a real modem decline while GPS continues. Each gives instructions, why the behaviour matters and a concrete use case. Starting an observation records the source session and counters. New source lines are observed at the frame they arrive, so an earlier refusal cannot satisfy a later test. A new experiment cannot inherit an unfinished radio transaction. Reloading the sketch, extra requests, moving before Send and expired observations produce restart guidance.

Record stays disabled until the actual controller/radio evidence satisfies that experiment. The snapshot test compares the captured position with a different current position and a matching new handset receipt. The failure tests require new refusals/declines and no new acceptances or receipts. Results are historical comparisons, not a restored live inbox. The labels say Stored GPS position and Captured for SMS: a stale coordinate is not called live, and copying a coordinate before a declined request is not called delivery.

The desktop table fits all six columns without horizontal clipping. Small screens use individual comparison cards with clear coordinate, age, acceptance/receipt and result labels. CSV export retains the same observations. Checkpoint schema2 validates ordered result records and migrates schema1 assembly/preparation saves without losing their progress. Supply, source session and inbox state still recover off/empty. Undoing assembly clears the old comparisons.

Verification:

- All50 focused tests pass, including eight new source-driven learning tests: fresh evidence, immutable snapshot comparison, delayed silence, explicit invalidity, actual network decline, old-result/session/extra-request rejection, ordered CSV/checkpoint recovery and actionable observation-failure messages. [Tests](evidence/locator-learning-tests.txt).
- Full application TypeScript passes after the final label/focus changes.
- Native1300px and390px journeys complete and record all five actual source-driven experiments, export six-line CSV files, restore five historical results with both sources off and no inbox, and clear the records after a real assembly undo. These isolated learning runs restore a completed42-fit checkpoint; they do not claim another complete empty-tray assembly replay. Actual Send-cap picking is used for the moving-position experiment. Both widths have no page errors or horizontal page overflow and the native browser closes normally. [Learning journeys](evidence/locator-learning-native.txt).
- Visual inspection caught an inherited nowrap rule causing overlapping phone table text. The layout was corrected and the complete native journeys rerun. A separate result-recovery run uses the actual CSVs generated by those journeys, not invented outcomes. It verifies all five phone cards, readable cells, accurate stored/captured labels and all desktop columns fitting without horizontal clipping. [Result review](evidence/locator-results-native.txt), [desktop comparison](evidence/locator-results-desktop.png), [all five phone cards](evidence/locator-results-phone.png).
- Starting an experiment selects and focuses its actual relevant part. A focused phone check verifies the network experiment's real SIM800L shield is exposed, directly clickable, materially highlighted and labelled on its surface. [Actual modem focus](evidence/locator-experiment-focus-native.txt), [phone view](evidence/locator-network-focus-phone.png).

Reproduce with the bundled Node/Playwright runtime and local Vite5190: run `scripts/inspect-locator-learning.cjs` first, then `scripts/inspect-locator-results.cjs` and `scripts/inspect-locator-experiment-focus.cjs` sequentially. The latter two consume the source-captured CSVs from `/tmp/locator-observations-{1300,390}.csv` produced by the learning run. These CSVs are also retained in this evidence folder.

The tracker remains private at `http://127.0.0.1:5190/scripts/fixtures/locator-workshop.html`. Next complete its eight matched component references, selected-component Assembly views, narrated Finished demo, all six public stages and production/public route recovery checks before registering workshop112. Availability remains111/150 workshops,39 Phase1 and61 Phase2 pending; the full211-guide goal stays active. This checkpoint does not modify repository `dist` or deploy to AWS.


## Matched component references and public Assembly views — 7 December 2026

Added eight distinct1920×1440 PNG references and a prepared-circuit cover rendered from the actual detailed workshop geometry. The references follow the eight BOM groups exactly: source-layout Mega2560, legacy Ultimate GPS UART carrier, FONA800 with fitted SIM/antenna/coax, protected modem battery with keyed extension, four-leg Send switch,170-contact breadboard with representative jumpers,500mm USB-A/B lead, and optional disconnected USB bank. They are authored model references, not manufacturer photographs. The actual reference and selected3D scene share the same models and positions; component views hide unrelated boards, tray and host equipment.

The public Components page now shows the eight matching references, preparation hardware, actual serial/power routes and kit details. Public Assembly uses the matching selected component rather than the generic fallback. Each view allows actual surface selection/highlighting, a surface-anchored name/leader, purpose, connections, orbit/zoom and reset. Label styling is scoped to this view, and its rotation hint sits outside the canvas so it cannot cover the component. The overview and catalog card use the matching prepared-circuit cover. The modem battery and USB plugs are disconnected in reference images.

Source attribution and adaptation notes are retained locally in `public/third-party/locator-guide-kit/README.md` and are downloadable from the guide. The notice identifies the actual retained Arduino/Adafruit revisions and licenses, preserves source hashes/links and distinguishes authored heights/contacts/fixtures from certified CAD. Existing source layouts and license files remain distributed. The optional bank is an authored teaching example without a claimed manufacturer/capacity.

Verification:

- Three focused kit checks pass: all eight BOM/photo/actual-part mappings; disjoint component visibility sets; and nine unique, valid1920×1440 PNGs with no repeated hashes. [Kit tests](evidence/locator-kit-tests.txt).
- The native renderer verifies complete visible-owner metadata, framed geometry, unique full-resolution assets and actual reference-part click/material selection for all eight groups. [Render audit](evidence/locator-kit-render.txt).
- The isolated selected-component viewer passes all eight groups at1300px and390px: matching image, actual visible-part selection/material highlight, surface label, matching purpose/connection, reset and no horizontal overflow. [Isolated component review](evidence/locator-guide-parts-native.txt).
- Public development journeys pass Components ready toggles and eight unique references, local source notes, matching overview cover, all eight actual Assembly selections with styled surface labels/leaders, explanations, matching2D reference, reset and return to Components/all projects at both widths. Component readiness is a current-page control; this check does not claim it persists across a full page reload. [Public development](evidence/locator-guide-public-dev.txt).
- The same complete journeys pass on the compiled production build at both widths, including all16 actual Assembly selections and all image/attribution requests. Inventory remains111 workshops among150 published projects; directory67 still has five public stages. No page errors or horizontal overflow. [Compiled public journeys](evidence/locator-guide-public-production.txt).
- Full application TypeScript passes. Production build passes in an isolated temporary output; its existing large-chunk advisory remains. Repository `dist` is unchanged. [Production build](evidence/locator-guide-production-build.txt).

Visual evidence from the compiled build: [Mega desktop](evidence/locator-public-mega-desktop.png), [modem phone](evidence/locator-public-modem-phone.png), [Send switch phone](evidence/locator-public-switch-phone.png). Reproduce references with `scripts/render-locator-guide-kit.cjs`, isolated views with `scripts/inspect-locator-guide-parts.cjs`, and public journeys with `scripts/inspect-locator-guide-public.cjs`. `LOCATOR_ORIGIN` and `LOCATOR_TAG` select a compiled local preview.

This checkpoint improves the existing published Components/Assembly/overview pages; it does not register a sixth stage. The actual student workshop stays private at `/scripts/fixtures/locator-workshop.html` pending its source-driven narrated Finished demo, final public programming/workshop integration and full six-stage recovery/release checks. Phase1 stays111/150 workshops (39 pending); Phase2 stays61 pending. The full211-guide goal remains active.
