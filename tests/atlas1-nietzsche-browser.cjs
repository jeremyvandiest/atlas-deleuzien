const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE);
  await page.waitForFunction(()=>window.ATLAS1_PEDAGOGY_STATUS?.wrapped>0);
  await page.evaluate(()=>go('work-nietzsche'));
  await page.locator('.a1matrix-table').waitFor();
  assert.equal(await page.locator('.a1matrix-table thead th').count(),6);
  assert.equal(await page.locator('.a1matrix-active tr').count(),3);
  assert.equal(await page.locator('.a1matrix-reactive tr').count(),4);
  assert.equal(await page.locator('.nietzsche-matrix').count(),0);
  assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-nietzsche-matrix');
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))),true);
  assert.ok(await page.locator('.a1matrix-table').innerText().then(s=>s.includes('Dionysos')&&s.includes('Négation')));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    const dim=await page.locator('.a1matrix-scroll').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth,viewport:innerWidth,outer:document.documentElement.scrollWidth}));
    assert.ok(dim.outer<=dim.viewport+2,'Débordement de page à '+width+' '+JSON.stringify(dim));
    if(width<=390){
      assert.ok(dim.scroll>dim.client);
      await page.locator('.a1matrix-scroll').evaluate(e=>{e.scrollLeft=e.scrollWidth});
      assert.ok(await page.locator('.a1matrix-scroll').evaluate(e=>e.scrollLeft>0));
      await page.locator('.a1matrix-scroll').evaluate(e=>{e.scrollLeft=0});
    }
    await page.locator('.a1matrix-card').scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-'+width+'.png'});
  }
  await page.locator('.a1matrix-table .a1matrix-jump').first().click();
  const id=await page.locator('.a1matrix-table .a1matrix-jump').first().getAttribute('data-a1-anchor');
  await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},id);
  await page.locator('#'+id+' + .a1matrix-back').click();
  await page.waitForFunction(()=>{const r=document.getElementById('a1-nietzsche-matrix').getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2});
  await page.evaluate(()=>go('work-proust'));
  await page.locator('.work-hero h2').filter({hasText:'Proust'}).waitFor();
  assert.equal(await page.locator('#a1-nietzsche-matrix').count(),0);
  await page.evaluate(()=>go('atlas3'));
  await page.locator('.a3r-wrap h1').first().waitFor();
  assert.equal(await page.locator('.a1matrix-card').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Nietzsche: six colonnes, sept lignes, liens, quatre largeurs, navigation autres routes OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
