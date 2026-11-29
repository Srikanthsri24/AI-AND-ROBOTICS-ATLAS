import type{GreenhousePart}from'./greenhouse-ethernet';
export type GreenhouseDriverChannel='pump'|'fan';
export const greenhouseDriverPrefix=(channel:GreenhouseDriverChannel)=>'greenhouse-'+channel+'-';
const elements=[
 ['driver-pcb','STEMMA MOSFET driver PCB','Carries the purchased switching circuit and its protective components. The separate load supply feeds V+; the Uno provides a logic command only.'],
 ['driver-pads','Driver pads and plated bores','Factory copper pads join the fitted connector, transistor, diode and supporting components. Keep the mounting and header bores distinct; isolate both sources before fitting external leads.'],
 ['driver-passives','Driver supporting resistors and capacitor','Factory resistors limit indicator current and the local capacitor supports the supply. Leave them fitted; external wiring uses the keyed input and two-position output.'],
 ['mosfet','AO3406 low-side switch','The logic-level MOSFET switches OUT− to the common ground. The load current passes through this switch rather than through an Arduino output pin.'],
 ['gate-pulldown','Gate pull-down resistor','The 10 kΩ pull-down tends to hold the gate LOW if the signal is disconnected. It does not replace the common ground between the Uno and external load supply.'],
 ['flyback','Driver flyback diode','The protection diode provides a recirculation path between switched OUT− and V+/OUT+ after turn-off. It belongs to this load’s own driver, separate from the other greenhouse load.'],
 ['driver-power-led','Load-supply indicator','Indicates voltage at this driver’s V+ input. A logic signal can be present while this light is OFF; that does not supply motor current.'],
 ['driver-signal-led','Logic-command indicator','Shows the incoming command separately from load-supply voltage. Its light is not a current, rotation or water-flow measurement.'],
 ['driver-input','Three-position GND / V+ / SIG input','The keyed input carries shared ground, separate 5 V load supply and the Uno command. The separate load supply must not be joined to the Uno’s USB 5 V output.'],
 ['driver-output','Separate OUT+ / OUT− terminals','Connect the load’s positive lead to OUT+ and its return to OUT−. Press the matching orange release tab to fit the stripped copper, then release it to grip the conductor. Keep the insulating jacket outside the contact. The two positions grip their leads separately; this is not a logic input.'],
]as const;
export const greenhouseDriverParts:readonly GreenhousePart[]=(['pump','fan']as const).flatMap(channel=>elements.map(([suffix,label,description])=>({id:greenhouseDriverPrefix(channel)+suffix,label:(channel==='pump'?'Pump':'Fan')+' · '+label,description:description+' '+(channel==='pump'?'D5 commands this pump driver; keep its output pair dedicated to the peristaltic pump.':'D6 commands this exhaust-fan driver; keep its output pair dedicated to the fan.')})));
