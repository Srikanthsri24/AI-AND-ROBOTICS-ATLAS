import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const b=require('../src/data/gps-alert-bench.ts'),u=require('../src/data/uno-r3-board-layout.json'),g=require('../src/data/gps-alert-board-layout.json');
test('all eight independent circuit wires land on the actual selected header contacts',()=>{
 const map={vin:['5V','VIN'],ground:['GND-P1','GND'],tx:['D8','TX'],rx:['D7','RX']};
 assert.equal(b.gpsWires.length,8);assert.equal(new Set(b.gpsWires.map(w=>w.id)).size,8);
 for(const [name,[uno,gps]] of Object.entries(map)){const w=b.gpsWires.find(w=>w.id==='gps-wire-'+name);assert.deepEqual(w.from,b.gpsUnoContact(uno));assert.deepEqual(w.to,b.gpsModuleContact(gps));assert.equal(w.femaleEnd,true);}
 assert.equal(new Set(b.gpsWires.map(w=>w.from.join(','))).size,8,'no two male leads occupy one Uno socket');
 assert.throws(()=>b.gpsUnoContact('8'),RangeError);assert.throws(()=>b.gpsModuleContact('3V3'),RangeError);
});
test('breadboard paths keep switch banks, series resistor and LED return electrically distinct',()=>{
 assert.deepEqual(b.gpsWires.find(w=>w.id==='gps-wire-button').to,b.gpsBreadContact(3,-1,1));
 assert.deepEqual(b.gpsWires.find(w=>w.id==='gps-wire-button-ground').to,b.gpsBreadContact(3,1,3));
 assert.deepEqual(b.gpsWires.find(w=>w.id==='gps-wire-led').to,b.gpsBreadContact(11,-1,3));
 assert.deepEqual(b.gpsWires.find(w=>w.id==='gps-wire-led-ground').to,b.gpsBreadContact(12,1,0));
 assert.notEqual(b.gpsBreadContact(11,1,0)[0],b.gpsBreadContact(12,1,0)[0]);
});
test('Uno supports use all four manufacturer drill locations, not approximate corners',()=>{
 assert.equal(b.gpsUnoMounts.length,4);u.holes.forEach((h,i)=>assert.deepEqual(b.gpsUnoMounts[i],[b.gpsBench.uno[0]+Number(h.x)-34.29,b.gpsBench.uno[2]+26.67-Number(h.y)]));
 const pads=g.packages['microbuilder:1X09_ROUND_70'].pad;
 const tx=pads.find(p=>p.name===g.header.TX);assert.equal(b.gpsModuleContact('TX')[0],b.gpsBench.gps[0]-tx.x,'Eagle R180 header reverses its local X');
});
