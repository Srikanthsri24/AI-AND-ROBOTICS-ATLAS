const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{for(const width of[1300,390]){
 const p=await b.newPage({viewport:{width,height:1100}});p.setDefaultTimeout(45000);await p.goto('http://127.0.0.1:5190/scripts/fixtures/light-interlock-powered.html');await p.waitForFunction(()=>window.__interlockPowered?.controls&&window.__interlockPowered.scene.getObjectByName('interlock-usb-connection').userData.motion);
 for(const view of['Whole workbench','View enclosure']){
  await p.getByRole('button',{name:view,exact:true}).click();await p.evaluate(()=>new Promise(requestAnimationFrame));
  const result=await p.evaluate(async name=>{const{Vector3,Matrix4}=await import('/node_modules/three/build/three.module.js'),s=window.__interlockPowered,root=s.scene.getObjectByName(name);root.updateWorldMatrix(true,true);let count=0,worst=0;root.traverse(o=>{if(!o.isMesh||'text'in o)return;for(let a=o;a;a=a.parent)if(!a.visible)return;const p=o.geometry.attributes.position,matrices=[];if(o.isInstancedMesh){for(let j=0;j<o.count;j++){const m=new Matrix4();o.getMatrixAt(j,m);matrices.push(m.premultiply(o.matrixWorld));}}else matrices.push(o.matrixWorld);for(const m of matrices)for(let i=0;i<p.count;i++){const q=new Vector3().fromBufferAttribute(p,i).applyMatrix4(m).project(s.camera);count++;worst=Math.max(worst,Math.abs(q.x),Math.abs(q.y));}});return{count,worst};},view==='Whole workbench'?'interlock-powered-bench':'interlock-enclosure');
  assert.ok(result.count>1000);assert.ok(result.worst<.99,JSON.stringify(result));await p.locator('canvas').screenshot({path:`/tmp/interlock-powered-camera-${view==='Whole workbench'?'whole':'box'}-${width}.png`});console.log('Actual visible-vertex camera fit PASS',width,view,result.count,result.worst);
 }
 await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
