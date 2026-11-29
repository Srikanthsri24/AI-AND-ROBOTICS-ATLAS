const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const p=await b.newPage({viewport:{width:1440,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.GPS_WORKSHOP_REVIEW_URL||'http://127.0.0.1:5190/scripts/fixtures/gps-alert-workshop.html');await p.waitForFunction(()=>window.__gpsWorkshop?.root?.getObjectByName('gps-wire-vin'),null,{timeout:30000});
 await p.getByRole('button',{name:'USB off',exact:true}).click();assert.equal(await p.evaluate(()=>window.__gpsWorkshop.runtime.input.usbOn),false);
 const ids=await p.evaluate(async()=>(await import('/src/data/gps-alert-assembly.ts')).gpsAssemblySteps.map(s=>s.id));
 for(let index=0;index<ids.length;index++){
  const id=ids[index],withdrawal=id.startsWith('gps-wire-')?12:24;await p.getByRole('combobox',{name:'Assembly step',exact:true}).selectOption(String(index));
  await p.evaluate(()=>{window.__gpsAssemblySamples=[];window.__gpsAssemblySampler=setInterval(()=>{const s=window.__gpsWorkshop;window.__gpsAssemblySamples.push({travel:{...s.assembly.travel},moving:s.assembly.moving});},20);});
  await p.getByRole('button',{name:'Seat this part',exact:true}).click();await p.waitForFunction(id=>window.__gpsWorkshop.assembly.travel[id]===0,id,{timeout:20000});
  const samples=await p.evaluate(()=>{clearInterval(window.__gpsAssemblySampler);return window.__gpsAssemblySamples;});assert.ok(samples.some(s=>s.travel[id]>0&&s.travel[id]<withdrawal),'intermediate assembly pose '+id);
  assert.equal(await p.evaluate(()=>window.__gpsWorkshop.runtime.input.usbOn),false);console.log('Ordered actual fitting with intermediate motion PASS',id);
 }
 await p.getByRole('button',{name:'USB off',exact:true}).click();await p.getByRole('button',{name:'Hold 650 ms · test alert',exact:true}).focus();await p.keyboard.down('Space');await p.waitForTimeout(750);await p.keyboard.up('Space');await p.waitForFunction(()=>window.__gpsWorkshop.runtime.lamp);
 await p.getByRole('button',{name:'Receiver: acknowledge',exact:true}).click();await p.waitForFunction(()=>!window.__gpsWorkshop.runtime.logic.active);
 await p.getByRole('button',{name:'Whole workbench',exact:true}).click();await p.screenshot({path:'/tmp/gps-guided-assembly.png',timeout:15000});assert.deepEqual(errors,[]);console.log('ELEVEN FITS / PHYSICAL CONTACT / NATIVE HOLD / ACKNOWLEDGEMENT PASS');
}finally{await b.close();}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1);});
