// Prepared CPU scenarios only: this is not an earned-workshop or browser gate.
const {readFileSync}=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-lesson.ts'),{greenhouseWiringPose}=require('../src/data/greenhouse-wiring-workflow.ts'),{greenhouseLessonFromWiring}=require('../src/data/greenhouse-wiring-handoff.ts'),f=require('../src/data/greenhouse-fluid.ts');
const pose=greenhouseWiringPose(37),baseInput={...pose,shieldSeated:true,usbOn:true,loadOn:false,host:{address:'192.168.4.10',mask:'255.255.255.0'},pageOpen:true,soilAdc:1,temperatureAdc:164,serviceOpening:1,soilSignal:'model'};
const primed=f.greenhouseFluidSetReceiver(f.greenhouseFluidAdvance(f.greenhouseFluidAdvance(f.greenhouseFluidInitial(120),{powered:true},15000),{powered:false},500),'pot',false),base=greenhouseLessonFromWiring(37,{...baseInput,usbOn:false},primed);
for(const kind of['calibration','greenhouse','conditioning']){
 let s={...base,soil:{...base.soil,dry:690,wet:603},pump:{...base.pump,result:{deliveredMl:5,poweredMs:5000,mlPerSecond:1}}},i={...baseInput};s=d.greenhouseLessonLoad(s,i,kind==='conditioning'?'pump-calibration':kind);if(kind!=='calibration')i={...i,loadOn:true};if(kind==='conditioning')s=d.greenhouseLessonConditioningStart(s,i);
 d.greenhouseLessonAdvance(s,i,50);const measurements=[];for(let n=0;n<3;n++){const start=performance.now();let next=s;for(let frame=0;frame<20;frame++)next=d.greenhouseLessonAdvance(next,i,50);measurements.push(performance.now()-start);}
 const median=measurements.sort((a,b)=>a-b)[1];console.log(JSON.stringify({scenario:kind,modelMs:1000,frames:20,medianMs:Number(median.toFixed(2)),per50msFrameMs:Number((median/20).toFixed(3))}));
}
