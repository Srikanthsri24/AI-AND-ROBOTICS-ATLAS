import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const {mimicUnoParts}=require('../src/data/mimic-uno-parts.ts'),board=require('../src/data/uno-r3-board-layout.json');
const socket=name=>mimicUnoParts.find(p=>p.id==='mimic-uno-socket-'+name);
test('every actual CAD header has its own role and servo/ADC channel order matches the sketch',()=>{
 assert.equal(new Set(mimicUnoParts.map(p=>p.id)).size,mimicUnoParts.length);for(const h of board.headers)assert(socket(h.name));
 const digits=['Thumb','Index','Middle','Ring','Little'],pins=[3,5,6,9,10];for(let i=0;i<5;i++){assert(socket('A'+i).why.startsWith(digits[i]+' divider junction'));assert(socket('D'+pins[i]).why.startsWith('D'+pins[i]+' → '+digits[i]+' servo SIG'));}
 assert.match(socket('D2').why,/INPUT_PULLUP/);assert.match(socket('D2').why,/35 ms/);assert.match(socket('D2').why,/25 counts/);
});
test('ground, reset and duplicated I²C descriptions do not confuse calibration and motor power',()=>{
 assert.match(socket('GND-P1').why,/sensor breadboard/);assert.match(socket('GND-P2').why,/servo ground distribution/);assert.match(socket('GND-D').why,/calibration switch return/);
 assert.match(socket('RESET').why,/calibration button connects to D2/);assert.match(socket('SDA').why,/A4 already reads the little-finger/);assert.match(socket('SCL').why,/A4 already reads the little-finger/);
 assert.match(socket('5V').why,/separate from the regulated servo positive/);assert.match(socket('VIN').why,/does not connect here/);
});
