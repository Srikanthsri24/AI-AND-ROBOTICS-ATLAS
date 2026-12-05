# Fingerprint locker workshop — Phase 1 development

`directory-58` is the next guide in the frozen original 150-guide cohort. It is already a published five-stage guide but has no completed sixth workshop yet. The inventory remains 103/150 workshops, with 47 Phase 1 workshops and 61 Phase 2 guides outstanding. `directory-57` is held for Phase 2; its earlier incorrect ordering note has been corrected without changing either cohort.

## Controller reference

`fingerprint-locker-controller.ts` follows the unchanged downloadable `public/project-files/fingerprint_locker.ino`: D4 door pull-up, D9 positional servo, D2/D3 software UART, 57600 baud scanner link and 115200 baud diagnostics. ID 1 releases the latch command from 20° to 85°. A five-second window expires if the door stays closed; opening within the window retains release until the door closes. A held scan cannot immediately unlock again after relocking. Missing/failed reader verification suppresses scanning without bypassing the door-close handling.

The model preserves the sketch’s 120 ms scan polling interval, uint32 timing, conversion/search failures and the second door read after a successful scan. Scan latency can advance the release timestamp; opening during that scan denies release. These details matter when later connecting animation to actual sensor and latch state. This reference models scanner replies, not biometric acquisition or matching.

Four tests pass. A host C++ harness compiles the actual downloaded sketch with Arduino-width `uint32_t` timestamps and instrumented Servo/SoftwareSerial/Adafruit interfaces. Across three initial door/reader conditions and 7,509 loop cases, every release/removal/door/timer/angle state and emitted serial event agrees with the browser reference. Additional cases verify ID rejection and conversion failure, fresh removal, retained open-door release, reclosing/held-scan behaviour, delayed decision timing and the door recheck. The host substitutes library I/O; it does not validate actual serial packet timing, optical matching, motor torque or a physical locking/security mechanism.

## Hardware sources for the next model

The existing component image identifies the older **Adafruit 751** optical module. The [official product page](https://www.adafruit.com/product/751) and [Adafruit optical sensor guide](https://learn.adafruit.com/adafruit-optical-fingerprint-sensor?view=all) are the source references for its housing/prism shape and wiring. The guide documents a 56 × 20 × 21.5 mm envelope, 14 × 18 mm window, 3.6–6.0 V supply and default 57600 baud; its Arduino instructions use scanner TX to Uno D2 and RX from Uno D3. Those specifications apply to the pictured older module, not automatically to the newer 4690 replacement or unrelated sensors. Confirm the physical kit’s power and I/O ratings.

Custom cabinet, latch/keeper and mounting dimensions will be authored classroom geometry, with source-based module proportions. The next deliverable is a distinct vertical-door corrugated locker, detailed scanner and servo/keeper mechanism with actual part selection, moving labels, fit/clearance checks and verified door/servo motion. Full wiring, independent regulated supply, USB/programming, assembly steps, enrollment rehearsal, working trials, persistence and six-route release verification remain pending. Do not register this foundation as a completed workshop.

## Repository verification

The full project TypeScript check and production Vite build pass with this controller foundation. Existing chunk-size advisories remain. Compiled native Chrome checks at 1300/390 px confirm 103 workshops / 150 published guides, the Phase 2 interlock route remains unavailable, directory-58 retains its existing five stages, and the existing solar meter sixth-stage workshop still loads. This proves the rollout guard and build stability; it does not prove a completed fingerprint-locker 3D workshop.
