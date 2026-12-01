const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
const route='atlas3/recherche/bataille';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE);
  await page.waitForFunction(()=>typeof go==='function'&&!!window.Atlas3Reader);
  await page.evaluate(()=>go('atlas3/bibliotheque'));
  const link=page.locator('button[onclick*="atlas3/recherche/bataille"],a[href*="atlas3/recherche/bataille"]');
  await link.first().waitFor({state:'attached'});
  await page.evaluate(r=>go(r),route);
  await page.waitForFunction(()=>window.ATLAS3_BATAILLE?.terms?.length===28&&document.querySelectorAll('svg[id^="BA-C"]').length===8);
  const audit=await page.evaluate(()=>{
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
    const d=window.ATLAS3_BATAILLE;
    return {svg:document.querySelectorAll('svg[id^="BA-C"]').length,duplicateIds:ids.filter((x,i)=>ids.indexOf(x)!==i),terms:d.terms.length,partitions:document.querySelectorAll('[id^="BA-P"]').length,chapters:document.querySelectorAll('[id^="BA-CH"]').length,related:d.terms.every((t,i)=>t.related.every(j=>Number.isInteger(j)&&j>=0&&j<d.terms.length&&j!==i))};
  });
  assert.equal(audit.terms,28);assert.equal(audit.svg,8);assert.equal(audit.partitions,4);assert.equal(audit.chapters,8);assert.deepEqual(audit.duplicateIds,[]);assert.ok(audit.related);
  const modal=page.locator('#a3r-notion-modal');
  const trigger=page.locator('button[onclick*="openEditorialTerm"][onclick*="bataille"]').first();
  await trigger.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
  await trigger.click();
  await modal.waitFor({state:'visible'});
  assert.ok(await page.locator('.a3r-notion-close').evaluate(e=>e===document.activeElement));
  await page.locator('.a3r-notion-close').click();
  assert.ok(await trigger.evaluate(e=>e===document.activeElement));
  for(let i=0;i<28;i++){
   await page.evaluate(i=>window.Atlas3Reader.openEditorialTerm('bataille',i),i);
   assert.ok(await modal.isVisible());
   assert.equal(await page.locator('#a3r-notion-title').textContent(),await page.evaluate(i=>window.ATLAS3_BATAILLE.terms[i].term,i));
   await page.locator('.a3r-notion-close').click();
  }
  await page.evaluate(()=>{for(const d of document.querySelectorAll('.a3r-editorial-details,details[id^="BA-CH"],details[id^="BA-P"]'))d.open=true;});
  for(const width of [1280,768,390,320]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(()=>window.scrollTo(0,0));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'overflow at '+width);
   await page.screenshot({path:'bataille-'+width+'.png'});
  }
  for(const r of ['atlas1','atlas2','atlas3','atlas3/forme/artaud','atlas3/forme/grotowski','atlas3/recherche/bardo']){
   await page.evaluate(r=>go(r),r);
   assert.ok((await page.locator('body').innerText()).trim().length>100);
  }
  await page.evaluate(r=>go(r),route);
  await page.waitForFunction(()=>document.querySelectorAll('svg[id^="BA-C"]').length===8);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert.ok(await page.evaluate(async()=>!!(await caches.match(new URL('./atlas3-bataille.js',location.href)))));
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(()=>window.ATLAS3_BATAILLE?.terms?.length===28&&document.querySelectorAll('svg[id^="BA-C"]').length===8);
  await context.setOffline(false);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'passed',audit,modalCount:28,offline:true,viewportWidths:[1280,768,390,320],smokeRoutes:6}));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
