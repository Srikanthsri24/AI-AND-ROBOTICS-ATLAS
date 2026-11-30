# Arduino Bluetooth home — workshop firmware checkpoint

Status: verified firmware reference for the released `directory-52` sixth workshop. Final workshop validation is recorded in `bluetooth-home-release.md`; earlier private implementation history is in `bluetooth-home-workbench.md`.

The browser reference in `src/data/bluetooth-home-firmware.ts` processes one UART byte at a time. It keeps physical room/porch outputs separate from received reply bytes. Known commands return `R0 P0\n` with the corresponding flags; unknown bytes return `ERR\n` without changing lamps; CR/LF are ignored. Outputs change before reply transmission. A missing acknowledgment must never be presented as an unchanged physical lamp.

RTS-HIGH windows can interrupt replies. The reference follows the sketch's shared 500 ms wait budget, including the subtle case where RTS falls LOW after the budget: the sketch still permits that byte. A blocked reply may therefore be absent, partial, or complete. CTS is HIGH while the sketch sends its reply and LOW afterward; the host harness checks these levels and output pins against the unmodified downloadable sketch.

`tests/bluetooth-home-firmware.test.mjs` runs the actual `public/project-files/bluetooth_home.ino` through a compiled C++ host harness. Its matrix covers all 256 input bytes × four prior lamp states × nine RTS schedules = 9,216 cases, plus explicit missing/partial acknowledgment, all-off and ignored-line-ending checks. The fake SoftwareSerial implementation uses rounded nominal 9600-baud 8N1 frames (1,042 μs); this verifies program control flow under that explicit timing model, not AVR instruction-cycle timing, radio latency, buffering, voltage compatibility or real hardware.

Physical-source reference: [Adafruit Bluefruit LE UART Friend pinouts](https://learn.adafruit.com/introducing-the-adafruit-bluefruit-le-uart-friend/pinouts). RTS LOW means the module can accept MCU data; CTS LOW permits module TXO output. The project uses D2/TXO, D3/RXI, D4/CTS and D5/RTS; it must not inherit the car model's grounded-CTS/unwired-RTS explanation.

Release requirements remain: unique cardboard room/porch scene with actual white LEDs, separate 220 Ω resistors, Uno/Bluefruit geometry, named wires and clear surface labels; fitting/connection animations; USB and radio gates; lamp state retained across BLE-only reconnect; explicit status-query recovery; all six routes; real-surface picking/highlighting and moving labels; local/compiled desktop and phone checks; final build and inventory audit.
