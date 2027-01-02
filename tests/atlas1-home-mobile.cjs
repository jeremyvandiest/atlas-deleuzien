const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
const routes=[['authors','Auteurs'],['works','Œuvres'],['concepts','Concepts'],['glossary','Glossaire'],['routes','Routes'],['interludes','Interludes']];
(async()=>{
 const kind=process.env.ATLAS_BROWSER||'chromium',browser=await ({chromium,webkit}[kind]).launch();
 try {
  for(const viewport of [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:844,height:390}]){
   const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:2});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   for(const [route,title] of routes){
    await page.goto(BASE+'#/atlas1');
    await page.waitForSelector('.a0-home-card');
    const cards=page.locator('.a0-lab-grid a.a0-home-card');
    assert.equal(await cards.count(),6);
    assert.equal(await page.locator('.a0-lab-feature').count(),0);
    const layout=await cards.evaluateAll(links=>({bounds:links.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}}),w:innerWidth,h:innerHeight,y:scrollY,docHeight:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth+2}));
    assert.equal(layout.overflow,false);
    assert.ok(layout.y<=1,'home must start at top');
    assert.ok(layout.bounds.every(r=>r.x>=0&&r.right<=layout.w+1&&r.y>=0&&r.bottom<=layout.h+1&&r.w>=44&&r.h>=44),JSON.stringify({kind,viewport,layout}));
    assert.ok(layout.docHeight<=layout.h+2,'no vertical scroll: '+JSON.stringify({kind,viewport,layout}));
    const first=layout.bounds[0],last=layout.bounds.at(-1);
    assert.ok(layout.bounds.every((r,i)=>Math.abs(r.x-first.x)<=1&&Math.abs(r.w-first.w)<=1&&(i===0||r.y>=layout.bounds[i-1].bottom)), 'single vertical column: '+JSON.stringify({kind,viewport,layout}));
    assert.ok(layout.h-last.bottom<=18,'last tab reaches the bottom: '+JSON.stringify({kind,viewport,layout}));
    const tile=cards.filter({has:page.locator('.a0-home-title',{hasText:new RegExp('^'+title+'$')})});
    assert.equal(await tile.getAttribute('href'),'#/'+route);
    const box=await tile.boundingBox();
    // Tap the lower right padding, not the title or description.
    await tile.tap({position:{x:box.width-6,y:box.height-6}});
    await page.waitForFunction(r=>location.hash==='#/'+r&&document.querySelector('.a0-app')?.dataset.a0Route===r,route);
    assert.equal(await page.locator('.a0-active-title').innerText(),title);
    if(route==='works'){
      assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-bergson"]').count(),1);
      assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-spinoza"]').count(),0);
      for(const path of ['work-spinoza-expression','work-spinoza-pratique'])assert.equal(await page.locator('.a0-catalog [data-a0-nav="'+path+'"]').count(),0);assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-spinoza-synthesis"]').count(),1);
    }
   }
   assert.deepEqual(errors,[]);
   console.log(kind,viewport.width+'×'+viewport.height,'6/6 liens verticaux tactiles, pleine hauteur sans défilement');
   await context.close();
  }
  // Catalogue et corpus primaire : une seule classification visible, les treize routes restent indépendantes.
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const originals=["work-nietzsche-tragedie","work-nietzsche-inactuelles","work-nietzsche-humain","work-nietzsche-aurore","work-nietzsche-gai","work-nietzsche-zarathoustra","work-nietzsche-pardela","work-nietzsche-genealogie","work-nietzsche-cas-wagner","work-nietzsche-crepuscule","work-nietzsche-antechrist","work-nietzsche-contre-wagner","work-nietzsche-dithyrambes"];
  await page.goto(BASE+'#/works');
  await page.waitForSelector('.a0-catalog');
  for(const id of originals)assert.equal(await page.locator('.a0-catalog [data-a0-nav="'+id+'"]').count(),0,'catalogue: '+id);
  for(const id of ['work-nietzsche','work-klossowski','work-royaumont','work-bergson'])assert.equal(await page.locator('.a0-catalog [data-a0-nav="'+id+'"]').count(),1,'interprétation: '+id);
  await page.locator('.a0-catalog [data-a0-nav="work-nietzsche"]').click();
  await page.waitForSelector('#a0-np-work-reading');
  await page.locator('#a0-np-work-reading [data-a0-np-focus="a0-nietzsche-corpus-registre"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nietzsche-corpus-registre"]').click();
  await page.waitForFunction(()=>location.hash==='#/author-nietzsche'&&document.querySelector('#a0-nietzsche-corpus-registre')?.open);
  const register=page.locator('#a0-nietzsche-corpus-registre');
  assert.equal(await register.locator('tbody tr').count(),13);
  const readings=page.locator('#a0-nt60-interpretations');
  assert.equal(await readings.evaluate(el=>el.tagName),'DIV');
  assert.equal(await readings.evaluate(el=>!!el.closest('details')),false);
  assert.equal(await readings.locator('[data-a0-np-dest]').count(),3);
  const readingIds=['work-nietzsche','work-klossowski','work-royaumont'];
  assert.equal(await page.locator('#a0-np-author-reading [data-a0-np-dest="work-nietzsche"]').count(),0);
  assert.equal(await page.locator('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche"]').count(),1);
  const links=await readings.locator('[data-a0-np-dest]').evaluateAll(nodes=>nodes.map(el=>el.dataset.a0NpDest));
  assert.deepEqual(links,readingIds);
  const menu=await page.evaluate(()=>{
   const ids=['a0-np-author-index','a0-np-author-map','a0-nietzsche-corpus-registre'];
   const nodes=ids.map(id=>document.getElementById(id)).concat([...document.querySelectorAll('#a0-nt60-interpretations [data-a0-np-dest]')]);
   return {ordered:nodes.every((el,i)=>i===0||!!(nodes[i-1].compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)),
    labels:nodes.map(el=>(el.querySelector(':scope > summary')||el).textContent.trim()),
    duplicate:[...document.querySelectorAll('#a0-content button')].filter(el=>/^Nietzsche et la philosophie \(1962\)(?: — Gilles Deleuze)?$/.test(el.textContent.trim())).length,
    reader:document.querySelector('script[src*="atlas1-v11.js"]')?.getAttribute('src')};
  });
  assert.equal(menu.ordered,true);
  assert.deepEqual(menu.labels,['Sommaire de la lecture','Carte-mère de la pensée','Œuvres de Nietzsche (13)','Nietzsche et la philosophie (1962) — Gilles Deleuze','Nietzsche et le cercle vicieux (1969) — Pierre Klossowski','Cahiers de Royaumont : Nietzsche (1967)']);
  assert.equal(menu.duplicate,1);
  assert.equal(menu.reader,'./atlas1-v11.js?v=11.66.125');
  for(const id of ['work-nietzsche','work-klossowski','work-royaumont']){
   await page.goto(BASE+'#/author-nietzsche');
   const reading=readings.locator('[data-a0-np-dest="'+id+'"]');
   await reading.waitFor({state:'visible'});
   await reading.click();
   await page.locator('#a0-dialog [data-a0-confirm-route="'+id+'"]').click();
   await page.waitForFunction(r=>location.hash==='#/'+r&&document.querySelector('.a0-app')?.dataset.a0Route===r,id);
  }
  console.log(kind,'3/3 lectures directes de Nietzsche, sans redondance ni volet dépliable');
  for(const id of originals){
   await page.goto(BASE+'#/author-nietzsche');
   await register.waitFor({state:'attached'});
   if(!(await register.evaluate(el=>el.open)))await register.locator(':scope > summary').click();
   await register.locator('[data-a0-np-dest="'+id+'"]').click();
   await page.locator('#a0-dialog [data-a0-confirm-route="'+id+'"]').click();
   await page.waitForFunction(r=>location.hash==='#/'+r&&document.querySelector('.a0-app')?.dataset.a0Route===r,id);
   assert.equal(await page.locator('.a0-breadcrumb [data-a0-nav="authors"]').count(),1);
   assert.equal(await page.locator('.a0-breadcrumb [data-a0-nav="author-nietzsche"]').count(),1);
   assert.ok(await page.locator('#a0-content p').count()>0);
  }
  assert.deepEqual(errors,[]);
  console.log(kind,'13/13 dossiers source sous Friedrich Nietzsche, accès depuis Deleuze et catalogue des interprétations vérifiés');
  await context.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
