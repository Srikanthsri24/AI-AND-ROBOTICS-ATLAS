import type { Build } from './guided-projects';

export const greenhouse={dry:34,fanOn:29,fanOff:26,pulseMs:1400,soakMs:12000};
export const smartGreenhouse:Build={
 id:'directory-37',title:'Smart greenhouse system (IoT Smart Greenhouse Kit)',
 outcome:'Build a model greenhouse that ventilates when warm, waters in measured pulses when dry, and reports its readings on a local Ethernet dashboard.',
 parts:[
 ['Arduino Uno R3','1','Samples the two analog sensors and runs the control loops.'],
 ['Arduino Ethernet Shield 2','1','Serves the greenhouse readings on a private bench connection. Use an Ethernet cable and a computer with an Ethernet port or adapter.'],
 ['SEN0193 capacitive soil probe','1','Measures relative moisture near the roots. Calibrate against two soil samples.'],
 ['TMP36 analog temperature sensor','1','Measures air temperature in the shade inside the greenhouse.'],
 ['5 V peristaltic pump with tubing','1','Delivers short pulses of water from a small reservoir.'],
 ['30 × 30 × 8 mm, 5 V two-wire fan','1','Exhausts warm air through the high rear opening. Its 80 mm lead stays clear of the rotor; fit the separate front guard.'],
 ['STEMMA MOSFET driver and lead','2 each','One switches the pump, the other switches the fan. Use the driver’s protected outputs.'],
 ['Regulated 5 V pump supply and adapter','1 each','Supplies both loads. Verify its current rating against the combined demand.'],
 ['170-contact breadboard and prepared harnesses','1 board + 1 set','Provides separate sensor and load power strips, a common negative reference and 21 fitted wires. The two positive supplies must remain separate.'],
 ['Insulated base with mounting bores and feet','1','Supports the dry control area and greenhouse. Use the prepared base; its underside counterbores receive the four controller screws.'],
 ['8 mm greenhouse frame and fixed corner caps','1 prepared kit','Four posts and upper/lower rails support the clear walls. Frame joints are supplied assembled; the roof lifts around its four fixed cap rings.'],
 ['Prepared clear wall panels','3','Left and right walls have cable entries or low air intakes; the rear wall has the high exhaust opening. Use the supplied relieved edges and openings.'],
 ['Wall retaining clips','12','Four retainers hold each wall to the frame. Fit the rear wall first, then the left and right walls; leave adjacent clip clearances open.'],
 ['Sliding service panes and double tracks','2 panes + 2 tracks','Separate grooves keep the panes apart. Slide the left pane behind the right pane to make the service opening for the pot.'],
 ['Removable clear roof and retaining clips','1 roof + 2 clips','Four clearance holes pass around the fixed frame caps. Withdraw both rear clips before lifting the panel; reseat it before refitting the clips.'],
 ['Fan guard and fixing stacks','1 guard + 4 stacks','Each corner uses a screw, sleeve, washer and nut. Keep the guard clear of the blades and fit all four corners evenly with sources disconnected.'],
 ['Fan cradle, exhaust screen and temperature support','1 each','Prepared wall fittings support the fan frame and TMP36 package. The external screen spans the exhaust aperture; it does not replace the close rotor guard.'],
 ['Controller mounting posts and lower screws','4 each','Thread the posts into the four base screws and lower the Uno onto its matching mounting points. The base must support the screw heads during tightening.'],
 ['Controller upper sleeves, top screws and washers','4 each','Support the Ethernet shield above the Uno, align the stacking and SPI headers, then retain the board through the open mounting holes.'],
 ['Dry-area driver supports and cable rests','1 prepared set','Keep both driver boards above the dry bench. The wall rest supports the unplugged soil connector during receiver and probe movements.'],
 ['Water reservoir, tubing and delivery support','1 prepared set','Start the model with 120 mL in its reservoir. Keep the inlet submerged, route the outlet above the receiver and prime the real tube before measuring flow.'],
 ['Graduated collection cup','1','Use a limited, empty receiving cup for the supervised flow trial. Record delivered millilitres and elapsed seconds, then isolate both sources before moving it.'],
 ['Plant pot, matching soil and drip tray','1 each','The removable pot sits in its own tray. Record dry and watered/drained references in the same potting mix and at the same probe insertion depth.'],
 ['USB-A to USB-B data cable','1','Connects the bench computer to the Uno for logic power and real Arduino uploads. Disconnect logic and independent load power before rewiring.'],
 ['Ethernet patch cable and bench computer','1 each','Connect the shield directly to an Ethernet port or adapter. Set the computer to 192.168.4.10/24; the example controller page is 192.168.4.20.'],
 ],
 assembly:[
 ['Mount the controller stack','With both sources disconnected, fit four posts to the prepared base using the lower screws. Lower the Uno onto the posts, add the upper sleeves and align the Ethernet shield headers. Fit the four upper screw and washer stacks without trapping connectors.','Both boards are retained above the dry base; the headers align and no mounting hardware touches a live contact.',[0,1,9,17,18]],
 ['Fit the greenhouse walls and service panes','Use the prepared frame and panels rather than cutting an assembled unit. Seat the rear wall and its four retainers, then fit the left and right walls with four retainers each. Insert the service panes into their separate tracks. Leave the roof off for device installation.','The walls are retained and the left service pane can slide behind the right pane. Intake openings and exhaust opening remain clear.',[10,11,12,13,14]],
 ['Install ventilation and prepare the water path','Lift the guarded fan by its fixed frame through the open roof and slide it into its cradle. Keep its pigtail in the side channel. Set the reservoir and pump outside the growing compartment, route the supported outlet above the receiver, and seat the removable pot in the drip tray.','The guard clears the rotor, the leads are clear of moving parts, and the dry control area is separate from the receiving water.',[4,5,15,16,19,20,21,22]],
 ['Place the two analog sensors','Insert the sensing area of the SEN0193 into soil up to the probe’s insertion mark. Keep the connector dry. Mount the TMP36 in shaded air away from the fan motor. With its flat face toward you and pins down, use the left pin for 5 V, center for A1, and right for GND. Leave both sources disconnected while positioning the package and keyed soil lead. Record reference measurements later, after checking the complete circuit.','The probe sensing area enters the soil; its upper electronics and connector stay dry. The temperature package is supported in shaded compartment air.',[0,2,3,16,22]],
 ['Wire the fan, pump and shield','Disconnect USB and the independent 5 V supply. Stack Ethernet Shield 2, connect both sensors and share the Uno ground with both driver boards. Give each load its own driver. Position the tube inlet in a small water container, and the outlet over the pot. Use a limited cup for the first watering trials.','The Uno supplies logic power only. Both loads get 5 V from the separate motor supply.',[0,1,4,5,6,7,8,20,21,23,24]],
 ['Measure flow, record soil references and close the roof','Start with the load supply OFF. Load the pump-flow example, prepare the collection cup and prime the tube. Measure delivered millilitres and elapsed seconds during a supervised trial. Isolate both sources before exchanging the cup for the plant and inserting the probe. Reconnect its keyed lead, load the soil-reference example and record the same mix at dry and watered/drained conditions. Load greenhouse logic with those recorded counts. With both sources OFF, lift and reseat the roof and refit both retaining clips.','The notebook contains actual dry/wet counts and a measured flow result. A viewed screen or selected example alone does not earn a measurement. Both roof clips are retained before the working trial.',[0,1,2,4,8,14,20,21,22,23]],
 ['Run control and telemetry trials','Upload the sketch with the load supply off. Connect the shield directly to a bench computer and set the computer’s Ethernet IPv4 address to 192.168.4.10 with subnet mask 255.255.255.0 and no gateway on that interface. Open http://192.168.4.20. Restore load power only after checking the readings.','Dry soil starts a short pulse, then a soak pause. Temperature has different fan-on and fan-off points. Disconnecting Ethernet stops updates at the computer while local control continues.',[0,1,2,3,4,5]],
 ],
 wiring:[
 ['Uno 5 V and GND','SEN0193 VCC/GND and TMP36 supply/ground','Sensor power'],
 ['SEN0193 signal','Uno A0','Analog moisture reading'],
 ['TMP36 center pin on the TO-92 package','Uno A1','Analog temperature'],
 ['Uno D5 and D6','Pump driver SIG and fan driver SIG respectively','Actuator commands'],
 ['External 5 V and negative','Both drivers V+ and GND; tie negative to Uno GND','Load power and common reference'],
 ['Pump and fan leads','Respective driver OUT+ and OUT−','Switched outputs'],
 ['Ethernet Shield 2 RJ45','Bench computer Ethernet','Private dashboard connection'],
 ['Shield D4 and D10–D13','Reserved for SD select and Ethernet SPI','Use other pins for control'],
 ],
 test:'At 115200 baud record dry and wet soil ADC counts first. Verify the fan starts at 29 °C and stays on until 26 °C or less. With a supervised dry-soil trial, observe a 1.4-second pump pulse followed by a 12-second soak pause. Refresh the local page and compare it with Serial Monitor. Unplug Ethernet and confirm the controls keep running on the Uno.',
 demo:['Greenhouse conditions','Mostly wet and cool','Dry or hot','Load off','Pump pulse or fan on'],
};

