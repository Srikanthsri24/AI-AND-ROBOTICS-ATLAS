const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack);});
  await page.goto('http://127.0.0.1:5190/#/project-builder/directory-38/workshop');
  await page.locator('.air-workshop').waitFor({timeout:120000}).catch(async e=>{console.error('STARTUP BODY',await page.locator('body').innerText());await page.screenshot({path:'/tmp/atlas-air-release-startup-error.png',fullPage:true});throw e;});
  const stages=page.getByRole('navigation',{name:'Project stages',exact:true});assert.equal(await stages.getByRole('link').count(),6);
  assert.equal(await page.locator('.air-review').count(),0);assert.equal(await page.getByText('Review controls',{exact:true}).count(),0);assert.equal(await page.locator('canvas').count(),1);
  await page.waitForFunction(()=>window.__airBench?.gl.domElement===document.querySelector('canvas'),{},{timeout:120000});
  assert.ok(await page.locator('.air-workshop-intro').evaluate(el=>[...el.children].every(child=>{const a=el.getBoundingClientRect(),b=child.getBoundingClientRect();return b.bottom<=a.bottom+1&&b.right<=a.right+1;})),'Workshop header must contain its content');
  await page.waitForFunction(()=>window.__airBench.gl.info.render.triangles>1000);await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/atlas-air-release-workshop-desktop.png',fullPage:true});
  for(let n=1;n<=25;n++){
   await page.getByRole('button',{name:'Animate next fitting',exact:true}).click();
   await page.waitForFunction(n=>window.__airBench.progress===n,n,{timeout:60000});
   console.log('REGISTERED LEARNER FITTING',n);
  }
  await page.getByRole('button',{name:'Virtual sensor inspection',exact:true}).click();
  await page.waitForFunction(()=>window.__airBench.root.getObjectByName('air-upper-case').position.y>44.9,{},{timeout:60000});
  await page.getByRole('button',{name:'Virtual sensor inspection',exact:true}).click();
  await page.waitForFunction(()=>window.__airBench.root.getObjectByName('air-upper-case').position.y<.1,{},{timeout:60000});
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(600);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await page.locator('.air-workshop-intro').evaluate(el=>[...el.children].every(child=>{const a=el.getBoundingClientRect(),b=child.getBoundingClientRect();return b.bottom<=a.bottom+1&&b.right<=a.right+1;})),'Phone hero must contain its text');
  await page.screenshot({path:'/tmp/atlas-air-release-workshop-phone.png',fullPage:true});
  await stages.getByRole('link',{name:/Components/}).click();await page.locator('.gp-parts article').first().waitFor();assert.equal(await page.locator('.gp-parts article').count(),4);
  await page.waitForFunction(()=>[...document.querySelectorAll('.gp-parts article')].every(card=>{const imgs=[...card.querySelectorAll('img')];return imgs.length&&imgs.every(img=>img.complete&&img.naturalWidth>0);}));
  const ready=page.locator('.gp-parts article').first().getByRole('button'),before=await ready.getAttribute('aria-pressed');await ready.click();assert.notEqual(await ready.getAttribute('aria-pressed'),before);await ready.click();
  for(const name of[/Overview/,/Assembly/,/Program.*test/]){await stages.getByRole('link',{name}).click();await page.waitForFunction(text=>document.querySelector('#gp-stage')?.textContent===text,name.source==='Overview'?'Overview':name.source==='Assembly'?'Assembly':'Program & test');assert.equal(await page.locator('canvas').count(),0);console.log('REGISTERED GUIDE STAGE',await page.locator('#gp-stage').innerText());}
  await stages.getByRole('link',{name:/Finished demo/}).click();
  await page.waitForFunction(()=>window.__airBench?.gl.domElement===document.querySelector('canvas')&&window.__airBench.progress===25,{},{timeout:120000});assert.equal(await page.locator('canvas').count(),1);assert.equal(await page.getByRole('button',{name:'Animate next fitting',exact:true}).count(),0);
  await page.getByRole('button',{name:'USB source OFF',exact:true}).click();await page.waitForFunction(()=>window.__airBench.controller.powered);
  await page.getByRole('button',{name:'Low practice · 8',exact:true}).click();for(let n=1;n<=4;n++){await page.getByRole('button',{name:'Sample +1 second',exact:true}).click();await page.waitForFunction(n=>window.__airBench.controller.frames===n,n);}
  assert.equal(await page.evaluate(()=>window.__airBench.controller.mean),8);assert.equal(await page.locator('[data-led=green]').getAttribute('data-on'),'true');
  await page.getByRole('button',{name:'High practice · 54',exact:true}).click();for(const mean of[19,31,42,54]){await page.getByRole('button',{name:'Sample +1 second',exact:true}).click();await page.waitForFunction(mean=>window.__airBench.controller.mean===mean,mean);}
  assert.ok(await page.evaluate(async()=>{const{floodOwner}=await import('/src/data/flood-surface.ts');let red=false,green=false;window.__airBench.root.traverse(o=>{if(o.isMesh&&o.material?.emissiveIntensity>2){if(floodOwner(o)==='air-red-led-lens')red=true;if(floodOwner(o)==='air-green-led-lens')green=true;}});return red&&!green;}));
  await page.getByRole('button',{name:'Missing frame',exact:true}).click();await page.getByRole('button',{name:'Sample +1 second',exact:true}).click();await page.waitForFunction(()=>window.__airBench.controller.mean===null);assert.equal(await page.locator('[data-led=red]').getAttribute('data-on'),'false');assert.equal(await page.locator('[data-led=green]').getAttribute('data-on'),'false');
  await page.getByRole('button',{name:'Low practice · 8',exact:true}).click();const frames=await page.evaluate(()=>window.__airBench.controller.frames);await page.getByRole('button',{name:'Run sampling',exact:true}).click();await page.waitForFunction(n=>window.__airBench.controller.frames>n,frames,{timeout:60000});await page.getByRole('button',{name:'Pause sampling',exact:true}).click();
  await page.getByRole('button',{name:'LED connections',exact:true}).click();await page.screenshot({path:'/tmp/atlas-air-release-demo-phone.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.setViewportSize({width:1440,height:1100});await page.waitForTimeout(500);await page.screenshot({path:'/tmp/atlas-air-release-demo-desktop.png',fullPage:true});
  await stages.getByRole('link',{name:/3D Workshop/}).click();await page.waitForFunction(()=>window.__airBench?.gl.domElement===document.querySelector('canvas')&&window.__airBench.progress===0,{},{timeout:120000});assert.equal(await page.locator('canvas').count(),1);assert.deepEqual(errors,[]);
  console.log('REGISTERED SIX STAGES / 25 FITTINGS / INSPECTION / IMAGES / READY / REAL LED / DEMO RUN / DESKTOP / PHONE / RUNTIME PASS');
 }finally{await browser.close();}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});
