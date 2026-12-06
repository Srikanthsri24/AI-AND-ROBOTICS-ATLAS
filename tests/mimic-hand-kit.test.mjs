import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const k=require('../src/data/mimic-guide-kit.ts'),{mimicHand}=require('../src/data/mimic-hand.ts');
test('each of the eight bill-of-materials rows resolves to its own captured model image',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../docs/qa/mimic-hand-kit-capture.json',import.meta.url),'utf8')),hashes=[];
 for(const part of mimicHand.parts){const photos=k.mimicGuideKitPhotos(part[0]);assert.equal(photos.length,1);const path=photos[0].path.replace('./','../public/'),bytes=fs.readFileSync(new URL(path,import.meta.url)),hash=crypto.createHash('sha256').update(bytes).digest('hex');assert.equal(bytes.readUInt32BE(16),1600);assert.equal(bytes.readUInt32BE(20),1200);assert(manifest.some(m=>m.sha256===hash));hashes.push(hash);}
 assert.equal(new Set(hashes).size,mimicHand.parts.length);assert.deepEqual(k.mimicGuideKitPhotos('Not a listed part'),[]);
});
test('component masks keep the selected assembly separate from unrelated hardware',()=>{
 assert(k.mimicKitVisible(0,['mimic-uno-mcu','mimic-controller']));assert(!k.mimicKitVisible(0,['mimic-servo-0']));
 assert(k.mimicKitVisible(6,['mimic-glove-0','mimic-glove-support']));assert(k.mimicKitVisible(6,['mimic-wire-flex-ground-4']));assert(!k.mimicKitVisible(6,['mimic-wire-supply-five']));assert(!k.mimicKitVisible(6,['mimic-uno-pcb','mimic-controller']));
 assert(k.mimicKitVisible(8,['mimic-uno-pcb']));assert.throws(()=>k.mimicKitVisible(9,[]),RangeError);
});
