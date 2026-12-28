const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{if(!sessionStorage.getItem('a0-test-old-store')){sessionStorage.setItem('a0-test-old-store','1');localStorage.setItem('atlas0-v11-reading-v2',JSON.stringify({'work-bergson':{y:99999,open:['d0'],old:true},'author-bergson':{marker:'keep'},trail:[{route:'work-bergson',from:99999}]}))}});
  await page.goto(BASE);
  await page.waitForFunction(()=>window.ATLAS0_V11?.version==='0.5',{timeout:30000});
  const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('atlas0-v11-reading-v2')));assert.equal(migrated.bergsonLayout,5);assert.equal(migrated['work-bergson'],undefined);assert.equal(migrated['author-bergson'].marker,'keep');assert.deepEqual(migrated.trail,[]);
  assert.equal(await page.locator('.atlas-hub-lab').count(),1);
  assert.doesNotMatch(await page.locator('.atlas-hub-lab').innerText(),/Ouvrir le prototype/i);
  await page.locator('.atlas-hub-lab').click();
  await page.waitForSelector('.a0-lab');
  assert.equal(await page.locator('.a0-lab-grid .a0-entry-link').count(),6);
  assert.doesNotMatch(await page.locator('.a0-lab').innerText(),/Explorer|Ouvrir Le Bergsonisme/);
  await page.locator('.a0-lab-feature button').click();
  await page.waitForSelector('#a0-map-shell',{state:'attached'});
  assert.match(await page.locator('.a0-active-title').innerText(),/Le Bergsonisme/);
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  assert.equal(await page.locator('#a1-lock-work-bergson tbody th,#a1-lock-work-bergson tbody td').count(),159);
  assert.equal(await page.locator('.reading-memo').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(250, 247, 237)');
  assert.equal(await page.locator('.memo-grid span').first().evaluate(n=>getComputedStyle(n).color),'rgb(52, 49, 43)');
  assert.equal(await page.locator('.a0-reader-tools,.a0-reading-legend,[data-a0-focus],[data-a0-dialog="explore"]').count(),0);
  // Every explanatory paragraph and data cell is preserved, including moved annexes.
  const preservation=await page.evaluate(()=>{
    const template=document.createElement('template');template.innerHTML=ATLAS0_V11.sourceMain('work-bergson');
    const norm=s=>s.replace(/\s+/g,' ').trim();
    const counts=nodes=>{const out={};nodes.forEach(n=>{const t=norm(n.textContent);out[t]=(out[t]||0)+1});return out};
    const original=counts([...template.content.querySelectorAll('p,td')].filter(n=>!n.closest('.a1-reading-stops,.a1matrix-help')));
    const actual=counts([...document.querySelectorAll('#a0-content p,#a0-content td')]);
    return {checked:Object.values(original).reduce((a,b)=>a+b,0),missing:Object.entries(original).filter(([t,n])=>(actual[t]||0)<n).slice(0,5)};
  });
  assert.ok(preservation.checked>100);assert.match(await page.locator('#a1-lock-work-bergson .a1matrix-help').textContent(),/Les titres des lignes mènent aux sections du guide/);assert.match(await page.locator('#a1-lock-work-bergson .a1matrix-help').textContent(),/Cinq chapitres par approfondissement/);assert.deepEqual(preservation.missing,[]);
  const toc=page.locator('#a0-toc');
  assert.doesNotMatch(await toc.innerText(),/Confrontation|Lire avec Foucault|Passages de Proust|Prolonger Bergson|De Bergson à/);
  assert.equal(await toc.locator('.a0-toc-depth').count(),5);
  assert.match(await toc.innerText(),/4\. Méthode[\s\S]*Le Bergsonisme I[\s\S]*5\. Durée[\s\S]*Le Bergsonisme II[\s\S]*6\. Mémoire et Temps[\s\S]*Le Bergsonisme III[\s\S]*Le Bergsonisme IV[\s\S]*7\. Actualisation et vie[\s\S]*Le Bergsonisme V/);
  const annex=page.locator('#a0-annexes');
  assert.equal(await annex.evaluate(n=>n.open),false);
  assert.ok(await annex.locator('.a0-annex-section').count()>40);
  assert.equal(await page.locator('#a1-fh-local-work-bergson').evaluate(n=>!!n.closest('#a0-annexes')),true);
  assert.equal(await page.locator('#a1-qlp-harm-back-work-bergson').evaluate(n=>!!n.closest('#a0-annexes')),true);
  const panel=page.locator('#a1-bergson-reader');
  assert.match(await panel.locator(':scope > h3').innerText(),/Parcours de lecture/);
  assert.match(await panel.locator('.a0-chapters-panel > .a0-chapter-context').innerText(),/guide général.*§4 à §7.*lecture continue/);
  assert.equal(await page.locator('.a0-reader-hero h2').evaluate(n=>getComputedStyle(n).color),'rgb(38, 36, 33)');
  assert.equal(await page.locator('.a0-reader-hero p').first().evaluate(n=>getComputedStyle(n).color),'rgb(81, 75, 67)');
  const chapterKeys=['one','two','three','four','five'],unitCounts=[16,14,20,12,16],labCounts=[6,6,7,5,6];
  for(let i=0;i<chapterKeys.length;i++){
    const k=chapterKeys[i],section=page.locator('[data-a1-bergson-deleuze-'+k+']');
    assert.equal(await section.locator('[data-a1-bergson-deleuze-'+k+'-unit]').count(),unitCounts[i]);
    assert.equal(await section.locator('[data-a1-bergson-deleuze-'+k+'-lab]').count(),labCounts[i]);
    assert.match(await section.locator('.a0-chapter-meta').textContent(),new RegExp(unitCounts[i]+' repères argumentatifs · '+labCounts[i]+' ateliers'));
    assert.equal(await section.locator('article.a0-reading-argument').count(),unitCounts[i]);
    assert.equal(await section.locator('details.a0-inline-chapter').evaluate(n=>n.open),false);
    assert.equal(await section.locator('details.a0-chapter-support').count(),3);
    assert.equal(await section.locator('details.a0-chapter-support[open]').count(),0);
    const expectedPrevious=['4. Méthode','5. Durée','6. Mémoire et Temps','Le Bergsonisme III','7. Actualisation et vie'][i];
    assert.ok(await section.evaluate((n,heading)=>n.previousElementSibling.querySelector('h3').textContent.startsWith(heading),expectedPrevious));
    assert.equal(await section.locator('.a0-chapter-ref').count(),1);
  }
  const chapterPreservation=await page.evaluate(()=>{
    const t=document.createElement('template');t.innerHTML=ATLAS0_V11.sourceMain('work-bergson');
    const keys=['one','two','three','four','five'],normalize=s=>s.replace(/\s+/g,' ').trim();
    return keys.map(k=>{const sel='[data-a1-bergson-deleuze-'+k+']',a=t.content.querySelector(sel),b=document.querySelector('#a0-content '+sel);
      const units=s=>[...s.querySelectorAll('[data-a1-bergson-deleuze-'+k+'-unit]')].map(n=>normalize(n.querySelector('summary,h5').textContent));
      const links=s=>[...s.querySelectorAll('a[href]')].map(n=>n.getAttribute('href')+'|'+normalize(n.textContent)).sort();
      const cells=s=>[...s.querySelectorAll('table th,table td')].map(n=>normalize(n.textContent)).sort();
      return {k,units:JSON.stringify(units(a))===JSON.stringify(units(b)),links:JSON.stringify(links(a))===JSON.stringify(links(b)),cells:JSON.stringify(cells(a))===JSON.stringify(cells(b)),tables:a.querySelectorAll('table').length};
    });
  });
  assert.ok(chapterPreservation.every(x=>x.units&&x.links&&x.cells),JSON.stringify(chapterPreservation));
  assert.equal(chapterPreservation.reduce((n,x)=>n+x.tables,0),21);
  await toc.locator('.a0-toc-depth').first().click();await page.waitForFunction(()=>document.activeElement?.matches('[data-a1-bergson-deleuze-one]'));
  const tocFold=page.locator('[data-a1-bergson-deleuze-one] .a0-inline-chapter');assert.equal(await tocFold.evaluate(n=>n.open),true);await tocFold.locator(':scope > summary').click();assert.equal(await tocFold.evaluate(n=>n.open),false);await page.locator('[data-a0-return]').click();
  const assimilation=page.locator('[data-a1-assimilation="work-bergson"]');
  assert.equal(await assimilation.evaluate(n=>getComputedStyle(n).borderLeftWidth),'0px');
  assert.equal(await assimilation.locator('h3').evaluate(n=>getComputedStyle(n).color),'rgb(38, 36, 33)');
  await toc.getByRole('button',{name:/Comprendre sans réciter/}).click();
  await page.waitForFunction(()=>document.activeElement?.matches('[data-a1-assimilation="work-bergson"]'));
  assert.equal(await assimilation.evaluate(n=>getComputedStyle(n).outlineStyle),'none');
  await page.locator('[data-a0-return]').click();

  assert.equal(await panel.evaluate(n=>!!(n.querySelector('[data-a1-bergson-gloss-index]').compareDocumentPosition(n.querySelector('[data-a0-preview="author"]'))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
  const progress=page.locator('.a0-progress');assert.equal(await progress.isVisible(),true);
  assert.equal(await progress.locator('span').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(199, 155, 66)');
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForFunction(()=>Number(document.querySelector('.a0-progress').getAttribute('aria-valuenow'))>95);
  await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>Number(document.querySelector('.a0-progress').getAttribute('aria-valuenow'))<1);
  assert.equal(await page.locator('.terminal-block').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(250, 247, 237)');
  await page.screenshot({path:'atlas0-desktop-entry.png'});
  // Global menu is the same existing drawer, not an Atlas 0 Explorer mode.
  await page.locator('[data-a0-menu]').click();assert.ok(await page.locator('#drawerWrap').evaluate(n=>n.classList.contains('open')));
  await page.evaluate(()=>closeDrawer());
  const before=await page.evaluate(()=>location.hash);
  await panel.locator('[data-a0-preview="map"]').click();
  assert.equal(await page.evaluate(()=>location.hash),before);
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier.*Le Bergsonisme/);
  await page.locator('[data-a0-confirm-route]').click();
  const map=page.locator('#a0-map-shell');assert.equal(await map.evaluate(n=>n.open),true);
  assert.equal(await map.locator('h3 [data-a0-details]').count(),1);
  await page.screenshot({path:'atlas0-desktop-map.png'});
  const j=map.locator('.a0-map-title').first();const target=JSON.parse(await j.getAttribute('data-a0-map-targets'))[0];
  await j.click();
  await page.waitForFunction(id=>{const el=document.getElementById(id);return el&&el.getBoundingClientRect().top<innerHeight},target);
  await page.locator('[data-a0-return]').click();
  const mobileMap=map.locator('table').first();
  for(const [width,height,expected] of [[320,844,'block'],[390,844,'block'],[844,390,'table'],[667,375,'table'],[1280,900,'table']]){
    await page.setViewportSize({width,height});await map.scrollIntoViewIfNeeded();
    assert.equal(await mobileMap.evaluate(n=>getComputedStyle(n).display),expected);
    if(height<650){assert.equal(await page.locator('.a0-sidebar').evaluate(n=>getComputedStyle(n).display),'none')}
    if(expected==='block'){assert.equal(await mobileMap.locator('tbody td').first().evaluate(n=>getComputedStyle(n).display),'block');assert.ok(await mobileMap.locator('tbody td').first().getAttribute('data-a0-label'))}
    else{assert.equal(await mobileMap.locator('tbody td').first().evaluate(n=>getComputedStyle(n).display),'table-cell')}
    const dim=await page.evaluate(()=>({w:innerWidth,outer:document.documentElement.scrollWidth}));
    assert.ok(dim.outer<=dim.w+2,'Débordement de page '+JSON.stringify(dim));
    if(width===390)await page.screenshot({path:'atlas0-mobile-map.png'});
    if(width===844)await page.screenshot({path:'atlas0-landscape-map.png'});
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Sommaire',exact:true}).click();
  assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),true);
  assert.ok(await page.locator('#a0-dialog-body .a0-toc-item').count()>5);
  assert.doesNotMatch(await page.locator('#a0-dialog-body').innerText(),/Confrontation|Lire avec Foucault/);
  await page.locator('[data-a0-close-dialog]').click();
  const detail=map.locator('details.a1kant-extra').first();await detail.locator(':scope > summary').click();assert.equal(await detail.evaluate(n=>n.open),true);
  await detail.locator(':scope > .a0-local-close').click();assert.equal(await detail.evaluate(n=>n.open),false);
  await map.locator(':scope > .a0-local-close').click();assert.equal(await map.evaluate(n=>n.open),false);
  // Chapter preview does not move until explicit action.
  await panel.locator('[data-a0-reader-preview="chapter"]').first().click();
  assert.match(await page.locator('#a0-dialog-title').innerText(),/Intuition/);
  assert.match(await page.locator('.a0-preview-summary').innerText(),/méthode/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>!document.querySelector('#a0-dialog').open);
  assert.match(await page.locator('.a0-active-title').innerText(),/Le Bergsonisme/);
  const one=page.locator('[data-a1-bergson-deleuze-one]');
  assert.equal(await one.locator('.a0-inline-chapter').evaluate(n=>n.open),true);
  assert.equal(await one.locator('.a0-reading-argument').first().isVisible(),true);
  assert.equal(await one.locator('.a0-reading-argument').last().isVisible(),true);
  assert.equal(await one.locator('.a0-chapter-support[open]').count(),0);
  await one.locator('.a0-inline-chapter > summary').click();assert.equal(await one.locator('.a0-inline-chapter').evaluate(n=>n.open),false);
  await one.locator('.a0-inline-chapter > summary').click();assert.equal(await one.locator('.a0-inline-chapter').evaluate(n=>n.open),true);
  assert.equal(await page.locator('#a0-dialog').evaluate(n=>n.open),false);
  await one.locator('.a0-reading-argument').first().scrollIntoViewIfNeeded();
  await page.screenshot({path:'atlas0-chapter-reading.png'});
  await page.waitForFunction(()=>{const b=document.querySelector('[data-a0-close-current]');return !b.closest('.a0-bottom-tools').hidden&&b.textContent==='Fermer le chapitre'});
  await page.locator('[data-a0-close-current]').click();assert.equal(await one.locator('.a0-inline-chapter').evaluate(n=>n.open),false);
  await one.locator('.a0-inline-chapter > summary').click();
  const four=page.locator('[data-a1-bergson-deleuze-four]');
  await panel.locator('[data-a0-reader-preview="chapter"]').nth(3).click();
  assert.match(await page.locator('.a0-preview-summary').innerText(),/12 repères argumentatifs et 5 ateliers.*§6/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.matches('[data-a1-bergson-deleuze-four]'));
  assert.equal(await four.evaluate(n=>getComputedStyle(n).outlineStyle),'none');
  assert.equal(await four.locator('.a0-inline-chapter').evaluate(n=>n.open),true);
  assert.equal(await four.locator('.a0-reading-argument').last().isVisible(),true);
  assert.equal(await four.locator('.a0-chapter-support[open]').count(),0);
  const support=four.locator('.a0-chapter-support').first();await support.locator(':scope > summary').click();assert.equal(await support.evaluate(n=>n.open),true);
  assert.equal(await support.locator('table').count(),4);await support.locator(':scope > .a0-local-close').click();assert.equal(await support.evaluate(n=>n.open),false);
  const practice=four.locator('.a0-chapter-practice');await practice.locator(':scope > summary').click();
  const lab=practice.locator('[data-a1-bergson-deleuze-four-lab]').first();await lab.locator(':scope > summary').click();
  const answer=lab.locator('details').first();assert.equal(await answer.evaluate(n=>n.open),false);await answer.locator(':scope > summary').click();assert.equal(await answer.evaluate(n=>n.open),true);
  await practice.locator(':scope > .a0-local-close').click();
  await four.locator('.a0-inline-chapter > summary').scrollIntoViewIfNeeded();
  await page.screenshot({path:'atlas0-chapter-four.png'});
  await four.locator('.a0-chapter-ref').click();
  await page.waitForFunction(()=>document.activeElement?.querySelector('h3')?.textContent.startsWith('6. Mémoire et Temps'));
  await page.locator('[data-a0-return]').click();
  await page.evaluate(()=>openTerm('Durée'));assert.match(await page.locator('#a0-dialog-body .a0-context-label').innerText(),/Le Bergsonisme/i);
  await page.locator('[data-a0-close-dialog]').click();
  await panel.locator('[data-a0-preview="author"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier.*Henri Bergson/);
  assert.equal(await page.evaluate(()=>location.hash),before);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForSelector('.a0-book-list');
  await page.waitForFunction(()=>location.hash.includes('atlas0/author-bergson'));
  assert.match(await page.locator('.a0-active-title').innerText(),/Henri Bergson/);
  assert.equal(await page.locator('.a0-book-list [data-a0-reader-preview="book"]').count(),8);
  await page.screenshot({path:'atlas0-author-books.png'});
  await page.locator('.a0-book-list [data-a0-reader-preview="book"]').nth(1).click();
  assert.match(await page.locator('#a0-dialog-title').innerText(),/Matière et mémoire/);
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier.*Henri Bergson/);
  await page.locator('[data-a0-confirm-route]').click();
  assert.equal(await page.locator('[data-a1-bergson-original="1"]').evaluate(n=>n.open),true);
  await page.locator('[data-a0-return]').click(); // local return from book
  await page.locator('[data-a0-return]').click(); // exact prior dossier
  await page.waitForFunction(()=>location.hash.includes('atlas0/work-bergson')&&!!document.querySelector('#a0-map-shell'));
  await page.evaluate(()=>go('glossary'));
  await page.waitForSelector('#a0-gloss-results');
  await page.locator('#a0-search').fill('Durée');await page.locator('[data-a0-gloss-open="Durée"]').click();
  assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),true);await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-search').fill('');await page.locator('[data-a0-letter="A"]').click();
  assert.ok(await page.locator('#a0-gloss-results .a0-gloss-entry').count()>0);
  for(const r of ['authors','works','concepts','routes','interludes']){
    await page.evaluate(x=>go(x),r);await page.waitForFunction(x=>location.hash==='#/atlas0/'+x&&!!document.querySelector('.a0-catalog'),r);
    assert.ok(await page.locator('.a0-list-card').count()>0);
  }
  await page.evaluate(()=>{location.hash='#/work-bergson'});
  await page.waitForFunction(()=>!!document.querySelector('#a1-lock-work-bergson')&&!document.querySelector('.a0-app'));
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  await page.goto(BASE+'#/atlas0/work-bergson');await page.waitForSelector('.a0-app');
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  assert.deepEqual(errors,[]);
  console.log('Atlas 0 0.5: préservation, annexes, parcours avec aperçu, orientation, menu unique, index et retour OK',preservation.checked);
 } finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
