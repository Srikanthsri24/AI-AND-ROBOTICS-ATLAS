import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import{createRequire}from'node:module';
import{Scene,Group,Mesh,BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,Box3,Vector3}from'three';import{GLTFExporter}from'three/examples/jsm/exporters/GLTFExporter.js';
const require=createRequire(import.meta.url),root=path.resolve(import.meta.dirname,'../..'),converter=process.env.ATLAS_OCCT_MODULE||'/tmp/atlas-cad-import/node_modules/occt-import-js';
const input=fs.readFileSync(path.join(root,'public/models/hardware/classroom-air-source/PMSA003I-manufacturer.step'));
if(crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob '+input.length+'\0'),input])).digest('hex')!=='06ac4f56dbafd8f0df272982906aa9b2fbbb1005')throw Error('Unexpected manufacturer CAD revision');
const occt=await require(converter)(),result=occt.ReadStepFile(input,{linearUnit:'millimeter',linearDeflectionType:'absolute_value',linearDeflection:.035,angularDeflection:.3});if(!result.success||result.meshes.length!==30)throw Error('Unexpected CAD assembly');
const ids=['pcb','C2','C3','C4','C6','U2','C1','R1','R2','R4','R3','Q2','CONN3','CONN4','D1','D1','D1','D1','D1','JP2','C5','C5','C5','IC1','D2','D3','lower-case','blower-cover','upper-case','blower'];
const metal=new MeshStandardMaterial({color:'#b8bcc2',metalness:.85,roughness:.3}),ceramic=new MeshStandardMaterial({color:'#bba886',roughness:.6}),black=new MeshStandardMaterial({color:'#20252b',roughness:.48}),blue=new MeshStandardMaterial({color:'#1686bc',metalness:.75,roughness:.28}),ivory=new MeshStandardMaterial({color:'#e6e1d5',roughness:.5}),mask=new MeshStandardMaterial({color:'#202529',roughness:.58}),lens=new MeshStandardMaterial({color:'#a5cb78',roughness:.2});
const scene=new Scene(),engineeringRoot=new Group(),proof=[];engineeringRoot.name='PMSA003I_mm_to_metres';engineeringRoot.scale.setScalar(.001);scene.add(engineeringRoot);
for(const[index,m]of result.meshes.entries()){
 const a=m.attributes.position.array,n=m.attributes.normal?.array,positions=[],normals=[];
 for(let j=0;j<a.length;j+=3)positions.push(a[j]-17.78,a[j+2],25.4-a[j+1]);
 if(n)for(let j=0;j<n.length;j+=3)normals.push(n[j],n[j+2],-n[j+1]);
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(positions,3));if(n)geometry.setAttribute('normal',new Float32BufferAttribute(normals,3));geometry.setIndex(m.index.array);if(!n)geometry.computeVertexNormals();geometry.computeBoundingBox();
 const body=index===0?mask:index===26||index===28?blue:index===12||index===13?ivory:index===18?lens:index===27||index===19||['U2','IC1','Q2','R3'].includes(ids[index])?black:index===29?black:ceramic;
 geometry.addGroup(0,m.index.array.length,0);
 const mesh=new Mesh(geometry,body);mesh.name='air-'+ids[index];mesh.userData={partId:mesh.name,cadMeshIndex:index,manufacturerMeshName:m.name};mesh.castShadow=true;mesh.receiveShadow=true;
 // Keep original CAD shape, splitting only material assignment at component terminals.
 if(index>0&&index<26&&m.brep_faces?.length&&index!==14&&index!==17&&index!==18){
  geometry.clearGroups();const bounds=new Box3().setFromBufferAttribute(geometry.attributes.position),size=bounds.getSize(new Vector3()),centre=bounds.getCenter(new Vector3());
  mesh.material=[body,metal];const mainAxis=size.x>=size.z?0:2;
  for(const face of m.brep_faces){let sum=0,minY=Infinity,points=0;for(let t=face.first*3;t<(face.last+1)*3;t++){const vi=m.index.array[t];sum+=positions[vi*3+mainAxis];minY=Math.min(minY,positions[vi*3+1]);points++;}const end=Math.abs(sum/points-(mainAxis===0?centre.x:centre.z))>(mainAxis===0?size.x:size.z)*.3,contact=end&&minY<bounds.min.y+size.y*.45;geometry.addGroup(face.first*3,(face.last-face.first+1)*3,contact?1:0);}
 }
 engineeringRoot.add(mesh);proof.push({index,id:mesh.name,sourceName:m.name,vertices:a.length/3,triangles:m.index.array.length/3,bounds:geometry.boundingBox});
}
class FileReader{readAsArrayBuffer(blob){blob.arrayBuffer().then(value=>{this.result=value;this.onloadend?.();});}}
globalThis.FileReader=FileReader;
const output=await new GLTFExporter().parseAsync(scene,{binary:true});const folder=path.join(root,'public/models/hardware/classroom-air');fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'pmsa003i.glb'),Buffer.from(output));
fs.writeFileSync(path.join(root,'src/data/classroom-air-cad-meshes.json'),JSON.stringify({source:'https://github.com/adafruit/Adafruit_CAD_Parts/tree/main/4632%20PMSA003I',license:'MIT · Adafruit Industries',sourceGitBlob:'06ac4f56dbafd8f0df272982906aa9b2fbbb1005',changes:'CAD tessellated at 0.035 mm; positions rotated into Y-up coordinates and centred on PCB. Original shapes retained; teaching materials assigned.',units:'mm',glbRootScale:.001,meshes:proof},null,2)+'\n');console.log('Exported',result.meshes.length,'manufacturer CAD meshes;',output.byteLength,'GLB bytes');
