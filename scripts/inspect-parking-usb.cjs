const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1300,height:1100}}),errors=[];
    page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.stack));
    await page.goto('http://127.0.0.1:5190/scripts/fixtures/parking-preview.html');
    await page.waitForFunction(()=>window.__parkingPreview?.controls);
    const result=await page.evaluate(async()=>{
      const {Box3,Vector3}=await import('/node_modules/.vite/deps/three.js');
      const {parkingUsbPorts,parkingUsbCurve,parkingUsbRadius}=await import('/src/data/self-parking-usb.ts');
      const s=window.__parkingPreview,body=s.find('parking-usb').parent;
      s.scene.updateMatrixWorld(true);
      const meshes=(owner,color)=>{const a=[];owner.traverse(o=>{if(o.isMesh&&o.material?.color?.getHexString()===color)a.push(o);});return a;};
      const contacts=[],failures=[];
      for(const end of ['a','b']){
        const plug=s.find('parking-usb-'+end),expected=body.localToWorld(new Vector3(...parkingUsbPorts[end]));
        if(plug.getWorldPosition(new Vector3()).distanceTo(expected)>1e-6)failures.push(end+' misplaced');
        const gold=meshes(plug,'c4a974'),target=meshes(s.find(end==='a'?'usb-bank':'parking-uno-usb'),end==='a'?'c9b079':'c0ad74');
        if(gold.length!==4||target.length!==4)failures.push(end+' contact count');
        const used=new Set();
        for(let i=0;i<gold.length;i++){
          const box=new Box3().setFromObject(gold[i]);let best=null;
          for(let j=0;j<target.length;j++){
            const socket=new Box3().setFromObject(target[j]);
            const overlapX=Math.min(box.max.x,socket.max.x)-Math.max(box.min.x,socket.min.x),overlapZ=Math.min(box.max.z,socket.max.z)-Math.max(box.min.z,socket.min.z),faceGap=Math.min(Math.abs(box.min.y-socket.max.y),Math.abs(box.max.y-socket.min.y));
            if(overlapX>.2&&overlapZ>2&&faceGap<1e-5)best={socket:j,faceGapMm:faceGap,overlapXZ:[overlapX,overlapZ]};
          }
          if(!best)failures.push(end+' contact '+i+' misses socket metal');
          else {if(used.has(best.socket))failures.push(end+' double contact');used.add(best.socket);contacts.push({end,contact:i,...best});}
        }
      }
      const cable=parkingUsbCurve(),points=cable.getSpacedPoints(1024);
      if(points.some(p=>Math.abs(p.x)+parkingUsbRadius>106.25||p.z-parkingUsbRadius< -134||p.z+parkingUsbRadius>134))failures.push('USB outside driving footprint');
      return {contacts,failures,cableLengthMm:cable.getLength()};
    });
    console.log(JSON.stringify(result,null,2));assert.equal(result.contacts.length,8);assert.deepEqual(result.failures,[]);assert.deepEqual(errors,[]);
    await page.getByRole('button',{name:'Inspect car',exact:true}).click();
    await page.locator('.parking-preview-scene').scrollIntoViewIfNeeded();
    await page.screenshot({path:'/tmp/parking-usb-car-1300.png',fullPage:false});
    await page.close();
  }finally{if(browser.isConnected()){const disconnected=new Promise(resolve=>browser.once('disconnected',resolve));await Promise.race([browser.close(),disconnected]);assert(!browser.isConnected());}console.log('Native USB contacts browser closed');}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
