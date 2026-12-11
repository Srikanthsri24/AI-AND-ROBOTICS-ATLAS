import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { Group, Mesh, BoxGeometry, MeshBasicMaterial } from 'three';
const source = readFileSync(new URL('../src/modules/recycling82-name-lookup.ts', import.meta.url), 'utf8').replace("from 'three'", 'from ' + JSON.stringify(new URL('../node_modules/three/build/three.module.js', import.meta.url).href));
const js = ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 });
const { recycling82NameLookup: lookup } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
test('name lookup preserves first preorder identity and observes renamed/removed/new nodes on each call', () => {
 const root = new Group(), branch = new Group(), first = new Mesh(new BoxGeometry(), new MeshBasicMaterial()), second = new Group();
 root.name = 'root'; first.name = second.name = 'duplicate'; branch.add(first); root.add(branch, second);
 let find = lookup(root); assert.equal(find('root'), root); assert.equal(find('duplicate'), root.getObjectByName('duplicate')); assert.equal(find('missing'), undefined);
 first.name = 'renamed'; find = lookup(root); assert.equal(find('duplicate'), second); assert.equal(find('renamed'), first);
 branch.remove(first); find = lookup(root); assert.equal(find('renamed'), undefined);
 root.children.unshift(first); first.parent = root; first.name = 'duplicate'; find = lookup(root); assert.equal(find('duplicate'), first);
});
test('custom root lookup retains its original semantics', () => {
 const root = new Group(), result = new Group(); let calls = 0;
 root.getObjectByName = function(name) { calls++; assert.equal(this, root); return name === 'special' ? result : undefined; };
 const find = lookup(root); assert.equal(find('special'), result); assert.equal(find('other'), undefined); assert.equal(calls, 2);
});
