VISIONARIESAI — MINIATURE TAGGED RECYCLING SORTER
Arduino Uno R3 / Arduino C++ / positional micro servos

Keep these three source files in the SAME recycling_sorter folder:
  recycling_sorter.ino
  R82Control.h
  R82Calibration.h
Open recycling_sorter.ino in Arduino IDE. The ZIP also includes this README.

1. WHAT THIS BUILD DOES
An upper infrared beam notices a newly inserted miniature. It clears as the
sample reaches the lower hold floor. A fixed white LED illuminates its matte
colour band. Black/white normalization and two taught colour references select
bottle, can or return. The floor stays closed while the trough aims. A real
block-then-clear passage through the selected exit is required. The floor then
closes and the trough returns home. Bottle/can passages earn one classroom
point; an unknown tag returns without a point. This recognizes taught TAGS,
not arbitrary plastic/metal, barcodes, real currency or a material's chemistry.

2. PREPARE THE HARDWARE
Use the miniature dimensions and wiring in the matching guide, lightweight
samples, positional servos and the specified prepared adapters. A full-size
bottle/can will not fit. Check the real selected sensors' voltage/output specs.
The model's prepared active-low receiver adapters have 5V/GND/signal contacts.
Check each real receiver's output at its input before using this sketch.

3. PIN MAP
  D2  intake receiver signal (active LOW, INPUT_PULLUP)
  D3  bottle exit receiver signal
  D4  can exit receiver signal
  D5  return exit receiver signal
  D9  hold servo signal
  D10 swivel servo signal
  A4  APDS9960 SDA
  A5  APDS9960 SCL
  Uno5V -> low-current sensor/reader supply and the 220-ohm LED branch
  UnoGND -> logic return, LED cathode and motor common signal reference
  Independent regulated 5V -> servo positive distribution ONLY
  Independent negative -> motor return and common signal reference
Do not join motor positive to Uno5V. Select the real supply/wiring from both
servos' stall-current ratings. The LED anode is fed only through the series
resistor. The 170-contact mini-board has separate five-contact ties, not long
power rails. Follow the named endpoint pairs in the matching workshop.

4. INSTALL / VERIFY / UPLOAD
Arduino IDE: choose Arduino Uno and the actual connected USB port. Install
Servo by Arduino and Adafruit APDS9960 Library by Adafruit through Library
Manager, including Adafruit BusIO when prompted. Use a current Arduino AVR
Boards core (this sketch uses Wire.setWireTimeout). Leave the motor supply OFF.
Click Verify, then Upload. The Atlas teaching upload never flashes a real board.

5. CALIBRATE MECHANICAL NEUTRAL FIRST
With horns unloaded and source power off, power/program the Uno by USB. The
sketch initializes both signals to 65 degrees. Test the actual unloaded servo
travel, then turn power off and fit the gate closed and trough centred at those
neutral commands. The model uses relative gate 0..35 and swivel -35..+35 degrees.
Real servo endpoints and horn orientation need checking; do not force a stop.
Use the separate motor source only after inspecting mountings, couplings, all
wires, common reference and clear chutes. Recheck after any wiring/source change.

6. SERIAL MONITOR / CALIBRATION
Set Serial Monitor to 115200 baud. Commands are case sensitive; a newline is OK.
  ?  show help and current references/status (while stopped)
  b  capture the matte black reference
  w  capture the matte white reference
  B  capture the blue sample's taught band
  G  capture the green sample's taught band
  c  clear references (an active cycle will fault)
  a  acknowledge your manual source/wiring/coupling checks
  s  arm one cycle, THEN insert one NEW sample through the upper beam
  x  stop the controller and clear the manual-check acknowledgement
  r  reset a latched fault, without pretending the rig is empty or home
  h  confirm you have emptied the rig, then request a slow manual return home

Keep the gate closed and fixed white lamp lit. Place the black surface at the
reader, wait for a fresh stable response, send b, remove it; repeat with white/w.
Present each coloured miniature at the hold floor, wait until settled, then B
or G. The bands must look distinct to the sensor. New black clears white and
both taught tags; new white clears both tags. Remove the reference stand before
sorting. A rejected reference does not replace the previous valid calibration.
For a real board, calibrate REAL raw counts; do not paste the browser's relative
RGB values. The sketch reads ATIME and rejects values near its integration-
specific count limit, as well as the sensor's analog saturation flag. Reduce
light/gain if readings saturate. After a failed sensor startup,
repair the circuit and reset. Calibration and counters are RAM and reset on a
real power cycle. The browser retains its learner-session history until reload.

7. RUN ONE CYCLE
Remove old/held samples, clear exits and inspect the rig. Send a only after
checking motor power, wiring and couplings. If necessary, with the EMPTY rig,
send h and watch both mechanisms home; inspect the actual positions. Send s,
then insert one new miniature. Watch entry -> settle -> colour -> aim -> release
-> selected exit -> close -> home. Do not insert the next sample mid-cycle.
Short S records report phase, reason identifier, route, confirmed passages,
recycling points, manual-check flag and raw-data freshness. Phase values and
reason identifiers are defined in R82Control.h. Use ? while stopped for help.

8. TEST THE FAILURE CASES
Test each receiver's LOW/clear level separately, then all three correct routes.
Unknown tags must use return, with no point. A jam/missing exit must not earn a
point. A wrong exit must fault. Stop and disconnect motor power before clearing
or adjusting parts. Empty the rig, inspect it, reset the fault, acknowledge checks
and home it before re-arming. A missed sampling deadline clears acknowledgement;
check wiring, I2C bus and Serial traffic instead of assuming a pulse was seen.
No exit passage is invented from a timer or from a software bin label.

9. WHAT THE BROWSER KNOWS THAT THE UNO DOES NOT
The browser observes actual modeled contact metals, prepared wires, powered
paths, beam geometry and load/coupling angles. This physical Uno wiring has no
servo voltage, coupling, force or external shaft-position sensors. Its angles
are ESTIMATES of the commands it sent. 'a' is your manual acknowledgement, not
an electronic measurement. An open INPUT_PULLUP receiver lead can look clear.
The shared transaction/calibration kernels are compared by compiled tests, but
these different adapters do not provide identical physical fault coverage.
The browser uses a relative classroom reflectance model; the board reads real
APDS9960 data. Keep those measurements separate and calibrate each setup.
