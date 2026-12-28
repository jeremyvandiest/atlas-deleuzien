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
  await page.waitForFunction(()=>window.ATLAS0_V11?.prototype,{timeout:30000});
  assert.equal(await page.locator('.atlas-hub-lab').count(),1);
  await page.locator('.atlas-hub-lab').click();
  await page.locator('.a0-app').waitFor();
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  assert.equal(await page.locator('#a1-lock-work-bergson tbody th,#a1-lock-work-bergson tbody td').count(),159);
  // Same actual renderer on both sides: all explanatory paragraphs and data cells remain present.
  const preservation=await page.evaluate(()=>{
    const template=document.createElement('template');template.innerHTML=ATLAS0_V11.sourceMain('work-bergson');
    const norm=s=>s.replace(/\s+/g,' ').trim();
    const counts=nodes=>{const out={};nodes.forEach(n=>{const t=norm(n.textContent);out[t]=(out[t]||0)+1});return out};
    const original=counts([...template.content.querySelectorAll('p,td')].filter(n=>!n.closest('.a1-reading-stops')));
    const actual=counts([...document.querySelectorAll('#a0-content p,#a0-content td')]);
    return {checked:Object.values(original).reduce((a,b)=>a+b,0),missing:Object.entries(original).filter(([t,n])=>(actual[t]||0)<n).slice(0,5)};
  });
  assert.ok(preservation.checked>100);
  assert.deepEqual(preservation.missing,[]);
  await page.screenshot({path:'atlas0-desktop-entry.png'});
  const primary=page.getByRole('button',{name:'Suivre le fil de l’œuvre',exact:true});await primary.click();
  await page.waitForFunction(()=>scrollY>100);
  await page.getByRole('button',{name:'Revenir au passage'}).click();
  await page.waitForFunction(()=>scrollY<100);
  const map=page.locator('#a0-map-shell');await page.getByRole('button',{name:'Carte de l’œuvre',exact:true}).click();
  assert.equal(await map.evaluate(n=>n.open),true);
  await page.screenshot({path:'atlas0-desktop-map.png'});
  const j=map.locator('[data-a1-anchor]').first();await j.click();
  const target=await j.getAttribute('data-a1-anchor');
  await page.waitForFunction(id=>{const el=document.getElementById(id);return el&&el.getBoundingClientRect().top<innerHeight},target);
  await page.getByRole('button',{name:'Revenir au passage'}).click();
  await page.setViewportSize({width:390,height:844});
  const mobileMap=map.locator('table').first();
  await map.scrollIntoViewIfNeeded();
  assert.equal(await mobileMap.evaluate(n=>getComputedStyle(n).display),'block');
  assert.equal(await mobileMap.locator('tbody td').first().evaluate(n=>getComputedStyle(n).display),'block');
  assert.ok(await mobileMap.locator('tbody td').first().getAttribute('data-a0-label'));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:844});
    const dim=await page.evaluate(()=>({w:innerWidth,outer:document.documentElement.scrollWidth}));
    assert.ok(dim.outer<=dim.w+2,'Débordement de page '+JSON.stringify(dim));
    if(width===390)await page.screenshot({path:'atlas0-mobile-map.png'});
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Sommaire',exact:true}).click();
  assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),true);
  assert.ok(await page.locator('#a0-dialog-body .a0-toc-item').count()>5);
  await page.locator('[data-a0-close-dialog]').click();
  // Close the currently expanded detail at its own bottom.
  const detail=map.locator('details.a1kant-extra').first();
  await detail.locator(':scope > summary').click();
  assert.equal(await detail.evaluate(n=>n.open),true);
  await detail.locator(':scope > .a0-local-close').click();
  assert.equal(await detail.evaluate(n=>n.open),false);
  // Context-specific popup, not a jump away from the work.
  await page.evaluate(()=>openTerm('Durée'));
  assert.match(await page.locator('#a0-dialog-body .a0-context-label').innerText(),/Le Bergsonisme/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.evaluate(()=>go('author-bergson'));
  await page.waitForFunction(()=>location.hash.includes('atlas0/author-bergson')&&!!document.querySelector('.a0-reader-hero'));
  await page.getByRole('button',{name:'Revenir au passage'}).click();
  await page.waitForFunction(()=>location.hash.includes('atlas0/work-bergson')&&!!document.querySelector('#a0-map-shell'));
  assert.equal(await page.locator('#a0-map-shell').evaluate(n=>n.open),true);
  await page.evaluate(()=>go('glossary'));
  await page.waitForSelector('#a0-gloss-results');
  await page.locator('#a0-search').fill('Durée');
  await page.locator('[data-a0-gloss-open="Durée"]').click();
  assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),true);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-search').fill('');
  await page.locator('[data-a0-letter="A"]').click();
  assert.ok(await page.locator('#a0-gloss-results .a0-gloss-entry').count()>0);
  assert.ok(await page.locator('#a0-gloss-results .a0-gloss-entry').evaluateAll(ns=>ns.every(n=>n.dataset.a0Term.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().startsWith('A'))));
  for(const r of ['authors','works','concepts','routes','interludes']){
    await page.evaluate(x=>go(x),r);await page.waitForFunction(x=>location.hash==='#/atlas0/'+x&&!!document.querySelector('.a0-catalog'),r);
    assert.ok(await page.locator('.a0-list-card').count()>0);
  }
  await page.evaluate(()=>go('work-bergson'));await page.waitForSelector('#a0-map-shell');
  await page.locator('[data-a0-focus]').click();
  assert.ok(await page.locator('.a0-app').evaluate(n=>n.classList.contains('a0-focus')));
  await page.locator('[data-a0-focus]').click();
  // Original route can still be opened unchanged and is not decorated by prototype.
  await page.evaluate(()=>{location.hash='#/work-bergson'});
  await page.waitForSelector('#a1-lock-work-bergson');
  assert.equal(await page.locator('.a0-app').count(),0);
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  await page.goto(BASE+'#/atlas0/work-bergson');
  await page.waitForSelector('.a0-app');
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  assert.deepEqual(errors,[]);
  console.log('Atlas 0: préservation, parcours, popups, tableau adaptatif, index et retour OK',preservation.checked);
 } finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
