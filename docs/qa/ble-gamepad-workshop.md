# Bluetooth Gamepad for Android Gaming — private development

Project directory78 remains a published five-stage guide without a registered sixth stage. The private preview is `/scripts/fixtures/ble-pad-hardware.html`. It is distinct from the existing analogue joystick gamepad workshop.

## Current implementation

`ble-pad-controller.ts` models the supplied android_ble_gamepad.ino loop: six resolved active-low inputs on GPIO25/26/27/32/33/14, independent20ms qualification, opposing-direction cancellation, diagonal hat values, two action bits, change-only reports and connection neutral/release guard. Callers supply uint32 millis, normally on the sketch's5ms cadence, and represent link transitions. The model does not discover/bond physical devices or transmit radio packets.

The private hardware has an authored300×240mm tabletop base, a bored faceplate, four supports/retainers, an edge-retained source-layout ESP32-DevKitC V4, six170-contact mini boards, six four-leg tactile switches and six extended caps. The D-pad is on the left; A/B are on the right. This is an intentionally oversized teaching fixture rather than a compact commercial controller or certified mechanical kit. The guide's exact kit/BOM update remains pending.

The final catalog contains307 actual unique owners and matching explanations, including38 individually selectable header pins. Empty aggregate header-row owners are omitted in pin-selection mode. The existing board component retains row-selection defaults for car consumers; individual pins and native-event forwarding are opt-in. Board printing does not intercept physical picks. Namespaced component instances retain their actual geometry and local motion while exposing independent IDs.

A cap press and its underlying plunger travel together by nominal0.4mm and return on release. Exposed-switch inspection withdraws the same extended cap, with an explanation, and selecting that cap restores it. Cover inspection currently removes the faceplate and retainers together; it is not guided disassembly. The source switch hit guard accepts its original ID under namespacing, while preserving its original unsuffixed behavior. Press gestures retain the actual pointer-down hit instead of letting a captured post-release click replace it with the case/base or a point no longer on the surface.

## Verification

- Six controller tests cover all64 button states, qualification boundaries, bounce, reconnect and rollover. Eighteen existing ESP32-car controller regressions also pass (24total). These are behavioral tests, not a mechanical or visual certificate.
- Final incremental TypeScript passes.
- Native desktop1300px and phone390px runs verify the307-owner inventory against the catalog, with no missing, duplicate or unexplained owners. Thirteen sampled targets per width pass actual pointer selection, highlighting, first-surface label ownership and exact explanation checks. All six extended caps and one exposed core plunger are held/released through actual pointers. No page errors or horizontal overflow; browser closes explicitly, exit0. Evidence: `evidence/ble-pad-hardware.json`, native log and covered/open screenshots. It is representative click coverage, not all307 targets.
- All38 exported wiring coordinates agree within0.001mm with actual rendered header-metal tips, including50× scale and180-degree rotation. Evidence: `evidence/ble-pad-pin-geometry.json`. This is coordinate alignment, not continuity.
- Screenshot review found a coplanar D-pad printing artifact. A depth-offset print surface resolves it; the final render is reviewed and the complete native check rerun. The physical switch/cap and board geometry are unchanged by this rendering correction.

## Observed harness checkpoint

The additional private preview is `/scripts/fixtures/ble-pad-wiring.html`. It adds12 distinct prepared leads and24 separate removable ends, with60 described hardware owners (367 total). Six GPIO leads use separate C11 holes; a ground daisy chain uses separate H11/I11 holes on the actual return ties. Male pins meet actual fork instances and female leaves meet actual source-board pins. Continuity also requires the drawn jacket, crimp chain, prepared tie and switch legs; requested fitting values alone do not admit a connection.

Desktop1300px and phone390px each pass all24 independent withdrawal/reseat cycles and six actual switch hold/release paths:48 fitting cycles and12 switch checks overall. Removing a return spine or breaking a rendered tube rejects the path. Mesh geometries retain their identity throughout; stable extrusion settings corrected seven previously recreated geometries. No browser errors or horizontal overflow; browser explicitly closed, exit0. Evidence: `evidence/ble-pad-wiring.json` and opened/covered screenshots. This is unpowered continuity, not running GPIO firmware.

Final seated actual-triangle clearance checks cover both removed and restored faceplate:12 jackets against1148/1162 visible hardware meshes,1259/1271 candidate pairs and zero penetrating pairs. These are two static states, not a continuous or asymmetric fitting-clearance certificate. Cable routes use assigned lanes and prepared service loops. Independent integration verifies nominal authored curve lengths across endpoint fitting combinations; it does not certify manufactured cables or bend forces. The earlier rejected-route report is preserved as historical evidence.

Final TypeScript and42 focused BLE, ESP32-car and line-harness regression tests pass. Moving connector/cap clearance and assembly order remain open; fitting should be established before extended caps and the cover in the guided sequence.

## Runtime admission foundation

`ble-pad-runtime.ts` connects observed circuit edges to the sketch loop and a clearly simulated host output. Four tests verify qualification, immediate release/reset on power or program loss, neutral/release guard after reconnection, host-loss release and missing-tie rejection. Supply/program/link observations are caller inputs: they are not yet backed by a visible USB assembly or upload interface. This module is not mounted in the private preview yet.

## Micro-B fitting foundation

