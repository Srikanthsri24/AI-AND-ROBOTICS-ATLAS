import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/light-interlock-runtime.ts'),p0={usb:true,usbBusy:false,lidLow:false,startLow:false,ledLoop:true},target={board:'uno',port:'workshop'};
function advance(s,p,ms){while(ms>0){const n=Math.min(20,ms);s=d.interlockRuntimeAdvance(s,p,n);ms-=n;}return s;}
function prepared(p=p0){return advance(d.interlockRuntimeUpload(d.interlockRuntimeInitial(),target,p),p,1800);}
test('USB and target gate upload; interruption requires a new upload and keeps output off',()=>{
 let s=d.interlockRuntimeInitial();assert.equal(d.interlockCanUpload(s,target,{...p0,usb:false}),false);assert.equal(d.interlockCanUpload(s,target,{...p0,usbBusy:true}),false);assert.equal(d.interlockCanUpload(s,{...target,board:'other'},p0),false);assert.equal(d.interlockCanUpload(s,{...target,port:'none'},p0),false);
 s=d.interlockRuntimeUpload(s,target,p0);s=advance(s,p0,1700);assert.equal(s.programmed,false);assert.equal(s.controller,null);assert.equal(d.interlockRuntimeOutput(s,p0).lit,false);
 s=advance(s,{...p0,usb:false},20);assert.equal(s.uploading,false);assert.equal(s.programmed,false);assert.match(s.notice,/during upload/);s=advance(s,p0,100);assert.equal(s.controller,null);
 s=prepared();assert.equal(s.programmed,true);assert.deepEqual(s.controller.lines,['Lid OPEN']);assert.throws(()=>d.interlockRuntimeAdvance(s,p0,101));
});
test('open-lid Start is blocked; a fresh closed-lid press runs eight seconds and stops',()=>{
 let s=prepared();s=advance(s,{...p0,startLow:true},100);assert.equal(s.controller.running,false);assert.ok(s.controller.lines.some(s=>s.startsWith('Start blocked')));
 s=advance(s,{...p0,lidLow:true,startLow:true},100);assert.equal(s.controller.running,false);
 s=advance(s,{...p0,lidLow:true},100);s=advance(s,{...p0,lidLow:true,startLow:true},20);assert.equal(s.controller.running,false,'First frame establishes the raw edge, then debounce time must pass');
 s=advance(s,{...p0,lidLow:true,startLow:true},40);assert.equal(s.controller.running,true);assert.equal(d.interlockRuntimeOutput(s,{...p0,lidLow:true}).lit,true);
 const started=s.controller.cycleStartedAt;s=advance(s,{...p0,lidLow:true},8000);assert.equal(s.controller.running,false);assert.ok(s.elapsed-started>=8000);assert.equal(s.controller.lines.at(-1),'Cycle complete');assert.equal(d.interlockRuntimeOutput(s,p0).lit,false);
});
test('opening interrupts immediately, held reclosure cannot restart, and an open LED path stays dark',()=>{
 let s=prepared();const closed={...p0,lidLow:true};s=advance(s,closed,100);s=advance(s,{...closed,startLow:true},200);assert.equal(s.controller.running,true);
 assert.equal(d.interlockRuntimeOutput(s,{...closed,ledLoop:false}).lit,false);assert.equal(d.interlockRuntimeOutput(s,{...closed,ledLoop:false}).command,true);
 s=advance(s,{...p0,startLow:true},1);assert.equal(s.controller.running,false);assert.equal(s.controller.led,false);assert.ok(s.controller.lines.includes('Cycle interrupted'));
 s=advance(s,{...closed,startLow:true},1000);assert.equal(s.controller.running,false);s=advance(s,closed,100);s=advance(s,{...closed,startLow:true},200);assert.equal(s.controller.running,true);
 s=advance(s,{...closed,usb:false,startLow:true},1);assert.equal(s.controller,null);assert.equal(s.programmed,true);assert.equal(d.interlockRuntimeOutput(s,{...closed,usb:false}).running,false);
 s=advance(s,{...closed,startLow:true},200);assert.equal(s.controller.running,false);s=advance(s,closed,100);s=advance(s,{...closed,startLow:true},200);assert.equal(s.controller.running,true);
});
test('fractional frame time accumulates without repeated truncation and reset respects held Start',()=>{
 let s=prepared(),p={...p0,lidLow:true,startLow:true};for(let i=0;i<600;i++)s=d.interlockRuntimeAdvance(s,p,1000/60);assert.ok(Math.abs(s.elapsed-10000)<1e-7);
 s=d.interlockRuntimeReset(s,p);assert.equal(s.elapsed,0);assert.equal(s.controller.running,false);s=advance(s,p,500);assert.equal(s.controller.running,false);
});
