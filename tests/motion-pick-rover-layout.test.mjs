import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText,f);
const L=require('../src/data/motion-pick-rover-layout.ts'),S=require('../src/data/motion-pick-sources.ts'),{pickChassis}=require('../src/data/pick-rover-chassis.ts'),{pickElectronics}=require('../src/data/pick-rover-electronics.ts');
test('twenty-three project-specific deck bores align six real board supports and do not collide',()=>{
 assert.equal(L.motionDeckHoles.length,23);assert.equal(L.motionBoardMounts.length,6);
 for(const h of L.motionDeckHoles){assert(h.x-h.radius> -84&&h.x+h.radius<84);assert(h.z-h.radius> -45&&h.z+h.radius<195);if(h.z<33)assert(Math.abs(h.x)+h.radius<62.2);}
 for(let i=0;i<L.motionDeckHoles.length;i++)for(let j=i+1;j<L.motionDeckHoles.length;j++){const a=L.motionDeckHoles[i],b=L.motionDeckHoles[j];assert(Math.hypot(a.x-b.x,a.z-b.z)>a.radius+b.radius+.5);}
 for(const h of L.motionBoardMounts){assert(h.radius>.95);assert(h.pcbRadius>h.radius);}
});
test('retained TT hubs, caster and USB geometry match their real shared component dimensions',()=>{
 for(const k of['wheelX','wheelY','axleZ','motorX','motorY','casterZ','bottom','top'])assert.equal(L.motionRover[k],pickChassis[k]);
 assert.deepEqual(L.motionBoards.uno,pickElectronics.uno);assert.equal(S.motionSources.servo.voltage,5);assert.equal(S.motionSources.wheel.voltage,6);assert.equal(S.motionSources.usb.voltage,5);
});
test('breadboard/driver/AA envelopes remain separated and all170 contacts are unique',()=>{
 const b=L.motionBoards.breadboard,d=L.motionBoards.driver,aa=S.motionSources.wheel;
 assert(b[2]-17.5>d[2]+26.67/2+2);assert(b[2]+17.5<aa.at[2]-aa.length/2);
 const points=[];for(let c=0;c<17;c++)for(const bank of[-1,1])for(let r=0;r<5;r++)points.push(L.motionBreadboardHole(c,bank,r));assert.equal(new Set(points.map(p=>p.join(','))).size,170);assert(points.every(p=>p[1]===48.8));
});
test('socket/header descriptions follow the retained direct Servo sketch, not the PWM-expander build',()=>{
 const parts=L.motionElectronicsParts,description=id=>parts.find(p=>p.id===id).description;
 assert(description('motion-uno-socket-D2').includes('Enable'));assert(description('motion-uno-socket-D3').includes('Gripper'));
 assert(description('motion-driver-inputs-pin-BIN2').includes('D11'));assert(description('motion-driver-inputs-pin-STBY').includes('D12'));
 assert(description('motion-uno-socket-D9').includes('Direct lift'));assert(description('motion-uno-socket-D10').includes('No PCA9685'));
 assert(!parts.some(p=>p.id.startsWith('motion-pca')));assert.equal(new Set([...parts,...L.motionChassisParts,...S.motionSourceParts].map(p=>p.id)).size,parts.length+L.motionChassisParts.length+S.motionSourceParts.length);
 for(const name of['D2','D3','D9','D10','D12','A0','A1','A4','A5'])assert(L.motionUnoPin(name).every(Number.isFinite));for(const name of['VM','VCC','STBY','BIN2'])assert(L.motionDriverPin(name).every(Number.isFinite));
});
test('USB logic requires the actual contact overlap independently of the actuator switches',()=>{
 assert(S.motionLogicConnected(true,0,0));assert(!S.motionLogicConnected(false,0,0));assert(!S.motionLogicConnected(true,12,0));assert(!S.motionLogicConnected(true,0,12));
});
test('all rover, source, sonar and mechanism owners have distinct, nonempty explanations',()=>{
 const {motionSonarParts}=require('../src/data/motion-pick-sonar.ts'),{motionMechanismParts}=require('../src/data/motion-pick-mechanism.ts'),parts=[...L.motionChassisParts,...L.motionElectronicsParts,...S.motionSourceParts,...motionSonarParts,...motionMechanismParts];
 assert.equal(new Set(parts.map(p=>p.id)).size,parts.length);for(const p of parts){assert(p.label.trim().length>3,p.id);assert(typeof p.description==='string'&&p.description.trim().length>30,p.id);}
});
