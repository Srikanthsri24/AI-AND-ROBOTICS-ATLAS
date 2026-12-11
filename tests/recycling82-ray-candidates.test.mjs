import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {BoxGeometry,CylinderGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,Raycaster,SphereGeometry,TubeGeometry,CatmullRomCurve3,Vector3} from 'three';
const source=readFileSync(new URL('../src/modules/recycling82-ray-candidates.ts',import.meta.url),'utf8').replace("from 'three'",'from '+JSON.stringify(new URL('../node_modules/three/build/three.module.js',import.meta.url).href)).replace("from 'three-mesh-bvh'",'from '+JSON.stringify(new URL('../node_modules/three-mesh-bvh/src/index.js',import.meta.url).href));
const js=ts.transpile(source,{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022});
const {recycling82RayCandidates:candidates,recycling82IntersectMeshes:intersections}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const material=new MeshBasicMaterial({side:2});
function compare(objects,ray){const exact=ray.intersectObjects(objects,false),selected=candidates(objects,ray),filtered=ray.intersectObjects(selected,false);assert.deepEqual(filtered.map(h=>[h.object.uuid,h.distance,h.faceIndex,h.instanceId]),exact.map(h=>[h.object.uuid,h.distance,h.faceIndex,h.instanceId]));return selected;}
test('finite rays keep origin-containing geometry and reject unreachable boxes',()=>{
 const inside=new Mesh(new BoxGeometry(6,6,6),material),far=new Mesh(new BoxGeometry(1,1,1),material),near=new Mesh(new BoxGeometry(1,1,1),material);far.position.z=-100;near.position.z=-4;for(const m of[inside,far,near])m.updateWorldMatrix(true,true);
 const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1),.02,8),selected=compare([inside,far,near],ray);assert(selected.includes(inside));assert(selected.includes(near));assert(!selected.includes(far));
});
test('rotated, scaled boxes, cylinders, spheres and formed tubes preserve every exact hit',()=>{
 const root=new Group(),objects=[];let seed=29;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<45;i++){const geometry=i%4===0?new BoxGeometry(1,2,3):i%4===1?new CylinderGeometry(.7,1.1,3,12):i%4===2?new SphereGeometry(1,12,8):new TubeGeometry(new CatmullRomCurve3([new Vector3(-2,0,0),new Vector3(0,2,1),new Vector3(2,0,2)]),24,.15,8,false);const mesh=new Mesh(geometry,material);mesh.position.set(rand()*14-7,rand()*10-5,rand()*12-6);mesh.rotation.set(rand()*3,rand()*3,rand()*3);mesh.scale.set(.4+rand()*2,.4+rand()*2,.4+rand()*2);root.add(mesh);objects.push(mesh);}root.rotation.y=.37;root.updateWorldMatrix(true,true);
 for(let i=0;i<350;i++){const origin=new Vector3(rand()*28-14,rand()*20-10,rand()*28-14),target=objects[i%objects.length].getWorldPosition(new Vector3()),direction=target.sub(origin).normalize();compare(objects,new Raycaster(origin,direction,rand()*.3,2+rand()*30));}
});
test('retained world poses and updated vertex buffers invalidate the bounds cache',()=>{
 const m=new Mesh(new BoxGeometry(1,1,1),material),ray=new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1),0,12);m.position.x=30;m.updateWorldMatrix(true,true);assert(!compare([m],ray).length);
 m.position.x=0;m.updateWorldMatrix(true,true);assert.equal(compare([m],ray).length,1);
 m.position.x=30;const pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)-30);pos.needsUpdate=true;m.updateWorldMatrix(true,true);assert.equal(compare([m],ray).length,1);
 m.geometry=new BoxGeometry(1,1,1);assert.equal(compare([m],ray).length,0);
});
test('actual instance matrices/count and geometry changes remain conservative',()=>{
 const m=new InstancedMesh(new BoxGeometry(1,1,1),material,3),ray=new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1),0,12);for(let i=0;i<3;i++)m.setMatrixAt(i,new Matrix4().makeTranslation(20+i*3,0,0));m.computeBoundingSphere();m.updateWorldMatrix(true,true);assert.equal(compare([m],ray).length,0);
 m.setMatrixAt(1,new Matrix4());m.computeBoundingSphere();assert.equal(compare([m],ray).length,1);
 m.count=1;m.computeBoundingSphere();assert.equal(compare([m],ray).length,0);
});
function compareIntersections(objects,ray){const expected=ray.intersectObjects(objects,false),actual=intersections(objects,ray);assert.equal(actual.length,expected.length);for(let i=0;i<expected.length;i++){assert.equal(actual[i].object,expected[i].object);assert.equal(actual[i].faceIndex,expected[i].faceIndex);assert(Math.abs(actual[i].distance-expected[i].distance)<1e-9);assert(actual[i].point.distanceTo(expected[i].point)<1e-9);}return actual;}
test('dense cable trees preserve original buffers and exact triangle identity under finite transformed rays',()=>{
 const geometry=new TubeGeometry(new CatmullRomCurve3([new Vector3(-8,0,0),new Vector3(-4,4,2),new Vector3(4,4,2),new Vector3(8,0,0)]),180,.5,10,false),mesh=new Mesh(geometry,material),indices=geometry.index.array.slice(),positions=geometry.attributes.position.array.slice();mesh.rotation.set(.2,.4,.1);mesh.scale.set(1.2,.8,1.6);mesh.updateWorldMatrix(true,true);
 let seed=41;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<160;i++){const origin=new Vector3(rand()*24-12,rand()*16-8,rand()*18+4),target=new Vector3(rand()*16-8,rand()*5,rand()*3).applyMatrix4(mesh.matrixWorld),ray=new Raycaster(origin,target.sub(origin).normalize(),.01,10+rand()*25);compareIntersections([mesh],ray);}
 assert(geometry.boundsTree);assert.deepEqual(geometry.index.array,indices);assert.deepEqual(geometry.attributes.position.array,positions);
});
test('changed actual cable buffers refit and partial/custom queries keep the standard path',()=>{
 const geometry=new TubeGeometry(new CatmullRomCurve3([new Vector3(-3,0,0),new Vector3(0,1,0),new Vector3(3,0,0)]),180,.4,10,false),mesh=new Mesh(geometry,material),ray=new Raycaster(new Vector3(0,1,5),new Vector3(0,0,-1),0,10);mesh.updateWorldMatrix(true,true);assert(compareIntersections([mesh],ray).length);
 const pos=geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+3);pos.needsUpdate=true;geometry.computeBoundingSphere();assert.equal(compareIntersections([mesh],ray).length,0);
 const next=new Raycaster(new Vector3(0,4,5),new Vector3(0,0,-1),0,10);assert(compareIntersections([mesh],next).length);geometry.setDrawRange(0,30);compareIntersections([mesh],next);geometry.setDrawRange(0,Infinity);
 const standard=mesh.raycast;let calls=0;mesh.raycast=function(...args){calls++;return standard.apply(this,args);};compareIntersections([mesh],next);assert.equal(calls,2);
});
test('near/far boundary cable hits retain the original raycaster decision',()=>{
 const mesh=new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(-3,0,0),new Vector3(0,1,0),new Vector3(3,0,0)]),180,.4,10,false),material);mesh.rotation.set(.1,.3,.2);mesh.scale.set(1.5,.8,1.2);mesh.updateWorldMatrix(true,true);const origin=new Vector3(0,1,6),direction=mesh.localToWorld(new Vector3(0,1,0)).sub(origin).normalize(),ray=new Raycaster(origin,direction,0,20),hits=ray.intersectObject(mesh,false);assert(hits.length);for(const hit of hits){compareIntersections([mesh],new Raycaster(origin,direction,0,hit.distance));compareIntersections([mesh],new Raycaster(origin,direction,hit.distance,20));}
});
