const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  page.setDefaultTimeout(300000);
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/recycling82.html');
  await page.waitForFunction(() => window.__recycling82RenderBatches?.entries.length > 1000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start');
  const times = await page.evaluate(() => {
   const values = [];
   for (let i = 0; i < 30; i++) { const start = performance.now(); window.__recycling82RenderBatches.sync(); values.push(performance.now() - start); }
   return values;
  });
  const { profile } = await cdp.send('Profiler.stop'); await cdp.send('Profiler.disable');
  fs.writeFileSync('/tmp/recycling82-batch-sync.cpuprofile', JSON.stringify(profile));
  const nodes = new Map(profile.nodes.map(n => [n.id, n])), rows = new Map();
  for (let i = 0; i < profile.samples.length; i++) {
   const frame = nodes.get(profile.samples[i]).callFrame, key = frame.functionName + ' ' + frame.url;
   if (!rows.has(key)) rows.set(key, { function: frame.functionName || '(anonymous)', url: frame.url, selfMs: 0 });
   rows.get(key).selfMs += profile.timeDeltas[i] / 1000;
  }
  console.log(JSON.stringify({ scope: 'Diagnostic CPU samples during 30 synchronous render-bridge updates; not a frame-rate benchmark.', syncMs: times, hottest: [...rows.values()].sort((a, b) => b.selfMs - a.selfMs).slice(0, 25) }, null, 2));
 } finally { await browser.close(); console.log('Browser closed'); }
})().catch(error => { console.error(error); process.exitCode = 1; });
