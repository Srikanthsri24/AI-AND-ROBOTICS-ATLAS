import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {retainedTubeRaycast}=require('../src/modules/retained-tube-raycast.ts'),{rewriteCubeSatTube}=require('../src/modules/cubesat-tube-motion.ts'),{TubeGeometry,CatmullRomCurve3,Vector3,Mesh,MeshStandardMaterial,Raycaster,DoubleSide}=require('three');
function route(y=0){return new CatmullRomCurve3([new Vector3(-100,y,-30),new Vector3(0,50+y,40),new Vector3(80,y,20),new Vector3(180,70+y,-50)]);}
function compare(mesh,ray){const expected=[];Mesh.prototype.raycast.call(mesh,ray,expected);const actual=[];retainedTubeRaycast.call(mesh,ray,actual);const serial=a=>a.map(h=>({face:h.faceIndex,distance:h.distance,point:h.point.toArray(),uv:h.uv.toArray(),normal:h.normal.toArray()}));assert.deepEqual(serial(actual),serial(expected));}
test('accelerated retained-tube queries exactly match transformed triangle hits, material sides, misses and draw ranges',()=>{
 const curve=route(),geometry=new TubeGeometry(curve,256,.8,8,false),mesh=new Mesh(geometry,new MeshStandardMaterial());mesh.position.set(12,17,-24);mesh.rotation.set(.2,.4,.6);mesh.scale.set(1.2,.8,1.4);mesh.updateMatrixWorld(true);
 for(const side of[0,1,DoubleSide]){mesh.material.side=side;for(const range of[[0,Infinity],[96,3000],[97,3000]]){geometry.setDrawRange(...range);for(let i=0;i<=40;i++){const target=curve.getPoint(i/40).applyMatrix4(mesh.matrixWorld),origin=target.clone().add(new Vector3(10,20,30));compare(mesh,new Raycaster(origin,target.sub(origin).normalize(),0,1000));assert.deepEqual(geometry.drawRange,{start:range[0],count:range[1]});}}}
 compare(mesh,new Raycaster(new Vector3(10000,10000,10000),new Vector3(0,1,0)));geometry.dispose();mesh.material.dispose();
});
test('moving tube buffers invalidate spatial bounds while retaining the exact hit results',()=>{
 const geometry=new TubeGeometry(route(),256,.8,8,false),mesh=new Mesh(geometry,new MeshStandardMaterial({side:DoubleSide}));mesh.updateMatrixWorld(true);compare(mesh,new Raycaster(new Vector3(0,500,0),new Vector3(0,-1,0)));
 const moved=route(600);rewriteCubeSatTube(geometry,moved);for(let i=0;i<=30;i++){const target=moved.getPoint(i/30),origin=target.clone().add(new Vector3(15,30,-25));compare(mesh,new Raycaster(origin,target.sub(origin).normalize()));}geometry.dispose();mesh.material.dispose();
});
