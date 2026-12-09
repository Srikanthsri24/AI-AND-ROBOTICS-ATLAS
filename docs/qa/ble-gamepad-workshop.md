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

## Remaining work

Add the project-specific harness with separate plugs in tied holes, six GPIO leads and a real common-ground daisy chain. Fit actual connector ends and admit observed switch/wire contacts to the controller. Add the Micro-B supply/upload path, mechanical and wiring assembly animations, appropriate part/connection callouts, a clearly identified simulated host/game and reset/reconnect behavior. Align the published five-stage guide, component imagery and selected3Dviews with this exact kit before sixth-stage release.

No wire harness, admitted electrical readings, USB source, physical pairing, guided assembly or working host game is claimed by this checkpoint. Fine threads, tightening force, radio physics and manufacturer dynamics are not simulated. The original150+61 goal remains active; registry stays115/150.
