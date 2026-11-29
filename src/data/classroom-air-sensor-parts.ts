import cad from './classroom-air-cad-meshes.json';
import board from './classroom-air-board-layout.json';
const roles:Record<string,[string,string]>={
 pcb:['Carrier PCB','Supports the sensor module and routes supply, ground, clock and data through its factory copper traces. The round plated openings belong to the mounting and external header rows.'],
 'upper-case':['Blue sensor shell','Covers the factory sensing chamber while leaving its manufactured air openings clear. This is the sensor module, mounted on the separate carrier PCB.'],
 'lower-case':['Lower sensor housing','Supports the internal sensing and air-handling assembly. Its openings and mounting features come from the manufacturer CAD, rather than a solid substitute box.'],
 'blower-cover':['Black blower cover','Sits over the circular air mover. Virtual inspection lifts the model covers so you can look beneath them; the normal project uses the complete factory module.'],
 blower:['Internal air mover','Moves air through the sensor module when sensor power is present. Its model rotation is deliberately slowed for inspection and does not represent measured RPM. It is separate from the Uno indicator outputs.'],
 CONN3:['Right STEMMA QT socket','Provides an alternative four-contact supply, ground and I²C connection. The classroom reference build uses the external header row; this socket is part of the same carrier-board interface.'],
 CONN4:['Left STEMMA QT socket','Provides the second four-contact board interface. Its recessed connector housing and contacts are distinct from the sensor module’s factory connector.'],
 JP2:['Factory sensor connector','The fine-pitch two-row socket joins the sensing module to the carrier PCB. The learner’s VIN, GND, SDA and SCL hookup points belong to the external header row.'],
 U2:['U2 · 3.3 V regulator','Conditions the carrier’s local logic supply. It connects to nearby supply capacitors and the board’s factory traces; it is not a jumper-wire socket.'],
 IC1:['IC1 · power-conversion controller','Works with the surrounding factory power components to supply the sensor module. The external I²C signals travel through a separate interface circuit.'],
 Q2:['Q2 · interface transistor package','Part of the board’s factory interface circuitry beside the resistor network. The reference build connects to the labelled external SDA and SCL pads.'],
 R3:['R3 · resistor network','Groups several resistors in one factory-soldered package beside the I²C interface. Its board traces support the external clock/data interface.'],
 D1:['D1 · board power indicator','The small green lens shows board power in this model. It is separate from the red and green classroom status LEDs, which are controlled by the Uno.'],
};
export const airSensorParts=[...new Set(cad.meshes.map(mesh=>mesh.id))].map(id=>{
 const ref=id.slice(4),element=board.elements.find(e=>e.name===ref),role=roles[ref],nets=board.signals.filter(s=>s.contacts.some(c=>c.element===ref)).map(s=>s.name).filter(name=>!name.startsWith('N$'));
 const type=ref.startsWith('C')?'capacitor':ref.startsWith('R')?'resistor':ref.startsWith('D')?'diode':'factory component';
 return{id,label:role?.[0]??`${ref} · ${element?.value??''} ${type}`,description:(role?.[1]??`A factory-soldered ${type} in the carrier’s local circuit. Its value and placement come from the board design; it is already installed before the classroom hookup.`)+(nets.length?` Named board connections: ${nets.join(', ')}.`:'')};
});