The wired private preview now includes a source-frame Micro-B plug with separately described hollow shield, moulded grip, ribbed strain relief and five actual contact fingers. A millimetre withdrawal control moves the retained solids along the socket axis. Named existing socket contact groups expose the same source-board metals without changing their geometry. A native browser run verifies all five plug/socket metals engaged at the seated pose and disengaged at12mm, retained plug geometry and no page errors, followed by explicit browser closure and exit0. Evidence: `evidence/ble-pad-micro.json`. This is contact-overlap evidence, not pointer coverage, continuous clearance, shell/tongue fit certification, source power, cable continuity or USB protocol. The cable and computer-end/source assembly remain unfinished. The subsequent refinement below supersedes the initial carrier, orientation and inspection limitations.

## Corrected Micro-B carrier and insertion

The plug now has9described owners, including an actual upper insulating carrier supporting the separate fingers. The source socket opens toward the outside board edge; the plug is reversed about its own axis and its withdrawal direction corrected so the grip remains outside that mouth. Native actual-bounds verification checks that outside relationship rather than just accepting metal overlap. The observed five-contact fit/withdrawal and geometry-retention checks pass on this corrected version.

Seated actual-triangle checks against the socket shield, tongue and metals find zero unintended penetrations, with exactly the five corresponding metal pairs admitted as intentional mating overlaps. No continuous insertion or whole-assembly certificate is claimed. Selecting a contact withdraws the same plug and lifts its same shield/carrier aside, retaining all solids. The UI explains the inspection and how to restore it. Final desktop1300px and phone390px each pass all9 actual-surface pointer/highlight/first-surface-label/explanation targets, including all five exposed contact fingers. The376-owner covered inventory is complete without duplicate or unexplained owners; no page errors or overflow. Browser explicitly closed, exit0. Evidence: `evidence/ble-pad-micro-selection.json` and covered/open screenshots. TypeScript and15 focused circuit/controller/runtime tests pass.

## Complete prepared cable foundation

The private wired preview now adds a project-specific programming computer with a hollow USB-A socket, upper socket tongue and four separate contacts, plus a matching lower-carrier plug, grip, relief and cord (18new described owners). The Micro-B relief has a continuous inner core connecting its ribs. Both end controls move retained solids; the nominal220mm cord preserves its authored length while following the actual exits. Independent4000-segment integration checks nine endpoint combinations within0.1mm of220mm, plus exact endpoints and invalid-pose rejection. This is nominal geometry, not manufactured cable or gravity certification.

Native desktop1300px and phone390px runs verify independent fitting at both ends, all9metal contacts seated, complete-jacket endpoint continuity, missing-data-metal rejection without losing the valid power path, broken-jacket rejection of both paths, and retained USB mesh geometry. No errors or overflow; browser explicitly closes, exit0. Evidence: `evidence/ble-pad-usb-cable.json` and both screenshots, visually reviewed. Enclosed factory conductors are assumed intact. The UI displays observed power/data path status, while computer output remains disabled. TypeScript and17focused tests pass.

Computer/USB-A contact inspection, actual pointer/label coverage for the18new owners, complete cable/chassis clearance, enabled source/upload and the host demo remain open. Earlier Micro-B and harness proofs retain only their recorded scopes; they do not certify this newly added computer/cable.

## Observed programming and local-host integration

The private preview now mounts the runtime against actual observed USB and six-switch paths. Computer output is an explicit source control; board power additionally requires observed VBUS/ground and a complete cord. A local3000ms upload demonstration requires the full data path throughout and aborts on interruption instead of silently resuming. A completed sketch persists in simulated flash across power loss, while the MCU/controller resets and host outputs neutralize. This demonstration does not compile or flash a physical board.

The simulated BLE host moves a bounded purple player from the debounced hat report. Fresh A collects a nearby star; B returns home. Its reference loop uses5ms steps and20ms sketch qualification, with observed switch samples held between rendered frames; foreground elapsed time is capped at50ms per frame, so background stalls cannot produce large catch-up movements. This is a browser host, not a real radio link. Three new unit tests cover upload gating/interruption/flash persistence and bounded movement/action edges;18focused tests and initial TypeScript pass. Final desktop1300px and phone390px runs pass interrupted upload rejection, successful upload, actual-switch Right movement, fresh A collection, B return, broken Up-lead stopping, immediate power-loss neutralization and persistent loaded flash. The complete local sketch renders and its download returns successfully on both widths. No browser errors or overflow; browser closes explicitly, exit0. Evidence: `evidence/ble-pad-host.json` and `evidence/ble-pad-host-native.txt` / `evidence/ble-pad-host-unit.txt`. Final TypeScript passes. This covers keyboard-held physical-cap/plunger paths, not a new all-parts pointer certificate.

The host display is currently a separate2Dexercise; integrating its actual output into the3Dcomputer/phone remains open. The requested-link button also needs source-off wording refinement before release. Guided assembly, final visual/runtime integration, new USB-A part inspection/label coverage, complete clearance and guide/BOM alignment remain open; no sixth-stage registration is added.

## Remaining work

Finish the USB supply/upload path and observed powered input admission, mechanical and wiring assembly animations, appropriate connection callouts, a clearly identified simulated host/game and reset/reconnect behavior. Align the published five-stage guide, kit/BOM, component imagery and selected3Dviews with this exact kit before sixth-stage release.

No USB source, physical pairing, guided assembly or working host game is claimed by this checkpoint. Fine threads, tightening force, radio physics and manufacturer dynamics are not simulated. The original150+61 goal remains active; registry stays115/150 (35Phase1 +61Phase2 pending).
