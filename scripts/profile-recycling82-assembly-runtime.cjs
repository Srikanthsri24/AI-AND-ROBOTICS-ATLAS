const { chromium } = require('playwright'), assert = require('node:assert/strict'), fs = require('node:fs'), crypto = require('node:crypto');
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } }), errors = [];
  page.setDefaultTimeout(300000); page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/recycling82.html?assembly');
  await page.waitForFunction(() => window.__recycling82Assembly);
  const last = await page.getByRole('combobox', { name: 'Assembly step', exact: true }).locator('option').count() - 1, states = [];
  for (const stage of [0, last]) {
   if (stage) await page.getByRole('combobox', { name: 'Assembly step', exact: true }).selectOption(String(stage));
   const finish = page.getByRole('button', { name: 'Finish placement', exact: true });
   if (await finish.isEnabled()) {
    try { await finish.click({ timeout: 3000 }); }
    catch (error) { if (error.name !== 'TimeoutError' || !await page.evaluate(() => window.__recycling82Assembly.settled) || !await finish.isDisabled()) throw error; }
   }
   await page.waitForFunction(stage => window.__recycling82Assembly.stage === stage && window.__recycling82Assembly.settled, stage);
   const reading = await page.evaluate(async () => {
    const frames = await new Promise(resolve => { const values = []; let last; function frame(now) { if (last !== undefined) values.push(now - last); last = now; if (values.length === 30) resolve(values); else requestAnimationFrame(frame); } requestAnimationFrame(frame); });
    const { recycling82AssemblyStages } = await import('/src/data/recycling82-assembly.ts'), root = window.__recycling82Scene.getObjectByName('rv82-mechanical-kit');
    root.updateWorldMatrix(true, true);
    const poses = recycling82AssemblyStages.flatMap(step => step.targets.map(target => {
     const object = root.getObjectByName(target.name);
     return object ? { name: target.name, visible: object.visible, auto: object.matrixAutoUpdate, matrix: [...object.matrix.elements], world: [...object.matrixWorld.elements] } : { name: target.name, missing: true };
    }));
    const { clock, ...snapshot } = window.__recycling82Assembly;
    return { snapshot, frames, meanFrameMs: frames.reduce((a, b) => a + b, 0) / frames.length, poses };
   });
   assert.deepEqual(reading.snapshot.missing, []); assert.deepEqual(reading.snapshot.misplaced, []); assert.equal(reading.poses.filter(p => p.missing).length, 0);
   if (stage === last) { assert(reading.snapshot.ready); assert.equal(reading.snapshot.leads, 42); assert.equal(reading.snapshot.seated, 84); assert.deepEqual(reading.snapshot.uncovered, []); }
   states.push(reading);
  }
  assert.deepEqual(errors, []);
  const rig = 'src/modules/Recycling82AssemblyRig.tsx', result = { scope: 'Clean idle assembly frames at first and final settled placements; all authored action-target poses captured, no simulation acceleration.', sourceSha256: { [rig]: crypto.createHash('sha256').update(fs.readFileSync(rig)).digest('hex') }, states };
  if (process.env.ATLAS_ASSEMBLY_PROFILE_OUTPUT) fs.writeFileSync(process.env.ATLAS_ASSEMBLY_PROFILE_OUTPUT, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ scope: result.scope, states: states.map(({ poses, ...state }) => ({ ...state, poseCount: poses.length })) }, null, 2));
 } finally { await browser.close(); console.log('Browser closed'); }
})().catch(error => { console.error(error); process.exitCode = 1; });
