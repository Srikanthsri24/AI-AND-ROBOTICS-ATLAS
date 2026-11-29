const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/exhibition-lock-wiring.html');
 await page.waitForFunction(()=>!!window.__exhibitMechanism?.root?.getObjectByName('exhibit-link'),null,{timeout:120000,polling:100});
 console.log('WORKBENCH MOUNTED');
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 const wait=fn=>page.waitForFunction(fn,null,{timeout:30000,polling:100});
async function pointFor(id){return page.evaluate(async id=>{const{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),{inspectCraneSurface}=await import('/src/modules/crane-inspection.ts'),{floodOwner,floodAnchorWorld}=await import('/src/data/flood-surface.ts'),p=window.__exhibitMechanism,box=new Box3();p.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===id)box.union(new Box3().setFromObject(o,true));});if(box.isEmpty())return null;let centre=box.getCenter(new Vector3()),distance=Math.max(.07,box.getSize(new Vector3()).length()*1.4);if(id.startsWith('exhibit-jumper-')){const d=await import('/src/data/exhibition-lock-electronics.ts'),name=id.replace('exhibit-jumper-',''),i=d.exhibitJumpers.findIndex(w=>w.id===name);if(i>=0){centre=d.exhibitJumperRoute(i,0,p.connected.includes(name)?0:12).curve.getPoint(.5).multiplyScalar(.01);distance=.35;}}const hit=inspectCraneSurface(p.root,p.camera,p.controls,id,centre,distance,p.size.width,p.size.height,[[.3,.2,1],[-1,.5,1],[0,1,1],[1,0,0],[0,0,-1],[0,-1,1]]);if(!hit)return null;const q=floodAnchorWorld(hit).project(p.camera);return{x:(q.x+1)*p.size.width/2,y:(1-q.y)*p.size.height/2};},id);}
async function clickPart(id,hold=0){const point=await pointFor(id);assert.ok(point,'actual visible surface '+id);await page.locator('canvas').scrollIntoViewIfNeeded();const box=await page.locator('canvas').boundingBox();await page.mouse.move(box.x+point.x,box.y+point.y);await page.mouse.down();if(hold)await page.waitForTimeout(hold);await page.mouse.up();await page.waitForFunction(id=>window.__exhibitMechanism.selected===id,id,{timeout:30000}).catch(async e=>{console.error('PICK MISMATCH',id,await page.evaluate(()=>window.__exhibitMechanism.selected));await page.screenshot({path:'/tmp/atlas-exhibit-selection-error.png',fullPage:true,timeout:10000}).catch(error=>console.error('Failure screenshot',error.message));throw e;});assert.ok(await page.evaluate(()=>!!window.__exhibitMechanism.anchor?.vertices));if(hold)await page.waitForTimeout(170);}

 for(const id of ['exhibit-servo-mount-screw-0','exhibit-servo-mount-screw-1','exhibit-horn-thrust-washer','exhibit-horn-pivot-clip','exhibit-slider-thrust-washer','exhibit-slider-pivot-clip','exhibit-link','exhibit-servo-horn','exhibit-servo-horn-screw','exhibit-servo-shaft']){await clickPart(id);assert.ok(await page.evaluate(async id=>{const{floodOwner}=await import('/src/data/flood-surface.ts');let lit=false;window.__exhibitMechanism.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===id&&o.material.color?.getHexString()==='c4a2ff')lit=true;});return lit;},id));}
 console.log('TEN ACTUAL PART PICKS / HIGHLIGHTS / ANCHORS PASS');
 await page.locator('canvas').screenshot({path:'/tmp/atlas-exhibit-mount-screw-label.png',timeout:10000});
 await click('USB logic · OFF');await click('Servo supply · OFF');
 await wait(()=>window.__exhibitMechanism.state.boltAngle===78);
 await click('USB logic · ON');await click('Servo supply · ON');await click('Release pivot retainers');await wait(()=>window.__exhibitMechanism.fitting.retainerTravel===24);
 const retainerPose=await page.evaluate(()=>window.__exhibitMechanism.root.getObjectByName('exhibit-pivot-retainers').children.map(g=>({washerZ:g.children[0].children[0].position.z,clipX:g.children[1].children[0].position.x,clipZ:g.children[1].children[0].position.z})));
 assert.deepEqual(retainerPose,[{washerZ:24,clipX:-4,clipZ:24.7},{washerZ:24,clipX:4,clipZ:24.7}]);
 await click('Remove connecting rod');
 await wait(()=>!window.__exhibitMechanism.state.linkageConnected);
 await click('Inspect mounting screws');await page.waitForTimeout(1100);
 const screws=await page.evaluate(()=>{const p=window.__exhibitMechanism,g=p.root.getObjectByName('exhibit-mount-screw-motion');return {z:g.position.z,points:g.children.map(t=>({x:t.children[0].position.x,y:t.children[0].position.y,z:t.children[0].position.z,rotation:t.children[0].rotation.z}))};});
 assert.equal(screws.z,30);assert.deepEqual(screws.points.map(p=>[p.x,p.y,p.z]),[[118.5,83,22.7],[146.5,83,22.7]]);assert.ok(screws.points.every(p=>Math.abs(p.rotation-12*Math.PI)<1e-6));
 assert.equal(await page.getByRole('button',{name:'USB logic · OFF',exact:true}).isDisabled(),true);
 await click('Seat mounting screws');
 assert.equal(await page.getByRole('button',{name:'USB logic · OFF',exact:true}).isDisabled(),true,'seat request must not re-enable power before motion finishes');
 await wait(()=>window.__exhibitMechanism.fitting.screwTravel===0);
 await page.waitForTimeout(150);
 assert.equal(await page.evaluate(()=>window.__exhibitMechanism.root.getObjectByName('exhibit-mount-screw-motion').position.z),0);
 await click('Withdraw horn centre screw');await wait(()=>window.__exhibitMechanism.fitting.hornScrewTravel===22);
 assert.equal(await page.getByRole('button',{name:'USB logic · OFF',exact:true}).isDisabled(),true);
 await click('Lift horn from shaft');await wait(()=>window.__exhibitMechanism.fitting.hornLift===30);await page.waitForTimeout(150);await page.locator('canvas').screenshot({path:'/tmp/atlas-exhibit-bare-shaft.png',timeout:10000});console.log('HORN AND CENTRE SCREW REMOVED / BARE SHAFT VIEW CAPTURED');
 await click('USB logic · OFF');await click('Servo supply · OFF');await click('Check shaft · 35°');
 await wait(()=>{const s=window.__exhibitMechanism.state;return s.servoAngle===35&&s.boltAngle===78;});
 await click('Pull model door open');await page.waitForTimeout(800);
 const geometry=await page.evaluate(()=>{const p=window.__exhibitMechanism,link=p.root.getObjectByName('exhibit-link').children[0],horn=p.root.getObjectByName('exhibit-servo-horn-motion');return {bolt:p.state.boltAngle,door:p.state.doorAngle,linkZ:link.position.z,horn:horn.rotation.z,hornLift:horn.position.z,hornParkX:horn.position.x,shaft:p.root.getObjectByName('exhibit-servo-shaft').parent.rotation.z};});
 assert.equal(geometry.bolt,78);assert.equal(geometry.door,0);assert.ok(Math.abs(geometry.linkZ-71.1)<1e-6);assert.ok(Math.abs(geometry.horn-78*Math.PI/180)<1e-6);
 await click('USB logic · ON');await click('Servo supply · ON');assert.equal(geometry.hornLift,30);assert.ok(geometry.hornParkX>20);assert.ok(Math.abs(geometry.shaft-35*Math.PI/180)<1e-6);
 await click('Fit horn at 35° reference');await wait(()=>window.__exhibitMechanism.fitting.hornLift===0);await click('Seat horn centre screw');await wait(()=>window.__exhibitMechanism.fitting.hornScrewTravel===0);
 await click('Request aligned rod refit');await page.waitForTimeout(300);
 assert.equal(await page.evaluate(()=>window.__exhibitMechanism.state.linkageConnected),false);
 await page.getByRole('button',{name:'Door & keypad',exact:true}).click();await page.waitForTimeout(500);
 await page.locator('canvas').screenshot({path:'/tmp/atlas-exhibit-calibration-detached.png',timeout:10000});
 await click('USB logic · OFF');await click('Servo supply · OFF');await click('Check shaft · 78°');
 await wait(()=>window.__exhibitMechanism.state.servoAngle===78);await click('USB logic · ON');await click('Servo supply · ON');await click('Request aligned rod refit');await click('Seat pivot retainers');
 await wait(()=>window.__exhibitMechanism.state.linkageConnected);await page.waitForTimeout(800);
 assert.ok(await page.evaluate(()=>Math.abs(window.__exhibitMechanism.root.getObjectByName('exhibit-link').children[0].position.z-36.1)<1e-6));
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(errors,[]);console.log('DETACHED ROD / SHAFT-ONLY CALIBRATION / PARKED BOLT / DOOR BLOCK / MISALIGNED REFIT / ALIGNED REFIT / AXIAL MOUNT SCREWS / REAL SCREW-ROD-RETAINER PICKS-HIGHLIGHTS-LABELS / RESEAT POWER INTERLOCK / PHONE / BARE SHAFT-HORN CALIBRATION / RADIAL CLIP THEN AXIAL WASHER / REAL GEOMETRY PASS');
 }finally{await browser.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});
