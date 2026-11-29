const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message);});
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-ethernet.html');
 await page.waitForFunction(()=>!!window.__greenhouseShield,{},{timeout:60000});
 const inventory=await page.evaluate(async()=>{const d=await import('/src/data/greenhouse-ethernet.ts');return d.greenhouseEthernetParts;});
 assert.equal(new Set(inventory.map(p=>p.id)).size,inventory.length);
 await page.waitForFunction(()=>{let ready=true;window.__greenhouseShield.root.traverse(o=>{if('text'in o&&!o.textRenderInfo)ready=false;});return ready;});
 const terminals=await page.evaluate(async()=>{
  const{Box3}=await import('/node_modules/three/build/three.module.js'),{greenhouseShieldSockets}=await import('/src/data/greenhouse-ethernet.ts'),root=window.__greenhouseShield.root;root.updateWorldMatrix(true,true);
  const components=id=>{const boxes=[];root.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material.metalness>.6)boxes.push(new Box3().setFromObject(o,true).expandByScalar(1e-7));});const remaining=new Set(boxes.map((_,i)=>i));let count=0;while(remaining.size){count++;const queue=[remaining.values().next().value];remaining.delete(queue[0]);while(queue.length){const i=queue.pop();for(const j of remaining)if(boxes[i].intersectsBox(boxes[j])){remaining.delete(j);queue.push(j);}}}return{count,meshes:boxes.length};};
  return{headers:greenhouseShieldSockets.map(p=>components('greenhouse-ethernet-socket-'+p.name)),spi:components('greenhouse-ethernet-spi')};
 });
 assert.ok(terminals.headers.every(v=>v.count===1&&v.meshes===4),'Each socket spring reaches its own lower pin');assert.deepEqual(terminals.spi,{count:6,meshes:24},'Six isolated continuous ICSP contacts');console.log('ACTUAL CONTINUOUS METAL / 32 STACKING TERMINALS / SIX ISOLATED ICSP TERMINALS PASS');
 const actual=await page.evaluate(()=>{const ids=[];window.__greenhouseShield.root.traverse(o=>{if(o.userData.partId)ids.push(o.userData.partId);});return ids;});
 assert.deepEqual([...actual].sort(),inventory.map(p=>p.id).sort(),'Every rendered selectable owner has one explanation');
 const openings=await page.evaluate(async()=>{
  const{Raycaster,Vector3}=await import('/node_modules/three/build/three.module.js'),{default:layout}=await import('/src/data/greenhouse-ethernet-layout.json'),r=window.__greenhouseShield.root;r.updateWorldMatrix(true,true);
  const down=new Vector3(0,-1,0),point=(x,y,h)=>r.localToWorld(new Vector3(x-34.29,h,26.67-y));
  const bores=layout.holes.map(h=>new Raycaster(point(h.x,h.y,50),down).intersectObject(r.getObjectByName('greenhouse-ethernet-pcb'),true).filter(hit=>!('text'in hit.object)).length);
  const sockets=await import('/src/data/greenhouse-ethernet.ts');
  const socketDepth=sockets.greenhouseShieldSockets.map(p=>{const hits=new Raycaster(point(p.x,p.y,30),down).intersectObject(r.getObjectByName('greenhouse-ethernet-socket-'+p.name),true).filter(hit=>!('text'in hit.object));return hits.length?r.worldToLocal(hits[0].point.clone()).y:0;});
  const port=new Raycaster(point(-12,38.354,7.5),new Vector3(1,0,0)).intersectObjects(['shell','insert','contacts'].map(s=>r.getObjectByName('greenhouse-ethernet-rj45-'+s)),true);
  return{bores,socketDepth,portFirstX:port.length?r.worldToLocal(port[0].point.clone()).x+34.29:null};
 });
 assert.ok(openings.bores.every(n=>n===0),'Actual drilled mounting holes remain open');assert.ok(openings.socketDepth.every(y=>y<2),'All female socket mouths are hollow to the lower contact');assert.ok(openings.portFirstX>8.5,'RJ45 mouth remains open to its rear insert: '+openings.portFirstX);console.log('ACTUAL OPEN BORES / HOLLOW SOCKETS / RJ45 CHANNEL PASS',openings);
 await page.screenshot({path:'/tmp/atlas-greenhouse-ethernet-overview.png'});
 const targets=inventory;
 for(const {id,label} of targets){
  const q=await page.evaluate(id=>window.__greenhouseShield.focus(id),id);assert.ok(q,'Exposed actual component '+id);
  const c=await page.locator('canvas').boundingBox();await page.mouse.click(c.x+q.x,c.y+q.y);
  await page.waitForFunction(id=>window.__greenhouseShield.selected===id,id);
  await page.locator('.crane-surface-label').waitFor();assert.equal(await page.getByRole('heading',{level:2}).innerText(),label);
  await page.waitForFunction(id=>{let highlighted=false;window.__greenhouseShield.root.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material.color?.getHexString()==='c4a2ff')highlighted=true;});return highlighted;},id);
  console.log('ACTUAL COMPONENT PICK / HIGHLIGHT / LABEL PASS',id);
 }
 await page.getByRole('button',{name:'Ethernet disconnected',exact:true}).click();
 const emission=()=>page.evaluate(()=>{const o=window.__greenhouseShield.root.getObjectByName('greenhouse-ethernet-component-LINK1');let lit=false;o.traverse(m=>{if(m.isMesh&&m.material.emissive?.getHexString()!=='000000'&&m.material.emissiveIntensity>0)lit=true;});return lit;});
 assert.equal(await emission(),false,'No fake link light with logic power OFF');
 await page.getByRole('button',{name:'USB OFF',exact:true}).click();await page.waitForFunction(()=>{let lit=false;window.__greenhouseShield.root.getObjectByName('greenhouse-ethernet-component-LINK1').traverse(o=>{if(o.isMesh&&o.material.emissive?.getHexString()!=='000000'&&o.material.emissiveIntensity>0)lit=true;});return lit;});assert.equal(await emission(),true);
 await page.getByRole('button',{name:'Ethernet connected',exact:true}).click();await page.waitForFunction(()=>{let lit=false;window.__greenhouseShield.root.getObjectByName('greenhouse-ethernet-component-LINK1').traverse(o=>{if(o.isMesh&&o.material.emissive?.getHexString()!=='000000'&&o.material.emissiveIntensity>0)lit=true;});return !lit;});
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('SHIELD FOOTPRINT / SELECTABLE OWNERS / REAL SURFACES / CONDITIONAL INDICATORS / PHONE PASS',actual.length,targets.length);
 }finally{await browser.close();}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
