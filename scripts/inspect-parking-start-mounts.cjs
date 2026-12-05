const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
  const p=await browser.newPage({viewport:{width:1300,height:1100}});p.setDefaultTimeout(120000);
  await p.goto('http://127.0.0.1:5190/scripts/fixtures/parking-preview.html');await p.waitForFunction(()=>window.__parkingPreview?.controls);
  const result=await p.evaluate(async()=>{
    const{Vector3,Box3,Raycaster}=await import('/node_modules/.vite/deps/three.js'),s=window.__parkingPreview,body=s.scene.getObjectByName('parking-preview-car');
    s.scene.updateMatrixWorld(true);const failures=[],checks=[],mounts=[[-5.5,-5.5],[-5.5,5.5],[5.5,-5.5],[5.5,5.5]],ray=new Raycaster();
    const box=id=>new Box3().setFromObject(s.find(id)),y=b=>[b.min.y,b.max.y];
    const world=(x,y,z)=>body.localToWorld(new Vector3(x,y,z));
    for(let i=0;i<4;i++){
      const[x,z]=[25+mounts[i][0],12+mounts[i][1]],spacer=s.find('parking-start-spacer-'+i),bolt=s.find('parking-start-bolt-'+i),nut=s.find('parking-start-nut-'+i);
      const sb=new Box3().setFromObject(spacer),nb=new Box3().setFromObject(nut),bb=new Box3().setFromObject(bolt),board=box('parking-start-board'),chassis=box('chassis'),baseY=body.position.y;
      for(const[a,b,label]of[[sb.max.y,board.min.y,'spacer to board'],[sb.min.y,chassis.max.y,'spacer to plate'],[nb.max.y,chassis.min.y,'nut to plate']])if(Math.abs(a-b)>1e-5)failures.push(i+' '+label+' gap/intersection '+(a-b));
      const centre=world(x,0,z);for(const[o,label]of[[sb,'spacer'],[nb,'nut'],[bb,'bolt']]){const c=o.getCenter(new Vector3());if(Math.hypot(c.x-centre.x,c.z-centre.z)>1e-4)failures.push(i+' '+label+' axis mismatch');}
      // A real clear annulus between the 1.5 mm shaft and the bored parts;
      // positive controls just outside each hole must hit the material.
      for(const[id,top,bottom,r]of[['parking-start-board',50,48,.85],['parking-start-spacer-'+i,48.3,42.4,.85],['chassis',42.6,38.4,1.3]]){
        const owner=s.find(id);for(const[rad,expect]of[[.8,false],[r+.15,true]]){
          ray.set(world(x+rad,top,z),new Vector3(0,-1,0));ray.near=0;ray.far=top-bottom;
          const hit=ray.intersectObject(owner,true).some(h=>h.distance<=top-bottom);
          if(hit!==expect)failures.push(i+' '+id+' bore/control radius '+rad+' expected '+expect+' got '+hit);
        }
      }
      checks.push({index:i,spacerY:y(sb).map(v=>v-baseY),nutY:y(nb).map(v=>v-baseY),boltY:y(bb).map(v=>v-baseY)});
    }
    return{checks,failures};
  });console.log(JSON.stringify(result,null,2));assert.equal(result.checks.length,4);assert.deepEqual(result.failures,[]);
  await p.getByRole('button',{name:'Inspect car',exact:true}).click();await p.evaluate(()=>window.__parkingPreview.frame('parking-start-board',[.7,1,.7]));await p.locator('.parking-preview-scene').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/parking-start-mounts-1300.png',fullPage:false});await p.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
