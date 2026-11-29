const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const page=await browser.newPage({viewport:{width:1400,height:1150}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text());});
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/gps-alert-workbench.html');
 await page.waitForFunction(()=>window.__gpsWorkbench?.root?.getObjectByName('gps-wire-vin'),null,{timeout:30000});
 await page.getByRole('button',{name:'USB off',exact:true}).click();
 const hold=page.getByRole('button',{name:'Hold 650 ms · test alert',exact:true});
 await hold.focus();await page.keyboard.down('Space');await page.waitForTimeout(750);await page.keyboard.up('Space');
 await page.waitForFunction(()=>window.__gpsWorkbench.runtime.lamp);
 await page.getByRole('button',{name:'Receiver: acknowledge',exact:true}).click();
 await page.waitForFunction(()=>!window.__gpsWorkbench.runtime.logic.active);
 console.log('Native keyboard continuous hold, model LED and receiver acknowledgement PASS');
 const ids=['gps-antenna','gps-pin-VIN','gps-pin-TX','gps-ufl','gps-pcb','gps-U2','gps-LED1','gps-R1','gps-R2','gps-R3','gps-C1','gps-C2','gps-C3','gps-D1','gps-D2','gps-FB1','gps-backup-holder',...Array.from({length:4},(_,i)=>'gps-uno-screw-'+i),...Array.from({length:2},(_,i)=>'gps-module-screw-'+i),'gps-button-cap','gps-button-cover','gps-resistor','gps-alert-led-lens','gps-uno-mcu','greenhouse-host-display',...['vin','ground','tx','rx','button','button-ground','led','led-ground'].map(s=>'gps-wire-'+s)];
 const targetIds=process.env.GPS_PICK_WIRES_ONLY?ids.filter(id=>id.startsWith('gps-wire-')):ids;
 for(const id of targetIds){
  const point=await page.evaluate(async id=>{const{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),{inspectCraneSurface}=await import('/src/modules/crane-inspection.ts'),{floodOwner,floodAnchorWorld}=await import('/src/data/flood-surface.ts'),p=window.__gpsWorkbench,box=new Box3();p.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===id)box.union(new Box3().setFromObject(o,true));});if(box.isEmpty())return null;const hit=inspectCraneSurface(p.root,p.camera,p.controls,id,box.getCenter(new Vector3()),Math.max(.14,box.getSize(new Vector3()).length()*1.5),p.size.width,p.size.height,[[.4,1,1],[-1,.4,1],[0,1,0]]);if(!hit)return null;const q=floodAnchorWorld(hit).project(p.camera);return{x:(q.x+1)*p.size.width/2,y:(1-q.y)*p.size.height/2};},id);
  assert.ok(point,'visible actual surface '+id);
  const canvas=page.locator('canvas');await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();await page.mouse.click(box.x+point.x,box.y+point.y);
  await page.waitForFunction(id=>window.__gpsWorkbench.selected===id&&!!window.__gpsWorkbench.anchor?.vertices,id,{timeout:10000});
  assert.ok(await page.evaluate(async id=>{const{floodOwner}=await import('/src/data/flood-surface.ts');let lit=false;window.__gpsWorkbench.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===id&&['bb91ff','bd92ff','c4a2ff','b78be8'].includes(o.material.color?.getHexString()))lit=true;});return lit;},id),'actual material highlight '+id);
  console.log('Actual surface, material highlight and label PASS',id);
 }
 assert.deepEqual(errors,[]);console.log('GPS private workbench native checks PASS');
}finally{await browser.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});
