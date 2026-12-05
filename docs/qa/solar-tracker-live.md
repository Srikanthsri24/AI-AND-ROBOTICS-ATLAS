# Solar tracker programming and functional trial

Private entry: `scripts/fixtures/tracker-live.html`. Reusable modules are `TrackerProgramming`, `TrackerPreparedBench`, `TrackerTrialLamp` and `TrackerLiveWorkbench`. Directory-60 is still not registered for public release. This trial restores the prepared mechanical and electrical assemblies; it is not evidence of complete guided assembly.

## Programming lesson

Three deliberate preparation cards cover Arduino Uno/port selection, Adafruit SHT31 library setup and loading the actual supplied `dual_axis_solar_tracker.ino`. Servo and Wire come with the AVR core. The full read-only Arduino C++ source and download are available without leaving the product, with explanations of ADC acquisition, paired differences, thresholds, limits and weather reporting. The physical Arduino instructions distinguish Arduino IDE Verify/Upload from the browser's practice installation.

Practice installation requires all preparation steps, both seated USB plugs, no moving USB connector and servo output off. Its timed progress can pause/resume, and the pure session model handles interrupted power. It does not compile or upload to a physical device. The installed flag survives USB power cycles within this mounted page; reload/navigation checkpoint persistence is not implemented yet. The browser controls disable USB/source changes during the installation sequence. No backend or external video is used.

## Working model

The retained sketch-equivalent controller consumes `trackerHeadReadings` at the actual physical pan/tilt pose. Those readings use the actual indexed card volumes and four independent CdS dividers, not the old simplified `trackSun` function or a pre-scripted animation. The four-cell values are visible beside their TL/TR/BL/BR and A0–A3 names. Moving the learning lamp gradually changes their shadows and requests bounded 2-degree steps through D9/D10.

Requested and physical angles remain distinct. Physical motion requires the complete prepared command/reference and plug paths, USB, installed sketch and separate motor supply. Turning motor output off preserves actual pose while the controller can continue changing requests; restoring USB clears controller SRAM and reprobes weather without erasing the model's installed flag. Reset uses the real setup behaviour. Dark hold preserves the last requests while weather rows continue at one second. Temperature/humidity controls remain independent from steering. The 3D computer and page serial display show the same requested-angle rows at 115200 baud.

The prepared circuit helper explicitly restores all non-USB connections as fitted. It is valid for this prepared scene only; complete assembly must use the actual fitting/contact state before admission to powered trials. CdS resistance response and no-load 180 degrees/second motor slew are stated illustrative models, not calibrated sunlight, motor-load or electrical simulations.

## Interaction and presentation

All **247** named part owners are unique and present in the integrated scene. Selecting a part labels an actual rendered triangle, with an explanation and a focus control. Actual surface clicks are independently checked for the source rocker, panel, four cell faces and both motor cases in the live scene. Other subassembly owners have their separate retained native evidence; the live script does not claim to directly click all 247.

The lamp is visible in the study frame, has an authored lens/housing and a directional beam toward the actual head. Its shadow bias avoids new self-shadow speckling. The panel finish reduces the broad white clearcoat glare under this light while preserving its dimensions, texture filtering, nine surface-bound strips and depth offsets. Dark-blue close-ups were reviewed. Mechanical ring shapes/extrusion options and servo-contact extrusion options are retained across renders; static board/hub assemblies are memoized. This avoids reconstructing static hardware every tracking step.

At phone widths, the preview stays visible while the lamp controls scroll beneath it, and Frame tracker restores the study view after a close-up. Buttons have readable navy/purple/disabled colours. Desktop overview, panel close-up, phone page and phone-controls screenshots were visually reviewed. The initial source-view image remains a private checkpoint rather than a finalized public workshop header.

## Verification

- Two programming tests pass: prerequisites, source/USB gates, pause, interruption, completion and retained installed flag through USB loss.
- Fifteen combined programming/runtime/head tests pass, including geometric acquisition, steering signs, dark hold, weather boot latch, physical slew and fractional frame timing. The full current tracker suite is recorded in `/tmp/tracker-all-unit.log`.
- Focused strict TypeScript passes for the new modules and their imports.
- `inspect-tracker-live.cjs` passes at 1300/390: actual supplied source text, preparation/USB gates, paused practice installation, successful setup/weather probe, direct physical rocker, gradual two-axis acquisition, rendered transforms matching actual angles, retained base and servo-case geometry, paused runtime, direct panel/four-cell/two-case clicks/highlights/explanations, dark hold with two continuing weather reports, independent motor-supply interruption, USB reboot, retained model flash, no page errors or horizontal overflow.
- The phone flow passes again after adding the sticky preview. `TRACKER_WIDTHS=390` narrows the retained script to that changed layout; default covers both widths.
- `inspect-tracker-live-visual.cjs` captures initial/installed/close-up states at both widths, verifies the lamp's actual shadow settings, 247 registered owners, error/overflow checks and the phone preview remaining on-screen beside the controls. Pure material/shadow/copy changes did not require repeating unrelated conductor clearances.

Logs: `/tmp/tracker-live-native.log`, `/tmp/tracker-live-mobile.log`, `/tmp/tracker-live-visual.log`, `/tmp/tracker-live-unit.log`, `/tmp/tracker-live-types.log`. Images: `/tmp/tracker-live-1300.png`, `/tmp/tracker-live-390.png`, `/tmp/tracker-live-panel-1300.png`, `/tmp/tracker-live-panel-390.png`, `/tmp/tracker-live-mobile-controls.png`. All native Chrome jobs completed and closed.

## Release work still required

Complete the mechanical-to-wiring guided assembly with animation, undo and actual contact admission, save/restore checkpoints, align all five existing guide stages with the detailed kit/head/indexed horn, integrate narrated trials into the sixth workshop route and verify public navigation/responsive behaviour. Do not register this prepared scene as the completed workshop. Phase 1 remains 105/150 registered workshops; 45 Phase 1 and 61 Phase 2 guides/workshops are pending, preserving the full 211-project scope.

## Production build checkpoint

The full current tracker suite passes **54/54** together. `tsc -b` and `vite build` finish successfully: 4222 modules transformed, Vite bundle phase 32.05 seconds. The existing large-chunk warning remains; no new public tracker route was added. The rebuilt `dist` is the current public application snapshot, and does not contain the private fixture. The inventory audit passes unchanged at 150 published guides / 105 registered workshops, with the full 211-project scope retained. The integrated functional trial remains source-only/private until release work above is complete.
