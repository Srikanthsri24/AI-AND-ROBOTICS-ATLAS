import type {SnakeCommand} from './android-snake';
export const snakePhonePlacement=[380,0,-225] as const;
export const snakePhoneKeys:readonly {code:SnakeCommand;caption:string;x:number;z:number}[]=[
 {code:'W',caption:'Wave',x:-12,z:5},{code:'L',caption:'Left',x:12,z:5},
 {code:'R',caption:'Right',x:-12,z:25},{code:'S',caption:'Centre',x:12,z:25},
];
export const snakePhoneParts=[
 {id:'phone-mat',label:'Handset placement mat',what:'A separate flat mat keeps the phone outside the moving links and wire loops.',connection:'This is a mechanical support. The phone communicates wirelessly and has no cable to the Uno.'},
 {id:'phone-shell',label:'Android handset frame',what:'The illustrated battery-powered phone sends uppercase command characters to the Bluetooth radio.',connection:'This standalone workshop simulates a phone link. For the physical build use the Android UART terminal described in the guide.'},
 {id:'phone-screen',label:'Phone UART screen',what:'Shows the phone connection and the last transmitted command. It does not show measured servo angles.',connection:'D3 is unwired, so this build has no Uno-to-phone return telemetry. Seeing TX W proves a tap, not joint movement.'},
 {id:'phone-camera',label:'Handset camera and earpiece',what:'These details identify the top of the handset and its screen orientation.',connection:'The snake uses Bluetooth UART; the handset camera is not part of this control path.'},
 {id:'phone-side-keys',label:'Handset volume and lock keys',what:'The edge keys are illustrated hardware details. Use the on-screen controls to operate this workshop.',connection:'They do not generate W, L, R or S commands. Clicking them inspects their location.'},
 {id:'phone-connect',label:'Phone Bluetooth connection control',what:'Connects or disconnects the simulated phone from the powered Bluefruit radio.',connection:'USB must power the Uno and radio first. Disconnecting the phone sends no stop byte; an existing sketch burst finishes on its four-second timer.'},
 ...snakePhoneKeys.map(key=>({id:'phone-command-'+key.code,label:`Phone ${key.code} · ${key.caption}`,what:key.code==='W'?'Sends W for a phase-shifted bending wave across the three joints.':key.code==='L'?'Sends L to command every joint 18° to the left of neutral.':key.code==='R'?'Sends R to command every joint 18° to the right of neutral.':'Sends S to return the joint commands toward 90° neutral.',connection:key.code==='S'?'The actual sketch slews by at most 2° per 20 ms loop. Independent servo power, common ground and each signal/harness must be connected to move the corresponding shaft.':'The byte travels wirelessly to Bluefruit, then through TXO to Uno D2 at 9600 baud. The sketch limits the burst to four seconds. This supported model bends on the bench; it does not demonstrate forward crawling.'})),
];
