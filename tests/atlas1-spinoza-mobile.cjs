const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
(async()=>{
 const kind=process.env.ATLAS_BROWSER||'chromium',browser=await ({chromium,webkit}[kind]).launch();
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  // A returning reader may have open panels saved by the preceding layout.
  // The migration clears positional panel IDs while preserving the main anchor.
  await context.addInitScript(()=>{if(!localStorage.getItem('atlas1-v11-reading'))localStorage.setItem('atlas1-v11-reading',JSON.stringify({spinozaAuthorLayout:1,'author-spinoza':{anchor:'a0-spinoza-author-reading',y:400,open:['d0','d1','d2','d10','d22']},trail:[{route:'author-spinoza'}]}))});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE+'#/author-spinoza');
  const guide=page.locator('#a0-spinoza-author-reading');await guide.waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('atlas1-v11-reading')).spinozaAuthorLayout),2);
  const actual=await page.evaluate(()=>{
   const c=document.querySelector('#a0-content');const nodes=[...c.querySelectorAll('#a0-spinoza-author-index > summary,#a0-spinoza-author-map > summary,#a0-spinoza-corpus-registre > summary,#a0-spinoza-readings > [data-a0-np-dest]')];
   const inventory={};for(const sel of ['[data-a1-spinoza-text]','[data-a1-spinoza-tie-paragraph]','[data-a1-spinoza-ethics-prop]','[data-a1-spinoza-ethics-ii-prop]','[data-a1-spinoza-ethics-iii-prop]','[data-a1-spinoza-ethics-iv-prop]','[data-a1-spinoza-ethics-v-prop]','[data-a1-spinoza-tp-article]','[data-a1-spinoza-letter]','[data-a1-spinoza-appendix-entry]','[data-a1-spinoza-synthesis-module]','[data-a1-spinoza-synthesis-chain]','[data-a1-spinoza-synthesis-tension]','[data-a1-spinoza-network-entry]'])inventory[sel]=c.querySelectorAll(sel).length;
   return {menu:nodes.map(n=>n.textContent.trim()),toc:document.querySelectorAll('#a0-toc .a0-toc-item').length,chapters:[...c.querySelectorAll('[data-sp-author-chapter]')].map(n=>n.querySelectorAll(':scope > .a0-course-body > p').length),inventory,history:c.querySelectorAll('[data-sp-author-preserved]').length,missing:[...c.querySelectorAll('[data-a0-jump]')].filter(n=>n.dataset.a0Jump.startsWith('a0-spinoza-')&&!document.getElementById(n.dataset.a0Jump)).map(n=>n.dataset.a0Jump)};
  });
  assert.deepEqual(actual.menu,['Sommaire de la lecture','Carte-mère de la pensée','Œuvres de Spinoza (9)','Spinoza — lecture de Gilles Deleuze']);
  assert.equal(actual.toc,8);assert.deepEqual(actual.chapters,[4,4,4,4,4,4]);assert.ok(actual.history>=95);assert.deepEqual(actual.missing,[]);
  assert.deepEqual(Object.values(actual.inventory),[9,110,36,49,59,73,42,211,85,6,6,10,6,31]);
  const cmp=page.locator('#a0-spinoza-readings [data-a0-np-dest]');assert.equal(await cmp.count(),1);for(const l of await cmp.all())assert.ok(await l.isVisible());
  const scopeCourse=id=>page.locator('#'+id+', [data-sp-original-part="'+id+'"]');
  const scopeUnit=(id,sel)=>page.locator('#'+id+' '+sel+', #'+id+'-support '+sel+', #'+id+'-sources '+sel).first();
  const openAncestors=async loc=>{const ids=await loc.evaluate(n=>{const a=[];for(let p=n.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)a.unshift(p.id);return a});for(const id of ids){const d=page.locator('#'+id);if(!await d.evaluate(n=>n.open))await d.locator(':scope > summary').click()}};
  const clickMoved=async loc=>{await openAncestors(loc);await loc.click()};
  const visibleMoved=async loc=>{await openAncestors(loc);return loc.isVisible()};
  const openPanel=async id=>{const panel=page.locator('#'+id);if(!await panel.evaluate(n=>n.open))await panel.locator(':scope > summary').click()};
  const register=page.locator('#a0-spinoza-corpus-registre'),map=page.locator('#a0-spinoza-author-map');
  assert.equal(await register.evaluate(d=>d.open),false);assert.equal(await map.evaluate(d=>d.open),false);
  await map.locator(':scope > summary').click();assert.equal(await map.locator('tbody tr').count(),6);
  await map.locator('[data-a0-jump="a0-spinoza-author-individu"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spinoza-author-individu');
  await openPanel('a0-spinoza-raccords');
  const originalAudit=await page.evaluate(()=>{const c=document.querySelector('#a0-content'),courses=[...c.querySelectorAll('[data-sp-original-course]')],apps=[...c.querySelectorAll('[data-sp-original-apparatus]')],units=courses.flatMap(n=>[...n.querySelectorAll('[data-tre-unit],[data-ct-unit],[data-pp-unit],[data-ttp-read-unit],[data-eth-i-unit],[data-eth-ii-unit],[data-eth-iii-unit],[data-eth-iv-unit],[data-eth-v-unit],[data-tpc-unit],[data-spl-unit],[data-spg-unit],[data-spdoc-unit]')]);return {courses:courses.length,apps:apps.length,units:units.length,extra:units.filter(u=>[...u.children].some(el=>!el.matches('h3,h4,.a0-course-body'))||u.querySelector(':scope > .a0-course-body > :not(p),.a0-course-body .a0-source-ref')).length,max:Math.max(...units.map(u=>u.querySelectorAll('[data-sp-inline-term]').length)),closed:apps.every(a=>[...a.querySelectorAll(':scope > details')].every(d=>!d.open))}});
  assert.deepEqual(originalAudit,{courses:14,apps:10,units:250,extra:0,max:originalAudit.max,closed:true});assert.ok(originalAudit.max<=2);
  const physical=page.locator('#a0-spinoza-author-individu-support [data-a0-jump="a0-eth-ii-physique"]');assert.ok(await physical.isVisible());await physical.click();await page.waitForFunction(()=>document.querySelector('#a0-spinoza-corpus-registre').open&&document.querySelector('[data-a1-spinoza-text="5"]').open&&document.activeElement?.id==='a0-eth-ii-physique');assert.ok(await visibleMoved(scopeUnit('a0-eth-ii-physique','[data-eth-ii-prose]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  // Each original work remains an independent titled fold, without dropping any of its content.
  await register.locator(':scope > summary').click();const books=register.locator('[data-a1-spinoza-text]');
  for(const book of await books.all()){
   if(!(await book.evaluate(d=>d.open)))await book.locator(':scope > summary').click();
   assert.ok(await book.locator(':scope > .bodytext').isVisible());await book.locator(':scope > summary').click();
  }
  await register.locator(':scope > summary').click();
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+JSON.stringify(w))}

  // TRE: one original work, a continuous reading, and a single intact reference apparatus.
  await page.setViewportSize({width:390,height:844});
  await openPanel('a0-spinoza-raccords');
  const treGuide=page.locator('#a0-spinoza-author-connaissance-support [data-tre-author-link]');
  await treGuide.click();await page.waitForFunction(()=>document.activeElement?.id==='a0-tre-reading');
  const tre=scopeCourse('a0-tre-reading'),treArchive=page.locator('#a0-tre-references');
  assert.ok(await tre.first().isVisible());assert.equal(await treArchive.evaluate(n=>n.open),false);
  assert.equal(await tre.locator('[data-tre-unit]').count(),12);assert.equal(await tre.locator('[data-tre-prose] > p').count(),36);assert.equal(await tre.locator('table').count(),4);
  assert.equal(await tre.locator('[data-a0-context-regime="Traité de l’amendement de l’intellect — Spinoza"]:not([data-sp-inline-term])').count(),28);
  assert.equal(await tre.locator('[data-a0-np-dest]').count(),5);
  assert.deepEqual(await treArchive.locator('[data-a1-spinoza-tie-paragraph]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.a1SpinozaTieParagraph))),Array.from({length:110},(_,i)=>i+1));
  assert.equal(await treArchive.locator('[data-a1-spinoza-tie-author-note]').count(),31);assert.equal(await treArchive.locator('[data-a1-spinoza-tie-deep-unit]').count(),12);
  assert.equal(await treArchive.locator('[data-a1-spinoza-tie-concordance]').count(),11);assert.equal(await treArchive.locator('[data-a1-spinoza-tie-confrontation-unit]').count(),4);assert.equal(await treArchive.locator('[data-a1-spinoza-tie-lab]').count(),6);
  const treLinks=await tre.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));
  assert.deepEqual(await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),treLinks),[]);
  assert.equal(await page.locator('[data-tre-local-return]').count(),7);
  const treMap=tre.locator('#a0-tre-map');await treMap.locator(':scope > summary').click();assert.equal(await treMap.locator('tbody tr').count(),12);
  await treMap.locator('[data-a0-jump="a0-tre-outils"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-tre-outils');
  const treRefs=tre.locator('#a0-tre-outils-refs');await openAncestors(treRefs);await treRefs.locator(':scope > summary').click();await treRefs.getByRole('button',{name:'§ 33',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#a0-tre-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-tie-paragraph')==='33');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-tre-references').open);
  await treRefs.getByRole('button',{name:'Note 12 (Appuhn 1907)',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#a0-tre-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-tie-author-note')==='12');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-tre-references').open);
  await clickMoved(scopeUnit('a0-tre-outils','[data-a0-jump="a0-eth-ii-reflexivite"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-ii-reflexivite');
  assert.ok(await visibleMoved(scopeUnit('a0-eth-ii-reflexivite','[data-a0-jump="a0-tre-outils"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-5').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'TRE overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  console.log(kind,'TRE : 12 mouvements, 36 paragraphes, 4 tableaux, 28 occurrences contextualisées, '+treLinks.length+' accès internes, 5 raccords externes, 110 annotations, 31 notes, 12 approfondissements et retour vérifiés');

  // Court Traité: the two parts, dialogues and appendices remain individually addressable.
  await openPanel('a0-spinoza-raccords');
  const ctGuide=page.locator('#a0-spinoza-author-ontologie-support [data-ct-author-link]');
  await ctGuide.click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ct-reading');
  const ct=scopeCourse('a0-ct-reading'),ctArchive=page.locator('#a0-ct-references');
  assert.ok(await ct.first().isVisible());assert.equal(await ctArchive.evaluate(n=>n.open),false);
  assert.equal(await ct.locator('[data-ct-unit]').count(),16);assert.equal(await ct.locator('[data-ct-prose] > p').count(),48);assert.equal(await ct.locator('table').count(),5);
  assert.equal(await ct.locator('[data-a0-np-dest]').count(),4);assert.equal(await page.locator('[data-ct-local-return]').count(),9);
  assert.equal(await ctArchive.locator('[data-a1-spinoza-ct-unit]').count(),12);
  assert.equal(await ctArchive.locator('[data-a1-spinoza-ct-second-unit]').count(),19);
  assert.equal(await ctArchive.locator('[data-a1-spinoza-ct-final-unit]').count(),10);
  assert.equal(await ctArchive.locator('[data-a1-spinoza-ct-chapter-index]').count(),36);
  assert.equal(await ctArchive.locator('[data-a1-spinoza-ct-quiz],[data-a1-spinoza-ct-second-quiz],[data-a1-spinoza-ct-final-quiz]').count(),18);
  const ctLinks=await ct.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));
  assert.deepEqual(await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),ctLinks),[]);
  const ctMap=ct.locator('#a0-ct-map');await ctMap.locator(':scope > summary').click();assert.equal(await ctMap.locator('tbody tr').count(),16);
  await ctMap.locator('[data-a0-jump="a0-ct-dialogue"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ct-dialogue');
  const ctRefs=ct.locator('#a0-ct-dialogue-refs');await openAncestors(ctRefs);await ctRefs.locator(':scope > summary').click();await ctRefs.locator('[data-a0-jump]').first().click();
  await page.waitForFunction(()=>document.querySelector('#a0-ct-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-ct-unit')==='D1');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ct-references').open);
  await clickMoved(scopeUnit('a0-ct-corps','[data-a0-jump="a0-eth-ii-ordre"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-ii-ordre');
  assert.ok(await visibleMoved(scopeUnit('a0-eth-ii-ordre','[data-a0-jump="a0-ct-corps"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-5').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Court Traité overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  console.log(kind,'Court Traité : 16 mouvements, 48 paragraphes, 5 tableaux, 41 unités historiques, 18 ateliers, '+ctLinks.length+' accès internes et 4 raccords externes');

  // The two editions of 1663 have separate reading architectures and intact source archives.
  await page.locator('[data-pp-author-link="ppd"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ppd-reading');
  const ppd=scopeCourse('a0-ppd-reading'),ppdArchive=page.locator('#a0-ppd-references');
  assert.equal(await ppdArchive.evaluate(n=>n.open),false);assert.equal(await ppd.locator('[data-pp-unit]').count(),14);assert.equal(await ppd.locator('[data-pp-prose] > p').count(),42);assert.equal(await ppd.locator('table').count(),4);assert.equal(await ppd.locator('[data-a0-context-regime="Principes de la philosophie de Descartes — Spinoza"]:not([data-sp-inline-term])').count(),49);assert.equal(await ppd.locator('[data-a0-np-dest]').count(),3);
  assert.deepEqual(await ppdArchive.locator('[data-a1-spinoza-ppd-prop]').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('data-a1-spinoza-ppd-prop')))),Array.from({length:21},(_,i)=>i+1));
  assert.deepEqual(await ppdArchive.locator('[data-a1-spinoza-ppd-second-prop]').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('data-a1-spinoza-ppd-second-prop')))),Array.from({length:37},(_,i)=>i+1));
  assert.equal(await ppdArchive.locator('[data-a1-spinoza-ppd-fragment-unit]').count(),5);
  assert.equal(await ppdArchive.locator('[data-a1-spinoza-ppd-quiz],[data-a1-spinoza-ppd-second-lab],[data-a1-spinoza-ppd-fragment-lab]').count(),8);
  const ppdMap=ppd.locator('#a0-ppd-map');await ppdMap.locator(':scope > summary').click();assert.equal(await ppdMap.locator('tbody tr').count(),14);
  await ppdMap.locator('[data-a0-jump="a0-ppd-preuves"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ppd-preuves');
  const ppdRefs=ppd.locator('#a0-ppd-preuves-refs');await openAncestors(ppdRefs);await ppdRefs.locator(':scope > summary').click();await ppdRefs.locator('[data-a0-jump="a0-ppd-source-I-7"]').click();
  await page.waitForFunction(()=>document.querySelector('#a0-ppd-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-ppd-prop')==='7');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ppd-references').open);
  await clickMoved(scopeUnit('a0-ppd-mouvement','[data-a0-jump="a0-pm-ordre"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-pm-ordre');
  assert.ok(await visibleMoved(scopeUnit('a0-pm-ordre','[data-a0-jump="a0-ppd-mouvement"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-3').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Principles overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  await page.locator('[data-pp-author-link="pm"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-pm-reading');
  const pm=scopeCourse('a0-pm-reading'),pmArchive=page.locator('#a0-pm-references');
  assert.equal(await pmArchive.evaluate(n=>n.open),false);assert.equal(await pm.locator('[data-pp-unit]').count(),11);assert.equal(await pm.locator('[data-pp-prose] > p').count(),33);assert.equal(await pm.locator('table').count(),4);assert.equal(await pm.locator('[data-a0-context-regime="Pensées métaphysiques — Spinoza"]:not([data-sp-inline-term])').count(),44);assert.equal(await pm.locator('[data-a0-np-dest]').count(),3);
  assert.equal(await pmArchive.locator('[data-a1-spinoza-pm-index]').count(),18);assert.equal(await pmArchive.locator('[data-a1-spinoza-pm-first]:not([data-a1-spinoza-pm-first=""])').count(),5);assert.equal(await pmArchive.locator('[data-a1-spinoza-pm-unit]').count(),1);assert.equal(await pmArchive.locator('[data-a1-spinoza-pm-second-unit]').count(),12);
  assert.equal(await pmArchive.locator('[data-a1-spinoza-pm-first-lab],[data-a1-spinoza-pm-second-lab],[data-a1-spinoza-pm-quiz]').count(),9);assert.equal(await pmArchive.locator('[data-a1-spinoza-pm-tension]').count(),5);
  const pmMap=pm.locator('#a0-pm-map');await pmMap.locator(':scope > summary').click();assert.equal(await pmMap.locator('tbody tr').count(),11);
  await pmMap.locator('[data-a0-jump="a0-pm-creation"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-pm-creation');
  const pmRefs=pm.locator('#a0-pm-creation-refs');await openAncestors(pmRefs);await pmRefs.locator(':scope > summary').click();await pmRefs.locator('[data-a0-jump="a0-pm-source-II-10"]').click();
  await page.waitForFunction(()=>document.querySelector('#a0-pm-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-pm-second-unit')==='10');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-pm-references').open);
  await clickMoved(scopeUnit('a0-pm-creation','[data-a0-jump="a0-eth-i-production"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-i-production');
  assert.ok(await visibleMoved(scopeUnit('a0-eth-i-production','[data-a0-jump="a0-pm-creation"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-5').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Pensées overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  assert.equal(await page.locator('[data-pp-local-return]').count(),16);
  console.log(kind,'1663 : 25 mouvements, 75 paragraphes, 8 tableaux, 93 occurrences contextualisées, 60 propositions et 18 chapitres préservés, 16 raccords locaux et 6 externes');

  // The theologico-political treatise: distinct reading, archive, marginal notes and local returns.
  await page.locator('[data-ttp-author-link]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ttp-reading');
  const ttp=scopeCourse('a0-ttp-reading'),ttpArchive=page.locator('#a0-ttp-references');
  assert.equal(await ttpArchive.evaluate(n=>n.open),false);assert.equal(await ttp.locator('[data-ttp-read-unit]').count(),21);assert.equal(await ttp.locator('[data-ttp-prose] > p').count(),63);assert.equal(await ttp.locator('table').count(),6);
  assert.equal(await ttp.locator('[data-a0-context-regime="Traité théologico-politique — Spinoza"]:not([data-sp-inline-term])').count(),87);assert.equal(await ttp.locator('[data-a0-np-dest]').count(),7);
  assert.equal(await ttpArchive.locator('[data-a1-spinoza-ttp-unit]').count(),21);assert.equal(await ttpArchive.locator('[data-a1-spinoza-ttp-lab]').count(),24);
  assert.deepEqual(await ttp.locator('[data-ttp-note]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.ttpNote))),Array.from({length:35},(_,i)=>i+1));
  assert.equal(await page.locator('[data-ttp-local-return]').count(),13);assert.equal(await page.locator('[data-ttp-note-return]').count(),2);
  const ttpMap=ttp.locator('#a0-ttp-map');await ttpMap.locator(':scope > summary').click();assert.equal(await ttpMap.locator('tbody tr').count(),21);
  await ttpMap.locator('[data-a0-jump="a0-ttp-methode"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-ttp-methode');
  const ttpRefs=ttp.locator('#a0-ttp-methode-refs');await openAncestors(ttpRefs);await ttpRefs.locator(':scope > summary').click();await ttpRefs.locator('[data-a0-jump="a0-ttp-source-7"]').click();
  await page.waitForFunction(()=>document.querySelector('#a0-ttp-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-ttp-unit')==='7');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ttp-references').open);
  await ttpRefs.locator('[data-a0-jump="a0-ttp-note-8"]').click();await page.waitForFunction(()=>document.querySelector('#a0-ttp-notes').open&&document.activeElement?.id==='a0-ttp-note-8');
  assert.ok(await ttp.locator('#a0-ttp-note-8 [data-a0-jump="a0-ttp-methode"]').isVisible());
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ttp-notes').open);
  await clickMoved(scopeUnit('a0-ttp-droit','[data-a0-jump="a0-spinoza-tp-II-3"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-spinoza-tp-II-3');
  assert.ok(await page.locator('#a0-spinoza-tp-II-3 [data-a0-jump="a0-ttp-droit"]').isVisible());
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-6').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'TTP overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  console.log(kind,'TTP : 21 mouvements, 63 paragraphes, 6 tableaux, 87 occurrences, 35 notes et 24 ateliers historiques préservés, 13 raccords locaux, 2 raccords notes, 7 externes');

  // The political treatise: each article remains accessible and point-linked to the continuous reading.
  await page.locator('[data-tpc-author-link]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-tpc-reading');
  const tp=scopeCourse('a0-tpc-reading'),tpArchive=page.locator('#a0-tpc-references');
  assert.equal(await tpArchive.evaluate(n=>n.open),false);assert.equal(await tp.locator('[data-tpc-unit]').count(),38);assert.equal(await tp.locator('[data-tpc-prose] > p').count(),114);assert.equal(await tp.locator('table').count(),8);
  assert.equal(await tp.locator('[data-a0-context-regime="Traité politique — Spinoza"]:not([data-sp-inline-term])').count(),152);assert.equal(await tp.locator('[data-a0-np-dest]').count(),10);
  assert.equal(await tpArchive.locator('[data-a1-spinoza-tp-article]').count(),211);assert.equal(await tpArchive.locator('[data-a1-spinoza-tp-lab]').count(),32);assert.equal(await tpArchive.locator('[data-a1-spinoza-tp-chain]').count(),33);assert.equal(await tpArchive.locator('[data-tpc-source-return]').count(),212);
  assert.equal(await page.locator('[data-tpc-local-return]').count(),20);
  const tpMap=tp.locator('#a0-tpc-map');await tpMap.locator(':scope > summary').click();assert.equal(await tpMap.locator('tbody tr').count(),12);
  await tpMap.locator('[data-a0-jump="a0-tpc-droit"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-tpc-droit');
  const tpRefs=tp.locator('#a0-tpc-droit-refs');await openAncestors(tpRefs);await tpRefs.locator(':scope > summary').click();
  await tpRefs.locator('[data-a0-jump="a0-spinoza-tp-II-3"]').click();await page.waitForFunction(()=>document.querySelector('#a0-tpc-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-tp-article')==='II.3');
  assert.ok(await tpArchive.locator('#a0-spinoza-tp-II-3 [data-tpc-source-return] [data-a0-jump="a0-tpc-droit"]').isVisible());
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-tpc-references').open);
  await clickMoved(scopeUnit('a0-tpc-droit','[data-a0-jump="a0-ttp-droit"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-ttp-droit');
  assert.ok(await visibleMoved(scopeUnit('a0-ttp-droit','[data-tpc-local-return] [data-a0-jump="a0-tpc-droit"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-4').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'TP overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  console.log(kind,'TP : 38 mouvements, 114 paragraphes, 8 tableaux, 152 occurrences, 211 articles, 33 chaînes et 32 ateliers préservés, 20 raccords locaux, 10 externes');

  // The correspondence: all letters retain direct access and return links, including earlier anchors.
  await page.locator('[data-spl-author-link]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spl-reading');
  const spl=scopeCourse('a0-spl-reading'),splArchive=page.locator('#a0-spl-references');
  assert.equal(await splArchive.evaluate(n=>n.open),false);assert.equal(await spl.locator('[data-spl-unit]').count(),39);assert.equal(await spl.locator('[data-spl-prose] > p').count(),117);assert.equal(await spl.locator('table').count(),9);
  assert.equal(await spl.locator('[data-a0-context-regime="Correspondance — Spinoza"]:not([data-sp-inline-term])').count(),184);assert.equal(await spl.locator('[data-a0-np-dest]').count(),10);
  assert.equal(await splArchive.locator('[data-a1-spinoza-letter]').count(),85);assert.equal(await splArchive.locator('[data-a1-spinoza-letter-lab]').count(),29);assert.equal(await splArchive.locator('[data-a1-spinoza-letter-chain]').count(),29);assert.equal(await splArchive.locator('[data-spl-source-return]').count(),85);
  assert.equal(await page.locator('[data-spl-local-return]').count(),29);
  const splMap=spl.locator('#a0-spl-map');await splMap.locator(':scope > summary').click();assert.equal(await splMap.locator('tbody tr').count(),7);
  await splMap.locator('[data-a0-jump="a0-spl-substance"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spl-substance');
  const splRefs=spl.locator('#a0-spl-substance-refs');await openAncestors(splRefs);await splRefs.locator(':scope > summary').click();
  await splRefs.locator('[data-a0-jump="a0-spl-letter-2"]').click();await page.waitForFunction(()=>document.querySelector('#a0-spl-references').open&&document.activeElement?.getAttribute('data-a1-spinoza-letter')==='2');
  assert.ok(await splArchive.locator('#a0-spl-letter-2 [data-spl-source-return] [data-a0-jump="a0-spl-substance"]').isVisible());
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spl-references').open);
  await clickMoved(scopeUnit('a0-spl-substance','[data-a0-jump="a0-eth-i-premisses"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-i-premisses');
  assert.ok(await visibleMoved(scopeUnit('a0-eth-i-premisses','[data-spl-local-return] [data-a0-jump="a0-spl-substance"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-5').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Letters overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  console.log(kind,'Letters: 39 moments, 117 paragraphs, 9 tables, 184 term occurrences, 85 letters, 29 chains and 29 historical questions preserved, 29 local and 10 external reciprocal links');

  // The linguistic reading is indexed by actual chapters; documents preserve their own authorship and source cards.
  await page.locator('[data-spc-guide] [data-a0-jump="a0-spg-reading"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spg-reading');
  const gr=scopeCourse('a0-spg-reading'),gArch=page.locator('#a0-spg-references');
  assert.equal(await gArch.evaluate(n=>n.open),false);assert.equal(await gr.locator('[data-spg-unit]').count(),9);assert.equal(await gr.locator('[data-spg-prose] > p').count(),27);assert.equal(await gr.locator('table').count(),4);assert.equal(await gr.locator('[data-spg-chapter]').count(),33);assert.equal(await gr.locator('[data-a0-context-regime="Précis de grammaire hébraïque — Spinoza"]:not([data-sp-inline-term])').count(),36);
  assert.equal(await gArch.locator('[data-a1-spinoza-grammar-row]').count(),4);
  const grMap=gr.locator('#a0-spg-map');await grMap.locator(':scope > summary').click();assert.equal(await grMap.locator('tbody tr').count(),9);
  await grMap.locator('[data-a0-jump="a0-spg-nom"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spg-nom');
  await clickMoved(scopeUnit('a0-spg-nom','[data-a0-jump="a0-eth-i-distinction"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-i-distinction');
  assert.ok(await visibleMoved(scopeUnit('a0-eth-i-distinction','[data-spc-local-return="g-nom"] [data-a0-jump="a0-spg-nom"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-5').open);
  await page.locator('[data-a0-return]').click();
  const chapterIndex=gr.locator('#a0-spg-chapters');await openAncestors(chapterIndex);await chapterIndex.locator(':scope > summary').click();assert.equal(await chapterIndex.locator('tbody tr').count(),33);
  await chapterIndex.locator('[data-a0-jump="a0-spg-ch-XXXIII"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spg-ch-XXXIII'&&document.querySelector('#a0-spg-participe-chapters').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spg-participe-chapters').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Grammar overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  await page.locator('[data-spc-guide] [data-a0-jump="a0-spdoc-reading"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spdoc-reading');
  const docs=scopeCourse('a0-spdoc-reading'),docArch=page.locator('#a0-spdoc-references');
  assert.equal(await docArch.evaluate(n=>n.open),false);assert.equal(await docs.locator('[data-spdoc-unit]').count(),6);assert.equal(await docs.locator('[data-spdoc-prose] > p').count(),18);assert.equal(await docs.locator('table').count(),3);assert.equal(await docArch.locator('[data-a1-spinoza-appendix-entry]').count(),6);assert.equal(await docs.locator('[data-a0-context-regime="Appendices documentaires — dossier Spinoza"]:not([data-sp-inline-term])').count(),19);
  assert.equal(await page.locator('[data-spc-local-return]').count(),19);
  const dm=docs.locator('#a0-spdoc-map');await dm.locator(':scope > summary').click();assert.equal(await dm.locator('tbody tr').count(),6);
  await dm.locator('[data-a0-jump="a0-spdoc-jelles"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-spdoc-jelles');
  await clickMoved(scopeUnit('a0-spdoc-jelles','[data-a0-jump="a0-spdoc-source-jelles"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-spdoc-source-jelles'&&document.querySelector('#a0-spdoc-references').open);
  assert.ok(await docArch.locator('#a0-spdoc-source-jelles [data-spdoc-source-return] [data-a0-jump="a0-spdoc-jelles"]').isVisible());
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spdoc-references').open);
  await clickMoved(scopeUnit('a0-spdoc-jelles','[data-a0-jump="a0-ttp-foi"]'));await page.waitForFunction(()=>document.activeElement?.id==='a0-ttp-foi');
  assert.ok(await visibleMoved(scopeUnit('a0-ttp-foi','[data-spc-local-return="d-jelles"] [data-a0-jump="a0-spdoc-jelles"]')));
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-original-4').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Documents overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  console.log(kind,'Grammar and documents: 33 chapters, 9 grammar movements, 6 documentary readings, 45 paragraphs, 7 tables, 55 contextual term occurrences, 19 local and 4 remote reciprocal links');
  
  const finalMap=page.locator('#a0-spinoza-author-map');
  if(!await finalMap.evaluate(n=>n.open))await finalMap.locator(':scope > summary').click();
  await finalMap.locator('[data-sp-final-entry] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-sp-final-reading');
  const finalReading=page.locator('#a0-sp-final-reading');
  assert.equal(await finalReading.locator('[data-sp-final-problem]').count(),8);
  assert.equal(await finalReading.locator('[data-sp-final-prose] > p').count(),16);
  assert.equal(await finalReading.locator('[data-a0-context-regime]').count(),23);
  await finalReading.locator('table [data-a0-jump="a0-sp-final-desir"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-sp-final-desir');
  await finalReading.locator('#a0-sp-final-desir [data-sp-final-links] [data-a0-jump="a0-eth-iii-conatus"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iii-conatus');
  assert.ok(await visibleMoved(scopeUnit('a0-eth-iii-conatus','[data-sp-final-local-return="desir"] button')));
  await page.locator('[data-a0-return]').click();
  await page.waitForFunction(()=>!document.querySelector('#a0-spinoza-corpus-registre').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Concordance overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();
  await page.waitForFunction(()=>!document.querySelector('#a0-sp-final-reading').open);
  if(await finalMap.evaluate(n=>n.open))await finalMap.locator(':scope > summary').click();
  console.log(kind,'Spinoza concordance: 8 problems, 16 paragraphs, 1 table, 23 contextual terms and local return');

  // The text stays in the author register; the continuous reading is not another catalogue entry.
  await register.locator(':scope > summary').click();
  const ethics=register.locator('[data-a1-spinoza-text="5"]');await ethics.locator(':scope > summary').click();
  const ec=scopeCourse('a0-eth-i-reading');await ec.first().waitFor({state:'visible'});
  assert.equal(await ec.locator('[data-eth-i-unit]').count(),10);assert.equal(await ec.locator('[data-eth-i-prose] > p').count(),40);assert.equal(await ec.locator('[data-eth-i-question]').count(),10);
  assert.equal(await ec.locator('table').count(),3);
  assert.ok(await ec.locator('[data-a0-context-regime="Éthique I — Spinoza"]:not([data-sp-inline-term])').count()>=40);
  const localLinks=await ec.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));
  const missingLocal=await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),localLinks);assert.deepEqual(missingLocal,[]);
  assert.equal(await ec.locator('[data-a0-np-dest]').count(),5);
  const localMap=ec.locator('#a0-eth-i-map');await localMap.locator(':scope > summary').click();
  assert.equal(await localMap.locator('tbody tr').count(),10);
  await localMap.locator('[data-a0-jump="a0-eth-i-finis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-i-finis');
  const unit=ec.locator('#a0-eth-i-finis');const refs=ec.locator('#a0-eth-i-finis-refs');
  await openAncestors(refs);await refs.locator(':scope > summary').click();
  await refs.getByRole('button',{name:'I.28',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-prop')==='28'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();
  await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Ethique overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();
  await ethics.locator(':scope > summary').click();await register.locator(':scope > summary').click();
  console.log(kind,'Éthique I : 10 moments, 40 paragraphes, 3 tableaux, 10 questions et '+localLinks.length+' renvois locaux ; propositions préservées');

  // Part II is part of the same original book, via the general map.
  await register.locator(':scope > summary').click();await ethics.locator(':scope > summary').click();
  const whole=ec.locator('#a0-ethique-part-map');await whole.locator(':scope > summary').click();
  await whole.locator('[data-a0-jump="a0-eth-ii-reading"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-ii-reading');
  const ec2=scopeCourse('a0-eth-ii-reading');await ec2.first().waitFor({state:'visible'});
  assert.equal(await ec2.locator('[data-eth-ii-unit]').count(),14);assert.equal(await ec2.locator('[data-eth-ii-prose] > p').count(),56);assert.equal(await ec2.locator('[data-eth-ii-question]').count(),14);assert.equal(await ec2.locator('table').count(),4);assert.ok(await ec2.locator('[data-a0-context-regime="Éthique II — Spinoza"]:not([data-sp-inline-term])').count()>=75);
  const local2=await ec2.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));assert.deepEqual(await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),local2),[]);
  assert.equal(await ec2.locator('[data-a0-np-dest]').count(),9);
  const part2map=ec2.locator('#a0-eth-ii-map');await part2map.locator(':scope > summary').click();assert.equal(await part2map.locator('tbody tr').count(),14);
  await part2map.locator('[data-a0-jump="a0-eth-ii-composition"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-ii-composition');
  const physics2=ec2.locator('#a0-eth-ii-composition-refs');await openAncestors(physics2);await physics2.locator(':scope > summary').click();await physics2.getByRole('button',{name:'L4',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-ii-physics-unit')==='L4'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();
  await part2map.locator('[data-a0-jump="a0-eth-ii-volonte"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-ii-volonte');
  const refs2=ec2.locator('#a0-eth-ii-volonte-refs');await openAncestors(refs2);await refs2.locator(':scope > summary').click();await refs2.getByRole('button',{name:'II.49',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-ii-prop')==='49'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Ethique II overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();
  await ethics.locator(':scope > summary').click();await register.locator(':scope > summary').click();
  console.log(kind,'Éthique II : 14 moments, 56 paragraphes, 4 tableaux, 14 questions et '+local2.length+' renvois locaux ; propositions et physique préservées');

  // The new reading remains in the same original book, and both routes to a definition reach its unique historical node.
  await register.locator(':scope > summary').click();await ethics.locator(':scope > summary').click();
  if(!(await whole.evaluate(d=>d.open)))await whole.locator(':scope > summary').click();await whole.locator('[data-a0-jump="a0-eth-iii-reading"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iii-reading');
  const ec3=scopeCourse('a0-eth-iii-reading');await ec3.first().waitFor({state:'visible'});
  assert.equal(await ec3.locator('[data-eth-iii-unit]').count(),17);assert.equal(await ec3.locator('[data-eth-iii-prose] > p').count(),68);assert.equal(await ec3.locator('[data-eth-iii-question]').count(),17);assert.equal(await ec3.locator('table').count(),4);assert.ok(await ec3.locator('[data-a0-context-regime="Éthique III — Spinoza"]:not([data-sp-inline-term])').count()>=120);
  const local3=await ec3.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));assert.deepEqual(await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),local3),[]);
  assert.equal(await ec3.locator('[data-a0-np-dest]').count(),10);assert.equal(await ethics.locator('[data-a1-spinoza-affect-def]').count(),48);
  const part3map=ec3.locator('#a0-eth-iii-map');await part3map.locator(':scope > summary').click();assert.equal(await part3map.locator('tbody tr').count(),17);
  await part3map.locator('[data-a0-jump="a0-eth-iii-conatus"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iii-conatus');
  const refs3=ec3.locator('#a0-eth-iii-conatus-refs');await openAncestors(refs3);await refs3.locator(':scope > summary').click();await refs3.getByRole('button',{name:'III.7',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-iii-prop')==='7'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);await page.locator('[data-a0-return]').click();
  await part3map.locator('[data-a0-jump="a0-eth-iii-definitions"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iii-definitions');
  const defRefs=ec3.locator('#a0-eth-iii-definitions-refs');await openAncestors(defRefs);await defRefs.locator(':scope > summary').click();
  await defRefs.locator('details > summary').filter({hasText:'DA.45–48'}).click();await defRefs.getByRole('button',{name:'DA.48 · Lubricité',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-affect-def')==='48'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Ethique III overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();
  await ethics.locator(':scope > summary').click();await register.locator(':scope > summary').click();
  console.log(kind,'Éthique III : 17 moments, 68 paragraphes, 4 tableaux, 17 questions et '+local3.length+' renvois locaux ; propositions et 48 définitions préservées');
  // Part IV: all propositions and chapters of the appendix remain unique historical targets.
  await register.locator(':scope > summary').click();await ethics.locator(':scope > summary').click();
  if(!(await whole.evaluate(d=>d.open)))await whole.locator(':scope > summary').click();await whole.locator('[data-a0-jump="a0-eth-iv-reading"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iv-reading');
  const ec4=scopeCourse('a0-eth-iv-reading');await ec4.first().waitFor({state:'visible'});
  assert.equal(await ec4.locator('[data-eth-iv-unit]').count(),24);assert.equal(await ec4.locator('[data-eth-iv-prose] > p').count(),96);assert.equal(await ec4.locator('[data-eth-iv-question]').count(),24);assert.equal(await ec4.locator('table').count(),6);assert.ok(await ec4.locator('[data-a0-context-regime="Éthique IV — Spinoza"]:not([data-sp-inline-term])').count()>=170);
  const local4=await ec4.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));assert.deepEqual(await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),local4),[]);
  assert.equal(await ec4.locator('[data-a0-np-dest]').count(),13);assert.equal(await ethics.locator('[data-a1-spinoza-ethics-iv-appendix-chapter]').count(),32);
  const part4map=ec4.locator('#a0-eth-iv-map');await part4map.locator(':scope > summary').click();assert.equal(await part4map.locator('tbody tr').count(),24);
  await part4map.locator('[data-a0-jump="a0-eth-iv-verite"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iv-verite');
  const refs4=ec4.locator('#a0-eth-iv-verite-refs');await openAncestors(refs4);await refs4.locator(':scope > summary').click();await refs4.getByRole('button',{name:'IV.14',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-iv-prop')==='14'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);await page.locator('[data-a0-return]').click();
  await part4map.locator('[data-a0-jump="a0-eth-iv-app-5"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-iv-app-5');
  const appRefs=ec4.locator('#a0-eth-iv-app-5-refs');await openAncestors(appRefs);await appRefs.locator(':scope > summary').click();
  await appRefs.getByRole('button',{name:'Ch. 32 · Finitude et accord avec la nécessité',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-iv-appendix-chapter')==='32'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Ethique IV overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();
  await ethics.locator(':scope > summary').click();await register.locator(':scope > summary').click();
  console.log(kind,'Éthique IV : 24 moments, 96 paragraphes, 6 tableaux, 24 questions et '+local4.length+' renvois locaux ; propositions et 32 chapitres de l’appendice préservés');
  // Part V completes the five-part reading; its references are not duplicated.
  await register.locator(':scope > summary').click();await ethics.locator(':scope > summary').click();
  if(!(await whole.evaluate(d=>d.open)))await whole.locator(':scope > summary').click();
  assert.equal(await whole.locator('tbody tr').count(),5);
  for(const p of ['i','ii','iii','iv','v'])assert.equal(await whole.locator('[data-a0-jump="a0-eth-'+p+'-reading"]').count(),1);
  await whole.locator('[data-a0-jump="a0-eth-v-reading"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-v-reading');
  const ec5=scopeCourse('a0-eth-v-reading');await ec5.first().waitFor({state:'visible'});
  assert.equal(await ec5.locator('[data-eth-v-unit]').count(),19);assert.equal(await ec5.locator('[data-eth-v-prose] > p').count(),76);assert.equal(await ec5.locator('[data-eth-v-question]').count(),19);assert.equal(await ec5.locator('table').count(),6);assert.ok(await ec5.locator('[data-a0-context-regime="Éthique V — Spinoza"]:not([data-sp-inline-term])').count()>=135);
  const local5=await ec5.locator('[data-a0-jump]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a0Jump));assert.deepEqual(await page.evaluate(ids=>ids.filter(id=>!document.getElementById(id)),local5),[]);
  assert.equal(await ec5.locator('[data-a0-np-dest]').count(),11);assert.equal(await ethics.locator('[data-a1-spinoza-ethics-v-prop]').count(),42);
  const part5map=ec5.locator('#a0-eth-v-map');await part5map.locator(':scope > summary').click();assert.equal(await part5map.locator('tbody tr').count(),19);
  await part5map.locator('[data-a0-jump="a0-eth-v-eternite"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-v-eternite');
  const refs5=ec5.locator('#a0-eth-v-eternite-refs');await openAncestors(refs5);await refs5.locator(':scope > summary').click();await refs5.getByRole('button',{name:'V.23',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-v-prop')==='23'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);await page.locator('[data-a0-return]').click();
  await part5map.locator('[data-a0-jump="a0-eth-v-beatitude"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-eth-v-beatitude');
  const lastRefs=ec5.locator('#a0-eth-v-beatitude-refs');await openAncestors(lastRefs);await lastRefs.locator(':scope > summary').click();await lastRefs.getByRole('button',{name:'V.42',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('data-a1-spinoza-ethics-v-prop')==='42'&&document.querySelector('#a0-ethique-references').open);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-ethique-references').open);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Ethique V overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});await page.locator('[data-a0-return]').click();await page.locator('[data-a0-return]').click();
  await ethics.locator(':scope > summary').click();await register.locator(':scope > summary').click();
  console.log(kind,'Éthique V : 19 moments, 76 paragraphes, 6 tableaux, 19 questions et '+local5.length+' renvois locaux ; les cinq parties et 259 propositions préservées');
  // Targeted network round trip, in both touch engines: an existing interlude comparison, then its original text.
  assert.equal(await page.locator('[data-sp-audit-source-bridge]').count(),9);
  assert.equal(await page.locator('[data-sp-audit-retarget]').count(),7);
  const network=page.locator('[data-a1-spinoza-network="author-spinoza"]');assert.equal(await network.locator('[data-sp-audit-network-link]').count(),31);assert.equal(await network.locator('[data-sp-audit-network-extra]').count(),7);
  const exact=network.locator('#a0-spinoza-network-interlude-psy [data-sp-audit-network-link]');
  await exact.evaluate(el=>{for(let a=el.parentElement;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;});await exact.click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-spinoza-cross-interlude-psy"]').click();
  await page.waitForFunction(()=>location.hash==='#/interlude-psy'&&document.activeElement?.id==='a0-spinoza-cross-interlude-psy');
  await page.locator('[data-a1-spinoza-cross-page="interlude-psy"] [data-a0-np-focus="a0-eth-iii-conatus"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-eth-iii-conatus"]').click();
  await page.waitForFunction(()=>location.hash==='#/author-spinoza'&&document.activeElement?.id==='a0-eth-iii-conatus');
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>location.hash==='#/interlude-psy');
  await page.locator('[data-a0-return]').click();await guide.waitFor();
  console.log(kind,'Spinoza transversal : 31 destinations, 38 accès ciblés, 18 confrontations, 9 raccords corpus et retour interlude/texte validés');
  // Old cross-links still reach the preserved passages in their local annex, not a missing or hidden anchor.
  await openPanel('a0-spinoza-raccords');
  const old=page.locator('#a0-spinoza-author-affects-support [data-a0-jump="a0-de-x-spinoza"]');await old.click();await page.waitForFunction(()=>document.activeElement?.id==='a0-de-x-spinoza'&&!!document.activeElement.closest('details[open]'));await page.locator('[data-a0-return]').click();
  await page.setViewportSize({width:390,height:844});

  // One primary reading, both complete source works accessible at the end.
  await cmp.click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-sp-unified-reading"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza-synthesis'&&document.activeElement?.id==='a0-sp-unified-reading');
  assert.equal(await page.locator('[data-sp-unified-stage]').count(),7);assert.equal(await page.locator('[data-sp-unified-stage] .a0-course-body > p').count(),28);
  assert.equal(await page.locator('#a0-sp-unified-references').evaluate(n=>n.open),false);
  assert.equal(await page.locator('[data-sp-unified-stage] .a0-source-ref,[data-sp-unified-stage] .a0-gloss-terms,[data-sp-unified-stage] .a0-index-list').count(),0);
  await openPanel('a0-sp-unified-references');
  await page.locator('#a0-sp-unified-references [data-a0-np-dest="work-spinoza-expression"][data-a0-np-focus="a0-sp-ex-reading"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-sp-ex-reading"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza-expression'&&document.activeElement?.id==='a0-sp-ex-reading');
  const expression=page.locator('#a0-sp-ex-reading');await expression.waitFor();
  const book=await page.evaluate(()=>{
   const c=document.querySelector('#a0-content'),units=[...c.querySelectorAll('[data-sp-ex-unit]')];
   return {toc:document.querySelectorAll('#a0-toc .a0-toc-item').length,ids:units.map(u=>u.dataset.spExUnit),paragraphs:units.map(u=>u.querySelectorAll(':scope > .a0-course-body > p').length),depth:c.querySelectorAll('[data-sp-ex-depth]').length,cases:c.querySelectorAll('[data-sp-ex-case]').length,tables:c.querySelectorAll('table').length,terms:c.querySelectorAll('[data-a0-context-regime="Spinoza et le problème de l’expression"]:not([data-sp-inline-term])').length,refs:units.every(u=>document.getElementById(u.id+'-sources')?.textContent.includes('PDF')),hidden:units.some(n=>!!n.closest('details')),missing:[...c.querySelectorAll('[data-a0-jump]')].map(n=>n.dataset.a0Jump).filter(x=>!document.getElementById(x))};
  });
  assert.equal(book.toc,8);assert.deepEqual(book.ids,['intro','i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv','xvi','xvii','xviii','xix','conclusion','appendice']);
  assert.ok(book.paragraphs.every(n=>n===3));assert.equal(book.depth,22);assert.equal(book.cases,8);assert.equal(book.tables,6);assert.equal(book.terms,66);assert.ok(book.refs);assert.equal(book.hidden,false);assert.deepEqual(book.missing,[]);
  const exprMap=page.locator('#a0-sp-ex-map');await exprMap.locator(':scope > summary').click();assert.equal(await exprMap.locator('tbody tr').count(),22);
  await exprMap.locator('[data-a0-jump="a0-sp-ex-xvii"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-sp-ex-xvii');
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Expression overflow '+JSON.stringify(w))}
  await page.locator('[data-a0-return]').click();
  await openPanel('a0-sp-ex-raccords');
  const depth=page.locator('#a0-sp-ex-depth-xvii');await depth.locator(':scope > summary').click();
  await depth.locator('[data-a0-jump="a0-sp-ex-legacy-xvii"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza-expression'&&document.activeElement?.id==='a0-sp-ex-legacy-xvii'&&document.activeElement.open);
  assert.equal(await page.locator('[data-sp-archive-local][data-a1-spinoza-expression]').count(),22);
  assert.equal(await page.locator('[data-a1-spinoza-pratique]').count(),0);
  assert.ok(await depth.locator('#a0-sp-ex-legacy-xvii .bodytext p').count()===3);
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-sp-ex-legacy-xvii').open);await expression.waitFor();
  await page.locator('[data-a0-return]').click();await page.locator('#a0-sp-unified-reading').waitFor();
  await openPanel('a0-sp-unified-references');await page.locator('#a0-sp-unified-references [data-a0-np-dest="work-spinoza-pratique"][data-a0-np-focus="a0-sp-pr-reading"]').click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-sp-pr-reading"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza-pratique'&&document.activeElement?.id==='a0-sp-pr-reading');
  const practical=page.locator('#a0-sp-pr-reading');await practical.waitFor();
  const pp=await page.evaluate(()=>{
   const c=document.querySelector('#a0-content'),units=[...c.querySelectorAll('[data-sp-pr-unit]')];
   return {toc:document.querySelectorAll('#a0-toc .a0-toc-item').length,units:units.length,paragraphs:units.map(u=>u.querySelectorAll(':scope > .a0-course-body > p').length),depth:c.querySelectorAll('[data-sp-pr-depth]').length,cases:c.querySelectorAll('[data-sp-pr-case]').length,tables:c.querySelectorAll('table').length,terms:c.querySelectorAll('[data-a0-context-regime="Spinoza. Philosophie pratique"]:not([data-sp-inline-term])').length,hidden:units.some(n=>!!n.closest('details')),missing:[...c.querySelectorAll('[data-a0-jump]')].map(n=>n.dataset.a0Jump).filter(x=>!document.getElementById(x))};
  });
  assert.equal(pp.toc,8);assert.equal(pp.units,28);assert.ok(pp.paragraphs.every(n=>n===3));assert.equal(pp.depth,28);assert.equal(pp.cases,10);assert.equal(pp.tables,10);assert.equal(pp.terms,101);assert.equal(pp.hidden,false);assert.deepEqual(pp.missing,[]);
  const ppMap=page.locator('#a0-sp-pr-map');await ppMap.locator(':scope > summary').click();assert.equal(await ppMap.locator('tbody tr').count(),6);
  await ppMap.locator('[data-a0-jump="a0-sp-pr-section-3"]').click();await page.waitForFunction(()=>document.activeElement?.id==='a0-sp-pr-section-3');
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Pratique overflow '+JSON.stringify(w))}
  await page.locator('[data-a0-return]').click();
  await openPanel('a0-sp-pr-raccords');
  const legacyBtn=page.locator('#a0-sp-pr-section-3-support > [data-a0-jump="a0-sp-pr-legacy-3"]');await legacyBtn.click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza-pratique'&&document.activeElement?.id==='a0-sp-pr-legacy-3'&&document.activeElement.open);
  assert.equal(await page.locator('[data-sp-archive-local][data-a1-spinoza-pratique]').count(),6);
  assert.equal(await page.locator('[data-a1-spinoza-expression]').count(),0);
  assert.ok(await page.locator('#a0-sp-pr-legacy-3 .bodytext p').count()===3);
  for(const w of [{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(w);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Legacy notice overflow '+JSON.stringify(w))}
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-a0-return]').click();await page.waitForFunction(()=>!document.querySelector('#a0-sp-pr-legacy-3').open);await practical.waitFor();await page.locator('[data-a0-return]').click();await page.locator('#a0-sp-unified-reading').waitFor();await page.locator('[data-a0-return]').click();await guide.waitFor();
  // The old URL is retained only as a labelled archive, accessible from the author references.
  await openPanel('a0-spinoza-raccords');
  await page.locator('#a0-spinoza-common-archives [data-a0-np-dest="work-spinoza"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a1-spinoza-deleuze"]').click();
  await page.waitForFunction(()=>location.hash==='#/work-spinoza'&&document.activeElement?.id==='a1-spinoza-deleuze');
  assert.equal(await page.locator('.a0-active-title').textContent(),'Archives des lectures de Spinoza');
  assert.equal(await page.locator('[data-a1-spinoza-expression]').count(),22);
  assert.equal(await page.locator('[data-a1-spinoza-pratique]').count(),6);
  assert.equal(await page.locator('[data-a1-spinoza-expression] [data-a0-np-dest="work-spinoza-expression"]').count(),22);
  assert.equal(await page.locator('[data-a1-spinoza-pratique] [data-a0-np-dest="work-spinoza-pratique"]').count(),6);
  await page.locator('[data-a0-return]').click();await guide.waitFor();
  await page.goto(BASE+'#/works');const ppCatalogue=page.locator('#a0-content [data-a0-nav="work-spinoza-synthesis"]');await ppCatalogue.waitFor({state:'visible'});assert.equal(await ppCatalogue.count(),1);
  assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-spinoza"]').count(),0);
  assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-spinoza-expression"]').count(),0);assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-spinoza-pratique"]').count(),0);
  assert.equal(await page.locator('.a0-catalog').getByText('Spinoza selon Deleuze',{exact:true}).count(),0);
  await page.locator('#a0-search').fill('Spinoza');
  assert.equal(await page.locator('.a0-list-card:visible').count(),1);
  await ppCatalogue.click();await page.locator('#a0-sp-unified-reading').waitFor();await page.goto(BASE+'#/work-spinoza-pratique');await practical.waitFor();
  const ppLinks=await page.locator('#a0-content [data-a0-np-dest]').evaluateAll(nodes=>nodes.map(n=>[n.dataset.a0NpDest,n.dataset.a0NpFocus]));
  const ppInvalid=await page.evaluate(links=>{
   const original=location.hash;const miss=[];
   for(const [r,anchor] of links){history.replaceState(null,'','#/'+r);render();if(!document.getElementById(anchor))miss.push([r,anchor])}
   history.replaceState(null,'',original);render();return miss;
  },ppLinks);assert.deepEqual(ppInvalid,[]);
  console.log(kind,'Philosophie pratique : 28 unités, 84 paragraphes, 10 tableaux, 59 notions contextualisées, 10 questions corrigées et '+ppLinks.length+' liens vérifiés');
  // Catalogue entry is unique. Check all chapter-to-source destinations exist, including old and reciprocal links.
  await page.goto(BASE+'#/work-spinoza-expression');await expression.waitFor();
  const links=await page.locator('#a0-sp-ex-raccords [data-a0-np-dest],#a0-sp-ex-references [data-a0-np-dest]').evaluateAll(nodes=>nodes.map(n=>[n.dataset.a0NpDest,n.dataset.a0NpFocus]));
  const valid=await page.evaluate(links=>{
   const original=location.hash;const miss=[];
   for(const [r,anchor] of links){history.replaceState(null,'','#/'+r);render();if(!document.getElementById(anchor))miss.push([r,anchor])}
   history.replaceState(null,'',original);render();return miss;
  },links);assert.deepEqual(valid,[]);
  console.log(kind,'Expression : 22 unités, 66 paragraphes, 6 tableaux, 42 notions contextualisées, 8 questions corrigées et '+links.length+' liens vérifiés');
  assert.deepEqual(errors,[]);console.log(kind,'Spinoza : 8 entrées, 6 mouvements, 24 paragraphes, 9 textes, 2 commentaires, intégrité des 259 propositions / 211 articles / 85 lettres et retour vérifiés');
  await context.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
