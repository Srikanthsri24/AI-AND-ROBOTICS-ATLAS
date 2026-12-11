import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url), ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, f);
const { recycling82PointerPoint: point } = require('../src/data/recycling82-pointer.ts');
test('the recorded thin-floor click preserves actual subpixel pointer coordinates', () => {
  const down = point({ type: 'pointerdown', clientX: 680.5300801437274, clientY: 321.9034810036209 }, null);
  const click = point({ type: 'click', clientX: 680, clientY: 321 }, down.remember);
  assert.deepEqual(click.point, down.point);
});
test('a different mouse location never inherits a previous part selection position', () => {
  const event = { type: 'click', clientX: 700, clientY: 345 };
  assert.deepEqual(point(event, { x: 680.53, y: 321.9 }).point, { x: 700, y: 345 });
  assert.deepEqual(point(event, null).point, { x: 700, y: 345 });
});
test('pointer motion updates precision and cancellation clears the remembered location', () => {
  const move = point({ type: 'pointermove', clientX: 410.25, clientY: 230.5 }, { x: 400, y: 200 });
  const up = point({ type: 'pointerup', clientX: 411.75, clientY: 232.25 }, move.remember);
  assert.deepEqual(up.remember, { x: 411.75, y: 232.25 });
  assert.equal(point({ type: 'pointercancel', clientX: 411, clientY: 232 }, up.remember).remember, null);
  assert.equal(point({ type: 'pointerleave', clientX: 411, clientY: 232 }, up.remember).remember, null);
});
