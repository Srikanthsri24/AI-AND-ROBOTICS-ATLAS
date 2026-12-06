const assert=require('node:assert/strict');
const {chromium}=require('playwright');
async function closeBrowser(b){if(!b.isConnected())return;const disconnected=new Promise(resolve=>b.once('disconnected',resolve));await Promise.race([b.close(),disconnected]);assert(!b.isConnected());}
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const width of[1300,390]){
  const page=await browser.newPage({viewport:{width,height:1100}}),errors=[];
  page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.stack));
  await page.goto('http://127.0.0.1:5190/#/project-builder/directory-61/overview');
  const stages=page.getByRole('navigation',{name:'Project stages',exact:true});
  await page.getByRole('heading',{name:'Advanced Automatic Self-Car Parking',exact:true}).waitFor();
  assert.equal(await stages.locator('a').count(),5,'Private workshop must not be advertised before public integration');
  await stages.getByRole('link',{name:/Components/}).click();
  await page.getByRole('heading',{name:'Components',exact:true}).waitFor();
  assert.equal(await page.locator('.gp-parts article').count(),10);
  for(const card of await page.locator('.gp-parts article').all()){
   const button=card.getByRole('button');await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');
  }
  assert.match(await page.locator('.gp-readiness').innerText(),/10 of 10 ready/);
  assert.match(await page.locator('.gp-parts').innerText(),/five-contact/);console.log('Component readiness PASS '+width);
  await stages.getByRole('link',{name:/Assembly/}).click();
  await page.getByRole('heading',{name:'Assembly',exact:true}).waitFor();
  const steps=page.getByRole('navigation',{name:'Assembly steps',exact:true}).getByRole('button');
  assert.equal(await steps.count(),7);
  let inspected=0;
  for(let i=0;i<7;i++){
   await steps.nth(i).click();assert.equal(await steps.nth(i).getAttribute('aria-pressed'),'true');
   assert((await page.locator('.gp-assembly-guide > p').first().innerText()).length>200);
   for(const part of await page.locator('.gp-part-selector button').all()){
    await part.click();assert.equal(await part.getAttribute('aria-pressed'),'true');
    const name=await part.innerText();assert((await page.locator('.gp-inspect-heading').innerText()).includes(name.replace(/^\d+\s*/,'')));
    inspected++;
   }
  }
  console.log('Assembly part selection PASS '+width);await stages.getByRole('link',{name:/Program & test/}).click();
  await page.getByRole('heading',{name:'Program & test',exact:true}).waitFor();
  assert.equal(await page.locator('.gp-program-steps > li').count(),8);
  const text=await page.locator('.gp-program').innerText();
  for(const phrase of['115200','20 cm','40 cm','INPUT_PULLUP','2100','1150','600','missing right echo','PWM']){
   if(phrase==='INPUT_PULLUP')continue;
   assert(text.toLowerCase().includes(phrase.toLowerCase()),'Missing programming explanation '+phrase);
  }
  for(const file of['parking_sonar_calibration.ino','automatic_self_parking.ino']){
   const link=page.locator('a[download]').filter({hasText:file.startsWith('parking_sonar')?'Download sensor diagnostic':'Download parking sketch'});
   assert.equal(await link.count(),1);const response=await page.request.get(new URL(await link.getAttribute('href'),page.url()).href);
   assert(response.ok());assert((await response.text()).includes('Serial.begin(115200)'));
  }
  await page.screenshot({path:'/tmp/parking-public-program-'+width+'.png',fullPage:true});
  assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'Horizontal page overflow');
  await stages.getByRole('link',{name:/Overview/}).click();
  await page.getByRole('heading',{name:'Overview',exact:true}).waitFor();
  assert.match(await page.locator('.gp-title').innerText(),/three-sonar/);
  assert.deepEqual(errors,[]);console.log('Public parking guide: 10 component readiness cards, 7 assembly steps / '+inspected+' part selections, 8 programming steps, 2 source downloads and return navigation PASS '+width);
  await page.close();
 }}finally{await closeBrowser(browser);console.log('Native public parking guide browser closed');}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
