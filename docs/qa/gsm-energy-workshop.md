# GSM Smart Energy Meter — implementation and verification

Project `directory-65` is registered as workshop110. Phase1 has110/150 verified workshops and40 remaining. Phase2 still has61 unpublished guides. The full211-guide objective remains active. This checkpoint publishes source to GitHub; it does not claim an AWS deployment.

## All six stages

1. Overview introduces the separate USB logic, measured5V resistor loop and protected modem battery. The cover is a render of this rig.
2. Components has eight distinct1920×1440 references of the actual kit geometry, explicitly labelled authored3D references. These are not manufacturer photographs. Ready cards retain the existing project-guide interaction.
3. Assembly shows the selected actual3D component beside its matching2D reference, with direct-surface selection, material highlighting and what/how-it-connects explanations. The same source-layout Uno/INA/FONA, resistors, breadboard, source, battery and keyed USB cable appear in the workshop.
4. Program & test provides ArduinoC++ preparation, INA219/BusIO, Uno selection, blank-recipient first upload, the two baud rates, wiring directions, source download and measurement/message checks.
5. Finished demo runs a separate prepared example. Its narration follows real source/input states: boot, open circuit, source off, actual return-plug lift/move/seat, each load measured for60 advanced simulated seconds, a frozen accepted snapshot and a second declined request while sensing continues. Pause freezes the meter and actual lead motion. Desktop has a side story; phone also has narration and playback controls beside the scene. Replay/stop work without completing learner progress.
6. 3D Workshop starts empty. Three chapters guide52 actual assembly actions, preparation/rehearsed upload and five fresh-data experiments. Each experiment explains why and gives a real use case. Recorded evidence compares open/440Ω/220Ω, a successful snapshot and an unavailable-network request. Results cannot be recorded from an old sample, changed inputs or a historical modem reply.

## Model and controller

The project-specific bench uses source-layout UnoR3/INA219 and a FONA800 derived from the retained manufacturer Eagle board. Actual board bores align with insulating supports and retaining hardware. The underside SIM holder is viewed through the clearance above the fixture. The170-point board has actual openings and two separately banded220Ω resistors. Sixteen leads have distinct two-ended fitting actions, with male plugs, female sleeves, stripped cores and source plugs. Both INA clamps open before insertion and close afterwards. The four-contact USB-A/B cable has separate selectable keyed plugs, shields, contacts and strain relief; the host case has an open port.

The return lead lifts, crosses and seats before the measured source can energize. The controller checks its actual rendered contact position as well as the motion state. Clamp geometry follows the assembly pose directly, preserving paused/reloaded progress. Source changes lock assembly edits. Fixed FONA/breadboard/support geometry is reused during runtime updates.

The browser controller follows the published sketch’s minimum250ms sample gating, initial priming, trapezoidal watt-hours, invalid-sample/gap rejection and boot sensor halt. Its separate virtual modem consumes emitted AT commands and supplies delayed replies; CMGS plus OK is required for acceptance. The requested snapshot remains frozen. Network failure does not stop sensing or repeat the SMS automatically. Invalid sensor readings are displayed as unavailable and cannot be recorded or added to energy.

## Checkpoints and navigation

Versioned compact checkpoints replay the guarded assembly actions. Partial fitting restores paused, including actual clamp and wire-end positions. The selected part, chapter, preparation, rehearsed-program state, selected load and recorded rows persist. Reopening switches all sources off and starts a fresh live energy session; prior evidence stays as history. Pending observations and SMS are not converted into completed results. Invalid/future/inconsistent checkpoints are rejected. Unavailable browser storage is explained and does not disable fitting. Public Overview/back and reload recovery pass.

## Evidence and scope

- **20 unit tests pass:** measured integration/comparison, sensor errors/gaps, snapshot and AT sequencing, timeout/retry rules, all ordered assembly transitions, distinct contacts/source headers, five guarded lessons, checkpoint validation/replay, physical return motion, observation-driven narrated outcomes and unique full-resolution assets/metadata. Run `node --test tests/gsm-energy-*.test.mjs`.
- **Full project TypeScript passes. Production Vite build passes**, with existing large-chunk warnings. Verification output was `/tmp/atlas-gsm-production.PId4z4`; the user's existing upload dist was not overwritten.
- **Full public six-stage journeys at1300×1100 and390×844:** eight images/ready cards; every selected component’s actual surface, role and matched reference; sketch; working narrated outcome; honest empty workshop, gated chapters, fitting and Overview/back/reload. `scripts/inspect-gsm-energy-public.cjs`.
- **Student flow at both sizes:** all three preparation cards and upload guard, five actual observations and recorded results, sources-off recovery of all evidence, exact partial fitting recovery and working fitting despite a simulated storage quota failure. `scripts/inspect-gsm-energy-learning.cjs`.
- **Narrated flow at both sizes:** real return-lead movement and paused geometry/clock, accepted and failed sends, continued measurement, replay/stop, example independent of learner storage. `scripts/inspect-gsm-energy-demo.cjs`.
- **Exact public recovery at both sizes:** checkpoints are constructed through guarded transitions, then real paused clamp and mid-wire positions are measured before/after reload and resumed to their final positions. `scripts/inspect-gsm-energy-recovery.cjs`. This isolates recovery; it does not pretend those seeded prefix steps were clicked in that run.
- **All52 actions replayed through the final phone UI**, including actual wire-end positions, completed lead selection, board bore raycasts, closed clamps and handoff to guarded programming. Earlier foundation runs replayed all52 at desktop/phone. Reproducer `GSM_VIEWPORTS=390 node scripts/inspect-gsm-energy-workshop.cjs`; default runs both sizes.
- **Compiled-site journeys at both sizes:** all eight actual component surfaces are selected without development-module imports; image/source loading, narrated accepted/declined outcomes, invalid-reading hiding/recovery and guarded Overview/back/reload pass. No page errors or horizontal overflow. `scripts/inspect-gsm-energy-production.cjs`, using `ATLAS_PREVIEW_URL` (default5209).
- Eight references and a cover have unique hashes and full resolution, with actual clicks/highlights and complete visible-owner metadata. `scripts/render-gsm-energy-guide-kit.cjs`. Phone compiled-demo and component renders, source-board images and lesson output were visually reviewed. Every native browser was disconnected/closed before the next GPU job or application change. The frozen150-guide/110-workshop cohort invariant passes.

Evidence is retained in `docs/qa/evidence/gsm-energy-*`; the latest additions include guided-tests, learning, public, recovery, final-assembly, kit-render, production, cohort-check and build-summary logs. Application/script/test/QA whitespace checks pass. Retained upstream board/README bytes preserve their original formatting and recorded hash.

## Teaching-model limits and provenance

This is a standalone static frontend. Upload is rehearsed locally, not sent to a real board. The radio is virtual and sends no actual SMS; real hardware needs compatible service and confirmed delivery. Supply/resistor response, connector interiors, dimensions/heights, fixtures, rendering and radio delay are authored educational approximations, not manufacturer dimensional, electromagnetic, battery, force or power-certification results.

FONA800 hardware by Limor Fried/Ladyada for Adafruit Industries; retained source, required README and CC BY-SA3.0 notices are in `asset-sources/adafruit-fona800` and `public/third-party/adafruit-fona800`. The FONA-derived layout/metadata/geometry remain under that license. Reproduce with `python3 scripts/extract-fona800-board.py`. Existing Uno/INA attribution remains applicable.
