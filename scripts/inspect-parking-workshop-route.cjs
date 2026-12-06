const assert=require('node:assert/strict'),{chromium}=require('playwright');
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{for(const port of[5190,5191])for(const width of[1300,390]){
 const page=await browser.newPage({viewport:{width,height:1100}}),errors=[];page.setDefaultTimeout(120000);page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
 await page.goto('http://127.0.0.1:'+port+'/#/project-builder');await page.getByRole('heading',{name:'Guided builds',exact:true}).waitFor();
 assert.match(await page.locator('.gp-section-heading').innerText(),/108 with workshops.*150 projects/);
 await page.getByLabel('Search projects',{exact:true}).fill('self-car');const card=page.locator('.gp-card').filter({hasText:'Advanced Automatic Self-Car Parking'});assert.equal(await card.count(),1);assert.match(await card.innerText(),/3D Workshop included/);await card.click();
 const nav=page.getByRole('navigation',{name:'Project stages',exact:true});await nav.waitFor({state:'visible'});assert.equal(await nav.getByRole('link').count(),6);
 for(const [index,title]of['Overview','Components','Assembly','Program & test','Finished demo','3D Workshop'].entries()){
  await nav.getByRole('link').nth(index).click();await page.locator('#gp-stage').filter({hasText:title}).waitFor();
  assert.equal(await nav.getByRole('link').nth(index).getAttribute('aria-current'),'step');
  if(index===1){assert.equal(await page.locator('.gp-parts img').count(),12);for(const image of await page.locator('.gp-parts img').all()){await image.evaluate(e=>e.decode());assert(await image.evaluate(e=>e.naturalWidth===1600));}}
  if(index===2){await page.waitForFunction(()=>window.__parkingKit?.ready);if(width===390){const head=await page.locator('.gp-inspect-heading').boundingBox(),text=await page.locator('.gp-inspect-heading>div').boundingBox(),qty=await page.locator('.gp-inspect-heading>span').boundingBox();assert(text.width>=head.width-.5,'Mobile component description must use the full row');assert(qty.y>=text.y+text.height-1,'Quantity badge must not squeeze the description');}}
  if(index===4)await page.waitForFunction(()=>window.__parkingDemo?.state.mode==='ready');
  if(index===5)await page.waitForFunction(()=>window.__parkingPreview);
  assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),title+' overflow');
 }
 assert.equal(await page.locator('.parking-embedded').evaluate(e=>e.tagName),'SECTION');assert.equal(await page.locator('.parking-embedded h1').count(),0);assert.equal(await page.locator('.parking-prototype-note').count(),0);
 await page.getByRole('button',{name:'Start full guided build',exact:true}).click();await page.waitForFunction(()=>window.__parkingPreview.journey.active&&window.__parkingPreview.assembly.index===0);
 await page.getByRole('button',{name:'Fit this step',exact:true}).click();await page.waitForFunction(()=>window.__parkingPreview.assembly.progress===1);
 await page.getByRole('button',{name:'Next step',exact:true}).click();await page.waitForFunction(()=>{const s=window.__parkingPreview;try{return s.assembly.index===1&&JSON.parse(JSON.parse(localStorage.getItem('atlas-parking-guided-build-v1')).assembly).step==='motor-anchors';}catch{return false;}});
 await nav.getByRole('link',{name:/Components/}).click();await page.locator('#gp-stage').filter({hasText:'Components'}).waitFor();await page.waitForFunction(()=>!window.__parkingPreview);
 await nav.getByRole('link',{name:/3D Workshop/}).click();await page.waitForFunction(()=>window.__parkingPreview?.journey.active&&window.__parkingPreview.assembly.index===1&&window.__parkingPreview.assembly.progress===0);
 assert.deepEqual(await page.evaluate(()=>[window.__parkingPreview.settings.logicPower,window.__parkingPreview.settings.motorPower]),[false,false]);
 await page.locator('.parking-preview-scene').scrollIntoViewIfNeeded();const bounds=await page.locator('.parking-preview-scene').boundingBox();assert(bounds&&bounds.y>=64&&bounds.height>=250,'Workshop scene must stay below the application header');
 await page.screenshot({path:'/tmp/parking-public-workshop-'+port+'-'+width+'.png'});assert.deepEqual(errors,[]);assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 console.log('Catalog 108/150, all 6 stages, exact images, real plate fit, settled SPA return, sources off, visible scene PASS '+port+' '+width);await page.close();
 }}finally{await closeBrowser(browser);console.log('Native public workshop navigation browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
