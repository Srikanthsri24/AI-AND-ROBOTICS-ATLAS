const { chromium } = require('playwright'), assert = require('node:assert/strict'), ts = require('typescript'), { execFileSync } = require('node:child_process');
const origin = 'http://127.0.0.1:5190';
const modules = ['surface', 'drive'].map(name => {
 const file = `src/modules/recycling82-${name}-observation.ts`;
 const source = execFileSync('git', ['show', 'aa82c166:' + file], { encoding: 'utf8' }).replace(/from\s*(['"])three\1/g, 'from ' + JSON.stringify(origin + '/node_modules/three/build/three.module.js'));
 return ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 });
});
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } }), errors = [];
  page.setDefaultTimeout(300000); page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/scripts/fixtures/recycling82.html');
  await page.waitForFunction(() => window.__recycling82Mechanical?.drives.every(d => d.connected));
  const result = await page.evaluate(async modules => {
   const old = []; for (const source of modules) { const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' })); old.push(await import(url)); URL.revokeObjectURL(url); }
   const current = await Promise.all(['/src/modules/recycling82-surface-observation.ts', '/src/modules/recycling82-drive-observation.ts'].map(url => import(url)));
   const root = window.__recycling82Scene.getObjectByName('rv82-mechanical-kit'); let comparisons = 0;
   function equal(a, b, path) {
    if (Object.is(a, b)) return;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') throw Error('Observer difference ' + path + ': ' + a + ' / ' + b);
    const keys = Object.keys(a); if (keys.join('|') !== Object.keys(b).join('|')) throw Error('Changed observer shape ' + path);
    for (const key of keys) equal(a[key], b[key], path + '.' + key);
   }
   const compare = label => { const values = []; for (const [i, fn] of ['recycling82ObserveSurfaces', 'recycling82ObserveDriveCouplings'].entries()) { const a = old[i][fn](root), b = current[i][fn](root); equal(a, b, label + ':' + fn); values.push(b); } comparisons++; return values; };
   const complete = compare('complete'); if (!complete[1].every(d => d.connected) || complete[0].surfaces.length < 6) throw Error('Baseline rig not complete');
   const floors = []; root.traverse(o => { if (o.userData.r82Floor) floors.push(o); });
   for (const floor of floors) {
    const visible = floor.visible; try { floor.visible = false; compare('hidden floor ' + floor.name); } finally { floor.visible = visible; }
    const p = floor.position.clone(); try { floor.position.x += 2; floor.position.y += 3; compare('moved actual floor ' + floor.name); } finally { floor.position.copy(p); }
   }
   const couplings = []; root.traverse(o => { if (/-coupling-[012]$/.test(o.name)) couplings.push(o); });
   for (const part of couplings) {
    const p = part.position.clone(); try { part.position.x += 1; compare('displaced coupling ' + part.name); } finally { part.position.copy(p); }
    const visible = part.visible; try { part.visible = false; compare('hidden coupling ' + part.name); } finally { part.visible = visible; }
   }
   const floor = floors[0], position = floor.geometry.attributes.position, saved = position.array.slice();
   try { position.setY(0, position.getY(0) + .5); position.needsUpdate = true; compare('nonplanar actual floor vertex'); } finally { position.array.set(saved); position.needsUpdate = true; }
   for (const [name, axis, degrees] of [['rv82-hold-gate', 'x', 30], ['rv82-swivel', 'y', -35]]) {
    const pose = root.getObjectByName(name), oldAngle = pose.rotation[axis];
    try { pose.rotation[axis] = degrees * Math.PI / 180; compare('actual mechanism angle ' + name); } finally { pose.rotation[axis] = oldAngle; }
   }
   const target = couplings[0], originalName = target.name;
   try { target.name = 'renamed-coupling'; compare('renamed required part'); } finally { target.name = originalName; }
   const duplicate = target.clone(); duplicate.position.x += 5; root.children.unshift(duplicate); duplicate.parent = root;
   try { compare('first preorder duplicate required part'); } finally { duplicate.removeFromParent(); }
   const restored = compare('restored'); if (!restored[1].every(d => d.connected)) throw Error('Drive restoration failed');
   const timings = []; for (let i = 0; i < 5; i++) for (const [j, fn] of ['recycling82ObserveSurfaces', 'recycling82ObserveDriveCouplings'].entries()) { let start = performance.now(); old[j][fn](root); const before = performance.now() - start; start = performance.now(); current[j][fn](root); timings.push({ fn, before, after: performance.now() - start }); }
   return { comparisons, floors: floors.length, couplings: couplings.length, timings };
  }, modules);
  assert.deepEqual(errors, []); console.log('PASS exact frozen surface/drive observations, geometry faults, retained poses, names and restoration', JSON.stringify(result));
 } finally { await browser.close(); console.log('Browser closed'); }
})().catch(error => { console.error(error); process.exitCode = 1; });
