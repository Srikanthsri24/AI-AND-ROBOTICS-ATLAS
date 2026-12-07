/** Measure the physical chapter boundary, without changing or completing a lesson. */
const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {motionPreparedWheelLead}=require('../src/data/motion-prepared-wheel-leads.ts');
const {motionWheelFeedPose,motionWheelFeedLinks}=require('../src/data/motion-pick-wheel-feed.ts');
const samples=600;
const leads=motionWheelFeedLinks.map((lead,index)=>{
 const stored=motionPreparedWheelLead(index),parked=motionWheelFeedPose(index,0);
 let maxMaterialDisplacement=0,sum=0,largestAt=0;
 for(let k=0;k<=samples;k++){
  const t=k/samples,d=stored.curve.getPointAt(t).distanceTo(parked.curve.getPointAt(t));
  sum+=d*d;if(d>maxMaterialDisplacement){maxMaterialDisplacement=d;largestAt=t;}
 }
 return {id:lead.id,units:'mm',sourceDisplacement:stored.curve.getPointAt(0).distanceTo(parked.curve.getPointAt(0)),connectorDisplacement:stored.plug.distanceTo(parked.plug),conductorLengthDifference:Math.abs(stored.curve.getLength()-parked.curve.getLength()),maxMaterialDisplacement,rmsMaterialDisplacement:Math.sqrt(sum/(samples+1)),largestAt,continuous:maxMaterialDisplacement<.1&&stored.plug.distanceTo(parked.plug)<.1};
});
const report={boundary:'prepared source / mounted kit → wheel-power fitting',sampling:'Equal arc-length material coordinates; 601 samples per lead',continuous:leads.every(l=>l.continuous),leads};
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--require-continuous')&&!report.continuous)process.exitCode=1;
