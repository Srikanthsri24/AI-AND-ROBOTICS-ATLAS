import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const e=require('../src/data/mimic-hand-electrical.ts');
test('terminal labels keep all five analog and actuator channels in the source pin order',()=>{
 const digits=['Thumb','Index','Middle','Ring','Little'],pins=[3,5,6,9,10];
 for(let i=0;i<5;i++){
  assert.deepEqual(e.mimicWireTerminalLabels('mimic-wire-adc-'+i),[digits[i]+' divider junction','Uno A'+i]);
  assert.deepEqual(e.mimicWireTerminalLabels('mimic-wire-servo-signal-'+i),['Uno D'+pins[i],digits[i]+' servo SIG']);
 }
 assert.equal(e.mimicWireTerminalLabels('mimic-wire-adc-5'),null);assert.equal(e.mimicWireTerminalLabels('mimic-palm'),null);
});
test('power labels distinguish USB logic from the separate servo positive rail and identify the shared reference',()=>{
 assert.deepEqual(e.mimicWireTerminalLabels('mimic-wire-logic-five'),['Uno 5 V (USB logic)','Sensor +5 V rail']);
 assert.deepEqual(e.mimicWireTerminalLabels('mimic-wire-supply-five'),['Supply +5 V output','Servo +5 V input']);
 assert.deepEqual(e.mimicWireTerminalLabels('mimic-wire-common-ground'),['Uno GND-P2','Servo GND reference']);
 for(const w of e.mimicWires){const labels=e.mimicWireTerminalLabels(w.id);assert(labels?.length===2&&labels.every(Boolean));}
});
