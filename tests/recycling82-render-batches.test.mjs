import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { BoxGeometry, Color, Group, Mesh, MeshStandardMaterial, Raycaster, Vector3, Matrix4, Scene, Texture } from 'three';
const source = readFileSync(new URL('../src/modules/recycling82-render-batches.ts', import.meta.url), 'utf8').replace("from 'three'", 'from ' + JSON.stringify(new URL('../node_modules/three/build/three.module.js', import.meta.url).href));
const js = ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 });
const { Recycling82RenderBatches } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
function bench() {
  const scene = new Scene(), root = new Group(); scene.add(root);
  const a = new Mesh(new BoxGeometry(2, 3, 4), new MeshStandardMaterial({ color: '#aa1166' }));
  const b = new Mesh(new BoxGeometry(4, 5, 6), new MeshStandardMaterial({ color: '#1188aa' }));
  a.position.x = -5; b.position.x = 5; root.add(a, b);
  const renderer = new Recycling82RenderBatches(root, scene); return { scene, root, a, b, renderer };
}
function verifyCopy(entry) {
  const { source, batch, geometry, instance } = entry, range = batch.getGeometryRangeAt(geometry, {});
  for (const [name, attribute] of Object.entries(source.geometry.attributes)) {
    const dst = batch.geometry.attributes[name];
    for (let v = 0; v < attribute.count; v++) for (let c = 0; c < attribute.itemSize; c++) assert.equal(dst.getComponent(v + range.vertexStart, c), attribute.getComponent(v, c));
  }
  if (source.geometry.index) for (let i = 0; i < source.geometry.index.count; i++) assert.equal(batch.geometry.index.getX(i + range.indexStart) - range.vertexStart, source.geometry.index.getX(i));
  const actual = batch.getMatrixAt(instance, new Matrix4());
  actual.elements.forEach((v, i) => assert(Math.abs(v - source.matrixWorld.elements[i]) < 1e-5));
  const colour = batch.getColorAt(instance, new Color()); assert(colour.distanceTo ? colour.distanceTo(source.material.color) < 1e-6 : colour.toArray().every((v, i) => Math.abs(v - source.material.color.toArray()[i]) < 1e-6));
  return range;
}
test('copies every original vertex/index, colour and transformed pose without changing physical geometry or picking', () => {
  const { root, a, b, renderer } = bench(), geometry = a.geometry, indices = geometry.index.array.slice();
  root.position.set(1, 2, 3); root.rotation.set(.1, .2, .3); renderer.sync();
  assert.equal(renderer.entries.length, 2); assert.equal(renderer.display.parent, root.parent); assert(!root.children.includes(renderer.display));
  renderer.entries.forEach(verifyCopy); assert.equal(a.geometry, geometry); assert.deepEqual(geometry.index.array, indices);
  assert.equal(a.material.visible, false); assert.equal(a.visible, true);
  const origin = a.getWorldPosition(new Vector3()).add(new Vector3(0, 0, 30)), ray = new Raycaster(origin, a.getWorldPosition(new Vector3()).sub(origin).normalize());
  assert(ray.intersectObject(a).length); assert.equal(ray.intersectObject(renderer.display, true).length, 0);
  renderer.dispose(); assert.equal(a.material.visible, true); assert.equal(b.material.visible, true);
});
test('updates actual moving poses, parent visibility, highlight colour and replaced/rewritten buffers', () => {
  const { root, a, b, renderer } = bench(); renderer.sync();
  a.position.y = 9; a.rotation.y = .4; a.material.color.set('#bd99ff'); root.visible = false; renderer.sync();
  renderer.entries.forEach(entry => { verifyCopy(entry); assert.equal(entry.batch.getVisibleAt(entry.instance), false); });
  root.visible = true; b.visible = false; renderer.sync();
  for (const entry of renderer.entries) assert.equal(entry.batch.getVisibleAt(entry.instance), entry.source === a);
  const pos = a.geometry.attributes.position; pos.setX(0, pos.getX(0) + .25); pos.needsUpdate = true;
  const index = a.geometry.index; const old = index.getX(0); index.setX(0, index.getX(1)); index.setX(1, old); index.needsUpdate = true; renderer.sync(); renderer.entries.forEach(verifyCopy);
  a.geometry = new BoxGeometry(7, 8, 9); renderer.sync(); renderer.entries.forEach(verifyCopy); renderer.dispose();
});
test('keeps unsupported materials and their shared users in the original renderer', () => {
  const { scene, root, a, b, renderer } = bench();
  const outside = new Mesh(new BoxGeometry(), a.material); scene.add(outside); renderer.sync();
  assert.equal(renderer.entries.length, 0); assert(a.material.visible); assert(b.material.visible);
  outside.removeFromParent(); a.material.map = new Texture(); renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.material.map = null; a.material.transparent = true; renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.material.transparent = false; a.geometry.setDrawRange(0, 6); renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.geometry.setDrawRange(0, Infinity); a.scale.x = -1; renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.scale.x = 1; renderer.sync(); assert.equal(renderer.entries.length, 2);
  renderer.enabled = false; renderer.sync(); assert(a.material.visible); assert(b.material.visible); assert.equal(renderer.entries.length, 0);
  renderer.enabled = true; renderer.sync(); assert.equal(renderer.entries.length, 2); root.remove(a); renderer.sync(); assert(a.material.visible); assert.equal(renderer.entries.length, 0); renderer.dispose();
});
test('rebuilds changed shader groups without hiding a singleton sharing a material', () => {
  const { root, a, b, renderer } = bench(); const c = new Mesh(new BoxGeometry(), a.material); c.castShadow = true; root.add(c);
  renderer.sync(); assert.equal(renderer.entries.length, 0); assert(a.material.visible); assert(b.material.visible);
  root.remove(c); renderer.sync(); assert.equal(renderer.entries.length, 2);
  a.material.roughness = .1; renderer.sync(); assert.equal(renderer.entries.length, 0); assert(a.material.visible); assert(b.material.visible); renderer.dispose();
});
test('every batch sharing a geometry receives new attribute/index arrays and dirty versions', () => {
  const { root, a, b, renderer } = bench(), c = new Mesh(a.geometry, new MeshStandardMaterial()), d = new Mesh(a.geometry, new MeshStandardMaterial());
  c.castShadow = d.castShadow = true; root.add(c, d); renderer.sync(); assert.equal(renderer.entries.length, 4);
  const g = a.geometry, position = g.attributes.position, index = g.index;
  position.array = position.array.slice(); position.array[0] += .75;
  index.array = index.array.slice(); [index.array[0], index.array[1]] = [index.array[1], index.array[0]];
  renderer.sync(); renderer.entries.forEach(verifyCopy);
  position.setY(2, position.getY(2) + .4); position.needsUpdate = true;
  index.setX(3, index.getX(4)); index.needsUpdate = true; renderer.sync(); renderer.entries.forEach(verifyCopy);
  b.material.color.set('#eebb11'); renderer.sync(); renderer.entries.forEach(verifyCopy); renderer.dispose();
});
test('cached plans detect shader, attribute layout, range, shadow and layer changes and restore unsupported users', () => {
  const { a, b, renderer } = bench(); renderer.sync();
  a.material.roughness = b.material.roughness = .23; renderer.sync();
  assert.equal(renderer.entries.length, 2); assert.equal(renderer.entries[0].batch.material.roughness, .23);
  const colour = a.material.color.clone(); a.material.map = new Texture(); renderer.sync();
  assert.equal(renderer.entries.length, 0); assert(a.material.visible); assert(b.material.visible); assert(a.material.color.equals(colour));
  a.material.map = null; renderer.sync(); assert.equal(renderer.entries.length, 2);
  a.geometry.attributes.position.normalized = true; renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.geometry.attributes.position.normalized = false; renderer.sync(); assert.equal(renderer.entries.length, 2);
  a.geometry.setDrawRange(0, 3); renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.geometry.setDrawRange(0, Infinity); renderer.sync(); assert.equal(renderer.entries.length, 2);
  a.castShadow = true; renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.castShadow = false; a.layers.set(2); renderer.sync(); assert.equal(renderer.entries.length, 0);
  a.layers.set(0); renderer.sync(); assert.equal(renderer.entries.length, 2); renderer.dispose();
});
