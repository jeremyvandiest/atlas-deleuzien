/* Atlas 0 · prototype V11. Read-only adapter for the established Atlas 1 renderers. */
(function(){
'use strict';
if(window.ATLAS0_V11 || typeof PAGE_HANDLERS==='undefined')return;
const baseGo=go,baseCurrent=current,baseAfter=afterRender,baseTerm=openTerm;
const key='atlas0-v11-reading-v1';
const readStore=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}};
let store=readStore(),activeRoute='',jumpStack=[],lastDetails=null,scrollTimer=0,glossPage=0,pendingJump='';
if(!Array.isArray(store.trail))store.trail=store.trail?[store.trail]:[];
let state={};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=n=>String(n?.textContent||'').replace(/\s+/g,' ').trim();
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
const active=()=>baseCurrent().split('/')[0]==='atlas0';
const route=()=>baseCurrent().split('/').slice(1).join('/')||'work-bergson';
const split=r=>{const parts=r.split('/');let arg='';try{arg=decodeURIComponent(parts.slice(1).join('/'))}catch{arg=parts.slice(1).join('/')}return [parts[0],arg]};
const types=[['authors','Auteurs','Comprendre une pensée'],['works','Œuvres','Suivre un raisonnement'],['concepts','Concepts','Suivre une transformation'],['glossary','Glossaire','Retrouver un sens local'],['routes','Routes','Traverser un problème'],['interludes','Interludes','Situer un territoire intellectuel']];
const catalogs={authors:AUTHORS,works:WORKS,routes:ROUTES,interludes:INTERLUDES};
const records=[...AUTHORS,...WORKS,...ROUTES,...INTERLUDES];
const group=r=>{const [p]=split(r);return p==='concept'?'concepts':p==='glossary'?'glossary':p.startsWith('author-')?'authors':p.startsWith('work-')?'works':p.startsWith('route-')?'routes':p.startsWith('interlude-')?'interludes':types.some(t=>t[0]===p)?p:''};
const groupName=r=>types.find(t=>t[0]===group(r))?.[1]||'Laboratoire';
const titleFor=r=>{const [p,arg]=split(r);return records.find(x=>x.page===p)?.name||records.find(x=>x.page===p)?.title||((p==='concept'||p==='glossary')&&arg?arg:types.find(t=>t[0]===p)?.[1])||'Atlas 0'};
const adapted=r=>{const [p]=split(r);return !!group(r)&&(p==='concept'||p==='glossary'||types.some(t=>t[0]===p)||typeof PAGE_HANDLERS[p]==='function')};
const button=(label,attrs='',cls='a0-button')=>'<button type="button" class="'+cls+'" '+attrs+'>'+e(label)+'</button>';
const link=(r,label,cls='a0-link')=>button(label,'data-a0-nav="'+e(r)+'"',cls);
const withSource=(r,fn)=>{const saved=current;current=()=>r;try{return fn()}finally{current=saved}};
function sourceMain(r){
  const [p,arg]=split(r);
  const html=withSource(r,()=>resolvePageHandler(p,arg)());
  const tpl=document.createElement('template');tpl.innerHTML=html;
  const main=tpl.content.querySelector('main');
  if(!main)throw Error('Atlas 0 : contenu source indisponible');
  return main.innerHTML;
}
function persist(){try{localStorage.setItem(key,JSON.stringify(store))}catch{}}
function savePosition(){
 const root=document.querySelector('.a0-app');if(!root||!activeRoute)return;
 const blocks=[...root.querySelectorAll('[data-a0-section]')];const top=100;
 const section=blocks.filter(b=>b.getBoundingClientRect().top<=top).at(-1)||blocks[0];
 const previous=store[activeRoute]||{};
 store[activeRoute]={...previous,y:window.scrollY||0,anchor:section?.id||'',open:[...root.querySelectorAll('details[data-a0-detail][open]')].map(d=>d.dataset.a0Detail),focus:root.classList.contains('a0-focus'),table:root.dataset.tableView||'auto',query:root.querySelector('#a0-search')?.value??previous.query??'',letter:state.letter||'',filter:root.querySelector('#a0-filter')?.value||'',page:glossPage};
 persist();
}
function navigate(r,remember=true){
 if(!adapted(r)&&r!=='lab'){baseGo(r);return}
 closeDialog();
 if(active()&&remember){savePosition();const old=route();if(old!==r){store.trail.push({route:old,from:window.scrollY});if(store.trail.length>24)store.trail.shift();persist()}}
 baseGo('atlas0/'+r);
}
go=function(r){
 if(active()&&typeof r==='string'&&adapted(r)){navigate(r);return}
 if(active())savePosition();
 return baseGo.apply(this,arguments);
};
function categoryNav(r){return types.map(([id,label,desc])=>link(id,label,'a0-category'+(group(r)===id?' is-current':''))).join('')}
function navGroup(r){
 return '<nav class="a0-categories" aria-label="Explorer les catégories">'+categoryNav(r)+'</nav>';
}
function viewTitle(r){const [p,arg]=split(r);return p==='glossary'&&arg?'Glossaire · '+arg:titleFor(r)}
function breadcrumb(r){
 const g=group(r),[p,arg]=split(r);
 return '<nav class="a0-breadcrumb" aria-label="Fil d’Ariane">'+button('Atlas','data-a0-exit','a0-link')+'<span aria-hidden="true">/</span>'+link('lab','Atlas 0')+(g?'<span aria-hidden="true">/</span>'+((p===g&&!arg)?'<span aria-current="page">'+e(groupName(r))+'</span>':link(g,groupName(r))+'<span aria-hidden="true">/</span><span aria-current="page">'+e(titleFor(r))+'</span>'):'')+'</nav>';
}
function lab(){
 return '<div class="a0-lab a0-intro"><div class="a0-kicker">Atlas 0 · Laboratoire V11</div><h2>Lire sans perdre le fil.</h2><p>Une nouvelle grammaire de lecture, expérimentée sur le corpus réel d’Atlas 1. Les contenus et leur version d’origine restent accessibles.</p>'+link('work-bergson','Ouvrir Le Bergsonisme →','a0-primary')+'<div class="a0-lab-grid">'+types.map(([r,n,d])=>'<article><h3>'+e(n)+'</h3><p>'+e(d)+'</p>'+link(r,'Explorer →')+'</article>').join('')+'</div></div>';
}
function listMarkup(r){
 const label=groupName(r),desc=types.find(t=>t[0]===r)?.[2]||'';
 const tier=r==='authors'?'<option value="">Tous les auteurs</option><option value="essential">Essentiels</option><option value="major">Majeurs</option><option value="secondary">Secondaires</option>':'';
 const list=r==='concepts'?CONCEPT_NAV_TERMS.map(n=>({name:n,desc:getConceptRecord(n).hook,page:'concept/'+encodeURIComponent(n)})):catalogs[r];
 const cards=list.map(x=>'<article class="a0-list-card" data-a0-filter-text="'+e(norm((x.name||x.title)+' '+(x.desc||'')))+'" data-a0-tier="'+e(x.tier||'')+'">'+(x.year?'<span class="a0-card-meta">'+e(x.year)+'</span>':'')+'<h3>'+link(x.page,x.name||x.title,'a0-entry-link')+'</h3><p>'+e(x.desc||'')+'</p></article>').join('');
 return '<div class="a0-list-intro"><span class="a0-kicker">'+e(desc)+'</span><h2>'+e(label)+'</h2>'+(r==='concepts'?'<p>Étudier la genèse et les transformations d’une grande notion. Pour une définition locale rapide : '+link('glossary','Glossaire')+'.</p>':'')+'</div><div class="a0-list-controls"><label>Rechercher<input id="a0-search" type="search" placeholder="Rechercher dans '+e(label.toLowerCase())+'"></label>'+(tier?'<label>Catégorie<select id="a0-filter">'+tier+'</select></label>':'')+'<button type="button" class="a0-button" data-a0-compact aria-pressed="false">Vue compacte</button></div><p class="a0-count" aria-live="polite"></p><div class="a0-catalog">'+cards+'</div>';
}
function glossaryMarkup(arg){
 const contexts=[...new Set(Object.values(GLOSS_CONTEXTS).flatMap(x=>Object.keys(x)))].sort((a,b)=>a.localeCompare(b,'fr'));
 return '<div class="a0-list-intro"><span class="a0-kicker">Index des sens locaux</span><h2>Glossaire</h2><p>Retrouve une définition à la demande. Pour suivre l’histoire et le fonctionnement d’une grande notion : '+link('concepts','Concepts')+'.</p></div><div class="a0-gloss-tools"><div class="a0-list-controls"><label>Terme, auteur ou œuvre<input id="a0-search" type="search" value="'+e(arg)+'" placeholder="Ex. durée"></label><label>Régime<select id="a0-filter"><option value="">Tous les contextes</option>'+contexts.map(c=>'<option>'+e(c)+'</option>').join('')+'</select></label></div><nav class="a0-alphabet" aria-label="Index alphabétique">'+['Tous',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(a=>button(a,'data-a0-letter="'+(a==='Tous'?'':a)+'" aria-pressed="'+(a==='Tous')+'"','a0-letter')).join('')+'</nav></div><p class="a0-count" aria-live="polite"></p><div id="a0-gloss-results" class="a0-gloss-results"></div><nav class="a0-paging" aria-label="Pages du glossaire">'+button('Précédent','data-a0-page="-1"')+'<span id="a0-gloss-page"></span>'+button('Suivant','data-a0-page="1"')+'</nav>';
}
function original(r){return sourceMain(r)}
function app(){
 const r=route(),[p,arg]=split(r),isList=types.some(t=>t[0]===p)&&p!=='glossary';
 let body;
 if(r==='lab')body=lab();
 else if(p==='glossary')body=glossaryMarkup(arg);
 else if(isList)body=listMarkup(p);
 else if(adapted(r))body=original(r);
 else body='<h2>Dossier non disponible dans le laboratoire</h2>'+link('work-bergson','Revenir au Bergsonisme');
 return '<div class="app a0-app" data-a0-route="'+e(r)+'" data-table-view="auto"><header class="a0-top"><div class="a0-top-inner"><button type="button" class="a0-brand" data-a0-nav="lab"><img src="./atlas-bull.svg" alt="" width="34" height="34"><span><strong>ATLAS 0</strong><small>Laboratoire V11</small></span></button><div class="a0-top-actions">'+button('Explorer','data-a0-dialog="explore"','a0-mobile-action')+button('Sommaire','data-a0-dialog="toc"','a0-mobile-action a0-toc-toggle')+button('Lecture calme','data-a0-focus aria-pressed="false"','a0-top-button')+button('Quitter','data-a0-exit','a0-top-button')+'</div></div><div class="a0-returnbar" hidden><button type="button" data-a0-return>← Revenir au passage</button></div><div class="a0-progress" role="progressbar" aria-label="Position dans le dossier" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"><span></span></div></header><div class="a0-layout"><aside class="a0-sidebar">'+navGroup(r)+'<div class="a0-side-toc"><p class="a0-side-title">Dans ce dossier</p><nav id="a0-toc" aria-label="Sommaire du dossier"></nav></div></aside><main class="main a0-main">'+breadcrumb(r)+'<div id="a0-content">'+body+'</div></main></div><dialog class="a0-dialog" id="a0-dialog"><div class="a0-dialog-header"><h2 id="a0-dialog-title"></h2><button type="button" aria-label="Fermer le panneau" data-a0-close-dialog>×</button></div><div id="a0-dialog-body"></div></dialog><div class="a0-bottom-tools" hidden><button type="button" data-a0-close-current>Fermer le volet</button></div></div>';
}
function main(){return document.querySelector('#a0-content')}
function dialog(title,html){
 const d=document.getElementById('a0-dialog');if(!d)return;
 document.getElementById('a0-dialog-title').textContent=title;
 document.getElementById('a0-dialog-body').innerHTML=html;
 if(!d.open)d.showModal();
}
function closeDialog(){const d=document.getElementById('a0-dialog');if(d?.open)d.close()}
function setToc(){
 const c=main(),toc=document.getElementById('a0-toc');if(!c||!toc)return;
 let sections=[...c.children].filter(x=>x.matches('section,article,.section-card,.a0-map-shell')&&x.querySelector('h2,h3'));
 sections.forEach((s,i)=>{if(!s.id)s.id='a0-section-'+i;s.dataset.a0Section='';const h=s.querySelector('h2,h3');s.dataset.a0Title=text(h);});
 const tocHtml=sections.map(s=>button(s.dataset.a0Title,'data-a0-jump="'+e(s.id)+'"','a0-toc-item')).join('');
 toc.innerHTML=tocHtml||'<span class="a0-empty-toc">Choisis un dossier pour suivre sa lecture.</span>';
 const sidebar=document.querySelector('.a0-side-toc');if(sidebar)sidebar.hidden=!sections.length;
 document.querySelector('.a0-toc-toggle')?.toggleAttribute('hidden',!sections.length);
}
function reveal(id,remember=true){
 const dest=document.getElementById(id);if(!dest)return false;
 if(remember){jumpStack.push({y:window.scrollY,focus:document.activeElement?.id||''});if(jumpStack.length>24)jumpStack.shift();updateReturn()}
 let parent=dest;while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement}
 closeDialog();
 requestAnimationFrame(()=>{dest.scrollIntoView({block:'start',behavior:'auto'});if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1;dest.focus({preventScroll:true});});
 return true;
}
function updateReturn(){
 const el=document.querySelector('.a0-returnbar');if(!el)return;
 el.hidden=!jumpStack.length&&!store.trail.length;el.closest('.a0-app').classList.toggle('a0-has-return',!el.hidden);
}
function returnPassage(){
 if(jumpStack.length){const pos=jumpStack.pop();window.scrollTo({top:pos.y,behavior:'auto'});if(pos.focus)document.getElementById(pos.focus)?.focus({preventScroll:true});updateReturn();savePosition();return}
 if(store.trail.length){savePosition();const {route:r,from}=store.trail.pop();store[r]={...store[r],y:from};persist();navigate(r,false)}
}
function decorateTables(c){
 c.querySelectorAll('table').forEach(t=>{
  t.classList.add('a0-table');const headers=[...t.querySelectorAll('thead tr:last-child th,thead tr:last-child td')].map(text);
  t.querySelectorAll('tbody tr').forEach(row=>[...row.cells].forEach((cell,j)=>{if(j>0||cell.tagName==='TD')cell.dataset.a0Label=cell.dataset.kantLabel||cell.dataset.humeLabel||headers[j]||''}));
  let frame=t.parentElement;if(!frame.matches('.a1matrix-scroll,.a0-table-frame,.fh-table-scroll,.table-scroll')){frame=document.createElement('div');frame.className='a0-table-frame';t.before(frame);frame.append(t)}
  frame.classList.add('a0-table-frame');
 });
}
function decorateDetails(c){
 c.querySelectorAll('details').forEach((d,i)=>{
  if(d.dataset.a0Detail)return;
  d.dataset.a0Detail='d'+i;if(!d.id)d.id='a0-detail-'+i;
  const s=d.querySelector(':scope > summary');if(!s)return;
  const close=document.createElement('button');close.type='button';close.className='a0-local-close';close.dataset.a0Close=d.id;close.textContent='Fermer ce volet';d.append(close);
 });
 [...c.querySelectorAll('[data-a0-section]')].forEach(section=>{
  const ds=[...section.querySelectorAll('details')].filter(d=>!d.parentElement.closest('details')||d.parentElement.closest('details')===section);
  if(!ds.length)return;
  const h=section.querySelector('h3,h2');if(!h)return;
  const b=document.createElement('button');b.type='button';b.className='a0-detail-menu';b.dataset.a0Details=section.id;b.textContent='Volets · '+ds.length;h.after(b);
 });
}
function deNoiseTerms(c){
 for(const section of c.children){
  const seen=new Set();
  section.querySelectorAll('.auto-term-link').forEach(b=>{
   const term=text(b).toLocaleLowerCase('fr');
   if(seen.has(term)){b.replaceWith(document.createTextNode(b.textContent));return}seen.add(term);
  });
 }
}
function categorize(c){
 [...c.children].forEach(s=>{const t=norm(text(s.querySelector('h2,h3')));if(s.matches('.a1matrix-card')||t.includes('carte-mere'))s.dataset.a0Kind='map';
 else if(t.includes('atelier')||t.includes('comprendre sans reciter'))s.dataset.a0Kind='atelier';
 else if(t.includes('source')||t.includes('repere')||t.includes('corpus'))s.dataset.a0Kind='source';
 else if(t.includes('raccord')||t.includes('prolonger')||t.includes('confront'))s.dataset.a0Kind='network';
 else if(s.matches('section'))s.dataset.a0Kind='reading';});
}
function decorateReader(r){
 const c=main();if(!c)return;
 const hero=c.querySelector(':scope > .page-intro,:scope > .work-hero,:scope > .author-hero,:scope > .concept-hero');
 if(hero)hero.classList.add('a0-reader-hero');
 // Keep source HTML and every table cell. Only legacy navigation is superseded.
 c.querySelectorAll('.a1-reading-stops,.a1kant-view,.a1hume-view').forEach(x=>x.hidden=true);
 c.querySelectorAll('.a1matrix-jump[data-a1-anchor]').forEach(x=>{x.classList.add('a0-matrix-link');if(/^§\s*/.test(text(x)))x.textContent='Lire '+text(x);});
 const map=c.querySelector(':scope > .a1matrix-card');
 if(map){
  const wrap=document.createElement('details');wrap.className='a0-map-shell';wrap.id='a0-map-shell';wrap.dataset.a0Kind='map';
  const s=document.createElement('summary');s.textContent='Carte de l’œuvre · Vue d’ensemble';wrap.append(s);map.before(wrap);wrap.append(map);
 }
 if(hero){
  const h=document.createElement('div');h.className='a0-entry-actions';
  const first=[...c.querySelectorAll('section.section-card')].find(x=>/^1\s*\./.test(text(x.querySelector('h3'))))||c.querySelector('section.section-card:not(.a1matrix-card)');
  if(first&&!first.id)first.id='a0-reading-start';
  h.innerHTML=(first?button(r.startsWith('work-')?'Suivre le fil de l’œuvre':'Commencer la lecture','data-a0-jump="'+e(first.id)+'"','a0-primary'):'')+(map?button('Carte de l’œuvre','data-a0-jump="'+e(map.id)+'"','a0-secondary'):'')+link('glossary','Glossaire','a0-secondary');
  hero.after(h);
  if(r==='work-bergson'){
   const legend=document.createElement('details');legend.className='a0-reading-legend';legend.innerHTML='<summary>Comment lire ce dossier ?</summary><p>Le fil principal expose la nécessité qui relie les problèmes. La carte-mère permet de comparer les cinq chapitres ; les volets conservent les approfondissements, les confrontations et les exercices. Tu peux ouvrir plusieurs volets, y revenir ou les refermer sans perdre ta place.</p>';
   h.after(legend);
  }
  const tools=document.createElement('div');tools.className='a0-reader-tools';
  tools.innerHTML='<span>Tableaux</span><button type="button" data-a0-table="cards" aria-pressed="false">Fiches</button><button type="button" data-a0-table="table" aria-pressed="false">Comparatif</button><button type="button" data-a0-table="auto" aria-pressed="true">Auto</button>';
  h.after(tools);
 }
 deNoiseTerms(c);categorize(c);setToc();decorateTables(c);decorateDetails(c);
 // Reclassify existing editorial notes without deleting them or changing their wording.
 c.querySelectorAll('.atlas-internal-note').forEach(n=>{if(n.closest('details'))return;const d=document.createElement('details');d.className='a0-editorial-note';d.innerHTML='<summary>Note éditoriale</summary>';n.before(d);d.append(n)});
}
function filterList(){
 const q=norm(document.getElementById('a0-search')?.value),tier=document.getElementById('a0-filter')?.value||'';
 let count=0;main().querySelectorAll('[data-a0-filter-text]').forEach(n=>{const show=(!q||n.dataset.a0FilterText.includes(q))&&(!tier||n.dataset.a0Tier===tier);n.hidden=!show;if(show)count++});
 const c=main().querySelector('.a0-count');if(c)c.textContent=count+' dossier'+(count!==1?'s':'');savePosition();
}
function filterGloss(){
 const query=norm(document.getElementById('a0-search')?.value),regime=document.getElementById('a0-filter')?.value||'',letter=state.letter||'';
 const all=Object.keys(GLOSS).filter(n=>n!=='Récognition'||!recognitionAlias(n));
 const exact=all.some(n=>norm(n).includes(query));
 const filtered=all.filter(n=>{
  if(letter&&!norm(n).startsWith(norm(letter)))return false;
  const regs=GLOSS_CONTEXTS[n]||{};
  if(regime&&!regs[regime])return false;
  if(!query||norm(n).includes(query))return true;
  if(exact)return false;
  return norm(Object.keys(regs).join(' ')+' '+(GLOSS[n]?.hook||'')+' '+(GLOSS[n]?.definition||'')).includes(query)
 }).sort((a,b)=>{if(query){const score=x=>norm(x)===query?0:norm(x).startsWith(query)?1:2;const d=score(a)-score(b);if(d)return d}return a.localeCompare(b,'fr')});
 const size=40,pages=Math.max(1,Math.ceil(filtered.length/size));glossPage=Math.min(Math.max(glossPage,0),pages-1);
 document.getElementById('a0-gloss-results').innerHTML=filtered.slice(glossPage*size,(glossPage+1)*size).map(n=>'<article class="a0-gloss-entry" data-a0-term="'+e(n)+'"><button type="button" class="a0-term-entry" data-a0-gloss-open="'+e(n)+'"><strong>'+e(n)+'</strong><span>'+e(GLOSS[n]?.hook||'')+'</span><span class="a0-term-cue">Consulter →</span></button></article>').join('')||'<p>Aucune entrée ne correspond à cette recherche.</p>';
 document.getElementById('a0-gloss-page').textContent=(glossPage+1)+' / '+pages;
 document.querySelector('[data-a0-page="-1"]').disabled=glossPage===0;
 document.querySelector('[data-a0-page="1"]').disabled=glossPage>=pages-1;
 main().querySelector('.a0-count').textContent=filtered.length+' définition'+(filtered.length!==1?'s':'');
 document.querySelectorAll('[data-a0-letter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a0Letter===letter)));
 savePosition();
}
function definition(name,context=''){
 const r=getConceptRecord(name);
 if(!r.hook&&!r.definition&&!Object.keys(r.regimes).length){navigate('concept/'+encodeURIComponent(name));return}
 const [p]=split(activeRoute);
 const preferred=[...(WORK_GLOSS_CONTEXT[p]||[]),p==='author-bergson'?'Le Bergsonisme':''].filter(Boolean).find(k=>r.regimes[k]);
 const first=preferred?r.regimes[preferred]:{hook:r.hook,definition:r.definition,sources:r.sources};
 const ordered=Object.entries(r.regimes).filter(([k])=>k!==preferred);
 const para=x=>'<p>'+e(x||'')+'</p>';
 const local=preferred?'<p class="a0-context-label">Dans '+e(preferred)+'</p>':'<p class="a0-context-label">Définition générale</p>';
 const others=ordered.length?'<details class="a0-definition-other"><summary>Comparer les autres régimes ('+ordered.length+')</summary>'+ordered.map(([k,d])=>'<section><h3>'+e(k)+'</h3>'+para(d.hook)+para(d.definition)+(d.sources?'<p class="source-note">'+e(d.sources)+'</p>':'')+'</section>').join('')+'</details>':'';
 const legacy='<details class="a0-definition-other"><summary>Notice complète et raccords</summary>'+glossFullItem(name,true)+'</details>';
 dialog(name,local+(context?'<p class="a0-origin">'+e(context)+'</p>':'')+'<div class="a0-definition">'+para(first.hook)+para(first.definition)+(first.sources?'<p class="source-note">'+e(first.sources)+'</p>':'')+'</div>'+others+legacy+'<div class="a0-definition-actions">'+(r.isConcept?link('concept/'+encodeURIComponent(name),'Étudier le concept','a0-primary'):'')+link('glossary/'+encodeURIComponent(name),'Ouvrir dans le Glossaire','a0-secondary')+'</div>');
 document.getElementById('a0-dialog-body').querySelectorAll('.glossary-item').forEach(x=>x.classList.add('open'));
}
openTerm=function(name,context=''){if(active()&&document.querySelector('.a0-app'))return definition(name,context);return baseTerm.apply(this,arguments)};
function toolDetails(id){
 const sec=document.getElementById(id);if(!sec)return;
 const ds=[...sec.querySelectorAll('details')].filter(d=>!d.parentElement.closest('details')||d.parentElement.closest('details')===sec);
 dialog('Volets de cette section','<div class="a0-dialog-tools">'+button('Tout ouvrir','data-a0-all="'+e(id)+'" data-open="true"')+button('Tout fermer','data-a0-all="'+e(id)+'" data-open="false"')+'</div>'+ds.map(d=>button(text(d.querySelector(':scope > summary')),'data-a0-jump="'+e(d.id)+'"','a0-toc-item')).join(''));
}
function tableMode(mode){
 const app=document.querySelector('.a0-app');app.dataset.tableView=mode;
 app.querySelectorAll('[data-a0-table]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a0Table===mode)));savePosition()
}
function focusMode(value){
 const app=document.querySelector('.a0-app');app.classList.toggle('a0-focus',value);
 app.querySelector('[data-a0-focus]').setAttribute('aria-pressed',String(value));app.querySelector('[data-a0-focus]').textContent=value?'Quitter le mode calme':'Lecture calme';savePosition()
}
function onClick(ev){
 const b=ev.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(!b.closest('.a0-app'))return;
 if('a0Nav'in a){closeDialog();navigate(a.a0Nav);return}
 if('a0Exit'in a){savePosition();baseGo('home');return}
 if('a0CloseDialog'in a){closeDialog();return}
 if('a0Dialog'in a){if(a.a0Dialog==='explore')dialog('Explorer Atlas 0',navGroup(activeRoute));else dialog('Sommaire',document.getElementById('a0-toc').innerHTML);return}
 if('a0Return'in a){returnPassage();return}
 if('a0Focus'in a){focusMode(!document.querySelector('.a0-app').classList.contains('a0-focus'));return}
 if('a0Table'in a){tableMode(a.a0Table);return}
 if('a0Details'in a){toolDetails(a.a0Details);return}
 if('a0All'in a){const sec=document.getElementById(a.a0All);sec?.querySelectorAll('details').forEach(d=>d.open=a.open==='true');closeDialog();savePosition();return}
 if('a0Close'in a){const d=document.getElementById(a.a0Close);if(d){d.open=false;d.scrollIntoView({block:'start'});d.querySelector('summary')?.focus({preventScroll:true})}savePosition();return}
 if('a0CloseCurrent'in a){if(lastDetails){lastDetails.open=false;lastDetails.scrollIntoView({block:'start'});lastDetails.querySelector('summary')?.focus({preventScroll:true})}lastDetails=null;updateProgress();savePosition();return}
 if('a0Compact'in a){const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));main().classList.toggle('a0-compact-list',v);return}
 if('a0Letter'in a){state.letter=a.a0Letter;glossPage=0;filterGloss();return}
 if('a0Page'in a){glossPage+=Number(a.a0Page);filterGloss();document.querySelector('.a0-gloss-tools')?.scrollIntoView();return}
 if('a0GlossOpen'in a){definition(a.a0GlossOpen);return}
 const jump=a.a0Jump||a.a1Anchor||a.a1ReadingTarget;
 if(jump&&document.getElementById(jump)){ev.preventDefault();ev.stopImmediatePropagation();if(b.matches('.a1matrix-back,.a1-reading-back')&&jumpStack.length)returnPassage();else reveal(jump);return}
 const destKey=Object.keys(a).find(k=>/^a1.*Dest$/.test(k)&&a[k.slice(0,-4)+'Focus']);
 if(destKey&&adapted(a[destKey])){const dest=a[destKey],id=a[destKey.slice(0,-4)+'Focus'];ev.preventDefault();ev.stopImmediatePropagation();if(dest===activeRoute)reveal(id);else{pendingJump=id;navigate(dest)}return}
 const inline=b.getAttribute('onclick')||'';
 const match=inline.match(/getElementById\(['"]([^'"]+)['"]\)\??\.scrollIntoView/);
 if(match&&document.getElementById(match[1])){ev.preventDefault();ev.stopImmediatePropagation();reveal(match[1]);return}
}
function updateProgress(){
 const app=document.querySelector('.a0-app');if(!app)return;
 const max=Math.max(1,document.documentElement.scrollHeight-innerHeight),percent=Math.round(Math.max(0,Math.min(1,window.scrollY/max))*100);
 const prog=app.querySelector('.a0-progress');prog.setAttribute('aria-valuenow',percent);prog.firstElementChild.style.width=percent+'%';
 const sections=[...app.querySelectorAll('[data-a0-section]')],highlight=sections.filter(s=>s.getBoundingClientRect().top<=150).at(-1)||sections[0];
 app.querySelectorAll('#a0-toc [data-a0-jump]').forEach(b=>{if(b.dataset.a0Jump===highlight?.id)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});
 const open=[...app.querySelectorAll('#a0-content details[open][data-a0-detail]')].filter(d=>{const rect=d.getBoundingClientRect();return rect.top<110&&rect.bottom>180});
 lastDetails=open.at(-1)||null;const f=app.querySelector('.a0-bottom-tools');f.hidden=!lastDetails;
}
function mounted(){
 activeRoute=route();jumpStack=[];lastDetails=null;state={...store[activeRoute]};glossPage=Number(state.page)||0;
 const [p,arg]=split(activeRoute);
 if(p==='glossary'){
  if(state.query!=null&&!arg)document.getElementById('a0-search').value=state.query;
  if(arg){document.getElementById('a0-search').value=arg;state.letter='';glossPage=0}
  if(state.filter)document.getElementById('a0-filter').value=state.filter;
  filterGloss();
  if(arg&&GLOSS[arg])definition(arg);
 }else if(types.some(t=>t[0]===p)){
  const s=document.getElementById('a0-search');if(s&&state.query)s.value=state.query;
  const f=document.getElementById('a0-filter');if(f&&state.filter)f.value=state.filter;filterList();
 }else if(activeRoute!=='lab'){
  withSource(activeRoute,()=>{try{hydrateDerivedConcepts(p)}catch{}});
  decorateReader(activeRoute);
 }
 const content=main();
 if(content){const event=()=>{glossPage=0;p==='glossary'?filterGloss():filterList()};document.getElementById('a0-search')?.addEventListener('input',event);document.getElementById('a0-filter')?.addEventListener('change',event)}
 if(Array.isArray(state.open)){const opens=new Set(state.open);document.querySelectorAll('.a0-app details[data-a0-detail]').forEach(d=>d.open=opens.has(d.dataset.a0Detail))}
 tableMode(state.table||'auto');focusMode(!!state.focus);updateReturn();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(pendingJump){const id=pendingJump;pendingJump='';if(!reveal(id,false))window.scrollTo(0,Number(state.y)||0)}else window.scrollTo(0,Number(state.y)||0);updateProgress()}));
}
PAGE_HANDLERS.atlas0=app;
afterRender=function(p,arg){baseAfter(p,arg);if(p==='atlas0')mounted();else{activeRoute='';jumpStack=[];lastDetails=null}};
document.addEventListener('click',onClick,true);
document.addEventListener('toggle',event=>{if(active()&&event.target.matches?.('details[data-a0-detail]')){updateProgress();savePosition()}},true);
window.addEventListener('scroll',()=>{if(!active()||!document.querySelector('.a0-app'))return;updateProgress();clearTimeout(scrollTimer);scrollTimer=setTimeout(savePosition,130)},{passive:true});
window.addEventListener('pagehide',()=>{if(active())savePosition()});
window.ATLAS0_V11=Object.freeze({version:'0.1',prototype:true,source:'Atlas 1',sourceMain,route,savePosition});
if(active())render();
})();
