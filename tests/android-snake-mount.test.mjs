import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const {snakeMount:m,snakeScrewShaftSpan:span}=require('../src/data/android-snake-mount.ts');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
test('servo ears seat on the open saddle while its case clears the opening',()=>{
 near(m.plate.top,m.servoTab.bottom);
 assert.ok(m.caseOpening.left<22.5&&m.caseOpening.right>45.5);
 assert.ok(m.caseOpening.front< -6&&m.caseOpening.back>6);
 for(const x of m.servoHoles){assert.ok(x-m.boreRadius>m.servoTab.left&&x+m.boreRadius<m.servoTab.right);assert.ok(x<m.caseOpening.left||x>m.caseOpening.right);}
});
test('retaining shafts clear real bores and heads bear on the correct surface',()=>{
 assert.ok(m.boreRadius>m.shaftRadius);assert.ok(m.headRadius>m.boreRadius);
 near(m.servoHeadY-m.headThickness/2,m.servoTab.top);
 near(m.cardHeadY-m.headThickness/2,m.plate.top);
 const servo=span(m.servoHeadY,5),card=span(m.cardHeadY,8);
 assert.ok(servo[0]<m.plate.bottom&&servo[1]>=m.servoTab.top);
 assert.ok(card[0]<13&&card[1]>=m.plate.top);
 for(const [x,z] of m.cardHoles){assert.ok(x+m.headRadius<42.5);assert.ok(Math.abs(z)-m.headRadius>6.5);}
});
test('horn socket clears the shaft, while shoulder and retaining screw keep it seated',()=>{
 assert.ok(m.horn.socketRadius>m.horn.shaftRadius);
 assert.ok(m.horn.shaftTop>m.horn.bottom&&m.horn.shaftTop<m.horn.shoulder);
 near(m.horn.headY-m.headThickness/2,m.horn.top);
 assert.ok(span(m.horn.headY,5)[0]<m.horn.shaftTop);
});
