const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const p=await b.newPage({viewport:{width:1440,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.GPS_WORKSHOP_REVIEW_URL||'http://127.0.0.1:5190/scripts/fixtures/gps-alert-workshop.html');await p.waitForFunction(()=>window.__gpsWorkshop?.root?.getObjectByName('gps-wire-vin'),null,{timeout:30000});
 await p.getByRole('button',{name:'Play walkthrough',exact:true}).click();await p.waitForFunction(()=>window.__gpsWorkshop.runtime.lamp,null,{timeout:15000});
 await p.getByRole('button',{name:'Pause walkthrough',exact:true}).click();const frozen=await p.locator('.gps-workshop').getAttribute('data-demo-elapsed');await p.waitForTimeout(600);assert.equal(await p.locator('.gps-workshop').getAttribute('data-demo-elapsed'),frozen);assert.equal(await p.evaluate(()=>window.__gpsWorkshop.runtime.lamp),true);
 await p.screenshot({path:'/tmp/gps-walkthrough-active.png',timeout:15000});await p.getByRole('button',{name:'Resume walkthrough',exact:true}).click();
 await p.waitForFunction(()=>window.__gpsWorkshop.runtime.rows.some(r=>r.text==='No fresh GPS fix'),null,{timeout:20000});assert.equal(await p.evaluate(()=>window.__gpsWorkshop.runtime.lamp),true);
 await p.waitForFunction(()=>window.__gpsWorkshop.runtime.rows.some(r=>r.text.startsWith('Test alert acknowledged')),null,{timeout:15000});assert.equal(await p.evaluate(()=>window.__gpsWorkshop.runtime.lamp),false);
 await p.getByRole('button',{name:'Return to practice',exact:true}).click();assert.equal(await p.evaluate(()=>Object.entries(window.__gpsWorkshop.assembly.travel).every(([id,n])=>n===(id.startsWith('gps-wire-')?12:24))),true,'viewing demo must not complete learner assembly');
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);assert.deepEqual(errors,[]);console.log('CAPTIONED WORKFLOW / REAL ALERT / PAUSE / STALE / ACK / ASSEMBLY RESTORE / MOBILE PASS');
}finally{await b.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});
