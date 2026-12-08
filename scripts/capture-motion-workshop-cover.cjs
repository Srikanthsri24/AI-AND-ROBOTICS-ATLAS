/** Export the current working WebGL scene, not its clipped page compositor.
 * Every physical object remains visible; only camera angle changes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:2400,height:1600},deviceScaleFactor:1.5}),page=await context.newPage();page.setDefaultTimeout(60000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5190/#/project-builder/directory-75/demo');await page.waitForFunction(()=>window.__motionOperation?.ready);
  await page.getByRole('button',{name:'Play guided demonstration',exact:true}).click();await page.waitForFunction(()=>window.__motionOperation.operation.foam.held,null,{timeout:120000});
  await page.getByRole('button',{name:'Pause demonstration',exact:true}).click();await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>window.__motionOperation.operation.foam.grabs),1);
  await page.addStyleTag({content:'.motion-operation-view .hws-grid{display:block!important}.motion-operation-view .hws-canvas{box-sizing:content-box!important;border:0!important;border-radius:0!important;width:1600px!important;height:1000px!important;max-width:none!important}'});
  await page.waitForFunction(()=>window.__motionOperation.size.width===1600&&window.__motionOperation.size.height===1000);
  await page.getByRole('button',{name:'Whole workbench',exact:true}).click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  for(const view of[{name:'front',direction:[1.5,1.25,-.8]},{name:'rear',direction:[1.5,1.45,1.05]}]){
   const result=await page.evaluate(async direction=>{
    const{Vector3,Matrix4}=await import('/node_modules/three/build/three.module.js'),{fitMotionPhysicalView}=await import('/src/modules/motion-fit-physical-view.ts'),s=window.__motionOperation,root=s.scene.getObjectByName('motion-operation-hardware');
    s.scene.updateMatrixWorld(true);const fit=fitMotionPhysicalView(root,s.camera,new Vector3(...direction),1.1);if(!fit)throw Error('Missing rendered project geometry');
    s.controls.target.copy(fit.target);s.controls.update();s.camera.updateMatrixWorld(true);
    const point=new Vector3(),local=new Matrix4(),world=new Matrix4();let count=0,outside=0;
    root.traverse(o=>{if(!o.isMesh||'text'in o)return;for(let p=o;p;p=p.parent)if(!p.visible)return;const a=o.geometry.attributes.position;if(!a)return;for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){if(o.isInstancedMesh){o.getMatrixAt(i,local);world.multiplyMatrices(o.matrixWorld,local);}else world.copy(o.matrixWorld);for(let k=0;k<a.count;k++){point.fromBufferAttribute(a,k).applyMatrix4(world).project(s.camera);count++;if(Math.abs(point.x)>1||Math.abs(point.y)>1||point.z< -1||point.z>1)outside++;}}});
    // Render and read in the same task; preserveDrawingBuffer need not be enabled.
    s.gl.render(s.scene,s.camera);const png=s.gl.domElement.toDataURL('image/png').split(',')[1];
    return{count,outside,fitPoints:fit.pointCount,held:s.operation.foam.held,phase:s.session.demo.phase,width:s.gl.domElement.width,height:s.gl.domElement.height,png};
   },view.direction);
   assert(result.count>2000000);assert.equal(result.outside,0);assert(result.held);assert.equal(result.count,result.fitPoints);
   const output=(process.env.MOTION_COVER_OUTPUT||'/tmp/motion-workshop-cover-candidate.png').replace(/\.png$/,'-'+view.name+'.png');
   const png=Buffer.from(result.png,'base64');fs.writeFileSync(output,png);assert.equal(png.readUInt32BE(16),2400);assert.equal(png.readUInt32BE(20),1500);delete result.png;
   console.log('Matched complete-project WebGL cover captured',JSON.stringify({...result,view:view.name,output,physicalPartsHidden:false,placementRegressionRun:false}));
  }
  assert.deepEqual(errors,[]);await context.close();
 }finally{await browser.close();assert(!browser.isConnected());console.log('Motion matched cover native browser closed');}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
