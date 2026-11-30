const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const page=await browser.newPage({viewport:{width:1510,height:1100}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('Browser error',e.message)});
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/detection-workshop.html'+(process.argv.includes('--prepared')?'?prepared':''));await page.waitForFunction(()=>!!window.__detectionWorld?.root,{timeout:60000});
 const steps=await page.evaluate(async()=>{const{detectionWorkshopGuide}=await import('/src/data/detection-workshop-guide.ts');return detectionWorkshopGuide.map(s=>({title:s.title,id:s.id,duration:s.duration}))});assert.equal(steps.length,26);
 await page.locator('.det-layout').screenshot({path:'/tmp/detection-workshop-loose.png'});
 for(const[i,step]of (process.argv.includes('--prepared')?[]:steps.entries())){
  await page.getByRole('button',{name:'Animate this step',exact:true}).click();
  await page.waitForFunction(async index=>{const{detectionGuideDone,detectionWorkshopGuide}=await import('/src/data/detection-workshop-guide.ts');return detectionGuideDone(window.__detectionWorld.world,detectionWorkshopGuide[index])},i,{timeout:30000});
  await page.getByRole('button',{name:'Step complete',exact:true}).waitFor();
  if(i<25)await page.getByRole('button',{name:'Next step',exact:true}).click();
  if([4,8,11,21,25].includes(i))console.log('Native learner assembly completed',i+1,step.title);
 }
 await page.waitForFunction(()=>window.__detectionWorld.world.program.rows.length>0);
 assert.equal(await page.locator('.det-reading-grid strong').count(),3);
 await page.getByRole('button',{name:'Move reflector',exact:true}).click();await page.waitForFunction(()=>window.__detectionWorld.world.target.running);
 await page.getByRole('button',{name:'80 cm',exact:true}).click();await page.waitForFunction(()=>!window.__detectionWorld.world.lane.motion);
 await page.getByRole('button',{name:'Tag A',exact:true}).click();await page.waitForFunction(()=>window.__detectionWorld.world.rfid.card==='A'&&!window.__detectionWorld.world.rfid.motion);
 const at=await page.evaluate(()=>window.__detectionWorld.world.program.clockUs);await page.waitForFunction(at=>{const r=window.__detectionWorld.world.program.rows.at(-1);return r&&r.windowAtUs>=at&&r.radarEdges>0&&r.sonarCm===80&&r.tag==='042A81C5176B80'},at);
 console.log('Native UI controls produce concurrent expected fresh sensor reports');
 await page.getByRole('tab',{name:'Program & test',exact:true}).click();await page.getByText('Install the library.',{exact:true}).waitFor();await page.getByText('Read the complete sketch',{exact:true}).click();await page.waitForFunction(()=>document.querySelector('.det-program pre')?.textContent.includes('#include <Adafruit_PN532.h>'));
 const response=await page.request.get(await page.locator('.det-download').evaluate(el=>el.href));assert.ok(response.ok());assert.ok((await response.text()).includes('Serial.begin(115200)'));
 await page.getByRole('tab',{name:'Build guide',exact:true}).click();await page.locator('.det-layout').screenshot({path:'/tmp/detection-workshop-built.png'});
 const before=await page.evaluate(()=>JSON.stringify(window.__detectionWorld.world.hardware));
 await page.getByRole('button',{name:'Watch the complete build',exact:true}).click();await page.waitForFunction(()=>window.__detectionWorld.world.hardware.radar.support>0&&window.__detectionWorld.world.hardware.radar.support<1);
 await page.getByRole('button',{name:'Pause lesson',exact:true}).click();await page.getByRole('button',{name:'Resume lesson',exact:true}).waitFor();
 const paused=await page.evaluate(()=>window.__detectionWorld.world.program.clockUs);await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>window.__detectionWorld.world.program.clockUs),paused);
 await page.getByRole('button',{name:'Return to my build',exact:true}).click();await page.waitForFunction(()=>window.__detectionWorld.world.program.running&&window.__detectionWorld.world.hardware.radar.support===1);assert.equal(await page.evaluate(()=>JSON.stringify(window.__detectionWorld.world.hardware)),before);
 console.log('Captioned build visibly fits actual supports; pause holds time; return restores the practice hardware');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Workbench',exact:true}).click();await page.waitForTimeout(500);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('.det-canvas').screenshot({path:'/tmp/detection-workshop-mobile.png'});
 const style=await page.getByRole('button',{name:'Watch the complete build',exact:true}).evaluate(el=>({color:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor,height:el.getBoundingClientRect().height}));assert.equal(style.color,'rgb(255, 255, 255)');assert.ok(style.height>=42);console.log('Mobile overflow, primary button colour and tap height pass',style);
 assert.deepEqual(errors,[]);console.log('26 native learner actions, physical target controls, local full sketch, caption pause/restore and responsive UI pass');
}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))])}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
