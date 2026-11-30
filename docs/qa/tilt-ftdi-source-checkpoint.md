# Tilt snapshot programmer: source checkpoint

Private, unregistered supporting data for directory-45. This is not a finished workshop or a rendered-model verification.

The pinned Adafruit FTDI Friend Rev B Eagle board and schematic are retained under asset-sources/tilt-snapshot/ftdi. Attribution and the original CC BY-SA license accompany the derivative. The extraction records 47 elements, 146 copper tracks, seven vias and 10,264 silkscreen rectangles. Standard Eagle mirrored copper layers swap faces; the source's explicit custom Pinguin top/bottom layers retain their assigned faces.

Six serial contact coordinates derive from the actual header pads. The proposed right-angle female connector's mouth positions and package heights are authored reference dimensions requiring rendered verification. VCC remains disconnected, TX crosses to camera U0R, RX crosses to U0T and grounds share a reference. The camera has a separate regulated 5 V / 2 A supply.

Verified: three source/reproducibility/contact tests and focused strict TypeScript passed. Pending: actual programmer geometry, USB and jumper mating, clear labels and picking, supply and boot-mode guards, assembly sequence and public workshop integration. Published completion count remains 91/150.

Private geometry pass: `TiltFtdiBoard.tsx` and `/scripts/fixtures/tilt-ftdi.html` now render the source-bored outline, merged face-specific silkscreen, six separate bent socket tails/springs, open socket housing, FT232RL leads, open USB envelope and underside selector pads. `node scripts/inspect-tilt-ftdi.cjs` passed six actual socket-mouth clearance rays, spring existence, both faces, cutaway and browser-error checks. Focused strict TypeScript passed. Top screenshot reviewed: labels and face orientation are readable; this is an intermediate package pass, with passives, copper, USB fixing details, source-matched housing refinements and actual click/highlight/label verification still required. Do not count this as a realistic finished model or release the workshop on this evidence.
