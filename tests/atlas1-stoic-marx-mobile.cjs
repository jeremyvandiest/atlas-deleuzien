const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
(async()=>{
 const kind=process.env.ATLAS_BROWSER||'chromium',browser=await ({chromium,webkit}[kind]).launch();
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const open=async id=>{const el=page.locator('#'+id);if(!await el.evaluate(n=>n.open))await el.locator(':scope > summary').click();return el};
  const go=async route=>{await page.goto(BASE+'#/'+route);await page.waitForFunction(r=>window.ATLAS1_V11&&document.querySelector('.a0-app')?.dataset.a0Route===r,route)};
  const cases=[['author-stoiciens','stoic','manuel',10,4,2],['author-stoiciens','stoic','entretiens',61,27,12,3],['author-stoiciens','stoic','pensees',78,32,12,13],['author-stoiciens','stoic','breviete',20,8,3],['author-stoiciens','stoic','tranquillite',21,8,3,3],['author-stoiciens','stoic','colere',70,24,9,6],['author-stoiciens','stoic','heureuse',24,8,3,2],['author-stoiciens','stoic','providence',13,8,3,2],['author-stoiciens','stoic','lucilius',262,114,54,36],['author-marx','marx','introduction',12,4,3],['author-marx','marx','capital-i',291,146,52,9],['author-marx','marx','manuscrits-1844',108,44,17,14],['author-marx','marx','theses-feuerbach',11,9,4,3],['author-marx','marx','ideologie-allemande',126,68,39,6],['author-stoiciens','stoic','diogene-vii',161,68,40,16],['author-marx','marx','manifeste',60,25,17,6],['author-marx','marx','gotha',40,20,12,7],['author-marx','marx','brumaire',18,10,7,2],['author-marx','marx','capital-ii',167,86,46,28],['author-marx','marx','capital-iii',380,247,148,54],['author-marx','marx','grundrisse',509,431,308,18]];
  for(const [route,kind,book,count,terms,links,sources=1] of cases){
   await go(route);
   const id='a0-original-'+kind+'-'+book,el=page.locator('#'+id);
   assert.equal(await el.count(),1);
   await open(id);
   assert.equal(await el.locator('[data-sm-unit]').count(),count);
   assert.equal(await el.locator('[data-sm-prose] > p').count(),count*3);
   assert.equal(await el.locator('[data-sm-unit] a,[data-sm-unit] button,[data-sm-unit] details').count(),0);
   assert.equal(await el.locator('#'+id+'-support [data-a0-context-regime]').count(),terms);
   const grouped=await el.locator('#'+id+'-support [data-sm-link-count]').evaluateAll(nodes=>nodes.map(n=>({count:Number(n.dataset.smLinkCount),route:n.querySelector(':scope > [data-a0-np-dest]')?.dataset.a0NpDest,focus:n.querySelector(':scope > [data-a0-np-dest]')?.dataset.a0NpFocus,contexts:n.querySelectorAll('li').length})));
   assert.equal(grouped.reduce((sum,g)=>sum+g.count,0),links);
   assert.equal(new Set(grouped.map(g=>g.route+'|'+g.focus)).size,grouped.length);
   for(const g of grouped){assert.ok(g.route&&g.focus);assert.equal(g.contexts,g.count>1?g.count:0)}
   assert.equal(await el.locator('#'+id+'-sources a[href^="https://"]').count(),sources);
   assert.equal(await el.locator('#'+id+'-sources').evaluate(n=>n.open),false);
   const map=await open(id+'-map');
   assert.equal(await map.locator('table').count(),1);assert.equal(await el.locator('#'+id+'-support table').count(),1);
   assert.equal(await map.locator('tbody tr').count(),count);
   const last=map.locator('[data-a0-jump]').last(),focus=await last.getAttribute('data-a0-jump');
   await last.click();await page.waitForFunction(id=>document.activeElement?.id===id,focus);
   for(const viewport of [{width:390,height:844},{width:844,height:390}]){
    await page.setViewportSize(viewport);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no overflow '+id+' '+viewport.width)
   }
   await page.setViewportSize({width:390,height:844});
   await open(id+'-support');
   const term=el.locator('#'+id+'-support [data-a0-context-regime]').first();
   assert.ok(await term.evaluate(n=>!!GLOSS_CONTEXTS[n.dataset.a0LocalTerm]?.[n.dataset.a0ContextRegime]?.definition));
  }
  await go('author-marx');
  await open('a0-original-marx-grundrisse');await open('a0-original-marx-grundrisse-support');
  const direct='a0-original-marx-capital-iii-ii-forme',origin='a0-original-marx-grundrisse-f1-forme';
  await page.locator('#a0-original-marx-grundrisse-support [data-a0-np-focus="'+direct+'"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="'+direct+'"]').click();
  await page.waitForFunction(id=>document.activeElement?.id===id,direct);
  await open('a0-original-marx-capital-iii-support');
  const localReturn=page.locator('#a0-original-marx-capital-iii-support [data-sm-return-target="'+direct+'"] [data-a0-np-focus="'+origin+'"]');
  assert.equal(await localReturn.count(),1);await localReturn.click();
  await page.locator('#a0-dialog [data-a0-confirm-target="'+origin+'"]').click();
  await page.waitForFunction(id=>document.activeElement?.id===id,origin);
  assert.equal(await page.locator('#a0-original-marx-programme').count(),0);assert.ok((await page.locator('#a0-original-marx-library > .bodytext').textContent()).includes('périmètre choisi est désormais couvert'));await go('author-stoiciens');assert.equal(await page.locator('#a0-original-stoic-programme').count(),0);const id='a0-original-stoic-manuel';
  await open(id);await open(id+'-support');
  await page.locator('#'+id+'-support [data-a0-np-dest="work-lds"]').click();
  await page.locator('#a0-dialog [data-a0-confirm-target="a0-la-x-lds-prop"]').click();
  await page.waitForFunction(()=>document.querySelector('.a0-app')?.dataset.a0Route==='work-lds');
  const back=page.locator('#a0-la-x-lds-prop [data-sm-return="i-ii"] [data-a0-np-dest="author-stoiciens"]');
  for(const anc of await back.evaluate(n=>{const a=[];for(let p=n.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)a.unshift(p.id);return a}))await open(anc);
  await back.click();await page.locator('#a0-dialog [data-a0-confirm-target="a0-original-stoic-manuel-i-ii"]').click();
  await page.waitForFunction(()=>document.querySelector('.a0-app')?.dataset.a0Route==='author-stoiciens'&&document.querySelector('#a0-original-stoic-manuel')?.open);
  assert.deepEqual(errors,[]);
  console.log(kind,'Stoïciens / Marx : 21 entrées, 2442 mouvements, 7326 paragraphes, cartes et retour réciproque, portrait/paysage OK');
  await ctx.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
