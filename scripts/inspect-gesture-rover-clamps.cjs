const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 for(const width of[1450,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/gesture-rover-rig.html');await page.waitForFunction(()=>window.__gestureRig?.root?.getObjectByName('gr-pad-clamp-removable-cap'));
 await page.getByRole('button',{name:'Lift tether caps',exact:true}).click();await page.waitForFunction(()=>['gr-pad-clamp','gr-car-clamp'].every(id=>window.__gestureRig.root.getObjectByName(id+'-removable-cap').position.y===18));
 assert.equal(await page.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).isDisabled(),true);assert.equal(await page.getByRole('button',{name:'Motor AA supply OFF',exact:true}).isDisabled(),true);
 const shape=await page.evaluate(()=>{const s=window.__gestureRig,clamp=s.root.getObjectByName('gr-pad-clamp'),body=clamp.getObjectByName('gr-pad-clamp-base-body'),top=clamp.getObjectByName('gr-pad-clamp-cap-body');return{basePoints:body.geometry.parameters.shapes.getPoints(24).map(p=>[p.x,p.y]),capPoints:top.geometry.parameters.shapes.getPoints(24).map(p=>[p.x,p.y]),screwCount:clamp.getObjectByName('gr-pad-clamp-removable-cap').children.filter(o=>o.isGroup).length};});assert.ok(shape.basePoints.every(p=>p[1]<=1e-8));assert.ok(shape.capPoints.every(p=>p[1]>=-1e-8));assert.equal(shape.screwCount,2);
 await page.getByRole('button',{name:'Tilt pad',exact:true}).click();await page.locator('.classbench-scene').screenshot({path:'/tmp/gesture-open-clamp-'+width+'.png'});
 await page.getByRole('button',{name:'Replace tether caps',exact:true}).click();await page.waitForFunction(()=>['gr-pad-clamp','gr-car-clamp'].every(id=>window.__gestureRig.root.getObjectByName(id+'-removable-cap').position.y===0));
 await page.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Lift tether caps',exact:true}).isDisabled(),true);await page.waitForFunction(()=>window.__gestureRig.state.phase==='running');
 await page.getByRole('button',{name:'USB logic ON · switch off',exact:true}).click();await page.getByRole('button',{name:'Motor AA supply OFF',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Lift tether caps',exact:true}).isDisabled(),true);
 assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);console.log('Split cap motion, separate half channels, two screws, supply interlocks PASS',width);await page.close();
 }
 }finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
