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
  assert.equal(await page.locator('[data-a1-revision^="nietzsche-"]').count(),17);
  for(const n of Array.from({length:17},(_,i)=>i+4)){
    const body=page.locator('[data-a1-revision="nietzsche-'+n+'"]');
    assert.ok(await body.isVisible());
    assert.ok(await body.locator('p').count()>=2);
  }
  assert.ok((await page.locator('[data-a1-revision="nietzsche-6"]').innerText()).includes('génétique'));
  assert.ok((await page.locator('[data-a1-revision="nietzsche-13"]').innerText()).includes('raison de connaître'));
  assert.ok((await page.locator('[data-a1-revision="nietzsche-16"]').innerText()).includes('ontologique'));
  assert.ok((await page.locator('.a1matrix-card').innerText()).includes('Lis une ligne de gauche à droite'));
  assert.ok((await page.locator('.main').innerText()).includes('Kant demande à quelles conditions'));
  assert.ok((await page.locator('.main').innerText()).includes('Grande santé et normalité'));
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

  const works=[['work-proust',[8]],['work-mp',[10,10]],['work-cinema',[7,4,6]],['work-qlp',[8]],['work-epuise',[4]],['work-kant',[10]],['work-bergson',[5]],['work-dr',[9]],['work-masoch',[11]],['work-kafka',[10]],['work-lds',[8]],['work-es',[14,2]],['work-foucault',[6]],['work-artaud-theatre',[9]],['work-royaumont',[5]],['work-spinoza',[6,6]],['work-foucault-archeologie',[8]],['work-ao',[6]],['work-bacon',[9]],['work-baudrillard',[7]],['work-pli',[9]],['work-cc',[4]]];
  for(const [route,counts] of works){
    await page.evaluate(r=>go(r),route);
    const card=page.locator('#a1-lock-'+route);
    await card.waitFor();
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-'+route);
    const tables=card.locator('table');
    assert.equal(await tables.count(),counts.length);
    for(let i=0;i<counts.length;i++)assert.equal(await tables.nth(i).locator('tbody tr').count(),counts[i]);
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))));
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      const dims=await page.evaluate(()=>({outer:document.documentElement.scrollWidth,inner:innerWidth}));
      assert.ok(dims.outer<=dims.inner+2,'Débordement '+route+' '+width+' '+JSON.stringify(dims));
      if(width===390||width===1280){await card.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-'+route+'-'+width+'.png'});}
    }
    if(route==='work-es'){
      assert.equal(await card.locator('[data-a1-anchor^="a1-es-moment-"]').count(),14);
      assert.equal(await page.locator('article.moment[id^="a1-es-moment-"]').count(),14);
    }
    const jump=card.locator('.a1matrix-jump').first();
    const target=await jump.getAttribute('data-a1-anchor');
    await jump.click();
    await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},target);
    await page.locator('#'+target+' + .a1matrix-back, #'+target+' > .a1matrix-back').click();
    await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},'a1-lock-'+route);
  }

  await page.evaluate(()=>go('atlas3'));
  await page.locator('.a3r-wrap h1').first().waitFor();
  assert.equal(await page.locator('.a1matrix-card').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Atlas 1 : Nietzsche et les vingt-deux autres cartes-mères, lignes, liens, quatre largeurs et navigation Atlas 3 OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
