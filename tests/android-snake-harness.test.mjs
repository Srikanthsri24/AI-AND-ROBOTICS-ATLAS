import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const h=require('../src/data/android-snake-harness.ts');
const near=(a,b,tolerance=1e-4)=>assert.ok(Math.abs(a-b)<tolerance,`${a} ≠ ${b}`);
test('nine service leads retain nominal lengths and both actual connector joins across bends',()=>{
 for(let a=-18;a<=18;a+=9)for(let b=-18;b<=18;b+=9)for(let c=-18;c<=18;c+=9){const angles=[a,b,c];for(let joint=0;joint<3;joint++)for(let channel=0;channel<3;channel++){
 const curve=h.snakeExtensionLead(angles,joint,channel),start=h.snakeLocalPoint(angles,joint,[-17+(channel-1)*2.54,20,-30]),end=h.snakeHarnessBenchEnd(joint,channel);
 near(curve.getLength(),h.snakeHarnessLengths[joint]);near(curve.getPoint(0).distanceTo(start),0);near(curve.getPoint(1).distanceTo(end),0);
 assert.ok(curve.getTangent(0).y>0);assert.ok(curve.getTangent(1).y<0);
 }}
});
test('factory leads move rigidly with their own link and terminate in separate connector cavities',()=>{
 for(let joint=0;joint<3;joint++)for(let channel=0;channel<3;channel++){
 const nominal=h.snakeFactoryLead([0,0,0],joint,channel);
 for(const angles of [[18,18,18],[-18,-18,-18],[18,-18,18]]){const curve=h.snakeFactoryLead(angles,joint,channel);near(curve.getLength(),nominal.getLength());near(curve.getPoint(1).distanceTo(h.snakeLocalPoint(angles,joint,[-17+(channel-1)*2.54,20,-18])),0);}
 }
});
test('invalid joint and wire selections fail explicitly',()=>{for(const [joint,channel] of [[-1,0],[3,0],[0,-1],[0,3],[.5,0]])assert.throws(()=>h.snakeExtensionLead([0,0,0],joint,channel),RangeError);});

test('sampled neighbouring insulated conductors do not cross in five representative poses',()=>{
 for(const kind of ['snakeFactoryLead','snakeExtensionLead'])for(const angles of [[0,0,0],[18,18,18],[-18,-18,-18],[18,-18,18],[-18,18,-18]])for(let joint=0;joint<3;joint++){
 const paths=[0,1,2].map(channel=>h[kind](angles,joint,channel).getSpacedPoints(140));
 for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)for(const pa of paths[a])for(const pb of paths[b])assert.ok(pa.distanceTo(pb)>1.1,`${kind}: ${angles}, joint ${joint}, channels ${a}/${b}`);
 }
});
test('both independent plug strokes retain all nine nominal lead lengths and exact end joins',()=>{
 for(const angles of [[0,0,0],[18,18,18],[-18,-18,-18],[18,-18,18],[-18,18,-18]])for(let joint=0;joint<3;joint++)for(let channel=0;channel<3;channel++)for(const servoWithdrawal of [0,3,6,9,12])for(const benchWithdrawal of [0,3,6,9,12]){
 const motion={servoWithdrawal,benchWithdrawal},curve=h.snakeExtensionLead(angles,joint,channel,motion),start=h.snakeLocalPoint(angles,joint,[-17+(channel-1)*2.54,20,-30-servoWithdrawal]),end=h.snakeHarnessBenchEnd(joint,channel,motion);
 near(curve.getLength(),h.snakeHarnessLengths[joint]);near(curve.getPoint(0).distanceTo(start),0);near(curve.getPoint(1).distanceTo(end),0);
 }
});
test('connector travel saturates exactly, gates only fully seated ends and rejects invalid travel',()=>{
 let state={servoWithdrawal:0,benchWithdrawal:0},target={servoWithdrawal:12,benchWithdrawal:12};assert.equal(h.snakeHarnessReady(state),true);
 for(let i=0;i<9;i++)state=h.snakeHarnessAdvance(state,target,100);assert.deepEqual(state,target);assert.equal(h.snakeHarnessReady(state),false);
 target={servoWithdrawal:0,benchWithdrawal:12};for(let i=0;i<9;i++)state=h.snakeHarnessAdvance(state,target,100);assert.deepEqual(state,target);assert.equal(h.snakeHarnessReady(state),false);
 target={servoWithdrawal:0,benchWithdrawal:0};for(let i=0;i<9;i++)state=h.snakeHarnessAdvance(state,target,100);assert.equal(h.snakeHarnessReady(state),true);
 for(const value of [-1,13,NaN,Infinity])assert.throws(()=>h.snakeExtensionLead([0,0,0],0,0,{servoWithdrawal:value,benchWithdrawal:0}),RangeError);
 assert.throws(()=>h.snakeHarnessAdvance(state,target,101),RangeError);
});
