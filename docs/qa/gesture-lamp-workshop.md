# Contactless gesture-controlled lamp — directory80

Status: private candidate, not registered or shown as a completed workshop. The published registry remains117. The latest released project is directory79;33Phase1 workshops and61Phase2 guides remain.

## Component and optical foundation

The project has its own card base, slotted support foot, two separate support webs/strips, hollow bored shade, removable diffuser, three white LEDs with separately selectable leads, three formed220Ω limiters, four molded3mm optical housings, two mounting rails, actual mounting bores/fixings, prepared pigtail adapters, source-layout Uno and170-contact mini board. The original local Adafruit2167 pair photo informed the molded housing form; dimensions are authored nominal teaching geometry, not a factory CAD certification. Standard Uno/breadboard component geometry is reused; the whole workbench is specific to this lamp.

Native desktop and390px checks pass178 described physical owners /1130 retained nontext geometries. A narrow actual card mesh blocks left or right separately; a broad one blocks both. Moving the left receiver sideways misaligns only that path. Finite ray endpoints come from the retained sphere surfaces and transformed optical axes, not UI phase flags. The model treats solids/apertures nominally; it does not solve infrared photometry.

The support foot contains two actual rectangular slots. Native source-mesh raycasts find open slot centers and solid rims; each support web meets its own horizontal strip with zero gap and4.5mm overlap along the joint. The strips meet the top-cap edges while avoiding the six LED-lead bores. This corrects a gap found during visual review.

Desktop andphone actual pointer clicks on the optical lens, an LED anode and Uno D2 select the intended source owner, tint that actual geometry and retain the original mesh/geometry objects. The source Uno palette uses`#b78be8`; the authored lamp parts use`#bd95f4`. A first test expected the latter on the Uno too; it was corrected to the shared source's actual palette, with the exact pointer/owner check retained. Both browser jobs exited0 and explicitly closed.

Captures: `evidence/gesture-lamp-kit-desktop.png`, `evidence/gesture-lamp-kit-phone.png`. Fixture: `/scripts/fixtures/gesture-lamp.html`. The fixture explicitly remains unpowered; no LED current or firmware completion is fabricated.

## Controller and connection plan

`gesture-lamp-program.ts` matches the physical sketch's unarmed startup: both paths must stay clear70ms. Ordered interruption within650ms changes exactly one of four PWM levels0/85/170/255, with bounded levels. Simultaneous and incomplete gestures do not change brightness. uint32 timer rollover, power/known-input faults and independent branch currents are covered. Browser known-open-circuit stopping remains distinct from the behavior of a physically floating input.

`gesture-lamp-connections.ts` defines23 distinct leads, three independent220Ω limiters, seven Uno connections, ten sensor-adapter connections and six prepared LED tails. All physical contacts/holes are unique, including fixed resistor legs. Column2 A–E supplies four optical housings; column3 distributes ground through two explicit bridges to the right pair and the LED returns. No imaginary continuous mini-board power rails are used.

`gesture-lamp-circuit.ts` tests connectivity from supplied observations. Every lead opening affects its intended branch; each LED needs its own resistor and return. These tests prove the intended circuit graph, **not** yet the existence of rendered wiring or observed metal contact.

Nine focused tests pass across program, connections and continuous card-pose plans. The pose plans cross, lift, return and lower continuously. The broad card approaches above the paths and lowers across both together; it does not teleport laterally through both receivers. Native playback verifies the resulting actual scene trace: left-to-right `00→10→00→01→00`, reverse `00→01→00→10→00`, broad `00→11→00`, hold `00→10→00` lasting over650ms. The four trials used88/88/100/88 measured frames, had no scene teleports or page errors, and passed with teaching rays enabled. The browser explicitly closed.

## Still required before registration

Render and route all23 leads with real matching connector families and soldered LED tails; observe actual mating metal, spring ties and resistor contacts. Add the actual USB-A/B power/data/upload path, connect observed optics/circuit to the controller and individual LED/diffuser output, and show a convincing illuminated work area. Add retained component/connector assembly animations with clear why/how/check instructions. Align all five public guide stages, exact kit references, code/download and finished demo to this workbench; verify the normal six-stage desktop/phone journey and working demo before registering directory80.

Known incomplete mechanical detail: the alignment preview moves a receiver over the current circular mount bores. Before assembly release, replace those bores with actual travel slots and add a hollow pedestal/underside clamp nuts. Optical misalignment checks do not prove this mechanical detail complete. Exact proposed geometry and connector/route notes are in the local continuation plan.

Final focused tests9/9 pass using the repository’s TypeScript transpile hook for Node22 compatibility. Final incremental TypeScript check exited0. The public registry/menu is unchanged; no production release is claimed for directory80.
