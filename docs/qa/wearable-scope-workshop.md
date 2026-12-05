# Wearable oscilloscope workshop — in development

`directory-59` belongs to the frozen original 150-guide Phase 1 cohort. It is not registered for a sixth workshop yet. The current total remains 104/150; 46 Phase 1 workshops and all 61 Phase 2 guides remain pending.

## Source-board and capture-reference checkpoint

- Classic Nano V3.3 source comes from the official archive linked by the Arduino product page. The board outline, all thirty header contacts, four mounting bores, source placements and top/bottom routing are extracted, not estimated from a generic Nano drawing.
- The OLED reference is the legacy Adafruit PID 326 v2 eight-pin board. It has a 38 × 28.5 mm source outline, four 2.5 mm mounting holes and prepared SJ1/SJ2 mode bridges. The newer STEMMA QT revision has different reset assumptions and must not silently replace this kit.
- Both source boards are vendored with hashes, attribution and upstream notices. See `asset-sources/wearable-scope/SOURCE-NOTES.md` and `scripts/importers/wearable-scope-boards.py`. The extractor reproduces the layout JSONs offline.
- `ScopeSourceBoards.tsx` renders drilled PCBs, real-coordinate pads and copper widths, top/bottom component placements, the source Mini-B position and hollow shell, individually owned external contacts, the legacy glass/active area and folded thirty-contact flex. Pin/body heights and finishes are authored teaching envelopes, not manufacturer mechanical CAD.
- There are 94 explained model owners. Header descriptions identify A0, Timer1 D9, TIME D2, HOLD D3, OLED reset D4, A4/A5 I²C and the relevant supply/reference roles. Assembled part descriptions include their actual source contact/net relationships. The two private inspection stands are temporary fixtures, not the final wrist mount.
- The private preview is `/scripts/fixtures/scope-source-boards.html`. It is an unpowered component inspection, not a completed working scope. No live trace is shown without wiring or programming.

## Reset correction in the existing five-stage guide

The legacy photo/model choice exposed an existing omission: `wearable_scope.ino` used an optional reset configuration while the pictured older eight-pin module requires a reset line. The sketch now defines `OLED_RESET_PIN = 4` and passes it to the display constructor. The component purpose, assembly instruction, eight-row wiring table, programming instruction and existing demo's fifth harness conductor agree on Nano D4 → OLED RST. The capture loop and Timer1 configuration are otherwise unchanged.

## Verification

- All 12 `scope-*.test.mjs` tests pass. They check source hashes and header identities, actual explained nets, guide/reset consistency, 128-conversion frame publication, exact ADC-to-pixel mapping, 28 ms button debounce, held-button behavior, retained frames, TIME edges consumed during HOLD, unsigned scheduling and no catch-up sampling bursts.
- `scope-sketch-parity.test.mjs` compiles and runs the actual downloaded `.ino` with a minimal host hardware shim. Nine checkpoints through 1900 one-millisecond loops match the reference's intervals, HOLD state, sample index, scheduling and displayed pixels, including square/DC changes. The host also checks the actual Timer1 register setup, 0x3D fallback probe and reset constructor pin. An initial frame-restart scheduling difference was found by this independent comparison and corrected in the reference, not hidden by relaxing the test.
- Display-transfer latency is deliberately excluded from the loop-level teaching reference. Host rollover is not used as AVR proof; bounded unsigned-wrap behavior has separate unit cases. The shim does not emulate the Adafruit library's electrical reset pulse or I²C protocol.
- Full application TypeScript and production build pass with the public reset correction. Final private-board/flex/metadata refinements also pass focused strict fixture/controller TypeScript.
- `inspect-scope-source-boards.cjs` passes at 1300/390 px. All 94 owners have actual nonempty visible geometry. All 210 modeled SMD contact group positions match source transforms, including the thirty display-flex bonds. Six representative top/underside/contact/pixel/bridge parts per width are inspected and physically clicked after first selecting a different owner; the clicked owner and actual material highlight are checked. This is not an exhaustive direct-click test for all 94 owners.
- `inspect-scope-guide-regression.cjs` passes against the compiled app at 1300/390 px. The existing five-stage guide remains available, the reset map and downloaded constructor agree, and TIME/HOLD/DC operation of its existing demo remains functional. It remains a five-stage project while its sixth workshop is pending.

Logs: `/tmp/scope-all-tests.log`, `/tmp/scope-source-types.log`, `/tmp/scope-final-build.log`, `/tmp/scope-source-boards.log`, `/tmp/scope-guide-regression.log`. Screenshots: `/tmp/scope-source-bench-{width}.png` and the six inspected owner images.

## Remaining before sixth-stage release

Build the insulated wrist mount and carrier, separately labelled TIME/HOLD mechanisms, 1 kΩ input and optional DC pot, actual source-mapped removable harnesses, ordered Mini-B/computer and power-bank handoff, faithful OLED capture presentation and powered link/reset gates. Add guided fitting/reversal/pause, source switching, saved progress, a matching finished demo and compiled six-route verification. Do not increment the workshop count or publish a sixth stage before these are ready.

### Candidate wrist-layout investigation (not yet built or fit-verified)

Investigate stacking the unchanged source-board orientations over a roughly 50 × 62 mm insulated base rather than spreading both boards into an oversized flat panel. A candidate has a carrier PCB top at 5.6 mm, Nano PCB bottom at 16.1 mm and OLED PCB bottom at 24.5 mm, with a prepared downward-facing OLED header. The OLED's source mounting centres are x=±16, z=±11.25 mm, outside the Nano's z=±8.89 mm edges; actual post radii, retainers and harness clearances still need geometric proof. Carrier external terminations near z=±16.51 mm may separate them from the OLED header at z=−11.18 mm. A front TIME/HOLD bar near z=25 mm could leave the Mini-B face accessible from the left. These are starting coordinates for the next fit study, not fabrication dimensions or completed assembly evidence.
