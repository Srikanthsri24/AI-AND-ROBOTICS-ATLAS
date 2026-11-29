# Continuous balancing operating session

`balance-operating-session.ts` owns the supported checks, sources-OFF manual release and fresh floor startup. `BalanceOperatingView.tsx` renders that state in one canvas with the same mounted hardware, rather than swapping independent prepared scenes. The private handoff fixture begins with the previously verified fitted rig; the production fitting controller supplies evidence derived from all 78 actual placement records. The fixture’s prepared state remains explicitly separate from learner completion.

## Entry and sources

There is no all-ready constructor default. Entry requires the actual frame, drive, electronics, source and distribution assembly IDs; all four motor leads fully fitted; every logic, bus and control lead; both USB plugs fully seated; both VM connectors fully seated; and the final closed-support state. Accepted evidence is copied and frozen. A changed physical assembly needs a newly validated operating session, not reuse of earlier check records.

Supported wheel VM requires initialized logic and a stopped sketch. Floor VM requires a newly armed floor reference while the chassis is held. Both phases require VM OFF before USB can be switched OFF. No source can enable during manual release. These are application interlocks, not claims that a missing standby lead electrically disables the pulled-up carrier.

## Timed check records

The controller advances the existing sketch/motor model at 1 ms boundaries. It observes each l/r pulse beginning and ending, qualifies the entire powered interval and checks actual angular displacement. A long render frame cannot skip the start/end evidence. Early x or interrupted source power does not earn a completed check. Each channel has its own record.

Both checks must finish, both sources must be OFF and both coasting speeds must fall below 0.000001 rad/s before unclamping can begin. The exact tyre angles remain physical state; switching USB OFF clears the electronic reference without resetting those angles.

## Manual release and floor entry

The nine release steps use the existing validated release pose function. Integer elapsed milliseconds produce each step's normalized progress; playback stops at the end until the learner continues. Advancing requires the previous endpoint. Back-navigation is allowed only at the current step's start, returning to the previous endpoint without a pose jump. A partial step must first be rewound deliberately.

All release transforms preserve the bench tyre phases. At completed floor placement, `balanceFloorInitial(bench.angles)` carries them into the free-body model. The new floor controller starts OFF with zero bias/integral and no active calibration. It must boot and calibrate again before powered feedback. Individual l/r tests remain restricted to the closed jig.

## Renderer and evidence

The chassis axle, moving jig root, tyres, shafts and retainers receive their motion transforms together in `useFrame`. This prevents a React position update from racing ahead of the wheel transform/inspection snapshot between frames. Static detailed hardware stays memoized; actual geometry and conductor buffers survive the transition. Camera fitting includes the lift/transfer envelope, then follows the floor robot while the empty jig remains aside. Development inspection hooks are gated by Vite's DEV flag and cleared when the view unmounts.

The native handoff test observes actual mesh/root transforms, live Play/Pause, a backward step boundary, unchanged object identities and all 53 conductor buffers, unchanged carried tyre phases, a new floor reference, and real rolling from those phases during feedback. Independent data tests exercise incomplete assembly, seating, source guards, early/partial checks, coasting, all nine transitions, immutable evidence and fractional time partitioning. The separate floor-dynamics and sketch-parity suites remain applicable.

Still required before publication: integrate the actual fitting records and combined rover/balance route; finish cable dressing and refresh contact/reference audits; reconcile BOM/2D guides; audit all interactions and descriptive coordinate conventions. In particular, reconcile historical front/rear and left/right labels with the explicit +Z sensor-side pitch convention without silently renaming persisted IDs. The controlled scene and prepared handoff fixture do not by themselves constitute a completed directory-36 workshop.
