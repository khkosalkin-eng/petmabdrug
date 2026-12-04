const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('http://localhost:8080/index.html#/home', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const checks = [];
  const ok = (name, cond) => checks.push([name, !!cond]);

  ok('home has brand', (await page.textContent('#app')).includes('PetMabDrug'));
  await page.screenshot({ path: 'screenshots/01-home.png' });

  // search live
  await page.goto('http://localhost:8080/index.html#/search', { waitUntil: 'networkidle' });
  await page.fill('input[data-live="search"]', 'amox');
  await page.waitForTimeout(350);
  ok('search finds Amoxicillin', (await page.textContent('#results')).includes('Amoxicillin'));
  await page.screenshot({ path: 'screenshots/02-search.png' });
  await page.fill('input[data-live="search"]', 'zzzqqq');
  await page.waitForTimeout(350);
  ok('search empty state', (await page.textContent('#results')).includes('រកមិនឃើញ'));

  // drug detail
  await page.goto('http://localhost:8080/index.html#/drug/warfarin', { waitUntil: 'networkidle' });
  ok('placeholder drug shows "being updated", not a number', (await page.textContent('#app')).includes('កំពុងធ្វើបច្ចុប្បន្នភាព'));
  await page.goto('http://localhost:8080/index.html#/drug/amoxicillin', { waitUntil: 'networkidle' });
  const amox = await page.textContent('#app');
  ok('Amoxicillin shows real WHO dosing (renal tiers)', amox.includes('eGFR 10-30 mL/min') && amox.includes('40 mg/kg'));
  ok('Amoxicillin shows pending-review badge, not "verified"', amox.includes('រង់ចាំការពិនិត្យគ្លីនិក') && !amox.includes('បានផ្ទៀងផ្ទាត់'));
  ok('Amoxicillin lists interaction notes (Methotrexate, Allopurinol)', amox.includes('Methotrexate') && amox.includes('Allopurinol'));
  await page.screenshot({ path: 'screenshots/03-drug.png', fullPage: true });

  // imported drug page: bold markup rendered, registration flagged unverified
  await page.goto('http://localhost:8080/index.html#/drug/enalapril', { waitUntil: 'networkidle' });
  const enal = await page.innerHTML('#app');
  ok('imported drug: **bold** rendered as <strong>, no raw asterisks', enal.includes('<strong>') && !(await page.textContent('#app')).includes('**'));
  ok('imported drug: registration shown as unverified vs DDF', (await page.textContent('#app')).includes('មិនទាន់ផ្ទៀងផ្ទាត់ DDF'));
  await page.goto('http://localhost:8080/index.html#/reference', { waitUntil: 'networkidle' });
  ok('reference lists imported drugs (>= 50)', (await page.locator('a.result[href^="#/drug/"]').count()) >= 50);

  // draft drug hidden
  await page.goto('http://localhost:8080/index.html#/drug/mock-draft', { waitUntil: 'networkidle' });
  ok('draft drug is hidden (not found)', (await page.textContent('#app')).includes('រកមិនឃើញ'));

  // disease
  await page.goto('http://localhost:8080/index.html#/disease/hypertension', { waitUntil: 'networkidle' });
  ok('disease page renders', (await page.textContent('#app')).includes('ការព្យាបាល'));
  await page.screenshot({ path: 'screenshots/04-disease.png' });

  // interactions: add via ?add, add via form, check results
  await page.goto('http://localhost:8080/index.html#/interactions?add=warfarin', { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('http://localhost:8080/index.html#/interactions?add=warfarin', { waitUntil: 'networkidle' });
  await page.goto('http://localhost:8080/index.html#/interactions?add=amoxicillin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);
  let txt = await page.textContent('#app');
  ok('interaction major found for Warfarin+Amoxicillin', txt.includes('ធ្ងន់ធ្ងរ') && txt.includes('Warfarin'));
  ok('?add consumed (URL cleaned)', page.url().endsWith('#/interactions'));
  await page.screenshot({ path: 'screenshots/05-interactions.png' });

  // remove warfarin -> one selected, hint text
  await page.click('button[data-action="rm"][data-id="warfarin"]');
  await page.waitForTimeout(150);
  txt = await page.textContent('#app');
  ok('remove works and does not re-add', !txt.includes('ធ្ងន់ធ្ងរ') && txt.includes('ត្រូវការថ្នាំយ៉ាងតិច ២'));

  // add via select form
  await page.selectOption('select[name="drug"]', 'amlodipine');
  await page.click('form[data-form="addDrug"] button[type="submit"]');
  await page.waitForTimeout(150);
  await page.selectOption('select[name="drug"]', 'simvastatin');
  await page.click('form[data-form="addDrug"] button[type="submit"]');
  await page.waitForTimeout(200);
  txt = await page.textContent('#app');
  ok('major found for Amlodipine+Simvastatin (from amlodipine file)', txt.includes('ធ្ងន់ធ្ងរ') && txt.includes('Simvastatin'));

  // calculators
  await page.goto('http://localhost:8080/index.html#/calc/bmi', { waitUntil: 'networkidle' });
  await page.fill('input[name="weightKg"]', '70');
  await page.fill('input[name="heightCm"]', '170');
  await page.click('form[data-form="calc"] button[type="submit"]');
  await page.waitForTimeout(150);
  ok('BMI shows 24.2', (await page.textContent('#calc-out')).includes('24.2'));
  await page.goto('http://localhost:8080/index.html#/calc/egfr', { waitUntil: 'networkidle' });
  await page.fill('input[name="scrMgDl"]', '1.0');
  await page.fill('input[name="age"]', '50');
  await page.click('form[data-form="calc"] button[type="submit"]');
  await page.waitForTimeout(150);
  ok('eGFR computed (~92)', /9[0-3]/.test(await page.textContent('#calc-out')));

  // favourites
  await page.goto('http://localhost:8080/index.html#/drug/amoxicillin', { waitUntil: 'networkidle' });
  await page.click('button[data-action="fav"]');
  await page.waitForTimeout(150);
  await page.goto('http://localhost:8080/index.html#/me', { waitUntil: 'networkidle' });
  ok('favourite appears on Me page', (await page.textContent('#app')).includes('Amoxicillin'));
  await page.screenshot({ path: 'screenshots/06-me.png' });

  // offline: reload with network blocked (service worker cache)
  await page.waitForTimeout(800);
  const swReady = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r; });
  ok('service worker registered', swReady);
  await ctx.setOffline(true);
  await page.goto('http://localhost:8080/index.html#/drug/amoxicillin', { waitUntil: 'load' }).catch(() => {});
  await page.reload({ waitUntil: 'load' }).catch(() => {});
  await page.waitForTimeout(300);
  ok('works offline (drug page from cache)', (await page.textContent('#app')).includes('Amoxicillin'));
  await ctx.setOffline(false);

  for (const [n, c] of checks) console.log((c ? 'PASS ' : 'FAIL ') + n);
  console.log('console/page errors:', errors.length ? errors : 'none');
  await browser.close();
})().catch(e => { console.error('E2E crashed:', e.message); process.exit(1); });
