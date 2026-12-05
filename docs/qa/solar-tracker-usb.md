# Solar tracker USB fitting checkpoint

Private fixture: `scripts/fixtures/tracker-usb.html`. This restores the prepared tracker wiring and adds a computer, actual USB-A/B connector solids and a separate 650 mm service cord. It does not install the tracker sketch or claim a working tracking demo.

## Geometry and behaviour

The Uno USB-B datum follows retained source-layout X2 coordinates and the actual tracker Uno wrapper. Its four plug-contact surfaces meet the four receptacle contacts with more than 3.5 mm axial overlap. The computer USB-A plug has four conductive fingers mating its open receptacle, with more than 2.79 mm overlap. The authored computer supports stand on the bench plane; a wider offline stage includes the computer.

The independent connector poses run host first then Uno when connecting, and Uno first then host on removal. The host plug lifts clear of the worktop. A paused seated cable continues supplying logic even if a disconnect is requested; power changes with actual physical pose, not button intent. USB powers the Uno and sensors, never the servo-positive rail. The source switch is locked while connectors are moving. USB must be disconnected and servo output off before changing the removable wiring. Programming remains a separate false gate in this fitting study, so powered motors and connected command paths do not yet create movement.

The USB solids reuse the existing detailed authored computer/connector primitives; the tracker has its own actual source datum, service routing, endpoint motions and explanations. The cable route passes beside the hub and around the front of the mechanism. It preserves a nominal 650 mm jacket rather than stretching; it is not a gravity, certified cable or stress model.

## Evidence

- Two unit tests pass across 25 independent endpoint poses: source-layout endpoints, 650 mm jacket, above-bench path, ordered insertion/removal, frame partitioning and invalid-pose rejection.
- Focused strict TypeScript passes for data, renderer and private fixture.
- `inspect-tracker-usb-clearance.cjs`: 16 sampled configurations pass against actual world-space hardware triangles and other rendered wire paths: seven travel poses with USB raised and seated, plus partly seated host/Uno poses at home. Wire pairs use 401 samples; hardware uses 1001 samples at 1.5 mm jacket radius and 0.01 mm tolerance. Only the first/last 4 mm of the jacket may join its own strain-relief solids. Instanced breadboard contacts and scaled Uno triangles are included. Decorative floor is excluded; separate data tests check above-bench cable height. This is sampled clearance, not an exhaustive collision/stress proof.
- `inspect-tracker-usb.cjs`: desktop/phone ordered fitting, mid-insertion pause/resume, actual contact mating, power LED on/off, physical-power retention during paused removal, separate motor/USB/programming gates, cable length and persistent GPU buffers, no page errors or horizontal overflow.
- `inspect-tracker-usb-parts.cjs`: all 12 new computer/USB owners directly surface-clicked, highlighted and explained at both widths. It does not repeat the separately verified 42 hub/cable owners.
- `inspect-tracker-usb-labels.cjs`: all 12 labels stay within 0.01 mm of actual rendered surfaces with both ends withdrawn and both seated, at 1300/390 px.
- The desktop connector close-up was visually reviewed. All native GPU jobs finished and closed. Test corrections waited for React's committed UI after a physical-frame event and targeted the actual LED emissive material instead of a non-emissive pad's default intensity; no product gate was weakened.

Logs: `/tmp/tracker-usb-unit.log`, `/tmp/tracker-usb-types.log`, `/tmp/tracker-usb-clearance.log`, `/tmp/tracker-usb-native.log`, `/tmp/tracker-usb-parts.log`, `/tmp/tracker-usb-labels.log`. Images: `/tmp/tracker-usb-1300.png`, `/tmp/tracker-usb-390.png`.

## Remaining release work

Programming/Arduino C++ instruction UI and explicit simulated installation; rendered controller-driven optical/weather trials; complete sequential assembly, undo and persistence; corrected guide stages; narrated full working demo; public six-stage desktop/phone verification. Directory-60 remains unregistered. Inventory remains 105/150 Phase 1 workshops, then 61 Phase 2 guides/workshops, 211 total.
