import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url), ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { esModuleInterop: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, f);
const { recycling82AssemblyStages: stages, recycling82AssemblyLast: last, recycling82WiringStart: start, recycling82AssemblyTargets: targets, recycling82AssemblyWithdrawals: withdrawals } = require('../src/data/recycling82-assembly.ts');
const { recycling82CoreLeads: leads, recycling82CoreEndId: endId } = require('../src/data/recycling82-core-harness.ts');
const at = name => stages.findIndex(s => s.targets.some(t => t.name === name));
test('recycling assembly has one owner for every named action target and all42 individual wire stages', () => {
  const names = stages.flatMap(s => s.targets.map(t => t.name));
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(stages.filter(s => s.wire).map(s => s.wire), leads.map(w => w.id));
  assert(stages.every(s => s.title && s.section && s.primary && s.why && s.how && s.check));
  assert(stages.flatMap(s => s.targets).every(t => t.travel.length === 3 && t.travel.every(Number.isFinite)));
});
test('assembly order leaves the hold floor accessible and separates sensor insertion from inside retainers', () => {
  assert(at('rv82-turntable-bearing-part') < at('rv82-swivel'));
  assert(at('rv82-swivel') < at('rv82-hold-floor-unit'));
  assert(at('rv82-hold-floor-unit') < at('rv82-hinge-shaft-part'));
  assert(at('rv82-hinge-shaft-part') < at('rv82-feed-collar-part'));
  for (const pair of ['intake', 'exit-0', 'exit-1', 'exit-2']) for (const role of ['emitter', 'receiver']) {
    const id = 'rv82-' + pair + '-' + role;
    assert(at(id + '-frame') < at(id + '-bolt-0-shaft'));
    assert(at(id + '-bolt-0-shaft') < at(id + '-bolt-0-nut'));
    assert(at(id + '-bolt-0-nut') < start);
  }
  assert(at('rv82-intake-wire-comb-part') < start);
  assert(at('rv82-exit-wire-rack-2-part') < start);
});
test('individual wire replay withdraws actual paired contacts and hides later hardware', () => {
  for (const [index, wire] of leads.entries()) {
    const stage = start + index;
    for (const [time, travel] of [[0, 12], [.5, 6], [1, 0]]) {
      const pose = targets(stage, time), fit = withdrawals(stage, time);
      for (const side of [0, 1]) {
        assert.equal(fit.get(wire.id + ':' + side), travel);
        assert(pose.find(t => t.name === endId(wire.id + ':' + side) + '-mover').visible);
      }
      for (const previous of leads.slice(0, index)) assert.equal(fit.get(previous.id + ':0'), 0);
      for (const future of leads.slice(index + 1)) {
        assert.equal(fit.get(future.id + ':0'), 12);
        assert.equal(pose.find(t => t.name === 'rv82-core-wire-' + future.id).visible, false);
      }
    }
    if (stage > 0) assert.equal(targets(stage - 1, 1).find(t => t.name === 'rv82-core-wire-' + wire.id).visible, false);
  }
});
test('complete assembly returns every target to its retained pose and rejects invalid stage inputs', () => {
  assert(targets(last, 1).every(t => t.visible && t.offset.every(v => v === 0)));
  assert([...withdrawals(last, 1).values()].every(v => v === 0));
  for (const [stage, time] of [[-1, 0], [last + 1, 0], [.5, 0], [0, -1], [0, 1.01], [0, NaN]]) {
    assert.throws(() => targets(stage, time), RangeError); assert.throws(() => withdrawals(stage, time), RangeError);
  }
});
