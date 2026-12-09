# Bluetooth Gamepad for Android Gaming — private workshop development

Project directory78 remains a published five-stage guide without a registered sixth stage. It is distinct from the existing analogue joystick gamepad project.

## Controller foundation

`src/data/ble-pad-controller.ts` models the supplied `public/project-files/android_ble_gamepad.ino` loop using six resolved active-low switch readings in GPIO25,26,27,32,33,14 order. It scans while disconnected, qualifies each raw change after20ms, publishes neutral on connection, requires every raw/stable input released before accepting commands, cancels opposite D-pad directions and emits two-byte hat/action reports only on change. Callers normally invoke it on the sketch's5ms cadence and must represent link transitions. It does not discover/pair physical devices or transmit radio packets.

Six focused tests pass, including all64 switch combinations, exact qualification boundaries, bounce, uint32 rollover and reconnect. No 3D model, observed physical switch circuit, assembly sequence or host-game integration is claimed by this foundation.

## Next implementation

Author the six-button D-pad/action layout and faceplate around the source-layout38-pin ESP32-DevKitC V4. Reuse the factual board geometry with gamepad-specific descriptions instead of car-specific GPIO explanations. Provide a real common-ground distribution without multiple plugs in one socket, actual four-leg switch ties, labelled connector ends and a matching Micro-B supply/upload path. Animate mechanical and wiring fits and admit resolved circuit readings to this controller; visual host pairing/report/game feedback stays a clearly identified browser demonstration. Verify actual part selection/highlight/labels, assembly and demo before adding a sixth route.
