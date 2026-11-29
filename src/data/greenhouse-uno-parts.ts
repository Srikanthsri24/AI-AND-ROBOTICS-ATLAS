import layout from './uno-r3-board-layout.json';
import type {GreenhousePart} from './greenhouse-ethernet';
export const greenhouseUnoParts:readonly GreenhousePart[]=[
 ['pcb','Uno R3 controller board','Supports the ATmega328P, USB interface and lower stacking contacts. Its insulating spacers keep the solder side above the dry bench.'],
 ['mcu','ATmega328P greenhouse controller','Runs the Arduino C++ greenhouse sketch. It reads soil at A0 and temperature at A1, commands the pump at D5 and fan at D6, and exchanges Ethernet data through the shield.'],
 ['headers','Uno stacking sockets','The Ethernet shield passes these contacts through to its upper sockets. Fit removable greenhouse jumpers in the labelled shield positions.'],
 ['usb','Uno USB-B logic-power socket','Receives USB logic power and upload data from the programming computer. The independent 5 V load source powers the pump and fan through their drivers.'],
 ['bridge','USB serial interface','The ATmega16U2 transfers programming and serial data between the computer and main controller. The greenhouse program uses Serial Monitor at 115200 baud.'],
 ['power','Uno power conditioning','The board’s factory power components support the logic supply. Its barrel input remains unused; the nearby load-supply barrel adapter is a different part.'],
 ['reset','Uno reset button','Restarts the sketch and its timing state. It does not empty the reservoir, remove collected water or change the physical soil sample.'],
 ['tracks','Uno copper traces','Factory board connections join the controller, power components and headers. They are separate from the removable greenhouse wires.'],
 ['programming','Uno ICSP headers','Factory programming and SPI contacts. The shield stacks onto the main ICSP connector; USB is used to upload this lesson’s program.'],
 ['leds','Uno power and serial indicators','ON follows the actual fitted USB source. RX and TX belong to USB serial activity. Power alone does not prove that a sensor or motor load is correctly connected.'],
].map(([suffix,label,description])=>({id:'greenhouse-uno-'+suffix,label,description})).concat(layout.headers.map(h=>({id:'greenhouse-uno-socket-'+h.name,label:'Uno lower socket · '+h.name,description:'This lower contact mates with the corresponding shield pin. Use the top shield’s labelled sockets for the removable greenhouse leads. Motor current comes from the separate load source, not a GPIO socket.'})));
