const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
 try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } }); page.setDefaultTimeout(300000);
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/recycling82.html');
  await page.waitForFunction(() => window.__recycling82Mechanical?.core.leads.every(l => l.conducting));
  const cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  const frames = await page.evaluate(() => new Promise(resolve => { const times = []; let last; const frame = now => { if (last) times.push(now - last); last = now; if (times.length === 60) resolve(times); else requestAnimationFrame(frame); }; requestAnimationFrame(frame); }));
  const { profile } = await cdp.send('Profiler.stop'); await cdp.send('Profiler.disable'); fs.writeFileSync('/tmp/recycling82-frames.cpuprofile', JSON.stringify(profile));
  const nodes = new Map(profile.nodes.map(n => [n.id, n])), rows = new Map();
  for (let i = 0; i < profile.samples.length; i++) { const f = nodes.get(profile.samples[i]).callFrame, key = [f.functionName, f.url, f.lineNumber, f.columnNumber].join('|'); if (!rows.has(key)) rows.set(key, { function: f.functionName || '(anonymous)', url: f.url, line: f.lineNumber + 1, column: f.columnNumber + 1, selfMs: 0 }); rows.get(key).selfMs += profile.timeDeltas[i] / 1000; }
  console.log(JSON.stringify({ scope: 'Diagnostic CPU sampling across 60 actual idle frames; profiler overhead applies. Not the clean runtime benchmark.', meanFrameMs: frames.reduce((a, b) => a + b, 0) / frames.length, hottest: [...rows.values()].sort((a, b) => b.selfMs - a.selfMs).slice(0, 45) }, null, 2));
 } finally { await browser.close(); console.log('Browser closed'); }
})().catch(error => { console.error(error); process.exitCode = 1; });
