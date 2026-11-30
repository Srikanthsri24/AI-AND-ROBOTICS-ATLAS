# Tilt camera physical setup logic — private checkpoint

`src/data/tilt-workshop-setup.ts` adds an explicit eleven-lead ledger and an assembly-state wrapper around the existing real-pose rig/controller reference. It is not yet connected to the learner UI or the physical jumper meshes and does not add a completed workshop.

Camera power requires external 5 V plus both supply and camera returns. USB cannot silently power the camera. The IMU requires its power, ground, SDA and SCL leads. Host serial availability requires USB, adapter ground, camera ground and crossed UART leads. Programmer VCC remains unwired. Camera seating affects initialization and later frame availability.

GPIO0 is sampled at reset/power-up: grounding enters ROM upload mode. Removing the jumper alone cannot start the application. The simulated IDE completion action requires powered ROM mode and complete host serial wiring; firmware survives subsequent power cycles. A released GPIO0 and reset start the real 250 ms calibration reference at the current physical plate pose. Supply loss stops sampling; reconnection restarts initialization. Host disconnect leaves autonomous execution running while removing receiver readiness.

Evidence: six setup tests, six existing rig tests, and thirteen combined setup/runtime/unchanged-sketch/actual-Python-receiver tests passed; focused strict TypeScript passed. Tests exercise missing individual wiring, failed uploads, latched ROM mode, calibration timing, power cycling, retained historical captures and standalone operation. No rendered setup claim follows from these pure state tests.

Remaining: represent/mate these exact endpoints in the 3D station, animate assembly, expose correct status/actions in the themed workshop UI, connect rendered JPEG delivery to receiver availability and realistic UART transfer/backpressure, then verify the complete guide flow before public registration. Published total remains 91/150.
