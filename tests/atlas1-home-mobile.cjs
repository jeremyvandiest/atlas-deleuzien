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
    if(route==='works')assert.equal(await page.locator('.a0-catalog [data-a0-nav="work-bergson"]').count(),1);
   }
   assert.deepEqual(errors,[]);
   console.log(kind,viewport.width+'×'+viewport.height,'6/6 liens verticaux tactiles, pleine hauteur sans défilement');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
