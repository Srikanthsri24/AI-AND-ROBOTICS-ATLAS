const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const p=await b.newPage({viewport:{width:1440,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:5190/#/project-builder/directory-40/overview');
 const nav=p.getByRole('navigation',{name:'Project stages'});await nav.waitFor();assert.equal(await nav.locator('a').count(),6);
 const stages=['Overview','Components','Assembly','Program & test','Finished demo','3D Workshop'];
 for(let index=0;index<6;index++){
  await nav.locator('a').nth(index).click();await p.waitForFunction(expected=>document.querySelector('.gp-stages a[aria-current=step]')?.textContent?.replace(/\s+/g,'')===expected,`${index+1}${stages[index]}`.replace(/\s+/g,''),{timeout:30000});assert.equal((await nav.locator('a[aria-current=step]').innerText()).replace(/\s+/g,''),`${index+1}${stages[index]}`.replace(/\s+/g,''));
  assert.ok((await p.locator('.gp-panel').innerText()).length>40);
  if(index>=4){await p.waitForFunction(()=>window.__gpsWorkshop?.gl.domElement===document.querySelector('.gps-workshop canvas')&&window.__gpsWorkshop.root?.getObjectByName('gps-wire-vin'),null,{timeout:30000});assert.equal(await p.locator('.gps-workshop').getByText('Private review · not published',{exact:false}).count(),0);assert.equal(await p.locator('.gps-workshop canvas').count(),1);assert.equal(await p.evaluate(()=>Object.values(window.__gpsWorkshop.assembly.travel).every(n=>n===0)),index===4);}
  console.log('Public guide stage PASS',stages[index]);
 }
 await p.locator('.gp-panel').screenshot({path:'/tmp/gps-workshop-public.png',timeout:20000});
 await p.getByRole('link',{name:'All projects',exact:true}).click();await p.waitForURL(/#\/project-builder$/);await p.goBack();await p.waitForURL(/directory-40\/workshop/);
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(1000);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);assert.deepEqual(errors,[]);console.log('SIX PUBLIC ROUTES / PREPARED DEMO / UNFINISHED ASSEMBLY / NAVIGATION / MOBILE PASS');
}finally{await b.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});
