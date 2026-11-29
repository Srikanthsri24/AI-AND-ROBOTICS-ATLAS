/** Project-specific removable conductors. Strip contacts are separate physical
 * insertion positions joined by their five-contact breadboard spring clip. */
export const greenhouseWires=[
 ['logic-5v','shield.5V','logic5.1','Uno sensor supply'],
 ['logic-ground','shield.GND','logicGnd.1','Uno ground reference'],
 ['soil-5v','logic5.2','soil.VCC','Soil probe VCC'],
 ['soil-ground','logicGnd.2','soil.GND','Soil probe ground'],
 ['soil-signal','soil.AOUT','shield.A0','Soil analog output to A0'],
 ['temperature-5v','logic5.3','temperature.VS','TMP36 pin 1 supply'],
 ['temperature-ground','logicGnd.3','temperature.GND','TMP36 pin 3 ground'],
 ['temperature-signal','temperature.VOUT','shield.A1','TMP36 pin 2 output to A1'],
 ['load-5v','source.positive','load5.1','Separate regulated load supply'],
 ['load-ground','source.negative','loadGnd.1','Separate supply return'],
 ['common-ground','loadGnd.4','logicGnd.4','Common signal reference; positive rails remain separate'],
 ['pump-vin','load5.2','pump.VIN','Pump driver load supply'],
 ['pump-ground','loadGnd.2','pump.GND','Pump driver return'],
 ['pump-signal','shield.D5','pump.SIG','D5 pump command'],
 ['pump-positive','pump.OUT+','motor.positive','Pump positive motor lead'],
 ['pump-negative','pump.OUT-','motor.negative','Pump switched motor return'],
 ['fan-vin','load5.3','fan.VIN','Fan driver load supply'],
 ['fan-ground','loadGnd.3','fan.GND','Fan driver return'],
 ['fan-signal','shield.D6','fan.SIG','D6 exhaust fan command'],
 ['fan-positive','fan.OUT+','exhaust.positive','Fan positive lead'],
 ['fan-negative','fan.OUT-','exhaust.negative','Fan switched return'],
]as const;
export type GreenhouseWireId=typeof greenhouseWires[number][0];
export type GreenhouseCircuitInput={wires:ReadonlySet<GreenhouseWireId>;shieldSeated:boolean;usbSeated:boolean;usbOn:boolean;barrelSeated:boolean;loadOn:boolean};
export function greenhouseCircuit(input:GreenhouseCircuitInput){
 const parent=new Map<string,string>();const find=(node:string):string=>{const p=parent.get(node);if(!p){parent.set(node,node);return node;}if(p===node)return node;const root=find(p);parent.set(node,root);return root;};
 const join=(a:string,b:string)=>parent.set(find(a),find(b));
 for(const strip of['logic5','logicGnd','load5','loadGnd'])for(let i=2;i<=5;i++)join(strip+'.1',strip+'.'+i);
 if(input.shieldSeated)for(const pin of['5V','GND','A0','A1','D5','D6'])join('uno.'+pin,'shield.'+pin);
 for(const[id,a,b]of greenhouseWires)if(input.wires.has(id))join(a,b);
 for(const channel of['pump','fan'])join(channel+'.VIN',channel+'.OUT+');
 const connected=(a:string,b:string)=>find(a)===find(b),logic=input.usbOn&&input.usbSeated,load=input.loadOn&&input.barrelSeated;
 const sensor=(prefix:string,supply:string,output:string,adc:string)=>logic&&connected(prefix+'.'+supply,'uno.5V')&&connected(prefix+'.GND','uno.GND')&&connected(prefix+'.'+output,'uno.'+adc);
 const channel=(name:'pump'|'fan',pin:string,motor:string)=>({supply:load&&connected(name+'.VIN','source.positive')&&connected(name+'.GND','source.negative'),reference:connected(name+'.GND','uno.GND'),signal:logic&&connected(name+'.SIG','uno.'+pin),output:connected(name+'.OUT+',motor+'.positive')&&connected(name+'.OUT-',motor+'.negative')});
 return{logic,load,soil:sensor('soil','VCC','AOUT','A0'),temperature:sensor('temperature','VS','VOUT','A1'),pump:channel('pump','D5','motor'),fan:channel('fan','D6','exhaust')};
}
