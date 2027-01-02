const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
const keys=['one','two','three','four','five'],unitCounts=[16,14,20,12,16],labCounts=[6,6,7,5,6],themeCounts=[4,3,4,3,3];
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{if(!sessionStorage.getItem('a0-test-old-store')){sessionStorage.setItem('a0-test-old-store','1');localStorage.setItem('atlas0-v11-reading-v2',JSON.stringify({'work-bergson':{y:99999,open:['d0'],old:true},'author-bergson':{marker:'keep'},trail:[{route:'work-bergson',from:99999}],bergsonLayout:7}))}});
  await page.goto(BASE);
  await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66',null,{timeout:30000});
  const migrated=await page.evaluate(()=>JSON.parse(localStorage.getItem('atlas1-v11-reading')));
  assert.equal(migrated.bergsonLayout,8);assert.equal(migrated['work-bergson'],undefined);assert.equal(migrated['author-bergson'].marker,'keep');assert.deepEqual(migrated.trail,[]);
  assert.equal(await page.locator('.atlas-hub-lab').count(),0);
  assert.equal(await page.locator('.atlas-hub-grid .atlas-hub-card').count(),3);
  assert.doesNotMatch(await page.locator('#drawerNav').innerText(),/Atlas 0|Laboratoire V11/i);
  await page.locator('.atlas-hub-card[onclick="go(\'atlas1\')"]').click();await page.waitForSelector('.a0-lab');
  assert.equal(await page.locator('.a0-lab-grid .a0-entry-link').count(),6);
  assert.doesNotMatch(await page.locator('.a0-lab').innerText(),/Explorer|Le Bergsonisme/);
  assert.equal(await page.locator('.a0-lab-feature').count(),0);
  await page.locator('.a0-lab-grid .a0-entry-link').filter({hasText:'Œuvres'}).click();
  await page.waitForSelector('.a0-catalog');
  await page.locator('#a0-search').fill('Le Bergsonisme');
  await page.locator('.a0-catalog .a0-entry-link').filter({hasText:/^Le Bergsonisme$/}).click();
  await page.waitForSelector('#a0-depth-index',{state:'attached'});
  assert.match(await page.locator('.a0-active-title').innerText(),/Le Bergsonisme/);
  const c=page.locator('#a0-content'),panel=page.locator('#a1-bergson-reader'),toc=page.locator('#a0-toc'),map=page.locator('#a0-map-shell'),annex=page.locator('#a0-annexes');
  const hash=await page.evaluate(()=>location.hash);
  assert.equal(await page.locator('.a0-reader-tools,.a0-reading-legend,[data-a0-focus],[data-a0-dialog="explore"]').count(),0);
  assert.equal(await c.locator('#a0-course-archive').count(),0);
  assert.equal(await toc.locator('.a0-toc-item').count(),9);
  assert.doesNotMatch(await toc.innerText(),/Confrontation|Lire avec Foucault|Passages de Proust|Prolonger Bergson|De Bergson à|Guide analytique/);
  assert.deepEqual(await c.locator(':scope > [data-a0-course-section]').evaluateAll(ns=>ns.map(n=>n.dataset.a0CourseSection)),['intro',...keys,'end']);
  assert.ok(await c.locator('[data-a0-course-section] > .a0-course-body > p').count()>40);
  assert.match(await c.locator('#a0-course-intro .a0-course-body p').first().innerText(),/scène de film/);
  assert.ok(await panel.evaluate(n=>!!(n.compareDocumentPosition(document.getElementById('a0-course-intro'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  assert.equal(await panel.locator(':scope > details').count(),4);
  assert.equal(await panel.locator(':scope > details[open]').count(),0);
  assert.equal(await panel.locator('[data-a0-reader-preview="chapter"]').count(),5);
  assert.equal(await panel.locator('.a0-index-question').count(),17);
  assert.equal(await panel.locator('.a0-gloss-term').count(),48);
  assert.equal(await panel.locator('[data-a0-preview="author"]').count(),1);
  assert.equal(await panel.locator('[data-a1-bergson-reader-transformations],[data-a0-preview="map"]').count(),0);
  assert.equal(await panel.evaluate(n=>!!(n.querySelector('[data-a1-bergson-gloss-index]').compareDocumentPosition(n.querySelector('[data-a0-preview="author"]'))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
  assert.equal(await map.locator(':scope > summary').isVisible(),true);assert.equal(await map.evaluate(n=>n.open),false);
  assert.equal(await page.locator('#a1-lock-work-bergson table').count(),7);
  assert.equal(await page.locator('#a1-lock-work-bergson tbody th,#a1-lock-work-bergson tbody td').count(),159);
  assert.equal(await c.locator('[data-a0-chapter] .a0-reference-list li').count(),78);
  assert.equal(await c.locator('[data-a0-chapter] .a0-depth-theme').count(),17);
  // Retained original layer: all 78 source locators, 21 tables, 30 original
  // exercises/corrections and all 73 annex sections; the prose is intentionally revised.
  const preservation=await page.evaluate(()=>{
   const tpl=document.createElement('template');tpl.innerHTML=ATLAS1_V11.sourceMain('work-bergson');
   const norm=s=>s.replace(/\s+/g,' ').trim();
   const cells=n=>[...n.querySelectorAll('table th,table td')].map(x=>norm(x.textContent));
   const links=n=>[...n.querySelectorAll('a[href]')].filter(x=>!x.closest('[data-riemann-comparison]')).map(x=>x.getAttribute('href')+'|'+norm(x.textContent)).sort();
   const keys=['one','two','three','four','five'];
   const data=keys.map(k=>{
    const sel='[data-a1-bergson-deleuze-'+k+']',a=tpl.content.querySelector(sel),b=document.querySelector('#a0-content '+sel);
    const unit='[data-a1-bergson-deleuze-'+k+'-unit]',lab='[data-a1-bergson-deleuze-'+k+'-lab]';
    const orig=[...a.querySelectorAll(unit)],actual=[...b.querySelectorAll(unit)];
    const ref=s=>norm(s.textContent).replace(/^(Repères|Passages)\s*:\s*/,'');
    const originalNotes=orig.map(n=>norm(n.querySelector('.bodytext').textContent));
    return {k,units:orig.length===actual.length&&orig.every((n,i)=>norm(n.querySelector('summary').textContent)===norm(actual[i].querySelector('strong').textContent)&&ref(n.querySelector('.bodytext>p'))===ref(actual[i].querySelector('.a0-unit-source'))),
      revised:!b.querySelector('.a0-reading-argument')&&b.querySelectorAll('.a0-continuous-theme').length>0,
      labs:JSON.stringify([...a.querySelectorAll(lab)].map(n=>norm(n.textContent)))===JSON.stringify([...b.querySelectorAll(lab)].map(n=>norm(n.textContent).replace(/Fermer ce volet/g,'').trim())),
      links:JSON.stringify(links(a))===JSON.stringify(links(b)),cells:JSON.stringify(cells(a))===JSON.stringify(cells(b)),tables:b.querySelectorAll('table').length}
   });
   const annex=[...document.querySelectorAll('#a0-annexes .a0-annex-section')];
   const checked=annex.filter(n=>tpl.content.querySelector('#'+CSS.escape(n.id)));
   const missing=checked.flatMap(n=>{const original=tpl.content.querySelector('#'+CSS.escape(n.id));const actual=[...n.querySelectorAll('td,th,a[href]')].map(x=>x.matches('a')?x.getAttribute('href'):norm(x.textContent));return [...original.querySelectorAll('td,th,a[href]')].map(x=>x.matches('a')?x.getAttribute('href'):norm(x.textContent)).filter(x=>!actual.includes(x)).map(x=>[n.id,x.slice(0,100)])});
   const ids=[...document.querySelectorAll('#a0-content [id]')].map(n=>n.id),dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
   const broken=[...document.querySelectorAll('#a0-content [data-a0-jump],#a0-content [data-a1-anchor]')].map(n=>n.dataset.a0Jump||n.dataset.a1Anchor).filter(id=>!document.getElementById(id));
   return {data,annexCount:annex.length,checked:checked.length,missing,dup,broken,map:JSON.stringify(cells(tpl.content.querySelector('#a1-lock-work-bergson')))===JSON.stringify(cells(document.querySelector('#a1-lock-work-bergson')))};
  });
  assert.ok(preservation.data.every(x=>x.units&&x.revised&&x.links&&x.cells),JSON.stringify(preservation));
  // Exercises include new UI close labels; compare only original question / answer bodies below as well.
  for(const k of keys){
   const compare=await page.evaluate(k=>{const tpl=document.createElement('template');tpl.innerHTML=ATLAS1_V11.sourceMain('work-bergson');const sel='[data-a1-bergson-deleuze-'+k+'-lab]';const read=root=>[...root.querySelectorAll(sel)];const a=read(tpl.content),b=read(document.getElementById('a0-content'));return a.length===b.length&&a.every((d,i)=>b[i].hasAttribute('data-a0-lab-revised')||JSON.stringify([...d.querySelectorAll('p,summary')].map(n=>n.textContent.replace(/\s+/g,' ').trim()))===JSON.stringify([...b[i].querySelectorAll('p,summary')].map(n=>n.textContent.replace(/\s+/g,' ').trim())))},k);
   assert.equal(compare,true,k+' ateliers');
  }
  assert.equal(await c.locator('[data-a0-lab-revised]').count(),5);
  assert.equal(await annex.locator('.a0-reference-list li').count(),75);
  assert.equal(await annex.locator('table').count(),19);
  assert.equal(preservation.data.reduce((n,x)=>n+x.tables,0),21);assert.equal(preservation.annexCount,73);
  assert.ok(preservation.checked>40);assert.deepEqual(preservation.missing,[]);assert.deepEqual(preservation.dup,[]);assert.deepEqual(preservation.broken,[]);assert.ok(preservation.map);
  for(let i=0;i<keys.length;i++){
   const k=keys[i],chapter=c.locator('[data-a1-bergson-deleuze-'+k+']'),fold=chapter.locator('.a0-inline-chapter');
   assert.equal(await chapter.locator('[data-a1-bergson-deleuze-'+k+'-unit]').count(),unitCounts[i]);
   assert.equal(await chapter.locator('[data-a1-bergson-deleuze-'+k+'-lab]').count(),labCounts[i]);
   assert.equal(await chapter.locator('.a0-depth-theme').count(),themeCounts[i]);
   assert.equal(await chapter.locator('.a0-chapter-support').count(),3);
   assert.equal(await fold.evaluate(n=>n.open),false);assert.equal(await chapter.locator('details[open]').count(),0);
   assert.equal(await chapter.evaluate(n=>n.parentElement.dataset.a0CourseSection),k);
   assert.doesNotMatch(await chapter.textContent(),/Découvrir :|Assimiler :|Synthèse : §/);
  }
  assert.equal(await annex.evaluate(n=>n.open),false);
  assert.equal(await annex.locator('.a0-annex-item').count(),73);
  for(const id of ['a1-fh-local-work-bergson','a1-qlp-harm-back-work-bergson'])assert.ok(await page.locator('#'+id).evaluate(n=>!!n.closest('#a0-annexes .a0-annex-item')));
  assert.equal(await annex.locator('[data-a1-bergson-reader-transformations]').count(),1);
  const progress=page.locator('.a0-progress');assert.ok(await progress.isVisible());assert.equal(await progress.locator('span').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(199, 155, 66)');
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForFunction(()=>Number(document.querySelector('.a0-progress').getAttribute('aria-valuenow'))>95);
  await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>Number(document.querySelector('.a0-progress').getAttribute('aria-valuenow'))<1);
  await page.screenshot({path:'atlas0-desktop-entry.png'});
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'atlas0-course-intro.png'});
  await page.locator('[data-a0-menu]').click();assert.ok(await page.locator('#drawerWrap').evaluate(n=>n.classList.contains('open')));await page.evaluate(()=>closeDrawer());
  // One map opener, all six local tables, actual chapter/repère destinations.
  await map.locator(':scope > summary').click();assert.equal(await map.evaluate(n=>n.open),true);
  const mapMain=map.locator('table').first(),mainLinks=mapMain.locator('.a0-map-title');
  assert.deepEqual(await mainLinks.evaluateAll(ns=>ns.map(n=>JSON.parse(n.dataset.a0MapTargets))),keys.map(k=>['a0-course-'+k]));
  await mainLinks.nth(3).click();await page.waitForFunction(()=>document.activeElement?.id==='a0-course-four');
  assert.equal(await c.locator('#a0-chapter-fold-four').evaluate(n=>n.open),false);
  await page.locator('[data-a0-return]').click();assert.equal(await map.evaluate(n=>n.open),true);
  await map.locator('[data-a0-map-all]').click();assert.equal(await map.locator('details.a1kant-extra[open]').count(),6);
  const target=map.locator('table').nth(1).locator('.a0-map-title').first();
  const id=JSON.parse(await target.getAttribute('data-a0-map-targets'))[0];assert.match(id,/^a0-unit-one-/);
  await target.click();await page.waitForFunction(id=>document.activeElement?.id===document.getElementById(id)?.dataset.a0Alias,id);
  assert.equal(await c.locator('#a0-chapter-fold-one').evaluate(n=>n.open),true);
  assert.ok(await c.locator('#'+await c.locator('#'+id).getAttribute('data-a0-alias')).isVisible());await page.locator('[data-a0-return]').click();
  assert.equal(await c.locator('#a0-chapter-fold-one').evaluate(n=>n.open),false);
  await map.locator('[data-a0-map-all]').click();assert.equal(await map.locator('details.a1kant-extra[open]').count(),0);
  for(const [width,height,expected] of [[320,844,'block'],[390,844,'block'],[844,390,'table'],[667,375,'table'],[1280,900,'table']]){
   await page.setViewportSize({width,height});await map.scrollIntoViewIfNeeded();
   assert.equal(await mapMain.evaluate(n=>getComputedStyle(n).display),expected);
   if(height<650)assert.equal(await page.locator('.a0-sidebar').evaluate(n=>getComputedStyle(n).display),'none');
   if(expected==='block'){assert.equal(await mapMain.locator('tbody td').first().evaluate(n=>getComputedStyle(n).display),'block');assert.ok(await mapMain.locator('tbody td').first().getAttribute('data-a0-label'))}
   else assert.equal(await mapMain.locator('tbody td').first().evaluate(n=>getComputedStyle(n).display),'table-cell');
   const dim=await page.evaluate(()=>({w:innerWidth,outer:document.documentElement.scrollWidth}));assert.ok(dim.outer<=dim.w+2,JSON.stringify(dim));
   if(width===390)await page.screenshot({path:'atlas0-mobile-map.png'});if(width===844)await page.screenshot({path:'atlas0-landscape-map.png'});
  }
  await map.locator(':scope > .a0-local-close').click();assert.equal(await map.evaluate(n=>n.open),false);
  // Reading preview and separate topic index. Return restores opened volets.
  await page.setViewportSize({width:390,height:844});
  await panel.locator('.a0-chapters-panel>summary').click();await panel.locator('[data-a0-reader-preview="chapter"]').first().click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier.*Le Bergsonisme/);assert.match(await page.locator('.a0-preview-summary').innerText(),/question est mal posée/);
  assert.equal(await page.evaluate(()=>location.hash),hash);
  await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-course-one');
  assert.equal(await c.locator('#a0-chapter-fold-one').evaluate(n=>n.open),false);await page.screenshot({path:'atlas0-course-chapter-one.png'});
  await page.locator('[data-a0-return]').click();await panel.locator('.a0-chapters-panel>summary').click();
  const idx=panel.locator('#a0-depth-index');await idx.locator(':scope > summary').click();await idx.locator('[data-a0-jump="a0-deep-two-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-deep-two-1');
  const two=c.locator('#a0-chapter-fold-two');assert.ok(await two.evaluate(n=>n.open));assert.ok(await c.locator('#a0-deep-two-1').isVisible());
  assert.match(await two.locator('.a0-continuous-commentary').innerText(),/Riemann/);
  await page.screenshot({path:'atlas0-chapter-reading.png'});
  assert.equal(await two.locator('.a0-continuous-theme:visible').count(),3);assert.equal(await two.locator('.a0-chapter-support[open]').count(),0);
  await page.locator('[data-a0-return]').click();assert.equal(await two.evaluate(n=>n.open),false);
  await idx.locator(':scope > summary').click();
  // Detailed sources / workshop remain separately reachable, no all-open wall.
  const four=c.locator('#a0-chapter-fold-four');await page.getByRole('button',{name:'Sommaire',exact:true}).click();await page.locator('#a0-dialog-body [data-a0-jump="a0-course-four"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-course-four');
  await four.locator(':scope > summary').click();const support=four.locator('#a0-tables-four');await support.locator(':scope > summary').click();assert.equal(await support.locator('table').count(),4);await support.locator(':scope > .a0-local-close').click();
  const practice=four.locator('#a0-ateliers-four');await practice.locator(':scope > summary').click();const lab=practice.locator('[data-a1-bergson-deleuze-four-lab]').first();await lab.locator(':scope > summary').click();const answer=lab.locator('details').first();assert.equal(await answer.evaluate(n=>n.open),false);await answer.locator(':scope > summary').click();assert.ok(await answer.evaluate(n=>n.open));
  await practice.locator(':scope > .a0-local-close').click();await four.locator(':scope > .a0-local-close').click();
  await page.locator('[data-a0-return]').click();
  // Glossaire contextualisé, aucun départ du dossier sans action explicite.
  const gloss=panel.locator('#a0-bergson-glossary');await gloss.locator(':scope > summary').click();await gloss.locator('[data-a0-local-term="Liberté"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-context-label').innerText(),/Le Bergsonisme/i);assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/durée entière/);
  assert.equal(await page.evaluate(()=>location.hash),hash);await page.locator('[data-a0-close-dialog]').click();await gloss.locator(':scope > summary').click();
  // Annexes: family and title stay folded. Each opens without sending reader to another dossier.
  await annex.locator(':scope > summary').click();const family=annex.locator('.a0-annex-family').first();await family.locator('xpath=..').locator(':scope > summary').click();await family.locator(':scope > summary').click();
  assert.equal(await family.locator('.a0-annex-item[open]').count(),0);
  const item=family.locator('.a0-annex-item').first();await item.locator(':scope > summary').click();assert.ok(await item.evaluate(n=>n.open));assert.ok(await item.locator('.a0-annex-section').isVisible());await item.locator(':scope > .a0-local-close').click();
  await annex.locator(':scope > .a0-local-close').click();
  // Author link explicitly distinguishes the external dossier.
  await panel.locator('[data-a0-preview="author"]').click();assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier.*Henri Bergson/);
  assert.equal(await page.evaluate(()=>location.hash),hash);await page.locator('[data-a0-confirm-route]').click();await page.waitForSelector('.a0-book-list');
  await page.waitForFunction(()=>location.hash==='#/author-bergson');assert.equal(await page.locator('.a0-book-list [data-a0-reader-preview="book"]').count(),8);
  await page.locator('.a0-book-list [data-a0-reader-preview="book"]').nth(1).click();assert.match(await page.locator('#a0-dialog-title').innerText(),/Matière et mémoire/);
  await page.locator('[data-a0-confirm-route]').click();assert.ok(await page.locator('[data-a1-bergson-original="1"]').evaluate(n=>n.open));
  await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>location.hash==='#/work-bergson'&&!!document.querySelector('#a0-depth-index'));
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-gloss-results');
  await page.locator('#a0-search').fill('Durée');await page.locator('[data-a0-gloss-open="Durée"]').click();assert.ok(await page.locator('#a0-dialog').evaluate(d=>d.open));await page.locator('[data-a0-close-dialog]').click();
  for(const r of ['authors','works','concepts','routes','interludes']){await page.evaluate(x=>go(x),r);await page.waitForFunction(x=>location.hash==='#/'+x&&!!document.querySelector('.a0-catalog'),r);assert.ok(await page.locator('.a0-list-card').count()>0)}
  // Supplementary works remain discoverable without duplicating cards.
  await page.evaluate(()=>go('authors'));await page.locator('#a0-search').waitFor();
  for(const q of ['Aurore','Dithyrambes de Dionysos','Nietzsche contre Wagner']){
   await page.locator('#a0-search').fill(q);
   assert.equal(await page.locator('.a0-list-card:visible [data-a0-nav="author-nietzsche"]').count(),1);
   assert.equal(await page.locator('.a0-list-card:visible [data-a0-nav^="work-nietzsche-"]').count(),0);
  }
  await page.locator('#a0-search').fill('');await page.evaluate(()=>go('works'));await page.locator('#a0-search').waitFor();
  for(const q of ["Spinoza et le problème de l'expression","Spinoza philosophie pratique","Philosophie pratique"]){
   await page.locator('#a0-search').fill(q);
   assert.equal(await page.locator('.a0-list-card:visible').count(),1);
   assert.equal(await page.locator('.a0-list-card:visible [data-a0-nav="work-spinoza-synthesis"]').count(),1);
  }
  await page.locator('#a0-search').fill('');
  await page.evaluate(()=>go('work-spinoza-pratique'));await page.locator('#a0-sp-pr-reading').waitFor();
  await page.locator('.a0-breadcrumb [data-a0-nav="work-spinoza-synthesis"]').click();await page.locator('#a0-sp-unified-reading').waitFor();
  const unifiedMap=page.locator('#a0-sp-unified-map');if(!await unifiedMap.evaluate(d=>d.open))await unifiedMap.locator(':scope > summary').click();
  assert.equal(await unifiedMap.locator('tbody tr').count(),7);
  await page.evaluate(()=>go('work-spinoza-expression'));await page.locator('#a0-sp-ex-reading').waitFor();
  await page.locator('.a0-breadcrumb [data-a0-nav="work-spinoza-synthesis"]').click();await page.locator('#a0-sp-unified-reading').waitFor();
  // Legacy public links redirect to the one canonical dossier, never a separate Atlas.
  await page.goto(BASE+'#/atlas0/work-bergson');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&location.hash==='#/work-bergson');
  assert.equal(await page.locator('[data-a0-chapter] .a0-reference-list li').count(),78);
  await page.goto(BASE+'#/atlas0/lab');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&location.hash==='#/atlas1');
  assert.equal(await page.locator('.a0-lab-grid .a0-entry-link').count(),6);
  // Simondon work, completed before the migration, must render in the V11 reader.
  await page.evaluate(()=>go('author-simondon'));await page.waitForSelector('.a0-app[data-a0-route="author-simondon"]');
  assert.equal(await page.locator('[data-a1-sim-depth]').count(),12);
  assert.equal(await page.locator('[data-a1-sim-depth] [data-a1-lds-depth-table]').count(),60);
  await page.locator('#a1-sim-agenda').scrollIntoViewIfNeeded();
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.screenshot({path:'atlas1-simondon-v11.png'});
  // Whitehead: true public dossier, coherent main reading, local commentaries, and retained reciprocal anchors.
  await page.evaluate(()=>go('author-whitehead'));await page.waitForSelector('#a0-whitehead-parcours');
  assert.equal(await page.locator('[id^="a0-wh-"][data-a0-course-section]').count(),7);
  assert.equal(await page.locator('#a0-whitehead-glossary [data-a0-local-term]').count(),57);
  const wm=page.locator('#a0-whitehead-map');await wm.locator(':scope > summary').click();
  assert.equal(await wm.locator('tbody tr').count(),6);
  for(const [w,h,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width:w,height:h});assert.equal(await wm.locator('table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await wm.locator('[data-a0-jump="a0-wh-subject"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-subject');assert.equal(await page.locator('#a0-wh-deep-subject').evaluate(n=>n.open),false);
  await page.locator('[data-a0-return]').click();
  const wg=page.locator('#a0-whitehead-glossary');await wg.locator(':scope > summary').click();await wg.locator('[data-a0-local-term="Concrescence"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-context-label').innerText(),/Whitehead/i);assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/Procès interne/);
  await page.locator('[data-a0-close-dialog]').click();await page.locator('#a0-whitehead-commentaries>summary').click();
  await page.locator('#a0-whitehead-commentaries [data-a0-jump="a0-wh-deep-subject"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-deep-subject');
  assert.equal(await page.locator('#a0-wh-deep-subject').evaluate(n=>n.open),true);
  assert.equal(await page.locator('#a0-wh-deep-subject table tbody tr').count(),5);
  assert.ok(await page.locator('#a1-pli-back-2-author-whitehead').evaluate(n=>!!n.closest('#a0-whitehead-annexes')));
  await page.locator('[data-a0-return]').click();assert.equal(await page.locator('#a0-wh-deep-subject').evaluate(n=>n.open),false);
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'atlas1-whitehead-v11.png'});
  // Source reading: separate textual architecture and exact local targets.
  await page.locator('#a0-whitehead-parcours [data-a0-course-target="a0-wh-pr"]').click();
  assert.match(await page.locator('.a0-preview-summary').innerText(),/cinquième partie/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-pr');
  const prm=page.locator('#a0-wh-pr-map');await prm.locator(':scope > summary').click();
  assert.equal(await prm.locator('tbody tr').count(),5);
  assert.equal(await page.locator('#a0-wh-pr [data-wh-text-unit]').count(),29);
  assert.equal(await page.locator('#a0-wh-pr .a0-wh-chapter-index [data-a0-jump]').count(),25);
  for(const [w,h,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width:w,height:h});assert.equal(await prm.locator('table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await prm.locator('[data-a0-jump="a0-wh-pr-five"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-pr-five');
  assert.equal(await page.locator('#a0-wh-pr-five').evaluate(n=>n.open),true);
  assert.equal(await page.locator('#a0-wh-pr-four-phases tbody tr').count(),4);
  assert.match(await page.locator('#a0-wh-pr-five').innerText(),/Lecture continue de la partie entière/);
  await page.locator('[data-a0-return]').click();
  if(!await prm.evaluate(n=>n.open))await prm.locator(':scope > summary').click();
  await prm.locator('[data-a0-jump="a0-wh-pr-three"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-pr-three');
  assert.match(await page.locator('#a0-wh-pr-reversion').innerText(),/p. 250/);
  assert.match(await page.locator('#a0-wh-pr-reversion').innerText(),/retire à la réversion le statut de catégorie indépendante/);
  await page.locator('[data-a0-return]').click();
  await page.setViewportSize({width:390,height:844});
  if(!await prm.evaluate(n=>n.open))await prm.locator(':scope > summary').click();
  await prm.locator('[data-a0-jump="a0-wh-pr-two"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-pr-two');
  await page.locator('#a0-wh-pr-index-two>summary').click();
  await page.locator('#a0-wh-pr-index-two [data-a0-jump="a0-wh-pr-process"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-wh-pr-process');
  assert.match(await page.locator('#a0-wh-pr-process').innerText(),/Transition macroscopique/);
  assert.equal(await page.locator('#a0-wh-pr-process tbody tr').count(),2);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('[data-a0-return]').click();
  await page.locator('[data-a0-return]').click();
  // The new network opens a preview and lands on the exact passage, not a generic dossier.
  await page.locator('#a0-wh-deep-prehension>summary').click();
  await page.locator('#a0-wh-deep-prehension [data-a0-wh-dest="route-sense-event"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  assert.match(await page.locator('.a0-preview-summary').innerText(),/incorporel/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-sense-event'&&document.activeElement?.id==='a0-whx-route-event');
  assert.equal(await page.locator('#a0-whx-route-event').evaluate(n=>n.open),true);
  assert.match(await page.locator('.route-stage').filter({has:page.locator('h3',{hasText:'Whitehead'})}).innerText(),/actualité accomplie/);
  assert.doesNotMatch(await page.locator('#a0-content').innerText(),/toute préhension devient à son tour donnée/i);
  await page.locator('#a0-whx-route-event [data-a0-wh-dest="work-pli"]').click();await page.locator('[data-a0-confirm-target="a0-whx-pli"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-pli'&&document.activeElement?.id==='a0-whx-pli');
  assert.ok(await page.locator('#a0-whx-pli').evaluate(n=>n.open));
  assert.doesNotMatch(await page.locator('#a0-content').innerText(),/toute préhension devient donnée/i);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>location.hash==='#/route-sense-event');
  await page.evaluate(()=>go('glossary/'+encodeURIComponent('Préhension')));
  await page.waitForFunction(()=>document.querySelector('#a0-dialog')?.open);
  assert.match(await page.locator('.a0-definition').innerText(),/actualité achevée/);
  assert.doesNotMatch(await page.locator('#a0-dialog-body').innerText(),/toute préhension devient à son tour donnée/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.evaluate(()=>go('author-simondon'));await page.waitForSelector('#a0-whx-simondon',{state:'attached'});
  assert.equal(await page.locator('[data-a1-sim-depth]').count(),12);
  await page.locator('#a0-whx-simondon>summary').click();
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.screenshot({path:'atlas1-simondon-whitehead-v11.png'});
  // The new comparative appendix is reached through two reciprocal, precise links.
  await page.evaluate(()=>go('author-whitehead'));
  await page.waitForSelector('#a0-whx-contemplation',{state:'attached'});
  assert.equal(await page.locator('#a0-toc [data-a0-jump="a0-whx-contemplation"]').count(),0);
  await page.locator('#a0-wh-deep-deleuze>summary').click();
  await page.locator('#a0-wh-deep-deleuze [data-a0-wh-focus="a0-whx-contemplation"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-whx-contemplation');
  assert.match(await page.locator('#a0-whx-contemplation').innerText(),/p. 12/);
  await page.locator('#a0-whx-contemplation [data-a0-wh-dest="work-qlp"]').click();
  await page.locator('[data-a0-confirm-target="a0-whx-qlp"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-qlp'&&document.activeElement?.id==='a0-whx-qlp');
  assert.match(await page.locator('#a0-whx-qlp').innerText(),/pp. 198–201/);
  assert.match(await page.locator('#a0-whx-qlp').innerText(),/auto-jouissance/);
  await page.locator('#a0-whx-qlp [data-a0-wh-focus="a0-whx-autojouissance"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-whitehead'&&document.activeElement?.id==='a0-whx-autojouissance');
  assert.match(await page.locator('#a0-whx-autojouissance').innerText(),/p. 289/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // Peirce: his own system first, the Deleuze comparisons in the annex.
  await page.evaluate(()=>go('author-peirce'));await page.waitForSelector('#a0-peirce-map',{state:'attached'});
  assert.equal(await page.locator('#a0-peirce-glossary [data-a0-local-term]').count(),40);
  assert.equal(await page.locator('#a0-peirce-map tbody tr').count(),11);
  assert.equal(await page.locator('#a0-peirce-deep-classes tbody tr').count(),10);
  assert.equal(await page.locator('#a0-toc [data-a0-jump="a0-peirce-film-movement"]').count(),0);
  await page.locator('#a0-peirce-chapters>summary').click();
  await page.locator('#a0-peirce-chapters [data-a0-course-target="a0-peirce-classes"]').click();
  assert.match(await page.locator('.a0-preview-summary').innerText(),/27 combinaisons/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-peirce-classes');
  await page.locator('#a0-peirce-deep-classes>summary').click();
  for(const [w,h,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width:w,height:h});
   assert.equal(await page.locator('#a0-peirce-deep-classes table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-peirce-glossary>summary').click();
  await page.locator('#a0-peirce-glossary [data-a0-local-term="Dicisigne"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Peirce · sémiotique/i);
  assert.match(await page.locator('.a0-definition').innerText(),/existence effective/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-peirce-cinema-index>summary').click();
  await page.locator('#a0-peirce-cinema-index [data-a0-peirce-focus="a0-peirce-film-terms"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-peirce-film-terms');
  assert.match(await page.locator('#a0-peirce-film-terms').innerText(),/Le rhème de Peirce/);
  await page.locator('#a0-peirce-film-terms [data-a0-peirce-dest="work-cinema"]').click();
  assert.equal(await page.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-2-2"]').count(),1);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-peirce-x-cinema2"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-cinema'&&document.activeElement?.id==='a0-peirce-x-cinema2');
  await page.locator('#a0-peirce-x-cinema2 [data-a0-peirce-focus="a0-peirce-classes"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-peirce'&&document.activeElement?.id==='a0-peirce-classes');
  // The late classification is distinct from the intact 1903 classification.
  if(!await page.locator('#a0-peirce-chapters').evaluate(n=>n.open))await page.locator('#a0-peirce-chapters>summary').click();
  await page.locator('#a0-peirce-chapters [data-a0-course-target="a0-peirce-late-classes"]').click();
  assert.match(await page.locator('.a0-preview-summary').innerText(),/28 classes/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-peirce-late-classes');
  await page.locator('#a0-peirce-deep-late-classes>summary').click();
  assert.equal(await page.locator('#a0-peirce-deep-late-classes table').count(),2);
  assert.equal(await page.locator('#a0-peirce-deep-late-classes table').nth(1).locator('tbody tr').count(),28);
  assert.equal(await page.locator('#a0-peirce-deep-classes tbody tr').count(),10);
  for(const [w,h,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width:w,height:h});
   assert.equal(await page.locator('#a0-peirce-deep-late-classes table').nth(1).evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'atlas1-peirce-late-v11.png'});
  if(!await page.locator('#a0-peirce-glossary').evaluate(n=>n.open))await page.locator('#a0-peirce-glossary>summary').click();
  await page.locator('#a0-peirce-glossary [data-a0-local-term="Interprétant final"]').click();
  assert.match(await page.locator('.a0-definition').innerText(),/norme conditionnelle/i);
  await page.locator('[data-a0-close-dialog]').click();
  if(!await page.locator('#a0-peirce-cinema-index').evaluate(n=>n.open))await page.locator('#a0-peirce-cinema-index>summary').click();
  await page.locator('#a0-peirce-cinema-index [data-a0-peirce-focus="a0-peirce-late-film"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-peirce-late-film');
  assert.equal(await page.locator('#a0-toc [data-a0-jump="a0-peirce-late-film"]').count(),0);
  await page.locator('#a0-peirce-late-film [data-a0-peirce-dest="work-cinema"]').click();
  assert.equal(await page.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-2-2"]').count(),1);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-peirce-x-late"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-cinema'&&document.activeElement?.id==='a0-peirce-x-late');
  await page.locator('#a0-peirce-x-late [data-a0-peirce-focus="a0-peirce-late-classes"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-peirce'&&document.activeElement?.id==='a0-peirce-late-classes');
  // Riemann: historical lecture, mathematical reading, contextual definitions and reciprocal comparisons.
  await page.evaluate(()=>go('author-riemann'));await page.waitForSelector('#a0-riemann-map',{state:'attached'});
  assert.equal(await page.locator('#a0-riemann-map tbody tr').count(),7);
  assert.equal(await page.locator('#a0-riemann-glossary [data-a0-local-term]').count(),24);
  assert.equal(await page.locator('#a0-content [data-a0-course-section]').count(),7);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a0-riemann-compare"]').count(),0);
  await page.locator('#a0-riemann-chapters>summary').click();
  await page.locator('#a0-riemann-chapters [data-a0-course-target="a0-riemann-metric"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-riemann-metric');
  await page.locator('#a0-riemann-deep-metric>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-riemann-deep-metric table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'atlas1-riemann-v11.png'});
  await page.locator('#a0-riemann-glossary>summary').click();
  await page.locator('#a0-riemann-glossary [data-a0-local-term="Métrique"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Riemann · géométrie/i);
  await page.locator('[data-a0-close-dialog]').click();
  // Bring the comparison into view through its annex (not through the main TOC).
  await page.locator('#a0-riemann-annexes>summary').click();
  await page.locator('#a0-riemann-annexes .a0-annex-family>summary').first().click();
  await page.locator('#a0-riemann-compare-bergson>summary').click();
  await page.locator('#a0-riemann-compare-bergson [data-a0-riemann-dest="work-bergson"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-bergson'&&document.activeElement?.id==='a0-riemann-x-bergson');
  await page.locator('#a0-riemann-x-bergson [data-a0-riemann-focus="a0-riemann-compare-bergson"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-riemann'&&document.activeElement?.id==='a0-riemann-compare-bergson');
  // Lautman: the original arguments precede their philosophical transformations.
  await page.evaluate(()=>go('author-lautman'));await page.waitForSelector('#a0-lautman-map',{state:'attached'});
  assert.equal(await page.locator('#a0-lautman-map tbody tr').count(),9);
  assert.equal(await page.locator('#a0-lautman-glossary [data-a0-local-term]').count(),50);
  assert.equal(await page.locator('#a0-content [data-a0-course-section]').count(),9);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a0-lautman-compare"]').count(),0);
  await page.locator('#a0-lautman-chapters>summary').click();
  await page.locator('#a0-lautman-chapters [data-a0-course-target="a0-lautman-dialectic"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-lautman-dialectic');
  await page.locator('#a0-lautman-deep-dialectic>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-lautman-deep-dialectic table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'atlas1-lautman-v11.png'});
  await page.locator('#a0-lautman-glossary>summary').click();
  await page.locator('#a0-lautman-glossary [data-a0-local-term="Idée dialectique"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Lautman · structure/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/liaison entre notions/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-lautman-annexes>summary').click();
  await page.locator('#a0-lautman-annexes .a0-annex-family>summary').first().click();
  await page.locator('#a0-lautman-compare-lds>summary').click();
  await page.locator('#a0-lautman-compare-lds [data-a0-lautman-dest="work-lds"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-lds'&&document.activeElement?.id==='a0-lautman-x-lds');
  await page.locator('#a0-lautman-x-lds [data-a0-lautman-focus="a0-lautman-compare-lds"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-lautman'&&document.activeElement?.id==='a0-lautman-compare-lds');
  await page.locator('#a0-lautman-parcours [data-a0-course-target="a0-lautman-time"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-lautman-time');
  assert.equal(await page.locator('#a0-lautman-time-map tbody tr').count(),8);
  assert.equal(await page.locator('[data-a0-time-section]').count(),8);
  await page.locator('#a0-lautman-time-map>summary').click();
  await page.locator('#a0-lautman-time-map [data-a0-course-target="a0-lautman-time-field"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-lautman-time-field');
  if(!await page.locator('#a0-lautman-time-deep-field').evaluate(n=>n.open))await page.locator('#a0-lautman-time-deep-field>summary').click();
  assert.equal(await page.locator('#a0-lautman-phase-portraits canvas:visible').count(),4);
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-lautman-time-deep-field table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-lautman-phase-portraits').scrollIntoViewIfNeeded();
  await page.locator('#a0-lautman-phase-portraits').screenshot({path:'atlas1-lautman-time-v11.png'});
  await page.locator('#a0-lautman-annexes .a0-annex-family>summary').nth(1).click();
  await page.locator('#a0-lautman-time-compare-lds>summary').click();
  await page.locator('#a0-lautman-time-compare-lds [data-a0-lautman-focus="a0-lautman-time-x-lds15"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-lds'&&document.activeElement?.id==='a0-lautman-time-x-lds15');
  await page.locator('#a0-lautman-time-x-lds15 [data-a0-lautman-focus="a0-lautman-time-compare-lds"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-lautman'&&document.activeElement?.id==='a0-lautman-time-compare-lds');
  // Maïmon: ordered reading of the ten chapters, contextual glossary, and reciprocal notes.
  await page.evaluate(()=>go('author-maimon'));await page.waitForSelector('#a0-maimon-map',{state:'attached'});
  assert.equal(await page.locator('#a0-maimon-map tbody tr').count(),14);
  assert.equal(await page.locator('#a0-maimon-glossary [data-a0-local-term]').count(),27);
  assert.equal(await page.locator('#a0-content [data-a0-course-section]').count(),14);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a0-maimon-compare"]').count(),0);
  await page.locator('#a0-maimon-map>summary').click();
  await page.locator('#a0-maimon-map [data-a0-course-target="a0-maimon-differential"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-maimon-differential');
  if(!await page.locator('#a0-maimon-deep-differential').evaluate(n=>n.open))await page.locator('#a0-maimon-deep-differential>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-maimon-deep-differential table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-maimon-deep-differential table').scrollIntoViewIfNeeded();
  await page.screenshot({path:'atlas1-maimon-v11.png'});
  await page.locator('#a0-maimon-glossary>summary').click();
  await page.locator('#a0-maimon-glossary [data-a0-local-term="Principe de déterminabilité"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Maïmon · genèse/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/dépendance asymétrique/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-maimon-annexes>summary').click();
  await page.locator('#a0-maimon-annexes .a0-annex-family>summary').first().click();
  await page.locator('#a0-maimon-compare-dr4>summary').click();
  await page.locator('#a0-maimon-compare-dr4 [data-a0-maimon-focus="a0-maimon-x-dr4"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a0-maimon-x-dr4');
  await page.locator('#a0-maimon-x-dr4 [data-a0-maimon-focus="a0-maimon-compare-dr4"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-maimon'&&document.activeElement?.id==='a0-maimon-compare-dr4');
  // Transcendental route: original stage anchors, source annexes and contextual glossaries.
  await page.evaluate(()=>go('route-transc-genesis'));await page.waitForSelector('#a0-tg-map',{state:'attached'});
  assert.equal(await page.locator('[data-tg-stage]').count(),4);
  assert.equal(await page.locator('#a0-tg-map-fold tbody tr').count(),4);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a1-fh-local"]').count(),0);
  assert.equal(await page.locator('#a0-tg-annexes #a1-fh-local-route-transc-genesis').count(),1);
  assert.equal(await page.locator('#a0-tg-annexes #a1-proust-territory').count(),1);
  await page.locator('#a0-tg-map-fold>summary').click();
  await page.locator('#a0-tg-map-fold [data-a0-course-target="a0-section-3"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-section-3');
  await page.locator('#a0-section-3 [data-a0-local-term="Principe de déterminabilité"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Maïmon · genèse/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-2 [data-a0-local-term="Schématisme"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Kant · Critique de la raison pure/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/temps/i);
  await page.locator('[data-a0-close-dialog]').click();
  if(!await page.locator('#a0-tg-deep-1').evaluate(n=>n.open))await page.locator('#a0-tg-deep-1>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-tg-deep-1 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-tg-deep-1 table').scrollIntoViewIfNeeded();
  await page.screenshot({path:'atlas1-tg-v11.png'});
  await page.locator('#a0-tg-continuations [data-a0-tg-dest="route-subject"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-subject'&&document.activeElement?.id==='a0-tg-subject');
  await page.locator('#a0-tg-subject [data-a0-tg-dest="route-transc-genesis"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-transc-genesis'&&document.activeElement?.id==='a0-tg-map');
  // Selected glossary context must be observed in the opened definition, not just the list.
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-filter');
  await page.locator('#a0-filter').selectOption({label:'Kant · Critique de la raison pure'});
  await page.locator('#a0-search').fill('Quid facti');
  await page.locator('[data-a0-gloss-open="Quid facti"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Kant · Critique de la raison pure/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/question de fait/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-filter').selectOption({label:'Maïmon · genèse transcendantale'});
  await page.locator('[data-a0-gloss-open="Quid facti"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Maïmon · genèse/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/effectivement établie/i);
  await page.locator('[data-a0-close-dialog]').click();
  // Time and sense/event: contextual distinctions, map previews, annexes, exact destinations.
  await page.evaluate(()=>go('route-time'));await page.waitForSelector('#a0-te-time-map',{state:'attached'});
  assert.equal(await page.locator('[data-te-stage]').count(),8);
  assert.equal(await page.locator('#a0-te-time-map-fold tbody tr').count(),8);
  assert.equal(await page.locator('#a0-te-annexes #a1-fh-local-route-time').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a1-fh-local"]').count(),0);
  await page.locator('#a0-te-time-map-fold>summary').click();
  await page.locator('#a0-te-time-map-fold [data-a0-course-target="a0-section-6"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-section-6');
  await page.locator('#a0-section-6 [data-a0-local-term="Présent vivant"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Différence et répétition/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/contraction/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-te-time-deep-4>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-te-time-deep-4 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-te-time-deep-4 table').scrollIntoViewIfNeeded();
  await page.screenshot({path:'atlas1-te-time-v11.png'});
  await page.locator('#a0-te-time-continuations [data-a0-te-dest="route-sense-event"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-sense-event'&&document.activeElement?.id==='a0-te-sense-map');
  assert.equal(await page.locator('[data-te-stage]').count(),5);
  await page.locator('#a0-section-3 [data-a0-te-focus="a0-te-x-aion"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-lds'&&document.activeElement?.id==='a0-te-x-aion');
  await page.locator('#a0-te-x-aion [data-a0-te-dest="route-sense-event"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-sense-event'&&document.activeElement?.id==='a0-te-sense-map');
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-filter');
  await page.locator('#a0-filter').selectOption({label:'Différence et répétition'});
  await page.locator('#a0-search').fill('Temps');
  await page.locator('[data-a0-gloss-open="Temps"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Différence et répétition/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/synthèse du passé pur/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-filter').selectOption({label:'Logique du sens'});
  await page.locator('[data-a0-gloss-open="Temps"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Logique du sens/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/Aiôn/);
  await page.locator('[data-a0-close-dialog]').click();
  // Ontology: seven-stage route, Scot dossier, old source preservation and precise context switches.
  await page.evaluate(()=>go('route-being-immanence'));await page.waitForSelector('#a0-oi-map',{state:'attached'});
  assert.equal(await page.locator('[data-oi-stage="route"]').count(),7);
  assert.equal(await page.locator('#a0-oi-map-fold tbody tr').count(),7);
  assert.equal(await page.locator('#a0-oi-annexes #a1-fh-local-route-being-immanence').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a1-fh-local"]').count(),0);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7']);
  assert.equal(await page.locator('#a0-whx-route-immanence').count(),1);
  await page.locator('#a0-oi-map-fold>summary').click();
  await page.locator('#a0-oi-map-fold [data-a0-course-target="a0-oi-mp"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-oi-mp');
  await page.locator('#a0-oi-mp [data-a0-local-term="Heccéité"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Mille Plateaux/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/saison/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-2 [data-a0-oi-dest="author-scot"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-scot'&&document.activeElement?.id==='a0-oi-scot-map');
  assert.equal(await page.locator('[data-oi-stage="scot"]').count(),3);
  assert.equal(await page.locator('#a0-oi-scot-map-fold tbody tr').count(),3);
  assert.equal(await page.locator('#a0-oi-scot-annexes #a1-dr-back-one-author-scot').count(),1);
  await page.locator('#a0-section-2 [data-a0-local-term="Heccéité"][data-a0-context-regime="Duns Scot · Ordinatio"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Duns Scot · Ordinatio/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/individuation/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-oi-scot-deep-1>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-oi-scot-deep-1 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-oi-scot-deep-1 table').scrollIntoViewIfNeeded();
   await page.screenshot({path:width===390?'atlas1-oi-scot-v11.png':'atlas1-oi-scot-landscape-v11.png'});
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-section-3 [data-a0-oi-dest="route-being-immanence"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-being-immanence'&&document.activeElement?.id==='a0-oi-map');
  await page.locator('#a0-oi-qlp [data-a0-oi-dest="work-qlp"]').click();
  await page.locator('[data-a0-confirm-target="a0-oi-x-qlp"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-qlp'&&document.activeElement?.id==='a0-oi-x-qlp');
  await page.locator('#a0-oi-x-qlp [data-a0-oi-focus="a0-section-6"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-being-immanence'&&document.activeElement?.id==='a0-section-6');
  await page.locator('#a0-section-6 [data-a0-local-term="Une vie"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/L’Immanence : une vie/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/impersonnelle/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-filter');
  await page.locator('#a0-filter').selectOption({label:'Duns Scot · Ordinatio'});
  await page.locator('#a0-search').fill('Heccéité');
  await page.locator('[data-a0-gloss-open="Heccéité"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Duns Scot · Ordinatio/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/individu/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-filter').selectOption({label:'Mille Plateaux'});
  await page.locator('[data-a0-gloss-open="Heccéité"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Mille Plateaux/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/composition d’événements|ensemble de relations|agencement/i);
  await page.locator('[data-a0-close-dialog]').click();
  // V11.15: eight stages and the contextual differences between legal techniques.
  await page.evaluate(()=>go('route-law'));await page.waitForSelector('#a0-lo-map',{state:'attached'});
  assert.equal(await page.locator('[data-lo-stage="route"]').count(),8);
  assert.equal(await page.locator('#a0-lo-map-fold tbody tr').count(),8);
  assert.equal(await page.locator('#a0-lo-annexes #a1-fh-local-route-law').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a1-fh-local"]').count(),0);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8']);
  await page.locator('#a0-lo-map-fold>summary').click();
  await page.locator('#a0-lo-map-fold [data-a0-course-target="a0-lo-kant"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-lo-kant');
  await page.locator('#a0-lo-kant [data-a0-local-term="Loi"][data-a0-context-regime="Kant · philosophie pratique"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Kant · philosophie pratique/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/libertés extérieures|rationnelle/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-5 [data-a0-local-term="Normalisation"][data-a0-context-regime="Foucault · Surveiller et punir"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/correction|corrigibles/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-5 [data-a0-local-term="Normalisation"][data-a0-context-regime="Foucault · Sécurité, territoire, population"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/distributions/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-lo-deep-5>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-lo-deep-5 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-lo-deep-5 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-lo-dispositif [data-a0-lo-dest="author-foucault"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-foucault'&&document.activeElement?.id==='a0-lo-x-fouauthor');
  await page.locator('#a0-lo-x-fouauthor [data-a0-lo-focus="a0-lo-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-law'&&document.activeElement?.id==='a0-lo-map');
  await page.locator('#a0-section-6 [data-a0-local-term="Jurisprudence"][data-a0-context-regime="Deleuze · jurisprudence et droit"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/cas/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-filter');
  await page.locator('#a0-filter').selectOption({label:'Foucault · dispositif (1977)'});
  await page.locator('#a0-search').fill('Dispositif');
  await page.locator('[data-a0-gloss-open="Dispositif"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/stratégique/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-filter').selectOption({label:'Qu’est-ce qu’un dispositif ?'});
  await page.locator('[data-a0-gloss-open="Dispositif"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/visibilité/i);
  await page.locator('[data-a0-close-dialog]').click();
  // V11.16: capital, axioms, governmentality and control.
  await page.evaluate(()=>go('route-capital-control'));await page.waitForSelector('#a0-ca-map',{state:'attached'});
  assert.equal(await page.locator('[data-ca-stage="route"]').count(),9);
  assert.equal(await page.locator('#a0-ca-map-fold tbody tr').count(),9);
  assert.equal(await page.locator('#a0-ca-annexes #a1-fh-local-route-capital-control').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump^="a1-fh-local"]').count(),0);
  assert.equal(await page.locator('#a0-lo-side-capital').count(),1);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9']);
  await page.locator('#a0-ca-map-fold>summary').click();
  await page.locator('#a0-ca-map-fold [data-a0-course-target="a0-ca-axiomatique"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-ca-axiomatique');
  await page.locator('#a0-ca-axiomatique [data-a0-local-term="Adjonction d’axiomes"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Mille Plateaux/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/emploi|crédit|protection sociale/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-ca-gouvernement [data-a0-local-term="Capital humain"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Naissance de la biopolitique/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/capacités|investissements/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-ca-deep-5>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-ca-deep-5 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-ca-deep-5 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-section-2 [data-a0-ca-focus="a0-ca-x-marx"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-marx'&&document.activeElement?.id==='a0-ca-x-marx');
  assert.equal(await page.locator('[data-a1-marx-depth]').count(),12);
  await page.locator('#a0-ca-x-marx [data-a0-ca-focus="a0-ca-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-capital-control'&&document.activeElement?.id==='a0-ca-map');
  await page.locator('#a0-section-6 [data-a0-local-term="Modulation"][data-a0-context-regime="Deleuze · Post-scriptum sur les sociétés de contrôle"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Post-scriptum/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/variation continue|change/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-filter');
  await page.locator('#a0-filter').selectOption({label:'Deleuze · Post-scriptum sur les sociétés de contrôle'});
  await page.locator('#a0-search').fill('Dividuel');
  await page.locator('[data-a0-gloss-open="Dividuel"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/données|profils/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-filter').selectOption({label:'Cinéma 1. L’image-mouvement'});
  await page.locator('[data-a0-gloss-open="Dividuel"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Cinéma 1/i);
  await page.locator('[data-a0-close-dialog]').click();
  // V11.17: history and becoming, preserved V11.13/16 anchors and contextual distinctions.
  await page.evaluate(()=>go('route-history-becoming'));await page.waitForSelector('#a0-hi-map',{state:'attached'});
  assert.equal(await page.locator('[data-hi-stage="route"]').count(),9);
  assert.equal(await page.locator('#a0-hi-map-fold tbody tr').count(),9);
  assert.equal(await page.locator('#a0-te-annexes #a1-fh-local-route-history-becoming').count(),1);
  assert.equal(await page.locator('#a0-hi-archive-te #a0-te-history').count(),1);
  assert.equal(await page.locator('#a0-hi-marx #a0-ca-side-history').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump="a0-te-history"]').count(),0);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9']);
  await page.locator('#a0-hi-map-fold>summary').click();
  await page.locator('#a0-hi-map-fold [data-a0-course-target="a0-hi-actualite"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-hi-actualite');
  await page.locator('#a0-hi-actualite [data-a0-local-term="Actualité"][data-a0-context-regime="Foucault · Qu’est-ce que les Lumières ?"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Lumières/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/présent|historique/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-2 [data-a0-local-term="Dialectique"][data-a0-context-regime="Hegel · logique et dialectique"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Hegel/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/moment dialectique|détermination/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-hi-deep-2>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-hi-deep-2 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-hi-deep-2 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-hi-actualite [data-a0-hi-focus="a0-hi-x-actual"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-foucault'&&document.activeElement?.id==='a0-hi-x-actual');
  await page.locator('#a0-hi-x-actual [data-a0-hi-focus="a0-hi-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-history-becoming'&&document.activeElement?.id==='a0-hi-map');
  await page.locator('#a0-hi-geophilo [data-a0-local-term="Temps stratigraphique"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Qu’est-ce que la philosophie/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/coexistence|voisinages/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-filter');
  await page.locator('#a0-filter').selectOption({label:'Kant · réponse à la question Qu’est-ce que les Lumières ?'});
  await page.locator('#a0-search').fill('Minorité');
  await page.locator('[data-a0-gloss-open="Minorité"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/entendement|direction d’autrui/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-filter').selectOption({label:'Mille Plateaux'});
  await page.locator('[data-a0-gloss-open="Minorité"]').click();
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/étalon|minorisé/i);
  await page.locator('[data-a0-close-dialog]').click();
  // V11.18: the subject route, old anchors, distinction of regimes and mobile tables.
  await page.evaluate(()=>go('route-subject'));await page.waitForSelector('#a0-su-map',{state:'attached'});
  assert.equal(await page.locator('[data-su-stage="route"]').count(),10);
  assert.equal(await page.locator('#a0-su-map-fold tbody tr').count(),10);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9','10']);
  assert.equal(await page.locator('#a0-tg-annexes #a0-tg-subject').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump="a0-tg-subject"]').count(),0);
  assert.equal(await page.locator('#a0-su-mp #a0-ca-side-subject').count(),1);
  assert.equal(await page.locator('#a0-section-5 #a0-whx-route-subject').count(),1);
  await page.locator('#a0-su-map-fold>summary').click();
  await page.locator('#a0-su-map-fold [data-a0-course-target="a0-su-kant"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-su-kant');
  await page.locator('#a0-su-kant [data-a0-local-term="Aperception"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Critique de la raison pure/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/représentations|synthèse/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-4 [data-a0-local-term="Champ transcendantal"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Sartre/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/Ego|conscience/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-5 [data-a0-local-term="Transindividuel"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Simondon/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/collective|collectif/);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-su-deep-4>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-su-deep-4 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-su-deep-4 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-section-5 [data-a0-su-focus="a0-su-x-sim"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/author-simondon'&&document.activeElement?.id==='a0-su-x-sim');
  await page.locator('#a0-su-x-sim [data-a0-su-focus="a0-su-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-subject'&&document.activeElement?.id==='a0-su-map');
  await page.locator('#a0-su-lds [data-a0-local-term="Champ transcendantal"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Logique du sens/i);
  await page.locator('[data-a0-close-dialog]').click();
  // V11.19: difference route, exact old anchors, orthogonal regimes and mobile readability.
  await page.evaluate(()=>go('route-difference'));await page.waitForSelector('#a0-di-map',{state:'attached'});
  assert.equal(await page.locator('[data-di-stage="route"]').count(),12);
  assert.equal(await page.locator('#a0-di-map-fold tbody tr').count(),12);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9','10','11','12']);
  assert.equal(await page.locator('#a0-tg-annexes #a0-tg-difference #a0-oi-side-difference').count(),1);
  assert.equal(await page.locator('#a0-tg-annexes #a0-hi-side-difference').count(),1);
  assert.equal(await page.locator('#a0-tg-annexes #a0-su-side-difference').count(),1);
  assert.equal(await page.locator('#a0-toc [data-a0-jump="a0-tg-difference"]').count(),0);
  assert.equal(await page.locator('#a0-di-intensite #a0-whx-route-difference').count(),1);
  await page.locator('#a0-di-map-fold>summary').click();
  await page.locator('#a0-di-map-fold [data-a0-course-target="a0-di-idee"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-di-idee');
  await page.locator('#a0-di-idee [data-a0-local-term="Différentiation"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Différence et répétition/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/virtuel/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-di-idee [data-a0-local-term="Différenciation"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Différence et répétition/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/actualisation/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-2 [data-a0-local-term="Non-être"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Platon/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/autre|néant/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-section-3 [data-a0-local-term="Différence spécifique"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Aristote/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/genre/i);
  await page.locator('[data-a0-close-dialog]').click();
  await page.locator('#a0-di-deep-10>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-di-deep-10 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-di-deep-10 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-di-idee [data-a0-di-focus="a0-di-x-dr4"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a0-di-x-dr4');
  await page.locator('#a0-di-x-dr4 [data-a0-di-focus="a0-di-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-difference'&&document.activeElement?.id==='a0-di-map');
  await page.locator('#a0-di-intensite [data-a0-local-term="Différence intensive"]').click();
  assert.match(await page.locator('.a0-context-label').innerText(),/Différence et répétition/i);
  assert.match(await page.locator('#a0-dialog-body .a0-definition').innerText(),/intensive|conditionne|production/i);
  await page.locator('[data-a0-close-dialog]').click();
  // V11.20: the image of thought, eight postulates, context-specific glossaries and reciprocal navigation.
  await page.evaluate(()=>go('route-image-thought'));await page.waitForSelector('#a0-im-map',{state:'attached'});
  assert.equal(await page.locator('[data-im-stage="route"]').count(),12);
  assert.equal(await page.locator('#a0-im-map-fold tbody tr').count(),12);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9','10','11','12']);
  for(const id of ['a0-tg-thought','a0-hi-side-image','a0-di-side-image']){
   assert.equal(await page.locator('#a0-tg-annexes #'+id).count(),1);
   assert.equal(await page.locator('#a0-toc [data-a0-jump="'+id+'"]').count(),0);
  }
  await page.locator('#a0-im-map-fold>summary').click();
  await page.locator('#a0-im-map-fold [data-a0-course-target="a0-im-rencontre"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-im-rencontre');
  for(const [sel,term,reg] of [['#a0-im-rencontre','Pensée sans image',/Différence et répétition/i],['#a0-section-5','Image de la pensée',/Différence et répétition/i],['#a0-section-7','Image de la pensée',/Qu’est-ce que la philosophie/i],['#a0-im-sublime','Sublime',/La philosophie critique de Kant/i],['#a0-im-cinema','Croyance au monde',/Cinéma 2/i]]){
   await page.locator(sel+' [data-im-stage] [data-a0-local-term="'+term+'"]').click();
   assert.match(await page.locator('.a0-context-label').innerText(),reg);
   await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-im-deep-7>summary').click();
  assert.equal(await page.locator('#a0-im-deep-7 tbody tr').count(),8);
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-im-deep-7 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-im-deep-7 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-section-5 [data-a0-im-focus="a0-im-x-dr3"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a0-im-x-dr3');
  await page.locator('#a0-im-x-dr3 [data-a0-im-focus="a0-im-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-image-thought'&&document.activeElement?.id==='a0-im-map');
  // V11.21: new route in the index, contextual affect regimes and precise reciprocal links.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-body-affects"]');
  await page.locator('#a0-content [data-a0-nav="route-body-affects"]').click();await page.waitForSelector('#a0-af-map',{state:'attached'});
  assert.equal(await page.locator('[data-af-stage="route"]').count(),12);
  assert.equal(await page.locator('#a0-af-map-fold tbody tr').count(),12);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9','10','11','12']);
  await page.locator('#a0-af-map-fold>summary').click();
  await page.locator('#a0-af-map-fold [data-a0-course-target="a0-af-ethologie"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-af-ethologie');
  for(const [sel,term,reg] of [['#a0-af-conatus','Affect',/Spinoza · Éthique III/i],['#a0-af-forces','Force active',/Nietzsche et la philosophie/i],['#a0-af-umwelt','Umwelt',/Uexküll · Mondes animaux et humains/i],['#a0-af-ethologie','Longitude / latitude',/Spinoza. Philosophie pratique/i],['#a0-af-evaluation','Affect artistique',/Qu’est-ce que la philosophie/i]]){
   await page.locator(sel+' [data-af-stage] [data-a0-local-term="'+term+'"]').click();
   assert.match(await page.locator('.a0-context-label').innerText(),reg);
   await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-af-deep-6>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-af-deep-6 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-af-deep-6 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-af-ethologie [data-a0-af-focus="a0-af-x-spp"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza'&&document.activeElement?.id==='a0-af-x-spp');
  await page.locator('#a0-af-x-spp [data-a0-af-focus="a0-af-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-body-affects'&&document.activeElement?.id==='a0-af-map');
  assert.equal(await page.locator('#a0-af-annexes #a0-af-sources').count(),1);
  // V11.22: new route in the index, contextual affect regimes and precise reciprocal links.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-desire-production"]');
  await page.locator('#a0-content [data-a0-nav="route-desire-production"]').click();await page.waitForSelector('#a0-de-map',{state:'attached'});
  assert.equal(await page.locator('[data-de-stage="route"]').count(),14);
  assert.equal(await page.locator('#a0-de-map-fold tbody tr').count(),14);
  assert.deepEqual(await page.locator('.route-stage .stage-no').allTextContents(),['1','2','3','4','5','6','7','8','9','10','11','12','13','14']);
  await page.locator('#a0-de-map-fold>summary').click();
  await page.locator('#a0-de-map-fold [data-a0-course-target="a0-de-syntheses"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-de-syntheses');
  for(const [sel,term,reg] of [['#a0-de-spinoza','Désir',/Spinoza · Éthique III/i],['#a0-de-lacan','Désir',/Lacan · Écrits et Séminaire XI/i],['#a0-de-freud-pulsions','Contrainte de répétition',/Freud · Au-delà du principe de plaisir/i],['#a0-de-machines','Production désirante',/Anti.Œdipe/i],['#a0-de-syntheses','Synthèse connective',/Anti.Œdipe/i],['#a0-de-schizoanalyse','Schizophrénie-processus',/Anti.Œdipe/i]]){
   await page.locator(sel+' [data-de-stage] [data-a0-local-term="'+term+'"]').click();
   assert.match(await page.locator('.a0-context-label').innerText(),reg);
   await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-de-deep-9>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});
   assert.equal(await page.locator('#a0-de-deep-9 table').evaluate(n=>getComputedStyle(n).display),mode);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#a0-de-deep-9 table').scrollIntoViewIfNeeded();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-de-syntheses [data-a0-de-focus="a0-de-x-ao-synth"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/work-ao'&&document.activeElement?.id==='a0-de-x-ao-synth');
  await page.locator('#a0-de-x-ao-synth [data-a0-de-focus="a0-de-map"]').click();
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-desire-production'&&document.activeElement?.id==='a0-de-map');
  assert.equal(await page.locator('#a0-de-annexes #a0-de-sources').count(),1);
  // V11.23: multiplicities, contextual terms, cartography and reciprocal work links.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-multiplicities-assemblages"]');
  await page.locator('#a0-content [data-a0-nav="route-multiplicities-assemblages"]').click();await page.waitForSelector('#a0-mu-map',{state:'attached'});
  assert.equal(await page.locator('[data-mu-stage="route"]').count(),13);
  assert.equal(await page.locator('#a0-mu-map-fold tbody tr').count(),13);
  await page.locator('#a0-mu-map-fold>summary').click();
  await page.locator('#a0-mu-map-fold [data-a0-course-target="a0-mu-axes"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);
  await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-mu-axes');
  for(const [sel,term,reg] of [['#a0-mu-bergson','Multiplicité qualitative',/Bergson/i],['#a0-mu-riemann','Métrique',/Riemann/i],['#a0-mu-dr','Virtuel',/Différence/i],['#a0-mu-rhizome','Multiplicité',/Rhizome/i],['#a0-mu-axes','Contenu',/Postulats/i]]){
   const b=page.locator(sel+' [data-mu-stage] [data-a0-local-term="'+term+'"]');await b.click();
   assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-mu-deep-9>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-mu-deep-9 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-mu-deep-9 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-multiplicites-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#a0-mu-axes [data-a0-mu-focus="a0-mu-x-mp-axes"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);assert.equal(await page.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-15"]').count(),1);await page.locator('#a0-dialog [data-a0-confirm-target="a0-mu-x-mp-axes"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-mp'&&document.activeElement?.id==='a0-mu-x-mp-axes');
  await page.locator('#a0-mu-x-mp-axes [data-a0-mu-focus="a0-mu-map"]').click();await page.locator('[data-a0-confirm-route]').click();
  await page.waitForFunction(()=>location.hash==='#/route-multiplicities-assemblages'&&document.activeElement?.id==='a0-mu-map');
  // V11.24: art and sensation, distinct explanatory regimes and exact reciprocal targets.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-art-sensation-creation"]');
  await page.locator('#a0-content [data-a0-nav="route-art-sensation-creation"]').click();await page.waitForSelector('#a0-ar-map',{state:'attached'});
  assert.equal(await page.locator('[data-ar-stage="route"]').count(),14);assert.equal(await page.locator('#a0-ar-map-fold tbody tr').count(),14);
  await page.locator('#a0-ar-map-fold>summary').click();await page.locator('#a0-ar-map-fold [data-a0-course-target="a0-ar-bacon-diagram"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ar-bacon-diagram');
  for(const [sel,term,reg] of [['#a0-ar-proust-art','Essence',/Proust/i],['#a0-ar-artaud-theatre','Cruauté',/Théâtre/i],['#a0-ar-bacon-diagram','Diagramme',/Logique de la sensation/i],['#a0-ar-cinema2','Image-cristal',/Cinéma 2/i],['#a0-ar-percept-affect','Affect',/Qu’est-ce que la philosophie/i]]){
   await page.locator(sel+' [data-ar-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-ar-deep-8>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-ar-deep-8 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-ar-deep-8 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-art-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-ar-bacon-diagram [data-a0-ar-focus="a0-ar-x-bacon-diagram"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);await page.locator('[data-a0-confirm-target="a0-ar-x-bacon-diagram"]').click();await page.waitForFunction(()=>location.hash==='#/work-bacon'&&document.activeElement?.id==='a0-ar-x-bacon-diagram');
  await page.locator('#a0-ar-x-bacon-diagram [data-a0-ar-focus="a0-ar-bacon-diagram"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-art-sensation-creation'&&document.activeElement?.id==='a0-ar-bacon-diagram');
  // V11.25: signs, enunciation, distinct contexts and precise reciprocal links.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-language-signs-enunciation"]');
  await page.locator('#a0-content [data-a0-nav="route-language-signs-enunciation"]').click();await page.waitForSelector('#a0-la-map',{state:'attached'});
  assert.equal(await page.locator('[data-la-stage="route"]').count(),14);assert.equal(await page.locator('#a0-la-map-fold tbody tr').count(),14);
  await page.locator('#a0-la-map-fold>summary').click();await page.locator('#a0-la-map-fold [data-a0-course-target="a0-la-mp-order"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-la-mp-order');
  for(const [sel,term,reg] of [['#a0-la-saussure','Valeur',/Saussure/i],['#a0-la-peirce','Interprétant',/Peirce/i],['#a0-la-benveniste','Énonciation',/Benveniste/i],['#a0-la-lds-proposition','Sens',/Logique du sens/i],['#a0-la-foucault','Archive',/Foucault/i],['#a0-la-mp-order','Mot d’ordre',/Mille Plateaux/i]]){
   await page.locator(sel+' [data-la-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-la-deep-11>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-la-deep-11 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-la-deep-11 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-language-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-la-mp-order [data-a0-la-focus="a0-la-x-mp4"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);assert.equal(await page.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-4"]').count(),1);await page.locator('#a0-dialog [data-a0-confirm-target="a0-la-x-mp4"]').click();await page.waitForFunction(()=>location.hash==='#/work-mp'&&document.activeElement?.id==='a0-la-x-mp4');
  await page.locator('#a0-la-x-mp4 [data-a0-la-focus="a0-la-mp-order"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-language-signs-enunciation'&&document.activeElement?.id==='a0-la-mp-order');
  // V11.26: individuation, contexts, responsive tables and precise reciprocal links.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-individuation-intensity-form"]');
  await page.locator('#a0-content [data-a0-nav="route-individuation-intensity-form"]').click();await page.waitForSelector('#a0-in-map',{state:'attached'});
  assert.equal(await page.locator('[data-in-stage="route"]').count(),14);assert.equal(await page.locator('#a0-in-map-fold tbody tr').count(),14);
  await page.locator('#a0-in-map-fold>summary').click();await page.locator('#a0-in-map-fold [data-a0-course-target="a0-in-dr-intensity"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-in-dr-intensity');
  for(const [sel,term,reg] of [['#a0-in-aristote','Hylémorphisme',/Aristote/i],['#a0-in-scot','Heccéité (Scot)',/Scot/i],['#a0-in-spinoza','Rapport caractéristique',/Spinoza/i],['#a0-in-sim-meta','Métastabilité',/Simondon/i],['#a0-in-dr-intensity','Intensité (Deleuze)',/Différence et répétition/i],['#a0-in-mp-haecceity','Heccéité (Mille Plateaux)',/Mille Plateaux/i]]){
   await page.locator(sel+' [data-in-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-in-deep-10>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-in-deep-10 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-in-deep-10 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-individuation-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-in-dr-intensity [data-a0-in-focus="a0-in-x-dr5"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a0-in-x-dr5');
  await page.locator('#a0-in-x-dr5 [data-a0-in-focus="a0-in-dr-intensity"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-individuation-intensity-form'&&document.activeElement?.id==='a0-in-dr-intensity');
  // V11.27: territory, contexts, responsive tables and precise reciprocal links.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-territory-space-geophilosophy"]');
  await page.locator('#a0-content [data-a0-nav="route-territory-space-geophilosophy"]').click();await page.waitForSelector('#a0-ge-map',{state:'attached'});
  assert.equal(await page.locator('[data-ge-stage="route"]').count(),14);assert.equal(await page.locator('#a0-ge-map-fold tbody tr').count(),14);
  await page.locator('#a0-ge-map-fold>summary').click();await page.locator('#a0-ge-map-fold [data-a0-course-target="a0-ge-refrain"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ge-refrain');
  for(const [sel,term,reg] of [['#a0-ge-kant-bergson','Espace (Kant)',/Kant/i],['#a0-ge-uexkull','Umwelt',/Uexküll/i],['#a0-ge-simondon','Milieu associé',/Simondon/i],['#a0-ge-refrain','Ritournelle',/De la ritournelle/i],['#a0-ge-smooth','Espace lisse',/Le lisse et le strié/i],['#a0-ge-geophil','Géophilosophie',/Géophilosophie/i]]){
   await page.locator(sel+' [data-ge-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-ge-deep-5>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-ge-deep-5 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-ge-deep-5 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-territory-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-ge-refrain [data-a0-ge-focus="a0-ge-x-mp11"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);assert.equal(await page.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-11"]').count(),1);await page.locator('#a0-dialog [data-a0-confirm-target="a0-ge-x-mp11"]').click();await page.waitForFunction(()=>location.hash==='#/work-mp'&&document.activeElement?.id==='a0-ge-x-mp11');
  await page.locator('#a0-ge-x-mp11 [data-a0-ge-focus="a0-ge-refrain"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-territory-space-geophilosophy'&&document.activeElement?.id==='a0-ge-refrain');
  // V11.28: ethics, evaluation, contextual definitions and reciprocal destinations.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-ethics-evaluation-judgment"]');
  await page.locator('#a0-content [data-a0-nav="route-ethics-evaluation-judgment"]').click();await page.waitForSelector('#a0-et-map',{state:'attached'});
  assert.equal(await page.locator('[data-et-stage="route"]').count(),14);assert.equal(await page.locator('#a0-et-map-fold tbody tr').count(),14);
  await page.locator('#a0-et-map-fold>summary').click();await page.locator('#a0-et-map-fold [data-a0-course-target="a0-et-jugement"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-et-jugement');
  for(const [sel,term,reg] of [['#a0-et-spinoza','Bon (Spinoza)',/Spinoza/i],['#a0-et-hume','Sympathie (Hume)',/Hume/i],['#a0-et-kant','Autonomie',/Kant/i],['#a0-et-forces','Force active',/Nietzsche et la philosophie/i],['#a0-et-jugement','Combat-entre',/Critique et clinique/i],['#a0-et-foucault','Substance éthique',/Foucault/i],['#a0-et-prudence','Prudence',/Mille Plateaux/i]]){
   await page.locator(sel+' [data-et-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-et-deep-10>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-et-deep-10 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-et-deep-10 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-ethics-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-et-jugement [data-a0-et-focus="a0-et-x-cc"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);assert.equal(await page.locator('[data-a0-confirm-target="a0-cc-chapter-15"]').count(),1);await page.locator('[data-a0-confirm-target="a0-et-x-cc"]').click();await page.waitForFunction(()=>location.hash==='#/work-cc'&&document.activeElement?.id==='a0-et-x-cc');
  await page.locator('#a0-et-x-cc [data-a0-et-focus="a0-et-jugement"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-ethics-evaluation-judgment'&&document.activeElement?.id==='a0-et-jugement');
  // V11.29: science, mathematics, contextual definitions and reciprocal destinations.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-science-mathematics-philosophy"]');
  await page.locator('#a0-content [data-a0-nav="route-science-mathematics-philosophy"]').click();await page.waitForSelector('#a0-sc-map',{state:'attached'});
  assert.equal(await page.locator('[data-sc-stage="route"]').count(),14);assert.equal(await page.locator('#a0-sc-map-fold tbody tr').count(),14);
  await page.locator('#a0-sc-map-fold>summary').click();await page.locator('#a0-sc-map-fold [data-a0-course-target="a0-sc-qlp"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-sc-qlp');
  for(const [sel,term,reg] of [['#a0-sc-maimon','Différentielle (Maïmon)',/Maïmon/i],['#a0-sc-calcul','Dérivée',/Calcul différentiel/i],['#a0-sc-riemann','Multiplicité (Riemann)',/Riemann/i],['#a0-sc-lautman','Problème dialectique (Lautman)',/Lautman/i],['#a0-sc-dr-idea','Idée virtuelle',/Différence et répétition/i],['#a0-sc-peirce','Abduction',/Peirce/i],['#a0-sc-qlp','Fonctif',/Fonctifs et concepts/i]]){
   await page.locator(sel+' [data-sc-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-sc-deep-12>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-sc-deep-12 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-sc-deep-12 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-science-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-sc-qlp [data-a0-sc-focus="a0-sc-x-qlp5"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);await page.locator('[data-a0-confirm-target="a0-sc-x-qlp5"]').click();await page.waitForFunction(()=>location.hash==='#/work-qlp'&&document.activeElement?.id==='a0-sc-x-qlp5');
  await page.locator('#a0-sc-x-qlp5 [data-a0-sc-focus="a0-sc-qlp"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-science-mathematics-philosophy'&&document.activeElement?.id==='a0-sc-qlp');
  // V11.30: community, resistance, contextual definitions and reciprocal destinations.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-nav="route-community-resistance-people"]');
  await page.locator('#a0-content [data-a0-nav="route-community-resistance-people"]').click();await page.waitForSelector('#a0-co-map',{state:'attached'});
  assert.equal(await page.locator('[data-co-stage="route"]').count(),14);assert.equal(await page.locator('#a0-co-map-fold tbody tr').count(),14);
  await page.locator('#a0-co-map-fold>summary').click();await page.locator('#a0-co-map-fold [data-a0-course-target="a0-co-qlp"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Dans ce dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-co-qlp');
  for(const [sel,term,reg] of [['#a0-co-spinoza','Multitude (Spinoza)',/Traité politique/i],['#a0-co-fanon','Culture nationale (Fanon)',/Fanon/i],['#a0-co-bergson','Société ouverte',/Bergson/i],['#a0-co-kafka','Littérature mineure',/Kafka/i],['#a0-co-minorite','Devenir-minoritaire',/Mille Plateaux/i],['#a0-co-foucault','Résistance (Foucault)',/Foucault/i],['#a0-co-cinema','Fabulation (Deleuze)',/Cinéma 2/i],['#a0-co-qlp','Peuple à venir',/Qu’est-ce que la philosophie/i]]){
   await page.locator(sel+' [data-co-stage] [data-a0-local-term="'+term+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),reg);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-co-deep-12>summary').click();
  for(const [width,height,mode] of [[390,844,'block'],[844,390,'table']]){
   await page.setViewportSize({width,height});assert.equal(await page.locator('#a0-co-deep-12 table').evaluate(n=>getComputedStyle(n).display),mode);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.locator('#a0-co-deep-12 table').scrollIntoViewIfNeeded();await page.screenshot({path:'atlas1-community-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-co-qlp [data-a0-co-focus="a0-co-x-peuple"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/transversal-people'&&document.activeElement?.id==='a0-co-x-peuple');
  await page.locator('#a0-co-x-peuple [data-a0-co-focus="a0-co-qlp"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-community-resistance-people'&&document.activeElement?.id==='a0-co-qlp');
  // V11.31: catalogue divided into families, historical nodes and qualified reciprocal comparisons.
  await page.evaluate(()=>go('routes'));await page.waitForSelector('[data-a0-audit-route="route-community-resistance-people"]');
  assert.equal(await page.locator('[data-a0-audit-route]').count(),20);assert.equal(await page.locator('[data-a0-historical-node]').count(),6);
  assert.match(await page.locator('.a0-count').innerText(),/20 parcours · 6 nœuds historiques/);
  await page.locator('#a0-filter').selectOption('politique');assert.equal(await page.locator('[data-a0-audit-route]:visible').count(),6);assert.equal(await page.locator('[data-a0-route-group]:visible').count(),1);
  await page.locator('#a0-search').fill('peuple à venir');assert.equal(await page.locator('[data-a0-audit-route]:visible').count(),1);
  await page.locator('#a0-search').fill('');await page.locator('#a0-filter').selectOption('noeuds');assert.equal(await page.locator('[data-a0-historical-node]:visible').count(),6);
  for(const name of ['Critique et clinique','Langue, variation et devenir-mineur','Croire au monde'])assert.equal(await page.locator('[data-a0-historical-node]').getByRole('button',{name,exact:true}).count(),1);
  await page.locator('#a0-filter').selectOption('genese');await page.locator('#a0-search').fill('science, mathématiques');assert.equal(await page.locator('[data-a0-audit-route]:visible').count(),1);
  await page.locator('#a0-search').fill('');await page.locator('#a0-filter').selectOption('');
  for(const [width,height] of [[390,844],[844,390]]){
   await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.screenshot({path:'atlas1-route-directory-'+width+'.png'});
  }
  await page.setViewportSize({width:390,height:844});await page.locator('#a0-content [data-a0-nav="route-community-resistance-people"]').click();await page.waitForSelector('#a0-route-comparisons',{state:'attached'});
  await page.locator('#a0-route-comparisons>summary').click();await page.locator('#a0-route-comparisons [data-a0-guide-dest="route-art-sensation-creation"]').click();
  assert.match(await page.locator('.a0-destination').innerText(),/Vers un autre dossier/);await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-art-sensation-creation'&&document.activeElement?.id==='a0-ar-map');
  await page.locator('#a0-route-comparisons>summary').click();await page.locator('#a0-route-comparisons [data-a0-guide-dest="route-community-resistance-people"]').click();await page.locator('[data-a0-confirm-route]').click();await page.waitForFunction(()=>location.hash==='#/route-community-resistance-people'&&document.activeElement?.id==='a0-co-map');
  // V11.32: exercise and correction remain independently optional on the four consolidated routes.
  for(const [route,stem,index] of [['route-transc-genesis','tg',0],['route-time','te-time',4],['route-sense-event','te-sense',1],['route-being-immanence','oi-route',0]]){
   await page.evaluate(r=>go(r),route);
   const deep=page.locator('#a0-'+stem+'-deep-'+index),q=page.locator('#a0-'+stem+'-exercise-'+index);
   await deep.waitFor({state:'attached'});
   if(!(await deep.evaluate(n=>n.open)))await deep.locator(':scope > summary').click();
   assert.equal(await q.evaluate(n=>n.open),false);
   assert.equal(await q.locator(':scope > p').isVisible(),false);
   await q.locator(':scope > summary').click();
   assert.equal(await q.locator(':scope > p').isVisible(),true);
   assert.equal(await q.locator(':scope > details > p').isVisible(),false);
   await q.locator(':scope > details > summary').click();
   assert.equal(await q.locator(':scope > details > p').isVisible(),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await q.locator(':scope > summary').click();
  }
  // V11.33: spelling variants converge without losing definitions, local contexts or old destinations.
  await page.evaluate(()=>go('glossary'));await page.waitForSelector('#a0-gloss-results');
  for(const [canonical,variant,regime] of [['Aiôn','Aïon','Logique du sens'],['Épistémè','Épistémé','L’Archéologie du savoir']]){
   const check=await page.evaluate(([a,b,r])=>{
    const merged=getConceptRecord(a),alias=getConceptRecord(b);
    return {definitions:[a,b].every(k=>merged.definition.includes(GLOSS[k].definition)),same:merged.definition===alias.definition,contexts:[a,b].every(k=>Object.entries(GLOSS_CONTEXTS[k]).every(([work,c])=>merged.regimes[work]?.definition.includes(c.definition)&&merged.regimes[work]?.sources.includes(c.sources))),regime:!!merged.regimes[r]};
   },[canonical,variant,regime]);
   assert.deepEqual(check,{definitions:true,same:true,contexts:true,regime:true});
   await page.locator('#a0-filter').selectOption({label:regime});await page.locator('#a0-search').fill(variant);
   assert.equal(await page.locator('[data-a0-gloss-open="'+canonical+'"]').count(),1);
   assert.equal(await page.locator('[data-a0-gloss-open="'+variant+'"]').count(),0);
   await page.locator('[data-a0-gloss-open="'+canonical+'"]').click();assert.match(await page.locator('.a0-context-label').innerText(),new RegExp(regime,"i"));
   await page.locator('[data-a0-close-dialog]').click();
   await page.evaluate(v=>openTerm(v),variant);assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),true);await page.locator('[data-a0-close-dialog]').click();
  }
  await page.locator('#a0-filter').selectOption({label:'L’Archéologie du savoir'});await page.locator('#a0-search').fill('Cumul énonciatif');
  await page.locator('[data-a0-gloss-open="Cumul énonciatif"]').click();assert.match(await page.locator('.a0-context-label').innerText(),/L’Archéologie du savoir/i);await page.locator('[data-a0-close-dialog]').click();
  // Other Atlas routes continue to use their own reader.
  await page.evaluate(()=>go('atlas3'));await page.waitForFunction(()=>location.hash==='#/atlas3'&&!document.querySelector('.a0-app'));
  // The first author/work pair based on the Bergsonisme editorial history.
  for(const [route,prefix,count,first] of [['author-hume','a0-hume-author-',5,'experience'],['work-es','a0-hume-es-',7,'one']]){
   await page.evaluate(r=>go(r),route);await page.locator('#'+prefix+'reading').waitFor();
   assert.equal(await page.locator('[data-hume-reading]').count(),count);
   assert.equal(await page.locator('[data-hume-reading] .a0-course-body p').count(),count*3);
   const index=page.locator('#'+prefix+'index');
   if(!(await index.evaluate(d=>d.open)))await index.locator(':scope > summary').click();
   await index.locator('[data-a0-course-target="'+prefix+first+'"]').click();
   assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),true);
   await page.locator('#a0-dialog [data-a0-confirm-route]').click();
   assert.equal(await page.locator('#a0-dialog').evaluate(d=>d.open),false);
   assert.equal(await page.locator('.a0-returnbar').isVisible(),true);
   await page.locator('.a0-returnbar button').click();
   assert.equal(await index.evaluate(d=>d.open),true);
   for(const [width,height] of [[390,844],[844,390]]){
    await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   }
   await page.setViewportSize({width:1280,height:900});
   if(route==='work-es'){
    const map=page.locator('#a0-map-shell');if(!(await map.evaluate(d=>d.open)))await map.locator(':scope > summary').click();
    assert.equal(await map.locator('#a1-lock-work-es .a1matrix-cols-6 tbody tr').count(),14);assert.equal(await map.locator('#a1-lock-work-es .a1matrix-cols-6 tbody tr').first().locator('td,th').count(),6);assert.equal(await map.locator('#a1-lock-work-es .a1matrix-cols-2 tbody tr').count(),2);
    const moments=map.locator('#a1-lock-work-es .a1matrix-cols-6 tbody .a0-map-title');
    assert.equal(await moments.count(),14);
    await moments.first().click();
    assert.equal(await page.locator('#a0-dialog [data-a0-confirm-target="a1-es-moment-1"]').count(),1);
    await page.locator('#a0-dialog [data-a0-confirm-target="a1-es-moment-1"]').click();
    const deep=page.locator('#a0-hume-es-depth-one');
    assert.equal(await deep.evaluate(n=>n.open),true);
    assert.equal(await page.locator('#a1-es-moment-1 [data-a0-local-term="Atomisme"]').isVisible(),true);
    await page.locator('#a1-es-moment-1 [data-a0-local-term="Atomisme"]').click();
    assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Empirisme et subjectivité/i);
    await page.locator('#a0-dialog [data-a0-close-dialog]').click();
    for(const [width,height] of [[390,844],[844,390]]){
     await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    }
    await page.setViewportSize({width:1280,height:900});
    await page.locator('.a0-returnbar button').click();
    assert.equal(await deep.evaluate(n=>n.open),false);
    assert.equal(await map.evaluate(n=>n.open),true);
    await page.evaluate(()=>go('author-hume'));await page.locator('#a0-hume-author-reading').waitFor();
    await page.locator('#a0-hume-author-experience [data-a0-hume-focus="a1-es-moment-1"]').click();
    await page.locator('#a0-dialog [data-a0-confirm-target="a1-es-moment-1"]').click();
    await page.waitForFunction(()=>location.hash==='#/work-es'&&document.getElementById('a0-hume-es-depth-one')?.open);
    await page.locator('#a1-es-moment-1 [data-a0-hume-focus="a0-hume-author-experience"]').click();
    await page.locator('#a0-dialog [data-a0-confirm-target="a0-hume-author-experience"]').click();
    await page.waitForFunction(()=>location.hash==='#/author-hume'&&!!document.getElementById('a0-hume-author-experience'));

   }
  }
  // V11.36 — Kant: independent main reading, precise LOCK navigation and reciprocal depths.
  await page.evaluate(()=>go('author-kant'));await page.locator('#a0-kant-author-reading').waitFor();
  assert.equal(await page.locator('[data-kant-reading]').count(),6);
  await page.locator('#a0-kant-author-objet [data-a0-kant-focus="a0-kant-deep-deduction"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-kant-deep-deduction"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-kant'&&document.getElementById('a0-kant-work-depth-one')?.open);
  assert.equal(await page.locator('[data-kant-reading]').count(),5);
  assert.equal(await page.locator('[data-kant-theme]').count(),14);assert.equal(await page.locator('[data-kant-reference]').count(),31);
  assert.equal(await page.locator('#a1-lock-work-kant table').count(),6);assert.equal(await page.locator('#a1-lock-work-kant tbody :is(td,th)').count(),113);
  await page.locator('#a0-kant-deep-deduction [data-a0-local-term="Transcendantal"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/La philosophie critique de Kant/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  for(const [width,height] of [[390,844],[844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await page.setViewportSize({width:1280,height:900});
  const kantMap=page.locator('#a0-map-shell');if(!(await kantMap.evaluate(d=>d.open)))await kantMap.locator(':scope > summary').click();
  await kantMap.locator('[data-a0-kant-targets]').first().click();await page.locator('#a0-dialog [data-a0-jump="a0-kant-deep-faculte"]').click();
  assert.equal(await page.locator('#a0-kant-work-depth-intro').evaluate(n=>n.open),true);
  assert.equal(await page.locator('.a0-returnbar').isVisible(),true);await page.locator('.a0-returnbar button').click();
  assert.equal(await page.locator('#a0-kant-work-depth-intro').evaluate(n=>n.open),false);
  assert.equal(await kantMap.evaluate(n=>n.open),true);
  await page.locator('#a0-kant-deep-deduction [data-a0-kant-focus="a0-kant-author-objet"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-kant-author-objet"]').click();await page.waitForFunction(()=>location.hash==='#/author-kant'&&!!document.getElementById('a0-kant-author-objet'));
  // Nietzsche: maintain the different logics of the typology and the chapter order.
  await page.evaluate(()=>go('author-nietzsche'));await page.locator('#a0-np-author-reading').waitFor();
  assert.equal(await page.locator('[data-np-reading]').count(),7);
  await page.locator('#a0-np-author-forces [data-a0-np-focus="a0-np-deep-corps"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-np-deep-corps"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-nietzsche'&&document.getElementById('a0-np-work-depth-two')?.open);
  assert.equal(await page.locator('[data-np-reading]').count(),6);assert.equal(await page.locator('[data-np-theme]').count(),23);assert.equal(await page.locator('[data-np-reference]').count(),75);
  await page.locator('#a0-np-deep-corps [data-a0-local-term="Force"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche et la philosophie/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const npMap=page.locator('#a0-map-shell');if(!(await npMap.evaluate(d=>d.open)))await npMap.locator(':scope > summary').click();
  assert.equal(await npMap.locator('[data-a1-lock-cell]').count(),28);
  for(const [width,height] of [[320,844],[390,844],[844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await page.setViewportSize({width:1280,height:900});
  await npMap.locator('[data-a1-lock-cell="5-0"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-np-deep-douleur"]').click();
  assert.equal(await page.locator('#a0-np-work-depth-four').evaluate(n=>n.open),true);
  await page.locator('.a0-returnbar button').click();assert.equal(await page.locator('#a0-np-work-depth-four').evaluate(n=>n.open),false);assert.equal(await npMap.evaluate(n=>n.open),true);
  await npMap.locator('[data-a0-course-target="a0-np-work-five"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-np-work-five"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-np-work-five');await page.locator('.a0-returnbar button').click();
  await page.locator('#a0-np-deep-corps [data-a0-np-focus="a0-np-author-forces"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-np-author-forces"]').click();
  await page.waitForFunction(()=>location.hash==='#/author-nietzsche'&&!!document.getElementById('a0-np-author-forces'));
  // Royaumont: independent communications, discussions and preserved scholarly apparatus.
  await page.evaluate(()=>go('work-royaumont'));await page.locator('#a0-roy-reading').waitFor();
  assert.equal(await page.locator('[data-roy-unit]').count(),24);assert.equal(await page.locator('[data-roy-discussion]').count(),8);
  const royMap=page.locator('#a0-map-shell');if(!(await royMap.evaluate(d=>d.open)))await royMap.locator(':scope > summary').click();
  const royAgenda=page.locator('#a0-roy-agenda-fold');await royAgenda.locator(':scope > summary').click();
  for(const [width,height] of [[320,844],[390,844],[844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await page.setViewportSize({width:390,height:844});
  await royAgenda.locator('[data-a0-course-target="a0-roy-unit-20"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-roy-unit-20"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-roy-unit-20');
  const royDepth=page.locator('#a0-roy-depth-fold-20');assert.equal(await royDepth.evaluate(n=>n.open),false);
  await page.locator('#a0-roy-unit-20 [data-a0-local-term="Oubli / anamnèse (Royaumont)"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Cahiers de Royaumont/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  await royDepth.locator(':scope > summary').click();assert.equal(await royDepth.evaluate(n=>n.open),true);
  await page.locator('.a0-returnbar button').click();assert.equal(await royDepth.evaluate(n=>n.open),false);assert.equal(await royAgenda.evaluate(n=>n.open),true);
  await royAgenda.locator('[data-a0-course-target="a0-roy-unit-24"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-roy-unit-24"]').click();
  await page.locator('#a0-roy-unit-24 [data-a0-np-focus="a0-np-deep-retouraffirmatif"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-np-deep-retouraffirmatif"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-nietzsche'&&document.getElementById('a0-np-work-depth-five')?.open);
  await page.locator('#a0-np-deep-retouraffirmatif [data-a0-np-focus="a0-roy-unit-24"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-roy-unit-24"]').click();await page.waitForFunction(()=>location.hash==='#/work-royaumont'&&!!document.getElementById('a0-roy-unit-24'));
  // Klossowski: book added to the catalogue and author promoted; chapter map, local gloss and reciprocal reading.
  await page.evaluate(()=>go('author-klossowski'));await page.locator('#a0-kl-author-geste').waitFor();
  const klAuthorMap=page.locator('#a0-kl-author-map');assert.equal(await klAuthorMap.evaluate(n=>n.open),false);await klAuthorMap.locator(':scope > summary').click();assert.equal(await klAuthorMap.locator('tbody tr').count(),4);
  await klAuthorMap.locator('[data-a0-jump="a0-kl-author-formes"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-kl-author-formes');await page.locator('.a0-returnbar button').click();
  assert.equal(await page.locator('[data-kl-author] > .a0-course-body > p').count(),16);

  await page.locator('#a0-kl-author-geste [data-a0-np-dest="work-klossowski"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-kl-reading"]').click();await page.waitForFunction(()=>location.hash==='#/work-klossowski'&&!!document.getElementById('a0-kl-reading'));
  assert.equal(await page.locator('[data-kl-chapter]').count(),11);assert.equal(await page.locator('[data-kl-depth]').count(),8);
  const klSource=page.locator('#a0-kl-source-fold');assert.equal(await klSource.evaluate(n=>n.open),false);await klSource.locator(':scope > summary').click();assert.equal(await klSource.locator('[data-kl-source]').count(),11);assert.equal(await klSource.locator('.a0-source-ref').first().isVisible(),true);await klSource.locator(':scope > summary').click();

  const klMap=page.locator('#a0-map-shell');if(!(await klMap.evaluate(d=>d.open)))await klMap.locator(':scope > summary').click();
  for(const [width,height] of [[320,844],[390,844],[844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await page.setViewportSize({width:390,height:844});await klMap.locator('[data-a0-course-target="a0-kl-retour"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-kl-retour"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-kl-retour');
  const klDeep=page.locator('#a0-kl-deep-oubli');assert.equal(await klDeep.evaluate(d=>d.open),false);
  await page.locator('#a0-kl-retour [data-a0-local-term="Éternel retour"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche et le cercle vicieux/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  await klDeep.locator(':scope > summary').click();assert.equal(await klDeep.evaluate(d=>d.open),true);await page.locator('.a0-returnbar button').click();assert.equal(await klDeep.evaluate(d=>d.open),false);assert.equal(await klMap.evaluate(d=>d.open),true);
  await page.locator('#a0-kl-retour [data-a0-np-focus="a0-roy-unit-20"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-roy-unit-20"]').click();await page.waitForFunction(()=>location.hash==='#/work-royaumont'&&!!document.getElementById('a0-roy-unit-20'));
  await page.locator('#a0-roy-unit-20 [data-a0-np-focus="a0-kl-retour"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-kl-retour"]').click();await page.waitForFunction(()=>location.hash==='#/work-klossowski'&&!!document.getElementById('a0-kl-retour'));
  await page.goto(BASE+'#/work-klossowski');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-kl-reading'));
  // Nietzsche original book: corpus, map with both dates, local regime, return and reciprocal comparison.
  await page.evaluate(()=>go('author-nietzsche'));await page.locator('#a0-nt-tr-corpus').waitFor();{const corpus=page.locator('#a0-nietzsche-corpus-registre');if(!(await corpus.evaluate(d=>d.open)))await corpus.locator(':scope > summary').click();}
  await page.locator('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-tragedie"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-tr-reading"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-tragedie'&&!!document.getElementById('a0-nt-tr-reading'));
  assert.equal(await page.locator('[data-nt-tr-unit]').count(),25);assert.equal(await page.locator('[data-nt-tr-auto]').count(),7);
  assert.equal(await page.locator('[data-nt60-reading]').count(),6);assert.equal(await page.locator('[data-nt60-reference]').count(),6);
  assert.equal(await page.locator('[data-nt60-reference][open]').count(),0);
  const trFold=page.locator('#a0-nt60-ref-tr-1');await trFold.locator(':scope > summary').click();assert.equal(await trFold.evaluate(d=>d.open),true);
  await trFold.locator(':scope > [data-a0-close]').click();assert.equal(await trFold.evaluate(d=>d.open),false);
  const ntMap=page.locator('#a0-map-shell');if(!(await ntMap.evaluate(d=>d.open)))await ntMap.locator(':scope > summary').click();
  for(const [width,height] of [[320,844],[390,844],[844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await page.setViewportSize({width:390,height:844});const ntIndex=page.locator('#a0-nt-tr-index');await ntIndex.locator(':scope > summary').click();
  await ntIndex.locator('[data-a0-course-target="a0-nt-tr-unit-8"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-tr-unit-8"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-tr-unit-8');assert.equal(await page.locator('#a0-nt60-ref-tr-2').evaluate(d=>d.open),true);
  const ntDepth=page.locator('#a0-nt-tr-deep-chœur');assert.equal(await ntDepth.evaluate(d=>d.open),false);
  await page.locator('#a0-nt-tr-unit-8 [data-a0-local-term="Chœur tragique"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/La Naissance de la tragédie/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  await ntDepth.locator(':scope > summary').click();assert.equal(await ntDepth.evaluate(d=>d.open),true);await page.locator('.a0-returnbar button').click();assert.equal(await ntDepth.evaluate(d=>d.open),false);assert.equal(await ntIndex.evaluate(d=>d.open),true);
  await ntMap.locator('[data-a0-course-target="a0-nt-tr-autocritique"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-tr-autocritique"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-tr-autocritique');
  {const fold=page.locator('#a0-nt60-ref-tr-5');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-tr-unit-24 [data-a0-np-focus="a0-np-deep-art"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-np-deep-art"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche'&&!!document.getElementById('a0-np-deep-art'));
  await page.locator('#a0-np-deep-art [data-a0-np-focus="a0-nt-tr-unit-24"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-tr-unit-24"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-tragedie'&&!!document.getElementById('a0-nt-tr-unit-24'));
  await page.goto(BASE+'#/work-nietzsche-tragedie');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-tr-reading'));
  // The four Inactuelles: corpus access, all numbered sections, chapter and subject map, return and reciprocal comparison.
  await page.evaluate(()=>go('author-nietzsche'));await page.locator('#a0-nt-tr-corpus').waitFor();{const corpus=page.locator('#a0-nietzsche-corpus-registre');if(!(await corpus.evaluate(d=>d.open)))await corpus.locator(':scope > summary').click();}
  await page.locator('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-inactuelles"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ci-reading"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-inactuelles'&&!!document.getElementById('a0-nt-ci-reading'));
  assert.equal(await page.locator('[data-nt-ci-unit]').count(),41);assert.equal(await page.locator('[data-nt-ci-preface]').count(),1);assert.equal(await page.locator('[data-nt60-reading]').count(),4);assert.equal(await page.locator('[data-nt60-reference][open]').count(),0);
  const ciMap=page.locator('#a0-map-shell');if(!(await ciMap.evaluate(d=>d.open)))await ciMap.locator(':scope > summary').click();
  for(const [width,height] of [[320,844],[390,844],[844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await page.setViewportSize({width:390,height:844});const ciIndex=page.locator('#a0-nt-ci-index');if(!(await ciIndex.evaluate(d=>d.open)))await ciIndex.locator(':scope > summary').click();
  await ciIndex.locator('[data-a0-course-target="a0-nt-ci-histoire-3"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ci-histoire-3"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-ci-histoire-3');
  const ciDepth=page.locator('#a0-nt-ci-deep-usages');assert.equal(await ciDepth.evaluate(d=>d.open),false);
  await page.locator('#a0-nt-ci-histoire-3 [data-a0-local-term="Histoire critique"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Considérations inactuelles/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  await ciDepth.locator(':scope > summary').click();assert.equal(await ciDepth.evaluate(d=>d.open),true);await page.locator('.a0-returnbar button').click();assert.equal(await ciDepth.evaluate(d=>d.open),false);assert.equal(await ciIndex.evaluate(d=>d.open),true);
  await ciMap.locator('[data-a0-course-target="a0-nt-ci-wagner"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ci-wagner"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-ci-wagner');
  {const fold=page.locator('#a0-nt60-ref-ci-wagner');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-ci-wagner-9 [data-a0-np-focus="a0-nt-tr-unit-20"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-tr-unit-20"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-tragedie'&&!!document.getElementById('a0-nt-tr-unit-20'));
  await page.locator('#a0-nt-tr-unit-20 [data-a0-np-focus="a0-nt-ci-wagner-9"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ci-wagner-9"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-inactuelles'&&!!document.getElementById('a0-nt-ci-wagner-9'));
  await page.goto(BASE+'#/work-nietzsche-inactuelles');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-ci-reading'));
  // Humain, trop humain I: entry, nine chapters, full range index, focused navigation, context and return.
  await page.evaluate(()=>go('author-nietzsche'));await page.locator('#a0-nt-tr-corpus').waitFor();{const corpus=page.locator('#a0-nietzsche-corpus-registre');if(!(await corpus.evaluate(d=>d.open)))await corpus.locator(':scope > summary').click();}
  await page.locator('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-humain"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ht-reading"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-humain'&&!!document.getElementById('a0-nt-ht-reading'));
  assert.equal(await page.locator('[data-nt-ht-chapter]').count(),9);assert.equal(await page.locator('[data-nt-ht-unit]').count(),35);
  assert.equal(await page.locator('[data-nt61-reading]').count(),15);assert.equal(await page.locator('[data-nt61-reference][open]').count(),0);
  const htFold=page.locator('#a0-nt61-ref-ht-I');await htFold.locator(':scope > summary').click();assert.ok(await htFold.evaluate(d=>d.open));await htFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await htFold.evaluate(d=>d.open)));

  const htMap=page.locator('#a0-map-shell');if(!(await htMap.evaluate(d=>d.open)))await htMap.locator(':scope > summary').click();
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:390,height:844});const htIndex=page.locator('#a0-nt-ht-index');if(!(await htIndex.evaluate(d=>d.open)))await htIndex.locator(':scope > summary').click();
  await htIndex.locator('[data-a0-course-target="a0-nt-ht-unit-92"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ht-unit-92"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-ht-unit-92');
  assert.ok(await page.locator('#a0-nt61-ref-ht-II').evaluate(d=>d.open));
  await page.locator('#a0-nt-ht-unit-92 [data-a0-local-term="Justice"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Humain, trop humain I/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const htDepth=page.locator('#a0-nt-ht-deep-justice');assert.equal(await htDepth.evaluate(d=>d.open),false);await htDepth.locator(':scope > summary').click();assert.equal(await htDepth.evaluate(d=>d.open),true);await page.locator('.a0-returnbar button').click();assert.equal(await htDepth.evaluate(d=>d.open),false);assert.equal(await htIndex.evaluate(d=>d.open),true);
  assert.ok(!(await page.locator('#a0-nt61-ref-ht-II').evaluate(d=>d.open)));
  {const fold=page.locator('#a0-nt61-ref-ht-IV');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-ht-unit-145 [data-a0-np-focus="a0-nt-tr-unit-20"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-tr-unit-20"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-tragedie'&&!!document.getElementById('a0-nt-tr-unit-20'));
  await page.locator('#a0-nt-tr-unit-20 [data-a0-np-focus="a0-nt-ht-unit-145"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ht-unit-145"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-humain'&&!!document.getElementById('a0-nt-ht-unit-145'));
  await page.goto(BASE+'#/work-nietzsche-humain');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-ht-reading'));
  assert.equal(await page.locator('[data-nt-h2-unit]').count(),46);
  assert.equal(await page.locator('[data-nt-h2-preface]').count(),7);
  assert.equal(await page.locator('#a0-nt-h2-map [data-a0-course-target]').count(),46);
  await page.locator('#a0-nt-h2-map [data-a0-course-target="a0-nt-h2-v-9"]').click();
  assert.match(await page.locator('#a0-dialog-title').innerText(),/9–17/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-h2-v-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-h2-v-9');
  assert.ok(await page.locator('#a0-nt61-ref-h2-v-1').evaluate(d=>d.open));
  await page.locator('#a0-nt-h2-v-9 [data-a0-local-term="Nécessité"]').click();
  assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Humain, trop humain II/i);
  await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  await page.locator('#a0-nt-h2-deep-necessite > summary').click();
  assert.equal(await page.locator('#a0-nt-h2-deep-necessite').getAttribute('open'),'');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  await page.setViewportSize({width:844,height:390});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  await page.goto(BASE+'#/work-nietzsche-aurore');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-au-reading'));
  assert.equal(await page.locator('[data-nt-au-unit]').count(),40);assert.equal(await page.locator('[data-nt-au-preface]').count(),5);
  assert.equal(await page.locator('[data-nt61-reading]').count(),5);assert.equal(await page.locator('[data-nt61-reference][open]').count(),0);
  const auMap=page.locator('#a0-map-shell');if(!(await auMap.evaluate(d=>d.open)))await auMap.locator(':scope > summary').click();
  const auIndex=page.locator('#a0-nt-au-index');if(!(await auIndex.evaluate(d=>d.open)))await auIndex.locator(':scope > summary').click();
  await auIndex.locator('[data-a0-course-target="a0-nt-au-unit-114"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/114–121/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-au-unit-114"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-au-unit-114');
  assert.ok(await page.locator('#a0-nt61-ref-au-2').evaluate(d=>d.open));
  await page.locator('#a0-nt-au-unit-114 [data-a0-local-term="Instinct"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Aurore/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const auDepth=page.locator('#a0-nt-au-deep-interpretation');
  assert.equal(await auDepth.locator(':scope > summary button').count(),0);
  if(await auDepth.evaluate(d=>d.open)){await auDepth.locator(':scope > summary').click();await page.waitForFunction(()=>!document.getElementById('a0-nt-au-deep-interpretation').open);}
  await auDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-au-deep-interpretation').open);
  assert.equal(await auDepth.evaluate(d=>d.open),true);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-au-unit-114 [data-a0-np-focus="a0-su-map"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-su-map"]').click();await page.waitForFunction(()=>location.hash==='#/route-subject'&&!!document.getElementById('a0-su-map'));
  await page.locator('#a0-su-map [data-a0-np-focus="a0-nt-au-unit-114"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-au-unit-114"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-aurore'&&!!document.getElementById('a0-nt-au-unit-114'));
  await page.goto(BASE+'#/work-nietzsche-gai');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-gs-reading'));
  assert.equal(await page.locator('[data-nt-gs-unit]').count(),31);assert.equal(await page.locator('[data-nt-gs-preface]').count(),4);assert.equal(await page.locator('[data-nt-gs-poem]').count(),9);
  assert.equal(await page.locator('[data-nt62-reading]').count(),8);assert.equal(await page.locator('[data-nt62-reference][open]').count(),0);
  const gsFold=page.locator('#a0-nt62-ref-gs-1');await gsFold.locator(':scope > summary').click();assert.ok(await gsFold.evaluate(d=>d.open));await gsFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await gsFold.evaluate(d=>d.open)));

  const gsMap=page.locator('#a0-map-shell');if(!(await gsMap.evaluate(d=>d.open)))await gsMap.locator(':scope > summary').click();
  const gsIndex=page.locator('#a0-nt-gs-index');if(!(await gsIndex.evaluate(d=>d.open)))await gsIndex.locator(':scope > summary').click();
  await gsIndex.locator('[data-a0-course-target="a0-nt-gs-unit-341"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/341–342/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gs-unit-341"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-gs-unit-341');
  assert.ok(await page.locator('#a0-nt62-ref-gs-4').evaluate(d=>d.open));
  await page.locator('#a0-nt-gs-unit-341 [data-a0-local-term="Éternel retour"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Le Gai savoir/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const gsDepth=page.locator('#a0-nt-gs-deep-retour');assert.equal(await gsDepth.locator(':scope > summary button').count(),0);
  if(await gsDepth.evaluate(d=>d.open))await gsDepth.locator(':scope > summary').click();
  await gsDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-gs-deep-retour').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-gs-unit-341 [data-a0-np-focus="a0-te-time-map"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-te-time-map"]').click();await page.waitForFunction(()=>location.hash==='#/route-time'&&!!document.getElementById('a0-te-time-map'));
  await page.locator('#a0-te-time-map [data-a0-np-focus="a0-nt-gs-unit-341"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gs-unit-341"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-gai'&&!!document.getElementById('a0-nt-gs-unit-341'));

  await page.goto(BASE+'#/work-nietzsche-zarathoustra');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-za-reading'));
  assert.equal(await page.locator('[data-nt-za-unit]').count(),172);assert.equal(await page.locator('[data-nt-za-group]').count(),28);
  assert.equal(await page.locator('[data-nt62-reading]').count(),28);
  const zaMap=page.locator('#a0-map-shell');if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  const zaIndex=page.locator('#a0-nt-za-index');if(!(await zaIndex.evaluate(d=>d.open)))await zaIndex.locator(':scope > summary').click();
  await zaIndex.locator('[data-a0-course-target="a0-nt-za-unit-d4"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/contempteurs du corps/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-d4"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-unit-d4');
  assert.ok(await page.locator('#a0-nt62-ref-za-formation').evaluate(d=>d.open));
  await page.locator('#a0-nt-za-unit-d4 [data-a0-local-term="Corps"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Ainsi parlait Zarathoustra/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const zaDepth=page.locator('#a0-nt-za-deep-corps');assert.equal(await zaDepth.locator(':scope > summary button').count(),0);
  if(await zaDepth.evaluate(d=>d.open))await zaDepth.locator(':scope > summary').click();
  await zaDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-za-deep-corps').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-za-unit-d4 [data-a0-np-focus="a0-su-map"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-su-map"]').click();await page.waitForFunction(()=>location.hash==='#/route-subject'&&!!document.getElementById('a0-su-map'));
  await page.locator('#a0-su-map [data-a0-np-focus="a0-nt-za-unit-d4"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-d4"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-d4'));

  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  await page.locator('#a0-nt-za-map [data-a0-course-target="a0-nt-za-second"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/Deuxième partie/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-second"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-second');
  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  if(!(await zaIndex.evaluate(d=>d.open)))await zaIndex.locator(':scope > summary').click();
  await zaIndex.locator('[data-a0-course-target="a0-nt-za-unit-s20"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/rédemption/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-s20"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-unit-s20');
  assert.ok(await page.locator('#a0-nt62-ref-za-temps').evaluate(d=>d.open));
  await page.locator('#a0-nt-za-unit-s20 [data-a0-local-term="Vengeance"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Ainsi parlait Zarathoustra/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const zaTime=page.locator('#a0-nt-za-deep-temps-vengeance');
  if(await zaTime.evaluate(d=>d.open))await zaTime.locator(':scope > summary').click();await zaTime.locator(':scope > summary').click();
  await page.waitForFunction(()=>document.getElementById('a0-nt-za-deep-temps-vengeance').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-za-unit-s20 [data-a0-np-focus="a0-te-time-map"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-te-time-map"]').click();await page.waitForFunction(()=>location.hash==='#/route-time'&&!!document.getElementById('a0-te-time-map'));
  await page.locator('#a0-te-time-map [data-a0-np-focus="a0-nt-za-unit-s20"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-s20"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-s20'));

  assert.equal(await page.locator('[data-nt-za-iii-chapter="12"]').count(),30);
  assert.equal(await page.locator('[data-nt-za-iii-chapter="16"]').count(),7);
  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  await page.locator('#a0-nt-za-map [data-a0-course-target="a0-nt-za-third"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/Troisième partie/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-third"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-third');
  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  if(!(await zaIndex.evaluate(d=>d.open)))await zaIndex.locator(':scope > summary').click();
  await zaIndex.locator('[data-a0-course-target="a0-nt-za-unit-t49"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/convalescent/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-t49"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-unit-t49');
  assert.ok(await page.locator('#a0-nt62-ref-za-conval').evaluate(d=>d.open));
  await page.locator('#a0-nt-za-unit-t49 [data-a0-local-term="Éternel retour"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Ainsi parlait Zarathoustra/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const zaRetour=page.locator('#a0-nt-za-deep-lectures-retour');
  if(await zaRetour.evaluate(d=>d.open))await zaRetour.locator(':scope > summary').click();await zaRetour.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-za-deep-lectures-retour').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-za-unit-t49 [data-a0-np-focus="a0-kl-retour"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-kl-retour"]').click();await page.waitForFunction(()=>location.hash==='#/work-klossowski'&&!!document.getElementById('a0-kl-retour'));
  await page.locator('#a0-kl-retour [data-a0-np-focus="a0-nt-za-unit-t49"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-t49"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-t49'));

  assert.equal(await page.locator('[data-nt-za-iv-chapter="13"]').count(),20);
  assert.equal(await page.locator('[data-nt-za-iv-chapter="19"]').count(),12);
  assert.equal(await page.locator('#a0-nt-za-synthesis table').count(),2);
  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  await page.locator('#a0-nt-za-map [data-a0-course-target="a0-nt-za-fourth"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/Quatrième partie/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-fourth"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-fourth');
  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  await page.locator('#a0-nt-za-map [data-a0-course-target="a0-nt-za-synthesis"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/Synthèse/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-synthesis"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-synthesis');
  if(!(await zaMap.evaluate(d=>d.open)))await zaMap.locator(':scope > summary').click();
  if(!(await zaIndex.evaluate(d=>d.open)))await zaIndex.locator(':scope > summary').click();
  await zaIndex.locator('[data-a0-course-target="a0-nt-za-unit-u17"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/homme supérieur/i);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-u17"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-za-unit-u17');
  assert.ok(await page.locator('#a0-nt62-ref-za-superieurs1').evaluate(d=>d.open));
  await page.locator('#a0-nt-za-unit-u17 [data-a0-local-term="Surhumain"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Ainsi parlait Zarathoustra/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const zaTypes=page.locator('#a0-nt-za-deep-superieur-surhumain');
  if(await zaTypes.evaluate(d=>d.open))await zaTypes.locator(':scope > summary').click();await zaTypes.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-za-deep-superieur-surhumain').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  {const fold=page.locator('#a0-nt62-ref-za-ivresse');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-za-unit-u56 [data-a0-np-focus="a0-kl-retour"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-kl-retour"]').click();await page.waitForFunction(()=>location.hash==='#/work-klossowski'&&!!document.getElementById('a0-kl-retour'));
  await page.locator('#a0-kl-retour [data-a0-np-focus="a0-nt-za-unit-u56"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-u56"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-u56'));

  await page.goto(BASE+'#/work-nietzsche-pardela');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-bm-reading'));
  assert.equal(await page.locator('[data-nt-bm-unit]').count(),42);assert.equal(await page.locator('[data-nt-bm-book]').count(),9);assert.equal(await page.locator('[data-nt-bm-extra]').count(),4);assert.equal(await page.locator('#a0-nt-bm-unit-63').getAttribute('data-nt-bm-bis'),'65bis,73bis');
  assert.equal(await page.locator('[data-nt63-reading]').count(),11);assert.equal(await page.locator('[data-nt63-reference][open]').count(),0);
  const bmFold=page.locator('#a0-nt63-ref-bm-1');await bmFold.locator(':scope > summary').click();assert.ok(await bmFold.evaluate(d=>d.open));await bmFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await bmFold.evaluate(d=>d.open)));
  const bmMap=page.locator('#a0-map-shell');if(!(await bmMap.evaluate(d=>d.open)))await bmMap.locator(':scope > summary').click();
  const bmIndex=page.locator('#a0-nt-bm-index');if(!(await bmIndex.evaluate(d=>d.open)))await bmIndex.locator(':scope > summary').click();
  await bmIndex.locator('[data-a0-course-target="a0-nt-bm-unit-36"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/36–39/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-bm-unit-36"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-bm-unit-36');
  assert.ok(await page.locator('#a0-nt63-ref-bm-2').evaluate(d=>d.open));
  await page.locator('#a0-nt-bm-unit-36 [data-a0-local-term="Volonté de puissance"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Par-delà bien et mal/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const bmDepth=page.locator('#a0-nt-bm-deep-hypothese-puissance');assert.equal(await bmDepth.locator(':scope > summary button').count(),0);
  if(await bmDepth.evaluate(d=>d.open))await bmDepth.locator(':scope > summary').click();await bmDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-bm-deep-hypothese-puissance').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  {const fold=page.locator('#a0-nt63-ref-bm-3');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-bm-unit-56 [data-a0-np-focus="a0-nt-za-unit-u55"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-u55"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-u55'));
  await page.locator('#a0-nt-za-unit-u55 [data-a0-np-focus="a0-nt-bm-unit-56"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-bm-unit-56"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-pardela'&&!!document.getElementById('a0-nt-bm-unit-56'));

  await page.goto(BASE+'#/work-nietzsche-genealogie');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-gm-reading'));
  assert.equal(await page.locator('[data-nt-gm-unit]').count(),78);assert.equal(await page.locator('[data-nt-gm-book]').count(),4);assert.equal(await page.locator('[data-nt-gm-moment]').count(),16);
  assert.equal(await page.locator('[data-nt63-reading]').count(),16);assert.equal(await page.locator('[data-nt63-transition]').count(),3);assert.equal(await page.locator('[data-nt63-reference][open]').count(),0);
  const gmFold=page.locator('#a0-nt63-ref-gm-p1');await gmFold.locator(':scope > summary').click();assert.ok(await gmFold.evaluate(d=>d.open));await gmFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await gmFold.evaluate(d=>d.open)));
  const gmMap=page.locator('#a0-map-shell');if(!(await gmMap.evaluate(d=>d.open)))await gmMap.locator(':scope > summary').click();
  const gmIndex=page.locator('#a0-nt-gm-index');if(!(await gmIndex.evaluate(d=>d.open)))await gmIndex.locator(':scope > summary').click();
  await gmIndex.locator('[data-a0-course-target="a0-nt-gm-unit-a10"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/I §10/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gm-unit-a10"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-gm-unit-a10');
  assert.ok(await page.locator('#a0-nt63-ref-gm-a10').evaluate(d=>d.open));
  await page.locator('#a0-nt-gm-unit-a10 [data-a0-local-term="Ressentiment"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Généalogie de la morale \(lecture suivie\)/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const gmDepth=page.locator('#a0-nt-gm-deep-ressentiment');assert.equal(await gmDepth.locator(':scope > summary button').count(),0);
  if(await gmDepth.evaluate(d=>d.open))await gmDepth.locator(':scope > summary').click();await gmDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-gm-deep-ressentiment').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-gm-unit-a10 [data-a0-np-focus="a0-nt-bm-unit-257"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-bm-unit-257"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-pardela'&&!!document.getElementById('a0-nt-bm-unit-257'));
  await page.locator('#a0-nt-bm-unit-257 [data-a0-np-focus="a0-nt-gm-unit-a10"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gm-unit-a10"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-genealogie'&&!!document.getElementById('a0-nt-gm-unit-a10'));

  await page.goto(BASE+'#/work-nietzsche-cas-wagner');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-cw-reading'));
  assert.equal(await page.locator('[data-nt-cw-unit]').count(),34);assert.equal(await page.locator('[data-nt-cw-book]').count(),16);
  assert.equal(await page.locator('[data-nt64-reading]').count(),5);assert.equal(await page.locator('[data-nt64-reference][open]').count(),0);
  const cwFold=page.locator('#a0-nt64-ref-cw-p');await cwFold.locator(':scope > summary').click();assert.ok(await cwFold.evaluate(d=>d.open));await cwFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await cwFold.evaluate(d=>d.open)));
  const cwMap=page.locator('#a0-map-shell');if(!(await cwMap.evaluate(d=>d.open)))await cwMap.locator(':scope > summary').click();
  const cwIndex=page.locator('#a0-nt-cw-index');if(!(await cwIndex.evaluate(d=>d.open)))await cwIndex.locator(':scope > summary').click();
  await cwIndex.locator('[data-a0-course-target="a0-nt-cw-unit-n7a"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/§7/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-cw-unit-n7a"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-cw-unit-n7a');
  assert.ok(await page.locator('#a0-nt64-ref-cw-5').evaluate(d=>d.open));
  await page.locator('#a0-nt-cw-unit-n7a [data-a0-local-term="Style de décadence"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Le Cas Wagner/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const cwDepth=page.locator('#a0-nt-cw-deep-tout');assert.equal(await cwDepth.locator(':scope > summary button').count(),0);
  if(await cwDepth.evaluate(d=>d.open))await cwDepth.locator(':scope > summary').click();await cwDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-cw-deep-tout').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  {const fold=page.locator('#a0-nt64-ref-cw-3');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-cw-unit-n4b [data-a0-np-focus="a0-nt-gm-unit-b12"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gm-unit-b12"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-genealogie'&&!!document.getElementById('a0-nt-gm-unit-b12'));
  await page.locator('#a0-nt-gm-unit-b12 [data-a0-np-focus="a0-nt-cw-unit-n4b"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-cw-unit-n4b"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-cas-wagner'&&!!document.getElementById('a0-nt-cw-unit-n4b'));
  await page.goto(BASE+'#/work-nietzsche-crepuscule');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-gd-reading'));
  assert.equal(await page.locator('[data-nt-gd-unit]').count(),117);assert.equal(await page.locator('[data-nt-gd-book]').count(),12);
  assert.equal(await page.locator('[data-nt64-reading]').count(),17);assert.equal(await page.locator('[data-nt64-reference][open]').count(),0);
  const gdFold=page.locator('#a0-nt64-ref-gd-m');await gdFold.locator(':scope > summary').click();assert.ok(await gdFold.evaluate(d=>d.open));await gdFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await gdFold.evaluate(d=>d.open)));
  const gdMap=page.locator('#a0-map-shell');if(!(await gdMap.evaluate(d=>d.open)))await gdMap.locator(':scope > summary').click();
  const gdIndex=page.locator('#a0-nt-gd-index');if(!(await gdIndex.evaluate(d=>d.open)))await gdIndex.locator(':scope > summary').click();
  await gdIndex.locator('[data-a0-course-target="a0-nt-gd-unit-e8"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/§8/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gd-unit-e8"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-gd-unit-e8');
  assert.ok(await page.locator('#a0-nt64-ref-gd-e').evaluate(d=>d.open));
  await page.locator('#a0-nt-gd-unit-e8 [data-a0-local-term="Innocence du devenir"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Le Crépuscule des idoles/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const gdDepth=page.locator('#a0-nt-gd-deep-innocence');assert.equal(await gdDepth.locator(':scope > summary button').count(),0);
  if(await gdDepth.evaluate(d=>d.open))await gdDepth.locator(':scope > summary').click();await gdDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-gd-deep-innocence').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-gd-unit-e3 [data-a0-np-focus="a0-nt-bm-unit-16"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-bm-unit-16"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-pardela'&&!!document.getElementById('a0-nt-bm-unit-16'));
  await page.locator('#a0-nt-bm-unit-16 [data-a0-np-focus="a0-nt-gd-unit-e3"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gd-unit-e3"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-crepuscule'&&!!document.getElementById('a0-nt-gd-unit-e3'));

  const gdFullIndex=page.locator('#a0-nt-gd-index'),gdFullMap=page.locator('#a0-map-shell');if(!(await gdFullMap.evaluate(d=>d.open)))await gdFullMap.locator(':scope > summary').click();if(!(await gdFullIndex.evaluate(d=>d.open)))await gdFullIndex.locator(':scope > summary').click();
  await gdFullIndex.locator('[data-a0-course-target="a0-nt-gd-unit-f24"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/§24/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gd-unit-f24"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-gd-unit-f24');
  assert.ok(await page.locator('#a0-nt64-ref-gd-f19').evaluate(d=>d.open));
  await page.locator('#a0-nt-gd-unit-f24 [data-a0-local-term="Autonomie esthétique"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Le Crépuscule des idoles/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const gdArt=page.locator('#a0-nt-gd-deep-autonomie');assert.equal(await gdArt.locator(':scope > summary button').count(),0);if(await gdArt.evaluate(d=>d.open))await gdArt.locator(':scope > summary').click();await gdArt.locator(':scope > summary').click();
  await page.waitForFunction(()=>document.getElementById('a0-nt-gd-deep-autonomie').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  {const fold=page.locator('#a0-nt64-ref-gd-h');if(!(await fold.evaluate(d=>d.open)))await fold.locator(':scope > summary').click();}
  await page.locator('#a0-nt-gd-unit-h0 [data-a0-np-focus="a0-nt-za-unit-t46"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-t46"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-t46'));
  await page.locator('#a0-nt-za-unit-t46 [data-a0-np-focus="a0-nt-gd-unit-h0"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gd-unit-h0"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-crepuscule'&&!!document.getElementById('a0-nt-gd-unit-h0'));

  await page.goto(BASE+'#/work-nietzsche-antechrist');await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.getElementById('a0-nt-ac-reading'));
  assert.equal(await page.locator('[data-nt-ac-unit]').count(),63);assert.equal(await page.locator('[data-nt-ac-book]').count(),9);
  assert.equal(await page.locator('[data-nt65-reading]').count(),11);assert.equal(await page.locator('[data-nt65-reference][open]').count(),0);
  const acMap=page.locator('#a0-map-shell');if(!(await acMap.evaluate(d=>d.open)))await acMap.locator(':scope > summary').click();
  const acIndex=page.locator('#a0-nt-ac-index');if(!(await acIndex.evaluate(d=>d.open)))await acIndex.locator(':scope > summary').click();
  await acIndex.locator('[data-a0-course-target="a0-nt-ac-unit-33"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/§33/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ac-unit-33"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-ac-unit-33');assert.ok(await page.locator('#a0-nt65-ref-ac-f').evaluate(d=>d.open));
  await page.locator('#a0-nt-ac-unit-33 [data-a0-local-term="Pratique évangélique"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — L’Antéchrist/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const acDepth=page.locator('#a0-nt-ac-deep-pratique');assert.equal(await acDepth.locator(':scope > summary button').count(),0);
  if(await acDepth.evaluate(d=>d.open))await acDepth.locator(':scope > summary').click();await acDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-ac-deep-pratique').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const acB=page.locator('#a0-nt65-ref-ac-b');if(!(await acB.evaluate(d=>d.open)))await acB.locator(':scope > summary').click();
  await page.locator('#a0-nt-ac-unit-14 [data-a0-np-focus="a0-nt-gd-unit-e3"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gd-unit-e3"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-crepuscule'&&!!document.getElementById('a0-nt-gd-unit-e3'));
  await page.locator('#a0-nt-gd-unit-e3 [data-a0-np-focus="a0-nt-ac-unit-14"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ac-unit-14"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-antechrist'&&!!document.getElementById('a0-nt-ac-unit-14'));
  const acFullMap=page.locator('#a0-map-shell');if(!(await acFullMap.evaluate(d=>d.open)))await acFullMap.locator(':scope > summary').click();
  const acFullIndex=page.locator('#a0-nt-ac-index');if(!(await acFullIndex.evaluate(d=>d.open)))await acFullIndex.locator(':scope > summary').click();
  await acFullIndex.locator('[data-a0-course-target="a0-nt-ac-unit-52"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/§52/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ac-unit-52"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-ac-unit-52');
  await page.locator('#a0-nt-ac-unit-52 [data-a0-local-term="Philologie"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — L’Antéchrist/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const ephexis=page.locator('#a0-nt-ac-deep-ephexis');if(!(await ephexis.evaluate(d=>d.open)))await ephexis.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-ac-deep-ephexis').open);
  await page.locator('#a0-nt-ac-unit-52 [data-a0-np-focus="a0-nt-gd-unit-f42"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-gd-unit-f42"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-crepuscule'&&!!document.getElementById('a0-nt-gd-unit-f42'));
  await page.locator('#a0-nt-gd-unit-f42 [data-a0-np-focus="a0-nt-ac-unit-52"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-ac-unit-52"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-antechrist'&&!!document.getElementById('a0-nt-ac-unit-52'));
  await page.evaluate(()=>go('author-nietzsche'));await page.locator('#a0-nt-tr-corpus').waitFor();{const corpus=page.locator('#a0-nietzsche-corpus-registre');if(!(await corpus.evaluate(d=>d.open)))await corpus.locator(':scope > summary').click();}
  await page.locator('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-contre-wagner"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-nw-reading"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-contre-wagner'&&!!document.getElementById('a0-nt-nw-reading'));
  assert.equal(await page.locator('[data-nt-nw-unit]').count(),28);assert.equal(await page.locator('[data-nt-nw-book]').count(),13);assert.equal(await page.locator('#a0-nt-nw-concordance tbody tr').count(),13);
  assert.equal(await page.locator('[data-nt65-reading]').count(),5);assert.equal(await page.locator('[data-nt65-reference][open]').count(),0);
  const nwMap=page.locator('#a0-map-shell');if(!(await nwMap.evaluate(d=>d.open)))await nwMap.locator(':scope > summary').click();
  const nwIndex=page.locator('#a0-nt-nw-index');if(!(await nwIndex.evaluate(d=>d.open)))await nwIndex.locator(':scope > summary').click();
  await nwIndex.locator('[data-a0-course-target="a0-nt-nw-unit-c1"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/nager ou danser/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-nw-unit-c1"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-nw-unit-c1');assert.ok(await page.locator('#a0-nt65-ref-nw-c').evaluate(d=>d.open));
  await page.locator('#a0-nt-nw-unit-c1 [data-a0-local-term="Rythme"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Nietzsche contre Wagner/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const nwDepth=page.locator('#a0-nt-nw-deep-rythme');assert.equal(await nwDepth.locator(':scope > summary button').count(),0);if(!(await nwDepth.evaluate(d=>d.open)))await nwDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-nw-deep-rythme').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-nw-unit-c1 [data-a0-np-focus="a0-nt-h2-o-119"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-h2-o-119"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-humain'&&!!document.getElementById('a0-nt-h2-o-119'));
  await page.locator('#a0-nt-h2-o-119 [data-a0-np-focus="a0-nt-nw-unit-c1"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-nw-unit-c1"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-contre-wagner'&&!!document.getElementById('a0-nt-nw-unit-c1'));
  await page.evaluate(()=>go('author-nietzsche'));await page.locator('#a0-nt-tr-corpus').waitFor();{const corpus=page.locator('#a0-nietzsche-corpus-registre');if(!(await corpus.evaluate(d=>d.open)))await corpus.locator(':scope > summary').click();}
  await page.locator('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-dithyrambes"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-dd-reading"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-dithyrambes'&&!!document.getElementById('a0-nt-dd-reading'));
  assert.equal(await page.locator('[data-nt-dd-unit]').count(),28);assert.equal(await page.locator('[data-nt-dd-book]').count(),9);assert.equal(await page.locator('#a0-nt-dd-concordance tbody tr').count(),4);
  assert.equal(await page.locator('[data-nt66-reading]').count(),9);assert.equal(await page.locator('[data-nt66-reference][open]').count(),0);assert.equal(await page.locator('[data-nt66-motif] [data-a0-course-target]').count(),12);
  const ddFold=page.locator('#a0-nt66-ref-a');await ddFold.locator(':scope > summary').click();assert.ok(await ddFold.evaluate(d=>d.open));await ddFold.locator(':scope > [data-a0-close]').click();assert.ok(!(await ddFold.evaluate(d=>d.open)));
  const ddMap=page.locator('#a0-map-shell');if(!(await ddMap.evaluate(d=>d.open)))await ddMap.locator(':scope > summary').click();
  const ddIndex=page.locator('#a0-nt-dd-index');if(!(await ddIndex.evaluate(d=>d.open)))await ddIndex.locator(':scope > summary').click();
  await ddIndex.locator('[data-a0-course-target="a0-nt-dd-unit-g3"]').click();assert.match(await page.locator('#a0-dialog-title').innerText(),/apparition de Dionysos/);
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-dd-unit-g3"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-dd-unit-g3');assert.ok(await page.locator('#a0-nt66-ref-g').evaluate(d=>d.open));
  await page.locator('#a0-nt-dd-unit-g3 [data-a0-local-term="Labyrinthe"]').click();assert.match(await page.locator('#a0-dialog .a0-context-label').innerText(),/Nietzsche — Dithyrambes de Dionysos/i);await page.locator('#a0-dialog [data-a0-close-dialog]').click();
  const ddDepth=page.locator('#a0-nt-dd-deep-labyrinthe');assert.equal(await ddDepth.locator(':scope > summary button').count(),0);if(!(await ddDepth.evaluate(d=>d.open)))await ddDepth.locator(':scope > summary').click();await page.waitForFunction(()=>document.getElementById('a0-nt-dd-deep-labyrinthe').open);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.setViewportSize({width:844,height:390});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a0-nt-dd-unit-g3 [data-a0-np-focus="a0-nt-za-unit-u7"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-za-unit-u7"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-zarathoustra'&&!!document.getElementById('a0-nt-za-unit-u7'));
  await page.locator('#a0-nt-za-unit-u7 [data-a0-np-focus="a0-nt-dd-unit-g3"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-dd-unit-g3"]').click();await page.waitForFunction(()=>location.hash==='#/work-nietzsche-dithyrambes'&&!!document.getElementById('a0-nt-dd-unit-g3'));
  await page.locator('[data-nt66-motif="3"] [data-a0-course-target="a0-nt-dd-unit-f3"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-nt-dd-unit-f3"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-nt-dd-unit-f3');assert.ok(await page.locator('#a0-nt66-ref-f').evaluate(d=>d.open));
  // V11.66.91: the DA APP reading coexists with the original 276 movements and their links.
  const drContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  try{
   const dr=await drContext.newPage();dr.on('pageerror',e=>errors.push(e.message));
   await dr.goto(BASE);await dr.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66');
   await dr.evaluate(()=>go('work-dr'));await dr.waitForSelector('#a0-dr-reading');
   assert.deepEqual(await dr.locator('[data-dr-da-chapter]').evaluateAll(ns=>ns.map(n=>n.dataset.drDaChapter)),['preface','intro','one','two','three','four','five','conclusion']);
   assert.equal(await dr.locator('[data-dr-da-prose]>p').count(),41);
   assert.equal(await dr.locator('[data-dr-da-apparatus][open],[data-dr-da-archive-item][open]').count(),0);
   assert.equal(await dr.locator('[data-dr-da-chapter]>details[data-dr-da-apparatus]').count(),7);
   assert.equal(await dr.locator('[data-a1-dr-opening-unit],[data-a1-dr-one-unit],[data-a1-dr-two-unit],[data-a1-dr-three-unit],[data-a1-dr-four-unit],[data-a1-dr-five-unit],[data-a1-dr-conclusion-unit]').count(),276);
   assert.equal(await dr.locator('[data-a1-dr-opening-lab],[data-a1-dr-one-lab],[data-a1-dr-two-lab],[data-a1-dr-three-lab],[data-a1-dr-four-lab],[data-a1-dr-five-lab],[data-a1-dr-conclusion-lab]').count(),73);
   assert.equal(await dr.locator('[data-a1-dr-network-page]').count(),58);assert.equal(await dr.locator('[data-a1-dr-network] [data-a1-dr-dest]').count(),165);
   assert.equal(await dr.locator('#a1-lock-work-dr tbody tr').count(),9);
   assert.ok(await dr.locator('[data-dr-da-chapter] [data-a0-context-regime="Différence et répétition"]').count()>15);
   const drMap=dr.locator('#a0-map-shell');if(!(await drMap.evaluate(n=>n.open)))await drMap.locator(':scope > summary').click();
   assert.equal(await drMap.locator('[data-a0-course-target^="a0-dr-"]').count(),9);
   await drMap.locator('[data-a0-course-target="a0-dr-four"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-dr-four"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-dr-four');

   const drLocal=dr.locator('#a0-dr-fold-four');assert.equal(await drLocal.evaluate(n=>n.open),false);
   await drLocal.locator(':scope > summary').click();assert.ok(await dr.locator('#a1-dr-four').isVisible());
   await drLocal.locator(':scope > [data-a0-close]').click();assert.equal(await drLocal.evaluate(n=>n.open),false);
   const drTerms=dr.locator('#a0-dr-terms-four');await drTerms.locator(':scope > summary').click();
   await drTerms.locator('[data-a0-local-term="Virtuel"]').click();assert.match(await dr.locator('#a0-dialog .a0-context-label').innerText(),/Différence et répétition/i);await dr.locator('#a0-dialog [data-a0-close-dialog]').click();
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'DR overflow '+w)}
   await dr.locator('#a0-dr-index > summary').click();await dr.locator('#a0-dr-index [data-a0-course-target="a0-dr-two"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-dr-two"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-dr-two');
   await dr.locator('.a0-returnbar button').click();assert.ok(await dr.locator('#a0-dr-index').evaluate(d=>d.open));
   const concordance=dr.locator('#a0-dr-concordance');assert.equal(await concordance.evaluate(n=>n.open),false);
   await concordance.locator(':scope > summary').click();assert.equal(await concordance.locator('[data-dr-da-depth]').count(),6);assert.equal(await concordance.locator('[data-dr-da-depth] p').count(),18);
   await concordance.locator('[data-dr-da-depth="four"] [data-a0-jump="a0-maimon-x-dr4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-maimon-x-dr4');
   // The existing 165 historical destinations keep their precise target while offering the new reading.
   await dr.evaluate(()=>go('author-maimon'));const historicalDR=dr.locator('#a1-dr-back-four-author-maimon [data-a1-dr-dest="work-dr"]');await historicalDR.waitFor({state:'attached'});
   await historicalDR.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   assert.equal(await historicalDR.getAttribute('data-dr-da-bridge'),'a0-dr-four');assert.equal(await historicalDR.getAttribute('data-a1-dr-focus'),'a1-dr-four');
   await historicalDR.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-dr-four"]').count(),1);assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-dr-four"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-dr-four"]').click();await dr.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a0-dr-four');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Virtuel');await dr.locator('#a0-filter').selectOption('Différence et répétition');
   await dr.locator('[data-a0-term="Virtuel"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-dr-da-gloss="Virtuel"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-dr-four"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-dr-four');

   await dr.evaluate(()=>go('work-lds'));await dr.waitForSelector('#a0-lds-reading');
   assert.equal(await dr.locator('[data-lds-da-block]').count(),8);assert.equal(await dr.locator('[data-lds-da-series]').count(),40);assert.equal(await dr.locator('[data-lds-da-prose]>p').count(),40);
   assert.equal(await dr.locator('[data-lds-da-apparatus]').count(),40);assert.equal(await dr.locator('[data-lds-da-apparatus][open],[data-lds-da-archive][open]').count(),0);
   assert.equal(await dr.locator('[data-a1-lds-panel-body]').count(),39);assert.equal(await dr.locator('[data-a1-lds-depth-unit]').count(),812);
   assert.equal(await dr.locator('[data-a1-lds-depth-lab]').count(),210);assert.equal(await dr.locator('[data-a1-lds-depth-table]').count(),130);
   assert.equal(await dr.locator('[data-a1-lds-related]').count(),488);assert.equal(await dr.locator('[data-a1-lds-gloss]').count(),451);
   const ldsMap=dr.locator('#a0-map-shell');if(!(await ldsMap.evaluate(n=>n.open)))await ldsMap.locator(':scope > summary').click();assert.equal(await ldsMap.locator('[data-a0-course-target^="a0-lds-block-"]').count(),8);
   await ldsMap.locator('[data-a0-course-target="a0-lds-block-d"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lds-block-d"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-lds-block-d');
   const ldsFold=dr.locator('#a0-lds-fold-15');await ldsFold.locator(':scope > summary').click();assert.ok(await dr.locator('#a1-lds-depth-15').isVisible());await ldsFold.locator(':scope > [data-a0-close]').click();assert.equal(await ldsFold.evaluate(n=>n.open),false);
   const ldsPlan=dr.locator('#a0-lds-index');if(!(await ldsPlan.evaluate(n=>n.open)))await ldsPlan.locator(':scope > summary').click();await ldsPlan.locator('[data-a0-course-target="a0-lds-series-A5"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lds-series-A5"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-lds-series-A5');
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'LDS overflow '+w)}
   const ldsComments=dr.locator('#a0-lds-concordance');assert.equal(await ldsComments.evaluate(n=>n.open),false);
   await ldsComments.locator(':scope > summary').click();assert.equal(await ldsComments.locator('[data-lds-da-depth]').count(),7);assert.equal(await ldsComments.locator('[data-lds-da-depth] p').count(),21);
   await ldsComments.locator('[data-lds-da-depth="genese"] [data-a0-jump="a0-su-x-lds"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-su-x-lds');
   await dr.evaluate(()=>go('route-sense-event'));const ldsBack=dr.locator('#a1-lds-back-21-route-sense-event [data-a1-lds-dest="work-lds"]');await ldsBack.waitFor({state:'attached'});
   await ldsBack.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   assert.equal(await ldsBack.getAttribute('data-a1-lds-focus'),'a1-lds-depth-21');assert.equal(await ldsBack.getAttribute('data-lds-da-bridge'),'a0-lds-series-21');
   await ldsBack.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lds-series-21"]').count(),1);assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-lds-depth-21"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lds-series-21"]').click();await dr.waitForFunction(()=>location.hash==='#/work-lds'&&document.activeElement?.id==='a0-lds-series-21');
   assert.equal(await dr.locator('#a0-lds-fold-21').evaluate(n=>n.open),false);
   const ldsPath=dr.locator('[data-a1-lds-cross-path="temps"] [data-a1-lds-target="a1-lds-depth-22"]');await ldsPath.waitFor({state:'attached'});
   await ldsPath.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   await ldsPath.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lds-series-22"]').count(),1);assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-lds-depth-22"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a1-lds-depth-22"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a1-lds-depth-22');assert.ok(await dr.locator('#a0-lds-fold-22').evaluate(n=>n.open));
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Fêlure');await dr.locator('#a0-filter').selectOption('Logique du sens');
   await dr.locator('[data-a0-term="Fêlure"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-lds-da-gloss="Fêlure"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lds-series-22"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-lds-series-22');
   await dr.evaluate(()=>go('work-ao'));await dr.waitForSelector('#a0-ao-reading');
   assert.equal(await dr.locator('[data-ao-da-chapter]').count(),5);assert.equal(await dr.locator('[data-ao-da-passage]').count(),32);assert.equal(await dr.locator('[data-ao-da-prose]>p').count(),32);
   assert.equal(await dr.locator('[data-ao-da-apparatus]').count(),32);assert.equal(await dr.locator('[data-ao-da-apparatus][open]').count(),0);
   assert.equal(await dr.locator('[data-ao-da-chapter-map]').count(),4);assert.equal(await dr.locator('[data-a1-ao-unit]').count(),1104);assert.equal(await dr.locator('[data-a1-ao-lab]').count(),407);
   assert.equal(await dr.locator('[data-a1-ao-depth] [data-a1-lds-depth-table]').count(),232);assert.equal(await dr.locator('[data-a1-ao-gloss]').count(),846);assert.equal(await dr.locator('[data-a1-ao-depth] [data-a1-ao-focus^="a1-ao-back-"]').count(),781);
   const aoMap=dr.locator('#a0-map-shell');if(!(await aoMap.evaluate(n=>n.open)))await aoMap.locator(':scope > summary').click();assert.equal(await aoMap.locator('[data-a0-course-target^="a0-ao-passage-"]').count(),6);
   await aoMap.locator('[data-a0-course-target="a0-ao-passage-III9"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-passage-III9"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-ao-passage-III9');
   const aoFold=dr.locator('#a0-ao-fold-III9');assert.equal(await aoFold.evaluate(n=>n.open),false);await aoFold.locator(':scope > summary').click();
   assert.ok(await dr.locator('#a1-ao-depth-III9').isVisible());await aoFold.locator(':scope > [data-a0-close]').click();assert.equal(await aoFold.evaluate(n=>n.open),false);
   const aoPlan=dr.locator('#a0-ao-index');if(!(await aoPlan.evaluate(n=>n.open)))await aoPlan.locator(':scope > summary').click();await aoPlan.locator('[data-a0-course-target="a0-ao-passage-A"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-passage-A"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-ao-passage-A');
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'AO overflow '+w)}
   const aoComments=dr.locator('#a0-ao-concordance');assert.equal(await aoComments.evaluate(n=>n.open),false);
   await aoComments.locator(':scope > summary').click();assert.equal(await aoComments.locator('[data-ao-da-depth]').count(),8);assert.equal(await aoComments.locator('[data-ao-da-depth] p').count(),24);
   await aoComments.locator('[data-ao-da-depth="critique"] [data-a0-jump="a1-ao-depth-II6"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II6');
   await aoComments.locator('[data-ao-da-marx-passage="production"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-original-marx-introduction-ii-a-besoin"]').click();await dr.waitForFunction(()=>location.hash==='#/author-marx'&&document.activeElement?.id==='a0-original-marx-introduction-ii-a-besoin');
   const aoMarxGroup=dr.locator('#a0-original-marx-capital-i-support [data-ao-da-marx-bridge][data-a0-np-focus="a0-de-x-ao-production"]');await aoMarxGroup.waitFor({state:'attached'});
   await aoMarxGroup.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   assert.equal(await dr.locator('[data-ao-da-marx-bridge]').count(),15);await aoMarxGroup.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-part-III"]').count(),1);assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-de-x-ao-production"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-part-III"]').click();await dr.waitForFunction(()=>location.hash==='#/work-ao'&&document.activeElement?.id==='a0-ao-part-III');
   await dr.evaluate(()=>go('author-marx'));const aoBack=dr.locator('#a1-ao-back-I1-author-marx [data-a1-ao-dest="work-ao"]');await aoBack.waitFor({state:'attached'});
   await aoBack.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
   assert.equal(await aoBack.getAttribute('data-a1-ao-focus'),'a1-ao-depth-I1');assert.equal(await aoBack.getAttribute('data-ao-da-bridge'),'a0-ao-passage-I1');
   await aoBack.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-passage-I1"]').count(),1);assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-ao-depth-I1"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-passage-I1"]').click();await dr.waitForFunction(()=>location.hash==='#/work-ao'&&document.activeElement?.id==='a0-ao-passage-I1');
   assert.equal(await dr.locator('#a0-ao-fold-I1').evaluate(n=>n.open),false);
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Axiomatique');await dr.locator('#a0-filter').selectOption('L’Anti-Œdipe');
   await dr.locator('[data-a0-term="Axiomatique"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-ao-da-gloss="Axiomatique"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ao-passage-III9"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-ao-passage-III9');
   await dr.evaluate(()=>go('work-mp'));await dr.waitForSelector('#a0-mp-reading');
   assert.equal(await dr.locator('[data-mp-da-plateau]').count(),16);assert.equal(await dr.locator('[data-mp-da-prose]>p').count(),32);
   assert.equal(await dr.locator('[data-mp-da-apparatus]').count(),16);assert.equal(await dr.locator('[data-mp-da-apparatus][open]').count(),0);
   assert.equal(await dr.locator('[data-a1-mp-unit]').count(),806);assert.equal(await dr.locator('[data-a1-mp-lab]').count(),163);
   assert.equal(await dr.locator('[data-a1-mp-depth] [data-a1-lds-depth-table]').count(),103);
   const mpMap=dr.locator('#a0-map-shell');if(!(await mpMap.evaluate(n=>n.open)))await mpMap.locator(':scope > summary').click();assert.equal(await mpMap.locator('[data-a0-course-target^="a0-mp-plateau-"]').count(),20);
   await mpMap.locator('[data-a0-course-target="a0-mp-plateau-6"]').first().click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-6"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-mp-plateau-6');
   const mpFold=dr.locator('#a0-mp-fold-6');assert.equal(await mpFold.evaluate(n=>n.open),false);await mpFold.locator(':scope > summary').click();assert.ok(await dr.locator('#a1-mp-depth-6').isVisible());await mpFold.locator(':scope > [data-a0-close]').click();
   const mpPaths=dr.locator('#a0-mp-paths');await mpPaths.locator(':scope > summary').click();
   const mpPath=mpPaths.locator('[data-a1-mp-path="0"]');await mpPath.locator(':scope > summary').click();const mpFirst=mpPath.locator('[data-a0-course-target]').first();const mpTarget=await mpFirst.getAttribute('data-a0-course-target');await mpFirst.click();await dr.locator('#a0-dialog [data-a0-confirm-target="'+mpTarget+'"]').click();await dr.waitForFunction(id=>document.activeElement?.id===id,mpTarget);
   const mpPlan=dr.locator('#a0-mp-index');if(!(await mpPlan.evaluate(n=>n.open)))await mpPlan.locator(':scope > summary').click();await mpPlan.locator('[data-a0-course-target="a0-mp-plateau-15"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-15"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-mp-plateau-15');
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'MP overflow '+w)}
   const mpConcordance=dr.locator('#a0-mp-concordance');assert.equal(await mpConcordance.evaluate(n=>n.open),false);
   await mpConcordance.locator(':scope > summary').click();assert.equal(await mpConcordance.locator('[data-mp-da-comparison]').count(),9);assert.equal(await mpConcordance.locator('[data-mp-da-comparison] p').count(),18);
   await mpConcordance.locator('[data-mp-da-comparison-link="capture"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-original-marx-capital-i-ch27-enclosures"]').click();await dr.waitForFunction(()=>location.hash==='#/author-marx'&&document.activeElement?.id==='a0-original-marx-capital-i-ch27-enclosures');
   const mpBack=dr.locator('#a1-mp-back-13-author-marx [data-a1-mp-dest="work-mp"]');await mpBack.waitFor({state:'attached'});
   await mpBack.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await mpBack.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-mp-depth-13"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-13"]').click();await dr.waitForFunction(()=>location.hash==='#/work-mp'&&document.activeElement?.id==='a0-mp-plateau-13');
   assert.equal(await dr.locator('#a0-mp-fold-13').evaluate(n=>n.open),false);
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Axiomatique');await dr.locator('#a0-filter').selectOption('Mille Plateaux');
   await dr.locator('[data-a0-term="Axiomatique"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-mp-da-gloss="Axiomatique"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mp-plateau-13"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-mp-plateau-13');
   await dr.evaluate(()=>go('work-proust'));await dr.waitForSelector('#a0-proust-reading');
   assert.equal(await dr.locator('[data-proust-da-part]').count(),3);assert.equal(await dr.locator('[data-proust-da-passage]').count(),15);assert.equal(await dr.locator('[data-proust-da-prose]>p').count(),44);
   assert.equal(await dr.locator('[data-proust-da-apparatus]').count(),15);assert.equal(await dr.locator('[data-proust-da-apparatus][open]').count(),0);
   assert.equal(await dr.locator('[data-a1-proust-unit]').count(),287);assert.equal(await dr.locator('[data-a1-proust-lab]').count(),112);assert.equal(await dr.locator('[data-a1-proust-depth] [data-a1-lds-depth-table]').count(),69);
   const psMap=dr.locator('#a0-map-shell');if(!(await psMap.evaluate(n=>n.open)))await psMap.locator(':scope > summary').click();assert.equal(await psMap.locator('[data-a0-course-target^="a0-proust-passage-"]').count(),8);
   await psMap.locator('[data-a0-course-target="a0-proust-passage-I7"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-proust-passage-I7"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-proust-passage-I7');
   const psFold=dr.locator('#a0-proust-fold-I7');assert.equal(await psFold.evaluate(n=>n.open),false);await psFold.locator(':scope > summary').click();assert.ok(await dr.locator('#a1-proust-depth-I7').isVisible());await psFold.locator(':scope > [data-a0-close]').click();
   const psThemes=dr.locator('#a0-proust-themes');await psThemes.locator(':scope > summary').click();const psTheme=psThemes.locator('[data-a1-proust-theme="4"]');await psTheme.locator(':scope > summary').click();await psTheme.locator('[data-a0-course-target="a0-proust-passage-II4"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-proust-passage-II4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-proust-passage-II4');
   const psPlan=dr.locator('#a0-proust-index');if(!(await psPlan.evaluate(n=>n.open)))await psPlan.locator(':scope > summary').click();await psPlan.locator('[data-a0-course-target="a0-proust-passage-IIC"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-proust-passage-IIC"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-proust-passage-IIC');assert.equal(await dr.locator('#a0-proust-fold-IIC').evaluate(n=>n.open),false);
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Proust overflow '+w)}
   const psConcordance=dr.locator('#a0-proust-concordance');assert.equal(await psConcordance.evaluate(n=>n.open),false);
   await psConcordance.locator(':scope > summary').click();assert.equal(await psConcordance.locator('[data-proust-da-comparison]').count(),6);assert.equal(await psConcordance.locator('[data-proust-da-comparison] p').count(),12);
   await psConcordance.locator('[data-proust-da-comparison-link="memoire"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-proust-back-I5-work-bergson"]').click();await dr.waitForFunction(()=>location.hash==='#/work-bergson'&&document.activeElement?.id==='a1-proust-back-I5-work-bergson');
   const psBack=dr.locator('#a1-proust-back-I5-work-bergson [data-a1-proust-dest="work-proust"]');await psBack.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-proust-depth-I5"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-proust-passage-I5"]').click();await dr.waitForFunction(()=>location.hash==='#/work-proust'&&document.activeElement?.id==='a0-proust-passage-I5');assert.equal(await dr.locator('#a0-proust-fold-I5').evaluate(n=>n.open),false);
   await dr.evaluate(()=>go('route-art-sensation-creation'));const psV11=dr.locator('[data-proust-da-v11="a0-ar-x-ps-art"]').first();await psV11.waitFor({state:'attached'});await psV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await psV11.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-proust-passage-I4"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ar-x-ps-art"]').click();await dr.waitForFunction(()=>location.hash==='#/work-proust'&&document.activeElement?.id==='a0-ar-x-ps-art');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Machine littéraire');await dr.locator('#a0-filter').selectOption('Proust et les signes');
   await dr.locator('[data-a0-term="Machine littéraire"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-proust-da-gloss="Machine littéraire"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-proust-passage-II5"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-proust-passage-II5');
   await dr.evaluate(()=>go('work-kafka'));await dr.waitForSelector('#a0-kafka-reading');
   assert.equal(await dr.locator('[data-kafka-da-chapter]').count(),9);assert.equal(await dr.locator('[data-kafka-da-prose]>p').count(),36);
   assert.equal(await dr.locator('[data-kafka-da-apparatus]').count(),9);assert.equal(await dr.locator('[data-kafka-da-apparatus][open]').count(),0);
   assert.equal(await dr.locator('[data-a1-kafka-unit]').count(),349);assert.equal(await dr.locator('[data-a1-kafka-lab]').count(),112);assert.equal(await dr.locator('[data-a1-kafka-depth] [data-a1-lds-depth-table]').count(),54);
   const kMap=dr.locator('#a0-map-shell');if(!(await kMap.evaluate(n=>n.open)))await kMap.locator(':scope > summary').click();assert.equal(await kMap.locator('[data-a0-course-target^="a0-kafka-chapter-"]').count(),10);
   await kMap.locator('[data-a0-course-target="a0-kafka-chapter-3"]').first().click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-kafka-chapter-3"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-kafka-chapter-3');
   const kFold=dr.locator('#a0-kafka-fold-3');assert.equal(await kFold.evaluate(n=>n.open),false);await kFold.locator(':scope > summary').click();assert.ok(await dr.locator('#a1-kafka-depth-3').isVisible());await kFold.locator(':scope > [data-a0-close]').click();
   const kPaths=dr.locator('#a0-kafka-paths');await kPaths.locator(':scope > summary').click();const kPath=kPaths.locator('[data-a1-kafka-path="4"]');await kPath.locator(':scope > summary').click();await kPath.locator('[data-a0-course-target="a0-kafka-chapter-5"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-kafka-chapter-5"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-kafka-chapter-5');
   const kPlan=dr.locator('#a0-kafka-index');if(!(await kPlan.evaluate(n=>n.open)))await kPlan.locator(':scope > summary').click();await kPlan.locator('[data-a0-course-target="a0-kafka-chapter-9"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-kafka-chapter-9"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-kafka-chapter-9');assert.equal(await dr.locator('#a0-kafka-fold-9').evaluate(n=>n.open),false);
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Kafka overflow '+w)}
   const kConcordance=dr.locator('#a0-kafka-concordance');assert.equal(await kConcordance.evaluate(n=>n.open),false);
   await kConcordance.locator(':scope > summary').click();assert.equal(await kConcordance.locator('[data-kafka-da-comparison]').count(),8);assert.equal(await kConcordance.locator('[data-kafka-da-comparison] p').count(),16);
   await kConcordance.locator('[data-kafka-da-comparison-link="temps"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-kafka-back-8-work-bergson"]').click();await dr.waitForFunction(()=>location.hash==='#/work-bergson'&&document.activeElement?.id==='a1-kafka-back-8-work-bergson');
   const kBack=dr.locator('#a1-kafka-back-8-work-bergson [data-a1-kafka-dest="work-kafka"]');await kBack.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-kafka-depth-8"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-kafka-chapter-8"]').click();await dr.waitForFunction(()=>location.hash==='#/work-kafka'&&document.activeElement?.id==='a0-kafka-chapter-8');assert.equal(await dr.locator('#a0-kafka-fold-8').evaluate(n=>n.open),false);
   await dr.evaluate(()=>go('route-law'));const kV11=dr.locator('[data-kafka-da-v11="a0-lo-x-kafka"]').first();await kV11.waitFor({state:'attached'});await kV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await kV11.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-kafka-chapter-5"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lo-x-kafka"]').click();await dr.waitForFunction(()=>location.hash==='#/work-kafka'&&document.activeElement?.id==='a0-lo-x-kafka');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Littérature mineure');await dr.locator('#a0-filter').selectOption('Kafka. Pour une littérature mineure');
   await dr.locator('[data-a0-term="Littérature mineure"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-kafka-da-gloss="Littérature mineure"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-kafka-chapter-3"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-kafka-chapter-3');
   await dr.evaluate(()=>go('work-qlp'));await dr.waitForSelector('#a0-qlp-reading');
   assert.equal(await dr.locator('[data-qlp-da-chapter]').count(),9);assert.equal(await dr.locator('[data-qlp-da-prose]>p').count(),45);
   assert.equal(await dr.locator('[data-qlp-da-apparatus]').count(),9);assert.equal(await dr.locator('[data-qlp-da-apparatus][open]').count(),0);
   assert.equal(await dr.locator('[data-a1-qlp-unit]').count(),794);assert.equal(await dr.locator('[data-a1-qlp-lab]').count(),162);assert.equal(await dr.locator('[data-a1-qlp-depth] [data-a1-lds-depth-table]').count(),95);
   const qMap=dr.locator('#a0-map-shell');if(!(await qMap.evaluate(n=>n.open)))await qMap.locator(':scope > summary').click();assert.equal(await qMap.locator('td .a0-map-title[data-a0-course-target^="a0-qlp-chapter-"]').count(),8);
   await qMap.locator('[data-a0-course-target="a0-qlp-chapter-2"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-2"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-qlp-chapter-2');
   const qFold=dr.locator('#a0-qlp-fold-2');assert.equal(await qFold.evaluate(n=>n.open),false);await qFold.locator(':scope > summary').click();assert.ok(await dr.locator('#a1-qlp-depth-2').isVisible());await qFold.locator(':scope > [data-a0-close]').click();
   const qPaths=dr.locator('#a0-qlp-paths');await qPaths.locator(':scope > summary').click();assert.equal(await qPaths.locator('[data-a0-course-target]').count(),17);const qPath=qPaths.locator('[data-qlp-da-path="3"]');await qPath.locator('[data-a0-course-target="a0-qlp-chapter-7"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-7"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-qlp-chapter-7');
   const qPlan=dr.locator('#a0-qlp-index');if(!(await qPlan.evaluate(n=>n.open)))await qPlan.locator(':scope > summary').click();await qPlan.locator('[data-a0-course-target="a0-qlp-chapter-8"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-8"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-qlp-chapter-8');assert.equal(await dr.locator('#a0-qlp-fold-8').evaluate(n=>n.open),false);
   for(const [w,h] of [[320,844],[390,844],[844,390],[1280,900]]){await dr.setViewportSize({width:w,height:h});assert.ok(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'QLP overflow '+w)}
   const qConcordance=dr.locator('#a0-qlp-concordance');assert.equal(await qConcordance.evaluate(n=>n.open),false);
   await qConcordance.locator(':scope > summary').click();assert.equal(await qConcordance.locator('[data-qlp-da-comparison]').count(),10);assert.equal(await qConcordance.locator('[data-qlp-da-comparison] p').count(),20);
   await qConcordance.locator('[data-qlp-da-comparison-link="bergson"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-qlp-back-1-work-bergson"]').click();await dr.waitForFunction(()=>location.hash==='#/work-bergson'&&document.activeElement?.id==='a1-qlp-back-1-work-bergson');
   const qBack=dr.locator('#a1-qlp-back-1-work-bergson [data-a1-qlp-dest="work-qlp"]');await qBack.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-qlp-depth-1"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-1"]').click();await dr.waitForFunction(()=>location.hash==='#/work-qlp'&&document.activeElement?.id==='a0-qlp-chapter-1');assert.equal(await dr.locator('#a0-qlp-fold-1').evaluate(n=>n.open),false);
   await dr.evaluate(()=>go('author-whitehead'));const qV11=dr.locator('[data-qlp-da-v11="a0-whx-qlp"]').first();await qV11.waitFor({state:'attached'});await qV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await qV11.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-8"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-whx-qlp"]').click();await dr.waitForFunction(()=>location.hash==='#/work-qlp'&&document.activeElement?.id==='a0-whx-qlp');
   await dr.evaluate(()=>go('work-kafka'));const qHarm=dr.locator('#a1-qlp-harm-back-work-kafka [data-a1-qlp-harm-focus="a1-qlp-depth-7"]');await qHarm.waitFor({state:'attached'});await qHarm.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await qHarm.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-qlp-depth-7"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-7"]').click();await dr.waitForFunction(()=>location.hash==='#/work-qlp'&&document.activeElement?.id==='a0-qlp-chapter-7');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Fonctif');await dr.locator('#a0-filter').selectOption('Qu’est-ce que la philosophie ?');
   await dr.locator('[data-a0-term="Fonctif"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-qlp-da-gloss="Fonctif"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-qlp-chapter-5"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-qlp-chapter-5');


   await dr.evaluate(()=>go('work-masoch'));await dr.waitForSelector('#a0-mas-reading');
   assert.equal(await dr.locator('[data-mas-da-chapter]').count(),12);assert.equal(await dr.locator('[data-mas-da-prose]>p').count(),48);
   assert.equal(await dr.locator('[data-mas-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-mas-unit]').count(),350);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-masoch [data-a0-course-target="a0-mas-chapter-8"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mas-chapter-8"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-mas-chapter-8');
   await dr.locator('#a0-mas-fold-8 > summary').click();assert.equal(await dr.locator('#a0-mas-fold-8 #a1-mas-depth-8').isVisible(),true);await dr.locator('#a0-mas-fold-8 > summary').click();
   await dr.locator('#a0-mas-paths > summary').click();await dr.locator('[data-mas-da-path="3"] > summary').click();
   await dr.locator('[data-mas-da-path="3"] [data-a0-course-target="a0-mas-chapter-9"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mas-chapter-9"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-mas-chapter-9');
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   const mConcordance=dr.locator('#a0-mas-concordance');await mConcordance.locator(':scope > summary').click();assert.equal(await mConcordance.locator('[data-mas-da-comparison]').count(),12);
   await mConcordance.locator('[data-mas-da-comparison-link="kant"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-mas-back-8-work-kant"]').click();await dr.waitForFunction(()=>location.hash==='#/work-kant'&&document.activeElement?.id==='a1-mas-back-8-work-kant');
   await dr.locator('#a1-mas-back-8-work-kant [data-a1-mas-dest="work-masoch"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-mas-depth-8"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mas-chapter-8"]').click();await dr.waitForFunction(()=>location.hash==='#/work-masoch'&&document.activeElement?.id==='a0-mas-chapter-8');
   await dr.evaluate(()=>go('route-law'));const mV11=dr.locator('[data-mas-da-v11="a0-lo-x-mas"]').first();await mV11.waitFor({state:'attached'});await mV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await mV11.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mas-chapter-8"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-lo-x-mas"]').click();await dr.waitForFunction(()=>location.hash==='#/work-masoch'&&document.activeElement?.id==='a0-lo-x-mas');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Ironie / humour (Masoch)');await dr.locator('#a0-filter').selectOption('Présentation de Sacher-Masoch');
   await dr.locator('[data-a0-term="Ironie / humour (Masoch)"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-mas-da-gloss="Ironie / humour (Masoch)"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-mas-chapter-8"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-mas-chapter-8');
   await dr.evaluate(()=>go('work-cc'));await dr.waitForSelector('#a0-cc-reading');
   assert.equal(await dr.locator('[data-cc-da-chapter]').count(),18);assert.equal(await dr.locator('[data-cc-da-prose]>p').count(),72);
   assert.equal(await dr.locator('[data-cc-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-cc-unit]').count(),993);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-cc [data-cc-da-map-group="4"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-cc-chapter-"]').count(),5);
   await dr.locator('#a0-dialog [data-a0-jump="a0-cc-chapter-17"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cc-chapter-17');
   await dr.locator('#a0-cc-fold-17 > summary').click();assert.equal(await dr.locator('#a0-cc-fold-17 #a1-cc-depth-17').isVisible(),true);await dr.locator('#a0-cc-fold-17 > summary').click();
   await dr.locator('#a0-cc-paths > summary').click();await dr.locator('[data-cc-da-path="2"] > summary').click();
   await dr.locator('[data-cc-da-path="2"] [data-a0-course-target="a0-cc-chapter-10"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cc-chapter-10"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cc-chapter-10');
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   const ccConcordance=dr.locator('#a0-cc-concordance');await ccConcordance.locator(':scope > summary').click();assert.equal(await ccConcordance.locator('[data-cc-da-comparison]').count(),18);
   await ccConcordance.locator('[data-cc-da-comparison-link="ethiques"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-cc-back-17-work-spinoza"]').click();await dr.waitForFunction(()=>location.hash==='#/work-spinoza'&&document.activeElement?.id==='a1-cc-back-17-work-spinoza');
   await dr.locator('#a1-cc-back-17-work-spinoza [data-a1-cc-dest="work-cc"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-cc-depth-17"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cc-chapter-17"]').click();await dr.waitForFunction(()=>location.hash==='#/work-cc'&&document.activeElement?.id==='a0-cc-chapter-17');
   await dr.evaluate(()=>go('route-body-affects'));const ccV11=dr.locator('[data-cc-da-v11="a0-af-x-cc"]').first();await ccV11.waitFor({state:'attached'});await ccV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await ccV11.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cc-chapter-15"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-af-x-cc"]').click();await dr.waitForFunction(()=>location.hash==='#/work-cc'&&document.activeElement?.id==='a0-af-x-cc');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Trois Éthiques (CC)');await dr.locator('#a0-filter').selectOption('Critique et clinique');
   await dr.locator('[data-a0-term="Trois Éthiques (CC)"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-cc-da-gloss="Trois Éthiques (CC)"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cc-chapter-17"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cc-chapter-17');
   await dr.evaluate(()=>go('work-foucault'));await dr.waitForSelector('#a0-fou-reading');
   assert.equal(await dr.locator('[data-fou-da-chapter]').count(),6);assert.equal(await dr.locator('[data-fou-da-prose]>p').count(),36);
   assert.equal(await dr.locator('[data-fou-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-foucault-unit]').count(),229);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-foucault [data-a0-course-target="a0-fou-chapter-3"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-fou-chapter-3"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-fou-chapter-3');
   await dr.locator('#a0-fou-fold-3 > summary').click();assert.equal(await dr.locator('#a0-fou-fold-3 #a1-foucault-depth-3').isVisible(),true);await dr.locator('#a0-fou-fold-3 > summary').click();
   await dr.locator('#a0-fou-index > summary').click();await dr.locator('#a0-fou-index [data-a0-course-target="a0-fou-chapter-5"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-fou-chapter-5"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-fou-chapter-5');
   await dr.locator('#a0-fou-comparison > summary').click();assert.equal(await dr.locator('#a0-fou-comparison #a1-fh-work-F').isVisible(),true);await dr.locator('#a0-fou-comparison > summary').click();
   const fouConcordance=dr.locator('#a0-fou-concordance');await fouConcordance.locator(':scope > summary').click();assert.equal(await fouConcordance.locator('[data-fou-da-comparison]').count(),6);
   await fouConcordance.locator('[data-fou-da-comparison-link="pli"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-foucault-back-5-work-pli"]').click();await dr.waitForFunction(()=>location.hash==='#/work-pli'&&document.activeElement?.id==='a1-foucault-back-5-work-pli');
   await dr.locator('#a1-foucault-back-5-work-pli [data-a1-foucault-dest="work-foucault"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-foucault-depth-5"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-fou-chapter-5"]').click();await dr.waitForFunction(()=>location.hash==='#/work-foucault'&&document.activeElement?.id==='a0-fou-chapter-5');
   await dr.evaluate(()=>go('author-foucault'));const fh=dr.locator('#a1-fh-orientation [data-a1-fh-focus="a1-foucault-depth-1"]').first();await fh.waitFor({state:'attached'});await fh.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await fh.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-fou-chapter-1"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a1-foucault-depth-1"]').click();await dr.waitForFunction(()=>location.hash==='#/work-foucault'&&document.activeElement?.id==='a1-foucault-depth-1');
   await dr.evaluate(()=>go('route-body-affects'));const fouV11=dr.locator('[data-fou-da-v11="a0-af-x-foubook"]').first();await fouV11.waitFor({state:'attached'});await fouV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await fouV11.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-fou-chapter-4"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-af-x-foubook"]').click();await dr.waitForFunction(()=>location.hash==='#/work-foucault'&&document.activeElement?.id==='a0-af-x-foubook');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Rareté énonciative');await dr.locator('#a0-filter').selectOption('Foucault');
   await dr.locator('[data-a0-term="Rareté énonciative"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-fou-da-gloss="Rareté énonciative"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-fou-chapter-1"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-fou-chapter-1');

   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   await dr.evaluate(()=>go('work-foucault-archeologie'));await dr.waitForSelector('#a0-arch-reading');
   assert.equal(await dr.locator('[data-arch-da-chapter]').count(),20);assert.equal(await dr.locator('[data-arch-da-prose]>p').count(),80);
   assert.equal(await dr.locator('[data-arch-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-arch-unit]').count(),368);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-foucault-archeologie [data-arch-da-map-group="2"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-arch-chapter-"]').count(),6);
   await dr.locator('#a0-dialog [data-a0-jump="a0-arch-chapter-4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-arch-chapter-4');
   await dr.locator('#a0-arch-fold-4 > summary').click();assert.equal(await dr.locator('#a0-arch-fold-4 #a1-arch-depth-4').isVisible(),true);await dr.locator('#a0-arch-fold-4 > summary').click();
   await dr.locator('#a0-arch-index > summary').click();await dr.locator('#a0-arch-index [data-a0-course-target="a0-arch-chapter-13"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-arch-chapter-13"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-arch-chapter-13');
   await dr.locator('#a0-arch-comparison > summary').click();assert.equal(await dr.locator('#a0-arch-comparison #a1-fh-work-A').isVisible(),true);await dr.locator('#a0-arch-comparison > summary').click();
   const archConcordance=dr.locator('#a0-arch-concordance');await archConcordance.locator(':scope > summary').click();assert.equal(await archConcordance.locator('[data-arch-da-comparison]').count(),6);
   await archConcordance.locator('[data-arch-da-comparison-link="contradiction"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-arch-back-16-author-hegel"]').click();await dr.waitForFunction(()=>location.hash==='#/author-hegel'&&document.activeElement?.id==='a1-arch-back-16-author-hegel');
   await dr.locator('#a1-arch-back-16-author-hegel [data-a1-arch-dest="work-foucault-archeologie"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-arch-depth-16"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-arch-chapter-16"]').click();await dr.waitForFunction(()=>location.hash==='#/work-foucault-archeologie'&&document.activeElement?.id==='a0-arch-chapter-16');
   await dr.evaluate(()=>go('author-foucault'));const archFh=dr.locator('#a1-fh-orientation [data-a1-fh-focus="a1-arch-depth-1"]').first();await archFh.waitFor({state:'attached'});await archFh.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await archFh.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-arch-chapter-1"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a1-arch-depth-1"]').click();await dr.waitForFunction(()=>location.hash==='#/work-foucault-archeologie'&&document.activeElement?.id==='a1-arch-depth-1');
   await dr.evaluate(()=>go('route-language-signs-enunciation'));const archV11=dr.locator('[data-arch-da-v11="a0-la-x-arch"]').first();await archV11.waitFor({state:'attached'});await archV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await archV11.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-arch-chapter-10"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-la-x-arch"]').click();await dr.waitForFunction(()=>location.hash==='#/work-foucault-archeologie'&&document.activeElement?.id==='a0-la-x-arch');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Référentiel (Archéologie)');await dr.locator('#a0-filter').selectOption('L’Archéologie du savoir');
   await dr.locator('[data-a0-term="Référentiel (Archéologie)"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-arch-da-gloss="Référentiel (Archéologie)"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-arch-chapter-10"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-arch-chapter-10');

   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   await dr.evaluate(()=>go('work-pli'));await dr.waitForSelector('#a0-pli-reading');
   assert.equal(await dr.locator('[data-pli-da-chapter]').count(),9);assert.equal(await dr.locator('[data-pli-da-prose]>p').count(),72);
   assert.equal(await dr.locator('[data-pli-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-pli-unit]').count(),538);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-pli [data-pli-da-map-group="5"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-pli-chapter-"]').count(),3);
   await dr.locator('#a0-dialog [data-a0-jump="a0-pli-chapter-6"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-pli-chapter-6');
   await dr.locator('#a0-pli-fold-6 > summary').click();assert.equal(await dr.locator('#a0-pli-fold-6 #a1-pli-depth-6').isVisible(),true);await dr.locator('#a0-pli-fold-6 > summary').click();
   await dr.locator('#a0-pli-index > summary').click();await dr.locator('#a0-pli-index [data-a0-course-target="a0-pli-chapter-7"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-pli-chapter-7"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-pli-chapter-7');
   await dr.locator('#a0-pli-paths > summary').click();await dr.locator('#a0-pli-path-evenement > summary').click();await dr.locator('#a0-pli-path-evenement [data-a0-course-target="a0-pli-chapter-9"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-pli-chapter-9"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-pli-chapter-9');
   const pliConcordance=dr.locator('#a0-pli-concordance');await pliConcordance.locator(':scope > summary').click();assert.equal(await pliConcordance.locator('[data-pli-da-comparison]').count(),9);
   await pliConcordance.locator('[data-pli-da-comparison-link="maimon"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-pli-back-7-author-maimon"]').click();await dr.waitForFunction(()=>location.hash==='#/author-maimon'&&document.activeElement?.id==='a1-pli-back-7-author-maimon');
   await dr.locator('#a1-pli-back-7-author-maimon [data-a1-pli-dest="work-pli"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-pli-depth-7"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-pli-chapter-7"]').click();await dr.waitForFunction(()=>location.hash==='#/work-pli'&&document.activeElement?.id==='a0-pli-chapter-7');
   await dr.evaluate(()=>go('author-leibniz'));const pliCross=dr.locator('#a1-pli-cross-back-author-leibniz [data-a1-pli-focus="a1-pli-depth-8"]');await pliCross.waitFor({state:'attached'});await pliCross.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await pliCross.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-pli-chapter-8"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a1-pli-depth-8"]').click();await dr.waitForFunction(()=>location.hash==='#/work-pli'&&document.activeElement?.id==='a1-pli-depth-8');
   await dr.evaluate(()=>go('route-sense-event'));const pliV11=dr.locator('[data-pli-da-v11="a0-whx-pli"]').first();await pliV11.waitFor({state:'attached'});await pliV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await pliV11.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-pli-chapter-6"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-whx-pli"]').click();await dr.waitForFunction(()=>location.hash==='#/work-pli'&&document.activeElement?.id==='a0-whx-pli');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Vinculum');await dr.locator('#a0-filter').selectOption('Le Pli. Leibniz et le Baroque');
   await dr.locator('[data-a0-term="Vinculum"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-pli-da-gloss="Vinculum"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-pli-chapter-8"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-pli-chapter-8');

   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   await dr.evaluate(()=>go('work-bacon'));await dr.waitForSelector('#a0-bacon-reading');
   assert.equal(await dr.locator('[data-bacon-da-chapter]').count(),17);assert.equal(await dr.locator('[data-bacon-da-prose]>p').count(),68);
   assert.equal(await dr.locator('[data-bacon-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-bacon-unit]').count(),139);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-bacon [data-bacon-da-map-group="5"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-bacon-chapter-"]').count(),2);
   await dr.locator('#a0-dialog [data-a0-jump="a0-bacon-chapter-10"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-bacon-chapter-10');
   await dr.locator('#a0-bacon-fold-10 > summary').click();assert.equal(await dr.locator('#a0-bacon-fold-10 #a1-bacon-depth-10').isVisible(),true);await dr.locator('#a0-bacon-fold-10 > summary').click();
   await dr.locator('#a0-bacon-index > summary').click();await dr.locator('#a0-bacon-index [data-a0-course-target="a0-bacon-chapter-17"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-bacon-chapter-17"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-bacon-chapter-17');
   await dr.locator('#a0-bacon-paths > summary').click();await dr.locator('#a0-bacon-path-diagramme > summary').click();await dr.locator('#a1-bacon-syn-diagramme > [data-a1-lds-panel-body] > summary').click();await dr.locator('#a0-bacon-path-diagramme [data-a0-course-target="a0-bacon-chapter-12"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-bacon-chapter-12"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-bacon-chapter-12');
   await dr.locator('#a0-bacon-documents > summary').click();assert.equal(await dr.locator('#a0-bacon-documents #a1-bacon-docs').isVisible(),true);await dr.locator('#a0-bacon-documents > summary').click();
   const baconConcordance=dr.locator('#a0-bacon-concordance');await baconConcordance.locator(':scope > summary').click();assert.equal(await baconConcordance.locator('[data-bacon-da-comparison]').count(),9);
   await baconConcordance.locator('[data-bacon-da-comparison-link="diagramme"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-bacon-back-12-author-kandinsky"]').click();await dr.waitForFunction(()=>location.hash==='#/author-kandinsky'&&document.activeElement?.id==='a1-bacon-back-12-author-kandinsky');
   await dr.locator('#a1-bacon-back-12-author-kandinsky [data-a1-bacon-dest="work-bacon"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-bacon-depth-12"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-bacon-chapter-12"]').click();await dr.waitForFunction(()=>location.hash==='#/work-bacon'&&document.activeElement?.id==='a0-bacon-chapter-12');
   await dr.evaluate(()=>go('author-kandinsky'));const baconPath=dr.locator('#a1-bacon-x-author-kandinsky [data-bacon-da-path-bridge="diagramme"]');await baconPath.waitFor({state:'attached'});await baconPath.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await baconPath.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-route="work-bacon"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a1-bacon-syn-diagramme"]').click();await dr.waitForFunction(()=>location.hash==='#/work-bacon'&&document.activeElement?.id==='a1-bacon-syn-diagramme');
   await dr.evaluate(()=>go('route-art-sensation-creation'));const baconV11=dr.locator('[data-bacon-da-v11="a0-ar-x-bacon-force"]').first();await baconV11.waitFor({state:'attached'});await baconV11.evaluate(b=>{for(let p=b.parentElement;p;p=p.parentElement)if(p.matches('details'))p.open=true});await baconV11.click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-bacon-chapter-8"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ar-x-bacon-force"]').click();await dr.waitForFunction(()=>location.hash==='#/work-bacon'&&document.activeElement?.id==='a0-ar-x-bacon-force');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Haptique');await dr.locator('#a0-filter').selectOption('Francis Bacon. Logique de la sensation');
   await dr.locator('[data-a0-term="Haptique"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-bacon-da-gloss="Haptique"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-bacon-chapter-17"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-bacon-chapter-17');

   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});

   await dr.evaluate(()=>go('work-cinema'));await dr.waitForSelector('#a0-cinema-reading');
   assert.equal(await dr.locator('[data-cinema-da-chapter]').count(),22);assert.equal(await dr.locator('[data-cinema-da-prose]>p').count(),120);
   assert.equal(await dr.locator('[data-cinema-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-cinema-unit]').count(),404);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-cinema [data-cinema-da-map-group="2"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-cinema-chapter-1-"]').count(),4);
   await dr.locator('#a0-dialog [data-a0-jump="a0-cinema-chapter-1-6"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-1-6');
   await dr.locator('#a0-cinema-fold-1-6 > summary').click();assert.equal(await dr.locator('#a0-cinema-fold-1-6 #a1-cinema-depth-1-6').isVisible(),true);await dr.locator('#a0-cinema-fold-1-6 > summary').click();
   await dr.locator('#a0-cinema-index > summary').click();await dr.locator('#a0-cinema-index [data-a0-course-target="a0-cinema-chapter-1-12"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-1-12"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-1-12');
   await dr.locator('#a0-cinema-reading [data-a0-jump="a0-cinema-volume2"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-volume2');
   await dr.locator('#a0-cinema-index-2 > summary').click();await dr.locator('#a0-cinema-index-2 [data-a0-course-target="a0-cinema-chapter-2-4"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-2-4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-2-4');
   assert.equal(await dr.locator('#a0-cinema-fold-2-4').evaluate(d=>d.open),false);
   await dr.locator('#a0-cinema-fold-2-4 > summary').click();assert.equal(await dr.locator('#a0-cinema-fold-2-4 #a1-cinema-depth-2-4').isVisible(),true);await dr.locator('#a0-cinema-fold-2-4 > summary').click();
   await dr.locator('#a1-lock-work-cinema [data-cinema-da-map-group2="3"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-cinema-chapter-2-"]').count(),2);
   await dr.locator('#a0-dialog [data-a0-jump="a0-cinema-chapter-2-6"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-2-6');
   await dr.locator('#a1-lock-work-cinema [data-cinema-da-map-group2="6"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-2-10"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-2-10');
   await dr.locator('#a0-cinema-volume2 [data-a0-jump="a0-cinema-reading"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-reading');
   // The former chapter destination remains independently navigable through the preserved volume guide.
   await dr.locator('#a0-cinema-volume2-guide > summary').click();await dr.locator('#a1-cinema-volume-2 [data-a1-cinema-focus="a1-cinema-depth-2-4"]').click();
   await dr.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-4');
   assert.equal(await dr.locator('#a0-cinema-fold-2-4').evaluate(d=>d.open),true);
   await dr.locator('#a1-lock-work-cinema [data-cinema-da-joint-group="6"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-cinema-chapter-"]').count(),3);
   await dr.locator('#a0-dialog [data-a0-jump="a0-cinema-chapter-2-5"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-2-5');
   const cinemaConcordance=dr.locator('#a0-cinema-concordance');await cinemaConcordance.locator(':scope > summary').click();assert.equal(await cinemaConcordance.locator('[data-cinema-da-comparison]').count(),14);
   await cinemaConcordance.locator('[data-cinema-da-comparison-link="incompossibilite"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-cinema-back-2-6-author-leibniz"]').click();await dr.waitForFunction(()=>location.hash==='#/author-leibniz'&&document.activeElement?.id==='a1-cinema-back-2-6-author-leibniz');
   await dr.locator('#a1-cinema-back-2-6-author-leibniz [data-a1-cinema-dest="work-cinema"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-cinema-depth-2-6"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-2-6"]').click();await dr.waitForFunction(()=>location.hash==='#/work-cinema'&&document.activeElement?.id==='a0-cinema-chapter-2-6');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Image-cristal');await dr.locator('#a0-filter').selectOption('Cinéma 2. L’image-temps');
   await dr.locator('[data-a0-term="Image-cristal"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-cinema-da-gloss="Image-cristal"][data-cinema-da-gloss-volume="2"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-cinema-chapter-2-4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-cinema-chapter-2-4');

   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});

   await dr.evaluate(()=>go('work-epuise'));await dr.waitForSelector('#a0-epu-reading');
   assert.equal(await dr.locator('[data-epu-da-moment]').count(),8);assert.equal(await dr.locator('[data-epu-da-prose]>p').count(),48);
   assert.equal(await dr.locator('[data-epu-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-epu-unit]').count(),211);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-epuise [data-epu-da-map-group="3"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-epu-moment-"]').count(),3);
   await dr.locator('#a0-dialog [data-a0-jump="a0-epu-moment-4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-epu-moment-4');
   await dr.locator('#a0-epu-fold-4 > summary').click();assert.equal(await dr.locator('#a0-epu-fold-4 #a1-epu-depth-4').isVisible(),true);await dr.locator('#a0-epu-fold-4 > summary').click();
   await dr.locator('#a0-epu-index > summary').click();await dr.locator('#a0-epu-index [data-a0-course-target="a0-epu-moment-8"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-epu-moment-8"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-epu-moment-8');
   await dr.locator('#a0-epu-note-audit > summary').click();assert.equal(await dr.locator('#a0-epu-note-audit [data-a1-epu-page-audit]').isVisible(),true);
   assert.match(await dr.locator('#a0-epu-note-audit [data-a1-epu-page-audit]').textContent(),/21 pages.*211 repères/);
   await dr.locator('#a0-epu-note-audit > summary').click();

   await dr.locator('#a0-epu-paths > summary').click();await dr.locator('#a0-epu-path-3 > summary').click();
   await dr.locator('#a0-epu-path-3 [data-a1-epu-focus="a1-epu-depth-6"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-epu-depth-6"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-epu-moment-6"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-epu-moment-6');
   const epuConcordance=dr.locator('#a0-epu-concordance');await epuConcordance.locator(':scope > summary').click();assert.equal(await epuConcordance.locator('[data-epu-da-comparison]').count(),11);
   await epuConcordance.locator('[data-epu-da-comparison-link="virtuel"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-epu-back-1-work-dr"]').click();await dr.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a1-epu-back-1-work-dr');
   await dr.locator('#a1-epu-back-1-work-dr [data-a1-epu-dest="work-epuise"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-epu-depth-1"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-epu-moment-1"]').click();await dr.waitForFunction(()=>location.hash==='#/work-epuise'&&document.activeElement?.id==='a0-epu-moment-1');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Dépotentialisation');await dr.locator('#a0-filter').selectOption('L’Épuisé');
   await dr.locator('[data-a0-term="Dépotentialisation (Épuisé)"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-epu-da-gloss="Dépotentialisation (Épuisé)"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-epu-moment-4"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-epu-moment-4');
   const epuFold=dr.locator('#a0-epu-fold-4');if(!await epuFold.evaluate(d=>d.open))await epuFold.locator(':scope > summary').click();
   const epuBody=epuFold.locator('[data-a1-lds-panel-body]');if(!await epuBody.evaluate(d=>d.open))await epuBody.locator(':scope > summary').click();
   await epuBody.locator('[data-a1-epu-term="Dépotentialisation (Épuisé)"]').click();assert.match(await dr.locator('#a0-dialog .a0-context-label').innerText(),/L’Épuisé/i);
   assert.equal(await dr.locator('#a0-dialog [data-epu-da-gloss="Dépotentialisation (Épuisé)"]').count(),1);await dr.locator('[data-a0-close-dialog]').click();
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   await dr.evaluate(()=>go('work-baudrillard'));await dr.waitForSelector('#a0-baud-reading');
   assert.equal(await dr.locator('[data-baud-da-moment]').count(),26);assert.equal(await dr.locator('[data-baud-da-prose]>p').count(),104);
   assert.equal(await dr.locator('[data-baud-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-baud-unit]').count(),555);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-baudrillard [data-baud-da-map-group="1"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-baud-moment-"]').count(),4);
   await dr.locator('#a0-dialog [data-a0-jump="a0-baud-moment-1-b"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-baud-moment-1-b');
   await dr.locator('#a0-baud-fold-1-b > summary').click();assert.equal(await dr.locator('#a0-baud-fold-1-b #a1-baud-depth-1-b').isVisible(),true);await dr.locator('#a0-baud-fold-1-b > summary').click();
   await dr.locator('#a0-baud-index > summary').click();await dr.locator('#a0-baud-index [data-a0-course-target="a0-baud-moment-18"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-baud-moment-18"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-baud-moment-18');
   await dr.locator('#a0-baud-paths > summary').click();const baudPath=dr.locator('#a0-baud-paths [data-a1-baud-path]').first();await baudPath.locator(':scope > summary').click();
   const baudPathButton=baudPath.locator('[data-a0-course-target]').first();const baudTarget=await baudPathButton.getAttribute('data-a0-course-target');await baudPathButton.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="'+await baudPathButton.getAttribute('data-a1-baud-focus')+'"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="'+baudTarget+'"]').click();await dr.waitForFunction(id=>document.activeElement?.id===id,baudTarget);
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   const baudConcordance=dr.locator('#a0-baud-concordance');await baudConcordance.locator(':scope > summary').click();assert.equal(await baudConcordance.locator('[data-baud-da-comparison]').count(),17);
   await baudConcordance.locator('[data-baud-da-comparison-link="difference"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-baud-back-1-0-work-dr"]').click();await dr.waitForFunction(()=>location.hash==='#/work-dr'&&document.activeElement?.id==='a1-baud-back-1-0-work-dr');
   await dr.locator('#a1-baud-back-1-0-work-dr [data-a1-baud-dest="work-baudrillard"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-baud-depth-1-0"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-baud-moment-1-0"]').click();await dr.waitForFunction(()=>location.hash==='#/work-baudrillard'&&document.activeElement?.id==='a0-baud-moment-1-0');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Nihilisme de la neutralisation');await dr.locator('#a0-filter').selectOption('Simulacres et simulation');
   await dr.locator('[data-a0-term="Nihilisme de la neutralisation (Baudrillard)"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-baud-da-gloss="Nihilisme de la neutralisation (Baudrillard)"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-baud-moment-18"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-baud-moment-18');
   const baudFold=dr.locator('#a0-baud-fold-7');if(!await baudFold.evaluate(d=>d.open))await baudFold.locator(':scope > summary').click();
   const baudBody=baudFold.locator('[data-a1-lds-panel-body]');if(!await baudBody.evaluate(d=>d.open))await baudBody.locator(':scope > summary').click();
   await baudBody.locator('[data-a1-baud-term="Simulation"]').click();assert.match(await dr.locator('#a0-dialog .a0-context-label').innerText(),/Simulacres et simulation/i);
   assert.equal(await dr.locator('#a0-dialog [data-baud-da-gloss="Simulation"][data-a0-guide-focus="a0-baud-moment-7"]').count(),1);await dr.locator('[data-a0-close-dialog]').click();
   await dr.evaluate(()=>go('author-baudrillard'));await dr.waitForSelector('#a0-baud-author-original',{state:'attached'});
   assert.equal(await dr.locator('#a0-baud-author-original').evaluate(d=>d.open),false);assert.equal(await dr.locator('#a0-baud-author-backlinks').evaluate(d=>d.open),false);
   await dr.locator('[data-baud-da-author-entry]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-baud-reading"]').click();await dr.waitForFunction(()=>location.hash==='#/work-baudrillard'&&document.activeElement?.id==='a0-baud-reading');
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   await dr.evaluate(()=>go('work-artaud-theatre'));await dr.waitForSelector('#a0-art-reading');
   assert.equal(await dr.locator('[data-art-da-moment]').count(),14);assert.equal(await dr.locator('[data-art-da-prose]>p').count(),78);
   assert.equal(await dr.locator('[data-art-da-apparatus][open]').count(),0);assert.equal(await dr.locator('[data-a1-art-unit]').count(),385);assert.equal(await dr.locator('[data-a1-art-supplement-unit]').count(),16);
   await dr.locator('#a0-map-shell > summary').click();await dr.locator('#a1-lock-work-artaud-theatre [data-art-da-map-group="3"]').click();
   assert.equal(await dr.locator('#a0-dialog [data-a0-jump^="a0-art-moment-"]').count(),5);
   await dr.locator('#a0-dialog [data-a0-jump="a0-art-moment-8"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-art-moment-8');
   await dr.locator('#a0-art-fold-8 > summary').click();assert.equal(await dr.locator('#a0-art-fold-8 #a1-art-depth-8').isVisible(),true);await dr.locator('#a0-art-fold-8 > summary').click();
   await dr.locator('#a0-art-index > summary').click();await dr.locator('#a0-art-index [data-a0-course-target="a0-art-moment-13"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-moment-13"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-art-moment-13');
   assert.equal(await dr.locator('#a0-art-supplement-reading').evaluate(d=>d.open),false);
   await dr.locator('#a0-art-paths > summary').click();const artPath=dr.locator('#a0-art-paths [data-a1-art-path]').first();await artPath.locator(':scope > summary').click();
   await artPath.locator('[data-a0-course-target="a0-art-moment-P"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-art-depth-P"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-moment-P"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-art-moment-P');
   await dr.locator('#a0-art-paths [data-a0-course-target="a0-art-moment-S"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-art-depth-S"]').count(),1);await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-moment-S"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-art-moment-S');
   assert.equal(await dr.locator('#a0-art-supplement-reading').evaluate(d=>d.open),true);assert.equal(await dr.locator('#a0-art-fold-S').evaluate(d=>d.open),false);
   await dr.locator('#a0-art-fold-S > summary').click();assert.equal(await dr.locator('#a0-art-fold-S #a1-art-depth-S').isVisible(),true);await dr.locator('#a0-art-fold-S > summary').click();
   await dr.locator('#a0-art-source-index > summary').click();assert.equal(await dr.locator('#a0-art-source-document').isVisible(),true);await dr.locator('#a0-art-source-index > summary').click();
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   const artConcordance=dr.locator('#a0-art-concordance');await artConcordance.locator(':scope > summary').click();assert.equal(await artConcordance.locator('[data-art-da-comparison]').count(),17);
   await artConcordance.locator('[data-art-da-comparison-link="cso"]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a1-art-back-12-work-mp"]').click();await dr.waitForFunction(()=>location.hash==='#/work-mp'&&document.activeElement?.id==='a1-art-back-12-work-mp');
   await dr.locator('#a1-art-back-12-work-mp [data-a1-art-dest="work-artaud-theatre"]').click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a1-art-depth-12"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-moment-12"]').click();await dr.waitForFunction(()=>location.hash==='#/work-artaud-theatre'&&document.activeElement?.id==='a0-art-moment-12');
   await dr.evaluate(()=>go('glossary'));await dr.locator('#a0-search').fill('Athlétisme affectif');await dr.locator('#a0-filter').selectOption('Le Théâtre et son Double');
   await dr.locator('[data-a0-term="Athlétisme affectif"] [data-a0-gloss-open]').click();await dr.locator('#a0-dialog [data-art-da-gloss="Athlétisme affectif"]').click();
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-moment-12"]').click();await dr.waitForFunction(()=>document.activeElement?.id==='a0-art-moment-12');
   const artFold=dr.locator('#a0-art-fold-7');if(!await artFold.evaluate(d=>d.open))await artFold.locator(':scope > summary').click();
   const artBody=artFold.locator('[data-a1-lds-panel-body]');if(!await artBody.evaluate(d=>d.open))await artBody.locator(':scope > summary').click();
   await artBody.locator('[data-a1-art-term="Cruauté"]').click();assert.match(await dr.locator('#a0-dialog .a0-context-label').innerText(),/Le Théâtre et son Double/i);
   assert.equal(await dr.locator('#a0-dialog [data-art-da-gloss="Cruauté"][data-a0-guide-focus="a0-art-moment-7"]').count(),1);await dr.locator('[data-a0-close-dialog]').click();
   const artSup=dr.locator('#a0-art-supplement-reading');if(!await artSup.evaluate(d=>d.open))await artSup.locator(':scope > summary').click();
   const artSupFold=dr.locator('#a0-art-fold-S');if(!await artSupFold.evaluate(d=>d.open))await artSupFold.locator(':scope > summary').click();
   const artSupBody=artSupFold.locator('[data-a1-lds-panel-body]');if(!await artSupBody.evaluate(d=>d.open))await artSupBody.locator(':scope > summary').click();
   await artSupBody.locator('[data-a1-art-term="Partition scénique (Artaud)"]').click();assert.equal(await dr.locator('#a0-dialog [data-art-da-gloss="Partition scénique (Artaud)"][data-a0-guide-focus="a0-art-moment-S"]').count(),1);await dr.locator('[data-a0-close-dialog]').click();
   await dr.evaluate(()=>go('author-artaud'));await dr.waitForSelector('#a0-art-author-original',{state:'attached'});
   assert.equal(await dr.locator('#a0-art-author-original').evaluate(d=>d.open),false);assert.equal(await dr.locator('#a0-art-author-backlinks').evaluate(d=>d.open),false);
   await dr.locator('[data-art-da-author-entry]').click();await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-reading"]').click();await dr.waitForFunction(()=>location.hash==='#/work-artaud-theatre'&&document.activeElement?.id==='a0-art-reading');
   await dr.evaluate(()=>go('route-art-sensation-creation'));const artV11=dr.locator('[data-art-da-v11="a0-ar-x-theatre"]').first();await artV11.waitFor({state:'attached'});await artV11.evaluate(b=>{for(let n=b.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true});
   await artV11.click();assert.equal(await dr.locator('#a0-dialog [data-a0-confirm-target="a0-ar-x-theatre"]').count(),1);
   await dr.locator('#a0-dialog [data-a0-confirm-target="a0-art-moment-2"]').click();await dr.waitForFunction(()=>location.hash==='#/work-artaud-theatre'&&document.activeElement?.id==='a0-art-moment-2');
   for(const width of [320,390,844,1280]){await dr.setViewportSize({width,height:844});assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true)}
   await dr.setViewportSize({width:390,height:844});
   // V11.66.126: source references are retained in a final, optional panel.
   for(const [route,selector,count] of [['work-es','[data-hume-reading]',7],['work-kant','[data-kant-reading]',5],['work-nietzsche','[data-np-reading]',6],['work-royaumont','[data-roy-unit]',24],['author-hume','[data-hume-reading]',5],['author-kant','[data-kant-reading]',6],['author-nietzsche','[data-np-reading]',7]]){
    await dr.evaluate(r=>go(r),route);const source=dr.locator('#a0-core-source-fold');await source.waitFor({state:'attached'});
    assert.equal(await dr.locator(selector+' > .a0-source-ref').count(),0);
    assert.equal(await source.evaluate(n=>n.open),false);
    assert.equal(await source.locator('[data-core-source-passage] > .a0-source-ref').count(),count);
    assert.equal(await source.locator('.a0-source-ref').first().isVisible(),false);
    await source.locator(':scope > summary').click();assert.equal(await source.locator('.a0-source-ref').first().isVisible(),true);
    assert.equal(await dr.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
    await source.locator(':scope > summary').click();
    if(route==='work-royaumont'){const plan=dr.locator('#a0-roy-index');assert.equal(await plan.evaluate(n=>n.open),false);await plan.locator(':scope > summary').click();assert.equal(await plan.locator('[data-a0-course-target]').count(),5);assert.equal(await plan.locator('[data-a0-course-target]').first().isVisible(),true)}
   }
  }finally{await drContext.close()}
  // A previously installed application retains the canonical reader offline.
  await page.evaluate(()=>go('work-bergson'));await page.waitForSelector('#a0-depth-index',{state:'attached'});
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);await page.reload();
  await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66'&&!!document.querySelector('#a0-depth-index'));
  assert.equal(await page.locator('[data-a0-chapter] .a0-reference-list li').count(),78);
  await context.setOffline(false);
  assert.deepEqual(errors,[]);
  console.log('Atlas 1 V11 — 78 références conservées, 17 thèmes de commentaire, 21 tableaux, 30 ateliers, 73 annexes, 48 termes, orientation et navigation OK',JSON.stringify(preservation.data.map(x=>[x.k,x.tables])));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
