const assert=require('node:assert/strict');
exports.prepareRecycling82=async function(p,{navigate=true,timeout=120000}={}){
  p.setDefaultTimeout(timeout);
  if(navigate)await p.goto('http://127.0.0.1:5190/scripts/fixtures/recycling82.html');
  await p.waitForFunction(()=>window.__recycling82Program&&window.__recycling82Usb?.observed);
  const manual=p.locator('.rv82-manual-details');
  if(await manual.count()&&!(await manual.evaluate(n=>n.open)))await manual.locator('summary').click();
  await p.getByRole('button',{name:'Fit USB cable',exact:true}).click();
  await p.waitForFunction(()=>window.__recycling82Usb.motion.unoWithdrawal===0&&window.__recycling82Usb.motion.hostWithdrawal===0);
  await p.getByRole('button',{name:'Computer USB output OFF',exact:true}).click();
  await p.waitForFunction(()=>window.__recycling82Rgb.reading.raw);
  for(const key of['black','white']){
    await p.getByRole('button',{name:'Place '+key+' reference',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Rgb.reading.usable&&window.__recycling82Rgb.reading.surfaceKind==='reference'&&window.__recycling82Rgb.gateLevel);
    await p.getByRole('button',{name:'Capture '+key,exact:true}).click();
    await p.waitForFunction(key=>!!window.__recycling82Rgb.calibration[key],key);
  }
  for(const key of['blue','green']){
    const serial=await p.evaluate(()=>window.__recycling82Rgb.placementSerial);
    await p.getByRole('button',{name:'Present '+key+' tag',exact:true}).click();
    await p.waitForFunction(serial=>window.__recycling82Rgb.placementSerial>serial&&window.__recycling82Mechanical.body?.support==='rv82-floor-gate'&&window.__recycling82Rgb.reading.usable&&window.__recycling82Rgb.reading.surfaceKind==='tag',serial);
    await p.getByRole('button',{name:'Capture '+key+' tag',exact:true}).click();
    await p.waitForFunction(key=>!!window.__recycling82Rgb.calibration[key],key);
  }
  await p.getByRole('button',{name:'Load browser controller',exact:true}).click();
  await p.waitForFunction(()=>window.__recycling82Program.loaded);
  await p.getByRole('button',{name:'Servo source output OFF',exact:true}).click();
  await p.waitForFunction(()=>window.__recycling82Program.signals.hold.ready&&window.__recycling82Program.signals.swivel.ready);
  assert(await p.evaluate(()=>Object.values(window.__recycling82Rgb.calibration).every(Boolean)));
  console.log('Native UI setup: four measured references, stored program and observed drive readiness');
};
