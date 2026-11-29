const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-wiring.html');await page.waitForFunction(()=>!!window.__greenhouseWiring,{},{timeout:120000}).catch(e=>{throw Error(e.message+'; page errors: '+JSON.stringify(errors));});
 await page.evaluate(async full=>{
  const {Box3}=await import('/node_modules/three/build/three.module.js'),{roverConnectorMeshesIntersect:intersects}=await import('/src/modules/rover-connector-intersection.ts'),{floodOwner,floodVisible}=await import('/src/data/flood-surface.ts'),{createGreenhouseClearanceCache}=await import('/scripts/lib/greenhouse-clearance-cache.ts'),cache=createGreenhouseClearanceCache(),bounds=new WeakMap();
  const cableOwner=id=>/^greenhouse-(soil-lead-|temperature-lead-|reference-|(?:pump|fan)-input-.*-lead$|pump-output-.*-jacket$|fan-output-.*-jacket$|load-feed-(?:positive|negative)$|load-supply-cord$|usb-cable$|network-cable$)/.test(id);
  window.__wiringClearance=()=>{
   const root=window.__greenhouseWiring.root;root.updateWorldMatrix(true,true);const records=[];
   root.traverse(m=>{if(!m.isMesh||m.text!==undefined||!floodVisible(m))return;const id=floodOwner(m)??'',tube=m.geometry.type==='TubeGeometry',cable=cableOwner(id);if(tube&&cable){if(m.material.metalness===0)records.push({m,id,role:'cable'});}else records.push({m,id,role:'solid'});});
   const frame=cache.inspect(records),all=[],cables=[];
   for(const record of records){let box=bounds.get(record.m);if(!box||frame.changed.has(record.m)){record.m.geometry.computeBoundingBox();record.m.geometry.computeBoundingSphere();if(record.m.isInstancedMesh){record.m.computeBoundingBox();record.m.computeBoundingSphere();}box=new Box3().setFromObject(record.m,true);bounds.set(record.m,box);}(record.role==='cable'?cables:all).push({...record,box});}
   const hits=[];let pairs=0,exact=0;
   for(let i=0;i<cables.length;i++){const a=cables[i];for(const b of[...all,...cables.slice(i+1)]){
    if(!full&&!frame.pairChanged(a.m,b.m))continue;pairs++;if(!a.box.intersectsBox(b.box))continue;exact++;
    if(intersects(b.m,a.m))hits.push({wire:a.id,obstacle:b.id,geometry:b.m.geometry.type,parameters:b.m.geometry.parameters?.radius===undefined?undefined:{radius:b.m.geometry.parameters.radius}});
    if(hits.length>=12)return{hits,cables:cables.length,pairs,exact};
   }}
   // Cache only a fully verified frame, including checks where just the fixed
   // obstacle moved. Neither contact rules nor triangle precision are reduced.
   if(!hits.length)frame.commit();
   return{hits,cables:cables.length,pairs,exact,changed:frame.changed.size,owners:[...new Set(records.map(r=>r.id).filter(Boolean))].sort()};
  };
 },process.argv.includes('--full'));
 const arg=(name,fallback)=>Number(process.argv.find(a=>a.startsWith(name+'='))?.split('=')[1]??fallback),from=arg('--from',0),through=arg('--through',148);
 assert.ok(Number.isInteger(from)&&Number.isInteger(through)&&from>=0&&through<=148&&from<=through);let previous=[];
 for(let n=from;n<=through;n++){
  const cursor=n/4,start=Date.now();await page.evaluate(c=>window.__greenhouseWiring.apply(c),cursor);await page.waitForFunction(c=>window.__greenhouseWiring.cursor===c,cursor);const proof=await page.evaluate(()=>window.__wiringClearance());
  assert.deepEqual(proof.hits,[],'Combined wiring clearance '+cursor);for(const owner of previous)assert.ok(proof.owners.includes(owner),'An installed part disappeared: '+owner+' at '+cursor);previous=proof.owners;
  console.log('COMBINED ACTUAL WIRING CLEARANCE PASS',JSON.stringify({cursor,jackets:proof.cables,pairs:proof.pairs,exact:proof.exact,changed:proof.changed,physicalOwners:proof.owners.length,elapsedMs:Date.now()-start}));
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
