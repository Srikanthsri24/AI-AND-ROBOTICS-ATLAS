import{test}from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import fs from'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const{classroomUsbPads:pads,classroomUsbContactParts:parts}=require('../src/data/classroom-workshop-usb.ts');
test('eight independently labelled USB mating pads belong to the correct station',()=>{
 assert.equal(parts.length,8);assert.equal(new Set(parts.map(p=>p.id)).size,8);
 for(const station of['switch','range'])assert.equal(parts.filter(p=>p.id.startsWith('class-'+station+'-')).length,4);
 for(const part of parts)assert.match(part.connection,/not an electrical pin number/);
});
test('plug pads touch backing, lie within the hollow shell and meet the existing socket spring faces',()=>{
 assert.equal(pads.length,4);
 for(const p of pads){
  const lower=p.id.startsWith('lower'),[x,y,z]=p.centre,[w,h,d]=p.size;
  assert.ok(x-w/2>=0&&x+w/2<=8);
  assert.ok(Math.abs(z)+d/2<4.2);
  assert.ok(y-h/2>-3.7&&y+h/2<3.7);
  // Socket springs: source Uno local y .06/.14, thickness .01, multiplied by 50.
  // Plug centre is source y 5.5 mm; lower pad meets underside, upper pad meets top.
  const socketFace=(lower?.06-.005:.14+.005)*50-5.5;
  const padFace=y+(lower?h/2:-h/2);
  assert.ok(Math.abs(socketFace-padFace)<1e-12);
  const backingFace=p.backing[1]+(lower?.15:-.15),padBack=y+(lower?-h/2:h/2);
  assert.ok(Math.abs(backingFace-padBack)<1e-12);
 }
});
