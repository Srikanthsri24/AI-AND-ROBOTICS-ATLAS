import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const e=require('../src/data/android-snake-electronics.ts'),h=require('../src/data/android-snake-harness.ts');
test('external servo power stays separate from USB/Uno logic 5 V',()=>{
 const servo=e.snakeConnectedContacts('supply:positive'),logic=e.snakeConnectedContacts('uno:5V');
 for(let joint=0;joint<3;joint++)assert.ok(servo.has(`port:${joint}:power`));
 assert.ok(logic.has('radio:VIN'));assert.ok(!servo.has('uno:5V'));assert.ok(!logic.has('supply:positive'));
});
test('all grounds share a reference without joining independent signal contacts',()=>{
 const ground=e.snakeConnectedContacts('supply:negative');for(const name of ['uno:GND-P1','uno:GND-P2','radio:GND','radio:CTS',...Array.from({length:3},(_,i)=>`port:${i}:ground`)])assert.ok(ground.has(name),name);
 for(let joint=0;joint<3;joint++){const signal=e.snakeConnectedContacts(`uno:${e.snakeSignalPins[joint]}`);assert.deepEqual([...signal].sort(),[`uno:${e.snakeSignalPins[joint]}`,`port:${joint}:signal`].sort());assert.ok(!ground.has(`port:${joint}:signal`));}
 assert.deepEqual([...e.snakeConnectedContacts('uno:D2')].sort(),['radio:TXO','uno:D2']);assert.equal(e.snakeConnectedContacts('uno:D3').size,1);
});
test('servo receptacles and service jacket endpoints share the same actual 2.54 mm grid',()=>{
 for(let joint=0;joint<3;joint++)for(let channel=0;channel<3;channel++){const end=h.snakeHarnessBenchEnd(joint,channel),contact=e.snakeServoPortContact(joint,channel);assert.equal(end.x,contact[0]);assert.equal(end.z,contact[2]);assert.equal(end.y-contact[1],6);}
});
test('board contact heights and placements use each source board scale',()=>{
 assert.deepEqual(e.snakeUnoContact('D5'),[-48.49,21.3,-134.13]);
 const radio=e.snakeRadioContact('VIN');assert.equal(radio[1],18);assert.ok(Math.abs(radio[0]+65)<11&&Math.abs(radio[2]+170)<16);
 assert.throws(()=>e.snakeUnoContact('D99'),RangeError);
});
test('each visible jumper terminates on its assigned board pin, with one plug per used contact',()=>{
 const occupied=new Set();
 const endFor=tag=>{const [type,name,channel]=tag.split(':');if(type==='uno'){assert.ok(!occupied.has(tag),tag);occupied.add(tag);const p=e.snakeUnoContact(name);return[p[0],p[1]+5,p[2]];}if(type==='radio'){assert.ok(!occupied.has(tag),tag);occupied.add(tag);const p=e.snakeRadioContact(name);return[p[0],p[1]+3.2,p[2]];}if(type==='port'){assert.equal(channel,'signal');const p=e.snakeServoPortContact(+name,2);return[p[0],14,p[2]];}assert.equal(tag,'bus:ground');return[10,10.2,e.snakeBusPositions.groundZ-6];};
 for(const lead of e.snakeLogicLeads){const plan=e.snakeElectricalConnections.find(w=>w.id===lead.id);assert.ok(plan);assert.deepEqual(lead.from,endFor(plan.from),lead.id+' source');assert.deepEqual(lead.to,endFor(plan.to),lead.id+' destination');}
 assert.equal(occupied.size,12);
});
