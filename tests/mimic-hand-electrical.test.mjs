import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const e=require('../src/data/mimic-hand-electrical.ts'),board=require('../src/data/uno-r3-board-layout.json');
const wire=id=>e.mimicWires.find(w=>w.id==='mimic-wire-'+id);
test('five independent sensor dividers terminate at the actual Uno CAD sockets and distinct breadboard strips',()=>{
 const sketch=fs.readFileSync(new URL('../public/project-files/animatronic_mimic_hand.ino',import.meta.url),'utf8');
 assert.match(sketch,/A0\s*,\s*A1\s*,\s*A2\s*,\s*A3\s*,\s*A4/);
 for(let i=0;i<5;i++){
  const w=wire('adc-'+i),h=board.headers.find(h=>h.name==='A'+i);
  const expected=[-150+(h.x-34.29),10+.186*50,130+(26.67-h.y)];
  w.points.at(-1).forEach((v,k)=>assert(Math.abs(v-expected[k])<1e-9));
  assert.equal(w.net,'A'+i);assert.deepEqual(w.points[0],e.mimicJunction(i,15.16));
  assert.equal(wire('flex-'+i).points.at(-1)[0],w.points[0][0]);
  assert.equal(wire('flex-ground-'+i).net,'GND');
 }
 assert.equal(new Set(Array.from({length:5},(_,i)=>wire('adc-'+i).points[0][0])).size,5);
});
test('independent servo positive supply bypasses Uno/breadboard while common ground reaches the actual GND socket',()=>{
 for(const w of e.mimicWires.filter(w=>w.net==='SERVO_5V')){
  assert(w.points.every(p=>p[0]>0),'Servo-current path entered logic area');
  assert(w.radius>=.9);
 }
 assert.deepEqual(wire('logic-five').points[0],e.mimicUnoSocket('5V'));
 assert.equal(wire('logic-five').net,'LOGIC_5V');
 assert.deepEqual(wire('common-ground').points[0],e.mimicUnoSocket('GND-P2'));
 assert.deepEqual(wire('common-ground').points.at(-1),e.mimicBusContact(5,false));
 assert.deepEqual(wire('supply-ground').points.at(-1),e.mimicBusContact(5,false,'rear'));
 for(let i=0;i<5;i++){
  assert.deepEqual(wire('servo-signal-'+i).points[0],e.mimicUnoSocket('D'+[3,5,6,9,10][i]));
  assert.deepEqual(wire('servo-signal-'+i).points.at(-1),e.mimicServoContact(i,'signal'));
  assert.deepEqual(wire('servo-power-'+i).points.at(-1),e.mimicServoContact(i,'power'));
 }
});
test('calibration switch grounds D2 and all inspectable routes have finite nonzero segments and unique IDs',()=>{
 assert.deepEqual(wire('calibrate').points[0],e.mimicUnoSocket('D2'));
 assert.deepEqual(wire('calibrate-ground').points.at(-1),e.mimicButtonContacts.ground);
 const ids=[...e.mimicWires,...e.mimicElectricalParts].map(p=>p.id);assert.equal(new Set(ids).size,ids.length);
 assert.equal(e.mimicWires.length,37);
 for(const w of e.mimicWires){assert(w.label.length>5&&w.why.length>70);for(let i=1;i<w.points.length;i++){assert(w.points[i].every(Number.isFinite));assert(Math.hypot(...w.points[i].map((v,k)=>v-w.points[i-1][k]))>0);}}
});
test('socket leads leave upward and servo signal descent is outside the Uno board outline',()=>{
 for(const suffix of ['servo-signal-0','servo-signal-1','servo-signal-2','servo-signal-3','servo-signal-4','common-ground']){
  const w=wire(suffix),[a,b,c]=w.points;
  assert(b[1]>a[1]+10);assert.equal(a[0],b[0]);assert.equal(a[2],b[2]);
  assert(c[2]<103.33||c[2]>156.67,'Descent must clear the PCB perimeter');
 }
 // Each power-rail feed occupies a spare hole, not the resistor/flex hole.
 assert(!Array.from({length:5},(_,i)=>e.mimicRail(i,false)).some(p=>JSON.stringify(p)===JSON.stringify(wire('logic-ground').points.at(-1))));
 assert(e.mimicJunction(0)[2]>32.5,'Divider terminations must be beyond the glove cuff');
});
