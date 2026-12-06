import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const {raServoEarProfiles}=require('../src/data/rover-arm-servo-ears.ts'),{raServo,raServoMounts}=require('../src/data/rover-arm-servo.ts'),{ExtrudeGeometry,Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3}=require('three');
test('mounting tabs meet the housing boundary without duplicating its external faces',()=>{
 const shapes=raServoEarProfiles();assert.equal(shapes.length,2);const g=new ExtrudeGeometry(shapes,{depth:2.4,bevelEnabled:false}),a=g.attributes.position,left=raServo.bodyCentreX-raServo.length/2,right=raServo.bodyCentreX+raServo.length/2;
 for(let i=0;i<a.count;i++)assert(a.getX(i)<=left+1e-6||a.getX(i)>=right-1e-6,'Tab geometry enters the housing footprint');
 assert.equal(shapes.reduce((n,s)=>n+s.holes.length,0),4);g.dispose();
});
test('all four real mounting slots remain open and surrounded by the physical tab',()=>{
 const g=new ExtrudeGeometry(raServoEarProfiles(),{depth:2.4,bevelEnabled:false}),m=new Mesh(g,new MeshBasicMaterial({side:DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=-16.6;m.updateMatrixWorld(true);const ray=new Raycaster();
 for(const[x,,z]of raServoMounts){ray.set(new Vector3(x,20,z),new Vector3(0,-1,0));assert.equal(ray.intersectObject(m).length,0,'A slot is filled');ray.set(new Vector3(x,20,z+2.6),new Vector3(0,-1,0));assert(ray.intersectObject(m).length>0,'Material around the slot is missing');}
 ray.set(new Vector3(raServo.bodyCentreX,20,0),new Vector3(0,-1,0));assert.equal(ray.intersectObject(m).length,0,'A hidden full-case flange remains');g.dispose();m.material.dispose();
});
