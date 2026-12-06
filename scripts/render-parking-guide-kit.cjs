const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const output='/tmp/parking-kit-assets',slugs=['uno','sonars','driver','motors','chassis','aa-holder','start-carrier','distribution','usb-bank','course','complete-car'];
async function closeBrowser(b){if(!b.isConnected())return;const disconnected=new Promise(resolve=>b.once('disconnected',resolve));await Promise.race([b.close(),disconnected]);assert(!b.isConnected());}
(async()=>{fs.mkdirSync(output,{recursive:true});const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1600,height:1200}}),errors=[];page.setDefaultTimeout(120000);page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/parking-kit.html');
 for(let index=0;index<slugs.length;index++){
  await page.waitForFunction(()=>window.__setParkingKitIndex);await page.evaluate(i=>window.__setParkingKitIndex(i),index);
  await page.waitForFunction(i=>window.__parkingKit?.index===i&&window.__parkingKit.ready&&window.__parkingKit.visibleIds.length>0,index);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const info=await page.evaluate(()=>({ids:window.__parkingKit.visibleIds,bounds:window.__parkingKit.bounds}));
  await page.locator('.pkit-scene').screenshot({path:path.join(output,slugs[index]+'.png')});console.log('Captured actual kit '+index+' '+slugs[index]+' · '+info.ids.length+' catalog parts');
 }
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/parking-kit.html?part=9&calibration=1');
 await page.waitForFunction(()=>window.__parkingKit?.index===9&&window.__parkingKit.calibration&&window.__parkingKit.ready);
 await page.waitForTimeout(500);await page.locator('.pkit-scene').screenshot({path:path.join(output,'calibration.png')});
 console.log('Captured actual 40 cm calibration station');await page.goto('http://127.0.0.1:5190/scripts/fixtures/parking-kit.html?part=7&harness=1');await page.waitForFunction(()=>window.__parkingKit?.index===7&&window.__parkingKit.harness&&window.__parkingKit.ready);await page.locator('.pkit-scene').screenshot({path:path.join(output,'harness.png')});assert.deepEqual(errors,[]);console.log('Captured all 32 prepared leads; no browser errors');await page.close();
 }finally{await closeBrowser(browser);console.log('Native parking kit capture browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
