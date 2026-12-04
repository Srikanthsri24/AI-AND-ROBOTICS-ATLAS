import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const {snakeMechanism:m,snakeLinkPoses:links,snakeJointPoses:joints,snakePlanOffset:offset}=require('../src/data/android-snake-mechanism.ts');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
function separated(a,b){return [a,b].some(poly=>poly.some((point,i)=>{const next=poly[(i+1)%poly.length],axis=[next[1]-point[1],point[0]-next[0]],project=p=>p[0]*axis[0]+p[1]*axis[1],pa=a.map(project),pb=b.map(project);return Math.max(...pa)<Math.min(...pb)||Math.max(...pb)<Math.min(...pa);}));}
test('neutral body has four individual card links and three head-to-tail servo axes',()=>{
 const poses=links([0,0,0]);assert.deepEqual(poses.map(p=>p.center),[[0,0],[96,0],[192,0],[288,0]]);
 assert.deepEqual(joints([0,0,0]).map(j=>j.signalPin),[5,6,9]);
 near(m.shaftFromCenter+m.nextCenterFromShaft,m.centerPitch);
});
test('joint horn attachment and downstream link stay rigid through the complete commanded range',()=>{
 for(let a=-18;a<=18;a+=3)for(let b=-18;b<=18;b+=3)for(let c=-18;c<=18;c+=3){
  const angles=[a,b,c],poses=links(angles),axes=joints(angles);
  axes.forEach((joint,i)=>{
   const expected=offset(poses[i+1].center,poses[i+1].heading,-m.nextCenterFromShaft);
   near(joint.pivot[0],expected[0]);near(joint.pivot[1],expected[1]);
   near(joint.hornHeading-joint.bodyHeading,angles[i]*Math.PI/180);
   near(Math.hypot(joint.attachment[0]-joint.pivot[0],joint.attachment[1]-joint.pivot[1]),19.5);
   assert.ok(m.hornReach>19.5);
  });
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert.ok(separated(poses[i].corners,poses[j].corners),`card collision ${angles}: ${i}/${j}`);
 }
});
test('invalid poses cannot silently deform or overdrive the mechanism',()=>{
 for(const angles of [[],[0,0],[0,0,0,0],[19,0,0],[0,-19,0],[0,0,NaN]])assert.throws(()=>links(angles),RangeError);
});

test('felt support tops meet the card underside while their bottoms share the bench datum',()=>{
 const {snakeMechanism:d}=require('../src/data/android-snake-mechanism.ts');
 assert.equal(d.benchFloor+d.skidThickness,d.linkBottom);
});