export const smartGreenhouseProgram={
 filename:'smart_greenhouse.ino',
 setup:'Install the Arduino Ethernet library. Keep the pump and fan supply off during upload and soil calibration. Use the direct private Ethernet connection described in Assembly. The Uno page refreshes every two seconds and provides readings only.',
 source:String.raw`#include <SPI.h>
#include <Ethernet.h>
const byte PUMP=5, FAN=6, SOIL=A0, TEMP=A1;
const int DRY_ADC=570, WET_ADC=300;
const int DRY_INDEX=${greenhouse.dry}, FAN_ON=${greenhouse.fanOn}, FAN_OFF=${greenhouse.fanOff};
const unsigned long PULSE_MS=${greenhouse.pulseMs}, SOAK_MS=${greenhouse.soakMs};
byte mac[]={0x02,0x41,0x54,0x4C,0x41,0x37};
EthernetServer dashboard(80);
EthernetClient client;
unsigned long sampled=0, wateringAt=0, soakAt=0, connectedAt=0;
int raw=0, moisture=0, lineBytes=0, requestBytes=0;
float celsius=0;
bool pump=false, fan=false, soak=false, valid=false;

void control(unsigned long now){
  if(pump && now-wateringAt>=PULSE_MS){ pump=false; soak=true; soakAt=now; }
  if(soak && now-soakAt>=SOAK_MS) soak=false;
  if(now-sampled>=250){
    sampled=now;
    raw=analogRead(SOIL);
    const int t=analogRead(TEMP);
    celsius=(t*5.0f/1023.0f-.5f)*100.0f;
    valid=raw>30 && raw<920 && celsius>-5 && celsius<60;
    moisture=constrain(map(raw,DRY_ADC,WET_ADC,0,100),0,100);
    if(!valid){
      if(pump){ soak=true; soakAt=now; }
      pump=false; fan=false;
    }else{
      if(celsius>=FAN_ON) fan=true;
      if(celsius<=FAN_OFF) fan=false;
      if(!pump && !soak && moisture<=DRY_INDEX){ pump=true; wateringAt=now; }
    }
    Serial.print(F("Soil ADC ")); Serial.print(raw);
    Serial.print(F(" | Index ")); Serial.print(moisture);
    Serial.print(F(" | C ")); Serial.println(celsius,1);
  }
  digitalWrite(PUMP,pump); digitalWrite(FAN,fan);
}

void reply(){
  client.println(F("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nConnection: close\r\nCache-Control: no-store\r\n"));
  client.print(F("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=2><title>Greenhouse readings</title><style>body{background:#eef5ef;color:#183729;font:18px system-ui;margin:3rem auto;padding:0 1rem;max-width:36rem}dt{font-weight:bold}dd{margin:0 0 1em}</style><h1>Greenhouse readings</h1><dl>"));
  if(valid){
    client.print(F("<dt>Relative soil index</dt><dd>")); client.print(moisture);
    client.print(F(" / 100</dd><dt>Air temperature</dt><dd>")); client.print(celsius,1); client.print(F(" C</dd>"));
  }else client.print(F("<dt>Sensor readings</dt><dd>Outside the expected bench range</dd>"));
  client.print(F("<dt>Pump</dt><dd>")); client.print(pump?F("Watering"):soak?F("Soaking"):F("Off"));
  client.print(F("</dd><dt>Fan</dt><dd>")); client.print(fan?F("On"):F("Off"));
  client.println(F("</dd></dl>"));
}
void network(unsigned long now){
  if(!client){
    client=dashboard.accept();
    if(!client) return;
    client.setConnectionTimeout(60);
    connectedAt=now; lineBytes=0; requestBytes=0;
  }
  if(!client.connected() || now-connectedAt>350 || requestBytes>700){ client.stop(); return; }
  for(byte i=0;i<48 && client.available();++i){
    const int ch=client.read(); ++requestBytes;
    if(ch=='\n'){
      if(lineBytes==0){ reply(); client.stop(); return; }
      lineBytes=0;
    }else if(ch!='\r') ++lineBytes;
  }
}
void setup(){
  pinMode(PUMP,OUTPUT); pinMode(FAN,OUTPUT);
  pinMode(4,OUTPUT); digitalWrite(4,HIGH);
  Serial.begin(115200);
  Ethernet.init(10);
  Ethernet.begin(mac,IPAddress(192,168,4,20),IPAddress(0,0,0,0),IPAddress(0,0,0,0),IPAddress(255,255,255,0));
  dashboard.begin();
}
void loop(){
  const unsigned long now=millis();
  control(now); network(now);
}
`,
};
