const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.env.ATLAS_TEST_URL || 'http://127.0.0.1:8000/';
const route = 'atlas3/forme/artaud';
(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext({viewport:{width:1280,height:900}});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE);
    await page.waitForFunction(() => typeof go === 'function' && !!window.Atlas3Reader);
    await page.evaluate(r => go(r), route);
    await page.waitForFunction(() => window.ATLAS3_ARTAUD?.terms?.length === 112 && document.querySelectorAll('svg').length >= 105);
    await page.waitForFunction(() => !!window.ATLAS3_FONDATIONS);
    const audit = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(e=>e.id);
      const d = window.ATLAS3_ARTAUD;
      return {svg:document.querySelectorAll('svg').length, duplicateIds:ids.filter((x,i)=>ids.indexOf(x)!==i), terms:d.terms.length};
    });
    assert.equal(audit.terms,112);
    assert.ok(audit.svg>=105);
    assert.deepEqual(audit.duplicateIds,[]);
    const modal = page.locator('#a3r-notion-modal');
    // Real click through the reader, with focus return.
    const trigger = page.locator('button[onclick*="openEditorialTerm"][onclick*="artaud"]').first();
    await trigger.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
    await trigger.click();
    await modal.waitFor({state:'visible'});
    assert.equal(await page.locator('.a3r-notion-close').evaluate(e=>e===document.activeElement),true);
    await page.locator('.a3r-notion-close').click();
    await modal.waitFor({state:'hidden'});
    assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
    // Inspect all modals using the actual public reader and DOM.
    for(let i=0;i<112;i++){
      await page.evaluate(i=>window.Atlas3Reader.openEditorialTerm('artaud',i),i);
      assert.equal(await modal.isVisible(),true);
      const expected=await page.evaluate(i=>window.ATLAS3_ARTAUD.terms[i].term,i);
      assert.equal(await page.locator('#a3r-notion-title').textContent(),expected);
      await page.locator('.a3r-notion-close').click();
    }
    await page.screenshot({path:'artaud-desktop.png'});
    for(const width of [390,768]){
      await page.setViewportSize({width,height:844});
      await page.evaluate(()=>window.scrollTo(0,0));
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
      assert.equal(overflow,false,'horizontal page overflow at '+width);
      await page.screenshot({path:'artaud-'+width+'.png'});
    }
    // Visit existing territories; smoke checks, not a complete differential audit.
    for(const r of ['atlas1','atlas2','atlas3','atlas3/forme/grotowski']){
      await page.evaluate(r=>go(r),r);
      assert.ok((await page.locator('body').innerText()).trim().length>100);
    }
    await page.evaluate(r=>go(r),route);
    await page.waitForFunction(()=>document.querySelectorAll('svg').length>=105);
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    await page.reload();
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const hasAsset=await page.evaluate(async()=>!!(await caches.match(new URL('./atlas3-artaud.js',location.href))));
    assert.equal(hasAsset,true,'Artaud missing from real CacheStorage');
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(()=>!!window.ATLAS3_ARTAUD && document.querySelectorAll('svg').length>=105);
    await context.setOffline(false);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({status:'passed',audit,modalCount:112,offline:true,viewportWidths:[1280,390,768],smokeRoutes:4}));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
