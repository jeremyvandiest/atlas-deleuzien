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
  await page.waitForFunction(()=>window.Atlas3Reader?.catalogue&&window.ATLAS3_FONDATIONS&&window.ATLAS3_BATAILLE&&window.ATLAS3_ARTAUD&&window.ATLAS3_V15&&window.ATLAS3_NECTAR);
  const visit=async r=>{await page.evaluate(r=>{if(current()===r)return;return new Promise(resolve=>{window.addEventListener('hashchange',()=>resolve(),{once:true});go(r);});},r);await page.locator('.a3r-wrap h1').first().waitFor({state:'attached'});assert.notEqual(await page.locator('.a3r-wrap h1').first().textContent(),'Page introuvable',r);};
  const rows=await page.evaluate(()=>window.Atlas3Reader.catalogue());
  assert.equal(rows.length,37);assert.equal(new Set(rows.map(r=>r.id)).size,37);assert.equal(new Set(rows.map(r=>r.route)).size,37);
  assert.ok(rows.every(r=>r.tags.length&&r.title&&r.question));
  await visit('atlas3');assert.equal(await page.locator('.a3n-home .a3n-tile').count(),4);
  await page.locator('#a3n-home-q').fill('souveraineté');await page.locator('.a3n-search button').click();
  await page.locator('#a3n-query').waitFor();
  assert.ok(await page.locator('[data-a3-entry]:not([hidden])').count()>0);
  assert.ok(await page.locator('[data-a3-entry]:not([hidden]) button[onclick*="atlas3/recherche/bataille"]').count()>0);
  await page.locator('#a3n-query').fill('zzzzzzzz');assert.equal(await page.locator('[data-a3-entry]:not([hidden])').count(),0);
  await page.locator('#a3n-query').fill('');assert.equal(await page.locator('[data-a3-entry]:not([hidden])').count(),37);
  const nav=['atlas3','atlas3/carte','atlas3/bibliotheque','atlas3/routes','atlas3/laboratoire','atlas3/initiation'];
  for(const r of nav){
   await visit(r);
   for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'overflow '+r+' '+width);
    if(width===390||width===1280)await page.screenshot({path:'navigation-'+r.replaceAll('/','-')+'-'+width+'.png'});
   }
  }
  await visit('atlas3/notions');
  const concepts=await page.evaluate(()=>Atlas3Reader.conceptIndex());
  assert.ok(concepts.length>0);
  assert.equal(new Set(concepts.map(x=>x.key)).size,concepts.length);
  assert.ok(concepts.every(x=>x.rows.every(r=>rows.some(y=>y.id===r.id))));
  assert.equal(await page.locator('.a3n-comparison').count(),6);
  assert.equal(await page.locator('[data-a3-concept]').count(),concepts.length);
  await page.locator('#a3n-concept-query').fill('zzzzzzzzzzzz');
  assert.equal(await page.locator('[data-a3-concept]:not([hidden])').count(),0);
  await page.locator('#a3n-concept-query').fill('');
  await page.locator('#a3n-concept-shared').check();
  assert.equal(await page.locator('[data-a3-concept]:not([hidden])').count(),concepts.filter(x=>x.rows.length>1).length);
  await page.locator('#a3n-concept-shared').uncheck();
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'concept overflow '+width);
  }
  await page.locator('.a3n-concept-entry summary').first().click();
  const conceptTarget=page.locator('.a3n-concept-entry[open] button').first();
   const targetRoute=(await conceptTarget.getAttribute('onclick')).match(/go\('([^']+)'\)/)[1];
   await conceptTarget.click();
   await page.waitForFunction(route=>current()===route, targetRoute);
   await page.locator('.a3n-nectar').waitFor({state:'visible'});
   assert.equal(await page.locator('.a3n-nectar').count(),1);
  await visit('atlas3/pratiques');
  const practices=await page.evaluate(()=>Atlas3Reader.practiceCatalogue());
  assert.equal(new Set(practices.map(p=>p.key)).size,practices.length);
  assert.equal(practices.filter(p=>p.kind==='quotidien').length,15);
  assert.equal(practices.filter(p=>p.kind==='scene').length,7);
  assert.equal(practices.filter(p=>p.kind==='image').length,5);
  assert.equal(practices.filter(p=>p.kind==='atelier').length,63);
  assert.equal(await page.locator('[data-a3-practice]').count(),practices.length);
  await page.locator('#a3n-practice-query').fill('zzzzzzzzzzzz');
  assert.equal(await page.locator('[data-a3-practice]:not([hidden])').count(),0);
  await page.locator('#a3n-practice-query').fill('');
  await page.locator('#a3n-practice-kind').selectOption('scene');
  assert.equal(await page.locator('[data-a3-practice]:not([hidden])').count(),7);
  await page.locator('#a3n-practice-kind').selectOption('');
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'practice overflow '+width);
  }
  for(const p of practices){
    await visit('atlas3/pratiques');
    await page.locator('[data-a3-practice-key="'+p.key+'"]').click();
    await page.waitForFunction(route=>current()===route,p.route);
    await page.locator('#a3n-practice-query').waitFor({state:'detached'});
    await page.waitForFunction(()=>!!document.activeElement?.closest('.a3r-wrap'));
    if(p.target)assert.ok(await page.locator('[id="'+p.target+'"]').count(),p.key);
    if(p.heading)assert.ok(await page.evaluate(h=>[...document.querySelectorAll('.a3r-wrap h2,.a3r-wrap h3,.a3r-wrap h4,.a3r-wrap summary')].some(el=>el.textContent.trim()===h),p.heading),p.key);
  }
  const plans=await page.evaluate(()=>Atlas3Reader.journeyCatalogue());
  assert.equal(plans.length,18);
  assert.equal(plans.filter(p=>p.kind==='thematique').length,7);
  assert.equal(new Set(plans.map(p=>p.path)).size,18);
  const thematic=new Set(plans.filter(p=>p.kind==='thematique').flatMap(p=>p.steps.map(s=>s.path)));
  assert.ok(rows.every(r=>thematic.has(r.route)),'all 37 dossiers in a thematic route');
  assert.ok(plans.every(p=>new Set(p.steps.map(s=>s.path)).size===p.steps.length));
  await visit('atlas3/routes');
  assert.equal(await page.locator('[data-a3-plan]').count(),18);
  for(const plan of plans){
    await visit(plan.path);
    await page.locator('.a3n-journey-overview').waitFor();
    assert.equal(await page.locator('.a3n-journey-steps li').count(),plan.steps.length,plan.path);
  }
  await visit('atlas3/initiation');
  await page.locator('.a3n-journey-overview button[data-journey-path=""]').click();
  await page.waitForFunction(()=>current()==='atlas3/chapitre-01');
  await page.locator('[data-a3-journey-step]').first().waitFor();
  await page.locator('[data-a3-journey-mark]').first().click();
  assert.equal(await page.locator('[data-a3-journey-mark]').first().getAttribute('aria-pressed'),'true');
  await page.reload();await page.locator('[data-a3-journey-step]').first().waitFor();
  assert.equal(await page.locator('[data-a3-journey-mark]').first().getAttribute('aria-pressed'),'true');
  await page.locator('[data-a3-journey-step] button[data-journey-path="atlas3/chapitre-02"]').first().click();
  await page.waitForFunction(()=>current()==='atlas3/chapitre-02');
  await page.locator('[data-a3-journey-path="atlas3/chapitre-02"]').first().waitFor();
  assert.equal(await page.locator('[data-a3-journey-mark]').first().getAttribute('aria-pressed'),'false');
  await page.locator('[data-a3-journey-step] button[onclick*="pauseJourney"]').first().click();
  await page.locator('[data-a3-journey-step]').first().waitFor({state:'detached'});
  await visit('atlas3/routes');await page.locator('.a3n-journey-resume button[data-journey-path=""]').click();
  await page.waitForFunction(()=>current()==='atlas3/chapitre-02');
  await page.locator('[data-a3-journey-path="atlas3/chapitre-02"]').first().waitFor();
  await page.locator('[data-a3-journey-step] button[data-journey-path="atlas3/chapitre-01"]').first().click();
  await page.waitForFunction(()=>current()==='atlas3/chapitre-01');
  await page.locator('[data-a3-journey-mark][aria-pressed="true"]').first().waitFor();
  await page.locator('[data-a3-journey-mark]').first().click();
  assert.equal(await page.locator('[data-a3-journey-mark]').first().getAttribute('aria-pressed'),'false');
  await page.locator('[data-a3-journey-step] button[onclick*="pauseJourney"]').first().click();
  for(const id of ['eprouver','elucider','rencontrer','imaginer','transformer','creer']){
   await visit('atlas3/territoire/'+id);assert.ok(await page.locator('.a3n-entry').count()>0);
  }
  for(const id of ['sensation','jeu','image','liberte','rencontre']){
   await visit('atlas3/route/'+id);assert.ok(await page.locator('.a3n-entry').count()>=4);
  }
  for(const r of rows){
   await visit(r.route);
   assert.equal(await page.locator('.a3n-nectar').count(),1,r.id);
   assert.equal(await page.locator('.a3n-thought').textContent(),await page.evaluate(id=>window.ATLAS3_NECTAR[id][1],r.id));
   for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});
    assert.equal(await page.locator('.a3n-nectar').evaluate(el=>el.scrollWidth>el.clientWidth+2),false,'nectar overflow '+r.id+' '+width);
    assert.ok(await page.locator('#a3n-index-toggle').evaluate(el=>el.getBoundingClientRect().height>=44),'small control '+r.id+' '+width);
   }
   assert.ok(await page.locator('.a3n-related button').count()>0,'territory links '+r.id);
   await page.locator('#a3n-index-toggle').click();
   assert.equal(await page.locator('#a3n-index-toggle').getAttribute('aria-expanded'),'true',r.id);
   const filter=page.locator('#a3n-index-filter');
   await filter.fill('zzzzzzzzzzzzzzzz');
   assert.equal(await page.locator('#a3n-reading-index li:not([hidden])').count(),0,r.id);
   await filter.fill('');
   assert.ok(await page.locator('#a3n-reading-index li:not([hidden])').count()>0,r.id);
   await page.setViewportSize({width:390,height:900});
   await page.screenshot({path:'navigation-dossier-'+r.id+'-390.png'});
   await page.setViewportSize({width:1280,height:900});
   assert.ok(await page.locator('#a3n-reading-index button').count()>0,'empty index '+r.id);
   await page.locator('#a3n-reading-index button').first().click();
   assert.ok(await page.evaluate(()=>document.activeElement?.closest('.a3r-wrap')!==null),'focus '+r.id);
   const ids=await page.evaluate(()=>[...document.querySelectorAll('[id]')].map(e=>e.id));
   assert.deepEqual(ids.filter((id,i)=>ids.indexOf(id)!==i),[],'duplicate IDs '+r.id);
  }
  for(let i=1;i<=15;i++)await visit('atlas3/chapitre-'+String(i).padStart(2,'0'));
  await visit('atlas3/recherche/bataille');await visit('atlas3');assert.ok(await page.locator('.a3n-resume button[onclick*="bataille"]').count());
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();await page.waitForFunction(()=>window.Atlas3Reader?.catalogue()?.length===37);
  await visit('atlas3/bibliotheque');assert.equal(await page.locator('[data-a3-entry]').count(),37);
  await visit('atlas3/recherche/bataille');await page.locator('.a3n-nectar').waitFor();
  await context.setOffline(false);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'passed',dossiers:37,nectarPanels:37,readingIndexes:37,chapters:15,territories:6,routes:7,journeys:18,viewportWidths:[320,390,768,1280],offline:true}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
