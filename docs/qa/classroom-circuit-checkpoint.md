# Classroom breadboards and contact fit — private checkpoint

Project directory-50 remains unregistered as a public sixth stage. Totals stay 96/150 Phase 1 workshops, 54 remaining; all 61 Phase 2 guides remain unpublished.

## Physical circuit improvements

Replaced the switch station’s decorative hole marks with an authored 83 × 55 × 10 mm, 400-contact breadboard and added the guide’s second breadboard to the range station. The geometry follows the existing Atlas PiClimateBreadboard construction, with project-specific contact ownership and wiring. It is a teaching envelope, not a new claim of manufacturer CAD. Each board has 30 columns, two independent five-contact banks, four independent 25-socket rails, a centre trench, open top apertures, lower chambers, metal bars, rings and paired spring-contact leaves. Instances keep the repeated contacts efficient while actual strips/rails have distinct selectable owners.

Switch circuit: Uno D9 → B11/A11 → 220 Ω resistor → A15/E15 → LED anode; LED cathode E16/B16 → front GND rail. D2 enters B24/E24; the tactile switch spans E24/E26 and F24/F26 across the trench, with J24 returning to the same front GND rail. The two pairs connect internally through the fitted switch, not through a bare-board short between columns. Insulated jumpers stop above the board; narrow metal pins enter the actual holes. Bent resistor leads and the LED/tactile legs end in their assigned holes.

Range circuit: 5 V/VCC uses strip A–E5, D5/TRIG uses A–E11, D6/ECHO uses A–E17, GND uses A–E23. Uno leads use each strip’s B hole and sensor leads its D hole. Four authored hollow female housings with internal clips mate with the existing HC-SR04 pins; supply rails are unused in this circuit. The two station circuits and controllers remain separate.

## Inspection and evidence

An explicit See inside the housings mode makes breadboard plastic and sensor connector housings transparent for teaching inspection. It allows clicking the actual metal inside, rather than a proxy marker or simplified diagram. Wiring and power state do not change. Normal opaque plastic inspection is restored when the mode is hidden. Mode retention through navigation and clearing it on a new-classroom reset pass in the native inspection script. Switch contacts and Range contacts camera views provide closer equipment framing. Static breadboards and circuits are memoized; the switch updates its actual cap/contact/LED using scalar motion/power props.

All fourteen focused tests pass: the eleven classroom controller/motion/report cases plus three new circuit cases. The circuit tests cover 400 unique contact coordinates per board, 2.54 mm pitch and independent banks, the active-low switch path without bypassing the separate resistor/LED series nodes, and four separate range strips with distinct source/destination holes. These are authored reference/connectivity tests, not compiled Arduino timing parity or a general electrical solver. Focused strict TypeScript, including unused-local/parameter checks, passes for the complete workshop import graph.

Native Chrome desktop and final 390×844 phone workflows pass all 81 actual owner selections, highlights and visible surface labels, including each used strip, unused independent strips, all rails and the sensor contacts exposed by cutaway. Both moving USB labels, switch/LED states, both measured ranges and No echo, the passive route, actual downloaded notes/observations, interrupted-placement retention and reset continue to pass. No page errors or horizontal overflow were observed.

Twenty used top apertures were ray-tested against their actual rendered roof meshes: the centre ray passes through, while a 0.9 mm offset ray hits solid plastic. This is bounded aperture verification, not a ray test of all 800 holes. The existing support seating and rendered 60 cm transducer/card checks also pass.

The separate actual-mesh contact inspector checks 23 inserted tips: seven switch-station jumper endpoints, two LED legs, two resistor leads, four tactile legs and eight range-board jumper endpoints. Cylinder or final tube-ring vertices are compared with the real transformed contact bars and both instanced spring leaves. All hole-axis, inserted-tip, bar and spring fits pass a 0.001 mm tolerance. Observed maxima: axis error 0.000003663 mm; tip error below 1.5e-13 mm; bar gap below 8.95e-8 mm; spring gap below 0.000004348 mm. The initial ten-sided resistor tubes left approximately 0.0122 mm at their faceted side extrema; twelve-sided end rings close that rendering gap. Detailed final measurements are preserved in classroom-contact-fit.json.

Whole switch/range/route and contact-interior renders were inspected. These checks establish the named poses and surfaces, not every possible mesh collision, material behaviour or real hardware current.

## Before publication

Still required: learner-driven individual component/wire assembly and power-off preparation; further sensor mounting and USB contact/mating checks; explicit missing-echo fault presentation; complete six-stage integration and learner guidance; full application TypeScript/build and independent compiled desktop/phone flows. Separate LED polarity and switch contact-pair callouts can accompany those assembly steps. The new physical contact models are prepared references until that sequence is complete. No public registration, production build or deployment is included in this checkpoint.

Subsequent assembly checkpoint: learner-driven eighteen-step placement, independent wire owners, assembly/power guards, staged moving labels and cancellation are implemented and documented in `classroom-assembly-checkpoint.md`. The previous remaining-work list above is historical; the current release gates are in the newer report.
