const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
 try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 1100 } }), errors = [];
  p.setDefaultTimeout(300000); p.on('pageerror', e => errors.push(e.message));
  await p.goto('http://127.0.0.1:5190/scripts/fixtures/recycling82.html');
  await p.waitForFunction(() => window.__recycling82RenderBatches?.entries.length > 1000 && window.__recycling82Mechanical?.core.leads.every(l => l.conducting));
  const result = await p.evaluate(async () => {
   const bridge = window.__recycling82RenderBatches, scene = window.__recycling82Scene, camera = window.__recycling82Camera;
   const transformed = await (await fetch('/src/modules/Recycling82MechanicalStudy.tsx')).text();
   const fiberURL = transformed.match(/from\s*["']([^"']*@react-three_fiber\.js[^"']*)["']/)?.[1];
   const fiber = await import(fiberURL), gl = fiber._roots.get(document.querySelector('canvas')).store.getState().gl;
   const { Matrix4, Color } = await import('/node_modules/three/build/three.module.js');
   let vertices = 0, indices = 0;
   for (const entry of bridge.entries) {
    const { source, batch, geometry, instance } = entry, range = batch.getGeometryRangeAt(geometry, {});
    for (const [name, a] of Object.entries(source.geometry.attributes)) {
     const b = batch.geometry.attributes[name];
     for (let v = 0; v < a.count; v++) for (let c = 0; c < a.itemSize; c++) if (a.getComponent(v, c) !== b.getComponent(v + range.vertexStart, c)) throw Error('Changed vertex ' + source.name + ':' + name);
    }
    vertices += source.geometry.attributes.position.count;
    if (source.geometry.index) for (let i = 0; i < source.geometry.index.count; i++) {
     if (source.geometry.index.getX(i) !== batch.geometry.index.getX(i + range.indexStart) - range.vertexStart) throw Error('Changed triangle ' + source.name); indices++;
    }
    const m = batch.getMatrixAt(instance, new Matrix4());
    if (m.elements.some((v, i) => Math.abs(v - source.matrixWorld.elements[i]) > 1e-4)) throw Error('Changed world pose ' + source.name);
    const colour = batch.getColorAt(instance, new Color());
    if (colour.toArray().some((v, i) => Math.abs(v - source.material.color.toArray()[i]) > 1e-6)) throw Error('Changed colour ' + source.name);
   }
   const times = []; for (let i = 0; i < 10; i++) { const start = performance.now(); bridge.sync(); times.push(performance.now() - start); }
   const observers = await Promise.all(['/src/modules/recycling82-core-observation.ts', '/src/modules/recycling82-beam-observation.ts', '/src/modules/recycling82-rgb-observation.ts'].map(url => import(url)));
   const observe = () => JSON.stringify([observers[0].recycling82ObserveCoreHarness(bridge.root), observers[1].recycling82ObserveBeams(bridge.root), observers[2].recycling82ObserveRgb(bridge.root, { powered: true, busPathReady: true, lampPathReady: true })]);
   function capture(enabled) { bridge.enabled = enabled; bridge.sync(); gl.shadowMap.needsUpdate = true; gl.render(scene, camera); return { image: gl.domElement.toDataURL('image/png'), calls: gl.info.render.calls, triangles: gl.info.render.triangles, observation: observe() }; }
   const original = capture(false), batched = capture(true);
   if (original.observation !== batched.observation) throw Error('Render copies changed a physical observation');
   const pixels = await Promise.all([original.image, batched.image].map(async url => {
    const image = await createImageBitmap(await (await fetch(url)).blob()), canvas = new OffscreenCanvas(image.width, image.height), ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0); return ctx.getImageData(0, 0, image.width, image.height).data;
   }));
   let total = 0, changed = 0, maxError = 0;
   for (let i = 0; i < pixels[0].length; i += 4) {
    let max = 0; for (let c = 0; c < 3; c++) { const error = Math.abs(pixels[0][i + c] - pixels[1][i + c]); total += error; max = Math.max(max, error); }
    if (max > 8) changed++; maxError = Math.max(maxError, max);
   }
   return { original, batched, meshes: bridge.entries.length, vertices, indices, syncMs: times, pixelDifference: { meanChannelError: total / (pixels[0].length / 4 * 3), fractionOver8: changed / (pixels[0].length / 4), maxError } };
  });
  assert.equal(result.original.triangles, result.batched.triangles);
  assert(result.batched.calls < result.original.calls / 4);
  assert(result.pixelDifference.meanChannelError < 1, 'Batching visibly changes the rendered scene');
  assert(result.pixelDifference.fractionOver8 < .005, 'Batching changes more than 0.5% of visible pixels');
  for (const mode of ['original', 'batched']) fs.writeFileSync('/tmp/recycling82-render-' + mode + '.png', Buffer.from(result[mode].image.split(',')[1], 'base64'));
  delete result.original.image; delete result.batched.image; delete result.original.observation; delete result.batched.observation;
  console.log('PASS exact native model buffers, poses, colours, physical observations and reduced draws', JSON.stringify(result));
  // Hit an actual triangle in the source model through the normal browser pointer manager.
  const point = await p.evaluate(async () => {
   const { Vector3, Raycaster } = await import('/node_modules/three/build/three.module.js');
   const root = window.__recycling82Scene.getObjectByName('rv82-mechanical-kit'), camera = window.__recycling82Camera, ray = new Raycaster();
   const owner = object => { for (let n = object; n && n !== root; n = n.parent) if (n.userData.partId) return n.userData.partId; return ''; };
   const mesh = root.getObjectByName('rv82-bin-0-front'), nodes = []; mesh.traverse(n => { if (n.isMesh) nodes.push(n); });
   for (const node of nodes) {
    const pos = node.geometry.attributes.position, idx = node.geometry.index;
    for (let i = 0; i < (idx?.count ?? pos.count); i += 3) {
     const centre = new Vector3(); for (let k = 0; k < 3; k++) centre.add(new Vector3().fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(node.matrixWorld));
     centre.multiplyScalar(1 / 3).project(camera); ray.setFromCamera(centre, camera);
     const hit = ray.intersectObjects(root.children, true).find(h => { for (let n = h.object; n; n = n.parent) if (!n.visible || n.userData.inspectionOverlay) return false; return true; });
     if (owner(hit?.object) === 'rv82-bin-0-front') {
      window.__r82BatchClicked = hit.object;
      const r = document.querySelector('canvas').getBoundingClientRect(); return { x: r.left + (centre.x + 1) * r.width / 2, y: r.top + (1 - centre.y) * r.height / 2 };
     }
    }
   }
   throw Error('No visible tray-wall triangle');
  });
  await p.mouse.click(point.x, point.y);
  await p.waitForFunction(() => document.querySelector('.rv82-manual-controls select')?.value === 'rv82-bin-0-front');
  await p.waitForFunction(() => { const mesh = window.__r82BatchClicked, entry = window.__recycling82RenderBatches.entries.find(e => e.source === mesh); return mesh.material.color.getHexString() === 'bd95f4' && entry?.colour.getHexString() === 'bd95f4'; });
  await p.screenshot({ path: '/tmp/recycling82-render-selection.png' });
  await p.evaluate(() => { const r = window.__recycling82RenderBatches; window.__r82OldBridge = r; r.root.removeFromParent(); });
  await p.waitForFunction(() => !window.__recycling82RenderBatches && !window.__recycling82Scene.getObjectByName('rv82-render-only-batches'));
  assert(await p.evaluate(() => window.__r82BatchClicked.material.visible));
  await p.evaluate(() => { window.__recycling82Scene.add(window.__r82OldBridge.root); });
  await p.waitForFunction(() => window.__recycling82RenderBatches?.entries.length > 1000 && window.__recycling82RenderBatches !== window.__r82OldBridge);
  assert.deepEqual(errors, []); console.log('PASS actual triangle click highlights its matching draw instance and opens its explanation');
  console.log('PASS removed-root disposal restores source materials and releases render copies; reattachment rebuilds cleanly');
 } finally { await browser.close(); console.log('Browser closed'); }
})().catch(error => { console.error(error); process.exitCode = 1; });
