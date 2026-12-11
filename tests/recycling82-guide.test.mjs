import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const require = createRequire(import.meta.url), ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { esModuleInterop: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, f);
const { recycling82GuidedBuild: build, recycling82ProgrammingSteps: programming } = require('../src/data/recycling82-guide-content.ts');
const { recycling82GuideReferences: references, recycling82GuidePhotos: photos } = require('../src/data/recycling82-guide-kit.ts');
const { recycling82CoreLeads: leads, recycling82CoreNodes: nodes } = require('../src/data/recycling82-core-harness.ts');
const { recycling82AssemblyStages: assembly } = require('../src/data/recycling82-assembly.ts');
test('each kit item resolves a distinct high-resolution matched reference', () => {
  assert.equal(build.parts.length, references.length);
  const paths = [], hashes = [];
  for (const [name] of build.parts) {
    const images = photos(name); assert.equal(images.length, 1); assert.equal(images[0].reference, true);
    const path = images[0].path.replace('./', 'public/'), bytes = fs.readFileSync(path);
    assert.equal(bytes.subarray(1, 4).toString(), 'PNG'); assert(bytes.readUInt32BE(16) >= 1500); assert(bytes.readUInt32BE(20) >= 900);
    paths.push(path); hashes.push(createHash('sha256').update(bytes).digest('hex'));
  }
  assert.equal(new Set(paths).size, references.length); assert.equal(new Set(hashes).size, references.length);
  assert.deepEqual(photos('unknown part'), []);
});
test('guide component counts and assembly references agree with the retained kit', () => {
  assert(build.parts[7][1].includes(String(leads.length)));
  assert(build.parts[7][2].includes(String(nodes.length)));
  assert(build.assembly[9][1].includes(String(assembly.length)));
  const used = new Set(); for (const [title, instruction, check, parts] of build.assembly) {
    assert(title && instruction && check && parts.length);
    for (const i of parts) { assert(Number.isInteger(i) && i >= 0 && i < build.parts.length); used.add(i); }
  }
  assert.equal(used.size, build.parts.length);
});
test('programming names the actual complete source folder and every connected Uno input/output', () => {
  const text = programming.flat().join(' '), map = build.wiring.flat().join(' ');
  for (const file of ['recycling_sorter.ino', 'R82Control.h', 'R82Calibration.h']) { assert(text.includes(file)); assert(fs.existsSync('public/project-files/recycling_sorter/' + file)); }
  assert(fs.existsSync('public/project-files/recycling_sorter.zip'));
  const pins = new Set(leads.flatMap(w => [w.from, w.to]).filter(e => e.kind === 'uno').map(e => e.pin).filter(pin => /^(D|A)\d+$/.test(pin)));
  for (const pin of pins) assert(map.includes(pin), 'missing guide pin ' + pin);
});
