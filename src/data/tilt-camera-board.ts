/** DFRobot's dimension drawing supplies the 27 × 40 mm outline, 22.86 mm
 * header-bank spacing, 2.54 mm pitch and 4.58 mm bottom offset. Its text table
 * instead lists 40.5 mm length. This model uses the drawing; package heights,
 * hole diameters and photo-aligned component envelopes are authored estimates. */
export const tiltCameraBoard={width:27,length:40,thickness:1.6,bankSpacing:22.86,pitch:2.54,bottomPinOffset:4.58,pinTop:8.75,drillRadius:.5,lens:[0,-9.5,8] as const,source:'https://wiki.dfrobot.com/dfr0602/'} as const;
const left=['5V','GND','IO12','IO13','IO15','IO14','IO2','IO4'],right=['3V3','IO16','IO0','GND','VCC','U0R','U0T','GND'];
export const tiltCameraPins=([-1,1] as const).flatMap((side,bank)=>(bank?right:left).map((name,index)=>({key:(bank?'R':'L')+index,name,at:[side*11.43,8.75,15.42-index*2.54]as[number,number,number]})));
export function tiltCameraContact(key:string){const pin=tiltCameraPins.find(p=>p.key===key);if(!pin)throw Error('Unknown camera contact');return pin.at}
const purpose:Record<string,string>={
 '5V':'Receives regulated external 5 V. The referenced DFRobot guidance specifies a 2 A supply; the serial adapter VCC stays disconnected.',
 GND:'Common return for the camera supply, IMU and 3.3 V-logic serial adapter. All three GND pins join the same board ground.',
 '3V3':'Supplies the matched Adafruit MPU-6050 breakout VIN at 3.3 V in this project. It is not the external 5 V input.',
 IO13:'I²C SDA to the IMU SDA contact. The downloadable sketch uses Wire.begin(13,14,100000).',
 IO14:'I²C SCL to the IMU SCL contact. The microSD slot stays empty because this project reuses its GPIO pins.',
 U0R:'Camera-board UART receive: connect to the FTDI adapter TXD at 3.3 V logic.',
 U0T:'Camera-board UART transmit: connect to FTDI RXD. TILT lines and encoded JPEG data reach the receiver over this path.',
 IO0:'Ground only for entering upload mode at reset. Release before run mode: the camera uses GPIO0 as its 20 MHz XCLK.',
 VCC:'Selectable board power-output contact. Leave it unused here; use the separately labelled 5V input and 3V3 sensor output.',
};
const part=(id:string,label:string,description:string,connection:string)=>({id:'tilt-cam-'+id,label,description,connection});
export const tiltCameraBoardParts=[
 part('pcb','ESP32-CAM carrier PCB','A two-sided black carrier with sixteen real plated header openings. It has no invented corner mounting holes.','The dimension drawing fixes the header positions. The workshop must retain this board by its edges rather than putting screws through its electronics.'),
 ...tiltCameraPins.map(p=>part('pin-'+p.key,p.name+' · '+p.key+' header contact','The square metal pin passes through its own PCB opening and insulating header collar.',purpose[p.name]??'Available board contact, left unwired by this tilt-snapshot sketch. Do not add unrelated connections.' )),
 ...['left','right'].map(side=>part('header-'+side,side+' eight-way header collar','Eight square openings separate the factory metal pins inside the insulating body.','Each contact keeps the source drawing’s 2.54 mm pitch. A jumper must mate with the chosen metal pin, not the black collar.')),
 part('module','ESP32-S shield enclosure','The marked metal can covers the processor module. The hidden chip is not represented as an exposed package.','Runs camera acquisition, I²C sampling and the filtered 20°/10° capture latch. This project uses USB serial rather than a Wi-Fi server.'),
 part('module-pads','Module edge solder pads','Gold/solder lands run along three edges of the processor module. Their appearance follows the source photograph.','These are factory connections to the carrier; external project leads use the labelled headers.'),
 part('antenna','PCB radio antenna','A flat meander occupies the clear end of the processor module, beside the shield.','No external antenna or network connection is needed for the USB snapshot lesson.'),
 part('rf-socket','Miniature antenna socket','A small ring contact sits on a light insulating base near the antenna end.','An external antenna connector is not fitted in this lesson; leave the factory RF selection unchanged.'),
 part('regulator','3.3 V regulator and tab','A black three-lead power package has a separate metal heat-spreading tab.','The camera board receives regulated 5 V and derives its local 3.3 V rail. Do not supply 5 V to UART or I²C signals.'),
 part('reservoir','Input reservoir capacitor','An orange polarised package sits near the regulator input.','Factory supply decoupling supports the camera’s varying load. It does not replace the correct external supply.'),
 part('reset','Reset switch','The small metal-framed switch has a movable dark cap.','A run-mode reset performs initialization and takes a new calibration reference after 250 ms. Keep the plate still at the intended zero.'),
 part('power-led','Board indicator LED','A small red lens is distinct from the large white flash emitter on the other face.','Its authored emission indicates supplied board power, not successful calibration or a captured image.'),
 part('psram','External memory package','An eight-lead package sits near the regulator end of the radio face.','The firmware requests a single QQVGA JPEG buffer in DRAM. Seeing a memory chip does not mean this sketch records to a card.'),
 part('passives','Factory support components','Small resistors and capacitors surround the regulator and camera connector.','These are photo-aligned package envelopes, not an extracted PCB netlist or user-fitted jumper circuit.'),
 part('sd-shell','Empty microSD socket','A thin open-ended metal shell surrounds the card space. The slot is deliberately empty.','GPIO13/14 are used by the IMU. This sketch sends JPEGs over serial and does not write to microSD.'),
 part('sd-contacts','Card socket contacts','Nine separate metal contact fingers remain inside the empty card space.','They are factory contacts, not the I²C jumper terminals. Keep the card slot empty for this project.'),
 part('ffc-body','Camera flex socket body','An insulating connector spans the camera face with a real open ribbon mouth.','The OV2640 flat-flex cable must enter straight with its contact face aligned before the latch is closed.'),
 part('ffc-latch','Camera flex locking bar','A dark retaining bar is separate from the light socket housing.','The bar retains the ribbon. It is not a power switch or a header to attach jumper leads.'),
 part('ffc-contacts','Camera flex socket contacts','Twenty-four visible contact tongues line the ribbon socket.','Factory camera data, clock and control travel through this connector; the IMU uses separate GPIO13/14 leads.'),
 part('ribbon','OV2640 flexible cable','A bent amber ribbon carries parallel copper traces between the connector and camera head.','The ribbon enters the camera socket and joins the small sensor board. It must not carry the camera assembly’s mechanical load.'),
 part('ribbon-pads','Ribbon insertion contacts','Twenty-four exposed gold strips align with the socket contact row.','These conductive ends mate inside the locked socket; the amber backing itself is not a contact.'),
 part('camera-pcb','OV2640 camera head','A small square camera substrate sits behind the optical holder.','The image sensor behind the lens supplies the scene that is encoded as a JPEG. A tilt reading alone is not a photograph.'),
 part('lens-holder','Optical holder','A square dark holder locates the threaded lens barrel above the sensor.','The holder keeps the lens centred on the sensor. The workshop image must be rendered from this actual optical pose.'),
 part('lens-barrel','Lens barrel and grip ribs','A dark cylindrical barrel has concentric grip ribs and an open front rim.','Its optical axis points away from the camera sensor. Camera placement and platform tilt change the rendered view.'),
 part('lens-glass','Front optical glass','A recessed blue-tinted optical surface sits inside the lens rim.','The final demo will render a real view from this lens location; the controller only requests a capture.'),
 part('flash','White flash emitter','The square pale package on the camera face is separate from the red board indicator.','The downloadable sketch does not drive the flash. Do not equate a snapshot request with a flashing white LED.'),
];
