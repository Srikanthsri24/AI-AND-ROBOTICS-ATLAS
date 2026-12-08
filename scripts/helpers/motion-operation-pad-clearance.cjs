/** Inspect rendered controller leads in the complete operating rover.
 * Compare source contacts in the moving car frame; pad contacts stay in world space.
 * A matching soft liner is allowed only with measured bore/centreline alignment.
 * No assembly state, pose or collision geometry is replaced by this inspection. */
async function inspect(page){return page.evaluate(async()=>{
 const index=0,all=true,mechanism=false;

 const{Box3,Mesh,Matrix4,Vector3}=await import('/node_modules/three/build/three.module.js'),{roverConnectorMeshesIntersect:hit}=await import('/src/modules/rover-connector-intersection.ts'),{floodOwner,floodVisible}=await import('/src/data/flood-surface.ts'),{motionPadTetherLinks:links}=await import('/src/data/motion-pick-pad-wires.ts'),s=window.__motionOperation;
 s.scene.updateMatrixWorld(true);const entries=[];s.scene.getObjectByName('motion-operation-hardware').traverse(o=>{if(!o.isMesh||'text'in o||!floodVisible(o))return;const owner=floodOwner(o);if(o.isInstancedMesh){for(let n=0;n<o.count;n++){const m=new Matrix4();o.getMatrixAt(n,m);m.premultiply(o.matrixWorld);const mesh=new Mesh(o.geometry,o.material);mesh.matrixAutoUpdate=false;mesh.matrix.copy(m);mesh.matrixWorld.copy(m);entries.push({o:mesh,owner,box:new Box3().setFromObject(mesh,true)});}}else entries.push({o,owner,box:new Box3().setFromObject(o,true)});});
 const localBox=b=>new Box3().setFromBufferAttribute(b.o.geometry.attributes.position).applyMatrix4(s.scene.getObjectByName('motion-operation-car').matrixWorld.clone().invert().multiply(b.o.matrixWorld));
 const results=[];for(const i of(all?links.map((_,i)=>i):[index])){const l=links[i],prefix='motion-pad-tether-'+l.id+'-',wires=entries.filter(e=>e.owner?.startsWith(prefix)),others=entries.filter(e=>!e.owner?.startsWith(prefix)&&(!mechanism||['motion-lift-','motion-jaw-','motion-grip-'].some(p=>e.owner?.startsWith(p)))),unexpected=[],contacts=[];
 const permitted=(a,b)=>{
  const padSide=i===3||i===4?'lower':'upper';
  if(a.o.name===prefix+'wire-insulation'&&['motion-tether-rover-frame','motion-tether-rover-cap','motion-tether-pad-'+padSide+'-frame','motion-tether-pad-'+padSide+'-cap'].some(id=>b.owner===id&&b.o.name===id+'-liner-'+i)){
   const g=a.o.geometry,positions=g.attributes.position,rad=g.parameters.radialSegments,n=g.parameters.tubularSegments,shape=b.o.geometry.parameters.shapes,inner=Math.min(...shape.curves.filter(c=>c.type==='EllipseCurve').map(c=>c.xRadius)),depth=b.o.geometry.parameters.options.depth;let count=0,error=0;
   for(let k=0;k<=n;k++){const point=new Vector3();for(let j=0;j<rad;j++)point.add(new Vector3().fromBufferAttribute(positions,k*(rad+1)+j));point.divideScalar(rad);a.o.localToWorld(point);b.o.worldToLocal(point);if(point.z<.4||point.z>depth-.4||Math.hypot(point.x,point.y)>3)continue;count++;error=Math.max(error,Math.hypot(point.x,point.y));}
   if(count>=2&&error<.002&&g.parameters.radius<=inner+1e-8)return 'lined:'+b.owner;
  }
  for(const end of['source','destination']){const port=end==='source'?l.from:{kind:l.kind==='female'?'pad':'button',owner:l.owner,point:l.target},key=prefix+end;if(b.owner!==port.owner||b.o.material.metalness<.5)continue;
  if(port.kind==='pad'&&a.o.name.startsWith(key+'-contact-')){const g=b.o.geometry.parameters;if(g.width===.64&&g.height===10.5&&g.depth===.64)return end+':'+a.o.name.split('contact-')[1];}if(port.kind==='button'&&a.o.name===key+'-solder'){const g=b.o.geometry.parameters;if(g.width===.64&&g.height===7&&g.depth===.64)return end+':solder';}
  if(port.kind!=='driver'&&a.o.name===key+'-pin'){
   if(port.kind==='mini'&&b.o.userData.contactRow===port.row&&b.o.name.startsWith(port.owner+'-hole-'+port.row+'-'))return end+':'+b.o.name.split('-hole-'+port.row+'-')[1];
   if(port.kind==='uno'){const c=localBox(b).getCenter(port.point.clone()),d=localBox(b).getSize(port.point.clone());if(Math.abs(d.x-.2)<.002&&Math.abs(d.y-2)<.002&&Math.abs(d.z-.8)<.002&&Math.abs(Math.abs(c.x-port.point.x)-.375)<.002&&Math.abs(c.y-(port.point.y-3.3))<.002&&Math.abs(c.z-port.point.z)<.002)return end+':spring-'+Math.sign(c.x-port.point.x);}
  }
 }return'';};
 for(let n=0;n<wires.length;n++)for(const b of[...(mechanism?[]:wires.slice(n+1)),...others]){const a=wires[n];if(a.owner===b.owner||!a.box.intersectsBox(b.box))continue;const intersects=a.o.geometry.type==='TubeGeometry'&&b.o.geometry.type!=='TubeGeometry'?hit(b.o,a.o):hit(a.o,b.o);if(!intersects)continue;const contact=permitted(a,b);if(contact)contacts.push(contact);else unexpected.push([a.o.name,b.owner,b.o.name]);}
 results.push({index:i,id:l.id,unexpected,contacts:[...new Set(contacts)]});}return results;

 });}
module.exports=inspect;
