const{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 for(const width of[1450,390]){
  const p=await browser.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:5191/#/project-builder/directory-50/workshop');await p.waitForFunction(()=>window.__classroomWorkshop?.root?.parent);await p.evaluate(()=>document.querySelector('.classroom-workshop dl').scrollIntoView({block:'end'}));
  const rows=await p.locator('.classroom-workshop dl>div').evaluateAll(nodes=>nodes.map(n=>{const dt=n.querySelector('dt'),dd=n.querySelector('dd'),a=dt.getBoundingClientRect(),b=dd.getBoundingClientRect();return{label:dt.textContent,status:dd.textContent,gap:b.left-a.right,labelWidth:a.width,statusWidth:b.width,wrapOverflow:dt.scrollWidth>dt.clientWidth};}));
  assert.equal(rows.length,3);for(const row of rows){assert.ok(row.gap>=19,JSON.stringify(row));assert.ok(row.labelWidth>100);assert.ok(row.statusWidth>=90);assert.equal(row.wrapOverflow,false);}
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);await p.locator('.classroom-workshop dl').screenshot({path:'/tmp/classroom-evidence-'+width+'.png'});console.log('Built evidence columns have separate readable labels and statuses PASS',width,JSON.stringify(rows));await p.close();
 }
 }finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
