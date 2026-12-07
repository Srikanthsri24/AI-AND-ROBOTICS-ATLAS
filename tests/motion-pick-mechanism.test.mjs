import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const M=require('../src/data/motion-pick-mechanism.ts');
test('lift endpoints retain75mm radius through the full source command range',()=>{
 for(let a=70;a<=112;a+=.5){const p=M.motionLiftPose(a);assert(Math.abs(Math.hypot(p.tip[1]-M.motionMechanism.pivotY,p.tip[2])-75)<1e-10);assert(p.tip[1]>21);assert.deepEqual(M.motionMechanismPoint([0,0,0],a),p.tip);}
 assert.equal(M.motionLiftPose(110).angle,0);assert.equal(M.motionLiftPose(110).tip[1],115);
});
test('both physical tendon spans shorten by exactly the cable wound onto their grooves',()=>{
 let last=100;for(let a=70;a<=110;a+=.25){const p=M.motionJawPose(a);assert(p.contactGap<=last+1e-9);last=p.contactGap;
  for(const side of[-1,1]){const e=M.motionJawEyelet(side,p.theta),g=M.motionJawGuide(side),length=Math.hypot(...e.map((v,i)=>v-g[i]));assert(Math.abs(length+p.takeUp-30)<1e-10);}
 }
 assert(M.motionJawPose(70).contactGap>59.99);assert(M.motionJawPose(110).contactGap<40);assert(Math.abs(M.motionJawPose(110).takeUp-4.1887902048)<1e-9);
});
test('source limits are enforced; mirror geometry and part identities remain distinct',()=>{
 for(const f of[M.motionLiftPose,M.motionJawPose]){assert.throws(()=>f(69),RangeError);assert.throws(()=>f(NaN),RangeError);}assert.throws(()=>M.motionLiftPose(113),RangeError);assert.throws(()=>M.motionJawPose(111),RangeError);
 for(const a of[70,90,110]){const p=M.motionJawPose(a),left=M.motionJawEyelet(-1,p.theta),right=M.motionJawEyelet(1,p.theta);assert.equal(left[0],-right[0]);assert.equal(left[2],right[2]);assert.equal(right[1]-left[1],3.5);}
 assert.equal(new Set(M.motionMechanismParts.map(p=>p.id)).size,M.motionMechanismParts.length);
});
