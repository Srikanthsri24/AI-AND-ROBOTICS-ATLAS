import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);const w=require('../src/data/light-interlock-watch.ts'),r=require('../src/data/light-interlock-runtime.ts'),layout=require('../src/data/light-interlock-layout.ts');
test('all three guided demos advance from actual sketch/input states, complete and release Start',()=>{
 for(const kind of['blocked','complete','interruption']){
  let watch=w.interlockWatchStart(kind),runtime={...r.interlockRuntimeInitial(),programmed:true},angle=65,maxAngleAfterStart=0,lit=false,sawInterruption=false,sawHeldReclose=false;
  for(let frame=0;frame<1500&&watch.phase!=='done';frame++){
   const intent=w.interlockWatchIntent(watch);angle+=Math.sign(intent.lid-angle)*Math.min(1.4,Math.abs(intent.lid-angle));
   const p={usb:true,usbBusy:false,lidLow:layout.interlockContactClosed(angle),startLow:intent.pressed,ledLoop:true,angle};runtime=r.interlockRuntimeAdvance(runtime,p,20);const o=r.interlockRuntimeOutput(runtime,p);lit||=o.lit;if(watch.phase==='open')maxAngleAfterStart=Math.max(maxAngleAfterStart,angle);if(watch.phase==='reclose'&&!o.running)sawHeldReclose=true;sawInterruption||=runtime.controller.lines.includes('Cycle interrupted');watch=w.interlockWatchAdvance(watch,runtime,p);
  }
  assert.equal(watch.phase,'done',kind);assert.equal(w.interlockWatchIntent(watch).pressed,false);assert.ok(w.interlockWatchExplanation(watch).length>50);
  assert.equal(lit,kind!=='blocked');if(kind==='complete')assert.ok(runtime.controller.lines.includes('Cycle complete'));if(kind==='interruption'){assert.ok(sawInterruption);assert.ok(sawHeldReclose);assert.ok(maxAngleAfterStart>=30,'The actual lid visibly opens before reclosing');}
 }
});
test('an unpowered or unprogrammed bench cannot advance a guided demonstration',()=>{const watch=w.interlockWatchStart('complete'),p={usb:false,usbBusy:false,lidLow:true,startLow:false,ledLoop:true,angle:0};assert.equal(w.interlockWatchAdvance(watch,r.interlockRuntimeInitial(),p),watch);});
