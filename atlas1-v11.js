/* Atlas 1 · lecteur V11. Les renderers sources restent le référentiel documentaire. */
(function(){
'use strict';
if(window.ATLAS1_V11 || typeof PAGE_HANDLERS==='undefined')return;
const baseGo=go,baseCurrent=current,baseAfter=afterRender,baseTerm=openTerm,baseResolve=resolvePageHandler;
const key='atlas1-v11-reading',oldKey='atlas0-v11-reading-v2';
const readStore=()=>{try{return JSON.parse(localStorage.getItem(key)||localStorage.getItem(oldKey)||'{}')}catch{return {}}};
let store=readStore(),activeRoute='',jumpStack=[],lastDetails=null,scrollTimer=0,glossPage=0,pendingJump='';
if(!Array.isArray(store.trail))store.trail=store.trail?[store.trail]:[];
// Chapter order changes only in this experimental dossier; old positional bookmarks are incompatible.
if(store.bergsonLayout!==8){const old=store['work-bergson'],valid=old?.anchor&&/^a0-course-(intro|one|two|three|four|five|end)$/.test(old.anchor);delete store['work-bergson'];if(valid)store['work-bergson']={anchor:old.anchor,y:0,open:[],resumeAnchor:true};store.trail=store.trail.filter(t=>t.route!=='work-bergson');store.bergsonLayout=8;persist()}
let state={};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=n=>String(n?.textContent||'').replace(/\s+/g,' ').trim();
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
const routeFor=r=>r==='atlas1'?'lab':r==='atlas0'||r==='atlas0/lab'?'lab':r.startsWith('atlas0/')?r.slice(7):r;
const route=()=>routeFor(baseCurrent());
const active=()=>route()==='lab'||adapted(route());
const canonical=r=>r==='lab'?'atlas1':r;
const split=r=>{const parts=r.split('/');let arg='';try{arg=decodeURIComponent(parts.slice(1).join('/'))}catch{arg=parts.slice(1).join('/')}return [parts[0],arg]};
const types=[['authors','Auteurs','Comprendre une pensée'],['works','Œuvres','Suivre un raisonnement'],['concepts','Concepts','Suivre une transformation'],['glossary','Glossaire','Retrouver un sens local'],['routes','Routes','Traverser un problème'],['interludes','Interludes','Situer un territoire intellectuel']];
const catalogs={authors:AUTHORS,works:WORKS,routes:ROUTES,interludes:INTERLUDES};
const transversalTitles={'transversal-people':'Peuple à venir','transversal-anti-judgment':'Sortir du jugement','transversal-control':'Contrôle et devenirs'};
const transversalRecords=Object.keys(PAGE_HANDLERS).filter(p=>p.startsWith('transversal-')).map(page=>({page,title:transversalTitles[page]||page,desc:'Dossier transversal'}));
const records=[...AUTHORS,...WORKS,...ROUTES,...INTERLUDES,...transversalRecords];
const group=r=>{const [p]=split(r);return p==='concept'?'concepts':p==='glossary'?'glossary':p.startsWith('author-')?'authors':p.startsWith('work-')?'works':(p.startsWith('route-')||p.startsWith('transversal-'))?'routes':p.startsWith('interlude-')?'interludes':types.some(t=>t[0]===p)?p:''};
const groupName=r=>types.find(t=>t[0]===group(r))?.[1]||'Atlas 1';
const titleFor=r=>{const [p,arg]=split(r);return records.find(x=>x.page===p)?.name||records.find(x=>x.page===p)?.title||((p==='concept'||p==='glossary')&&arg?arg:types.find(t=>t[0]===p)?.[1])||'Atlas 1'};
const adapted=r=>{const [p]=split(r);return !!group(r)&&(p==='concept'||p==='glossary'||types.some(t=>t[0]===p)||typeof PAGE_HANDLERS[p]==='function')};
const button=(label,attrs='',cls='a0-button')=>'<button type="button" class="'+cls+'" '+attrs+'>'+e(label)+'</button>';
const link=(r,label,cls='a0-link')=>button(label,'data-a0-nav="'+e(r)+'"',cls);
const withSource=(r,fn)=>{const saved=current;current=()=>r;try{return fn()}finally{current=saved}};
function sourceMain(r){
  const [p,arg]=split(r);
  const html=withSource(r,()=>baseResolve(p,arg)());
  const tpl=document.createElement('template');tpl.innerHTML=html;
  const main=tpl.content.querySelector('main');
  if(!main)throw Error('Atlas 1 : contenu source indisponible');
  return main.innerHTML;
}
function persist(){try{localStorage.setItem(key,JSON.stringify(store))}catch{}}
function savePosition(){
 const root=document.querySelector('.a0-app');if(!root||!activeRoute)return;
 const blocks=[...root.querySelectorAll('[data-a0-section]')];const top=100;
 const section=blocks.filter(b=>b.getBoundingClientRect().top<=top).at(-1)||blocks[0];
 const previous=store[activeRoute]||{};
 store[activeRoute]={...previous,y:window.scrollY||0,anchor:section?.id||'',open:[...root.querySelectorAll('details[data-a0-detail][open]')].map(d=>d.dataset.a0Detail),query:root.querySelector('#a0-search')?.value??previous.query??'',letter:state.letter||'',filter:root.querySelector('#a0-filter')?.value||'',page:glossPage};
 persist();
}
function navigate(r,remember=true){
 if(!adapted(r)&&r!=='lab'){baseGo(r);return}
 closeDialog();
 if(active()&&remember){savePosition();const old=route();if(old!==r){store.trail.push({route:old,from:window.scrollY});if(store.trail.length>24)store.trail.shift();persist()}}
 baseGo(canonical(r));
}
go=function(r){
 if(typeof r==='string'&&r.startsWith('atlas0')){const dest=routeFor(r);navigate(dest==='lab'||adapted(dest)?dest:'lab');return}
 if(active()&&typeof r==='string'&&(adapted(r)||r==='atlas1')){navigate(r==='atlas1'?'lab':r);return}
 if(active())savePosition();
 return baseGo.apply(this,arguments);
};
function categoryNav(r){return types.map(([id,label,desc])=>link(id,label,'a0-category'+(group(r)===id?' is-current':''))).join('')}
function navGroup(r){
 return '<nav class="a0-categories" aria-label="Catégories">'+categoryNav(r)+'</nav>';
}
function viewTitle(r){const [p,arg]=split(r);return p==='glossary'&&arg?'Glossaire · '+arg:titleFor(r)}
function breadcrumb(r){
 const g=group(r),[p,arg]=split(r);
 return '<nav class="a0-breadcrumb" aria-label="Fil d’Ariane">'+button('Atlas','data-a0-exit','a0-link')+'<span aria-hidden="true">/</span>'+link('lab','Atlas 1')+(g?'<span aria-hidden="true">/</span>'+((p===g&&!arg)?'<span aria-current="page">'+e(groupName(r))+'</span>':link(g,groupName(r))+'<span aria-hidden="true">/</span><span aria-current="page">'+e(titleFor(r))+'</span>'):'')+'</nav>';
}
function lab(){
 return '<div class="a0-lab a0-intro"><h2>Atlas deleuzien</h2><p>Cartographier les pensées. Traverser les concepts.</p><div class="a0-list-controls"><label>Rechercher dans l’Atlas<input type="search" placeholder="Auteur, œuvre ou concept" onkeydown="if(event.key===&quot;Enter&quot;){searchGlobal(this.value)}"></label></div><section class="a0-lab-feature"><h3>'+link('work-bergson','Le Bergsonisme','a0-entry-link')+'</h3><p>Gilles Deleuze · 1966</p></section><div class="a0-lab-grid">'+types.map(([r,n,d])=>'<article><h3>'+link(r,n,'a0-entry-link')+'</h3><p>'+e(d)+'</p></article>').join('')+'</div></div>';
}
function listMarkup(r){
 const label=groupName(r),desc=types.find(t=>t[0]===r)?.[2]||'';
 const tier=r==='authors'?'<option value="">Tous les auteurs</option><option value="essential">Essentiels</option><option value="major">Majeurs</option><option value="secondary">Secondaires</option>':'';
 const list=r==='concepts'?CONCEPT_NAV_TERMS.map(n=>({name:n,desc:getConceptRecord(n).hook,page:'concept/'+encodeURIComponent(n)})):(r==='routes'?[...catalogs[r],...transversalRecords]:catalogs[r]);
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
 else body='<h2>Dossier non disponible</h2>'+link('work-bergson','Revenir au Bergsonisme');
 return '<div class="app a0-app" data-a0-route="'+e(r)+'" data-table-view="auto"><header class="a0-top"><div class="a0-top-inner"><button type="button" class="a0-menu" data-a0-menu aria-label="Menu Atlas">☰</button><div class="a0-brand-context"><button type="button" class="a0-brand" data-a0-nav="lab"><img src="./atlas-bull.svg" alt="" width="28" height="28"><span>Atlas 1</span></button><span class="a0-active-title" aria-live="polite">'+e(r==='lab'?'Atlas deleuzien':viewTitle(r))+'</span></div>'+button('Sommaire','data-a0-dialog="toc"','a0-top-button a0-toc-toggle')+'</div><div class="a0-returnbar" hidden><button type="button" data-a0-return>← Revenir au passage</button></div><div class="a0-progress" hidden role="progressbar" aria-label="Position dans le dossier" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div></header><div class="a0-layout"><aside class="a0-sidebar" hidden><div class="a0-side-toc"><p class="a0-side-title">Sommaire</p><nav id="a0-toc" aria-label="Sommaire du dossier"></nav></div></aside><main class="main a0-main">'+breadcrumb(r)+'<div id="a0-content">'+body+'</div></main></div><dialog class="a0-dialog" id="a0-dialog" aria-labelledby="a0-dialog-title"><div class="a0-dialog-header"><h2 id="a0-dialog-title"></h2><button type="button" aria-label="Fermer le panneau" data-a0-close-dialog>×</button></div><div id="a0-dialog-body"></div></dialog><div class="a0-bottom-tools" hidden><button type="button" data-a0-close-current>Fermer le volet</button></div></div>';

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
 const sections=[...c.children].filter(x=>x.matches('section,article,.section-card,.a0-map-shell')&&x.querySelector('h2,h3')&&!x.matches('.a0-reader-hero,.a0-annexes,[data-a0-map-in-panel]'));
 sections.forEach((s,i)=>{if(!s.id)s.id='a0-section-'+i;s.dataset.a0Section='';const h=s.querySelector('h2,h3');s.dataset.a0Title=text(h);});
 const chapters=sections.filter(s=>/^Le Bergsonisme [IVX]+ ·/.test(s.dataset.a0Title));
 const regular=sections.filter(s=>!chapters.includes(s));
 const row=s=>button(s.dataset.a0Title,'data-a0-jump="'+e(s.id)+'"','a0-toc-item'+(s.hasAttribute('data-a0-inline-section')?' a0-toc-depth':''));
 const mainRows=regular.filter(s=>!s.dataset.a0Title.startsWith('Comprendre sans réciter'));
 const exercises=regular.filter(s=>s.dataset.a0Title.startsWith('Comprendre sans réciter'));
 toc.innerHTML=activeRoute==='work-bergson'?sections.map(row).join(''):mainRows.map(row).join('')+(chapters.length?'<div class="a0-toc-group">Approfondissement des cinq chapitres</div>'+chapters.map(row).join(''):'')+exercises.map(row).join('');
 const sidebar=document.querySelector('.a0-sidebar');if(sidebar)sidebar.hidden=!sections.length;
 document.querySelector('.a0-app').classList.toggle('a0-has-toc',!!sections.length);
 document.querySelector('.a0-toc-toggle')?.toggleAttribute('hidden',!sections.length);
}
function reveal(id,remember=true){
 let dest=document.getElementById(id);if(dest?.dataset.a0Alias)dest=document.getElementById(dest.dataset.a0Alias);if(!dest)return false;
 if(remember){jumpStack.push({y:window.scrollY,focus:document.activeElement?.id||'',open:[...main().querySelectorAll('details[open]')].map(d=>d.id)});if(jumpStack.length>24)jumpStack.shift();updateReturn()}
 const chapterGuide=dest.matches('[data-a0-chapter]')?dest.querySelector('[data-a0-chapter-guide]'):null;if(chapterGuide?.tagName==='DETAILS')chapterGuide.open=true;
 const inlineChapter=dest.querySelector(':scope > .a0-inline-chapter');if(inlineChapter&&!dest.hasAttribute('data-a0-course-section')&&!dest.hasAttribute('data-a0-time-section'))inlineChapter.open=true;
 let parent=dest;while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement}
 closeDialog();
 requestAnimationFrame(()=>{dest.scrollIntoView({block:'start',behavior:'auto'});if(!dest.hasAttribute('tabindex'))dest.tabIndex=-1;dest.focus({preventScroll:true});});
 return true;
}
function updateReturn(){
 const el=document.querySelector('.a0-returnbar');if(!el)return;
 el.hidden=!jumpStack.length&&!store.trail.length;el.closest('.a0-app').classList.toggle('a0-has-return',!el.hidden);const previous=store.trail.at(-1);el.querySelector('button').textContent=jumpStack.length?'← Retour au passage précédent':previous?'← Retour à '+titleFor(previous.route):'← Retour au passage';
}
function returnPassage(){
 if(jumpStack.length){const pos=jumpStack.pop();if(['work-bergson','author-whitehead','author-peirce','author-riemann','author-lautman','author-maimon',...Object.keys(tgRoutes)].includes(activeRoute)&&pos.open){const ids=new Set(pos.open);main().querySelectorAll('details').forEach(d=>d.open=ids.has(d.id))}window.scrollTo({top:pos.y,behavior:'auto'});if(pos.focus)document.getElementById(pos.focus)?.focus({preventScroll:true});updateReturn();savePosition();return}
 if(store.trail.length){savePosition();const {route:r,from}=store.trail.pop();store[r]={...store[r],y:from};persist();navigate(r,false)}
}
function decorateTables(c){
 c.querySelectorAll('table').forEach(t=>{
  t.classList.add('a0-table');t.querySelectorAll('tbody th').forEach(th=>{const links=th.querySelector('.a1matrix-rowlinks');if(!links)return;const refs=[...links.querySelectorAll('[data-a1-anchor]')].map(b=>b.dataset.a1Anchor);if(!refs.length)return;const label=[...th.childNodes].filter(n=>n!==links).map(n=>n.textContent).join('').trim();if(!label)return;const title=document.createElement('button');title.type='button';title.className='a0-map-title';title.dataset.a0MapTargets=JSON.stringify([...new Set(refs)]);title.textContent=label;th.replaceChildren(title,links);links.hidden=true;});const headers=[...t.querySelectorAll('thead tr:last-child th,thead tr:last-child td')].map(text);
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
  const close=document.createElement('button');close.type='button';close.className='a0-local-close';close.dataset.a0Close=d.id;close.textContent=d.matches('.a0-inline-chapter')?'Fermer le commentaire':'Fermer ce volet';d.append(close);
 });
 [...c.querySelectorAll('[data-a0-section],.a0-map-shell,.a0-annexes .a0-annex-section')].forEach(section=>{
  if(section.matches('[data-a0-inline-section],[data-a0-course-section],.a0-course-archive,.a0-source-index,.a0-app[data-a0-route="work-bergson"] #a1-bergson-reader,.a0-app[data-a0-route="work-bergson"] .a0-annex-section,.a0-app[data-a0-route="work-bergson"] .a0-map-shell'))return;
  const ds=[...section.querySelectorAll('details')].filter(d=>!d.parentElement.closest('details')||d.parentElement.closest('details')===section);
  if(!ds.length)return;
  const h=section.querySelector('h3,h2');if(!h)return;if(!section.id)section.id='a0-section-detail-'+[...c.querySelectorAll('section')].indexOf(section);
  addDetailTitle(section,h,ds);
 });
}
function addDetailTitle(section,h,ds){
 if(h.querySelector('[data-a0-details]'))return;
 const b=document.createElement('button');b.type='button';b.className='a0-detail-menu';b.dataset.a0Details=section.id;
 const count=document.createElement('span');count.className='a0-detail-count';count.textContent=ds.length+' volet'+(ds.length>1?'s':'');
 if(!h.querySelector('button,a')){const label=document.createElement('span');label.className='a0-detail-label';while(h.firstChild)label.append(h.firstChild);b.append(label,count);h.append(b)}else{b.append(count);h.append(b)}
 b.setAttribute('aria-label',text(h)+' — ouvrir le menu des volets');
}
function appendixGroup(s){
 const h=norm(text(s.querySelector('h2,h3,h4'))),id=s.id;
 if(/^de bergson a |^bergson et deleuze/.test(h))return 'Transformations chez Deleuze';
 if(h.startsWith('prolonger bergson')||h.startsWith('raccords avec'))return 'Raccords avec les autres dossiers';
 if(/^(lire avec|confrontation|passages de )/.test(h)||h.includes('passages en relation')||h.includes('confrontations')||/-(back|network|locals?|cross-back)-/.test(id))return 'Confrontations et lectures comparées';
 return '';
}
function annexFamily(sec){const id=sec.id,h=norm(text(sec.querySelector('h3,h2,h4')));const groups=[['proust','Proust et les signes'],['fh','Foucault'],['foucault','Foucault'],['qlp','Qu’est-ce que la philosophie ?'],['ao','L’Anti-Œdipe'],['kafka','Kafka'],['mp','Mille plateaux'],['cinema','Cinéma'],['pli','Le Pli'],['cc','Critique et clinique'],['epu','L’Épuisé'],['roy','Cahiers de Royaumont'],['baud','Simulacres et simulation'],['art','Le Théâtre et son Double'],['dr','Différence et répétition'],['lds','Logique du sens']];if(h.includes('proust'))return 'Proust et les signes';const match=groups.find(([k])=>id.startsWith('a1-'+k+'-'));return match?.[1]||'Autres lectures comparées'}
function arrangeAnnexes(c,r){
 if(!['work-bergson','author-bergson'].includes(r))return;
 // Separate the historical reference pages from the links in the final section.
 const end=[...c.children].find(s=>/^10\. Raccords, repères et sources/.test(text(s.querySelector('h3'))));
 if(end){const heading=end.querySelector('h3'),rep=[...end.children].find(x=>x.matches('.subsection-label')&&text(x)==='Repères dans le livre');if(rep){const part=document.createElement('section');part.className='section-card';part.id='a0-bergson-raccords-sources';part.innerHTML='<h3>Raccords avec d’autres œuvres</h3>';let n=heading.nextElementSibling;while(n&&n!==rep){const next=n.nextElementSibling;part.append(n);n=next}heading.textContent='10. Repères et sources';end.after(part)}}
 const groups=new Map();let seq=0;
 for(const s of [...c.children]){if(!s.matches('section,.section-card'))continue;const name=appendixGroup(s);if(!name)continue;const h=s.querySelector('h3,h2,h4');if(!h)continue;if(!s.id)s.id='a0-annex-passage-'+(++seq);s.classList.add('a0-annex-section');if(!groups.has(name))groups.set(name,[]);groups.get(name).push(s)}
 if(!groups.size)return;
 const a=document.createElement('details');a.className='a0-annexes';a.id='a0-annexes';a.innerHTML='<summary>Annexes</summary>';c.append(a);
 for(const name of ['Transformations chez Deleuze','Raccords avec les autres dossiers','Confrontations et lectures comparées']){const secs=groups.get(name);if(!secs?.length)continue;const group=document.createElement('details');group.className='a0-annex-group';group.innerHTML='<summary>'+e(name)+' <span class="a0-count-inline">'+secs.length+'</span></summary>';a.append(group);if(name==='Confrontations et lectures comparées'){const families=new Map();for(const sec of secs){const family=annexFamily(sec);if(!families.has(family))families.set(family,[]);families.get(family).push(sec)}for(const [family,items] of families){const folder=document.createElement('details');folder.className='a0-annex-family';folder.innerHTML='<summary>'+e(family)+' <span class="a0-count-inline">'+items.length+'</span></summary>';group.append(folder);items.forEach(sec=>folder.append(sec))}}else secs.forEach(sec=>group.append(sec))}
}
const chapterNames=['I · Intuition','II · Durée','III · Mémoire','IV · Simultanéité','V · Élan vital'];
const chapterKeys=['one','two','three','four','five'];
const chapterSynthesis=[[4,'Méthode'],[5,'Durée'],[6,'Mémoire et Temps'],[6,'Mémoire et Temps'],[7,'Actualisation et vie']];
const chapterSummary=['La méthode de l’intuition : créer les problèmes, distinguer les tendances et dépasser les faux problèmes.','La durée et les multiplicités : comprendre la différence entre le temps vécu et une quantité mesurable.','La mémoire : parcourir les paradoxes du passé pur et les opérations d’actualisation.','Une ou plusieurs durées ? Examiner la coexistence des flux, le Temps unique et le débat avec la relativité.','De la différenciation à la création : comprendre l’actualisation, la divergence du vivant et l’ouverture morale.'];
/* Chapter reading, inline with its synthesis: preserve every original source node.
   The argument panels become a continuous sequence of articles. Tables and tests are supporting material. */
function inlineBergsonChapter(target,guide,key,units,labs){
 const body=target.querySelector(':scope > .bodytext'),heading=target.querySelector(':scope > h3');if(!body||!heading)return;
 const inner=document.createElement('div');for(const attr of [...guide.attributes])if(attr.name!=='class'&&attr.name!=='open')inner.setAttribute(attr.name,attr.value);inner.className='a0-chapter-reading';
 const flow=document.createElement('div');flow.className='a0-argument-flow';
 const extras=document.createElement('details');extras.className='a0-chapter-support';extras.innerHTML='<summary>Tableaux et compléments · '+guide.querySelectorAll('table').length+' tableaux</summary>';
 const practice=document.createElement('details');practice.className='a0-chapter-support a0-chapter-practice';const ps=document.createElement('summary');ps.textContent='Ateliers corrigés · '+labs;practice.append(ps);
 for(const node of [...guide.children]){
  if(node.tagName==='SUMMARY')continue;
  if(node.hasAttribute('data-a1-bergson-deleuze-'+key+'-unit')){
   const article=document.createElement('article');article.className='a0-reading-argument';for(const attr of [...node.attributes])if(attr.name!=='class'&&attr.name!=='open')article.setAttribute(attr.name,attr.value);
   const h=document.createElement('h5');h.textContent=text(node.querySelector(':scope > summary'));article.append(h);
   for(const child of [...node.childNodes])if(child.nodeName!=='SUMMARY')article.append(child);
   article.querySelector(':scope > .bodytext > p')?.classList.add('a0-unit-source');flow.append(article);
  }else if(node.hasAttribute('data-a1-bergson-deleuze-'+key+'-lab'))practice.append(node);
  else if(node.tagName==='H4'&&/^Les .+ repères/i.test(text(node)))flow.prepend(node);
  else if(node.tagName==='H4'&&/^Ateliers corrigés/i.test(text(node))){ps.replaceChildren(node);const count=document.createElement('span');count.textContent=' · '+labs;ps.append(count)}
  else extras.append(node);
 }
 inner.append(flow,extras,practice);guide.replaceWith(inner);
 // The source paragraph and editorial coverage note remain available, after the reading.
 const references=document.createElement('details');references.className='a0-chapter-support a0-chapter-references';references.innerHTML='<summary>Sources et état de lecture</summary>';
 const links=[...body.children].filter(n=>n.matches('p')&&n.querySelector('a[href]'));
 const coverage=body.querySelector(':scope > p:last-child');
 for(const n of [...links,...body.querySelectorAll(':scope > .a1matrix-links'),coverage].filter(Boolean))if(n.parentElement===body)references.append(n);
 body.append(references);
 const fold=document.createElement('details');fold.className='a0-inline-chapter';fold.id='a0-chapter-fold-'+key;
 const summary=document.createElement('summary');if(key==='four')heading.textContent='Le Bergsonisme IV · une ou plusieurs durées ?';summary.append(heading);const meta=document.createElement('span');meta.className='a0-chapter-meta';meta.textContent=units+' repères argumentatifs · '+labs+' ateliers';summary.append(meta);fold.append(summary);
 while(target.firstChild)fold.append(target.firstChild);target.append(fold);target.dataset.a0InlineSection='';target.id='a0-chapter-'+key;
}
/* Lecture principale : reconstruction pédagogique originale, à partir des cinq
   chapitres et des repères déjà documentés dans Atlas. Les exemples sont les nôtres. */
const bergsonCourse=[
 {key:'intro',title:'Avant de commencer — pourquoi lire ce livre ?',html:`
<p>Imagine que tu veuilles comprendre pourquoi une scène de film fonctionne. Tu peux compter sa durée, mesurer ses plans, relever ce qui s'y passe. Mais même avec toutes ces informations, il te reste une question : comment expliquer ce que cette scène est devenue au cours de sa projection ? Il ne suffit pas d'additionner ses images pour retrouver le mouvement de ton expérience.</p>
<p>C'est un point d'entrée dans le problème de Bergson. Nos moyens habituels de penser sont extrêmement efficaces pour mesurer, prévoir et agir. Cependant, ils nous conduisent parfois à traiter ce qui change comme si tout était déjà découpé en choses stables. Comment retrouver le changement lui-même ? Et comment comprendre qu'il puisse produire quelque chose de réellement nouveau ?</p>
<p>Henri Bergson développe ces questions dans plusieurs livres. Gilles Deleuze écrit <i>Le Bergsonisme</i> en 1966 pour reconstruire la logique qui relie ces livres. Il ne fait pas une simple biographie ou un résumé de leurs thèmes. Il essaie de montrer pourquoi une question en appelle une autre, jusqu'à une philosophie de la création.</p>
<p>Cette enquête commence donc par la façon dont les problèmes se forment, bien avant le débat sur la mémoire ou la vie. Elle nous conduira de l’Essai sur les données immédiates de la conscience à Matière et mémoire, puis à L’Évolution créatrice et aux Deux Sources de la morale et de la religion. Les situations concrètes nous donnent accès aux difficultés qui commandent ce parcours ; elles ne démontrent pas à elles seules les thèses de Bergson.</p>`},
 {key:'one',title:'I. Apprendre à poser le bon problème — l’intuition',html:`
<h4>Une question peut nous empêcher de comprendre</h4>
<p>Tu regardes un premier montage. Quelqu'un te dit que la scène manque de tension et qu'il faut la raccourcir. Tu enlèves dix secondes. La scène est plus courte, mais elle n'est pas meilleure. Pourquoi ? Peut-être que sa difficulté ne tient pas à sa longueur. Le spectateur n'a pas compris ce que le personnage risque de perdre.</p>
<p>Dans le premier cas, tu changes une quantité : plus ou moins de secondes. Dans le second, tu découvres un problème d'une autre nature : la relation entre le personnage et le spectateur. Une réponse précise à la première question ne peut pas résoudre la seconde.</p>
<p>Deleuze commence à cet endroit. La philosophie n'a pas seulement pour tâche de répondre à des questions toutes faites. Elle doit d'abord examiner la manière dont ces questions ont été construites. Un problème peut être faux, non parce qu'on ignore encore sa réponse, mais parce qu'il nous fait partir d'une mauvaise distinction.</p>
<h4>Deux façons de construire un faux problème</h4>
<p>La première consiste à prendre une absence pour une chose. Tu entres dans une salle où tu t'attendais à retrouver quelqu'un. Tu dis qu'il n'y a « rien ». Pourtant, il y a une salle, des objets, des sensations. Ce que tu appelles rien exprime le décalage entre ton attente et ce que tu trouves. Bergson demande si, lorsqu'on pense le néant ou le désordre comme des réalités antérieures au monde, on ne projette pas cette même opération de l'esprit sur la réalité entière.</p>
<p>La seconde consiste à confondre deux choses qui ne fonctionnent pas de la même façon. Nous l'avons vu avec la durée mesurée d'une scène et sa tension dramatique. Une différence de <b>degré</b> est un changement de quantité dans un même registre. Une différence de <b>nature</b> est une différence dans la manière dont quelque chose existe ou fonctionne. Deux problèmes de nature différente ne se résolvent pas nécessairement avec le même instrument.</p>
<h4>Comment retrouver ces différences ?</h4>
<p>Prends la situation très ordinaire où tu reconnais une personne. La lumière arrive à tes yeux, tu perçois un visage, une émotion apparaît, un souvenir se réveille, tu agis. Tout arrive ensemble. Si tu appelles le tout « perception », tu risques de ne plus distinguer ce que fait chacune de ces opérations.</p>
<p>Bergson propose de distinguer, au sein de cette expérience concrète, les différentes tendances qui la constituent. Il pousse chacune jusqu'à une limite : que serait une perception sans le souvenir qui vient s'y mêler ? Que serait un souvenir indépendamment de son utilisation présente ? Ces limites sont des instruments de pensée, pas deux objets isolés que l'on pourrait trouver tels quels dans une personne. Il faut ensuite comprendre comment les deux tendances se rejoignent dans l'expérience réelle.</p>
<p>C'est ce travail que Deleuze appelle la méthode de l'<b>intuition</b>. Le mot ne désigne ici ni un pressentiment infaillible ni le rejet de la raison. Il désigne une manière exigeante de poser des problèmes, de séparer ce qui a été confondu et de confronter plusieurs lignes d'expérience pour reconstruire leur relation. L'intelligence et la science restent indispensables ; l'intuition s'interroge sur les limites des découpages qu'elles effectuent.</p>
<p>Séparer ces tendances nous conduit finalement à une difficulté que la pensée spatiale ne peut résoudre. Comparer un objet avant et après le changement ne suffit pas à comprendre comment il devient autre. Lorsque Kant recherchait les conditions de possibilité de l'expérience, il ouvrait déjà une enquête sur ses conditions. Mais Deleuze discerne chez Bergson une exigence différente : chercher des conditions qui épousent le réel singulier, sans lui être plus générales. Il faut donc penser le problème dans le temps de sa formation.</p>
<p>Mais quel est ce temps dans lequel une chose se transforme ? Le mesurer nous suffit-il pour saisir le changement lui-même ?</p>`},
 {key:'two',title:'II. Comprendre le changement de l’intérieur — la durée',html:`
<h4>Le temps mesuré et le temps qui se déroule</h4>
<p>Écoute mentalement une mélodie : trois ou quatre notes suffisent. Lorsque la dernière note arrive, elle n'est pas entendue comme un son complètement indépendant. Les notes précédentes ne résonnent plus physiquement de la même manière, mais elles donnent à celle-ci sa place dans l'ensemble. Si tu changes l'ordre ou si tu interromps la mélodie au milieu, tu changes ce que tu entends comme mélodie.</p>
<p>Il serait pourtant parfaitement possible de mesurer ces notes, de les compter et de les inscrire sur une partition. La mesure n'est pas fausse. Mais la partition aligne des éléments que tu peux examiner séparément ; l'écoute les fait intervenir les uns dans les autres au fur et à mesure. Ces opérations n'ont pas la même fonction.</p>
<p>Bergson appelle <b>durée</b> ce déroulement dans lequel les moments se prolongent les uns dans les autres, de sorte que l'arrivée d'un moment nouveau modifie la qualité de l'ensemble. Ce n'est pas simplement l'impression que le temps passe lentement ou rapidement. C'est le mode de succession même de l'expérience.</p>
<h4>Pourquoi Deleuze parle-t-il de deux multiplicités ?</h4>
<p>Le contraste porte sur deux façons de composer une multiplicité, c’est-à-dire de faire tenir ensemble des différences. Pense à cinq mètres de pellicule. Tu peux les diviser en cinq morceaux d'un mètre. Les morceaux peuvent être comptés séparément ; leur métrage total reste le même. C'est une multiplicité numérique.</p>
<p>À présent, décompose un sentiment complexe, par exemple la joie de rentrer chez toi mêlée à une inquiétude que tu ne savais pas encore formuler. En distinguant l'inquiétude, tu modifies la manière dont tu éprouves la joie. Tu ne fais pas simplement apparaître deux objets qui attendaient déjà, séparés, à l'intérieur du sentiment. La division elle-même change la qualité du sentiment. C'est une multiplicité qualitative.</p>
<p>La durée appartient à ce second régime. Elle se divise, mais sa division transforme la nature de ce qui était uni. C'est pour cette raison que Deleuze fait appel à la notion de multiplicité chez le mathématicien Riemann : elle permet de distinguer des types d'ensembles plutôt que de demander seulement combien d'éléments ils contiennent. Le rapprochement n'identifie pas la durée à un objet mathématique ; il permet de préciser un type de différence qui ne suppose pas des éléments déjà constitués. Une expérience peut devenir autre en se différenciant elle-même.</p>
<p>Il introduit alors une idée nouvelle : certaines distinctions du sentiment sont réelles avant que tu les aies dégagées sous une forme séparée. Elles ne sont pas encore des parties actuelles, toutes faites. Il emploie le terme <b>virtuel</b> pour penser cette réalité qui n'est pas encore présente sous une forme distincte. Virtuel ne veut donc pas dire imaginaire ou irréel.</p>
<h4>Est-ce seulement une affaire de conscience ?</h4>
<p>Regarde le mouvement d'une main. Tu peux représenter sa trajectoire par une série de positions, et les calculer avec une grande précision. Pourtant, saisir une position et saisir le mouvement d'une position vers l'autre sont deux opérations différentes. Bergson ne remet pas en cause l'utilité de cette représentation ; il refuse d’y réduire le mouvement. C'est une difficulté que Deleuze reprendra dans Cinéma 1 : le cinéma ne nous fait pas seulement voir des positions juxtaposées, mais des images en mouvement dont les rapports expriment un changement de l’ensemble. La question ne porte donc plus seulement sur ce que notre conscience éprouve.</p>
<p>Deleuze en tire une question plus ambitieuse. Si le changement appartient aussi aux choses, et non seulement à l'impression qu'un être humain en a, pourquoi enfermer la durée dans notre conscience ? La philosophie de Bergson commence à devenir une question sur le mode d'existence du réel, ce que les philosophes appellent une question <b>ontologique</b>.</p>
<p>Revenons à la mélodie. La première note n'est plus audible et pourtant la dernière note ne serait pas entendue de la même façon sans elle. Si chaque instant disparaissait absolument à mesure qu'il passait, comment une succession pourrait-elle former une expérience ? La durée nous oblige à reconnaître une conservation du passé dont le fonctionnement reste à expliquer.</p>`},
 {key:'three',title:'III. Où est le passé quand il n’est plus présent ? — la mémoire',html:`
<h4>Deux choses que nous appelons mémoire</h4>
<p>Tu sais monter un film parce que tu as appris des gestes, des raccourcis, des façons de repérer une coupe. Tu n'as pas besoin de revoir mentalement toutes les fois où tu les as appris. Mais tu peux aussi te rappeler un tournage précis, une rencontre, un lieu. Cette fois, c'est un événement particulier de ton passé qui revient sous une forme actuelle.</p>
<p>Bergson distingue ainsi la mémoire-habitude et le souvenir d'un événement : un geste appris ne nous restitue pas chacune de ses occasions d'apprentissage. Mais Deleuze dégage un second partage, qui concerne la durée elle-même. La mémoire-souvenir désigne la conservation du passé, tandis que la mémoire-contraction condense la succession dans une qualité ou dans l'action présente. C'est ce dernier aspect qui permettait d'entendre la mélodie comme un ensemble, sans évoquer séparément chaque note.</p>
<p>Bergson demande alors : faut-il identifier la mémoire tout entière à ce que notre corps ou notre cerveau est capable d'utiliser dans l'instant ? Pour lui, cela reviendrait encore à confondre deux questions : la conservation du passé et sa mobilisation dans le présent.</p>
<h4>Le présent, le passé et le souvenir d'un événement</h4>
<p>Revois mentalement un moment de ton dernier tournage. Ce qui se présente à toi maintenant est une image-souvenir, éventuellement imprécise. Cette image est actuelle : tu la produis en ce moment. Le tournage lui-même n'a pas recommencé. Il faut distinguer l'événement passé et la manière dont tu le fais revenir.</p>
<p>Un événement passé n'agit plus comme le présent engagé dans la perception et l'action. Mais cela signifie-t-il qu'il ait cessé d'être ? Si l'on identifie l'existence à l'efficacité actuelle, le passé paraît n'être qu'un présent diminué ou aboli. Bergson conteste précisément cette identification. Deleuze appelle paradoxe de l'être la différence entre ces deux modes d'existence.</p>
<p>Quand tu cherches une scène de ton enfance, tu ne manufactures pas progressivement son caractère passé à partir d'images présentes. Tu te places d'emblée dans ce que tu cherches comme passé, même si l'image ne revient pas. Ce que Deleuze nomme le saut dans le passé désigne cette orientation préalable, et non un voyage dans le temps. Elle suppose que le passé possède une réalité qui n'est pas constituée par le rappel.</p>
<p>Or, si ce passé devait attendre que le présent disparaisse pour se constituer, comment expliquer que le présent puisse passer ? Il faudrait déjà qu'il se distingue de lui-même alors qu'il est présent. C'est la difficulté qui conduit Bergson à penser la contemporanéité du passé et du présent, deux dimensions de l'événement et non deux événements côte à côte. Deleuze reviendra sur ce problème dans Différence et répétition : le passé pur y rend intelligible le passage des présents, dans une théorie du temps qui ne se réduit plus à la seule mémoire.</p>
<p>Cela change également le sens du cône de Bergson. Lorsque tu travailles, ton histoire est concentrée dans tes dispositions et tes décisions ; lorsque tu évoques une époque, tu peux retrouver des détails étrangers à ton activité immédiate. Le cône ne représente pas des cases de souvenirs anciens et récents, mais des manières pour le passé entier de coexister à des degrés de contraction et de détente différents. Deleuze appelle cette coexistence répétition psychique. Le souvenir singulier doit encore s'actualiser pour devenir utilisable.</p>
<h4>Comment un souvenir devient-il utilisable ?</h4>
<p>Tu ne fais pas entrer ton passé entier dans chacune de tes décisions sous la forme de milliers d'images. Ton besoin présent oriente la recherche du souvenir ; ton attention et ton corps participent à sa mise en forme. Un souvenir qui se précise devient une image, puis peut guider ce que tu fais. Ce passage de la réalité virtuelle du passé à une forme actuelle est une <b>actualisation</b>.</p>
<p>Nous touchons ici à une thèse métaphysique propre à Bergson, et non à un résultat établi par les neurosciences : le passé pur se conserverait en lui-même, tandis que le cerveau participerait à son utilisation et à son actualisation. La philosophie de la mémoire que Deleuze reconstruit ne permet pas de nier le rôle biologique du cerveau ni de diagnostiquer les troubles de mémoire.</p>
<p>L'hypothèse des degrés de contraction ouvre une difficulté plus vaste que le rappel personnel : si ces degrés appartiennent à la durée elle-même, que se passe-t-il lorsque des rythmes de nature différente coexistent dans le monde ?</p>`},
 {key:'four',title:'IV. Plusieurs rythmes peuvent-ils appartenir à un même temps ?',html:`
<h4>La coexistence des durées</h4>
<p>Assieds-toi près d'une fenêtre ouverte. Tu entends le vent, tu sens ta respiration, tu regardes quelqu'un marcher. Ces mouvements ont des rythmes et des qualités distincts. Pourtant tu ne dois pas vivre successivement trois univers isolés pour pouvoir les percevoir ensemble.</p>
<p>Nous disons très facilement qu'il y a plusieurs temps : celui d'une plante, celui d'un animal, celui d'une journée humaine. Mais parlons-nous de plusieurs réalités temporelles absolument séparées ou de plusieurs façons pour le changement de se produire ? Reprenons ce que nous avons acquis. La durée n'est pas une collection d'instants identiques ; c'est une multiplicité qualitative. Pourquoi voudrait-on alors compter les durées exactement comme on compterait les objets sur une table ?</p>
<p>Deleuze distingue trois hypothèses qu'il trouve dans les textes de Bergson. On pourrait supposer que les êtres possèdent chacun leur durée ; on pourrait limiter cette pluralité en faisant participer les êtres à la durée d'un tout ; on pourrait enfin penser l'unité d'un Temps. Il ne présente pas simplement ces trois hypothèses comme trois réponses contradictoires. Il cherche comment elles peuvent être réarticulées.</p>
<p>La solution qu'il reconstruit associe une pluralité de rythmes réels et une unité <i>virtuelle</i> du Temps. Reprends la distinction de la mémoire : plusieurs degrés de contraction et de détente peuvent coexister sans être des pièces séparées. Il devient possible de penser les durées comme des degrés ou des tensions d'un même devenir, sans réduire la diversité des changements à une horloge universelle.</p>
<h4>Pourquoi le débat avec Einstein intervient-il ?</h4>
<p>La relativité oblige à distinguer la mesure du temps et les conditions physiques de la simultanéité. Deux observateurs peuvent décrire les événements à l'aide de coordonnées temporelles différentes. Les différences de temps propres mesurées entre des trajectoires distinctes sont des effets physiques, et ne disparaissent pas si l'on adopte une autre philosophie du temps.</p>
<p>Le problème philosophique qui intéresse Bergson est autre : lorsque plusieurs flux sont pensés ensemble, cette coexistence est-elle réductible au procédé par lequel nous synchronisons des horloges ? Il distingue notamment la simultanéité d'événements établie par une mesure et la coexistence vécue de flux. Deleuze privilégie cette seconde dimension dans sa reconstruction du Temps unique.</p>
<p>Les conclusions historiques de Bergson sur la relativité ont suscité des objections précisément parce que ces deux questions ne coïncident pas. L'unité virtuelle du Temps n'est pas une grandeur physique et ne peut invalider les écarts effectivement mesurés entre des horloges. Le débat oblige à préciser ce que signifie une multiplicité temporelle, sans remplacer la théorie physique par la métaphysique.</p>
<h4>Un seul temps ne veut pas dire que tout est identique</h4>
<p>La matière n'est plus traitée comme une chose étrangère à la durée. Bergson lui attribue une tendance à la détente qui explique le versant spatial auquel notre intelligence s'adapte. Deleuze y reconnaît un monisme du virtuel : les différents rythmes, de la matière jusqu'aux formes de mémoire, peuvent participer d'une Nature commune sans devenir homogènes. Mais il ne suffit pas encore de décrire cette unité pour expliquer la diversité effective des choses.</p>
<p>Mais cette réponse semble menacer ce que nous avons appris au tout début. Le premier chapitre exigeait de ne pas confondre une différence de nature avec une simple différence de degré. Si la matière, la mémoire et la vie prennent place dans un même ensemble selon des degrés de contraction ou de détente, avons-nous perdu ces différences de nature ?</p>
<p>Voilà pourquoi le dernier chapitre est nécessaire. Il ne suffit plus de retrouver les différences et de penser leur coexistence. <b>Il faut comprendre comment une réalité commune peut produire des formes qui diffèrent véritablement en nature.</b></p>`},
 {key:'five',title:'V. Comment quelque chose de réellement nouveau apparaît-il ? — l’élan vital',html:`
<h4>Une création n'est pas toujours l'exécution d'un plan</h4>
<p>Suppose que tu cherches la forme d'un film. Tu peux partir d'un scénario déjà arrêté et réaliser les plans prévus. Mais tu peux également découvrir au tournage un geste, un lieu ou une relation inattendue, qui change le problème du film. Le projet qui existait avant cette découverte n'était pas la reproduction miniature du film qui en résultera.</p>
<p>Le plan prévu ressemble déjà au résultat que tu cherches. Dans le film dont la forme se découvre au tournage, au contraire, les contraintes, les questions et les tendances sont bien réelles mais ne contiennent pas son image toute faite. Si, une fois terminé, tu dis que ce film avait toujours été possible, sa forme concrète fait naître rétrospectivement cette image du possible. Bergson interroge précisément cette projection dans Le Possible et le réel.</p>
<p>Deleuze se sert de cette distinction entre le <b>possible</b> et le <b>virtuel</b> pour comprendre Bergson. Actualiser le virtuel n'est pas donner une existence à une copie qui attendait d'être réalisée. C'est produire une forme déterminée à partir d'un ensemble de relations et de tendances qui ne se confondaient pas avec cette forme. La créativité n'est pas l'absence de toute contrainte ; elle est un mode de transformation de ce qui était déjà réel.</p>
<h4>Comment le vivant produit-il de la différence ?</h4>
<p>Le passage à la vie devient alors compréhensible. Des lignées de vivants issues d'une histoire commune ne prennent pas toutes la même direction. Des fonctions distinctes se développent, chacune dans des rapports singuliers à son milieu. Une plante et un animal ne sont pas simplement une quantité plus ou moins grande du même fonctionnement. Leurs manières de persister et d'agir diffèrent.</p>
<p>Bergson appelle <b>élan vital</b> le mouvement de cette différenciation créatrice. Deleuze insiste sur ce geste : la vie ne se contente pas de répartir entre des espèces des propriétés qui existeraient déjà séparément. Elle se différencie en produisant des lignes divergentes. Les contraintes matérielles comptent, mais Bergson refuse de réduire la nouveauté à l'exécution d'un programme déjà entièrement donné.</p>
<p>L'élan vital appartient à la philosophie historique de l'évolution de Bergson et non à un mécanisme biologique mesurable qui remplacerait les sciences contemporaines. Sa fonction dans le livre de Deleuze tient à la difficulté de penser la genèse de différences nouvelles sans supposer qu'elles existent déjà sous leur forme finale. Chaque forme peut constituer une solution dans son milieu et un arrêt relatif du mouvement de création qui l'a produite. Le Tout reste alors ouvert, ce qui distingue cette pensée d'un programme dont les résultats seraient donnés d'avance.</p>
<h4>Pourquoi le dernier chapitre résout-il le problème du premier ?</h4>
<p>Au chapitre I, nous avons appris à séparer ce qui est mélangé : distinguer, par exemple, une perception et les souvenirs qui s'y mêlent. C'était un travail d'analyse. Nous partions d'une expérience déjà constituée.</p>
<p>Au chapitre V, nous cherchons l'opération inverse. Comment des formes distinctes se constituent-elles ? Comment une multiplicité commune peut-elle produire une diversité irréductible ? Nous ne partons plus de deux éléments actuels pour les séparer. Nous partons d'une unité virtuelle qui se différencie en plusieurs formes actuelles.</p>
<p>C'est le sens de la formule difficile « dualisme engendré ». Une différence entre deux formes n'est pas forcément le signe de deux principes éternellement séparés. Elle peut être le résultat de leur histoire commune. L'unité du virtuel n'abolit donc pas les différences de nature. Elle en explique philosophiquement la production.</p>
<h4>Pourquoi Deleuze finit-il par parler de liberté, de morale et de création ?</h4>
<p>Ce problème vaut aussi pour notre manière d'agir. Dans certaines situations, une excitation appelle une réaction presque automatique. Dans d'autres, tu disposes d'un intervalle pour chercher, hésiter, te rappeler ce que tu as vécu et inventer une réponse. Bergson voit dans l'ouverture de cet intervalle une condition de la liberté : une action peut exprimer une durée personnelle tout entière au lieu d'être la répétition mécanique d'une réaction.</p>
<p>Mais les possibilités de réaction ouvertes par le cerveau ne font pas encore une société ouverte. Une société peut conserver son ordre par l'obligation et par des représentations qui stabilisent son existence collective : Bergson appelle fonction fabulatrice cette activité de l'intelligence. Dans Les Deux Sources de la morale et de la religion, l'ouverture morale exige une transformation d'un autre genre. L'émotion créatrice ne découle pas seulement d'une représentation déjà constituée ; elle peut faire naître des idées et des manières d'agir que le groupe n'avait pas prévues. Le problème de la nouveauté se retrouve ici à un autre niveau, sans que la création vitale et la création morale constituent un seul mécanisme.</p>
<p>C'est dans ce contexte qu'apparaît la figure du mystique. Ce qui intéresse Bergson et Deleuze dans certaines expériences mystiques, c'est l'hypothèse d'une ouverture qui ne reste pas contemplation intérieure mais devient action et création. Ce passage appartient à la philosophie bergsonienne de la morale et de la religion ; le comprendre ne demande pas d'adopter une croyance religieuse.</p>
<p>La place de ce dernier mouvement dans le livre devient alors intelligible : l'intuition, qui devait se dégager des découpages utiles, trouve dans l'ouverture créatrice une portée qui ne se limite plus à la connaissance. Une pensée de la durée s'achève sur une interrogation de l'action.</p>`},
 {key:'end',title:'Ce que Deleuze transforme chez Bergson',html:`
<p>Le problème de la scène de film qui ouvrait cette lecture a changé de nature. Il ne suffit pas de la diviser en plans ni de retrouver les éléments qu'elle contient ; il faut comprendre comment elle s'est constituée et comment quelque chose de nouveau peut encore lui arriver. C'est une version concrète de la difficulté autour de laquelle Deleuze organise les ouvrages de Bergson : l'analyse d'une réalité achevée ne suffit pas à expliquer sa genèse.</p>
<p>Le dernier chapitre reprend donc le geste du premier en le transformant. Les tendances que l'intuition dégage dans une expérience mêlée ne peuvent être deux mondes éternellement séparés. En pensant la durée, la conservation du passé et la coexistence virtuelle des degrés, le livre construit les conditions sous lesquelles ces tendances peuvent se différencier elles-mêmes. L'unité virtuelle de la nature ne fait pas disparaître les différences de nature ; elle doit rendre compte de leur production.</p>
<p>Cette architecture permet de comprendre pourquoi Deleuze ne s'arrête pas au Bergsonisme. Dans Différence et répétition (1968), la conservation du passé reste une condition de la répétition, mais la pensée de l'avenir exige une autre synthèse du temps. Le virtuel devient aussi le régime de l'Idée-problème : ses relations s'actualisent dans des formes qu'elles ne contiennent pas comme des images déjà faites. Il s'agit d'une transformation philosophique, pas d'une simple extension de l'œuvre de Bergson. Les prolongements dans le cinéma constitueront encore une autre épreuve de ces problèmes.</p>
<p>Ce qui demeure décisif est le refus de chercher la raison du changement dans des formes qui ne sont pourtant que ses résultats. Si la pensée veut saisir la différence, il lui faut elle-même apprendre à suivre une genèse. C'est cette ambition qui unifie les cinq chapitres du livre.</p>`}
];

function prepareBergsonPanel(c,r,map){
 const panel=c.querySelector('#a1-bergson-reader');if(!panel)return false;
 const h=panel.querySelector(':scope > h4');if(h){const title=document.createElement('h3');title.textContent='Parcours de lecture';h.replaceWith(title)}
 const old=panel.querySelector(':scope > p');if(old)old.hidden=true;
 if(map){const row=document.createElement('div');row.className='a0-path-row';row.innerHTML=button('Carte de l’œuvre','data-a0-preview="map"','a0-path-title')+'<span>Vue d’ensemble des cinq chapitres et de leurs articulations.</span>';panel.querySelector('h3').after(row);map.closest('.a0-map-shell').dataset.a0MapInPanel='';panel.after(map.closest('.a0-map-shell'))}
 const sources=panel.querySelector('[data-a1-bergson-reader-books]');if(sources){sources.classList.add('a0-book-list');for(const b of sources.querySelectorAll('button')){const target=c.querySelector(b.dataset.a1BergsonTarget);const prompt=text(target?.querySelector('p'));const label=text(b);b.classList.add('a0-path-title');b.dataset.a0ReaderPreview='book';b.innerHTML='<span class="a0-book-name">'+e(label.replace(/^\d{4} · /,''))+'</span><span class="a0-book-year">'+e(label.match(/^\d{4}/)?.[0]||'')+'</span>'+(prompt?'<span class="a0-book-question">'+e(prompt)+'</span>':'');}}
 const chapters=panel.querySelector('[data-a1-bergson-reader-comparison]');if(chapters){
  chapters.classList.add('a0-path-grid');const previousBySection=new Map();
  [...chapters.querySelectorAll('button')].forEach((b,i)=>{
   b.dataset.a0ReaderPreview='chapter';b.dataset.a0PreviewTitle=chapterNames[i]||text(b);b.dataset.a0PreviewSummary=chapterSummary[i]||'';b.classList.add('a0-path-title');
   const key=chapterKeys[i],target=c.querySelector(b.dataset.a1BergsonTarget);if(!key||!target)return;
   const guide=target.querySelector('[data-a1-bergson-deleuze-'+key+'-guide]');if(!guide)return;
   const units=target.querySelectorAll('[data-a1-bergson-deleuze-'+key+'-unit]').length,labs=target.querySelectorAll('[data-a1-bergson-deleuze-'+key+'-lab]').length;
   target.dataset.a0Chapter=key;guide.dataset.a0ChapterGuide='';guide.querySelector(':scope > summary').textContent='Lecture détaillée · '+units+' repères argumentatifs et '+labs+' ateliers';
   const [number,label]=chapterSynthesis[i];b.dataset.a0PreviewSummary+=' Lecture détaillée : '+units+' repères argumentatifs et '+labs+' ateliers.';
   if(r==='work-bergson'){
    const synth=[...c.children].find(s=>text(s.querySelector('h3')).startsWith(number+'. '));
    if(synth){if(!synth.id)synth.id='a0-bergson-synthesis-'+number;b.dataset.a0PreviewSummary+=' Synthèse générale : §'+number+' — '+label+'.';
     const note=document.createElement('p');note.className='a0-chapter-context';note.innerHTML='Synthèse : '+button('§'+number+' — '+label,'data-a0-jump="'+e(synth.id)+'"','a0-chapter-ref')+'.';target.querySelector('h3').after(note);
     inlineBergsonChapter(target,guide,key,units,labs);
     (previousBySection.get(number)||synth).after(target);previousBySection.set(number,target);
    }
   }
  });
  const d=chapters.closest('details');d.open=true;d.classList.add('a0-chapters-panel');
  const intro=document.createElement('p');intro.className='a0-chapter-context';intro.textContent=r==='work-bergson'?'Le guide général (§4 à §7) explique les mécanismes. Après chaque synthèse, le chapitre correspondant reprend les arguments dans une lecture continue. Les tableaux, ateliers et sources restent disponibles à la demande.':'Les cinq chapitres du commentaire de Deleuze : arguments, références aux textes de Bergson et ateliers.';chapters.before(intro);
 }
 const trans=panel.querySelector('[data-a1-bergson-reader-transformations]');if(trans){trans.classList.add('a0-path-grid');trans.querySelectorAll('button').forEach(b=>{b.dataset.a0ReaderPreview='section';b.classList.add('a0-path-title')})}
 for(const b of panel.querySelectorAll(':scope > .a1matrix-links > button')){b.classList.add('a0-path-title');if(b.dataset.a1BergsonTarget)b.dataset.a0ReaderPreview='section';else if(/author-bergson/.test(b.getAttribute('onclick')||'')){b.dataset.a0Preview='author';b.textContent='Henri Bergson · huit œuvres originales'}}
 panel.querySelectorAll('[data-a1-bergson-gloss-index]').forEach(d=>d.classList.add('a0-path-gloss'));
 if(r==='work-bergson'){const works=panel.querySelector('[data-a0-preview="author"]'),gloss=panel.querySelector('[data-a1-bergson-gloss-index]');if(works&&gloss)gloss.after(works.parentElement)}
 return true;
}
/* V11.07 — second niveau : les repères conservent leur identification et leurs
   références, mais leur commentaire est désormais construit pour un lecteur
   qui a déjà lu la lecture principale. Contributions éditoriales Atlas. */
/* V11.08 : prose suivie. Chaque plage identifie les repères hérités que
   le paragraphe réélabore ; les numéros ne font pas partie de la lecture. */
const bergsonDeep={
 one:[
  {title:'L’intuition à l’épreuve du problème',parts:[
   [1,2,'Il y a quelque chose de surprenant dans l’ordre choisi par Deleuze. Bergson n’a pas découvert la durée en appliquant une méthode dont il possédait déjà les règles : c’est l’expérience de la durée qui l’a progressivement conduit à les élaborer. Pourquoi alors commencer par l’intuition ? Parce qu’un sentiment de nouveauté ne suffit pas à reconnaître la nature de ce qui change. L’intuition devient une méthode lorsque l’expérience initiale nous oblige à rectifier nos concepts. Deleuze en dégage trois règles et deux compléments, non pour fixer un protocole, mais pour rendre contrôlable le passage d’un problème à sa détermination.'],
   [3,4,'Cette rectification engage une conception singulière de la liberté. Quand les termes d’une enquête nous sont donnés d’avance, même une réponse correcte peut reconduire le présupposé qui l’a rendue nécessaire. Inventer le problème consiste à dégager les conditions réelles dans lesquelles la question prend son sens ; découvrir, c’est trouver ce qui était déjà donné sans être reconnu. Le premier geste est décisif, car la solution dépend de ce qui a été constitué comme problème. Cela ne veut pas dire que le philosophe décide arbitrairement de la vérité. C’est précisément la rencontre avec une situation singulière qui l’oblige à inventer de meilleurs termes. Le travail de Deleuze sur Hume avait déjà déplacé l’attention des réponses vers la constitution pratique des relations ; ici la difficulté devient celle du vrai et du faux dans les problèmes eux-mêmes.']
  ]},
  {title:'La naissance du négatif',parts:[
   [5,6,'Considérons le désordre. Une pièce paraît en désordre lorsqu’on y trouve un ordre différent de celui qu’on attendait. La négation de cet ordre particulier présuppose donc une réalité positive et une attente. Si l’on transforme le désordre en un état absolument premier dont l’ordre devrait surgir, on renverse cette dépendance : le résultat d’une opération critique de l’esprit devient une origine fictive du réel. C’est le mécanisme des problèmes inexistants. Un problème mal posé procède autrement. Il mêle des tendances réelles de telle manière que leur différence ne puisse apparaître que sous la forme d’un plus ou d’un moins ; la question est réelle, mais son découpage en interdit l’intelligence.'],
   [7,8,'Ces deux illusions communiquent. Lorsque le résultat d’une création est connu, il devient facile de le représenter comme possible avant qu’il advienne. Mais cette image rétrospective, dont la production dépend du résultat, explique-t-elle son apparition ? Il en va ici du possible comme du néant : l’excès de représentation est pris pour une réalité plus pauvre ou antérieure. La Pensée et le mouvant nomme ce renversement le mouvement rétrograde du vrai. Ce que Deleuze y trouve n’est pas l’interdiction de faire des plans, mais une critique du privilège de l’identité et de la négation dans l’explication de la différence. Si l’on ne sait décrire un état que comme plus ou moins éloigné d’une forme préalable, on ne peut saisir la production de sa qualité propre.'],
   [9,9,'Pourquoi l’intelligence est-elle exposée à ces renversements ? Elle s’est développée pour l’action : elle distingue les objets, anticipe des résultats et rend le monde manipulable. Bergson lui oppose moins l’instinct ou l’intuition comme des facultés souveraines qu’il ne distribue des fonctions. L’intelligence pose spontanément des problèmes, l’instinct trouve plutôt des solutions ajustées ; l’intuition exige de l’intelligence qu’elle examine la vérité de ses propres questions. Le philosophe ne renonce donc pas aux opérations intelligentes. Il les retourne vers ce qu’elles ne peuvent atteindre à partir de leur seule orientation pratique.']
  ]},
  {title:'De l’expérience mêlée à ses conditions réelles',parts:[
   [10,12,'L’action nous donne naturellement des expériences mêlées. Dans la perception d’une voix familière, la sélection des sons utiles, l’affection du corps et les souvenirs se composent avant que nous ayons à les distinguer. L’enquête de Matière et mémoire ne peut pourtant prendre leur mélange pour une explication. Bergson suit alors deux lignes : d’un côté une perception pure, rapportée au champ matériel des images suivant les possibilités d’action du corps ; de l’autre le souvenir dégagé de son investissement dans l’action présente. Il ne prétend pas faire vivre cet état pur à un sujet. Les limites sont construites à partir de différences réelles : l’affection relève de ce que le corps subit en lui-même, le souvenir apporte une autre dimension de temps. La pureté de droit permet de comprendre leur contribution au mixte de fait.'],
   [13,13,'Le tournant de l’expérience désigne le point où le réel est orienté par l’utilité humaine. Le dépasser, ce n’est pas chercher dans un monde abstrait des principes plus vastes que les choses. C’est prolonger certaines lignes de l’expérience afin de rencontrer leurs conditions concrètes. Deleuze rapproche cette précision des procédés du calcul infinitésimal : il faut une détermination ajustée au singulier, non une métaphysique vague. La comparaison indique une exigence de méthode et non une identité entre la philosophie et une technique mathématique. Elle signale aussi une différence avec la question kantienne des conditions de possibilité : les conditions recherchées doivent épouser la genèse de cette expérience, pas seulement la possibilité de l’expérience en général.'],
   [14,14,'Mais si l’on s’arrêtait à la séparation des lignes, on n’expliquerait plus comment perception et souvenir se rencontrent. Le retournement conduit à leur recoupement : des recherches distinctes convergent vers un point qui donne raison de leur composition, sans les confondre à nouveau. Le probabilisme qualitatif désigne la force de cette convergence, non un calcul des chances. Deleuze en fait jouer le principe jusqu’à la fin du livre lorsque le problème de la durée spirituelle et les témoignages de l’expérience mystique se rencontrent. La rencontre de ces lignes ne vaut pas démonstration expérimentale d’une âme immortelle ; elle montre pourquoi le dernier chapitre appartient effectivement à la méthode esquissée dès le premier.']
  ]},
  {title:'La précision du temps',parts:[
   [15,16,'Reste à déterminer dans quel élément les différences dégagées par l’intuition acquièrent leur positivité. Poser les problèmes dans le temps signifie suivre la constitution de leurs termes plutôt que les rapporter à des positions déjà données dans l’espace. L’erreur de l’intelligence ne consiste pas à mesurer : la matière elle-même offre un versant quantitatif, et les sciences atteignent quelque chose de réel. Elle consiste à faire de cette opération la forme universelle de la connaissance. Si la durée révèle une différence que la mesure ne peut produire à elle seule, il faudra ensuite expliquer comment espace, matière et intelligence participent à la réalité au lieu d’en être simplement exclus. Les chapitres IV et V reprendront cette dette laissée par le premier dualisme.']
  ]}
 ],
 two:[
  {title:'Ce que la division fait à une multiplicité',parts:[
   [1,3,'Le premier chapitre prescrivait de distinguer des tendances à l’intérieur d’une expérience concrète. Le temps homogène fournit maintenant le cas privilégié d’un tel mixte. Lorsque nous mesurons une succession, nous établissons des repères distincts, accessibles ensemble dans une représentation spatiale. La succession vécue, au contraire, fait intervenir ses moments les uns dans les autres. C’est cette continuité hétérogène que Bergson décrit déjà dans l’Essai. La division initiale de l’espace et de la durée demeure cependant provisoire : tant qu’on se contente d’opposer le temps vécu à sa représentation, on ignore encore comment les choses elles-mêmes peuvent durer et pourquoi la spatialisation trouve en elles un fondement.'],
   [4,5,'La distinction ne tient pas au nombre de composants. Elle porte sur l’opération qui constitue leur multiplicité. Dans un ensemble de pièces séparables, diviser peut modifier le nombre de parties sans changer leur nature ; dans un état affectif, la distinction d’une nuance jusque-là mêlée transforme le tout auquel elle appartenait. C’est à ce moment que Deleuze fait intervenir Riemann. La distinction mathématique des multiplicités discrètes, dont le principe de mesure réside dans le comptage, et continues, dont les rapports métriques demandent une détermination supplémentaire, lui permet de sortir de l’opposition générale de l’Un et du Multiple. Bergson déplace toutefois la question vers la division qualitative. Toute multiplicité continue mathématique n’est pas pour cela une durée, et la durée n’est pas une variété riemannienne. Cette différence deviendra d’autant plus importante lorsque Différence et répétition reprendra les multiplicités dans une théorie de l’Idée qui leur donne un autre statut.']
  ]},
  {title:'L’objectivité et le virtuel',parts:[
   [6,7,'La description deleuzienne de l’objectivité est ici très particulière. Dans une multiplicité numérique, une division peut être opérée en droit avant d’être effectuée matériellement. Un métrage reste le même si l’unité du compte change, mètres ou centimètres. L’unité de nombre est posée provisoirement comme indivisible et les différentes unités sont extérieures les unes aux autres. Le régime objectif de la division ne signifie donc ni impartialité du sujet ni absence d’interactions dans la nature : il désigne une manière de compter des parties déjà distinctes ou distinctes en droit.'],
   [8,10,'À l’inverse, la subjectivité au sens technique de ce chapitre implique des différences qui n’existent pas à l’état de parties séparées. La tristesse et la joie qui se distinguent au cours d’une expérience ne sont pas deux unités préexistantes que la conscience se bornerait à isoler. Leur distinction en modifie l’organisation et les qualités. Voilà pourquoi la durée est à la fois simple, continue et hétérogène. Elle n’est pas indivisible au sens absolu ; elle se divise en changeant de nature. Deleuze parle de différences virtuelles : elles sont réelles dans le tout qui se transforme, mais leur séparation actuelle est elle-même production de différence. La réalité du virtuel devient pensable sans que l’être du passé pur soit encore établi.']
  ]},
  {title:'Le mouvement et la critique de la dialectique',parts:[
   [11,12,'Si l’on décrit la durée comme l’unité d’une pluralité, on pourra dire la même chose d’un groupe d’objets distincts. L’opposition de l’Un et du Multiple ne nous apprend rien sur la nature de la multiplicité étudiée. Deleuze en tire une objection à la dialectique qui prétend tirer la différence de la limitation ou de l’opposition. Ce n’est pas nier que des formes constituées puissent s’opposer. C’est demander d’abord comment elles sont devenues différentes. Dans le dualisme initial, les deux termes n’ont donc pas une valeur symétrique : l’espace homogène offre le régime des différences de degré, tandis que la durée porte la différence de nature elle-même, puissance de variation interne. Il faudra expliquer comment le premier peut être engendré sans que cette asymétrie soit effacée.'],
   [13,14,'La théorie du mouvement contraint à aller plus loin. Une trajectoire numérique permet toutes les divisions possibles d’un parcours ; elle n’est pourtant pas le passage effectif d’une position à une autre. Le mouvement s’articule selon des moments dont le changement est qualitatif. Dans Matière et mémoire IV, Bergson ne réserve plus cette distinction à l’analyse du vécu humain ; les mouvements et les qualités appartiennent à ce qui dure. La reprise de ce problème dans Cinéma 1 sera remarquablement féconde : Deleuze ne se contentera pas de confronter les photogrammes au mouvement, mais cherchera dans le mouvement de l’image l’expression d’un changement du tout. Ici, le déplacement de la psychologie vers l’ontologie exige encore de comprendre ce qu’est une succession dont les moments ne cessent pas absolument d’être lorsqu’ils passent.']
  ]}
 ],
 three:[
  {title:'La mémoire, en droit et en fait',parts:[
   [1,2,'Le passage du deuxième au troisième chapitre engage une distinction que le mot mémoire dissimule. La mémoire-souvenir conserve le passé ; la mémoire-contraction condense une succession en qualité et dans la tension d’un présent. Ce sont deux dimensions de la durée. Elles ne coïncident pas avec la mémoire motrice et la mémoire représentative de Matière et mémoire II, où Bergson compare des formes de reconnaissance. La durée est solidaire de la mémoire en droit, puisqu’une succession dont chaque élément serait absolument aboli ne pourrait former une durée. En fait, la disponibilité de tel souvenir dépend de tout un ensemble de conditions psychologiques. Il ne s’ensuit pas que le passé entier doive être accessible à volonté.'],
   [3,4,'Cette distinction entraîne une nouvelle distribution de la subjectivité. Le besoin et le cerveau, comme organe de sélection et d’action, appartiennent encore à la ligne objective ; l’affection se situe au croisement des deux lignes ; souvenir et contraction désignent la ligne subjective pure. Le mot sujet ne peut donc plus signifier indistinctement un moi enfermé dans un corps. Le cerveau appartient au champ présent de la matière ; dans l’hypothèse bergsonienne, le passé en soi n’est pas un objet actuel qu’il faudrait localiser dans ce champ. La conservation ontologique du passé et les conditions organiques du rappel sont deux questions distinctes. La thèse de Bergson ne réfute aucune donnée neuroscientifique sur les traces, la consolidation ou les troubles de mémoire. Elle concerne le sens que nous donnons à l’être du passé.']
  ]},
  {title:'Les quatre paradoxes et la dimension du sens',parts:[
   [5,6,'L’opposition entre le présent qui agit et le passé qui ne peut plus agir immédiatement ne recouvre pas celle de l’être et du non-être. C’est précisément ce que Deleuze appelle le paradoxe de l’être. Il en résulte une difficulté pour la remémoration : une image actuelle n’acquiert pas le caractère passé simplement en devenant moins intense. Chercher un souvenir implique une orientation préalable vers le passé en général. Ce saut n’est ni un mouvement physique ni une étape mesurable de la récupération mnésique ; il désigne la condition sous laquelle ce que nous cherchons peut déjà être reconnu comme passé.'],
   [7,8,'Le rapprochement de Deleuze avec le langage en précise le sens. Entendre une phrase ne consiste pas à constituer, en additionnant des sons isolés, le caractère signifiant de tout ce qui a été entendu. Il faut une installation dans un élément de sens à partir duquel les mots entendus s’articulent. Cette analogie ne transforme pas la théorie de la mémoire en théorie linguistique ; elle fait comprendre que l’élément virtuel invoqué n’est pas un produit ajouté après la succession actuelle. De même, si le présent devait attendre de disparaître pour devenir passé, son passage resterait inexpliqué. Le passé est contemporain du présent qu’il a été, non comme un second événement physique, mais comme une dimension irréductible de cet événement.'],
   [9,10,'Le cône de Matière et mémoire ne figure pas une accumulation d’époques empilées. Chaque section représente la totalité virtuelle du passé à un degré propre de détente et de contraction. La pointe figure la situation présente et active. Le paradoxe de la répétition psychique tient à cette coexistence du passé avec lui-même à des degrés différents, et avec chaque nouveau présent. C’est ce que la deuxième synthèse de Différence et répétition retravaillera : plutôt que de traiter le passé comme une collection d’anciens présents, elle le posera comme la condition sous laquelle tout présent passe. Mais l’architecture des paradoxes est redistribuée dans le livre de 1968 ; l’habitude et la troisième synthèse du temps introduisent des problèmes que le seul cône bergsonien ne résout pas.']
  ]},
  {title:'Le trajet du souvenir jusqu’à l’action',parts:[
   [11,12,'Que se passe-t-il donc lorsque nous nous souvenons effectivement d’un événement ? Le niveau de passé que nous évoquons ne se confond pas avec le mouvement de son actualisation. À son niveau propre, le souvenir se contracte en direction de la situation présente : c’est la translation. Elle ne consiste pas à faire glisser le souvenir de coupe en coupe, car les coupes indiquent des degrés ontologiques de contraction du passé, et non les positions successives d’un objet. L’appel au passé, son évocation en image et son efficacité dans l’action se distinguent. C’est précisément la raison pour laquelle la condensation d’une succession, la contraction des niveaux du cône et la contraction psychologique ne peuvent être traitées comme une seule opération.'],
   [13,15,'Le souvenir doit encore tourner, c’est-à-dire orienter vers le présent la face qui lui est utile. Le schéma dynamique permet de penser le développement d’une représentation encore indivise en images plus déterminées. L’attention ne se contente alors pas de prolonger la perception en mouvements pratiques : elle revient sur l’objet en mobilisant des circuits de mémoire et de perception. Dans la reconnaissance automatique, au contraire, ce que l’on perçoit se prolonge immédiatement dans des gestes ajustés. Le rêve et l’automatisme éclairent les limites de ces rapports entre mémoire et action, sans que nous n’ayons jamais à les traiter comme des états empiriques absolument purs. C’est cette distinction que Deleuze réinvestira dans Cinéma 2, au moment où les circuits de reconnaissance deviennent le problème propre des images.'],
   [16,18,'Le corps participe à cette genèse de l’image-souvenir : l’attitude dynamique accompagne les opérations de rappel et d’orientation, tandis que le schème moteur prolonge l’image dans une conduite. Le premier ne doit pas être confondu avec le schéma dynamique qui décrit le développement psychologique de la représentation. L’analyse bergsonienne de cas historiques d’aphasie ou de troubles de reconnaissance distingue les conditions de l’actualisation ; elle n’est pas une preuve médicale de l’intégrité du passé après une lésion. Il faut aussi ajouter un cinquième aspect : le souvenir doit s’incarner dans un présent autre que celui avec lequel il était contemporain. Dans Le Souvenir du présent et la fausse reconnaissance, Bergson interprète la paramnésie comme un court-circuit de ce déplacement. L’hypothèse philosophique du déjà-vécu ne constitue pas un diagnostic ni une explication clinique générale.']
  ]},
  {title:'L’inconscient et les rythmes de la nature',parts:[
   [19,20,'Il y a ainsi deux sens de l’inconscient chez le Deleuze de ce chapitre. Le passé pur est inconscient ontologiquement, parce que son être virtuel ne consiste pas en une présence psychologique cachée ; un souvenir orienté vers son actualisation mais non encore investi dans l’action peut être dit inconscient psychologiquement. Ni l’un ni l’autre ne se confondent avec l’inconscient freudien. Ce déplacement change la portée de l’enquête. Dès lors que la mémoire-contraction exprime la condensation de la durée elle-même, le problème n’est plus seulement celui du souvenir d’un individu. Comment des niveaux de tension différents peuvent-ils coexister dans la nature, depuis les vibrations matérielles jusqu’aux rythmes de perception et de vie ? La distinction initiale des deux lignes doit recevoir un fondement qui ne les enferme pas dans deux mondes.']
  ]}
 ],
 four:[
  {title:'Les degrés de la durée et les différences de nature',parts:[
   [1,3,'L’enquête avait distingué souvenir pur et perception actuelle selon une différence de nature. Si l’on considère maintenant l’autre aspect de la mémoire, la contraction, le présent apparaît comme le degré le plus contracté du passé. Ce changement de perspective ne supprime pas la différence précédente : il donne à penser leur rapport. Bergson analyse la qualité perçue comme contraction d’une multiplicité de vibrations matérielles. Un rythme en physique peut être mesuré, tandis qu’une couleur ou une sonorité constituent des qualités ; la contraction propose une genèse philosophique de leur articulation, non une formule neurophysiologique convertissant des fréquences en perceptions. La distinction méthodique des lignes s’ouvre sur un monisme ontologique des tensions, dont le chapitre V devra encore déduire la production des différences actuelles.'],
   [4,5,'Deleuze lit les textes de Bergson suivant trois grandes hypothèses : un pluralisme généralisé des durées spécifiques, un pluralisme restreint où les êtres participent d’une durée du Tout, puis un monisme du Temps. Il faut les réarticuler plutôt que choisir entre une addition de temps séparés et la réduction de toute durée à un temps uniforme. La durée a été dégagée comme multiplicité qualitative : demander combien de durées existent en les comptant comme des objets revient à réintroduire le mixte spatial du chapitre II. Il s’agit de savoir selon quel type de multiplicité elles peuvent coexister.']
  ]},
  {title:'La simultanéité : expérience, mesure et métaphysique',parts:[
   [6,7,'Supposons deux processus qui se poursuivent ensemble. Ils sont saisis comme simultanés dans une troisième durée qui les embrasse. L’originalité de cette triplicité des flux tient au fait que la durée qui les embrasse peut elle-même participer à ce qu’elle contient : elle n’est pas l’horloge absolue extérieure à tous les événements. Deleuze présente ainsi l’unité virtuelle du Temps et la pluralité des flux actuels comme deux descriptions compatibles. Les degrés de contraction coexistent sans qu’un rythme particulier serve de mesure universelle. Ce monisme n’est pourtant pas une conséquence expérimentale de l’expérience de flux simultanés ; c’est une construction métaphysique.'],
   [8,10,'C’est ici que la discussion de la relativité fournit un cas difficile. Dans Durée et simultanéité, Bergson distingue la synchronisation d’horloges éloignées, la coïncidence locale d’un événement et d’une horloge, le rapport de ce couple à notre propre durée et la coexistence des flux. Deleuze reprend une défense de sa démarche. La théorie de la relativité et l’espace-temps de Minkowski ne prétendent pas restituer la qualité de l’expérience vécue ; ils donnent une description physique des relations spatio-temporelles. Mais les durées propres le long de trajectoires distinctes diffèrent effectivement et peuvent être comparées lorsque des horloges sont réunies. On ne peut donc déduire du Temps unique philosophique une simultanéité physique absolue, ni réduire la relativité à une illusion de mesure. Le débat historique est une épreuve pour la distinction des régimes de multiplicité : l’intuition et les sciences n’exercent pas la même fonction.']
  ]},
  {title:'La genèse de l’espace et de l’intelligence',parts:[
   [11,12,'Ce que le chapitre II traitait comme le versant impur du mixte, l’espace, reçoit à présent un fondement réel. La matière concrète est étendue mais conserve un minimum de durée ; l’espace homogène se constitue à la limite d’une détente telle que les moments deviendraient entièrement extérieurs les uns aux autres. Il n’est donc ni une illusion subjective ni la matière elle-même. L’intelligence qui se forme pour agir sur cette matière trouve en elle une tendance à la spatialisation. Leur genèse est corrélative, et l’on ne peut expliquer l’une en présupposant dans l’autre un ordre tout constitué. Reste à comprendre comment d’une différence virtuelle de tension et de détente naissent des lignes actuelles distinctes. C’est la difficulté laissée ouverte par le monisme.']
  ]}
 ],
 five:[
  {title:'L’analyse d’un mixte et la genèse de ses lignes',parts:[
   [1,3,'Deleuze avait d’abord dégagé les différences de nature à partir d’expériences mêlées. Dans cette division, les deux tendances ne sont pas symétriques : l’espace homogène rend possibles les différences de degré ; la durée est ce qui diffère en qualité avec soi-même. Mais si l’ensemble de la réalité peut être pensé suivant des degrés virtuels de contraction et de détente, faut-il conclure que les distinctions de nature ont disparu ? C’est confondre deux choses : la coexistence virtuelle des degrés et les formes actuelles qualitativement distinctes. Les degrés ne sont pas des formes qui différeraient simplement par quantité, car leurs relations virtuelles ne constituent pas une totalité déjà actualisée.'],
   [4,5,'Le dualisme du début et le dualisme de la fin désignent donc deux opérations différentes. Dans le premier, l’intuition remonte d’un produit où se mêlent des tendances vers leurs limites pures. Dans le second, on cherche comment une virtualité différencie réellement ses lignes en matière et vie, plante et animal, instinct et intelligence. Le dualisme est désormais engendré. Ce mouvement ne consiste pas à faire simplement revenir à leur point de départ les tendances que l’on avait séparées par analyse. Nature naturante et nature naturée permettent de désigner les deux faces de cette production sans faire du tout une juxtaposition de résultats déjà donnés. Le monisme du virtuel devient la condition de la production de différences de nature actuelles.']
  ]},
  {title:'La nouveauté, la divergence et le Tout ouvert',parts:[
   [6,8,'Si la virtualité portait en elle des formes préétablies, l’actualisation ne ferait que limiter leur nombre. On reviendrait au possible que Bergson avait dénoncé dès la méthode : l’image du résultat serait projetée dans le passé et érigée en cause de sa réalisation. Deleuze oppose à la réalisation, qui suit la ressemblance et la limitation, l’actualisation, qui produit des déterminations ne ressemblant pas à la virtualité dont elles procèdent. Les obstacles matériels orientent les bifurcations et peuvent interrompre des développements. Ils ne constituent pas le principe positif de la différenciation. Les oppositions entre produits sont secondes par rapport à ce mouvement. La nouveauté n’est donc ni l’exécution d’un modèle ni une création sans conditions.'],
   [9,11,'L’Évolution créatrice éprouve cette hypothèse sur le vivant. Bergson s’oppose dans son contexte historique au mécanisme et au finalisme qui supposeraient le résultat déjà calculable ou préformé. Il interprète les formes de l’œil relativement à la lumière comme une invention de solutions sur différentes lignes. Il s’agit d’un problème philosophique de genèse, non d’une force biologique mesurable, d’une réfutation des mécanismes contemporains de l’évolution ou d’une hiérarchie des espèces. Le cône de la mémoire fournit à Deleuze une figure de la coexistence virtuelle, tandis que les lignes divergentes de la vie produisent des qualités différentes. Chaque ligne conserve virtuellement quelque chose de l’ensemble : une frange d’intelligence dans l’instinct et d’instinct dans l’intelligence, ce qui exclut leur pureté actuelle absolue.'],
   [12,12,'Le Tout n’est pas la somme déjà donnée de ces solutions. L’ouverture signifie que le mouvement de création ne peut être déduit d’un ordre qui le contiendrait d’avance. Une forme peut être réussie dans son rapport au milieu et cependant constituer un arrêt relatif du mouvement dont elle procède. Cette finalité ouverte se distingue à la fois du mécanisme intégral et du programme providentiel. Elle conduit à une question que le chapitre IV ne pouvait pas poser : comment une ligne déterminée peut-elle reprendre ou rouvrir l’orientation créatrice dont elle est issue ?']
  ]},
  {title:'L’émotion créatrice et la limite de la méthode',parts:[
   [13,14,'Dans la vie humaine, Bergson reconnaît une possibilité d’ouverture à partir de deux écarts qui ne sont pas du même ordre. Le cerveau crée un intervalle matériel entre excitation et réaction ; la mémoire peut s’y actualiser, donnant à l’action des possibilités d’indétermination et d’expression de la durée personnelle. L’intelligence, elle, règle des moyens sans garantir la cohésion sociale. L’obligation et la fonction fabulatrice agissent comme un instinct virtuel de cette intelligence, capable de maintenir la société close. Le problème moral des Deux Sources se situe dans l’écart entre l’individu intelligent et les pressions du groupe. Accroître la taille du groupe ne suffit pas à changer ce régime de sociabilité.'],
   [15,16,'L’émotion créatrice intervient à cet endroit. Au lieu de succéder à une représentation déjà constituée, elle suscite des représentations et des idées, comme une musique peut communiquer une émotion qui ne se réduit pas aux objets personnels auxquels elle donnera lieu. Deleuze y lit une mémoire cosmique et la genèse de l’intuition dans l’intelligence : l’ouverture n’est plus seulement le dépassement contemplatif des besoins humains. Il faut enfin distinguer la portée philosophique du recoupement de lignes et la certitude dont Bergson crédite l’expérience mystique, particulièrement dans son interprétation de la mystique chrétienne comme action et création. Le philosophe peut en étudier la portée du dehors, non en tirer une démonstration de Dieu ou de l’immortalité. La figure du mystique n’ajoute donc pas un quatrième concept aux trois grands problèmes du livre ; elle marque la limite active de la méthode qui avait commencé par chercher les différences de nature.']
  ]}
 ]
};

/* V11.07: one reading, one analytical level. The historic Atlas 1 renderer
   remains the authority for the unedited source; the former general guide is
   deliberately not reproduced in the experimental dossier. */
const bergsonLocalGloss=new Map();
const deepThemes={one:'Méthode',two:'Durée et multiplicité',three:'Mémoire et subjectivité',four:'Temps et Nature',five:'Vie et création'};
const bergsonConcordances=[
 {marker:'data-a1-bergson-dr-unit',title:'Différence et répétition II — la condition du passage et l’avenir',groups:[
  ['De l’habitude au passé en général',[
   [1,3,'Le premier déplacement de Différence et répétition est de distinguer deux problèmes que la durée vécue pourrait sembler résoudre ensemble. La contraction des répétitions dans l’habitude, relue à partir de Hume, constitue une attente, donc un présent vivant. Mais l’attente d’un changement ne rend pas encore compte du fait que ce présent passe. Le rappel actif et la reconnaissance nous permettent de nous représenter un ancien présent ; ils ne constituent pas son caractère passé. C’est pourquoi Deleuze introduit une synthèse irréductible de la mémoire, avec Bergson : le passé pur ne se déduit pas de ce que l’on peut effectivement se rappeler.'],
   [4,7,'La deuxième synthèse suppose alors que le passé est contemporain du présent qu’il a été, que le passé entier coexiste avec chaque présent et que le passé en général est présupposé comme condition du passage. Les paradoxes de 1968 ne sont pas simplement une nouvelle liste de ceux du Bergsonisme III : la préexistence de l’élément du passé prend ici un rôle explicite dans l’argument. Elle ne désigne évidemment ni un événement antérieur au temps ni deux processus neuronaux simultanés. Si le présent n’avait pas d’emblée cette dimension virtuelle, une collection d’images présentes ne pourrait jamais le constituer comme passé.']
  ]],
  ['Le rapport à un niveau du passé',[
   [8,11,'Les degrés du cône ne sont ni des dates ni des couches anatomiques : chacun constitue une autre façon dont le tout du passé se reprend. Deleuze fait de cette pluralité des niveaux une question de répétition et de liberté. Une existence peut reprendre autrement ses problèmes, plutôt que choisir seulement entre des réponses déjà établies. La réminiscence proustienne fournit une expérience où deux situations ne se ressemblent pas simplement comme des copies : quelque chose insiste à travers leur différence. L’intérêt de ce passage ne consiste pas à proposer une méthode de guérison ou une psychologie de la réminiscence. Il est de déplacer le problème de la répétition de la succession des événements à la manière dont une existence reprend ses rapports.']
  ]],
  ['La rupture de la troisième synthèse',[
   [12,14,'Mais fonder la représentation sur le passé pur suffit-il à dégager la répétition de la fidélité à une origine ? Deleuze pose cette question en examinant notamment le rapport du fondement au modèle platonicien. La forme vide du temps, reprise dans un autre contexte à Kant, et l’éternel retour nietzschéen permettent alors de poser la répétition sous le signe de l’avenir. La troisième synthèse n’est pas une mémoire plus profonde ni une planification de ce qui va arriver. Elle remet en jeu les relations des deux premières synthèses. Le legs bergsonien est décisif pour la deuxième, mais l’architecture du chapitre II est celle de Deleuze et non celle des cinq chapitres de 1966.']
  ]]
 ]},
 {marker:'data-a1-bergson-dr-idea-unit',title:'Différence et répétition IV — de la multiplicité temporelle à l’Idée-problème',groups:[
  ['Les relations qui déterminent une multiplicité',[
   [1,4,'Dans le Bergsonisme, la distinction des types de multiplicité déplace l’opposition générale de l’Un et du Multiple. En 1968, Deleuze en transforme la portée : une Idée est une multiplicité dont les dimensions, les relations de variation et les singularités doivent être déterminées. L’élément différentiel n’est pas une petite chose déjà formée qui entrerait ensuite en relation avec les autres. C’est le rapport qui détermine réciproquement les éléments. L’Idée n’est donc ni une somme de parties actuelles ni une unité supérieure surplombant cette somme. Le rapprochement avec la multiplicité bergsonienne ne signifie pas que l’Idée soit simplement la durée, ou que toute relation qualitative constitue une variété mathématique.'],
   [5,8,'Ces relations ne valent comme conditions génétiques que dans la mesure où elles s’incarnent dans des relations, configurations et formes actuelles. La structure ne vient donc pas se substituer au devenir : elle reçoit précisément une fonction génétique. C’est pourquoi Deleuze insiste sur la réalité du virtuel, qui comporte rapports et singularités sans être le résultat actuel. Il distingue ainsi la détermination complète du virtuel et l’intégralité de l’objet actuel. Les déterminations de la forme qui adviendra ne doivent pas être imaginées comme déjà découpées dans la structure virtuelle.']
  ]],
  ['Deux aspects de la production des différences',[
   [9,11,'La différentiation, avec un t, désigne la détermination des rapports et des singularités de l’Idée. La différenciation, avec un c, désigne leur incarnation en relations actuelles, qualités, formes et parties. Ces dernières se déterminent selon deux axes solidaires : la production des qualités ou espèces et celle de leurs parties. Ce n’est ni la seule multiplication numérique de composants ni une définition équivalente à une dérivation mathématique. Le chapitre V de Différence et répétition étudiera l’intensité et les dynamismes situés et rythmés qui conditionnent cette incarnation.'],
   [12,14,'La distinction du possible et du virtuel est ici déterminante. Une forme réalisée ressemble au modèle préalable qu’elle réalise ; une actualisation n’est pas la copie de cette structure. Les mêmes fonctions peuvent être obtenues sur des lignes génétiques différentes, comme dans la comparaison historique bergsonienne des yeux. L’analogie des formes ne démontre ni une force vitale ni une théorie biologique. Deleuze articule expressément, autour de la page 274 et sa note, l’Essai II, le cône de Matière et mémoire III et L’Évolution créatrice : les niveaux d’une multiplicité virtuelle coexistent, et l’actualisation se fait sur des lignes divergentes. Ce raccord montre comment il réélabore Bergson, non que Bergson ait proposé une théorie des singularités différentielles.'],
   [15,16,'Leibniz sert de contrepoint : Deleuze décèle chez lui une tension entre l’analyse différentielle de l’Idée et la réalisation d’un monde possible. Bergson lui permet de dissocier la virtualité réelle de la possibilité. Mais il faut encore expliquer les opérations d’incarnation qui produisent formes et parties ; les dynamismes spatio-temporels, illustrés notamment par l’embryologie, déplacent le problème vers l’intensité. Ni la critique de Leibniz ni l’usage philosophique de l’embryologie ne se confondent avec une exégèse indépendante complète ou avec une description scientifique des mécanismes de développement.']
  ]]
 ]},
 {marker:'data-a1-bergson-cinema-one-unit',title:'Cinéma 1 — du mouvement de Bergson aux images de Deleuze',groups:[
  ['Le mouvement et l’Ouvert',[
   [1,4,'Le danseur peut parcourir deux fois les mêmes positions sans accomplir la même danse. C’est le point de départ de la distinction bergsonienne du trajet et du mouvement. Dans L’Évolution créatrice, la métaphore du cinématographe critique les opérations qui reconstituent le changement au moyen d’états stabilisés. Deleuze dissocie toutefois le procédé de l’appareil, avec ses photogrammes, du mouvement effectif donné dans l’image projetée. Il prend aussi appui sur la théorie des images de Matière et mémoire, antérieure à cette métaphore. L’art du cinéma peut ainsi poser un problème bergsonien sans être condamné par la critique bergsonienne de l’intelligence.'],
   [5,8,'Le rapport aux instants quelconques, plutôt qu’à des poses privilégiées dont le mouvement serait le passage, permet de penser des singularités produites au cours du mouvement. Il ne fait pas du cinéma un art du hasard. Le déplacement d’un corps dans un ensemble participe à la transformation de la situation qui les réunit. L’ensemble est ce que le cadre isole relativement ; le Tout, ouvert, est ce qui change. Le hors-champ spatial ne suffit donc pas à définir l’Ouvert, qui exprime le devenir qualitatif de l’ensemble et au-delà de lui.'],
   [9,10,'Deleuze traduit ces problèmes en opérations cinématographiques. Le cadre délimite un ensemble ; le plan organise le mouvement et exprime une transformation du tout ; le montage compose les mouvements de telle manière que le temps s’en dégage indirectement. Un plan fixe peut participer à cette mobilité. La distinction ultérieure entre temps indirect et image-temps n’est pas le partage du court et du long métrage, du plan fixe et du plan mobile ou du récit linéaire et du flash-back.']
  ]],
  ['Le centre d’indétermination et les variétés de l’image',[
   [11,14,'Le second commentaire part de Matière et mémoire I : le corps percevant appartient au champ des images et n’est pas une conscience préalable qui les reconstituerait. Deleuze décrit ce champ comme plan d’immanence et l’associe à l’image-lumière. Il s’agit d’un statut ontologique de l’image et non d’un écran cosmique, ni d’une théorie physique de la lumière. Cela explique le différend qu’il construit avec certaines descriptions phénoménologiques centrées sur la conscience. Dans ce champ, les vivants retiennent sélectivement des influences et diffèrent certaines réactions. L’intervalle entre l’action reçue et la réponse devient une condition de différenciation des images, sans que tout délai mécanique soit pour cela une liberté consciente.'],
   [15,19,'À l’un des bords de cet intervalle, une image est sélectionnée selon les actions possibles : c’est la perception, dont Bergson distingue la limite pure et l’expérience concrète déjà enrichie par la mémoire. L’image-perception explore les passages entre un champ décentré et un système rapporté à un centre sélectif. À l’autre bord, l’image-action organise une réponse en fonction d’une situation ; elle ne se définit pas par un genre de film. Ce qui occupe l’écart, l’affection du corps, devient un problème d’expression dans l’image-affection. Un gros plan ne suffit pas à la produire, pas plus qu’une caméra subjective ne suffit à définir l’image-perception. Ce sont des opérations articulées et des modes de référence, non trois substances séparées.'],
   [20,21,'Le Film de Beckett éprouve ces opérations en examinant ce qui persiste lorsque les rapports au centre se défont. Cette expérience d’art ne constitue pas un exercice psychologique d’extinction du sujet. Les trois variétés de l’image-mouvement n’épuisent d’ailleurs pas la classification deleuzienne : le rapport de l’image au souvenir et au temps ouvrira d’autres régimes, tandis que Peirce interviendra dans la théorie des signes. La taxinomie qui en résulte ne saurait être attribuée à Bergson.']
  ]]
 ]},
 {marker:'data-a1-bergson-cinema-two-unit',title:'Cinéma 2 — les circuits de la mémoire et le temps direct',groups:[
  ['Quand la perception ne se prolonge plus en action',[
   [1,3,'Dans une situation qui ne trouve plus de réponse pratique, les qualités optiques et sonores d’un lieu peuvent prendre une existence nouvelle. Ce ne sont plus simplement des indices pour ce que le personnage va faire. Les opsignes et sonsignes désignent cette autonomie relative dans l’analyse de Deleuze. L’action suspendue ne supprime pas nécessairement le mouvement ; elle déplace le rapport qui faisait du temps le résultat indirect de la composition des mouvements. Désormais, les mouvements peuvent exprimer des rapports temporels. Un décor silencieux ou un plan fixe, isolés, ne suffisent donc pas à produire une image-temps.']
  ]],
  ['Le souvenir et les circuits élargis',[
   [4,6,'La distinction de Matière et mémoire II entre reconnaissance automatique et attentive prend ici une fonction cinématographique. À la reconnaissance motrice qui prolonge la perception en conduite s’oppose le retour attentif vers l’objet : de nouveaux aspects de l’objet et de nouvelles ressources de mémoire entrent ensemble en jeu. Les circuits de reconnaissance ne sont pas identiques aux sections du cône de Matière et mémoire III. L’image-souvenir actualise quelque chose du passé dans une situation présente ; elle n’est pas le souvenir pur, et celui-ci n’est pas une image déjà prête à être affichée.'],
   [7,10,'Un flash-back peut actualiser le souvenir pour éclairer l’action, demeurant ainsi dans le régime indirect du temps. Deleuze repère toutefois chez Mankiewicz des bifurcations temporelles qui débordent cette fonction. Ce qui importe n’est pas le désordre chronologique du montage. Les circuits du rêve constituent une autre voie : une image virtuelle s’actualise dans une image qui, à son tour, relance la métamorphose. Dans le rêve impliqué, notamment certaines comédies musicales, les mouvements semblent venir du monde plutôt que du personnage. Ni la mobilité onirique ni l’échec du rappel ne suffisent encore à rendre le temps directement sensible. Ils ne prouvent pas non plus une thèse clinique sur la mémoire.']
  ]],
  ['Le cristal et le présent qui passe',[
   [11,13,'Le chapitre IV quitte la logique d’agrandissement indéfini des circuits. Il cherche la relation minimale entre une image actuelle et sa propre image virtuelle : l’image-cristal. Les deux faces demeurent distinctes mais leur échange peut rendre impossible l’assignation fixe de l’une ou de l’autre. Ce n’est pas un simple miroir filmé ni une durée minimale du plan. Deleuze analyse également l’échange limpide-opaque et le rapport du germe au milieu cristallisable ; ces dimensions ne forment pas trois étapes chronologiques nécessaires.'],
   [14,17,'Le cristal rend perceptible le temps se différenciant, le présent qui passe et le passé virtuel qui demeure. Sa condition est la contemporanéité du passé et du présent, analysée par Bergson dans Le Souvenir du présent. Le dédoublement n’est pas une duplication matérielle. Les états du cristal étudiés chez Ophuls (achevé), Renoir (fêlé), Fellini (en formation) et Visconti (en décomposition) sont des constructions singulières, non un classement des cinéastes. Le circuit peut aussi devenir sonore, comme dans le rapport du galop et de la ritournelle chez Fellini. Une répétition sonore ne fait pas à elle seule une image-cristal, et le cristal n’épuise pas l’ensemble des images-temps.']
  ]],
  ['Nappes de passé et pointes de présent',[
   [18,21,'L’image-souvenir appartient au présent actuel ; ce qui lui permet de référer à un passé est l’élément du passé en général, non l’accumulation d’images actuelles. Deleuze lit les niveaux du cône comme des nappes coexistantes, qu’une évocation peut reprendre sans parcourir toutes les dates intermédiaires. Le chapitre V dégage également une autre figure directe du temps : des présents désactualisés, organisés en pointes ou accents simultanés, notamment chez Robbe-Grillet et Buñuel. Ce deuxième chronosigne ne dérive pas simplement du cône et n’est pas une simultanéité d’horloges. Les deux figures mettent le temps dans les rapports d’images, au-delà d’une opposition entre souvenir vrai et imagination fausse.'],
   [22,24,'Chez Welles, la profondeur de champ peut devenir un moyen de composer des rapports temporels entre régions, plutôt qu’un simple effet de profondeur spatiale. Le souvenir retrouvé mais sans utilité, puis le passé qui résiste à l’évocation, interrogent un temps qui excède la mémoire du personnage. Chez Resnais, les nappes peuvent se transformer les unes par rapport aux autres et conduire à des relations non localisables ou des alternatives indécidables. La topologie de ces rapports est ici une construction philosophique et filmique, pas une preuve mathématique ou une science du cerveau.']
  ]]
 ]}
];

/* Each local confrontation is written as an actual contrast rather than an
   injunction to compare. Bibliographic lines and outgoing links remain. */
const bergsonComparisons={
 'a1-fh-local-work-bergson':'La constitution du rapport à soi pose la question de ce qui change dans une subjectivité. Le rapprochement avec Bergson porte sur ce problème temporel, non sur l’identité des deux méthodes.',
 'a1-foucault-back-5-work-bergson':'Le passé pur de Bergson explique la conservation et le passage des présents. Dans la lecture de Foucault par Deleuze, le pli concerne la manière dont un rapport à soi se constitue à partir du dehors. La temporalité de cette constitution ne se déduit donc pas de la conservation bergsonienne du passé.',
 'a1-qlp-harm-back-work-bergson':'La multiplicité bergsonienne permet de ne pas confondre l’unité d’une création avec un modèle préalable. Qu’est-ce que la philosophie ? reprend le problème de la création en distinguant les opérations propres de la philosophie, de la science et de l’art : une différence de nature entre leurs productions, et non trois degrés de la même activité.',
 'a1-qlp-back-1-work-bergson':'Un concept est une multiplicité dont les composantes communiquent et varient ensemble. Cette consistance permet de comprendre pourquoi sa création n’est pas l’assemblage de termes indépendants. Le problème rappelle le refus bergsonien de juxtaposer les éléments d’une durée, mais la multiplicité conceptuelle de 1991 n’est pas pour cela une durée vécue.',
 'a1-qlp-back-2-work-bergson':'Matière et mémoire permet à Deleuze de commencer par un champ d’images qui ne dépend pas d’un sujet percevant préalable. Le plan d’immanence de 1991 pose une autre question : comment la pensée et ses concepts acquièrent une consistance sans instance transcendante. Le refus d’un centre donné est commun, les plans ne sont pas équivalents.',
 'a1-qlp-back-5-work-bergson':'La mesure d’une durée est réelle et légitime dans son ordre ; elle ne restitue pas par elle-même la multiplicité qualitative. Cette distinction permet d’aborder celle de 1991 : la fonction scientifique détermine des relations et des références, tandis que le concept construit un problème. Cela ne subordonne pas la science à la philosophie.',
 'a1-qlp-back-6-work-bergson':'Le devenir ne se laisse pas épuiser par une description de ce qui arrive à un état constitué. Le virtuel permet de penser une réalité dont l’actualisation transforme les termes. Cette difficulté éclaire le partage des opérations de pensée étudié en 1991, sans identifier le concept, la fonction et le prospect.',
 'a1-qlp-back-7-work-bergson':'L’art peut composer un bloc de sensations qui ne dépend plus de celui qui l’a éprouvé. La conservation du passé chez Bergson pose un problème différent : celui de la réalité virtuelle dont un souvenir s’actualise. Rapporter l’œuvre au seul rappel d’une expérience individuelle ferait perdre sa création propre.',
 'a1-qlp-back-8-work-bergson':'Les chaoïdes désignent des constructions qui donnent consistance à une rencontre avec le chaos suivant des opérations distinctes. Le virtuel bergsonien n’est pas le chaos, et la vitesse infinie de la pensée ne mesure pas un rythme de durée. Le rapprochement éclaire la création plutôt qu’une identité des contenus.',
 'a1-proust-back-I1-work-bergson':'Les signes du monde romanesque contraignent le personnage à interpréter une expérience qui ne lui est pas donnée comme une vérité transparente. La coexistence virtuelle du passé chez Bergson aide à comprendre pourquoi ce qui surgit n’est pas une simple copie d’un ancien présent ; le système des signes dépasse cependant la mémoire.',
 'a1-proust-back-I3-work-bergson':'L’apprentissage proustien commence lorsque la reconnaissance habituelle échoue devant un signe qui contraint à penser. La reconnaissance attentive de Bergson revient également sur l’objet au lieu de le prolonger immédiatement en action, mais son rôle dans le circuit de mémoire n’est pas l’apprentissage des signes du roman.',
 'a1-proust-back-I4-work-bergson':'Chez Proust, l’art accède à une essence et à un temps dont les expériences empiriques ne livrent pas directement la forme. Bergson distingue de son côté le passé pur de l’image-souvenir actualisée. Le rapport à une dimension non présente est commun, mais la primauté de l’art appartient à la construction proustienne de Deleuze.',
 'a1-proust-back-I5-work-bergson':'Si la réminiscence rend une expérience passée à nouveau sensible, elle ne suffit pas à définir le passé pur bergsonien, qui ne se donne jamais comme une simple image. Deleuze fait du rôle secondaire de la mémoire dans Proust la condition d’une recherche plus vaste : l’apprentissage et la création artistique ne se réduisent pas à retrouver ce qui fut.',
 'a1-proust-back-I7-work-bergson':'Les quatre lignes de signes de Proust ne suivent pas un temps homogène : chacune impose son mode d’apprentissage et son rapport au temps. La théorie bergsonienne des multiplicités rend ce pluralisme pensable sans le convertir en quatre compartiments du passé ; le système des signes a sa logique propre.',
 'a1-proust-back-IC-work-bergson':'Le Bergsonisme conteste l’idée que les problèmes seraient correctement donnés avant le travail de la pensée. La conclusion de Proust et les signes conteste que la pensée connaisse spontanément la vérité : la rencontre contraignante d’un signe force l’interprétation. Les deux critiques attaquent une image présupposée de la pensée par des mécanismes différents.',
 'a1-proust-back-II1-work-bergson':'Une totalité ouverte se constitue au cours d’un processus plutôt que par réalisation d’un plan. L’antilogos proustien déplace ce problème vers l’organisation d’une œuvre non totalisante, dont les parties ne dérivent pas d’un ordre préalable. Cette composition littéraire n’est pas la théorie bergsonienne du Tout.',
 'a1-proust-back-II2-work-bergson':'Les boîtes et les vases mettent en jeu des distances internes entre expériences et temps qui ne se mesurent pas par leur seule chronologie. Le cône bergsonien offre un autre moyen de penser la coexistence sans réduire les régions de passé à des dates ; les dispositifs romanesques donnent cependant une forme propre à ces rapports.',
 'a1-proust-back-II4-work-bergson':'Une résonance artistique ne consistant pas à juxtaposer deux souvenirs peut faire surgir un rapport nouveau entre expériences éloignées. La virtualité du passé permet de formuler cette difficulté ; les machines littéraires produisent une composition que la conservation ontologique du passé ne suffit pas à expliquer.',
 'a1-mp-back-14-work-bergson':'Les passages entre espaces lisses et striés ne sont pas seulement des variations quantitatives d’un même espace. Le critère bergsonien du type de division aide à poser la question des changements de régime ; le plateau construit néanmoins une typologie spatiale et pratique qui n’équivaut pas à la distinction durée-espace.',
 'a1-cinema-back-1-1-work-bergson':'Une trajectoire indique des positions ; le mouvement accompli se modifie qualitativement en les traversant. Deleuze transporte cette distinction dans le cinéma pour penser le plan et le changement du Tout plutôt que déduire le mouvement de la juxtaposition des photogrammes.',
 'a1-cinema-back-1-4-work-bergson':'Dans Matière et mémoire I, le corps sélectionne les images en fonction de l’action possible et subit lui-même des affections. Deleuze transforme ces deux rapports, et le bord moteur de l’intervalle, en fonctions distinctes dans l’image-mouvement. Les variétés cinématographiques ne sont pas des catégories écrites par Bergson.',
 'a1-cinema-back-2-3-work-bergson':'La reconnaissance attentive ouvre des circuits où une perception sollicite le passé et où le souvenir revient sous une forme actuelle. Cette image-souvenir reste distincte du souvenir pur, ce qui explique pourquoi un retour narratif au passé ne constitue pas encore une image-temps directe.',
 'a1-cinema-back-2-4-work-bergson':'Les circuits de reconnaissance peuvent s’élargir aux souvenirs et aux rêves ; le cristal recherche au contraire le rapport minimal de l’image actuelle avec son propre virtuel. Cette relation n’est ni une section du cône ni un simple effet de miroir. Elle rend sensible le dédoublement temporel du présent et du passé.',
 'a1-cinema-back-2-5-work-bergson':'Les niveaux du cône inspirent les nappes de passé, à travers lesquelles le cinéma compose des rapports temporels. Les pointes de présent, l’autre figure étudiée par Deleuze, ne dérivent pas simplement du souvenir bergsonien. Cette différence permet d’éviter de ramener les images-temps à la seule mémoire du personnage.',
 'a1-pli-back-1-work-bergson':'Bergson critique la reconstruction d’un mouvement à partir de positions immobiles ; le continu leibnizien ne se constitue pas par composition de points indépendants. Ces deux difficultés se rapprochent par leur refus de l’agrégat, mais la continuité leibnizienne et l’hétérogénéité qualitative de la durée ont des fondements différents.',
 'a1-pli-back-4-work-bergson':'L’unité d’un mouvement ne vient pas seulement du relevé de ses positions. La raison suffisante, telle que Deleuze l’aborde chez Leibniz, rapporte ce qui arrive à ses conditions internes de détermination. Cela éclaire une difficulté commune de genèse, sans déduire la durée bergsonienne de la raison suffisante.',
 'a1-pli-back-5-work-bergson':'L’incompossibilité leibnizienne concerne la composition des mondes et des séries possibles. L’actualisation bergsonienne, telle que Deleuze la reconstruit, ne réalise pas un monde possible préfigurant son résultat. La confrontation rend précise la différence entre ces deux régimes de détermination et de liberté.',
 'a1-pli-back-6-work-bergson':'Le Pli reprend le problème de l’événement avec Leibniz ; le Bergsonisme demande comment des lignes actuelles divergentes produisent du nouveau. Leur rapprochement porte sur le passage de conditions à une détermination singulière et non sur une identité entre événement leibnizien et élan vital.',
 'a1-pli-back-7-work-bergson':'La perception claire d’une monade intègre une multiplicité de petites perceptions. La contraction bergsonienne pose autrement le rapport des rythmes et de la qualité, tandis que le corps sélectionne les images selon ses actions possibles. L’effort d’intégration n’a donc pas le même point de départ que la perception bergsonienne.',
 'a1-pli-back-8-work-bergson':'Les deux étages du Pli articulent matière et âme suivant l’architecture leibnizienne. Le Bergsonisme distingue en droit les tendances d’une expérience mêlée puis cherche leur genèse à partir du virtuel. Les deux architectures ne doivent pas être superposées comme si leurs dualismes avaient la même fonction.',
 'a1-cc-back-1-work-bergson':'La littérature invente des devenirs et des formes d’expression qui ne préexistent pas sous forme d’un modèle. Le rapprochement avec l’actualisation bergsonienne porte sur cette création, non sur une identité entre Idée virtuelle et invention littéraire. La fonction fabulatrice propre à Bergson joue d’ailleurs un autre rôle social dans Les Deux Sources.',
 'a1-cc-back-4-work-bergson':'Film de Beckett éprouve la persistance de la perception lorsque les relations ordinaires à l’objet et au centre du mouvement se défont. Deleuze rapproche cette construction des catégories d’images élaborées à partir de Bergson ; elle les met à l’épreuve dans l’art sans constituer une démonstration de la métaphysique.',
 'a1-cc-back-5-work-bergson':'La forme du temps chez Kant n’est pas subordonnée au mouvement qu’elle mesure. Bergson interroge lui aussi cette subordination, mais à partir de la durée réelle et qualitative. Les quatre formules de Deleuze ouvrent ainsi un contraste : l’autonomie du temps ne prend pas le même sens transcendantal et ontologique.',
 'a1-cc-back-8-work-bergson':'Chez Whitman, la réunion des parties et des relations ne présuppose pas une totalité organique fermée. Le Tout ouvert de Bergson aide à poser le problème d’une unité qui se produit au cours du mouvement ; une composition littéraire n’est cependant pas le processus ontologique dont parle L’Évolution créatrice.',
 'a1-cc-back-9-work-bergson':'Le trajet et la carte dont Deleuze fait usage pour lire les enfants ne reconduisent pas simplement l’identité d’un passé enfoui qu’il faudrait représenter. Le rapprochement avec la mobilité et le virtuel bergsoniens tient à la critique de la copie ; une cartographie de devenirs n’est pas une théorie de la conservation du passé.',
 'a1-cc-back-11-work-bergson':'La réversion technique imaginaire chez Jarry soulève une question sur les rapports du temps et de la technique. La conservation du passé chez Bergson n’implique pas que la durée vécue s’inverse comme un trajet. Cette différence précise le contraste relevé dans Critique et clinique, p. 134.',
 'a1-cc-back-12-work-bergson':'L’affirmation de la différence et de la création dans la lecture d’Ariane ne peut être déduite d’un modèle immobile. C’est un problème que Deleuze retrouve autrement chez Bergson ; la dramatisation nietzschéenne et la genèse des lignes virtuelles demeurent deux constructions distinctes.',
 'a1-cc-back-13-work-bergson':'Faire bégayer une langue ne consiste pas simplement à diminuer la fluidité d’un discours normé : c’est modifier qualitativement son fonctionnement expressif. Le critère bergsonien de la différence de nature éclaire ce déplacement, sans être à lui seul une théorie de l’invention syntaxique.',
 'a1-cc-back-14-work-bergson':'Une création peut transformer la manière dont un monde est perçu. La question de Lawrence dans Critique et clinique invite à l’examiner sur le plan de l’expression, plutôt qu’à identifier toute fabulation littéraire à la fonction fabulatrice de Bergson, qui répond au maintien de la cohésion sociale.',
 'a1-cc-back-15-work-bergson':'Le jugement rapporte une existence à des critères qui la précèdent. La critique du possible rétrojeté chez Bergson met en cause, pour une autre raison, l’antériorité supposée d’une forme sur sa création. Le rapprochement porte sur les conditions de la nouveauté, non sur une origine commune des deux critiques.',
 'a1-cc-back-16-work-bergson':'La conformité à un modèle ne suffit pas à comprendre ce qui se produit singulièrement. Le Bergsonisme oppose l’actualisation créatrice à ce schème de réalisation ; Platon, les Grecs porte ce problème sur un autre terrain, celui du modèle et de ses prétendants. Leur rencontre est une confrontation conceptuelle.',
 'a1-cc-back-17-work-bergson':'La connaissance intuitive spinoziste de l’essence procède d’une autre architecture que l’intuition bergsonienne comme méthode des problèmes et des tendances. Leur rapprochement montre deux manières de refuser une généralité abstraite ; il ne fait pas de la durée une connaissance spinoziste du troisième genre.',
 'a1-epu-back-3-work-bergson':'L’image dont L’Épuisé étudie la production n’est pas tenue de restituer un passé narratif ou biographique. Le passé pur de Bergson ne se réduit pas non plus à une image, mais son être virtuel est un problème ontologique distinct de l’autonomie de l’image chez Beckett.',
 'a1-epu-back-4-work-bergson':'Dans Quad, les parcours épuisent les relations possibles d’un espace. La durée bergsonienne, qui change de nature dans sa division, ne se ramène pas à une combinatoire de positions extérieures. Ce contraste aide à déterminer ce que la procédure spatiale produit effectivement.',
 'a1-epu-back-5-work-bergson':'Trio du fantôme dissocie l’apparition, les déplacements et les signes sonores d’une simple restitution narrative. Cela pose la différence entre l’image donnée maintenant et le passé auquel on voudrait la rapporter, sans reconstituer à lui seul la théorie bergsonienne de la mémoire.',
 'a1-epu-back-6-work-bergson':'L’image qui se dissipe dans … que nuages… met en cause la stabilité d’une représentation. La durée et le rapport de la perception au souvenir fournissent un contraste philosophique, mais la chambre mentale de Beckett n’est pas l’espace du cône bergsonien et ne prouve pas une ontologie du passé.',
 'a1-epu-back-7-work-bergson':'Nacht und Träume construit des apparitions et des relations entre images du rêve. Le rêve, chez Bergson, éclairait les rapports du souvenir à l’action présente ; la composition télévisuelle produit une autre expérience temporelle, qui n’est pas une actualisation psychologique au sens de Matière et mémoire.',
 'a1-roy-back-10-work-bergson':'Marcel évoque une reprise possible des concepts de Bergson. Une continuation de la durée comme doctrine toute donnée serait paradoxale : l’intuition bergsonienne doit tailler ses concepts sur des problèmes singuliers. Le passage invite donc à interroger les conditions d’une continuation philosophique plutôt qu’à reconduire un vocabulaire.',
 'a1-roy-back-20-work-bergson':'La coexistence du passé chez Bergson ne constitue pas une théorie de l’oubli dans l’expérience de l’éternel retour. Le problème de Klossowski porte sur la discontinuité de l’expérience vécue et ses conditions spéculatives. Cette différence montre pourquoi une philosophie de la répétition ne se réduit pas à la conservation de la mémoire.',
 'a1-baud-back-2-work-bergson':'Le retour de signes reconnaissables du passé dans un scénario rétro produit un présent de représentation. Chez Bergson, le passé en soi n’est pas la reproduction de ces signes : c’est leur rapport à une dimension virtuelle que l’actualisation ne contient jamais intégralement. Le rapprochement distingue la réactivation de marques et l’être du passé.',
 'a1-baud-back-3-work-bergson':'L’enregistrement d’un événement et les usages médiatiques de son souvenir ne constituent pas sa conservation ontologique au sens bergsonien. L’oubli et la mémoire enregistrée posent ici un problème historique et social distinct de celui de Matière et mémoire. Le passage est un contraste de concepts et non une explication de l’événement par Bergson.',
 'a1-baud-back-11-work-bergson':'La promesse d’une restitution intégrale par l’hologramme relève d’un problème de représentation et de simulation. Chez Bergson, la perception vivante est sélective et rapportée aux actions possibles du corps. Une reproduction de toutes les apparences ne restituerait donc pas à elle seule ce régime perceptif.',
 'a1-baud-back-13-work-bergson':'La production du réel par modèle chez Baudrillard met la simulation au premier plan. La critique bergsonienne de la nouveauté préformée s’attache à une autre difficulté : une forme nouvelle n’est pas copiée sur sa possibilité préalable. C’est la différence des deux problèmes du modèle qui rend leur confrontation intéressante.',
 'a1-art-back-12-work-bergson':'La composition scénique peut transformer la qualité d’un état expressif en modifiant son tempo, et pas seulement sa durée mesurée. Bergson distingue précisément la multiplicité qualitative d’une variation de degré. Ce parallèle aide à penser le rythme scénique, sans faire de l’athlétisme affectif d’Artaud une application de la métaphysique bergsonienne.',
 'a1-dr-back-two-work-bergson':'La seconde synthèse du temps reprend le passé pur de Bergson pour expliquer la condition du passage des présents. L’architecture des paradoxes est redistribuée dans Différence et répétition, où le problème de l’avenir oblige à dépasser le seul fondement mémoriel. La concordance détaillée montre ce changement.',
 'a1-dr-back-four-work-bergson':'Deleuze transforme la multiplicité bergsonienne en détermination des relations internes de l’Idée-problème. L’actualisation par divergence en fournit une ressource décisive, mais il lui faut désormais articuler différentiation virtuelle, différenciation actuelle et incarnation. La théorie de l’Idée n’est donc pas une simple nouvelle définition de la durée.',
 'a1-dr-back-five-work-bergson':'L’actualisation bergsonienne rend pensable la genèse qualitative des formes sans modèle préalable. Dans le chapitre V de Différence et répétition, l’intensité devient une condition spécifique de la production des qualités et des étendues : une détermination nouvelle du problème de la genèse, et non un autre nom de la contraction.',
 'a1-dr-back-conclusion-work-bergson':'Le passé pur et la différence positive éclairent l’architecture de Différence et répétition, mais la forme vide du temps et l’éternel retour déplacent le rapport de la répétition à une origine. La conclusion montre pourquoi les ressources bergsoniennes ne suffisent pas à définir l’ensemble de la pensée de 1968.',
 'a1-lds-back-5-work-bergson':'Comprendre une phrase peut supposer l’installation dans un élément de sens avant l’identification de ses composantes, comme l’évocation suppose chez Bergson le saut dans le passé. Logique du sens étudie cependant le sens comme événement et ses effets de surface ; la priorité de l’élément virtuel ne rend pas les deux genèses identiques.',
 'a1-lds-back-23-work-bergson':'Le passé pur du Bergsonisme échappe à la définition d’un ancien présent. L’Aïon de Logique du sens pose un autre problème : celui du temps de l’événement, où l’instant mobile divise sans cesse passé et avenir. Leur rapprochement fait apparaître deux contestations de la primauté d’un présent actuel, non deux descriptions du même régime temporel.'
};

const bergsonDefinitions={
 'Actualisation':'Le passage du virtuel réel à une forme actuelle différenciée. Dans la mémoire, le souvenir pur devient image-souvenir adaptée à un présent ; dans la vie, des lignes divergentes se produisent sans copier un modèle commun. Les deux opérations ne sont pas un mécanisme unique.',
 'Actuel':'Ce qui reçoit une détermination présente dans des rapports ou des formes constitués. Le présent de l’action est actuel ; le passé pur est réel sans être actuel. L’actuel n’est donc pas synonyme de tout le réel.',
 'Centre d’indétermination':'Corps dont les possibilités d’action introduisent un écart entre les influences reçues et la réponse organisée. La perception sélectionne dans le champ d’images ce qui importe à cet écart ; Deleuze s’en sert ensuite pour construire les variétés de l’image-mouvement.',
 'Conditions de l’expérience réelle':'Les tendances singulières que l’intuition dégage en prolongeant les éléments d’une expérience concrète au-delà de leur mélange utilitaire. Elles doivent épouser la genèse de cette expérience plutôt que constituer des conditions abstraites plus générales qu’elle.',
 'Contraction / détente':'Deux orientations de la tension de la durée. Il faut distinguer la contraction d’une succession en qualité, les degrés virtuels du passé et la contraction psychologique d’un souvenir qui s’actualise ; la détente extrême éclaire la tendance de la matière à la spatialisation.',
 'Croyance':'Dans le rapprochement avec Hume, adhésion ou attente qui se constitue pratiquement dans l’habitude. Elle permet d’interroger la contraction d’une succession sans la confondre avec la coexistence virtuelle du passé chez Bergson.',
 'Cône':'Schème de Matière et mémoire : chaque section représente la totalité virtuelle du passé à un degré propre de contraction ou de détente ; la pointe figure le présent de l’action. Un souvenir ne descend pas dans les sections comme dans un espace de rangement.',
 'Différence de degré':'Variation mesurable entre termes ou aspects qui restent dans le même régime : longueur, fréquence, nombre. La mesure atteint quelque chose de réel, mais ne rend pas à elle seule compte de la production d’une qualité différente.',
 'Différence de nature':'Différence qualitative entre des tendances, opérations ou formes qui ne se déduisent pas d’une simple variation de quantité. Le dernier chapitre explique son engendrement actuel à partir de la coexistence des degrés virtuels.',
 'Différenciation':'Production de lignes actuelles divergentes dans l’actualisation d’une virtualité. Ce processus ne suppose pas des formes déjà séparées ; dans Différence et répétition, Deleuze lui donne un statut précis, distinct de la différentiation de l’Idée.',
 'Durée':'Succession continue et hétérogène dont les moments se prolongent les uns dans les autres. Elle se divise en changeant de nature : l’expérience d’un sentiment ou d’un mouvement ne se reconstitue pas par addition d’états extérieurs.',
 'Fabulation':'Chez Bergson, production de représentations qui répond à la fonction de conservation de la société close. Elle ne se confond pas avec toute invention artistique ni avec l’émotion créatrice, qui peut rouvrir cette fermeture.',
 'Faux problème':'Problème inexistant lorsque son origine supposée est une projection rétrospective, ou mal posé lorsque ses termes mélangent des tendances de nature différente. L’intuition intervient dans la constitution du problème avant la recherche de sa solution.',
 'Finalité':'Orientation qui se constitue au cours du mouvement créateur, sans programme préalable du Tout. Bergson critique le finalisme radical aussi bien que le mécanisme : l’orientation n’explique pas le nouveau en présupposant son image.',
 'Fonction fabulatrice':'Activité de l’intelligence qui produit des représentations capables de stabiliser les obligations et la cohésion d’un groupe. Bergson lui attribue une fonction d’instinct virtuel dans la société close.',
 'Image-souvenir':'Souvenir actualisé sous forme actuelle pour une situation présente. Elle réfère au passé, mais ne se confond pas avec le souvenir pur virtuel dont elle dépend.',
 'Imagination':'Production de représentations qui ne se confond ni avec la conservation ontologique du passé ni avec la réalité du virtuel. Une image anticipée ou fabriquée peut être actuelle ; elle n’est pas pour cela un possible préexistant à sa création.',
 'Inconscient ontologique':'L’être du passé pur, virtuel et inactif, qui ne dépend pas d’une présence psychologique cachée. Il ne désigne ni un lieu du cerveau ni l’inconscient freudien.',
 'Inconscient psychologique':'Régime d’un souvenir engagé dans une actualisation sans encore être investi dans l’action présente. Il doit être distingué de l’être ontologique du passé pur.',
 'Intuition':'Méthode par laquelle la pensée éprouve la position des problèmes, distingue les tendances du mixte, fait se recouper des recherches hétérogènes et pose les problèmes dans la durée. Elle ne se fonde pas sur l’infaillibilité d’un sentiment.',
 'Liberté':'Chez Bergson, acte qui exprime la durée entière d’une personnalité au lieu d’être le choix mécanique entre options déjà données. L’intervalle entre excitation et action ouvre une possibilité d’invention ; l’indétermination matérielle ne suffit pas, seule, à définir la liberté.',
 'Mouvement rétrograde du vrai':'Après la production du réel, l’intelligence en projette la possibilité dans le passé comme si elle l’y avait précédé. Ce renversement transforme l’image du résultat en condition fictive de sa naissance.',
 'Multiplicité':'Manière déterminée dont des différences forment un ensemble, selon le type de division plutôt que le seul nombre de parties. La distinction bergsonienne du numérique et du qualitatif est déplacée par Deleuze vers la théorie de l’Idée dans Différence et répétition.',
 'Mystique':'Dans la lecture de la fin des Deux Sources, expérience de l’ouverture qui ne reste pas contemplation mais devient action créatrice. Deleuze en fait la limite active de la méthode ; la certitude mystique ne devient pas une démonstration philosophique de Dieu.',
 'Mémoire cosmique':'Nom de l’ouverture que Deleuze associe à l’émotion créatrice : une ligne de vie peut reprendre des degrés du Tout virtuel au-delà des dispositions d’un individu. Il ne s’agit pas d’un stockage universel d’images ni d’un résultat scientifique.',
 'Mémoire-contraction':'Aspect de la durée par lequel une multiplicité successive se condense en une qualité ou dans la tension du présent. Elle diffère de la conservation du passé en soi, comme de l’habitude motrice.',
 'Mémoire-souvenir':'Aspect de la durée comme conservation du passé en soi. Le souvenir singulier doit être actualisé pour devenir une représentation et participer à l’action présente.',
 'Nature naturante / Nature naturée':'Deux faces d’une Nature commune : le mouvement de différenciation et les formes constituées qui en résultent. Ce partage ne désigne pas deux mondes ni une équivalence immédiate avec le sens de ces termes chez Spinoza.',
 'Paramnésie':'Nom historique du déjà-vécu que Bergson relie, dans Le Souvenir du présent, à l’actualisation du souvenir contemporain de son propre présent. Cette lecture philosophique n’est pas une explication clinique générale de la fausse reconnaissance.',
 'Percept pur':'Limite concrète qu’atteint l’intuition en prolongeant une tendance de l’expérience au-delà de son mélange utilitaire. Ce terme de méthode ne se confond pas avec les percepts composés par l’art dans Qu’est-ce que la philosophie ?.',
 'Perception pure':'Limite de droit de la perception soustraite à l’apport du souvenir et de l’affection, rapportée à la matière selon les actions possibles du corps. Ce n’est ni une perception totale ni un état ordinaire de conscience.',
 'Possible':'Dans la critique de Bergson, image du réel constitué que l’on projette en arrière comme si elle l’avait précédé. La possibilité logique et les prévisions pratiques ne sont pas niées ; c’est le modèle ontologique de la nouveauté préformée qui est en cause.',
 'Probabilisme qualitatif':'Force de convergence de lignes de recherche indépendantes que l’intuition a d’abord distinguées et prolongées. Il ne s’agit ni d’une simple opinion ni d’un calcul numérique des chances ; la convergence rend une hypothèse métaphysique plus précise.',
 'Raison':'La rationalité n’est pas congédiée par l’intuition : celle-ci exige de l’intelligence qu’elle critique ses propres découpages et recoupe les lignes de l’expérience. La précision philosophique ne se confond pas avec l’universalisation de la mesure spatiale.',
 'Recoupement':'Après avoir distingué des tendances, l’intuition cherche le point virtuel où leurs lignes prolongées convergent et rendent raison de leur composition. Revenir au simple mixte de départ annulerait au contraire la différence conquise.',
 'Réalisation':'Modèle selon lequel le possible deviendrait réel par ressemblance à une forme et limitation parmi plusieurs formes préfigurées. Deleuze le distingue de l’actualisation qui crée des déterminations nouvelles.',
 'Schéma dynamique':'Représentation encore indivise dont le développement conduit à des images déterminées. Dans l’évocation, il faut la distinguer du schème moteur qui organise le prolongement de perception et souvenir en action.',
 'Simultanéité de flux':'Coexistence qualitative de plusieurs processus dans une durée capable de les embrasser ensemble. Cette relation ne remplace ni la synchronisation d’horloges éloignées ni les écarts physiques de temps propre.',
 'Société close / société ouverte':'La société close se conserve par l’obligation et la fonction fabulatrice ; l’ouverture est une transformation de nature portée par l’émotion créatrice, non l’agrandissement quantitatif du groupe.',
 'Souvenir pur':'Le passé virtuel en soi, irréductible à l’image présente qui le représente. Son actualisation dépend d’une situation actuelle ; son être philosophique n’établit pas à lui seul un résultat médical sur les souvenirs.',
 'Sujet':'Dans le chapitre III, cinq aspects de la subjectivité traversent les lignes objective, intermédiaire et subjective pure : besoin, cerveau, affection, souvenir et contraction. Aucun moi psychologique unique n’explique indistinctement toutes ces fonctions.',
 'Temps unique':'Hypothèse moniste dans laquelle coexistent virtuellement les différents degrés de durée et les flux actuels. Elle ne les homogénéise pas ; elle ne constitue ni une synchronisation physique absolue ni une négation des écarts de temps propre.',
 'Tournant de l’expérience':'Point où les tendances de l’expérience deviennent organisées par les intérêts de l’action. L’intuition prolonge chaque ligne au-delà de cette composition utilitaire pour découvrir ses conditions réelles.',
 'Virtuel':'Réel sans être actuel. Chez le Deleuze du Bergsonisme, les niveaux du passé et les tendances coexistantes s’actualisent en déterminations nouvelles ; dans Différence et répétition, le virtuel acquiert la structure des rapports et singularités de l’Idée.',
 'Élan vital':'Nom bergsonien de la puissance de différenciation créatrice de la vie, réélaborée par Deleuze comme actualisation divergente du virtuel. Ce concept métaphysique ne constitue ni une force biologique mesurable ni une théorie scientifique concurrente de l’évolution.',
 'Émotion créatrice':'Affect qui suscite de nouvelles représentations et manières d’agir, au lieu de succéder seulement à une représentation déjà donnée. Dans Les Deux Sources, elle permet de penser une ouverture qualitative au-delà de la cohésion du groupe.'
};

const bergsonChapterStudyTitles={
 one:'L’intuition comme méthode philosophique',
 two:'La durée comme multiplicité qualitative',
 three:'L’être du passé et l’actualisation du souvenir',
 four:'La coexistence des durées et la genèse de l’espace',
 five:'La genèse des différences et l’ouverture créatrice'
};
function workReference(unit,selector){
 const item=document.createElement('li');
 for(const attr of [...unit.attributes])if(attr.name.startsWith('data-a1-')||attr.name==='id')item.setAttribute(attr.name,attr.value);
 const h=document.createElement('strong');h.textContent=text(unit.querySelector('h5,summary'));item.append(h);
 const source=unit.querySelector(selector);if(source){const p=source.cloneNode(true);p.className='a0-unit-source';const label=p.querySelector('b');if(label)label.textContent='Passages :';item.append(p)}
 return item;
}
function buildContinuousCommentary(flow,groups,units,prefix,sourceList,refSelector){
 const covered=new Set();
 groups.forEach((g,i)=>{
  const section=document.createElement('section');section.className='a0-depth-theme a0-continuous-theme';section.id=prefix+'-'+(i+1);
  const title=document.createElement('h4');title.textContent=g.title;section.append(title);
  g.parts.forEach(([from,to,prose])=>{
   const para=document.createElement('p');para.id=prefix+'-p-'+from;para.className='a0-depth-comment';para.textContent=prose;section.append(para);
   for(let n=from;n<=to;n++){
    if(covered.has(n)||!units[n-1])throw Error('Concordance des passages : '+prefix+' '+n);covered.add(n);
    const unit=units[n-1],item=workReference(unit,refSelector);
    // The title and exact reference remain in the apparatus; a direct link to
    // the original repère goes into the relevant paragraph of the commentary.
    const dest=prefix.startsWith('a0-deep-')?'a0-unit-'+prefix.slice(8)+'-'+n:prefix+'-ref-'+n;
    if(item.id){alias(section,item.id,para.id);item.removeAttribute('id')}
    alias(section,dest,para.id);item.id=dest+'-source';sourceList.append(item);
   }
  });
  flow.append(section);
 });
 if(covered.size!==units.length)throw Error('Passages non couverts : '+prefix+' '+covered.size+'/'+units.length);
}
const bergsonLabRevisions={
 one:{0:['Un débat commence par « Pourquoi une personne qui hésite manque-t-elle de volonté ? ». Quelles distinctions devraient être recherchées avant de répondre ?','La question suppose déjà que l’hésitation est une quantité insuffisante de volonté. Il faut distinguer méconnaissance des conséquences, conflit entre attentes, ouverture réelle de plusieurs conduites et maturation d’un acte dans la durée. L’intuition ne choisit pas une cause à l’avance : elle construit les termes du problème.']},
 two:{0:['Une discussion de cinq minutes s’achève sur une phrase qui change entièrement le sens des propos précédents. Décris les deux multiplicités en jeu, puis indique le changement produit par la phrase.','Les minutes peuvent être divisées en unités identiques. La discussion, elle, est une multiplicité qualitative : sa dernière phrase modifie le sens de ce qui la précède. Le nombre de mots ou les cinq minutes ne suffisent pas à déterminer cette transformation.']},
 three:{0:['Deux personnes reviennent sur un événement ancien ; l’une évoque une image précise mais ne peut l’utiliser, l’autre agit efficacement sans retrouver l’image. Est-ce une différence entre deux degrés de mémoire ?','Il faut distinguer l’être du passé de l’actualisation du souvenir et de son prolongement moteur. Le souvenir psychologique peut être présent sans déclencher une action utile ; une habitude peut guider l’action sans évocation d’un souvenir singulier. Aucun de ces faits n’établit à lui seul l’ontologie bergsonienne du passé.']},
 four:{2:['Deux horloges parties ensemble suivent des trajectoires différentes et sont réunies : elles indiquent des durées propres distinctes. En quoi cela diffère-t-il du problème de deux flux vécus ensemble ?','Les durées propres sont des résultats physiques mesurables. La coexistence bergsonienne de flux désigne un rapport qualitatif dans la durée vécue et, chez Deleuze, une question ontologique. La thèse du Temps unique ne permet pas de nier la différence des horloges.']},
 five:{0:['Deux inventions répondent à un même besoin mais produisent des formes que personne n’avait prévues. En quoi l’analyse de leurs composants diffère-t-elle de l’explication de leur genèse ?','L’analyse distingue des parties et tendances à partir de deux produits actuels. La genèse suit le processus au cours duquel une virtualité se différencie en lignes divergentes ; elle ne pose pas les formes finales comme possibles déjà dessinés. Le besoin commun ne suffit pas à lui seul à tenir lieu de structure virtuelle.']}
};
function reviseBergsonDepth(target,k){
 const fold=target.querySelector('.a0-inline-chapter'),body=fold?.querySelector(':scope > .bodytext'),flow=fold?.querySelector('.a0-argument-flow');if(!fold||!body||!flow)return;
 const units=[...flow.querySelectorAll('.a0-reading-argument')],groups=bergsonDeep[k];if(!groups)throw Error('Chapitre non concordant : '+k);
 fold.querySelector(':scope > summary h3').textContent=bergsonChapterStudyTitles[k];fold.querySelector('.a0-chapter-meta')?.remove();
 for(const node of [...body.children])if(node.matches('p'))node.remove();
 fold.querySelector(':scope > .a0-chapter-context')?.remove();
 flow.replaceChildren();flow.classList.add('a0-continuous-commentary');
 const list=document.createElement('ol');list.className='a0-reference-list';
 buildContinuousCommentary(flow,groups,units,'a0-deep-'+k,list,'.a0-unit-source');
 const extras=fold.querySelector('.a0-chapter-support'),practice=fold.querySelector('.a0-chapter-practice'),refs=fold.querySelector('.a0-chapter-references');
 if(k==='one')for(const title of extras.querySelectorAll('h3,h4,caption'))if(/^Cinq règles\s*:/.test(text(title)))title.textContent='Trois règles et deux compléments : l’architecture explicite de Deleuze';
 extras.id='a0-tables-'+k;extras.querySelector(':scope > summary').textContent='Tableaux de travail ('+extras.querySelectorAll('table').length+')';
 practice.id='a0-ateliers-'+k;const labs=[...practice.querySelectorAll('[data-a1-bergson-deleuze-'+k+'-lab]')];practice.querySelector(':scope > summary').textContent='Exercices et réponses ('+labs.length+')';
 for(const [index,[question,answer]] of Object.entries(bergsonLabRevisions[k]||{})){
  const lab=labs[Number(index)],q=lab?.querySelector(':scope > p, :scope > .bodytext > p'),a=lab?.querySelector('details > p, details .bodytext > p');if(q&&a){q.textContent=question;a.textContent=answer;lab.dataset.a0LabRevised=''}
 }
 refs.id='a0-sources-'+k;refs.querySelector(':scope > summary').textContent='Références et passages ('+units.length+')';const label=document.createElement('h4');label.textContent='Passages étudiés';refs.append(label,list);
}
/* Annex concordances are part of the dossier. Read the transformation in a
   continuous text; keep the original reference identifiers, tables, exercises. */
function reviseLongConcordance(annex,data,i){
 const units=[...annex.querySelectorAll('['+data.marker+']')];if(!units.length)return;
 const panel=units[0].parentElement,body=panel.parentElement;
 const prose=document.createElement('div');prose.className='bodytext a0-continuous-commentary a0-annex-essay';
 const list=document.createElement('ol');list.className='a0-reference-list';
 const groups=data.groups.map(([title,parts])=>({title,parts}));
 buildContinuousCommentary(prose,groups,units,'a0-concordance-'+(i+1),list,':scope > .bodytext > p:first-child');
 // Original first three pedagogical layers are superseded by the essay.
 for(const p of [...body.querySelectorAll(':scope > p')])if(/^(Découvrir|Assimiler|Approfondir)\s*:/.test(text(p)))p.remove();
 const summary=panel.querySelector(':scope > summary');summary.textContent='Tableaux, exercices et références';
 for(const unit of units)unit.remove();
 for(const h of [...panel.querySelectorAll(':scope > h4')])if(!/Ateliers corrigés/i.test(text(h)))h.remove();
 const note=document.createElement('details');note.className='a0-chapter-support';note.innerHTML='<summary>Passages étudiés ('+units.length+')</summary>';note.append(list);panel.append(note);
 body.prepend(prose);const heading=annex.querySelector('h3,h2,h4');if(heading)heading.textContent=data.title;
}
const originalRelations=[
 ['Durée et liberté','L’Essai II–III considère l’acte libre comme l’expression d’une histoire personnelle qui mûrit plutôt que comme le choix entre états préconstitués. Le Bergsonisme I–II tire de cette durée la différence qualitative et la systématisation de la méthode de division. L’acte libre ne suffit cependant pas à définir le régime métaphysique de toute durée.'],
 ['Perception et action','Dans Matière et mémoire I, le corps appartient au champ des images et en sélectionne les rapports utiles. Deleuze reprend cette construction dans le cours du 10 novembre 1981 et Cinéma 1 I et IV : il distingue le procédé technique du mouvement donné, puis fait de l’intervalle le principe des images-perception, action et affection. Bergson n’avait pas lui-même élaboré cette classification.'],
 ['Reconnaissance et mémoire','Matière et mémoire II distingue le savoir-faire acquis et le souvenir d’événement selon les formes de reconnaissance. Le Bergsonisme III examine, lui, la conservation et la contraction du passé. Cette distinction de niveaux n’écarte pas les conditions cérébrales de l’actualisation des souvenirs.'],
 ['Le passé pur','Matière et mémoire III distingue le passé pur de son image actualisée. Différence et répétition II, p. 108–125, réorganise les paradoxes du passage dans les trois synthèses du temps. Cinéma 2 III–V, lu dans les passages confrontés en traduction, construit de son côté les circuits de reconnaissance, le cristal puis les nappes et pointes de présent : des transformations, non la simple transposition du cône.'],
 ['Corps et esprit','Dans Matière et mémoire IV, la différence de rythmes reformule la distinction et l’union du corps et de l’esprit. Le Bergsonisme IV réarticule matière et mémoire autour des degrés virtuels de contraction et reprend la thèse du Temps unique défendue par Bergson dans Durée et simultanéité. Le monisme métaphysique ne constitue pas un résultat de la physique.'],
 ['Devenir et création','L’Évolution créatrice et Le Possible et le réel critiquent la projection rétrospective du possible. Deleuze en tire la distinction du virtuel et du possible dans Le Bergsonisme V (p. 96–103, traduction anglaise) ; DR IV, p. 274, et sa note 1 relient explicitement l’Essai II, le cône et L’Évolution créatrice. Le cours Foucault du 28 janvier 1986 reprend le contraste pour une autre question. Cette construction ne remplace pas la biologie.'],
 ['Intuition et degrés de durée','L’Introduction à la métaphysique et L’Évolution créatrice III dégagent une méthode ajustée à la réalité mobile. Le cours de Saint-Cloud du 9 mai 1960 (manuscrit publié en 2004, p. 178 et 186–188) reconstruit déjà division des mixtes, dissymétrie de la différence et genèse à partir des degrés virtuels de durée. Ce repère éclaire la formation du Bergsonisme sans constituer une collation de l’édition de 1966.'],
 ['Vérité et création','Dans Sur le pragmatisme de William James et l’introduction I, Bergson interprète la vérité comme création de voies dans le réel mobile (voir note 5), sans arbitraire. James lie vérification, croyance et contraintes de l’expérience. Le cours de Deleuze du 13 décembre 1983 rapproche cette pensée des nouveaux modes de perception et de découpage du monde, puis déplace la question dans la crise temporelle du vrai. Vérification pragmatiste et puissances du faux ne sont pas équivalentes.']
];
function replaceRelationParagraph(sec,prose){
 // Preserve a separate title/reference line and all source-navigation controls.
 const paragraphs=[...sec.querySelectorAll(':scope > p')];const p=paragraphs[sec.id.includes('proust-back-')||sec.id.includes('art-back-')?1:0];if(p)p.textContent=prose;
}
function reviseAnnexesForBergson(annex){
 // 75 original reference headings/locators survive in the four documentary concordances.
 for(const [i,data] of bergsonConcordances.entries())reviseLongConcordance(annex,data,i);
 for(const sec of annex.querySelectorAll('.a0-annex-section')){
  const v=bergsonComparisons[sec.id];if(v)replaceRelationParagraph(sec,v);
  if(sec.id.includes('proust-back-')){const p=sec.querySelector(':scope > p'),h=sec.querySelector('h3,h2,h4');if(p&&h)h.textContent=text(p).split(/·\s*p\./)[0].trim()}
 }
 const originals=annex.querySelector('#a0-annex-passage-2');
 if(originals){
  const heading=originals.querySelector('h3,h2,h4');if(heading)heading.textContent='Les textes de Bergson et leurs reprises par Deleuze';
  const p=originals.querySelector(':scope > p');if(p)p.textContent='Les passages réunis ici relient les livres de Bergson au commentaire de 1966 et à ses transformations. Quatre ensembles de cours de Deleuze ont été repérés dans le chantier antérieur : cinéma (10 novembre 1981), Foucault (28 janvier 1986), Saint-Cloud (1960) et vérité et temps (13 décembre 1983). Les quatre commentaires cinématographiques et les cristaux de Cinéma 2 sont étudiés dans les concordances de cette section ; la collation française de Cinéma 2 demeure à compléter.';
  const sourceDetails=[...originals.querySelectorAll(':scope > details')];
  sourceDetails.forEach((d,i)=>{const entry=originalRelations[i];if(!entry)return;const ps=[...d.querySelectorAll('p')].filter(p=>/^(Bergson\s*:|Raccord à)/.test(text(p)));if(ps.length===2){ps[0].textContent=entry[1];ps[1].remove()}else if(ps.length){ps[0].textContent=entry[1];ps.slice(1).forEach(n=>n.remove())}});
 }
 const relations=annex.querySelector('#a0-bergson-raccords-sources');
 if(relations){
  const first=relations.querySelector(':scope > .bodytext p');if(first)first.textContent='La division platonicienne, les multiplicités de Riemann et le problème kantien des conditions ne forment pas des influences interchangeables. Ces rapprochements situent la constitution des concepts bergsoniens et la manière dont Deleuze les déplace.';
  const label=relations.querySelector(':scope > .subsection-label');if(label)label.remove();
 }
 const ao=annex.querySelector('#a1-ao-network-work-bergson');
 if(ao){
  const ps=[...ao.querySelectorAll('p')].filter(n=>/^(Raccord éditorial|Retour précis|Comparer)/.test(text(n)));
  const texts=[
   'Les multiplicités de Bergson changent de nature en se divisant ; L’Anti-Œdipe construit une multiplicité productive dont le tout n’est pas posé avant les parties. Le rapprochement porte sur la production de l’unité et non sur une identité des objets.',
   'La comparaison du microcosme et du macrocosme dans L’Évolution créatrice I porte sur des rapports de durée et d’organisation. La synthèse conjonctive de L’Anti-Œdipe lui donne une autre fonction en posant la question du sujet produit par un processus.',
   'La coexistence virtuelle des degrés du passé et les changements de régime étudiés dans L’Anti-Œdipe ne sont pas deux descriptions de la même temporalité. Ils permettent d’interroger comment une variation qualitative déborde la seule succession d’états.',
   'La distinction qualitative bergsonienne aide à ne pas réduire deux régimes à des degrés d’un même ensemble. L’inconscient moléculaire de Deleuze et Guattari engage pourtant des opérations productives spécifiques, qui ne se déduisent pas de la durée.'
  ];ps.forEach((p,i)=>{if(texts[i])p.textContent=texts[i]});
 }
 const kafka=annex.querySelector('#a1-kafka-network-work-bergson');
 if(kafka){
  const p=kafka.querySelector(':scope > p');if(p)p.textContent='Les blocs et séries de Kafka permettent d’interroger une variation du présent qui n’est pas simple rappel du passé ; le problème des agencements déplace la question de l’actualisation vers la littérature et la production.';
  for(const n of kafka.querySelectorAll('p')){
   if(text(n).startsWith('La variation intensive'))n.textContent='Le présent littéraire varie selon des blocs, des intensités et des séries, et ne reproduit pas une image ancienne. Le virtuel du Bergsonisme fournit un contraste à cette production ; il n’explique pas à lui seul le fonctionnement du texte de Kafka.';
   if(text(n).startsWith('Confrontation du virtuel'))n.textContent='L’agencement est une composition de relations et de fonctions dont les transformations produisent des effets nouveaux. Le rapprochement avec l’actualisation porte sur la genèse, mais ses objets et ses mécanismes littéraires et collectifs diffèrent du problème bergsonien.';
  }
 }
 const pli=annex.querySelector('#a1-pli-cross-back-work-bergson');if(pli){const p=pli.querySelector(':scope > p');if(p)p.textContent='Dans la lecture de Leibniz, la perception claire intègre une multiplicité de petites perceptions. Bergson part d’un champ d’images dans lequel le corps sélectionne les influences pertinentes pour son action. La différence entre ces deux points de départ explique pourquoi le continuum leibnizien et la contraction bergsonienne ne se recouvrent pas.'}
}
function alias(parent,id,target,work=''){
 if(!id)return;const s=document.createElement('span');s.id=id;s.hidden=true;s.dataset.a0Alias=target;if(work)s.dataset.a1BergsonWork=work;parent.append(s);
}
function reviseBergsonGloss(panel,old,concepts){
 const gloss=panel.querySelector('[data-a1-bergson-gloss-index]');if(!gloss||!old)return;
 const existing=[...gloss.querySelectorAll('[data-a1-bergson-gloss-term] button')].map(text);
 const groups=[...old.querySelectorAll('.concept-group')];const names=new Set();
 const corrections={
  'Liberté':'Chez Bergson, acte qui exprime la durée entière d’une personnalité, au lieu de choisir mécaniquement entre des options déjà données. Dans le chapitre V, l’intervalle entre excitation et action ouvre une possibilité d’invention.',
  'Sujet':'Dans ce commentaire, les cinq aspects de la subjectivité distinguent besoin, cerveau, affection, souvenir et contraction : ils ne relèvent pas tous du même plan.',
  'Finalité':'Orientation qui se constitue en se réalisant, sans programme préalable du Tout. Bergson critique le finalisme radical aussi bien que le mécanisme.',
  'Perception pure':'Limite de droit de la perception soustraite aux apports de la mémoire et de l’affection, sélection des images selon l’action possible du corps ; non une perception totale ni un état vécu ordinaire.'
 };
 const mk=(name,definition='')=>{if(names.has(name))return '';names.add(name);if(bergsonDefinitions[name]||definition)bergsonLocalGloss.set(name,bergsonDefinitions[name]||corrections[name]||definition);return button(name,'data-a0-local-term="'+e(name)+'"','a0-gloss-term')};
 const html=groups.map(g=>{const title=text(g.querySelector('h4'));return '<section class="a0-gloss-group"><h4>'+e(title)+'</h4><div class="a0-gloss-terms">'+[...g.querySelectorAll('.term-card')].map(b=>mk(text(b.querySelector('b')),text(b.querySelector('span > span')))).join('')+'</div></section>'}).join('');
 const remaining=existing.filter(n=>!names.has(n));
 const extra=remaining.length?'<section class="a0-gloss-group"><h4>Autres notions contextualisées</h4><div class="a0-gloss-terms">'+remaining.map(n=>mk(n)).join('')+'</div></section>':'';
 gloss.id='a0-bergson-glossary';gloss.replaceChildren();gloss.innerHTML='<summary>Glossaire du Bergsonisme</summary>'+html+extra;
 alias(gloss,'a1ped-work-bergson-10',gloss.id);alias(gloss,old.id,gloss.id);
 // The original transversal index is a network, not the local glossary.
 
}
function retargetBergsonMap(map){
 for(const caption of map.querySelectorAll('h3,h4,caption'))if(text(caption)==='Les cinq règles de l’intuition')caption.textContent='L’intuition : trois règles et deux compléments';
 const tables=[...map.querySelectorAll('table')];
 const course=k=>'a0-course-'+k,unit=(k,n)=>'a0-unit-'+k+'-'+n;
 const destinations=[
  chapterKeys.map(course),
  [unit('one',3),unit('one',5),unit('one',10),unit('one',14),unit('one',15)],
  [unit('two',1),unit('two',4),unit('two',8),unit('two',6),unit('two',10),unit('two',5),unit('two',11),unit('two',9)],
  [unit('three',5),unit('three',5),unit('three',6),unit('three',9),unit('three',12),unit('three',13),unit('three',17),unit('three',17),unit('three',18)],
  [unit('one',10),unit('one',13),unit('four',7),unit('five',4)],
  [unit('five',6),unit('five',7),unit('five',7),unit('one',7),unit('five',8),unit('five',9),unit('five',7)],
  [unit('five',4),unit('five',10),unit('five',10),unit('five',13),unit('five',14),unit('five',15),unit('five',16)]
 ];
 tables.forEach((t,i)=>[...t.querySelectorAll('tbody tr')].forEach((row,j)=>{const dest=destinations[i]?.[j];if(dest)row.querySelectorAll('.a1matrix-rowlinks [data-a1-anchor]').forEach(b=>b.dataset.a1Anchor=dest)}));
 const head=map.querySelector('.a1matrix-card h3');if(head)head.textContent='Architecture des cinq chapitres';
 const help=map.querySelector('.a1matrix-help');if(help)help.textContent='Les titres du premier tableau mènent à la lecture principale des cinq chapitres. Les six volets suivants renvoient à des repères approfondis précis. En portrait les lignes deviennent des fiches ; en paysage le tableau retrouve ses colonnes.';
 const ds=[...map.querySelectorAll('details.a1kant-extra')];if(ds.length){const controls=document.createElement('div');controls.className='a0-depth-tools';controls.innerHTML=button('Ouvrir les six volets','data-a0-map-all aria-expanded="false"','a0-deep-all');ds[0].before(controls)}
}
function installBergsonCourse(c,hero){
 const panel=c.querySelector('#a1-bergson-reader'),map=c.querySelector('#a0-map-shell'),annex=c.querySelector('#a0-annexes');if(!panel||!hero||!map||!annex)return;
 const original=[...c.children];const detailed=new Map(chapterKeys.map(k=>[k,c.querySelector('[data-a0-chapter="'+k+'"]')]));if([...detailed.values()].some(n=>!n))return;
 const find=regex=>original.find(n=>regex.test(text(n.querySelector('h3'))));
 const oldGloss=find(/^9\. Concepts/),oldConcepts=find(/^Concepts de cette œuvre/),oldSources=find(/^10\. Repères/),oldExercise=find(/^Comprendre sans réciter/),originalNav=original.find(n=>n.matches('nav'));
 // Redirect the original anchors instead of leaving invisible obsolete summaries.
 const legacyTargets=[
  [/^1\. Orientation/,'a0-course-intro','1'],[/^2\. Le problème/,'a0-course-intro','2'],[/^3\. Architecture/,'a0-course-end','3'],
  [/^4\. Méthode/,'a0-chapter-one','4'],[/^5\. Durée/,'a0-chapter-two','5'],[/^6\. Mémoire/,'a0-chapter-three','6'],[/^7\. Actualisation/,'a0-chapter-five','7'],[/^8\. Difficultés/,'a0-depth-index','8']
 ];
 const previous=hero.querySelector(':scope > p');if(previous)previous.textContent='Comment comprendre le changement, le passé et la création ?';
 const frag=document.createDocumentFragment();
 bergsonCourse.forEach(ch=>{
  const section=document.createElement('section');section.className='section-card a0-course-section';section.id='a0-course-'+ch.key;section.dataset.a0CourseSection=ch.key;
  section.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.html+'</div>';
  const deep=detailed.get(ch.key);if(deep){reviseBergsonDepth(deep,ch.key);deep.querySelector('.a0-inline-chapter').open=false;section.append(deep)}
  frag.append(section);
 });
 // Keep the five chapter titles in the reader panel as previewed destinations;
 // the actual glossary and map open where they are, without a scroll/jump.
 c.replaceChildren(hero,panel,frag);
 panel.classList.add('a0-bergson-resources');panel.querySelector(':scope > p')?.remove();
 panel.querySelector('[data-a0-preview="map"]')?.parentElement.remove();panel.querySelector('h3').after(map);delete map.dataset.a0MapInPanel;map.open=false;retargetBergsonMap(map);
 const chPanel=panel.querySelector('.a0-chapters-panel');chPanel.open=false;chPanel.querySelector(':scope > summary').textContent='Les cinq chapitres';
 chPanel.querySelector('.a0-chapter-context').remove();
 const previewSummaries=[
  'Une réponse juste peut échouer si la question est mal posée. Bergson cherche une méthode qui distingue les différences de nature dans les problèmes eux-mêmes.',
  'Une mélodie change de sens au fil des notes : sa durée n’est pas une juxtaposition. Cette distinction transforme la notion même de multiplicité.',
  'Le passé ne devient pas un souvenir simplement parce qu’il a cessé d’agir. Deleuze distingue son être virtuel de son actualisation dans le présent.',
  'Des rythmes différents peuvent coexister sans former des unités juxtaposées. La question ontologique de leur coexistence ne se confond pas avec celle de la mesure physique.',
  'La création ne réalise pas un modèle préexistant. Le virtuel se différencie en formes nouvelles, et cette genèse conduit à la question de l’ouverture.'
 ];
 panel.querySelectorAll('[data-a0-reader-preview="chapter"]').forEach((b,i)=>{b.dataset.a0CourseTarget='a0-course-'+chapterKeys[i];b.dataset.a0PreviewSummary=previewSummaries[i];});
 reviseBergsonGloss(panel,oldGloss,oldConcepts);
 const transforms=panel.querySelector('[data-a1-bergson-reader-transformations]')?.closest('details'),raccord=panel.querySelector(':scope > .a1matrix-links > button[data-a1-bergson-target]')?.parentElement;
 const links=document.createElement('details');links.className='a0-annex-group';links.id='a0-annex-links';links.innerHTML='<summary>Accès aux dossiers liés</summary>';if(transforms)links.append(transforms);if(raccord)links.append(raccord);if(oldConcepts){oldConcepts.querySelector('h3').textContent='Notions transversales';links.append(oldConcepts)}
 annex.querySelector('summary').after(links);
 // One concise index for the second level, accessible without searching passages.
 const idx=document.createElement('details');idx.id='a0-depth-index';idx.className='a0-depth-index';idx.innerHTML='<summary>Commentaire du texte</summary><div class="a0-depth-index-list">'+chapterKeys.map((k,i)=>'<section><h4>'+e(chapterNames[i])+'</h4>'+bergsonDeep[k].map((g,j)=>button(g.title,'data-a0-jump="a0-deep-'+k+'-'+(j+1)+'"','a0-index-question')).join('')+'</section>').join('')+'</div>';
 chPanel.after(idx);
 // Retain the former overall exercise as the cross-chapter check, separate from
 // chapter workshops. Its six questions are replaced by three integrative ones.
 const end=c.querySelector('#a0-course-end');const assessment=document.createElement('details');assessment.id='a0-bergson-bilan';assessment.className='a0-bilan';
 assessment.innerHTML='<summary>Questions sur l’ensemble du livre</summary>'+
 [['Pourquoi la méthode du premier chapitre ne peut-elle pas suffire à expliquer la création ?','Elle distingue les tendances dans l’expérience mêlée ; le dernier chapitre doit expliquer la genèse de ces différences à partir du virtuel. La durée, la mémoire et le monisme constituent les médiations entre ces deux opérations.'],
  ['Comment le chapitre III rend-il possible le problème du chapitre IV sans le résoudre ?','L’être du passé et la coexistence des niveaux montrent comment une multiplicité peut être virtuelle sans être une juxtaposition. Il faut encore comprendre si et comment les rythmes de la nature coexistent, puis distinguer ce problème de la mesure physique.'],
  ['Pourquoi l’ouverture créatrice n’est-elle pas un simple retour à l’intuition initiale ?','L’intuition exerce d’abord une fonction de méthode. Après l’étude de la différenciation et de la fermeture des lignes vivantes, la création et l’émotion posent la question de sa genèse et de son prolongement actif.']].map(([q,a])=>'<details class="a0-bilan-question"><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join('');
 end.append(assessment);
 if(oldExercise){alias(assessment,oldExercise.id,assessment.id);alias(assessment,oldExercise.querySelector('h3')?.id,assessment.id)}
 const sources=document.createElement('section');sources.id='a0-bergson-sources';sources.className='section-card a0-source-index';sources.innerHTML='<h3>Textes et état de lecture</h3><p class="bodytext">Les repères de l’étude approfondie renvoient aux passages de la traduction anglaise et aux textes de Bergson déjà identifiés dans Atlas. Les paginations dépendent de l’édition ; nous ne les assimilons pas à une pagination française vérifiée. Les tableaux et ateliers sont des reconstructions éditoriales, non des extraits de Deleuze.</p><div>'+chapterKeys.map((k,i)=>button(chapterNames[i],'data-a0-jump="a0-sources-'+k+'"','a0-index-question')).join('')+'</div>';
 c.append(sources);if(oldSources){alias(sources,oldSources.id,sources.id);alias(sources,oldSources.querySelector('h3')?.id,sources.id)}
 for(const [regex,dest,work] of legacyTargets){const old=find(regex);if(!old)continue;const parent=c.querySelector('#'+dest);if(!parent)continue;alias(parent,old.id,dest);alias(parent,old.querySelector('h3')?.id,dest,work)}
 // Annex families stay independent; opening a family exposes titles, not an
 // overwhelming scroll of confrontation paragraphs.
 reviseAnnexesForBergson(annex);
 for(const sec of annex.querySelectorAll('.a0-annex-section')){
  const h=sec.querySelector('h3,h2,h4');if(!h)continue;
  const item=document.createElement('details');item.className='a0-annex-item';const s=document.createElement('summary');s.append(h);item.append(s);sec.before(item);item.append(sec);h.classList.add('a0-annex-item-title');
 }
 c.append(annex);if(originalNav)c.append(originalNav);
}

function targetBySelector(selector){try{return main()?.querySelector(selector)||null}catch{return null}}
function destinationText(r,subject=''){return (r===activeRoute?'Dans ce dossier':'Vers un autre dossier')+' · '+titleFor(r)+(subject?' · '+subject:'')}
function summaryOf(r){const [p]=split(r);return records.find(x=>x.page===p)?.desc||''}
function previewDestination({title,summary='',target='',route:dest=activeRoute,action=''}){
 const local=dest===activeRoute;
 dialog(title,'<p class="a0-destination" role="status">'+e(destinationText(dest,local&&document.getElementById(target)?.closest('.a0-annexes')?'Annexes':''))+'</p>'+(summary?'<p class="a0-preview-summary">'+e(summary)+'</p>':'')+button(action||(local?'Accéder au passage':'Ouvrir le dossier'),'data-a0-confirm-route="'+e(dest)+'" data-a0-confirm-target="'+e(target)+'"','a0-primary'));
}
function previewForButton(b){
 const a=b.dataset;
 if(a.a0Preview==='map'){previewDestination({title:'Carte de l’œuvre',summary:'Une vue d’ensemble des cinq chapitres et de leurs relations. Les titres des lignes mènent au guide analytique ; six tableaux complémentaires permettent de préciser les distinctions.',target:'a0-map-shell',action:'Ouvrir la carte'});return}
 if(a.a0Preview==='author'){previewDestination({title:'Henri Bergson · huit œuvres originales',summary:'Le dossier auteur rassemble huit œuvres de Bergson, de l’Essai sur les données immédiates de la conscience à La Pensée et le mouvant. Chaque ouvrage possède sa propre lecture et ses repères.',route:'author-bergson',target:'a1-bergson-reader',action:'Accéder au dossier Henri Bergson'});return}
 const target=a.a0CourseTarget?document.getElementById(a.a0CourseTarget):targetBySelector(a.a1BergsonTarget);if(!target)return;
 if(!target.id)target.id='a0-preview-'+Array.from(main().querySelectorAll('section,details,article,div')).indexOf(target);
 const t=a.a0PreviewTitle||text(target.querySelector('h3,h4,summary'))||text(b);
 let summary=a.a0PreviewSummary||text(target.querySelector('p,.bodytext'))||'Consulter les repères et les approfondissements de cette section.';if(a.a0ReaderPreview==='book'){const i=Number(target.dataset.a1BergsonOriginal),row=main()?.querySelectorAll('[data-a1-bergson-corpus-row]')[i];if(row?.cells?.length>=6)summary+=' Notions : '+text(row.cells[3])+'. État de lecture : '+text(row.cells[5])+'.'}
 previewDestination({title:t,summary:summary.length>330?summary.slice(0,327)+'…':summary,target:target.id,action:a.a0ReaderPreview==='book'?'Lire cette œuvre':'Accéder au passage'});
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
/* V11.1 — Whitehead. Editorial reconstruction, distinct from the original text
   and from the Deleuze concordances that are kept at their historical anchors. */
const whiteheadContext='Whitehead · Procès et réalité';
const whPR='https://www.palmyreoomen.nl/uploads/pdf%27s/A.N.Whitehead_Process-and-Reality.pdf';
const whLecture='https://deleuze.cla.purdue.edu/wp-content/uploads/2019/12/12a-GD-Leibniz10March1987-English-Revision-2024-1.pdf';
const whSEP='https://plato.stanford.edu/entries/whitehead/';
const whSource=(title,url)=>'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(title)+'</a>';
const whiteheadCourse=[
{
 k:'event',title:'1. L’événement avant la chose',problem:'Comment ce qui dure peut-il être fait de devenirs ?',result:'L’unité réelle se constitue ; elle n’est pas donnée avant son processus.',
 preview:'Une chose qui persiste n’implique pas nécessairement une substance immobile. Whitehead distingue les occasions dont le monde se compose et les ensembles auxquels elles appartiennent.',
 paragraphs:[
 'Sur un plateau de cinéma, un plan paraît être une chose : il a un début, une fin et une identité dans le film. Pourtant, il se constitue par une multitude de rapports : un mouvement, une lumière changeante, le geste d’un acteur, les réactions de ceux qui l’entourent. Si l’on pose d’abord le plan comme une réalité achevée, on ne voit plus comment cette unité s’est constituée. Il faut prendre son devenir au sérieux.',
 'Whitehead généralise cette inversion à la métaphysique. Au lieu de prendre des substances permanentes comme réalités premières, puis d’expliquer leurs changements, il part d’unités concrètes de devenir. Il appelle les réalités ultimes des <strong>entités actuelles</strong> ; les entités temporelles sont des occasions actuelles. Une occasion n’est pas d’abord une chose qui subit un processus : elle existe en devenant une unité déterminée. Le résultat manifeste ce qu’a été ce devenir.',
 'Cela ne veut pas dire que les objets quotidiens sont des illusions. Leur permanence est à expliquer. Une table, un organisme ou un corps continuent d’exister à travers des relations ordonnées entre plusieurs occasions. Une occasion élémentaire ne doit donc pas être confondue avec un événement macroscopique, et le plan de cinéma n’est qu’une analogie de composition. Whitehead propose une ontologie, pas une identification expérimentale de ses occasions avec les particules de la physique.',
 'Mais si une unité n’est pas donnée avant sa formation, avec quoi se forme-t-elle ? Il faut expliquer comment un nouveau devenir peut être lié au monde qui lui préexiste sans n’être qu’une copie de ce monde. C’est le problème de la préhension.'
 ],
 detail:'Une ontologie de la constitution',
 depth:[
 'Dans <em>Procès et réalité</em>, I, II, Whitehead ne remplace pas simplement le mot « substance » par le mot « événement ». Il distingue plusieurs catégories d’existence : les entités actuelles, leurs préhensions, les nexus, les objets éternels, entre autres. Une entité actuelle est une unité finale d’expérience au sens métaphysique de Whitehead, alors qu’une préhension est un élément analysable de sa constitution. Un nexus est une réalité collective de relations entre des entités. Ces trois catégories ne se situent donc pas au même niveau.',
 'Son principe ontologique impose de chercher le fondement d’une détermination dans le monde actuel dont procède cette occasion ou dans l’occasion en voie de constitution. Une abstraction isolée ne suffit pas à expliquer pourquoi quelque chose arrive effectivement. La question n’est pas seulement de décrire un événement accompli, mais de rendre raison de sa détermination concrète sans introduire derrière lui un autre sujet déjà achevé.'
 ],
 locate:'Procès et réalité, I, II, catégories et principe ontologique',url:whPR+'#page=48',
 q:'Un corps conserve sa forme pendant plusieurs secondes. Cela prouve-t-il, dans cette ontologie, qu’une même occasion actuelle persiste pendant tout ce temps ?',
 a:'Non. La continuité observable peut être celle d’une série ordonnée d’occasions, et non celle d’une occasion individuelle prolongée. Il faut distinguer la constitution d’une unité actuelle et la permanence d’une organisation.'
},
{
 k:'prehension',title:'2. Préhender : recevoir sans simplement reproduire',problem:'Comment le passé intervient-il dans un devenir nouveau ?',result:'Le donné est intégré selon une manière singulière de le sentir.',
 preview:'Préhender ne signifie pas nécessairement percevoir consciemment. Whitehead cherche à expliquer la relation interne à travers laquelle un devenir reçoit et transforme son donné.',
 paragraphs:[
 'Reprenons le tournage. Une même lumière ne joue pas le même rôle selon la position du corps, la sensibilité de la caméra ou le mouvement de l’acteur. Elle ne s’ajoute pas simplement à des objets déjà constitués : elle intervient différemment dans les relations qui font advenir le plan. L’exemple aide à séparer ce qui est reçu de la manière dont cela entre dans une nouvelle composition.',
 'Whitehead nomme <strong>préhension</strong> cette relation concrète dans la constitution de l’occasion. Il distingue le sujet en devenir, le donné de la préhension et sa forme subjective, c’est-à-dire la manière dont le donné est éprouvé. Le mot « sentir » ne présuppose ici ni une conscience réflexive ni un organisme humain. Il caractérise la dimension expérientielle que Whitehead attribue à la réalité actuelle.',
 'Une préhension positive incorpore un donné dans la constitution de l’occasion. Une préhension négative l’écarte d’une contribution positive : elle n’est pas pour autant une absence absolue de relation. Le nouveau n’absorbe donc pas son monde de manière indifférenciée. Il hérite d’un champ de déterminations, dont certaines deviennent efficaces suivant des modes particuliers et d’autres sont exclues de ce qui sera intégré.',
 'Il ne faudrait pourtant pas imaginer une personne déjà formée qui inspecte les données puis choisit celles qui lui conviennent. La préhension appartient précisément au processus qui forme le sujet. Si le sujet n’existe pas comme arbitre extérieur avant ces relations, reste à comprendre comment elles peuvent converger en une unité et non en une simple dispersion.'
 ],
 detail:'Du donné initial à la forme subjective',
 depth:[
 'Dans la troisième partie, Whitehead analyse les sentiments positifs en distinguant plusieurs facteurs. Il sépare notamment les données initiales du donné objectif effectivement senti, qui résulte de leur détermination au cours du processus ; les exclusions négatives jouent ici un rôle. La forme subjective qualifie la manière dont cette donnée importe à cette occasion. On ne doit pas confondre le fait d’hériter du passé et la forme nouvelle de cet héritage.',
 'Les sentiments physiques rendent intelligible une causalité dans laquelle des actualités accomplies deviennent efficaces pour de nouvelles occasions. Le terme « physique » est ici technique : ce n’est pas un synonyme de sensation consciente, ni une réduction de la préhension à un signal mesurable. La distinction entre donné, forme subjective et sujet permet de saisir pourquoi la transmission de déterminations passées ne contraint pas Whitehead à une reproduction à l’identique.'
 ],
 locate:'Procès et réalité, I, II ; III, I–II, analyse des sentiments',url:whPR+'#page=49',
 q:'Deux devenirs héritent d’un donné commun. Pourquoi peut-on refuser de les identifier ?',
 a:'Le donné ne fixe pas à lui seul l’intégralité de la préhension. La forme subjective, les autres données intégrées et les exclusions participent à des constitutions différentes. Le contexte de chaque occasion ne se réduit pas à ce seul donné.'
},
{
 k:'subject',title:'3. La genèse du sujet',problem:'Comment une multiplicité de relations devient-elle une unité ?',result:'La concrescence s’achève en satisfaction ; l’occasion devient disponible pour d’autres.',
 preview:'Le sujet est à la fois en train de se former et, à l’achèvement, un fait nouveau pour le monde. Il faut distinguer le devenir interne d’une occasion et sa transmission.',
 paragraphs:[
 'Imaginons maintenant plusieurs prises d’un même geste. Chacune dépend d’un ensemble de conditions, mais aucune n’est la simple juxtaposition du décor, de la technique et du jeu. Lorsque la prise est accomplie, une unité singulière a été produite. On peut en faire quelque chose dans la suite du tournage. L’analogie représente deux mouvements différents : se constituer et être à nouveau repris.',
 'Whitehead appelle <strong>concrescence</strong> le devenir par lequel les multiples données forment une nouvelle occasion actuelle. Son unité n’est pas le résultat d’un assemblage mécanique, puisque chaque élément reçoit une fonction dans un processus orienté vers une détermination d’ensemble. Cette orientation, dite visée subjective, ne désigne pas nécessairement un projet conscient. Elle exprime la direction interne d’un devenir qui tend vers son accomplissement.',
 'La <strong>satisfaction</strong> est l’achèvement de cette constitution, lorsque l’occasion possède sa détermination concrète. Ce terme ne veut pas dire plaisir ou réussite morale. Il désigne la limite d’un devenir individuel. Whitehead parle du sujet-superjet pour réunir deux aspects d’une même actualité : son être en voie de constitution et ce qu’elle est comme résultat accompli, susceptible d’être repris par le monde ultérieur.',
 'Il faut corriger ici un raccourci de l’ancien dossier : ce n’est pas une préhension isolée qui, devenue une nouvelle occasion, passe mécaniquement au rang de donné. C’est l’entité actuelle achevée qui peut être objectivée pour d’autres occasions. Elle perd son devenir subjectif propre, mais demeure efficace objectivement pour la suite du monde. L’immortalité objective est cette disponibilité, non la survie personnelle d’une conscience.',
 'Le monde n’est donc ni une somme de sujets permanents ni un flux dépourvu de déterminations. De multiples réalités accomplies concourent à une unité nouvelle, laquelle enrichit le monde auquel d’autres devenirs devront répondre. Il reste à expliquer selon quelles possibilités cette nouvelle unité peut prendre forme.'
 ],
 detail:'Concrescence et transition : deux mouvements à ne pas confondre',
 depth:[
 'Whitehead distingue le procès interne, par lequel une occasion se constitue, de la transition entre actualités. Les phases que l’analyse distingue au sein de la concrescence sont des dépendances génétiques, non une succession d’événements indépendants qui occuperaient chacun un morceau d’horloge. Imaginer des mini-sujets successifs à l’intérieur de l’occasion déplacerait le problème de l’unité au lieu de le résoudre.',
 'La notion d’objectivation empêche aussi de réduire le monde objectif à une somme de contenus représentés par un esprit. L’occasion achevée intervient dans d’autres devenirs selon des modes déterminés, sans que toute sa subjectivité vécue soit transportée à l’identique. C’est parce que « devenir soi » et « être pour d’autres » sont distincts que Whitehead peut articuler production d’une nouveauté et causalité.'
 ],
 locate:'Procès et réalité, I, II–III ; III, I, phases de constitution',url:whPR+'#page=51',
 table:{
 title:'Deux mouvements du procès',
 heads:['Moment','Ce qui se produit','Erreur à éviter'],
 rows:[['Données héritées','Le passé accompli est disponible selon des rapports déterminés.','Un réservoir indifférencié de souvenirs.'],['Préhensions','Les données interviennent selon des inclusions, exclusions et formes subjectives.','Un sujet conscient choisissant après coup.'],['Concrescence','Les relations se déterminent dans une unité en formation.','Une addition de mini-occasions.'],['Satisfaction','L’occasion atteint sa détermination concrète.','Une récompense psychologique.'],['Transition et objectivation','L’actualité accomplie peut être donnée à d’autres.','La continuation de son devenir subjectif propre.']]
 },
 q:'Pourquoi la satisfaction ne signifie-t-elle pas que le sujet continue à se développer indéfiniment ?',
 a:'Elle marque au contraire l’achèvement de sa concrescence. Ce qui se poursuit est le monde : l’actualité accomplie devient disponible pour la constitution de nouvelles actualités.'
},
{
 k:'potential',title:'4. Comment du nouveau devient-il déterminé ?',problem:'Comment la nouveauté est-elle possible sans surgir de rien ?',result:'Possibilités de détermination, ingression et créativité ne sont pas interchangeables.',
 preview:'La créativité n’est pas un stock de formes nouvelles. Whitehead sépare les possibilités abstraites de leur pertinence concrète et de leur réalisation singulière.',
 paragraphs:[
 'Une forme géométrique peut intervenir dans un décor, un reflet ou une composition de l’image, sans être l’un de ces objets particuliers. La même qualité sonore peut être incarnée dans des situations différentes. Dans une lecture intuitive, on pourrait dire que ces déterminations sont disponibles pour des événements multiples sans se confondre avec aucun d’eux. Le problème whiteheadien est de penser ce rapport de la déterminabilité à l’existence concrète.',
 'Les <strong>objets éternels</strong> désignent des potentialités pures de détermination. Ils ne sont ni des choses mystérieusement suspendues ailleurs, ni des événements accomplis. Une occasion reçoit une détermination par l’ingression d’un objet éternel : la potentialité a une fonction dans son devenir concret. L’objet éternel ne devient pas pour autant une nouvelle occasion dont il serait le modèle matériel.',
 'Il faut encore distinguer la possibilité abstraite de la <strong>potentialité réelle</strong>. Tout ne peut pas se constituer indifféremment à partir de n’importe quel monde déjà donné. La situation concrète rend certaines déterminations pertinentes ou accessibles d’une certaine manière. La nouveauté se joue dans la constitution singulière à partir de ce monde, non dans l’exécution d’un catalogue qui prescrirait intégralement le résultat.',
 'Whitehead appelle créativité le principe ultime selon lequel le multiple devient une unité nouvelle. Elle n’est pas un agent séparé qui fabrique les choses ; elle ne se réalise qu’à travers les actualités. On peut alors comprendre pourquoi la permanence de possibilités abstraites n’exclut pas la création d’événements inédits : l’originalité ne suppose pas nécessairement qu’une nouvelle potentialité pure soit créée à chaque fois.',
 'Cette explication laisse néanmoins une difficulté : comment le monde multiple peut-il avoir une pertinence ordonnée pour chaque devenir ? La métaphysique de Whitehead répond notamment en faisant intervenir Dieu. Cette dimension ne doit ni être effacée pour rendre Whitehead plus deleuzien, ni être transformée en exigence religieuse pour le lecteur.'
 ],
 detail:'Créativité, objet éternel et Dieu',
 depth:[
 'Dans les catégories de <em>Procès et réalité</em>, I, II, un objet éternel ne constitue pas un nouvel événement. Ce qui est engendré dans le procès est une actualité singulière avec ses relations concrètes. Whitehead réserve ainsi à la pure potentialité un statut distinct de la nouveauté actuelle. Cette différence est décisive pour comparer sa pensée avec celle de Bergson et avec les formulations de Deleuze dans ses cours sur Leibniz.',
 'La nature primordiale de Dieu chez Whitehead concerne l’évaluation des objets éternels et leur pertinence pour le devenir ; sa nature conséquente concerne son rapport au monde actuel qu’il reçoit. Ce n’est ni le Dieu créateur extérieur qui donnerait une fois pour toutes un monde achevé, ni un simple autre nom de la créativité. La lecture de la partie V, dans le parcours Procès et réalité, permet maintenant de préciser le rapport entre la visée initiale et la nature conséquente. Il ne faut donc pas transposer ce rôle divin dans le plan d’immanence de Deleuze.'
 ],
 locate:'Procès et réalité, I, II ; partie V étudiée pp. 337–351 dans le parcours de l’œuvre. Stanford Encyclopedia of Philosophy, notice Whitehead (synthèse du rôle de Dieu)',url:whSEP,
 q:'Un événement inédit exige-t-il nécessairement que Whitehead postule un objet éternel nouvellement créé ?',
 a:'Non. Une composition actuelle peut être nouvelle sans que sa possibilité pure de détermination commence à exister à ce moment. Conserver cette distinction permet de ne pas confondre créativité, nouveauté effective et objet éternel.'
},
{
 k:'world',title:'5. La durée d’un monde sans substances fixes',problem:'Comment un monde d’occasions peut-il présenter continuité et ordre ?',result:'Le nexus et la société rendent pensable la permanence relationnelle.',
 preview:'Le monde n’est pas une poussière d’unités isolées. Les relations héritées peuvent constituer des ensembles durables sans supposer un support permanent identique.',
 paragraphs:[
 'Une séquence de cinéma peut conserver un mouvement, une direction de regard ou une ambiance à travers des prises différentes. Cette continuité n’exige pas que les mêmes images occupent chaque instant. Elle dépend d’un ordre qui se transmet à travers la différence. Il faut évidemment distinguer une organisation filmique, produite par une activité humaine, de la structure métaphysique que l’exemple sert à éclairer.',
 'Un <strong>nexus</strong> est chez Whitehead un ensemble d’entités actuelles liées concrètement. On parle de société lorsqu’un certain ordre commun est transmis dans un nexus par les relations qui unissent ses membres. Une société n’est donc pas nécessairement une communauté humaine : la notion concerne aussi des organisations physiques. Elle explique une permanence relative par la reproduction de rapports caractéristiques, non par l’identité absolue d’un support.',
 'Le problème de la continuité est plus difficile qu’il ne paraît. Whitehead distingue la continuité extensive, qui rend possibles des divisions et des rapports spatiaux et temporels, de l’actualité achevée d’une occasion. L’occasion présente un caractère atomique : son devenir constitue une unité. La divisibilité du champ extensif ne signifie pas que cette unité soit déjà une infinité d’actualités en train de se succéder.',
 'On mesure ici la distance avec Bergson. Lui aussi refuse de définir le changement à partir d’états immobiles. Mais sa durée met l’accent sur une multiplicité qualitative continue, tandis que Whitehead construit une théorie de devenirs actuels individuels et de leurs relations. La critique commune des substances immobiles et du temps spatialisé n’autorise pas à faire de la durée bergsonienne et de la concrescence une seule notion.',
 'Simondon ouvre un autre problème. Il pense l’individuation depuis un système métastable, porteur de potentiels préindividuels qui ne sont pas intégralement épuisés par l’individu constitué. La transduction rend intelligible la propagation structurante à l’intérieur de ce champ. Chez Whitehead, l’occasion atteint une détermination finale et devient donnée pour d’autres. Ce sont deux modèles de genèse qui se rendent mutuellement interrogables, non deux vocabulaires pour une théorie identique.'
 ],
 detail:'Ordre social, contemporanéité et individuation',
 depth:[
 'Les rapports entre occasions ne sont pas réductibles à une causalité réciproque instantanée entre membres contemporains. Dans la construction de Whitehead, les occasions contemporaines ne se déterminent pas causalement l’une l’autre de la même façon que des occasions accomplies déterminent un avenir. L’ordre spatial et temporel doit donc être pensé avec les conditions de l’héritage effectif, et non comme un échange universel et simultané de données. Le nexus n’est pas simplement un réseau au sens informatique.',
 'De même, distinguer formation de l’occasion et propagation d’un ordre commun empêche d’identifier la concrescence à la transduction simondonienne. Chez Simondon, on suit une résolution structurante de tensions dont la progression constitue simultanément l’individu et son milieu associé ; chez Whitehead, la genèse et la transition répondent à une architecture catégoriale distincte. La comparaison porte sur la priorité de la genèse, mais la définition de l’unité, la temporalité et le statut des potentialités changent.'
 ],
 locate:'Procès et réalité, II, II–III, ordre de la nature et continu extensif ; Simondon et Bergson : dossiers Atlas, comparaison éditoriale',url:whPR,
 table:{
 title:'Trois constructions de la genèse',
 heads:['Pensée','Ce qui précède l’unité','Ce qui se constitue','Distinction décisive'],
 rows:[['Bergson','Durée qualitative et tendances virtuelles.','Différenciation et formes nouvelles.','Continuité et différence de nature.'],['Whitehead','Actualités héritées et potentialités pertinentes.','Occasion déterminée par concrescence.','Genèse interne et transition objective.'],['Simondon','Système préindividuel métastable.','Individu et milieu par individuation.','Potentiels non épuisés et transduction.']]
 },
 q:'Pourquoi une société physique et une occasion actuelle ne sont-elles pas deux mots pour le même objet ?',
 a:'L’occasion est une unité individuelle de devenir. Une société est un nexus dont l’ordre commun est transmis entre plusieurs actualités. Confondre les deux attribuerait à une organisation durable l’unité génétique d’une seule occasion.'
},
{
 k:'deleuze',title:'6. De Leibniz à Deleuze : ce que devient l’événement',problem:'Comment penser l’événement au-delà du modèle de la substance et de l’harmonie ?',result:'Deleuze reprend des opérations whiteheadiennes tout en déplaçant leur statut.',
 preview:'Le Pli réorganise l’extension, l’intensité, la préhension et les objets éternels. Les rapprochements avec Leibniz et le néo-baroque n’effacent pas les divergences doctrinales.',
 paragraphs:[
 'Dans <em>Le Pli</em>, le problème de l’événement prolonge le travail de Deleuze sur Leibniz : faire apparaître des événements et des variations là où une pensée de la substance ne verrait que des propriétés fixes. Leibniz pense le monde exprimé depuis les points de vue singuliers des monades ; il ne fait cependant pas de ces monades des parties physiquement ouvertes qui échangeraient leurs contenus. La construction de Whitehead donne à Deleuze d’autres ressources pour reformuler la relation au monde.',
 'Le chapitre VI du <em>Pli</em> reprend l’événement par plusieurs dimensions. L’extension concerne les rapports de séries et de parties ; l’intensité, les qualités ou degrés de détermination ; la préhension, la manière dont une multiplicité est saisie dans une unité actuelle ; les objets éternels, la possibilité de reconnaître des déterminations qui ne se réduisent pas à un seul événement. Ces dimensions ne sont pas les quatre étapes chronologiques d’un processus. Elles permettent de distinguer des problèmes de composition.',
 'Le cours du 10 mars 1987 rend cette reprise particulièrement sensible à travers le concert. Au lieu d’isoler une musique comme objet tout fait d’un côté et des auditeurs déjà définis de l’autre, Deleuze s’intéresse aux séries sonores, à leurs rapports, aux manières de les intégrer et à ce qui se retrouve chaque fois différemment. Le concert n’est pas une occasion physique simple ; il rend perceptible la question de la prise d’une multiplicité dans une réalité singulière.',
 'Mais Deleuze ne se contente pas d’exposer Whitehead. Il utilise notamment l’idée d’objet éternel à propos d’une phrase musicale attribuée à un créateur : l’objet peut être repris dans des occurrences diverses. Or Whitehead distingue la création d’actualités de l’existence des pures possibilités de détermination. La phrase composée comme œuvre déterminée et sa possibilité qualitative ne sont donc pas sans précaution la même chose. Cette friction est une invitation à lire l’usage deleuzien pour lui-même plutôt qu’à faire disparaître la différence des deux textes.',
 'Le déplacement vers le néo-baroque porte enfin sur la possibilité de faire entrer les divergences dans la composition d’un monde sans revenir automatiquement à une harmonie leibnizienne préétablie. Cette reprise n’implique pas que toute divergence soit heureuse ou que les deux métaphysiques possèdent une même théologie. Il s’agit pour Deleuze de tirer des ressources conceptuelles d’un problème et de les modifier dans un autre. Whitehead devient ainsi un véritable intercesseur : précieux justement parce qu’il résiste à une traduction terme à terme.'
 ],
 detail:'Deux architectures de l’événement et leurs limites',
 depth:[
 'Le cours du 28 avril 1987 distingue des coordonnées de travail : les rapports de concrescence entre séries, leur inscription en nexus, l’ingression de déterminations. Cette organisation du cours n’est pas identique à la présentation catégoriale de <em>Procès et réalité</em>, et ne se superpose pas mécaniquement aux quatre dimensions de l’événement dans le chapitre VI du <em>Pli</em>. Lire ces repères ensemble permet de suivre le travail de Deleuze, au lieu de transformer la liste en une définition définitive de Whitehead.',
 'Dans <em>Qu’est-ce que la philosophie ?</em>, la conclusion (pp. 198–201) reprend la subjectivité et la sensation en dialogue avec Whitehead. La contraction d’une multiplicité n’exige pas un moi qui la précède ; la contemplation désigne ici une création passive. Ce déplacement ne remplace pas l’analyse de la concrescence. L’annexe en suit le raisonnement, du problème de la subjectivité à la différence entre sentir et créer des concepts. Les anciens rapprochements sont conservés en annexe comme repères du chantier V10 ; cette passe ne prétend pas avoir recollationné intégralement ces ouvrages. Le point acquis est la différence entre les catégories de Whitehead et leur emploi dans une reconstruction deleuzienne.'
 ],
 locate:'Deleuze, cours Leibniz, 10 mars 1987, transcription anglaise pp. 6–10 ; Le Pli, chapitre VI',url:whLecture,
 q:'Pourquoi ne suffit-il pas de remplacer « monade » par « préhension » pour passer de Leibniz à Whitehead puis à Deleuze ?',
 a:'Une monade leibnizienne n’est pas une relation constitutive du devenir d’une occasion. Une préhension whiteheadienne est précisément un facteur de cette constitution. Deleuze fait travailler le déplacement de modèle, et transforme ensuite certaines notions dans sa propre pensée de l’événement.'
}
];
const whiteheadVocabulary=[
 ['Les unités du réel',[
 ['Entité actuelle','Une réalité ultime dans la métaphysique de Whitehead, définie par sa constitution concrète. Dieu a un statut exceptionnel ; les entités temporelles sont des occasions actuelles.','I, II'],
 ['Occasion actuelle','Une unité temporelle individuelle de devenir, distincte d’un événement macroscopique composé et d’une organisation durable.','I, II'],
 ['Événement','Notion à contextualiser : une occasion actuelle ou un ensemble d’occasions relève du procès, mais l’événement deleuzien n’est pas automatiquement identique à une occasion.','I, II ; Le Pli, VI'],
 ['Nexus','Ensemble d’entités actuelles liées concrètement par leurs rapports de préhension et d’objectivation ; non une actualité individuelle.','I, II'],
 ['Société','Nexus présentant un ordre commun hérité et transmis parmi ses membres ; pas nécessairement une société humaine.','II, III']]],
 ['La constitution d’une occasion',[
 ['Préhension','Facteur concret de constitution comprenant sujet en devenir, donné et forme subjective. Ne suppose pas une perception consciente.','I, II ; III, I'],
 ['Forme subjective','La manière singulière dont un donné participe au sentiment de l’occasion ; distincte du donné lui-même.','I, II ; III, I'],
 ['Préhension négative','Mode d’exclusion d’un donné de la contribution positive à la concrescence ; une relation négative, non un néant absolu.','III, I'],
 ['Concrescence','Procès interne par lequel une multiplicité de données se détermine en une occasion nouvelle.','I, II ; III, I'],
 ['Visée subjective','Orientation interne vers une détermination d’ensemble, non projet conscient nécessairement préétabli.','I, II ; III, I'],
 ['Satisfaction','Achèvement concret de la concrescence, sans connotation nécessaire de plaisir.','I, II ; III, I'],
 ['Superjet','L’occasion envisagée comme résultat accompli, en continuité conceptuelle avec le sujet en constitution.','I, II–III'],
 ['Objectivation','Mode selon lequel une actualité accomplie intervient comme donnée dans la constitution d’une autre.','I, II ; III, II'],
 ['Immortalité objective','Disponibilité objective d’une actualité achevée pour le monde ultérieur, distincte de la persistance de sa subjectivité.','I, II–III']]],
 ['Détermination et nouveauté',[
 ['Objet éternel','Potentialité pure de détermination, qui n’est pas elle-même une occasion actuelle. Ne se confond pas avec une œuvre particulière créée.','I, II'],
 ['Ingression','Mode par lequel une potentialité de détermination intervient dans une occasion concrète.','I, II'],
 ['Potentialité réelle','Potentialité pertinente relativement au monde actuel donné, distincte du domaine abstrait des potentialités pures.','I, II'],
 ['Créativité','Principe ultime du passage des multiples à une nouvelle unité actuelle ; non une entité ou un agent indépendant.','I, II']]]
];
function registerWhiteheadGloss(){
 GLOSS_CONTEXT_AUTHORS[whiteheadContext]='Whitehead';
 for(const [,terms] of whiteheadVocabulary)for(const [name,description,source] of terms){
  const sources='Procès et réalité, '+source+' — repère de lecture Atlas V11.';
  if(!GLOSS[name])GLOSS[name]={hook:description,definition:description,steps:[],connections:[],guardrail:'Définition contextuelle : ne pas assimiler aux usages voisins sans comparaison.',sources};
  addGlossContext(name,whiteheadContext,{hook:'',definition:description,sources});
 }
}
registerWhiteheadGloss();
function whTable(heads,rows){return '<table><thead><tr>'+heads.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(cell=>'<td>'+e(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function installWhiteheadCourse(c,hero){
 if(!hero)return;
 const originals=[...c.children];const nav=originals.find(n=>n.matches('nav'));
 hero.querySelector(':scope > p').textContent='Comment quelque chose de nouveau advient-il à partir du monde qui le précède ? Une lecture de la philosophie du procès, puis de sa transformation chez Deleuze.';
 const panel=document.createElement('section');panel.id='a0-whitehead-parcours';panel.className='section-card a0-course-section';
 panel.innerHTML='<h3>Parcours de lecture</h3><details id="a0-whitehead-map" class="a0-map-shell"><summary>Carte de la pensée</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],whiteheadCourse.map(ch=>[button(ch.title,'data-a0-jump="a0-wh-'+ch.k+'"','a0-map-title'),ch.problem,ch.result]))+'</div></details><details id="a0-whitehead-chapters"><summary>Les six moments</summary><div class="a0-depth-index-list">'+whiteheadCourse.map(ch=>button(ch.title,'data-a0-reader-preview="whitehead" data-a0-course-target="a0-wh-'+ch.k+'" data-a0-preview-summary="'+e(ch.preview)+'"','a0-index-question')).join('')+'</div></details><details id="a0-whitehead-commentaries"><summary>Commentaire des textes</summary><div class="a0-depth-index-list">'+whiteheadCourse.map(ch=>button(ch.detail,'data-a0-jump="a0-wh-deep-'+ch.k+'"','a0-index-question')).join('')+'</div></details><details id="a0-whitehead-glossary"><summary>Glossaire de Whitehead</summary>'+whiteheadVocabulary.map(([group,terms])=>'<section class="a0-gloss-group"><h4>'+e(group)+'</h4><div class="a0-gloss-terms">'+terms.map(([n])=>button(n,'data-a0-local-term="'+e(n)+'"','a0-gloss-term')).join('')+'</div></section>').join('')+'</details>';
 const frag=document.createDocumentFragment();
 for(const ch of whiteheadCourse){
  const sec=document.createElement('section');sec.id='a0-wh-'+ch.k;sec.className='section-card a0-course-section';sec.dataset.a0CourseSection=ch.k;
  sec.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.paragraphs.map(p=>'<p>'+p+'</p>').join('')+'</div><details class="a0-inline-chapter" id="a0-wh-deep-'+ch.k+'"><summary><h4>'+e(ch.detail)+'</h4></summary><div class="bodytext a0-course-body a0-chapter-reading">'+ch.depth.map(p=>'<p>'+p+'</p>').join('')+(ch.table?'<h4>'+e(ch.table.title)+'</h4>'+whTable(ch.table.heads,ch.table.rows.map(row=>[e(row[0]),...row.slice(1)])):'')+'<p class="source-note">'+whSource(ch.locate,ch.url)+'</p><details id="a0-wh-exercise-'+ch.k+'"><summary>Question de travail</summary><div class="bodytext"><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></div></details></div></details>';
  frag.append(sec);
 }
 installWhiteheadTextStudy(panel,frag);
 const sources=document.createElement('section');sources.id='a0-whitehead-sources';sources.className='section-card a0-source-index';
 sources.innerHTML='<h3>Textes et état de lecture</h3><div class="bodytext"><h4>Passages travaillés</h4><ul><li>'+whSource('Whitehead, Process and Reality (1929), édition corrigée Griffin et Sherburne, 1978',whPR)+' : Passages ciblés dans chacun des vingt-trois chapitres des parties I à IV (voir les index par partie) ; lecture continue de la partie V entière, pp. 337–351. Ni collation intégrale du livre ni comparaison des traductions. Les traductions des termes sont celles du guide.</li><li>'+whSource('Deleuze, cours sur Leibniz du 10 mars 1987, Purdue University',whLecture)+' : transcription anglaise, pp. 6–10. La discussion avec Isabelle Stengers présente des lacunes de transcription.</li><li>'+whSource('Deleuze, cours du 28 avril 1987, Webdeleuze','https://www.webdeleuze.com/textes/292')+' : coordonnées de l’événement (lecture ciblée).</li><li>Whitehead, <em>Procès et réalité</em>, II, VI, p. 145 et IV, I, p. 289 : expérience, auto-jouissance et passage du public au privé.</li><li>Deleuze et Guattari, <em>Qu’est-ce que la philosophie ?</em>, Minuit, 1991, p. 12 et pp. 198–201 : lecture des pages imprimées dans l’édition de travail. Comparaison en annexe.</li><li>'+whSource('Stanford Encyclopedia of Philosophy — Alfred North Whitehead',whSEP)+' : repère secondaire pour la métaphysique de Dieu.</li></ul><h4>Lectures à poursuivre</h4><p>La lecture continue des passages non encore travaillés des parties I à IV de <em>Procès et réalité</em>, la vérification des démonstrations de la partie IV, la confrontation avec l’édition française, les œuvres antérieures et ultérieures de Whitehead ; collation complète du chapitre VI du <em>Pli</em> (les cours en documentent le problème, pas chaque formulation du livre) ; autres passages de <em>Qu’est-ce que la philosophie ?</em> au-delà de l’introduction, p. 12, et de la conclusion, pp. 198–201. Le dossier est une reconstruction philosophique originale : les exemples filmiques et les rapprochements comparatifs ne sont pas des exemples attribués à Whitehead.</p></div>';
 const annex=document.createElement('details');annex.id='a0-whitehead-annexes';annex.className='a0-annexes';annex.innerHTML='<summary>Annexes</summary>';
 const families=new Map();
 function keep(node,family){
  if(!families.has(family)){const fold=document.createElement('details');fold.className='a0-annex-family';fold.innerHTML='<summary>'+e(family)+'</summary>';families.set(family,fold);annex.append(fold)}
  const h=node.querySelector('h3,h2,h4');const item=document.createElement('details');item.className='a0-annex-item';item.innerHTML='<summary><span class="a0-annex-item-title">'+e(text(h)||'Notions et dossiers liés')+'</span></summary>';node.classList.add('a0-annex-section');item.append(node);families.get(family).append(item);
 }
 const legacy=['a0-wh-event','a0-wh-prehension','a0-wh-deleuze'];
 originals.forEach(n=>{
  if(n===hero||n===nav)return;
  const heading=text(n.querySelector('h3,h2'));
  const match=heading.match(/^([123])\. (Sujet-processus|Préhension et nexus|Leibniz transformé)/);
  if(match){
   const dest=frag.querySelector('#'+legacy[Number(match[1])-1]);alias(dest,n.id,dest.id);
   const links=[...n.querySelectorAll('button.work-link,button[onclick^="go("]')];if(links.length){const sec=document.createElement('section');sec.className='section-card';sec.innerHTML='<h3>Le Pli — accès au dossier</h3>';links.forEach(b=>sec.append(b));keep(sec,'Deleuze et Whitehead')}return;
  }
  if(n.matches('.a1ped-compact')){if(n.id)alias(panel,n.id,panel.id);return}
  const family=n.id.startsWith('a1-sim-')?'Simondon et l’individuation':/a1-(pli|qlp|ao|cc)-/.test(n.id)?'Deleuze et Whitehead':'Autres raccords et index';
  keep(n,family);
 });
 c.replaceChildren(hero,panel,frag,sources,annex);if(nav)c.append(nav);
 // The old generated indices were local scroll targets, not source anchors.
 // Redirect them to representative passages without losing named reciprocal links.
 ['a0-whitehead-parcours','a0-whitehead-annexes','a0-wh-event','a0-wh-prehension','a0-wh-deleuze','a0-whitehead-annexes','a0-whitehead-glossary'].forEach((dest,i)=>{const parent=c.querySelector('#'+dest);if(!c.querySelector('#a0-section-'+i))alias(parent,'a0-section-'+i,dest)});
}

/* V11.3 — Source-specific study of Process and Reality (corrected edition, 1978).
   The five textual parts are not the six pedagogical moments of the author dossier. */
const whTextParts=[
 {id:'one',title:'I — Le schème spéculatif',pages:'3–37',status:'Passages ciblés : pp. 3–5 et 22–24',summary:'À quelles conditions une philosophie peut-elle prétendre interpréter le réel ?',units:[
  {id:'method',title:'Construire une métaphysique sans la soustraire à l’expérience',p:'I, I, pp. 3–5',pdf:30,body:[
   'Whitehead commence par définir les exigences d’un système spéculatif. La cohérence signifie que les notions fondamentales s’expliquent les unes par les autres ; la consistance logique interdit de soutenir simultanément des propositions incompatibles. Mais un système qui satisfait ces deux exigences peut encore n’avoir aucune prise sur l’expérience. Il faut donc éprouver son applicabilité et son adéquation : il doit pouvoir interpréter les expériences concrètes, et pas seulement celles qui l’arrangent.',
   'Voilà pourquoi la méthode n’est ni une simple déduction à partir d’axiomes incontestables, ni une induction qui enregistrerait seulement des observations. Le philosophe construit des hypothèses générales, les confronte à ce qu’elles rendent intelligible, puis revoit ses abstractions. Les catégories des pages 22–24 participent de ce travail : elles ne constituent pas une liste de faits empiriques déjà démontrés.'],
   q:'Une théorie parfaitement cohérente peut-elle être insuffisante ?',a:'Oui : elle pourrait être incapable de rendre compte de certaines dimensions de l’expérience. La cohérence ne dispense pas de l’épreuve du contenu.'}
 ]},
 {id:'two',title:'II — Discussions et applications',pages:'39–217',status:'Passages ciblés : ordre, continuité et pp. 168–171',summary:'Comment le monde antérieur agit-il sur ce que nous percevons ?',units:[
  {id:'perception',title:'Les deux sources perceptives et l’erreur',p:'II, VIII, §§ I–II, pp. 168–171',pdf:194,body:[
   'Lorsque je regarde une scène éclairée, je distingue des couleurs et des positions. Mais la disposition spatiale de ces qualités ne me livre pas, à elle seule, l’origine de la lumière. Whitehead distingue l’immédiateté de présentation, où certaines qualités sont localisées dans le champ présent, et l’efficacité causale, où nous éprouvons l’action du monde antérieur sur notre constitution. Cette deuxième relation est souvent moins nette du point de vue géométrique, mais elle est indispensable pour comprendre la dépendance corporelle au passé.',
   'La référence symbolique met en rapport ces registres. Les qualités sensibles peuvent servir à reconnaître ce qui agit sur nous, grâce à des correspondances entre les deux modes. Sur un plateau, un reflet visible peut ainsi me faire attribuer à tort une lumière à un projecteur plutôt qu’à une surface réfléchissante. L’erreur concerne cette interprétation, non la simple présence de la couleur. C’est une analogie pour saisir la distinction, pas une explication neuroscientifique de la vision.'],
   q:'Pourquoi les deux modes de perception ne se réduisent-ils pas à deux degrés de netteté ?',a:'Ils répondent à deux fonctions distinctes : présentation spatiale des qualités et efficacité du monde passé sur le présent. Leur articulation permet une interprétation, qui peut être fausse.'}
 ]},
 {id:'three',title:'III — La théorie des préhensions',pages:'219–280',status:'Passages ciblés : pp. 219–222, 236–250 et 267–268',summary:'Comment les données du monde deviennent-elles les facteurs d’une occasion nouvelle ?',units:[
  {id:'feeling',title:'Le sentiment : cinq facteurs, pas cinq instants',p:'III, I–II, pp. 219–222, 236–240',pdf:243,body:[
   'Le sentiment (feeling) n’est pas réservé à la vie affective humaine. Pour analyser une préhension positive, Whitehead distingue le sujet en devenir, les données initiales, leur exclusion éventuelle, le donné objectivé qui résulte de cette sélection et la forme subjective selon laquelle il est senti. Ces facteurs se déterminent mutuellement. Il serait trompeur de dessiner une chaîne de cinq événements successifs : il s’agit de l’analyse de la constitution d’une unité.',
   'Dans le sentiment physique simple, une occasion passée est le donné initial et l’occasion en formation reprend, sous une perspective déterminée, un sentiment de cette occasion passée. Il y a transmission réelle, non copie intégrale du vécu ancien. Le sentiment conceptuel a pour donné une potentialité pure de détermination ; son importance est évaluée dans la concrescence. Ce sont deux pôles de constitution, non deux substances.'],
   table:{heads:['Type de sentiment','Donné et opération'],rows:[['Physique simple','Une actualité passée à travers un de ses sentiments physiques.'],['Physique hybride','Une actualité objectivée à travers un de ses sentiments conceptuels.'],['Conceptuel','Un objet éternel évalué dans la constitution de l’occasion.']]},
   q:'Le sujet pourrait-il recevoir exactement la satisfaction passée d’un autre sujet ?',a:'Non : l’objectivation en sélectionne certains aspects et leur donne une nouvelle forme subjective.'},
  {id:'reversion',title:'La nouveauté : valuation, réversion et transmutation',p:'III, III, pp. 244–250',pdf:268,body:[
   'La quatrième catégorie d’obligation, la valuation conceptuelle, explique comment un sentiment physique suscite une contrepartie conceptuelle : une détermination reçue acquiert une importance propre dans la nouvelle occasion. La cinquième, la réversion, introduit provisoirement la possibilité de sentir une détermination différente mais liée à la première. En termes filmiques, la reprise d’une configuration de montage n’exclut pas sa variation. L’exemple ne prouve pas la cosmologie, il rend sensible la question : comment expliquer la différence sans la faire sortir du néant ?',
   'Un retournement décisif intervient p. 250. Whitehead retire à la réversion le statut de catégorie indépendante : le recours à une préhension physique hybride de Dieu permettrait de dériver la possibilité nouvelle de l’ordre des pertinences divines, sous la catégorie de valuation. La distinction reste donc instructive pour suivre la construction de l’argument, mais l’Atlas ne doit pas présenter les catégories IV et V comme deux mécanismes définitivement indépendants.',
   'La transmutation répond ensuite à une autre difficulté : comment un ensemble d’entités reliées peut-il être senti sous une caractérisation commune ? Une qualité partagée est intégrée à un sentiment du nexus. Cela rend intelligible l’appréhension d’une organisation collective sans transformer l’ensemble en une unique occasion actuelle.'],
   q:'La réversion constitue-t-elle dans le texte un principe indépendant définitif ?',a:'Non. À la p. 250, Whitehead en propose une dérivation à partir des sentiments physiques hybrides et de la valuation conceptuelle.'},
  {id:'consciousness',title:'Quand une expérience devient consciente',p:'III, V, pp. 267–268',pdf:291,body:[
   'L’expérience n’implique pas initialement la conscience. Dans les phases supérieures de la concrescence, celle-ci peut émerger grâce au contraste entre ce qui est effectivement donné et ce que présente une proposition. Je peux par exemple reconnaître une scène telle qu’elle est en la confrontant à ce qu’elle aurait pu être. La distinction entre fait et possibilité se trouve alors éprouvée. La conscience n’est pas un spectateur extérieur qui disposerait dès le départ de représentations du monde ; elle est une forme de sentiment dérivée.'],
   q:'Pourquoi cette conception n’est-elle pas celle d’une conscience constituant le réel ?',a:'La conscience émerge dans un procès qui a déjà reçu et intégré des données ; elle n’est pas le principe initial de toute expérience.'}
 ]},
 {id:'four',title:'IV — La théorie de l’extension',pages:'283–335',status:'Passages ciblés : pp. 283–286',summary:'Comment une actualité indivisible dans son devenir peut-elle comporter une extension divisible ?',units:[
  {id:'extension',title:'Deux divisions de l’occasion',p:'IV, I, §§ I–III, pp. 283–286',pdf:306,body:[
   'La division génétique analyse les phases de la concrescence. Chacune concerne l’occasion entière dans son devenir ; elles ne sont pas des fragments successifs d’un temps déjà constitué. La division coordonnée examine au contraire l’occasion achevée sous le rapport de ses régions extensives et de leurs relations. Il est alors possible d’y distinguer des composantes sans les prendre pour autant pour des actualités autonomes préexistantes.',
   'On ne peut donc pas résoudre le problème de la continuité en collant des atomes spatiaux isolés ; la continuité extensive organise la possibilité des relations entre les actualités. La division coordonnée ne réfute pas l’unité génétique. Ce point invite à une comparaison précise avec la durée bergsonienne, sans assimiler le continuum extensif de Whitehead à la multiplicité qualitative de Bergson.'],
   q:'Diviser une occasion dans l’étendue revient-il à décomposer sa naissance en plusieurs naissances ?',a:'Non. L’analyse extensive concerne la structure de l’occasion achevée ; l’analyse génétique porte sur sa constitution comme unité.'}
 ]},
 {id:'five',title:'V — L’interprétation finale',pages:'337–351',status:'Lecture continue de la partie entière (15 pages)',summary:'Que devient la valeur de ce qui a été créé lorsque le devenir l’emporte ?',units:[
  {id:'opposites',title:'Chapitre I — Les oppositions idéales',p:'V, I, §§ I–IV, pp. 337–341',pdf:358,body:[
   'Whitehead revient aux tensions que toute métaphysique de l’expérience doit accueillir : permanence et changement, ordre et nouveauté, joie et souffrance. L’ordre ne s’oppose pas nécessairement à l’invention. La pratique d’un art exige la transmission de techniques ; devenue entièrement rigide, cette transmission peut aussi tuer l’invention qu’elle rendait possible. Le devenir ne se réduit ni à la conservation des mêmes formes ni à l’apologie du changement pour lui-même.',
   'Une difficulté demeure. Une occasion achevée survit comme donnée pour les autres, mais cette disponibilité ne conserve pas toute son immédiateté subjective. Il y a une perte réelle. La question religieuse apparaît à partir de cette difficulté métaphysique : est-il concevable qu’une valeur créée soit conservée autrement que par les effets partiels qu’elle laisse dans les occasions ultérieures ?'],
   q:'Pourquoi le problème de la permanence précède-t-il ici le problème de Dieu ?',a:'Parce que l’objectivation explique une transmission sélective, mais ne suffit pas à établir une conservation complète de la valeur vécue.'},
  {id:'god',title:'Chapitre II — Dieu et le monde : pertinence et réception',p:'V, II, §§ I–IV, pp. 342–346',pdf:363,body:[
   'Whitehead critique plusieurs images de Dieu qui le soustraient aux principes métaphysiques appliqués au monde, par exemple celle d’un souverain coercitif. Il ne prétend pas démontrer l’existence de Dieu : il propose explicitement une hypothèse spéculative (p. 343), dans un dialogue avec Hume. Cette qualification est essentielle pour comprendre la portée de son argument.',
   'La nature primordiale désigne l’évaluation de l’ensemble des objets éternels : elle ordonne la pertinence des possibilités. Elle n’est pas un épisode chronologiquement antérieur à la création du monde. Considérée isolément, cette nature conceptuelle n’épuise pas l’actualité divine. Elle rend intelligible l’orientation initiale d’une occasion vers une détermination réalisable, sans écrire d’avance sa décision propre.',
   'La nature conséquente désigne la réception du monde effectif et l’intégration de ses expériences. Dans l’occasion temporelle, les données physiques ouvrent la concrescence ; dans la description de Dieu, c’est la valuation conceptuelle primordiale qui est logiquement première. Ces deux natures ne sont ni deux dieux ni deux substances. Leur distinction évite de confondre le devenir du monde avec l’exécution du plan d’un Dieu extérieur.'],
   q:'La visée initiale détermine-t-elle entièrement l’occasion ?',a:'Non. Elle fournit une orientation de pertinence, qui se transforme dans la constitution propre de l’occasion.'},
  {id:'immortality',title:'Permanence, flux et perte : les antithèses',p:'V, II, §§ V–VI, pp. 346–350',pdf:367,body:[
   'L’immortalité objective des occasions temporelles signifie qu’elles ont acquis une détermination qui pourra être reprise dans d’autres devenirs. Elle n’assure pas le maintien de leur totalité vécue. Whitehead introduit une autre forme de permanence à travers la nature conséquente de Dieu : la valeur de l’événement y serait intégrée sans la réduction propre à sa transmission ordinaire. C’est la réponse spéculative qu’il propose au problème de la perte, non une constatation empirique.',
   'Les six antithèses de la p. 348 expriment des relations réciproques. On peut notamment dire que Dieu participe à la création du monde par l’ordre des pertinences, et que le monde participe à la constitution de Dieu par ce qu’il lui apporte effectivement. Les deux affirmations ne disent pas la même chose du mot créer. La réciprocité n’abolit donc pas la distinction entre la fonction primordiale et la réception conséquente.',
   'Cela diffère du Dieu leibnizien qui choisit un monde compossible et de la coexistence virtuelle du passé chez Bergson. La valeur de cette comparaison est de préserver le problème propre de chacun. Elle n’autorise pas davantage à conclure que toute souffrance serait nécessaire ou justifiée par sa possible intégration. C’est précisément une difficulté que la proposition whiteheadienne laisse ouverte à la critique.'],
   q:'Pourquoi l’accueil de la souffrance dans la nature conséquente ne constitue-t-il pas une justification de la souffrance ?',a:'Conserver ou transformer la valeur d’un événement ne démontre ni sa nécessité morale ni la légitimité de ce qui l’a causé.'},
  {id:'four-phases',title:'Le retour de la création : les quatre phases',p:'V, II, § VII, pp. 350–351',pdf:371,body:[
   'Le dernier mouvement du livre élargit la question de la créativité. L’orientation primordiale ne suffit pas : le monde actualise des possibilités dans des occasions singulières, ces actualités sont ensuite accueillies dans la nature conséquente de Dieu, et cette réalité ainsi enrichie devient à son tour pertinente pour les nouveaux devenirs temporels. La quatrième phase est donc essentielle : le rapport de Dieu au monde ne se limite pas à une conservation finale sans effet sur la création.',
   'Ces quatre dimensions ne constituent pas quatre instants successifs d’une histoire cosmique. Elles décrivent des fonctions de la création et de leur dépendance mutuelle. La fin de l’ouvrage répond ainsi à une question que la théorie des préhensions avait rendue difficile : comment une nouvelle expérience peut-elle recevoir le passé et les possibilités tout en contribuant véritablement à ce que le monde devient ?'],
   table:{heads:['Phase','Fonction dans la création'],rows:[['Origination conceptuelle','Ordre primordial des possibilités et de leur pertinence.'],['Actualisation physique','Les occasions temporelles se déterminent dans leur singularité.'],['Unité accomplie','Les actualités sont accueillies et intégrées dans la nature conséquente.'],['Retour au monde','La réalité intégrée devient à son tour pertinente pour les nouvelles occasions.']]},
   q:'Pourquoi la quatrième phase interdit-elle de comprendre le Dieu de Whitehead comme une simple archive du monde ?',a:'Parce que la réalité accueillie dans la nature conséquente entre à son tour en relation avec le devenir temporel selon sa pertinence.'}
 ]}
];
/* V11.4 — Detailed source readings for Parts I–IV. Units remain in printed-page order.
   These are selected arguments, not a claim of exhaustive reading of the book. */
const wh114={
 one:[
 {id:'abstraction',title:'La philosophie à l’épreuve de ses abstractions',p:'I, I, §§ II–III, pp. 7–9',pdf:34,body:[
 'On peut décrire une séquence de cinéma à partir du métrage, des positions des corps et du nombre de plans. Ces informations peuvent être exactes. L’erreur commence si l’on prétend qu’elles épuisent la séquence : le rythme éprouvé, les relations dramatiques et les effets encore inaperçus ne disparaissent pas parce que la description les a laissés de côté. Whitehead appelle erreur de la concrétude mal placée le fait de confondre une abstraction méthodiquement obtenue avec la réalité concrète dont elle provient.',
 'L’objection à Spinoza, p. 7, vise précisément le statut métaphysique que Whitehead attribue à la logique de la substance et des modes. Il revendique une proximité avec ce système, mais refuse que les existences particulières soient des réalités d’un rang inférieur à l’ultime. Le passage à la concrescence doit permettre de saisir leur solidarité sans les faire dériver d’une substance unique plus réelle qu’elles. Cette caractérisation de Spinoza appartient à Whitehead ; elle ne remplace pas l’examen de l’Éthique.',
 'La méthode conduit à trois issues possibles : la rencontre concluante avec l’expérience ; l’accord approximatif, qui oblige à réexaminer l’observation autant que la théorie ; le désaccord fondamental, qui force à limiter ou réorganiser le système. Un système philosophique n’est donc pas protégé par le seul fait que ses notions sont initialement définies. C’est leur pouvoir d’élucidation qui doit être éprouvé.'],
 q:'Pourquoi la critique d’une abstraction ne revient-elle pas à nier sa validité ?',a:'Parce qu’elle peut être exacte dans son domaine. Ce qui est contesté est son extension illégitime à toute la réalité concrète.'},
 {id:'category-system',title:'Comment lire les catégories : des types d’existence aux conditions du devenir',p:'I, II, §§ II–IV, pp. 21–28',pdf:48,body:[
 'Il faut distinguer quatre problèmes dans le tableau catégorial. Le premier est celui de l’ultime : la créativité, le multiple et l’un expriment le fait qu’une multiplicité de données peut acquérir une unité nouvelle, laquelle s’ajoute à son tour au monde. Le second concerne les types d’entités dont cette constitution requiert l’analyse. Les huit catégories d’existence ne désignent pas huit espèces de substances : aux entités actuelles et objets éternels s’ajoutent les préhensions, nexus, formes subjectives, propositions, multiplicités et contrastes.',
 'Le troisième problème est celui de l’explication : les vingt-sept catégories explicitent les rapports qui rendent possible cette constitution. Trois d’entre elles structurent toute la lecture. Selon le principe de relativité (IV), être signifie pouvoir participer à un devenir. Selon le principe de procès (IX), ce qu’est une actualité dépend de la manière dont elle devient. Selon le principe ontologique (XVIII), la raison d’une détermination doit être recherchée dans des actualités, y compris dans la visée propre du sujet en constitution. Ce dernier principe relie causalité efficiente et causalité finale, non pas deux événements extérieurs qui se succèdent, mais deux dimensions de l’explication.',
 'Reste le quatrième problème : quelles contraintes doivent être satisfaites pour qu’une multiplicité de sentiments constitue effectivement une seule occasion ? Les neuf obligations du schème initial ne sont pas neuf moments chronologiques. La cinquième est explicitement révisée p. 250, comme le montre la partie III. L’intérêt est de comprendre ce que chaque condition empêche ou explique, et non de réciter une nomenclature.'],
 table:{heads:['Obligation','Problème résolu'],rows:[['I. Unité subjective','Les sentiments d’une phase inachevée relèvent déjà de la même unité en formation.'],['II. Identité objective','Un élément ne doit pas recevoir deux fonctions incompatibles dans la satisfaction.'],['III. Diversité objective','Des données distinctes ne peuvent être confondues dans une identité absolue de fonction.'],['IV. Valuation conceptuelle','Un sentiment physique est corrélé à un sentiment de la détermination qu’il exemplifie.'],['V. Réversion conceptuelle','La formulation initiale introduit une variation pertinente ; son indépendance est abandonnée p. 250.'],['VI. Transmutation','Des sentiments de membres d’un nexus permettent de sentir ce nexus sous une forme commune.'],['VII. Harmonie subjective','Les valuations s’ajustent en fonction des contrastes compatibles avec la visée.'],['VIII. Intensité subjective','La constitution concerne l’intensité présente et celle des devenirs futurs pertinents.'],['IX. Liberté et détermination','Une occasion décide de son unité à partir de conditions qu’elle ne choisit pas entièrement.']]},
 q:'Si le monde antérieur fournit toutes les données d’une occasion, pourquoi celle-ci n’est-elle pas déjà achevée ?',a:'Les données conditionnent la concrescence sans déterminer à elles seules la forme subjective et la synthèse finale de tous leurs rapports.'},
 {id:'appetition',title:'L’appétition : le futur au cœur du présent',p:'I, III, §§ I–II, pp. 31–35',pdf:58,body:[
 'La soif ne se réduit pas au fait physique d’un manque ni à la représentation intellectuelle de l’eau. Whitehead la prend comme un cas où une expérience physique est combinée avec l’évaluation de sa transformation possible. L’appétition désigne cette orientation vers la réalisation d’une possibilité. Elle n’implique ni réflexion consciente ni désir humain dans toute occasion : ces cas servent à comprendre une fonction métaphysique beaucoup plus générale.',
 'À la p. 33 Whitehead examine explicitement le rapprochement avec l’intuition de Bergson. Il pense celle-ci comme une intégration de la réception physique et de sa composante conceptuelle, apparentée à ce qu’il appellera une finalité physique. Mais il estime qu’une telle notion ne rend pas suffisamment explicite la forme subjective, émotionnelle et orientée, de la préhension. Il s’agit d’une traduction critique proposée par Whitehead, non de la définition bergsonienne de l’intuition comme méthode.',
 'La pertinence des possibilités pose en outre la question de leur ordre. Le recours à la nature primordiale de Dieu apparaît dès ce chapitre parce que les possibilités irréalisées ne peuvent, selon le principe ontologique, expliquer à elles seules leur efficacité. Ce problème commande le développement ultérieur sur la réversion et conduit à l’interprétation finale.'],
 q:'En quoi l’appétition se distingue-t-elle d’une prédiction ?',a:'Elle donne une orientation à la constitution présente et à sa continuation possible ; elle n’annonce pas un fait futur déjà réalisé.'}
 ],
 two:[
 {id:'fact-form',title:'Pourquoi le fait ne se déduit pas de la forme',p:'II, I, §§ I–II, pp. 39–42',pdf:65,body:[
 'Lorsqu’il reprend Platon, Whitehead ne cherche pas à faire de l’histoire de la philosophie un système unanime. Il réarticule la participation des actualités temporelles à des formes de détermination possibles. Une forme n’est jamais, à elle seule, une raison suffisante pour qu’un événement se produise : encore faut-il comprendre comment cette possibilité devient pertinente dans une situation réelle.',
 'Le principe ontologique introduit précisément cette exigence. La détermination d’un devenir doit renvoyer à des actualités réelles, et même une exclusion de possibilités participe à la forme subjective obtenue. La préhension négative n’est donc pas une relation manquante : l’exclusion a sa place dans l’organisation de l’expérience. Le chapitre rappelle également que la recherche rationnelle suppose des données qu’une théorie ne peut simplement abolir. Le monde n’est pas intégralement déductible de sa description abstraite.'],
 q:'Une possibilité pure constitue-t-elle déjà un événement ?',a:'Non. Elle peut entrer dans une actualité, mais ne se confond ni avec son efficacité actuelle ni avec son devenir concret.'},
 {id:'continuum',title:'Le continu comme possibilité réelle, l’actuel comme unité',p:'II, II, §§ I–II, pp. 61–66',pdf:87,body:[
 'Pourquoi la pièce où je me trouve semble-t-elle continue alors que sa constitution relève, chez Whitehead, d’une pluralité d’occasions ? Parce qu’il faut distinguer l’extension perçue, qui se prête à d’innombrables divisions possibles, et la détermination effective du monde en occasions actuelles. Une occasion n’est pas un point ou un bloc homogène : elle est une unité génétique, qui peut faire l’objet d’analyses extensives sans être une collection de nouvelles occasions simultanées.',
 'Le continuum extensif ordonne des possibilités réelles de coexistence et de rapports entre régions. Il n’est ni un espace vide précédant le monde, ni une substance indépendante dans laquelle les événements viendraient se poser. Il comprend à son niveau général des rapports de partie, de recouvrement et de contact ; la mesure, les dimensions et les structures particulières de notre époque cosmique nécessitent des conditions supplémentaires.',
 'Dès lors, le passé effectif d’une occasion n’est pas le passé universel d’une horloge absolue. Whitehead relie sa conception de la contemporanéité à la relativité : deux occasions contemporaines ne font pas partie du monde déjà achevé de l’autre. Cela ne démontre ni sa cosmologie ni une théorie physique concurrente. La différence avec Bergson est également décisive : la continuité de la durée vécue n’est pas ce système de possibilités extensives.'],
 q:'Le continuum est-il une totalité d’occasions déjà existantes ?',a:'Non : il ordonne des relations et des divisions possibles que les actualités déterminent effectivement.'},
 {id:'order',title:'L’ordre ne se confond pas avec ce qui est donné',p:'II, III, §§ I–II, pp. 83–89',pdf:109,body:[
 'Une situation peut fournir énormément de données sans offrir de véritable prise pour les intégrer. Whitehead distingue l’ordre de la seule présence de conditions : un ordre constitue un arrangement grâce auquel des différences peuvent contribuer ensemble à l’intensité de nouvelles expériences. Il ne faut donc pas supposer qu’un ordre universel s’impose comme modèle extérieur à tout devenir.',
 'Ainsi, dans un montage, des images dissemblables peuvent produire un rapport qui intensifie leur puissance réciproque ; d’autres rapprochements restent incompatibles avec la forme en train de naître. La décision sélectionne une manière de sentir les conditions reçues. Ce que Whitehead appelle causa sui de l’occasion est cette autodétermination relative, pas la production de soi sans passé ni conditions.',
 'Le texte reprend l’exemple humien de la nuance de bleu manquante (pp. 86–87) pour montrer qu’une variation peut être pertinente sans avoir été auparavant éprouvée sous cette forme précise. Whitehead refuse de la traiter comme une simple anomalie marginale. La partie III donnera une explication plus fondamentale de cette possibilité : la réversion ne constitue finalement pas une obligation autonome.'],
 q:'L’ordre d’un monde impose-t-il à chaque occasion exactement ce qu’elle fera ?',a:'Non. Il configure la pertinence des données et des variations possibles ; la manière dont elles sont intégrées relève de cette occasion.'},
 {id:'society-life',title:'Sociétés, milieu et invention des vivants',p:'II, III, §§ VI–IX, pp. 100–104',pdf:126,body:[
 'Une société whiteheadienne ne désigne pas nécessairement une association humaine. Elle est un nexus dont une caractéristique commune se transmet entre ses occasions. Cette définition permet de comprendre comment des structures durent sans postuler un substrat qui se conserverait absolument identique. Un objet durable possédant un ordre personnel est un cas particulier, et non la définition de toute société.',
 'Les sociétés complexes affrontent un problème : la spécialisation peut rendre une organisation extrêmement riche, mais aussi très fragile lorsque son milieu varie. Whitehead distingue deux réponses. La première neutralise certains détails perturbateurs en sentant des ensembles sous une caractérisation commune ; la seconde invente des réponses conceptuelles ajustées aux conditions nouvelles. Celles-ci peuvent échouer. La vie suppose, dans cette spéculation, une importance accrue de l’originalité des occasions ; elle ne réside pas dans une substance vitale indépendante.',
 'La vie d’une société est elle-même dérivée de celle de ses occasions. Whitehead postule dans les organismes un entrelacement de structures relativement stables et de nexus dont l’originalité ne se laisse pas définir par la simple transmission d’une même forme. Il présente explicitement ces hypothèses comme conjecturales. Le rapprochement avec Simondon est fécond sur la relation individu–milieu, mais n’autorise pas à identifier le champ préindividuel avec une société de préhensions.'],
 q:'Pourquoi une organisation très spécialisée peut-elle devenir moins stable ?',a:'Sa persistance dépend plus fortement de certaines conditions du milieu. La capacité de transformer sa réponse peut être décisive lorsque ces conditions changent.'},
 {id:'environment',title:'La profondeur de l’expérience : largeur, concentration et contraste',p:'II, IV, §§ I–II, pp. 110–113',pdf:136,body:[
 'Le milieu fournit et limite les conditions du devenir. Mais une expérience n’est pas d’autant plus intense qu’elle intègre un plus grand nombre de différences. Si les différences ne peuvent être coordonnées, elles se neutralisent ; inversement, si tout se confond dans une uniformité indistincte, la discrimination s’appauvrit. La profondeur résulte d’une combinaison entre concentration et ampleur, selon le niveau auquel les contrastes peuvent être intégrés.',
 'Imaginons une scène sonore : la multiplication de sons sans rapport peut étouffer le geste principal ; l’élimination de tous les sons d’arrière-plan peut aussi retirer sa profondeur à la scène. Un agencement réussi laisse certains détails dans un fond relativement indistinct tout en donnant de la force aux différences pertinentes. Cette analogie fait comprendre pourquoi l’exclusion et le vague ne sont pas nécessairement des défauts.',
 'Whitehead propose ici une critique du sentiment pur à la place qu’occupait, chez Kant, la critique de la raison pure. Il ne veut pas expliquer l’unité de l’expérience uniquement à partir d’opérations intellectuelles supérieures : les conditions et une partie de leurs connexions sont déjà fournies par le monde.'],
 table:{heads:['Configuration','Conséquence'],rows:[['Différenciation sans coordination','Les contributions peuvent se neutraliser : trivialité.'],['Excès d’identification','Les détails deviennent peu discernables : vague.'],['Concentration pertinente','Certaines intensités se renforcent.'],['Contrastes coordonnés','La richesse de l’ensemble peut approfondir les intensités singulières.']]},
 q:'Le vague est-il toujours l’ennemi d’une expérience riche ?',a:'Non. En reléguant certains détails, il peut laisser une unité de fond soutenir la discrimination et les contrastes au premier plan.'},
 {id:'locke-hume',title:'De la collection d’impressions à une expérience réellement liée',p:'II, V, § I, pp. 130–133',pdf:156,body:[
 'Whitehead reconnaît une force à l’empirisme de Hume : il exige que les idées soient rapportées à leur origine dans l’expérience. Il conteste cependant la suffisance de la collection de perceptions pour expliquer leur unité. La multiplicité d’éléments, la forme de leur composition et ce qui produit effectivement cette composition ne sont pas la même chose.',
 'Dans une suite sonore, disposer des mêmes sons ne suffit pas à produire la même mélodie. La différence de composition ne se trouve pas comme un son de plus auquel on pourrait ajouter encore une relation. Whitehead recherche donc les opérations réelles qui constituent l’unité de l’expérience. La liberté imaginative reste conditionnée par un monde donné, mais la reproduction exacte d’impressions simples ne suffit pas à élucider la nouveauté.',
 'Cette reprise engage l’ensemble de la lecture de Hume dans Atlas 1. Deleuze s’interroge sur la constitution du sujet à partir de la pratique de l’esprit et de ses principes ; Whitehead généralise la constitution relationnelle à toutes les occasions actuelles. Leur critique de la substance ne conduit pas à une théorie identique de l’association.'],
 q:'Une collection de perceptions suffit-elle à rendre compte de l’expérience qui les unit ?',a:'Non : il faut encore expliquer la manière de les composer et l’efficacité réelle de cette composition.'},
 {id:'kant-subject',title:'Renverser le trajet kantien sans effacer le sujet',p:'II, VI–VII, pp. 155–158, 165–167',pdf:181,body:[
 'Whitehead reconnaît à Kant d’avoir posé avec force le caractère constructif de l’expérience. Mais il inverse, dans sa propre reconstruction de Kant, le sens de cette constitution : il part de l’objectivité du monde qui se donne, pour expliquer la formation d’une expérience subjective. Ce renversement ne signifie pas que le sujet devient passif ; au contraire, le sujet est l’unité qui se constitue en transformant les données.',
 'Il distingue le principe subjectiviste classique, qui réduit les données aux universaux, du principe sensationnaliste, qui suppose une réception initiale sans forme subjective. Le premier rend problématique la connaissance des actualités étrangères au sujet ; le second élimine la manière dont une donnée est sentie. Whitehead refuse les deux sous cette forme, mais conserve un principe subjectiviste réformé : les êtres doivent pouvoir être analysés dans leurs relations constitutives à l’expérience d’actualités.',
 'Le sujet n’est donc ni une substance sans relations ni une boîte contenant toutes les choses connues. Il est l’aspect en formation d’une occasion. La référence à l’expérience conserve la leçon empiriste ; la portée cosmologique de la notion d’expérience déplace le problème transcendantal. Il s’agit de la lecture critique que Whitehead fait de Kant, et non d’un résumé exhaustif de la Critique.'],
 q:'Pourquoi le principe subjectiviste réformé n’implique-t-il pas que le monde soit fabriqué par une conscience humaine ?',a:'L’expérience dont il est ici question concerne toutes les occasions ; le sujet actuel se forme à partir de données effectives qui ne dépendent pas de son existence préalable.'},
 {id:'proposition',title:'Ce que les propositions font avant d’être jugées',p:'II, IX, § I, pp. 184–188',pdf:210,body:[
 'Dans une fiction, une situation impossible ou contraire au fait peut produire une expérience très riche. Whitehead en tire une objection contre les théories qui n’accordent aux propositions qu’une fonction de jugement vrai ou faux. Une proposition associe des actualités déterminées à une manière possible de les caractériser. Elle peut être sentie comme une possibilité pertinente, rejetée, attendue, imaginée ou crainte avant d’être jugée.',
 'L’objet éternel ne précise aucune actualité singulière ; la proposition rapporte au contraire une forme potentielle à des sujets logiques donnés. Elle n’est pas davantage un énoncé verbal : différentes formulations peuvent rendre pertinente la même proposition, et la fiction peut neutraliser l’incitation ordinaire à croire immédiatement ce qu’elle présente.',
 'Voilà ce que la proposition apporte à l’analyse de la créativité : une possibilité non conforme aux faits est capable de modifier la manière dont ils sont sentis et la manière dont l’avenir se prépare. Le faux reste faux au regard du fait ; sa fécondité ne justifie nullement de le présenter comme vrai. La comparaison avec Logique du sens doit conserver la différence entre cet opérateur du procès et la théorie deleuzienne de l’événement incorporel.'],
 q:'Une proposition fausse est-elle nécessairement inutile ?',a:'Non, elle peut nourrir l’imagination ou rendre pertinente une possibilité nouvelle. Cela ne change pas sa valeur de vérité relativement aux faits.'},
 {id:'process',title:'Deux procès : la transition entre occasions et la concrescence',p:'II, X, §§ I–V, pp. 208–215',pdf:234,body:[
 'Whitehead refuse de choisir entre une ontologie de la permanence immobile et une philosophie ne retenant que le flux. Il reconnaît (p. 209) la portée de la critique bergsonienne de la spatialisation, mais ne partage pas l’idée que l’intelligence y soit nécessairement enfermée. D’où une autre analyse : distinguer la naissance d’une unité nouvelle du passage entre les unités accomplies.',
 'La transition macroscopique transmet les actualités achevées comme conditions pour d’autres actualités. La concrescence microscopique transforme des conditions en une détermination singulière, par réception puis supplémentation et intégration. Le terme microscopique décrit ici un niveau métaphysique d’analyse ; il ne signifie pas une succession d’événements mesurable avec une horloge plus fine. La seconde phase peut comprendre une supplémentation esthétique et, dans certaines expériences, une dimension intellectuelle ; la conscience ne se trouve pas au départ de tout procès.',
 'Une occasion est achevée quant à sa constitution lorsqu’elle atteint sa satisfaction, mais reste ouverte au sens de sa pertinence pour le monde qui suivra. Elle ne continue pas à éprouver ce futur sous la forme de la même subjectivité temporelle. Sa détermination est désormais disponible pour des devenirs dont les résultats ne sont pas entièrement décidés. Cette distinction prépare la question de la perte examinée dans la partie V.'],
 table:{heads:['Procès','Ce qui se transforme','Type de relation'],rows:[['Transition macroscopique','Des actualités accomplies deviennent les conditions réelles d’autres occasions.','Causalité efficiente / transmission'],['Concrescence microscopique','Des données et des possibilités acquièrent une unité déterminée.','Causalité finale / constitution']]},
 q:'Si une occasion est achevée, en quel sens reste-t-elle impliquée dans la création ?',a:'Elle ne poursuit pas sa subjectivité immédiate ; elle participe comme donnée objectivée aux devenirs qui lui succèdent.'}
 ],
 three:[
 {id:'propositional-genesis',title:'Comment une proposition se forme dans le sentiment',p:'III, IV, §§ I–III, pp. 256–261',pdf:280,body:[
 'Le chapitre IV donne un mécanisme à ce que la partie II présentait comme une fonction de la proposition. Un sentiment physique indique les entités qui seront les sujets logiques ; une reconnaissance physique donne une base à la formation conceptuelle d’un prédicat. Le sentiment prédicatif peut dériver de cette base avec ou sans variation. L’intégration du sentiment indicatif et du sentiment prédicatif engendre alors le sentiment propositionnel.',
 'Cette intégration accomplit une double abstraction. Les sujets logiques ne sont plus sentis selon toutes leurs caractérisations effectives mais selon ce qui permet de les indiquer. Le prédicat, qui était une détermination possible pour une actualité quelconque, est maintenant rapporté à ces sujets particuliers. Il en résulte une proposition dont la vérité ne se lit pas en elle seule : il faut revenir aux actualités déterminées. L’ensemble n’implique pas que le sujet prononce des mots ou ait déjà conscience du contraste entre proposition et fait.'],
 table:{heads:['Fonction','Apport à la constitution'],rows:[['Sentiment indicatif','Fournit les actualités désignées comme sujets logiques.'],['Reconnaissance physique','Fournit la base concrète d’une forme prédicative.'],['Sentiment prédicatif','Fait intervenir la détermination possible à attribuer aux sujets.'],['Intégration propositionnelle','Restreint la possibilité à ces sujets logiques, sans exiger déjà un jugement.']]},
 q:'Pourquoi le prédicat d’une proposition n’est-il pas simplement un objet éternel envisagé seul ?',a:'Il conserve son statut de détermination possible, mais se trouve rapporté aux sujets logiques précis fournis par la réception physique.'},
 {id:'imagination',title:'Percevoir, imaginer et se tromper',p:'III, IV, §§ IV–V, pp. 261–264',pdf:285,body:[
 'Dans le cas perceptif, le sentiment qui indique les sujets logiques et la reconnaissance physique servant de base au prédicat sont le même sentiment. Dans le cas imaginatif, ils sont distincts : une forme reçue d’ailleurs peut être rapportée à la situation présente. Ce n’est pas une opposition absolue, mais une gradation selon la proximité des bases physiques.',
 'Le sentiment perceptif direct et authentique, défini par Whitehead à partir de son mode de genèse, donne une proposition vraie. Dans d’autres cas, une détermination conceptuelle peut être transmuée en caractérisation physique supposée, ou la variation introduite par le sujet peut déformer la réalité donnée. Réciproquement, une proposition imaginée peut être vraie. Il faut donc distinguer la provenance du sentiment propositionnel et sa valeur de vérité.',
 'Le chapitre IV conclut que la recherche de la vérité requiert une critique de l’origine des sentiments, même physiques. C’est ce qui relie ici l’ontologie de l’expérience à l’épistémologie : ne pas se fier à la seule impression de réalité ni confondre la force d’une proposition avec la démonstration de son exactitude.'],
 q:'Une proposition imaginée est-elle nécessairement fausse ?',a:'Non. Son mode d’origine ne décide pas à lui seul de sa vérité ; celle-ci dépend des sujets et de leurs relations effectives.'},
 {id:'judgment',title:'Le jugement et la possibilité de suspendre son assentiment',p:'III, V, §§ III–VI, pp. 268–271',pdf:292,body:[
 'Une croyance fortement éprouvée n’a pas nécessairement une meilleure justification objective. Whitehead reprend et nuance Locke : la certitude immédiate, le souvenir d’une intuition et le témoignage verbal de cette intuition n’ont pas la même garantie. Au moment où l’on compare une proposition avec un nexus actuellement senti, trois attitudes peuvent se dégager.',
 'L’affirmation tient à l’identité de la configuration effectivement objectivée avec le prédicat ; la négation à une différence incompatible ; la suspension à une différence qui n’est pas incompatible et ne suffit donc pas à établir ce que le nexus exemplifie réellement. La suspension ne veut pas dire que la proposition n’a en elle-même aucune vérité : elle qualifie la situation de celui qui juge.',
 'Pour vérifier une perception, Whitehead évoque la vivacité du sentiment, l’analyse de son origine et la conformité ultérieure de l’expérience aux attentes. Il précise que les premiers critères ne sont pas infaillibles. Les trois modalités de jugement rendent ainsi intelligible une prudence épistémique sans réduire toutes les expériences à de simples opinions.'],
 q:'En quoi la suspension du jugement diffère-t-elle du refus d’une proposition ?',a:'Dans la négation, la proposition est sentie comme incompatible avec le fait ; dans la suspension, les données ne permettent pas d’établir une telle incompatibilité ou une identité.'}
 ],
 four:[
 {id:'connection',title:'Repartir des régions et construire le point',p:'IV, II, §§ I–III, pp. 294–299',pdf:317,body:[
 'Whitehead reprend à Theodore de Laguna l’idée de commencer par la connexion extensive, plutôt que par une étendue primitivement composée de points. Il distingue la connexion, la connexion médiate par une troisième région, l’inclusion, le recouvrement et le contact externe. La connexion est symétrique, mais pas transitive : deux régions reliées à une même troisième ne sont pas nécessairement directement reliées entre elles.',
 'Les points et les lignes doivent alors être construits, non présupposés. Whitehead considère des ensembles abstractifs de régions emboîtées sans région commune qui constituerait un dernier membre de la descente. Deux ensembles convergeant de façon équivalente déterminent un même élément géométrique : le point est défini par l’absence d’un élément géométrique incident possédant une convergence plus fine. Un dessin de cercles se resserrant aide à se représenter la procédure mais suppose déjà une géométrie ; il ne prouve pas les définitions.',
 'Ce déplacement fait comprendre pourquoi l’atomisme de l’actualité ne réduit pas le monde à une juxtaposition de points. Les régions et leurs relations sont premières dans cet appareil géométrique. Il s’agit d’une présentation de la stratégie formelle, pas d’une vérification de chacun des postulats.'],
 table:{heads:['Relation','Ce qu’elle précise'],rows:[['Connexion','Relation symétrique de deux régions ; elle n’est pas transitive.'],['Inclusion','Une région est partie d’une autre, suivant leurs relations de connexion.'],['Recouvrement','Deux régions ont une région incluse commune.'],['Connexion externe','Les régions sont connectées sans se recouvrir.'],['Ensemble abstractif','Régions emboîtées sans ultime région commune ; la convergence sert à définir des éléments géométriques.']]},
 q:'Pourquoi un point géométrique n’est-il pas ici une occasion actuelle élémentaire ?',a:'Le point est construit par abstraction à partir de régions ; l’occasion est une unité concrète de devenir.'},
 {id:'straight',title:'Pourquoi la ligne droite ne doit pas présupposer la mesure',p:'IV, III, §§ I–III, pp. 302–306',pdf:325,body:[
 'La critique de la définition euclidienne de la droite n’a pas pour objectif de récuser la géométrie. Whitehead veut éviter de définir la ligne droite par la plus petite distance alors que la mesure suppose déjà un ordre géométrique. Il sélectionne une classe de régions, dite ovate, selon des conditions concernant notamment intersections et convergence. Les éléments géométriques définis relativement à cette classe permettent de construire le segment droit entre deux points.',
 'La dimensionalité et la rectitude sont ainsi relatives à la structure extensive considérée. Whitehead reconnaît ne pas avoir démontré l’unicité de la classe ovate ; son argument n’en a pas besoin pour sélectionner une structure pertinente. Ce passage ne doit pas être lu comme une preuve accomplie de la géométrie physique moderne : il appartient à son propre programme philosophico-mathématique.'],
 q:'Pourquoi faut-il éviter de définir la droite comme le chemin le plus court dans cette construction ?',a:'Parce que l’argument veut établir les relations géométriques dont la mesure de la longueur dépend, et non les supposer déjà métriques.'},
 {id:'strain',title:'Les strains : faire entrer la géométrie dans l’expérience',p:'IV, IV, §§ I–II, pp. 310–312',pdf:333,body:[
 'Le mot strain reçoit un sens technique : un sentiment dont les données impliquent des lieux géométriques droits et plats. Il ne faut pas le traduire immédiatement par tension psychologique ou force mécanique. Une base géométrique locale, le siège, détermine des relations étendues qui peuvent devenir pertinentes dans la présentation de qualités sensibles à une région.',
 'Whitehead fait intervenir l’efficacité du corps passé dans la perception : à partir des sentiments transmis et de leur intégration, une qualité peut se présenter à distance. Cette relation ne suppose pas que l’acte de percevoir reproduise immédiatement la constitution de ce qui se situe à cet endroit. Les analyses de la référence symbolique et de la transmutation prennent ainsi une dimension géométrique.',
 'L’explication est une construction spéculative du système de 1929, et non une physiologie contemporaine vérifiée. Elle est particulièrement révélatrice du problème qui intéresse Whitehead : comprendre comment la dépendance corporelle, les formes géométriques et la qualité éprouvée appartiennent à un même monde.'],
 q:'Pourquoi l’analyse des strains intervient-elle après celle des formes géométriques ?',a:'Elle demande comment ces formes peuvent régler les rapports constitutifs de sentiments effectifs, plutôt que rester des relations purement formelles.'},
 {id:'measurement',title:'Mesurer suppose de la permanence, pas une réalité toute métrique',p:'IV, V, §§ I–IV, pp. 322–329',pdf:345,body:[
 'Whitehead distingue une durée, ensemble maximal d’occasions mutuellement contemporaines, et le lieu extensivement défini par les relations de projection d’un strain. Leur correspondance approximative dans notre époque relève d’une hypothèse empirique, non d’une identité de définition. Ici encore, le mot durée ne doit pas être lu au sens bergsonien.',
 'La mesure d’une longueur exige que l’on puisse compter des segments congruents placés bout à bout. Il faut en outre que l’instrument conserve suffisamment sa congruence à travers ses changements de position et que les conditions de l’observation soient contrôlées. La possibilité de superposer deux segments sert de test de leur congruence ; elle ne constitue pas, selon Whitehead, sa définition exhaustive.',
 'Les mesures précises concernent chez lui les formes géométriques présentées du monde, sans éclairer par là toute la subjectivité concrète des actualités. La mesure n’est donc pas illusoire : elle requiert une structure commune et publique. Mais elle est une abstraction déterminée. Le rapprochement avec Bergson ne doit pas se réduire à une opposition à la science : ici les deux démarches interrogent le rapport entre la mesure et le réel en donnant des réponses ontologiques distinctes.'],
 q:'Un instrument qui demeure le même objet suffit-il à garantir la mesure ?',a:'Non. Il faut encore contrôler la stabilité de la relation mesurée, notamment la congruence des segments servant d’étalon.'}
 ]
};
for(const part of whTextParts){
 if(!wh114[part.id])continue;
 const old=Object.fromEntries(part.units.map(u=>[u.id,u]));
 const fresh=Object.fromEntries(wh114[part.id].map(u=>[u.id,u]));
 const order={
 one:['method','abstraction','category-system','appetition'],
 two:['fact-form','continuum','order','society-life','environment','locke-hume','kant-subject','perception','proposition','process'],
 three:['feeling','reversion','propositional-genesis','imagination','consciousness','judgment'],
 four:['extension','connection','straight','strain','measurement']
 }[part.id];
 part.units=order.map(id=>old[id]||fresh[id]);
 part.status={
 one:'Lecture ciblée : trois chapitres, pp. 3–5, 7–9, 21–28, 31–35',
 two:'Passages des dix chapitres ; sélection argumentée, non intégrale',
 three:'Passages des cinq chapitres, notamment le sentiment propositionnel et le jugement',
 four:'Passages des cinq chapitres ; construction géométrique expliquée, preuves non vérifiées intégralement'
 }[part.id];
}

whiteheadVocabulary.push(
 ['Perception et transmission',[
 ['Efficacité causale','Mode perceptif par lequel l’action du monde antérieur est éprouvée dans le présent.','II, VIII, pp. 168–171'],
 ['Immédiateté de présentation','Mode perceptif de présentation de qualités dans des relations spatiales.','II, VIII, pp. 168–171'],
 ['Référence symbolique','Articulation des modes perceptifs permettant une interprétation susceptible d’erreur.','II, VIII, pp. 168–171'],
 ['Sentiment physique simple','Sentiment d’une actualité antérieure à travers un de ses sentiments physiques.','III, II, pp. 236–240'],
 ['Sentiment physique hybride','Sentiment d’une actualité à travers un de ses sentiments conceptuels.','III, III, pp. 244–247'],
 ['Sentiment conceptuel','Sentiment d’un objet éternel, dont la pertinence est évaluée dans la concrescence.','III, II, pp. 239–240'],
 ['Valuation conceptuelle','Évaluation de l’importance d’une détermination conceptuelle corrélée à un sentiment physique.','III, III, pp. 248–250'],
 ['Réversion conceptuelle','Introduction d’une possibilité différente mais apparentée ; p. 250, la catégorie indépendante est dérivée de la valuation et de la préhension hybride.','III, III, pp. 249–250'],
 ['Transmutation','Intégration d’un nexus sous une caractérisation commune sans en faire une entité actuelle unique.','III, III, p. 250']]],
 ['Extension et interprétation finale',[
 ['Division génétique','Analyse des phases constitutives d’une occasion entière, non découpage d’une durée chronométrée.','IV, I, pp. 283–286'],
 ['Division coordonnée','Analyse des régions extensives de l’occasion achevée et de leurs relations.','IV, I, pp. 283–286'],
 ['Nature primordiale de Dieu','Évaluation et ordre de pertinence des objets éternels ; priorité logique, non chronologique.','V, II, pp. 343–345'],
 ['Nature conséquente de Dieu','Réception et intégration du monde effectif dans l’expérience divine.','V, II, pp. 345–351'],
 ['Visée initiale','Orientation de pertinence reçue au début logique d’une concrescence, distincte de sa détermination finale.','V, II, pp. 344–345'],
 ['Permanence sans perte','Terme de travail pour everlastingness : conservation dans la nature conséquente, distincte de l’immortalité objective temporelle.','V, II, pp. 346–351']]]
);
whiteheadVocabulary.push(
 ['Principes et conditions du devenir',[
 ['Concrétude mal placée','Erreur consistant à traiter une abstraction partielle comme si elle épuisait la réalité concrète.','I, I, pp. 7–9'],
 ['Principe de relativité','Le statut général d’une entité tient à sa potentialité de participation aux devenirs. À distinguer de la théorie physique de la relativité.','I, II, p. 22 (IV)'],
 ['Principe de procès','La constitution de l’entité actuelle ne se sépare pas de son être déterminé : la manière dont elle devient constitue ce qu’elle est.','I, II, p. 23 (IX)'],
 ['Principe ontologique','Les raisons de la détermination d’un devenir se recherchent dans des actualités et la constitution du sujet en formation, non dans des abstractions agissant seules.','I, II, p. 24 (XVIII)'],
 ['Appétition','Orientation d’un sentiment vers la réalisation ou l’exclusion d’une possibilité pertinente ; pas nécessairement un désir conscient.','I, III, pp. 31–33'],
 ['Contraste','Mode de synthèse par lequel des déterminations différentes ou identiques selon certains rapports sont senties dans une unité.','I, II, p. 24 ; II, IV, pp. 110–112'],
 ['Causalité efficiente','Conditionnement et transmission de données à partir des actualités achevées.','II, III, pp. 86–88 ; II, X, p. 214'],
 ['Causalité finale','Orientation interne de la concrescence vers sa détermination achevée. Elle n’exige pas un projet humain conscient.','I, II, p. 24 ; II, X, p. 214'],
 ['Ordre social','Transmission d’une caractéristique commune entre les membres d’un nexus, qui en fait une société.','I, III, p. 34 ; II, III, p. 89'],
 ['Ordre personnel','Forme sérielle particulière d’ordre social, caractérisant les objets durables au sens technique.','I, III, pp. 34–35'],
 ['Continuum extensif','Complexe relationnel de possibilités extensives réelles, déterminées concrètement à travers les occasions.','II, II, pp. 65–66'],
 ['Principe subjectiviste réformé','Les entités sont analysées dans leur pertinence pour des expériences en constitution ; non enfermement dans la conscience individuelle.','II, VII, pp. 166–167'],
 ['Auto-jouissance','Caractère subjectif du devenir d’une occasion : l’unité éprouve sa propre constitution à partir d’une multiplicité, sans impliquer une conscience réflexive ni un plaisir psychologique.','II, VI, p. 145 ; IV, I, p. 289'],
 ['Transition','Passage d’actualités achevées au statut de conditions pour de nouvelles concrescences, distinct de la constitution interne d’une occasion.','II, X, pp. 211–215']]],
 ['Proposition, jugement et géométrie',[
 ['Proposition','Possibilité de détermination rapportée à des actualités indiquées comme sujets logiques ; donnée possible de sentiment avant tout jugement.','II, IX, pp. 184–188 ; III, IV, pp. 256–258'],
 ['Sujet logique','Actualité ou membre d’un nexus indiqué dans une proposition comme terme auquel se rapporte le prédicat possible.','III, IV, pp. 257–258'],
 ['Sentiment propositionnel','Sentiment dont la donnée est une proposition ; résulte de l’intégration physique et conceptuelle.','III, IV, pp. 256–261'],
 ['Sentiment indicatif','Sentiment physique qui permet d’indiquer les sujets logiques d’une proposition.','III, IV, p. 260'],
 ['Sentiment prédicatif','Sentiment conceptuel de la forme qui deviendra le prédicat de la proposition.','III, IV, pp. 260–261'],
 ['Suspension du jugement','Forme du sentiment comparatif dans laquelle la différence entre le prédicat et le nexus objectivé ne permet ni de conclure à l’identité ni à l’incompatibilité.','III, V, pp. 270–271'],
 ['Connexion extensive','Relation primitive entre régions dans la construction géométrique de Whitehead, symétrique sans être transitive.','IV, II, pp. 294–295'],
 ['Ensemble abstractif','Régions emboîtées non tangentiellement, sans région commune ultime, utilisées dans la définition des éléments géométriques.','IV, II, pp. 297–299'],
 ['Strain','Sentiment dont les formes de détermination incluent des relations géométriques droites et plates ; terme technique conservé en anglais.','IV, IV, pp. 310–312'],
 ['Congruence','Relation d’équivalence de segments dans la mesure, distinguée de leur superposition effective, qui peut servir de test.','IV, V, pp. 327–329']]]
);
const whChapterIndex={
 one:[
 ['I. Philosophie spéculative','method'],['II. Le schème catégorial','category-system'],['III. Quelques notions dérivées','appetition']
 ],
 two:[
 ['I. Fait et forme','fact-form'],['II. Le continuum extensif','continuum'],['III. L’ordre de la nature','order'],['IV. Organismes et environnement','environment'],['V. Locke et Hume','locke-hume'],['VI. De Descartes à Kant','kant-subject'],['VII. Le principe subjectiviste','kant-subject'],['VIII. La référence symbolique','perception'],['IX. Les propositions','proposition'],['X. Le procès','process']
 ],
 three:[
 ['I. La théorie des sentiments','feeling'],['II. Les sentiments primaires','feeling'],['III. La transmission des sentiments','reversion'],['IV. Propositions et sentiments','propositional-genesis'],['V. Les phases supérieures de l’expérience','consciousness']
 ],
 four:[
 ['I. La division coordonnée','extension'],['II. La connexion extensive','connection'],['III. Les lieux plats','straight'],['IV. Les strains','strain'],['V. La mesure','measurement']
 ],
 five:[['I. Les oppositions idéales','opposites'],['II. Dieu et le monde','god']]
};
function whChapterNav(p){
 return '<details class="a0-wh-chapter-index" id="a0-wh-pr-index-'+p.id+'"><summary>Chapitres de la partie</summary><div class="a0-depth-index-list">'+whChapterIndex[p.id].map(([label,id])=>button(label,'data-a0-jump="a0-wh-pr-'+id+'"','a0-index-question')).join('')+'</div></details>';
}

registerWhiteheadGloss();
function installWhiteheadTextStudy(panel,frag){
 panel.insertAdjacentHTML('beforeend',button('Procès et réalité (1929)','data-a0-reader-preview="whitehead-source" data-a0-course-target="a0-wh-pr" data-a0-preview-summary="Le plan réel du livre : les vingt-cinq chapitres, des passages approfondis dans chaque partie, dont toute la cinquième partie. La construction de l’expérience, de la perception et de la géométrie."','a0-index-question'));
 const sec=document.createElement('section');sec.id='a0-wh-pr';sec.className='section-card a0-course-section';sec.dataset.a0CourseSection='pr';
 sec.innerHTML='<h3>Procès et réalité (1929)</h3><div class="bodytext a0-course-body"><p>Les six moments précédents reconstruisent la pensée de Whitehead pour en rendre le mouvement accessible. Ici, nous suivons le plan réel des cinq parties du livre. Les passages sont étudiés dans l’édition anglaise corrigée (Griffin et Sherburne, 1978) ; les formulations françaises sont des reformulations de travail. Les titres des vingt-cinq chapitres mènent aux passages effectivement étudiés. Certains chapitres partagent une séquence de lecture ; seule la cinquième partie a été lue continûment en entier. Les autres séquences sélectionnent des arguments précis, sans prétendre à une lecture exhaustive.</p></div><details id="a0-wh-pr-map" class="a0-map-shell"><summary>Carte de l’œuvre</summary><div class="section-card">'+whTable(['Partie','Pages imprimées','Problème directeur','État de lecture'],whTextParts.map(p=>[button(p.title,'data-a0-jump="a0-wh-pr-'+p.id+'"','a0-map-title'),p.pages,p.summary,p.status]))+'</div></details>'+whTextParts.map(p=>'<details class="a0-inline-chapter" id="a0-wh-pr-'+p.id+'"><summary><h4>'+e(p.title)+'</h4></summary><div class="bodytext a0-course-body a0-chapter-reading"><p class="source-note">'+e(p.status)+'</p>'+whChapterNav(p)+p.units.map(u=>'<section data-wh-text-unit id="a0-wh-pr-'+u.id+'"><h4>'+e(u.title)+'</h4>'+u.body.map(t=>'<p>'+e(t)+'</p>').join('')+(u.table?whTable(u.table.heads,u.table.rows.map(row=>[e(row[0]),...row.slice(1)])):'')+'<p class="source-note">'+whSource('Édition corrigée, '+u.p,whPR+'#page='+u.pdf)+(u.id==='kant-subject'?' · '+whSource('II, VII, pp. 165–167',whPR+'#page=191'):'')+'</p><details><summary>Question de travail</summary><p>'+e(u.q)+'</p><details><summary>Correction</summary><p>'+e(u.a)+'</p></details></details></section>').join('')+'</div></details>').join('');
 frag.append(sec);
 for(const [k,id,label] of [['prehension','feeling','La théorie des sentiments dans le texte'],['subject','consciousness','Les phases supérieures de l’expérience'],['potential','reversion','La réversion et sa révision p. 250'],['potential','god','Dieu et le monde dans la partie V'],['world','extension','Les deux divisions de l’occasion'],['event','method','La méthode spéculative de Whitehead'],['event','category-system','Le système des catégories et obligations'],['world','continuum','Le continuum extensif dans le texte'],['world','society-life','Sociétés, milieu et vie'],['potential','appetition','L’appétition et le rôle des possibles'],['subject','propositional-genesis','La genèse du sentiment propositionnel'],['subject','process','Transition et concrescence'],['world','connection','La construction géométrique des points']]){
  const d=frag.querySelector('#a0-wh-deep-'+k);if(d)d.insertAdjacentHTML('beforeend','<p class="source-note">'+button(label,'data-a0-jump="a0-wh-pr-'+id+'"','a0-index-question')+'</p>');
 }
}

/* V11.2 — Reciprocal reading apparatus. The historical source renderer and its
   locators are retained; corrections and contextual readings apply to the
   canonical V11 public dossiers, not to the unrelated author pages. */
const whMonad='https://fr.wikisource.org/wiki/Monadologie_(%C3%89dition_Gerhardt,_1885)';
const whSim='https://parrhesiajournal.org/parrhesia07/parrhesia07_simondon1.pdf';
const whCourse10='https://www.webdeleuze.com/textes/147';
const whCourse28='https://www.webdeleuze.com/textes/292';
const pliContext='Le Pli. Leibniz et le Baroque',leibContext='Leibniz · Monadologie';
const whSourcePR='Procès et réalité, I, II, catégories d’explication (éd. corrigée, p. 22–24) ; III, I.';
const pliSource='Le Pli, chapitre VI, p. 103–112 (repères du chantier V10, collation directe à poursuivre) ; cours du 10 mars et du 28 avril 1987 (passages contrôlés).';
const whGeneralPrehension='Chez Whitehead, la préhension est un facteur concret de constitution d’une occasion : elle articule sujet en devenir, donné et forme subjective. Ce n’est pas le facteur isolé qui se transmet à la suite du monde : l’actualité achevée peut être objectivée pour d’autres occasions. Deleuze transforme ce modèle dans sa lecture de Leibniz.';
const whPliPrehension='Deleuze oppose à la clôture expressive de la monade un mode de constitution dans lequel la relation aux données est interne au devenir. Le passage est une transformation philosophique, non une identité monade = préhension. Chez Whitehead, l’occasion se forme par concrescence de préhensions ; son achèvement permet l’objectivation pour d’autres. distinguer l’individu en devenir, son facteur relationnel et le résultat.';
function whReviseContext(term,regime,fields,src){
 const before=GLOSS_CONTEXTS[term]?.[regime]||{};
 addGlossContext(term,regime,{...before,...fields,sources:[before.sources,src].filter(Boolean).join(' · ')});
}
function whCrossGloss(){
 // Correct the exposed general entry AND the context that had reproduced the error.
 const g=GLOSS['Préhension'];
 Object.assign(g,{hook:'Relation constitutive d’une occasion, non opération d’un sujet déjà formé.',definition:whGeneralPrehension,
 steps:[['Donné','Des réalités accomplies sont disponibles selon des rapports déterminés.'],['Préhension','Le devenir intègre le donné selon une forme subjective.'],['Concrescence et satisfaction','Une actualité nouvelle se constitue et s’achève.'],['Objectivation','L’actualité achevée intervient pour d’autres occasions.']],
 connections:[['Avec la concrescence','La préhension est un facteur de la genèse, non la genèse entière.'],['Avec le nexus','Le nexus est l’ensemble lié d’actualités, non une préhension individuelle.'],['Avec la monade','Deleuze déplace un modèle de constitution ; il ne substitue pas un nom à un autre.']],guardrail:'Ni perception nécessairement consciente, ni transmission intégrale de la subjectivité.',sources:whSourcePR+' '+pliSource});
 whReviseContext('Préhension',pliContext,{hook:'La relation entre les devenirs déplace la clôture expressive.',definition:whPliPrehension.replace('distinguer','Il faut distinguer')},whSourcePR+' '+pliSource);
 whReviseContext('Concrescence',pliContext,{hook:'La composition singularise la multiplicité.',definition:'Deleuze reprend la formation de l’unité à partir de séries et de préhensions. Chez Whitehead, la concrescence est le devenir interne d’une seule occasion, à distinguer d’un nexus et de la transition entre occasions. Le vocabulaire du cours ne constitue pas un décalque de la classification whiteheadienne.'},pliSource);
 whReviseContext('Superjet',pliContext,{hook:'Le sujet se constitue dans le point de vue.',definition:'Dans Le Pli II, le point de vue est la condition d’une variation, et le sujet se constitue en l’occupant. Deleuze emprunte à Whitehead le terme de superjet mais lui donne ici cette fonction dans le perspectivisme, avant de déterminer l’inclusion monadique. Chez Whitehead, « sujet-superjet » désigne les deux aspects d’une même actualité, son devenir et son accomplissement. Les usages ne coïncident donc pas.'},'Le Pli, II, repères V10 ; Procès et réalité, I, II–III.');
 Object.assign(GLOSS['Ingression'],{hook:'Intervention d’une possibilité de détermination dans le devenir.',definition:'Chez Whitehead, mode selon lequel un objet éternel contribue à la détermination d’une occasion actuelle. Ne pas identifier ce mécanisme à l’actualisation du virtuel chez Bergson ou à la réalisation du possible.',guardrail:'Ni déplacement spatial, ni production d’un objet éternel nouveau.',sources:whSourcePR+' '+pliSource});
 whReviseContext('Ingression',pliContext,{hook:'Ce qui permet de retrouver une détermination dans le changement.',definition:'Dans sa reprise de Whitehead, Deleuze s’interroge sur ce qui entre dans plusieurs événements et peut être reconnu à travers leurs variations. Le cas d’un motif composé rend visible la distance avec l’objet éternel whiteheadien, qui a le statut de pure potentialité et ne naît pas comme une œuvre actuelle.'},pliSource);
 whReviseContext('Objet éternel',pliContext,{hook:'Reconnaître une détermination malgré le devenir de l’événement.',definition:'Les exemples du cours du 10 mars 1987 (la pyramide, une phrase musicale) déplacent la question de la permanence vers des déterminations reprises dans plusieurs événements. Une œuvre déterminée créée par un artiste n’est pas pour autant, chez Whitehead, une potentialité pure nouvellement créée. Il faut distinguer l’exemple deleuzien de la catégorie de Procès et réalité.'},whSourcePR+' '+pliSource);
 whReviseContext('Nexus',pliContext,{hook:'Relations concrètes entre actualités.',definition:'La lecture deleuzienne oppose le monde relationnel en devenir à une représentation des monades comme unités sans rapport constitutif horizontal. En toute rigueur whiteheadienne, le nexus regroupe des occasions liées ; il ne faut ni le confondre avec l’unité de leur concrescence ni le définir comme une série de préhensions devenant chacune une occasion.'},pliSource);
 const ev=GLOSS_CONTEXTS['Événement']?.[pliContext];
 if(ev)whReviseContext('Événement',pliContext,{definition:ev.definition+' Les quatre dimensions exposées au chapitre VI ne sont pas quatre phases temporelles d’une occasion actuelle. Il faut également distinguer l’événement-processus de cette lecture et l’incorporel exprimé dans Logique du sens.'},pliSource);
 GLOSS_CONTEXT_AUTHORS[leibContext]='Leibniz';
 whReviseContext('Monade',leibContext,{hook:'Substance simple dont les changements ont un principe interne.',definition:'La monade ne reçoit pas des éléments qui entreraient dans son intérieur depuis une autre créature (§7). La perception et l’appétition déterminent ses changements (§§14–15) ; elle exprime l’univers selon son point de vue (§§56–60). Harmonie et clôture sont liées : la clôture n’est pas absence d’expression du monde.'},'Monadologie, §§7, 14–15, 56–60, 78–81, éd. Gerhardt 1885.');
 whReviseContext('Incompossibilité',leibContext,{hook:'Les possibles ne forment pas tous un seul monde possible.',definition:'La cohérence du monde choisi ne signifie pas que tous les possibles soient compatibles entre eux. La combinaison des possibles relève de la distinction entre mondes possibles et monde actualisé. Le néo-baroque de Deleuze ne doit pas être reporté tel quel dans la doctrine de Leibniz.'},'Monadologie, §§53–55, 60 ; Le Pli V et IX, lecture comparative.');
 whReviseContext('Préindividuel','Simondon · ontogenèse et individuation',{hook:'Réalité porteuse de potentiels avant l’individu constitué.',definition:'Le préindividuel ne désigne ni un individu miniature ni une matière informe. Une individuation organise des tensions d’un système et forme individu et milieu, sans poser le résultat comme principe antérieur. Le champ préindividuel n’est pas le monde d’occasions accomplies de Whitehead.'},'Simondon, introduction de la thèse, Parrhesia 7, 2009, p. 4–10 (trad. anglaise).');
 // The comparative reading is indexed as an additional relation, not as a
 // whiteheadian redefinition of duration, individuation or virtuality.
 for(const [term,title,description] of [
 ['Monade','Avec Whitehead','La monade exprime le monde depuis un principe interne ; la préhension est relation constitutive. Comparer les architectures, non une équivalence.'],
 ['Superjet','Avec Whitehead','Le sujet-superjet est l’actualité en devenir et accomplie ; distinguer l’emploi deleuzien du terme au chapitre II du Pli.'],
 ['Durée','Avec Whitehead','La durée qualitative bergsonienne ne se confond pas avec le devenir atomique d’une occasion et la transition entre occasions.'],
 ['Individuation','Avec Whitehead','La résolution de tensions préindividuelles et la concrescence ont en commun la question de la genèse de l’unité, mais pas le même mécanisme.'],
 ['Transduction','Avec la concrescence','Une structuration qui se relaie dans un champ métastable n’est pas l’unification terminale d’une occasion actuelle.'],
 ['Virtuel','Avec les objets éternels','Le virtuel bergsonien ou deleuzien n’est pas une simple pure possibilité de détermination au sens whiteheadien.']
 ]){
  const g=GLOSS[term];if(!g)continue;
  const list=g.connections||[];g.connections=[...list.filter(x=>x[0]!==title),[title,description]];
 }
}
whCrossGloss();
const whQlpContext='Qu’est-ce que la philosophie ?';
const whQlpSource='Deleuze et Guattari, Qu’est-ce que la philosophie ?, Minuit, 1991, p. 12 et pp. 198–201 (pages imprimées contrôlées).';
for(const [term,hook,definition] of [
 ['Auto-jouissance','La sensation se constitue en contractant des éléments.','Dans la conclusion, Deleuze et Guattari reprennent le terme whiteheadien pour qualifier la sensation dans sa constitution propre. Elle ne présuppose pas de moi spectateur ; elle conserve ce dont elle est faite. Ce geste ne reconduit pas la théorie complète des occasions actuelles.'],
 ['Contemplation','Une création passive, pas la définition de la philosophie.','À la p. 12, la philosophie ne se définit pas par la contemplation d’un universel. Aux pp. 199–201, la contemplation est la contraction par laquelle une sensation se constitue et se conserve. Le même mot change de fonction : créer un concept et éprouver une multiplicité ne sont pas des opérations identiques.'],
 ['Sensation','Conserver et former un composé sensible.','Dans la conclusion (pp. 199–201), la sensation n’est pas identifiée à l’excitation ou à sa transmission : elle contracte les vibrations dont elle procède et se conserve. Deleuze et Guattari mobilisent ici Whitehead et Hume. Il s’agit d’une construction philosophique, non d’une explication physiologique concurrente.'],
 ['Cerveau-sujet','La pensée ne part pas d’un sujet humain déjà souverain.','Aux pp. 198–201, le cerveau est considéré selon ses puissances de conception, de sensation et de connexion, non comme une instance centrale observant des représentations. Le superjet whiteheadien intervient dans cette reconstruction ; ce n’est ni le cerveau anatomique seul ni une identité avec l’occasion actuelle de Whitehead.']
]){
 if(!GLOSS[term])GLOSS[term]={hook,definition,steps:[],connections:[],guardrail:'Distinguer ce sens local des acceptions ordinaires.',sources:whQlpSource};
 const before=GLOSS_CONTEXTS[term]?.[whQlpContext]||{};
 whReviseContext(term,whQlpContext,{hook:before.hook||hook,definition:[before.definition,definition].filter(Boolean).join(' ')},whQlpSource);
}
const whTargets={
 event:['route-sense-event','a0-whx-route-event','Sens / proposition → événement','Distinguer l’incorporel exprimé, le prédicat leibnizien et l’occasion actuelle.'],
 subject:['route-subject','a0-whx-route-subject','Sujet → impersonnel / préindividuel','Comparer le sujet résultant de la concrescence et la genèse simondonienne.'],
 genesis:['route-transc-genesis','a0-whx-route-genesis','Condition transcendantale → genèse','Trois manières distinctes de rechercher les conditions d’une formation.'],
 difference:['route-difference','a0-whx-route-difference','Représentation → différence','Comparer nouveauté effective et actualisation différenciante sans assimiler leurs mécanismes.'],
 time:['route-time','a0-whx-route-time','Temps','Durée qualitative, devenir individuel et transition entre actualités.'],
 immanence:['route-being-immanence','a0-whx-route-immanence','Être → univocité → immanence','La créativité et Dieu chez Whitehead ne sont pas le plan deleuzien.'],
 leib:['author-leibniz','a0-whx-leibniz','Leibniz · la monade et son expression','Revenir aux paragraphes de la Monadologie avant le déplacement du Pli.'],
 sim:['author-simondon','a0-whx-simondon','Simondon · individuation et concrescence','Revenir au champ préindividuel et à la constitution individu–milieu.'],
 pli:['work-pli','a0-whx-pli','Le Pli · quatre dimensions de l’événement','Lire le chapitre VI et distinguer ses dimensions des catégories de Whitehead.'],
 whPre:['author-whitehead','a0-wh-prehension','Whitehead · la préhension','Relation constitutive, donné, forme subjective, exclusion et intégration.'],
 whSub:['author-whitehead','a0-wh-subject','Whitehead · la genèse du sujet','Concrescence, satisfaction, objectivation et distinction sujet-superjet.'],
 whPot:['author-whitehead','a0-wh-potential','Whitehead · potentialité et créativité','Voir pourquoi la nouveauté actuelle n’exige pas un nouvel objet éternel.'],
 whWorld:['author-whitehead','a0-wh-world','Whitehead · permanence et monde','Nexus, société et différence des modèles de temporalité et de genèse.'],
 whDeleuze:['author-whitehead','a0-wh-deleuze','Whitehead · la transformation deleuzienne','Distinguer la pensée du procès et sa réélaboration dans Le Pli.'],
 whTextProp:['author-whitehead','a0-wh-pr-proposition','Procès et réalité · les propositions','La proposition comme donnée possible d’un sentiment, distincte du jugement.'],
 whTextProc:['author-whitehead','a0-wh-pr-process','Procès et réalité · les deux procès','Les niveaux macro et microscopique, transition et concrescence.'],
 whTextLife:['author-whitehead','a0-wh-pr-society-life','Procès et réalité · sociétés et milieu','La stabilité, l’originalité et la vie des sociétés.'],
 whTextCat:['author-whitehead','a0-wh-pr-category-system','Procès et réalité · catégories','Principes de relativité, procès et raison ; obligations constitutives.'],
 whTextKant:['author-whitehead','a0-wh-pr-kant-subject','Procès et réalité · le renversement de Kant','L’émergence du sujet et le principe subjectiviste réformé.'],
 whTextExt:['author-whitehead','a0-wh-pr-continuum','Procès et réalité · le continuum extensif','Possibilité de division et unité génétique, à distinguer de la durée bergsonienne.'],
 whTextOrder:['author-whitehead','a0-wh-pr-order','Procès et réalité · ordre et nouveauté','Les conditions du devenir et la variation pertinente.'],
 whEnjoy:['author-whitehead','a0-whx-autojouissance','Whitehead · l’auto-jouissance','L’expérience comme formation d’une unité ; le sujet et le superjet, p. 145 et 289.'],
 whContemplation:['author-whitehead','a0-whx-contemplation','Whitehead et Deleuze · contemplation','Pourquoi la sensation n’exige pas un sujet spectateur ; deux acceptions de la contemplation.'],
 whContraction:['author-whitehead','a0-whx-contraction','Whitehead, Hume, Deleuze · contraction','La contraction et la formation d’un présent sensible : distinguer les trois problèmes.'],
 qlp:['work-qlp','a0-whx-qlp','Qu’est-ce que la philosophie ? · du chaos au cerveau','La conclusion, pp. 198–201 : le cerveau-sujet, la sensation et la reprise de Whitehead.']
};
function whLink(k){const [dest,id,title,summary]=whTargets[k];return button(title,'data-a0-wh-dest="'+e(dest)+'" data-a0-wh-focus="'+e(id)+'" data-a0-wh-summary="'+e(summary)+'"','a0-index-question')}
function whLinks(keys){return '<div class="a0-wh-links">'+keys.map(whLink).join('')+'</div>'}
function whHeading(c,pattern){return [...c.children].find(n=>pattern.test(text(n.querySelector('h2,h3'))))}
function whStage(c,title){return [...c.querySelectorAll(':scope > .route-stage')].find(n=>text(n.querySelector('h3'))===title)}
function whNote(parent,id,title,paragraphs,refs,links){
 if(!parent)return;
 if(parent.matches('.route-stage'))parent=parent.querySelector('.stage-card')||parent;
 const d=document.createElement('details');d.id=id;d.dataset.whComparison='';d.className='a0-wh-comparison';
 d.innerHTML='<summary>'+e(title)+'</summary><div class="bodytext">'+paragraphs.map(p=>'<p>'+p+'</p>').join('')+(refs.length?'<p class="source-note">'+refs.join(' · ')+'</p>':'')+whLinks(links)+'</div>';
 parent.append(d);
}
const whRefs={
 pr:whSource('Whitehead, Procès et réalité, I, II (catégories, p. 22–24)',whPR+'#page=49'),
 sim:whSource('Simondon, introduction, Parrhesia 7, p. 4–13 (trad. anglaise)',whSim),
 leib:whSource('Leibniz, Monadologie, §§7, 14–15, 53–60, 78–81',whMonad),
 course:whSource('Deleuze, cours du 10 mars 1987',whCourse10),
 course28:whSource('Deleuze, cours du 28 avril 1987',whCourse28),
 prEnjoy:whSource('Whitehead, Procès et réalité, II, VI, p. 145 ; IV, I, p. 289 (éd. 1978)',whPR),
 qlp:e(whQlpSource)
};
function patchWhRouteStage(c,title,paragraphs,transition){
 const stage=whStage(c,title);if(!stage)return;
 const short=stage.querySelector('.route-short'),rich=stage.querySelector('.route-rich');
 if(short)short.innerHTML='<p>'+paragraphs[0]+'</p>';
 if(rich){const ps=rich.querySelectorAll(':scope > p');paragraphs.slice(1).forEach((p,i)=>{if(ps[i])ps[i].innerHTML=p});const trans=rich.querySelector('.route-transition');if(trans)trans.innerHTML='<b>Transformation.</b> '+transition}
}
function installWhiteheadNetwork(c,r){
 const refs=whRefs;
 if(r==='route-sense-event'){
  patchWhRouteStage(c,'Leibniz',[
   'L’événement comme prédicat inclus dans un sujet, puis la question des séries compossibles.',
   'Prenons un personnage dont l’existence enveloppe un ensemble d’actions : sa singularité ne tient pas à une propriété ajoutée de l’extérieur. Pour Leibniz, le concept individuel comprend les prédicats qui lui appartiennent ; les monades expriment l’univers selon des points de vue différents. Cette doctrine donne un nouveau problème à la pensée de l’événement : comment articuler ce qui arrive à un individu et le monde dont il fait partie ?',
   'La clôture monadique ne veut pas dire solitude ou ignorance du monde. Les changements viennent de son principe interne ; la correspondance des expressions appartient à l’ordre du monde commun. Dans sa lecture du prédicat comme verbe ou événement, Deleuze met cette architecture en mouvement, puis demande comment déplacer le modèle de cette correspondance.'
  ],'Il ne suffit pas de nommer « événement » le prédicat. La question suivante concerne la constitution d’une réalité nouvelle en relation avec ce qui la précède.');
  patchWhRouteStage(c,'Whitehead',[
   'Une occasion se constitue par des relations, puis devient objectivable pour d’autres occasions.',
   'Leibniz décrivait une unité expressive dont les changements ont leur principe intérieur. Whitehead part du devenir d’une occasion : les données héritées sont intégrées par des préhensions dotées de formes subjectives. Le sujet ne peut être séparé du processus qui l’engendre.',
   'Lorsque la concrescence atteint sa satisfaction, l’actualité accomplie peut devenir donnée pour d’autres. Un nexus est un ensemble lié d’actualités, pas une préhension devenue une autre préhension. Cette distinction permet de penser ensemble la singularité du devenir et la transmission d’un ordre dans le monde.'
  ],'L’événement est maintenant interrogé à partir d’une constitution réelle, distincte du problème logique de l’incorporel exprimé.');
  patchWhRouteStage(c,'Le Pli',[
   'Extension, intensité, préhension, objet éternel : dimensions de la nouvelle lecture de l’événement.',
   'Dans le chapitre VI du Pli, Deleuze examine comment un monde événementiel présente à la fois rapports extensifs, qualités intensives, unités en formation et déterminations reconnaissables. Le terme « superjet » est déjà repris au chapitre II dans un autre dispositif : la variation et la constitution d’un sujet au point de vue.',
   'Leibniz et Whitehead fournissent donc des modèles différents. Le déplacement néo-baroque permet à Deleuze d’interroger la composition de séries divergentes sans soumettre d’emblée leurs écarts à une harmonie unique. Cela ne transforme pas toutes les différences en contradictions logiques compatibles.'
  ],'Le Pli réélabore la question de l’événement sans annuler le problème de son expression qu’étudiait Logique du sens.');
  whNote(whStage(c,'Whitehead'),'a0-whx-route-event','Trois fonctions de l’événement',[
   'Une table peut être décrite par ses transformations, par des propositions qui expriment ce qui lui arrive ou par l’organisation des occasions dont elle se compose. Le premier geste relève d’une description générale ; les deux suivants posent des problèmes différents. Le sens-événement de <em>Logique du sens</em> ne se réduit pas aux entités actuelles de Whitehead ; l’inclusion leibnizienne du prédicat ne se réduit pas davantage à une préhension.',
   'Dans <em>Le Pli</em>, les dimensions de l’événement font travailler ensemble ces problèmes, sans produire la preuve d’une identité doctrinale. Le trajet est une construction de lecture, pas une chaîne historique d’influences.'
  ],[refs.pr,refs.leib,refs.course],['whPre','leib','pli','whTextProp']);
  const closing=c.querySelector('.route-closing p');if(closing)closing.textContent='La route articule trois problèmes sans les fusionner : l’expression incorporelle, l’inclusion du prédicat et le devenir d’une occasion. Le Pli les déplace dans sa pensée de la variation, de l’événement et des divergences.';
 }
 if(r==='route-subject')whNote(whStage(c,'Simondon'),'a0-whx-route-subject','Deux genèses de l’unité',[
  'Si l’on part d’un individu déjà constitué, on ne peut plus expliquer sa formation sans présupposer ce que l’on cherche. Simondon examine les potentiels d’un système et l’apparition corrélative de l’individu et du milieu ; Whitehead examine les relations constitutives à partir desquelles une occasion se forme. C’est leur question commune.',
  'La différence se fait sentir dès que l’on demande ce qu’il advient du devenir. Un vivant simondonien continue à s’individuer et garde une charge préindividuelle ; une occasion actuelle whiteheadienne atteint une satisfaction, puis devient disponible pour d’autres occasions. Le sujet-superjet n’est donc ni l’individu vivant de Simondon ni le sujet larvaire de Deleuze.'
 ],[refs.sim,refs.pr],['sim','whSub','whTextLife','whEnjoy']);
 if(r==='route-transc-genesis')whNote(whStage(c,'Différence et répétition'),'a0-whx-route-genesis','Condition génétique et condition de concrescence',[
  'En expliquant une forme par la seule ressemblance avec un modèle, on laisse sa singularité inexpliquée. Bergson et Deleuze refusent cette réduction par la différenciation du virtuel ; Simondon construit le problème de l’individuation depuis des tensions réelles. Whitehead examine plutôt comment les déterminations héritées du monde concourent à une nouvelle actualité.',
  'Les conditions de la concrescence ne doivent pas être transportées telles quelles dans l’empirisme transcendantal. Les objets éternels ne sont pas les Idées différentielles de <em>Différence et répétition</em>, et le donné actuel n’est pas un champ préindividuel. La comparaison fait apparaître ce que chaque modèle doit expliquer : l’émergence d’une détermination qui n’est pas déjà un résultat constitué.'
 ],[refs.pr,refs.sim],['whPot','sim','whTextKant']);
 if(r==='route-difference')whNote(whStage(c,'Différence et répétition'),'a0-whx-route-difference','Deux statuts de la nouveauté',[
  'Lorsque des prises différentes produisent des compositions inédites, on peut demander si la nouveauté tient à la composition concrète ou à la formation même des possibles. L’exemple conduit à distinguer les philosophies, non à les identifier.',
  'Dans Whitehead, la création d’occasions nouvelles ne produit pas pour autant de nouveaux objets éternels. Dans la reconstruction bergsonienne de Deleuze, l’actualisation différencie un virtuel qui ne ressemble pas aux formes produites. Le rapprochement porte sur le refus de ramener la nouveauté à l’identité, mais ni la pure possibilité whiteheadienne ni le virtuel deleuzien ne peuvent servir de traduction immédiate l’un de l’autre.'
 ],[refs.pr,refs.course],['whPot','genesis','whTextOrder']);
 if(r==='route-time'){
  patchWhRouteStage(c,'Le Pli / Foucault',[
   'Événement-processus : temporalité de la constitution ; temporalité historique du rapport à soi.',
   'Le Pli reprend le problème whiteheadien de l’événement : le devenir de l’occasion et les transitions entre actualités ne se confondent pas. Les rapports entre des événements accomplis et leurs reprises éclairent autrement la permanence que ne le fait la mémoire virtuelle de Bergson.',
   'Dans Foucault, le pli du dehors renvoie à la constitution historique d’un rapport à soi. Cette mémoire n’est ni le passé pur bergsonien ni l’objectivation whiteheadienne. Ces rapprochements interrogent différents modes de constitution temporelle.'
  ],'Le temps ne se réduit pas à une chronologie extérieure, mais il n’en résulte pas une temporalité unique pour tous les auteurs.');
  whNote(whStage(c,'Le Pli / Foucault'),'a0-whx-route-time','Durée vécue, devenir et transition',[
   'Dans une mélodie, la note précédente modifie le sens de celle que l’on entend maintenant : l’analogie bergsonienne permet de saisir une continuité qualitative. Chez Whitehead, il faut distinguer la formation d’une occasion, unité du devenir, et les transitions par lesquelles des actualités accomplies contribuent à des occasions nouvelles. Une phase génétique n’est pas une minuscule actualité indépendante.',
   'Une société whiteheadienne peut présenter une continuité grâce à un ordre transmis ; ce problème ne correspond pas à la thèse bergsonienne de la coexistence virtuelle du passé. Un rapprochement par la critique des instants immobiles n’autorise donc pas à identifier durée, concrescence et transition.'
  ],[refs.pr,refs.course28],['whWorld','whSub','whTextProc','whTextExt']);
 }
 if(r==='route-being-immanence')whNote(whStage(c,'Une vie'),'a0-whx-route-immanence','Créativité et immanence : la limite du rapprochement',[
  'Dans <em>Procès et réalité</em>, la créativité exprime le principe ultime de production d’unités nouvelles. Elle n’est pas une substance qui fabriquerait ses effets depuis l’extérieur. Cette priorité du procès peut être rapprochée du refus deleuzien de poser des identités déjà constituées au fondement des devenirs.',
  'Mais la métaphysique de Whitehead accorde un rôle déterminé à Dieu, notamment dans la pertinence des pures possibilités pour les devenirs. On ne doit pas l’effacer pour obtenir une identité avec l’immanence spinoziste ou le plan de Deleuze. Cette comparaison indique une borne philosophique : elle ne fait pas de Whitehead un maillon supplémentaire de la route de l’univocité. La partie V est désormais étudiée dans son dossier, notamment la réciprocité entre Dieu et le monde.'
 ],[refs.pr,whSource('Stanford Encyclopedia of Philosophy, Whitehead (repère secondaire)',whSEP)],['whPot','whDeleuze','whTextCat']);
 if(r==='author-leibniz'){
  const loc=c.querySelector('#a1-pli-cross-back-author-leibniz')||whHeading(c,/^2\. Deux étages/);
  whNote(loc,'a0-whx-leibniz','Les monades n’ont pas besoin de fenêtres pour exprimer le monde',[
   'Les §§7, 14–15 et 56–60 de la <em>Monadologie</em> doivent être lus ensemble. La monade ne reçoit pas de parties ni d’accidents d’une autre substance ; la perception change suivant un principe interne. Pourtant, chaque substance exprime l’univers selon sa perspective. La correspondance n’est ni un transfert entre substances ni l’isolement de consciences dans des petites boîtes.',
   'Cette construction éclaire le déplacement de Deleuze. Chez Whitehead, les relations au donné appartiennent à la genèse même de l’occasion, et le monde ultérieur hérite d’actualités accomplies. La préhension n’est donc pas une monade à laquelle on aurait simplement ouvert une fenêtre. Deleuze transforme le problème de l’expression, de la singularité et de la divergence ; il faut maintenir le texte leibnizien avant cette transformation.'
  ],[refs.leib,refs.pr,refs.course],['whPre','pli','event','whTextCat']);
 }
 if(r==='author-simondon'){
  whNote(c.querySelector('#a1-sim-depth-2')||whHeading(c,/^1\. Champ/),'a0-whx-simondon','Transduction et concrescence : une différence de mécanisme',[
   'L’amorce d’une cristallisation organise progressivement un système dont les potentiels appartiennent au milieu. Chez Simondon l’opération résout une incompatibilité en structurant ce système : la structure qui apparaît est condition de la poursuite de l’opération. Aucun individu en miniature ni dessin extérieur ne doit être posé comme explication.',
   'Chez Whitehead, la concrescence se comprend par rapport à la donnée du monde actuel et à la détermination singulière d’une occasion. Sa satisfaction est l’achèvement d’une unité ; la transition concerne d’autres occasions. Le vivant simondonien, au contraire, poursuit l’individuation avec son milieu. Comparer la genèse permet de mieux lire chacun, sans appeler le préindividuel un ensemble de données whiteheadiennes ni faire de la transduction une préhension.'
  ],[refs.sim,refs.pr],['whWorld','subject','genesis','whTextLife']);
 }
 if(r==='work-pli'){
  const local=whHeading(c,/^10\. Qu’est-ce qu’un événement/);
  if(local){
   const ps=local.querySelectorAll('.bodytext > p');
   if(ps[0])ps[0].textContent='Avec Whitehead, Deleuze examine quatre dimensions de l’événement : extension, intensité, préhension et objet éternel (ingression). Le crible permet de penser une composition singulière sans poser un chaos empirique qui aurait précédé le monde sous forme d’état initial. Ces dimensions ne sont pas les phases chronologiques d’une occasion actuelle.';
   if(ps[1])ps[1].textContent='La préhension fournit un autre modèle que la clôture expressive de la monade. Dans la construction de Whitehead, une occasion se forme en préhendant des données ; après sa satisfaction, l’actualité achevée peut être objectivée pour d’autres. Le nexus est un ensemble lié d’actualités. Deleuze réélabore ce problème dans sa théorie de l’événement et du néo-baroque.';
  }
  whNote(c.querySelector('#a1-pli-depth-6')||local,'a0-whx-pli','Les quatre dimensions et la concrescence',[
   'Reprenons le cas de la pyramide des cours de 1987. Ses rapports de parties et de durées éclairent l’extension ; ses qualités et variations d’intensité, la seconde dimension. Les devenirs singuliers ne sont cependant pas de simples intersections de séries : le problème de l’unification introduit la préhension. Le fait que la pyramide demeure reconnaissable conduit enfin à demander comment une détermination entre dans plusieurs événements.',
   'Le cours décrit aussi des objets qui se retrouvent d’une occurrence à l’autre, notamment un motif artistique. Chez Whitehead, une possibilité pure de détermination n’est pas créée au moment où apparaît une œuvre actuelle. Les exemples deleuziens éclairent sa propre reconstruction : ils ne permettent pas de ranger les quatre dimensions dans la succession donnée → préhension → satisfaction → objectivation. Les deux architectures répondent à des questions distinctes.',
   'Le chapitre II et le chapitre VI ne doivent pas non plus être lus comme deux définitions interchangeables du sujet. Le point de vue de la variation du chapitre II reçoit le nom de superjet dans la lecture de Deleuze ; l’analyse whiteheadienne distingue le procès de constitution et l’actualité achevée. Ce détour permet de comprendre la transformation du vocabulaire et pas seulement de l’apprendre.'
  ],[refs.course,refs.course28,refs.pr,refs.leib],['whSub','whPot','leib','event','whTextExt','qlp','whEnjoy']);
 }
 if(r==='work-qlp'){
  const loc=whHeading(c,/^14\. Le cerveau/);
  whNote(loc||c,'a0-whx-qlp','Whitehead dans la conclusion : du sujet à la sensation',[
   'Au début du livre, la philosophie est caractérisée par la création de concepts, et non par la contemplation, la réflexion ou la communication (p. 12). Or, dans la conclusion, les auteurs réintroduisent la contemplation à propos de la sensation. Il ne s’agit pas d’un retour à la définition rejetée : la contemplation ne vise plus une vérité abstraite que l’on découvrirait, mais désigne une opération qui constitue du sensible.',
   'Les pp. 198–199 distinguent notamment les connexions cérébrales et la puissance de concevoir, que les auteurs rapprochent du superjet. Puis le problème se déplace vers la sensation : des vibrations de lumière ou de son ne suffisent pas à rendre compte de la qualité sensible qui se forme. Il faut penser une contraction qui conserve et compose ces éléments. Elle est passive en ce qu’elle n’est pas commandée par un moi ; elle est créatrice en ce qu’un composé acquiert une consistance.',
   'La référence explicite à Whitehead, p. 200, concerne l’auto-jouissance de cette sensation. Les plantes et les compositions de matière illustrent l’extension spéculative du problème au-delà de la conscience humaine. Mais une occasion actuelle whiteheadienne et un bloc de sensations artistiques ne sont pas synonymes : ce dernier appartient à la construction du plan de composition chez Deleuze et Guattari. Le texte ne fournit pas une démonstration expérimentale d’une conscience végétale ou minérale.',
   'La p. 201 fait également intervenir Hume : l’habitude humaine contracte des cas et peut produire une conduite sans connaissance préalable d’une règle. Cette possibilité de constitution sans sujet directeur éclaire le rapprochement. Elle ne fonde aucune réduction de la théorie de l’apprentissage à la métaphysique de Whitehead. La philosophie, la science et l’art conservent leurs manières propres d’affronter le chaos.'
  ],[refs.qlp,refs.prEnjoy],['whEnjoy','whContemplation','whContraction','whDeleuze']);
 }
 if(r==='author-whitehead'){
  for(const [k,dests] of [['event',['event']],['prehension',['leib','event']],['subject',['sim','subject']],['potential',['genesis','difference','immanence']],['world',['sim','time']],['deleuze',['pli','leib']]]){
   const d=c.querySelector('#a0-wh-deep-'+k);if(d){const wrap=document.createElement('div');wrap.className='bodytext';wrap.innerHTML=whLinks(dests);d.append(wrap)}
  }
  const annex=c.querySelector('#a0-whitehead-annexes');
  if(annex){
   const f=document.createElement('details');f.className='a0-annex-family';f.id='a0-whx-conclusion';f.innerHTML='<summary>Whitehead dans les dernières œuvres de Deleuze</summary>';annex.append(f);
   whNote(f,'a0-whx-autojouissance','Une unité qui s’éprouve en se constituant',[
    'Reprenons la question qui sépare Whitehead de Descartes. Si la réalité première est une substance déjà donnée qui reçoit des qualités, l’expérience du monde devient une difficulté supplémentaire : comment ce qui est extérieur affecte-t-il ce sujet préexistant ? À la p. 145 de <em>Procès et réalité</em>, Whitehead renverse la situation : l’expérience est le devenir d’une unité à partir de données multiples, et non la possession d’idées par un sujet déjà complet. Le monde participe à la constitution même de celui qui éprouve.',
    'À la p. 289, la distinction entre sujet et superjet précise ce renversement. Le sujet est l’aspect privé du devenir : une actualité se forme de manière singulière et s’éprouve dans cette formation. En tant que superjet, elle participe au passage de faits publics déjà constitués vers un nouveau fait public. Privé et public ne sont pas deux substances ni deux étapes indépendantes ; ce sont deux aspects de la même actualité. L’auto-jouissance désigne le premier aspect : non pas un plaisir ressenti après coup, mais la dimension subjective de cette genèse.',
    'Dans <em>Le Pli</em>, la préhension contribue à déplacer la clôture expressive de la monade ; dans <em>Qu’est-ce que la philosophie ?</em>, le superjet et l’auto-jouissance sont remis au travail à propos de la conception et de la sensation. Le lien tient à la production d’une subjectivité, non à la reprise de toutes les catégories de Whitehead.'
   ],[refs.prEnjoy,refs.qlp],['whSub','whTextKant','pli','qlp']);
   whNote(f,'a0-whx-contemplation','Pourquoi la contemplation peut être créatrice',[
    'Imagine une projection : le faisceau et les changements lumineux sont des conditions physiques de l’expérience. Ils ne constituent pas à eux seuls une explication de la qualité vécue de l’image, par exemple la continuité d’une lueur qui se transforme. L’exemple sert à faire sentir le problème, non à poser une théorie du cinéma ou du cerveau. Deleuze et Guattari s’intéressent à la manière dont une qualité conserve une multiplicité de vibrations dans une unité sensible.',
    'La contemplation des pp. 199–201 n’est donc pas l’acte d’un observateur qui se représente un objet. C’est une contraction, une manière de former et de conserver ce dont la sensation procède. Elle est création sans initiative d’un sujet préalable. À la p. 200, les auteurs rapprochent ce mécanisme de l’auto-jouissance whiteheadienne ; avec la plante, ils étendent leur interrogation au-delà d’un cerveau organisé.',
    'Le paradoxe apparent du livre se dissipe : lorsqu’à la p. 12 ils refusent de définir la philosophie par la contemplation, ils refusent une définition de son activité par des universaux à contempler. Lorsqu’à la p. 200 ils parlent de contemplation, ils interrogent la formation de la sensation. L’acte philosophique de créer un concept et l’acte passif de contracter ne sont pas interchangeables. La référence à Whitehead ne change pas la définition du concept.'
   ],[refs.qlp,refs.prEnjoy],['whEnjoy','qlp','whContraction']);
   whNote(f,'a0-whx-contraction','L’habitude, le sentiment et la sensation',[
    'À la p. 201, Deleuze et Guattari reviennent à Hume : l’expérience de plusieurs cas peut produire une attente sans que la règle qui l’expliquerait soit connue d’avance. Une régularité ne doit pas être d’abord représentée pour devenir une disposition effective. C’est la fonction du rapprochement avec la contraction de la sensation ; dans les deux cas, un composé se forme sans exiger une conscience qui en aurait prévu la forme.',
    'Chez Whitehead, la préhension est plus technique : elle contribue à la constitution d’une occasion, avec un donné et une forme subjective. Le sentiment est une préhension positive. L’auto-jouissance nomme un aspect de l’actualité ainsi en formation. Une disposition acquise par habitude ne constitue donc pas, par elle-même, une concrescence unique.',
    'Dans la conclusion de <em>Qu’est-ce que la philosophie ?</em>, la question devient celle de la consistance du sensible et des manières de penser sans sujet préalable. Ce rapprochement éclaire la continuité du problème depuis Hume et les synthèses passives, mais ne prouve pas une dérivation historique unique. Il faut conserver séparément l’acquisition d’une habitude, la constitution d’une occasion et la conservation d’une sensation.'
   ],[refs.qlp,refs.prEnjoy,refs.pr],['whEnjoy','whPre','qlp']);
  }
  const last=c.querySelector('#a0-wh-deep-deleuze');if(last)last.insertAdjacentHTML('beforeend',whLinks(['whContemplation','qlp']));
  // Prior documentary titles and anchors remain exactly where they were.
 }
}

/* V11.6 — Peirce: the 1903 classification is one historically situated system,
   not a catalogue of Deleuze's images. All examples are original working examples. */
const peirceContext='Peirce · sémiotique et enquête';
const peirceRefs={
 categories:whSource('Peirce, On a New List of Categories (1867 ; vol. 7, 1868, pp. 287–298), §§ 1–15','https://www.peirce.org/writings/p32.html'),
 triad:whSource('Peirce, Nomenclature et divisions des relations triadiques (1903), MS 540 / CP 2.233–2.272, traduction espagnole GEP–Universidad de Navarra','https://www.unav.es/gep/RelacionesTriadicas.html'),
 definitions:whSource('Peirce, CP 2.242 (1903), définition dans le répertoire Arisbe','https://cspeirce.com/rsources/76defs/76defs.htm'),
 belief:whSource('Peirce, The Fixation of Belief (1877), §§ III–V','https://www.peirce.org/writings/p107.html'),
 clarity:whSource('Peirce, How to Make Our Ideas Clear (1878), §§ I–IV','https://www.peirce.org/writings/p119.html'),
 inference:whSource('Peirce, Deduction, Induction, and Hypothesis (1878), pp. 470–482','https://en.wikisource.org/wiki/Illustrations_of_the_Logic_of_Science_VI'),
 mature:whSource('IEP, Peirce’s Logic, § 2 : évolution de l’abduction, CP 5.172 et 5.189 (1903)','https://iep.utm.edu/peir-log/'),
 sep:whSource('Stanford Encyclopedia of Philosophy, Peirce’s Theory of Signs, §§ 1–4 (repère secondaire)','https://plato.stanford.edu/entries/peirce-semiotics/'),
 welby1904:whSource('Peirce, lettre à Victoria Welby, 12 octobre 1904, SS pp. 22–36 (transcription anglaise GEP)','https://www.unav.es/gep/Welby12.10.04.html'),
 welby1908:whSource('Peirce, lettre à Victoria Welby, 23 décembre 1908, SS pp. 80–86 / EP 2, pp. 478–481 (traduction espagnole GEP)','https://www.unav.es/gep/LadyWelby23.12.1908.html'),
 james1909:whSource('Peirce, lettre à William James, 14 mars 1909, EP 2, pp. 496–499 / CP 8.314 (traduction espagnole GEP)','https://www.unav.es/gep/James14.03.09%282%29Espanol.html'),
 welby1909:whSource('Peirce, lettre à Welby, 14 mars 1909, SS pp. 109–111 (extraits anglais reproduits par Susan Petrilli, étude Sign, Meaning, and Understanding)','https://www.cambridge.org/core/journals/signs-and-society/article/sign-meaning-and-understanding-in-victoria-welby-and-charles-s-peirce/0D22E99E649B633960A2026B92FBAB70'),
 pragmatic1907:whSource('Peirce, Pragmatism, MS 318 (1907), CP 5.475–5.477 (extraits transcrits dans Peirce: selections, summaries and sources)','https://www.gnusystems.ca/Peirce.htm'),
 significs:whSource('Victoria Welby, Significs, Encyclopædia Britannica, 11e éd., 1911 (texte anglais)','https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Significs'),
 taxonomy:whSource('T. L. Short, Peirce’s Theory of Signs, ch. 8, 2007, pp. 207–234 (résumé éditeur) ; SEP, § 4.3 pour les dix trichotomies et les difficultés de leur ordre','https://www.cambridge.org/core/books/abs/peirces-theory-of-signs/taxonomy-of-signs/090D3793E689B12550D1B951A171EBF7'),
 c1:'Deleuze, <em>Cinéma 1. L’image-mouvement</em> (1983), chap. IV, VI, XII et glossaire : PDF de travail pp. 111–112, 155–158, 300–304, 328–330.',
 c2:'Deleuze, <em>Cinéma 2. L’image-temps</em> (1985), chap. II, § 2, PDF de travail pp. 47–53 et note 10, p. 66.'
};
const peirceGloss=[
 ['Catégories et relation',[
 ['Priméité','Qualité ou possibilité considérée en elle-même, sans référence nécessaire à un autre terme. Ce n’est ni le premier instant d’une suite ni toute sensation effectivement éprouvée.','CP 5.66 (1903)'],
 ['Secondéité','Relation effective et irréductiblement duelle : résistance, choc, confrontation ou existence relative à un autre. Elle tient au fait, non à la loi qui l’explique.','CP 5.66 (1903)'],
 ['Tiercéité','Médiation par laquelle deux termes entrent dans une relation qui ne se réduit pas à leur rencontre brute : généralité, habitude, loi ou représentation.','CP 5.66 (1903) ; CP 2.242'],
 ['Préscision','Attention abstraite à un aspect sans supposer l’autre ; distincte de la simple distinction de sens et de la dissociation psychologique. L’opération peut être asymétrique.','On a New List of Categories, § 5'],
 ['Représentamen','Premier corrélat d’une relation sémiotique ; ce qui tient lieu d’un objet sous un rapport déterminé, en déterminant un interprétant.','CP 2.242 (1903)'],
 ['Objet du signe','Ce à quoi le signe renvoie et qui contraint sa signification. Il n’est pas nécessairement un objet matériel, ni le signifiant lui-même.','CP 2.242–2.243 (1903)'],
 ['Interprétant','Corrélat médiateur déterminé par le signe dans sa relation à l’objet ; il peut à son tour faire signe. Ce n’est pas la personne qui interprète.','CP 2.242 (1903)'],
 ['Sémiose','Processus relationnel par lequel un signe fait médiatiser son objet dans un interprétant. Le système ne se réduit pas à l’association de deux termes.','CP 2.242 ; SEP § 1']]],
 ['Trois axes de classification',[
 ['Qualisigne','Qualité envisagée en tant qu’elle peut signifier ; son incarnation rend possible son exercice effectif, sans constituer son caractère de qualité.','CP 2.244'],
 ['Sinsigne','Occurrence ou événement singulier effectivement signifiant ; les qualités qu’il incarne participent à sa fonction.','CP 2.245'],
 ['Légisigne','Type général ou loi de signe qui agit par des occurrences singulières, ses répliques.','CP 2.246'],
 ['Réplique (Peirce)','Occurrence individuelle d’un légisigne : une inscription particulière réalise un type qui ne se réduit pas à cette seule inscription.','CP 2.246 ; 2.258–2.263'],
 ['Icône','Signe qui renvoie à son objet par un caractère intrinsèque commun ou une analogie de structure. Il n’est pas limité à une ressemblance visuelle.','CP 2.247'],
 ['Indice','Signe relié à son objet par une connexion de fait ; l’indice attire l’attention vers ce qui l’a déterminé ou l’affecte.','CP 2.248'],
 ['Symbole','Signe dont le rapport à l’objet dépend d’une règle, d’une habitude ou d’une convention ; il n’est pas simplement une métaphore.','CP 2.249'],
 ['Rhème','Signe interprété comme possibilité qualitative, à la manière d’un terme ou d’un prédicat non saturé ; il ne prétend pas encore affirmer un fait.','CP 2.250'],
 ['Dicisigne','Signe interprété comme représentant son objet sous le rapport de l’existence effective ; l’énoncé assertif en est un cas important, mais pas le seul.','CP 2.251 ; 2.257'],
 ['Argument','Signe compris selon une règle de passage des prémisses à une conclusion ; son interprétation engage une forme de raisonnement.','CP 2.252 ; 2.263']]],
 ['Enquête et clarification',[
 ['Doute (Peirce)','Perturbation effective d’une croyance qui suscite une recherche ; distincte de l’exercice verbal d’un doute universel.','The Fixation of Belief, §§ III–IV'],
 ['Croyance','Disposition stabilisée à agir ou à raisonner d’une certaine façon, et non simple assentiment à une phrase.','The Fixation of Belief, §§ III–IV ; How to Make Our Ideas Clear, § II'],
 ['Enquête','Activité déclenchée par le doute, qui éprouve et révise les croyances. Sa réussite ne se confond pas avec le retour subjectif au confort.','The Fixation of Belief, §§ IV–V'],
 ['Habitude','Disposition générale à se conduire d’une certaine manière dans des conditions pertinentes ; elle participe à la généralité de la pensée et peut se transformer.','How to Make Our Ideas Clear, § II'],
 ['Maxime pragmatique','Clarifier une conception en déterminant les différences pratiques concevables qu’entraînerait son objet dans des circonstances déterminées.','How to Make Our Ideas Clear, §§ II–III'],
 ['Abduction','Formation d’une hypothèse explicative pour rendre intelligible un fait surprenant ; son statut est conjectural, non démonstratif.','CP 5.172, 5.189 (1903)'],
 ['Déduction','Développement des conséquences qui suivraient de prémisses ou d’une hypothèse ; ne suffit pas à établir empiriquement ces prémisses.','Deduction, Induction, and Hypothesis (1878) ; CP 5.171–5.172'],
 ['Induction','Dans le modèle de recherche mûr, confrontation réglée des conséquences d’une hypothèse aux observations pour apprécier sa tenue ; révisable.','CP 5.171–5.172 ; IEP, Peirce’s Logic'],
 ['Faillibilisme','Toute croyance de fait est susceptible de révision ; cette possibilité ne dispense pas de chercher des raisons ou d’éprouver les hypothèses.','The Fixation of Belief, § V ; repère de synthèse, IEP']]]
];
peirceGloss.push(
 ['Sémiotique tardive · objets et interprétants',[
 ['Objet immédiat (Peirce)','L’objet tel que ce signe le présente sous un rapport déterminé ; cette présentation peut être partielle ou erronée.','Lettre à James, 14 mars 1909'],
 ['Objet dynamique (Peirce)','Ce à quoi renvoie le signe et qui contraint sa relation de signification ; le signe ne l’épuise pas. Il peut aussi être fictif, selon le domaine de référence.','Lettre à James, 14 mars 1909'],
 ['Expérience collatérale','Connaissance ou expérience de l’objet et de la situation que le signe présuppose sans pouvoir tout transmettre.','Lettres à Welby, 23 déc. 1908, et à James, 14 mars 1909'],
 ['Interprétant immédiat','L’interprétabilité attachée au signe, abstraction d’une possibilité de compréhension, distincte de l’effet sur cet interprète à cet instant.','Lettre à Welby, 14 mars 1909 ; CP 8.314'],
 ['Interprétant dynamique','Détermination effectivement produite par le signe dans un acte particulier d’interprétation ; elle peut être erronée.','Lettres du 14 mars 1909 à Welby et James'],
 ['Interprétant final','Norme conditionnelle de l’interprétation adéquate si les conditions permettent au signe de déployer son effet ; non une dernière réaction garantie dans le temps.','Lettre à Welby, 14 mars 1909'],
 ['Interprétant émotionnel','Effet signifiant consistant en une qualité de sentiment. Il ne prouve pas à lui seul que le signe est compris correctement.','CP 5.475 (1907)'],
 ['Interprétant énergétique','Effort mental ou corporel produit par un signe en tant que signe ; occurrence singulière et non disposition générale.','CP 5.475–5.476 (1907)'],
 ['Interprétant logique','Effet signifiant concernant une généralité ou un concept ; dans l’analyse de 1907, son terme ultime est recherché dans un changement d’habitude.','CP 5.476–5.477 (1907)'],
 ['Changement d’habitude','Modification d’une disposition générale à agir ou raisonner, plutôt qu’une action individuelle ou une simple reformulation verbale.','CP 5.476 (1907)'],
 ['Assertion (Peirce)','Acte par lequel une proposition est affirmée et celui qui l’énonce engage sa responsabilité ; distinct de la proposition considérée comme signe assertible.','Lettre à Welby, 12 oct. 1904'],
 ['Significs (Welby)','Étude et méthode pratique de l’expression, de l’interprétation et de la portée de la signification, comprenant les trois registres sense, meaning et significance.','Welby, Significs, 1911'],
 ['Trichotomies tardives','Projet de divisions supplémentaires de la relation sémiotique : 28 possibilités pour six critères ordonnés et projection de 66 pour dix. L’ordre complet des dix divisions reste controversé.','Lettre à Welby, 23 déc. 1908 ; SEP § 4.3']
 ]]);
GLOSS_CONTEXT_AUTHORS[peirceContext]='Peirce';
for(const [,terms] of peirceGloss)for(const [term,definition,sources] of terms){
 if(!GLOSS[term])GLOSS[term]={hook:definition,definition,steps:[],connections:[],guardrail:'Lire le contexte peircien avant de le rapprocher d’un usage deleuzien.',sources};
 addGlossContext(term,peirceContext,{hook:'',definition,sources:'Peirce, '+sources});
}
// Preserve existing local cinema regimes; add explicit distinctions where a label is shared.
for(const [name,context,extra] of [
 ['Dicisigne','Cinéma 1. L’image-mouvement','Chez Peirce, signe de fait, dont une proposition est un cas ; chez Deleuze, perception saisie dans une autre perception.'],
 ['Dicisigne','Cinéma 2. L’image-temps','Le terme désigne ici un pôle de composition de l’image-perception ; ne pas le classer comme dicisigne peircien sans une analyse indépendante.'],
 ['Reume','Cinéma 1. L’image-mouvement','Le reume deleuzien décrit une perception fluide ; il ne constitue pas un synonyme du rhème peircien, qui indique une possibilité qualitative.'],
 ['Reume','Cinéma 2. L’image-temps','Le reume est une transformation du vocabulaire et non le rhème de Peirce.'],
 ['Icône','Cinéma 1. L’image-mouvement','Peirce analyse la relation du signe à son objet ; Deleuze nomme ici l’affect et son expression. Une icône filmique n’est donc pas nécessairement iconique au sens de Peirce.'],
 ['Icône','Cinéma 2. L’image-temps','L’icône est réélaborée comme signe de composition de l’image-affection, et non catégorie générale de ressemblance.'],
 ['Qualisigne / potisigne','Cinéma 2. L’image-temps','Le qualisigne peircien est une qualité signifiante ; le couple qualisigne/potisigne désigne chez Deleuze le signe génétique de l’affect dans un espace quelconque.'],
 ['Indice cinématographique','Cinéma 2. L’image-temps','Le signe fait inférer une situation depuis une action ou un effet ; le lien indiciel chez Peirce n’implique pas en lui-même cette fonction narrative.'],
 ['Symbole cinématographique','Cinéma 2. L’image-temps','Un symbole peircien renvoie à son objet par une loi ou une habitude ; la catégorie deleuzienne rend la comparaison de relations abstraites sensible.'],
 ['Interprétant','Cinéma 2. L’image-temps','Le troisième corrélat de la relation peircienne ne doit pas être assimilé au spectateur ; la classification deleuzienne des images ne se déduit pas de ce troisième corrélat.']
]){const before=GLOSS_CONTEXTS[name]?.[context];if(before)whReviseContext(name,context,{definition:before.definition+' '+extra},'Confrontation ciblée : Peirce, CP 2.242–2.263 ; Cinéma 1, glossaire (PDF 328–330) ; Cinéma 2, II, § 2 (PDF 47–53).')}
const peirceClasses=[
 ['111','Qualisigne iconique rhématique','Une tonalité rouge en tant que qualité susceptible d’évoquer une qualité semblable.'],
 ['211','Sinsigne iconique rhématique','Un croquis individuel : sa structure permet d’imaginer l’agencement d’un lieu.'],
 ['221','Sinsigne indiciel rhématique','Une trace effective au sol qui attire l’attention sur le passage qui l’a laissée.'],
 ['222','Sinsigne indiciel dicent','Une girouette à un instant donné, en tant qu’elle renseigne sur la direction actuelle du vent.'],
 ['311','Légisigne iconique rhématique','Un type de diagramme de proportion, dont chaque réalisation permet d’appréhender la même structure.'],
 ['321','Légisigne indiciel rhématique','Le démonstratif « ceci » : type général dont l’occurrence désigne en fonction de la situation.'],
 ['322','Légisigne indiciel dicent','Un cri d’annonce public qui, lorsqu’il est effectivement lancé, renseigne sur la situation actuelle.'],
 ['331','Légisigne symbolique rhématique','Le terme général « caméra », pris isolément, sans affirmer l’existence d’une caméra particulière.'],
 ['332','Légisigne symbolique dicent','L’énoncé « la caméra est prête », considéré comme proposition.'],
 ['333','Légisigne symbolique argumentatif','Un argument qui conclut selon une règle d’inférence rendue intelligible par ses prémisses.']
];
const peirceCourse=[
 {k:'origins',title:'1. Pourquoi une pensée des signes ?',problem:'Comment l’expérience multiple peut-elle devenir intelligible ?',result:'La représentation est une opération de médiation, non un simple double de la chose.',refs:['categories'],detail:'La liste de 1867 et l’opération de préscision',
 paragraphs:[
 'Sur un plateau, la lumière d’un voyant change ; une porte résiste ; une personne fait signe d’attendre. Là où nous pourrions n’apercevoir que des choses successives, nous distinguons des qualités, des rapports de fait et des significations. Peirce ne commence pas par chercher ce que chacune de ces choses symbolise. Il demande ce qui rend leur expérience intelligible.',
 'Dans sa <em>Nouvelle liste de catégories</em> de 1867, il examine comment la diversité de ce qui se présente peut être unifiée dans une proposition. Il ne suffit pas de nommer la chose : pour lui attribuer une qualité, il faut dégager un caractère ; pour la comparer, il faut la mettre en rapport avec autre chose ; pour rendre intelligible le rapport, une médiation devient indispensable.',
 'Le problème du signe surgit donc de la logique de la relation. La représentation ne juxtapose pas simplement une chose et une image qui lui ressemble. Quelque chose rend leur rapport intelligible. Cette exigence conduira Peirce à distinguer trois dimensions irréductibles du phénomène.'
 ],depth:[
 'Aux §§ 5–11, Peirce recherche les conceptions intermédiaires entre la substance (ce qui est présent) et l’être (l’unité exprimée par la copule). Dans cette architecture précoce, il distingue qualité, relation et représentation ; la théorie mûre des catégories ne se réduit pas exactement à cette liste de cinq conceptions.',
 'La préscision permet d’isoler par l’attention un aspect sans poser l’autre. On peut considérer une tonalité de rouge indépendamment de la porte rouge ; la relation à cette porte présuppose néanmoins qu’une détermination qualitative soit possible. La dissociation d’images dans l’imagination et la distinction des significations ne constituent pas la même opération logique. Ce caractère asymétrique prépare la hiérarchie des catégories.'
 ],q:'Pourquoi la relation signe–objet ne suffit-elle pas à expliquer la représentation ?',a:'Parce qu’il faut encore rendre intelligible sous quel rapport le signe vaut pour l’objet. La médiation n’est pas un troisième objet ajouté arbitrairement.'},
 {k:'categories',title:'2. Priméité, secondéité, tiercéité',problem:'Que distinguons-nous lorsque nous éprouvons, rencontrons et comprenons ?',result:'Trois dimensions, non trois degrés de développement psychologique.',refs:['categories','sep'],detail:'La qualité, le fait et la médiation',
 paragraphs:[
 'Considérons le rouge du voyant pour lui-même, sans savoir à quoi il appartient ni ce qu’il annonce. Nous isolons une qualité possible : c’est la <strong>priméité</strong>. Ne la confondons pas avec le moment physique où notre œil perçoit effectivement le voyant.',
 'Lorsque nous essayons d’ouvrir une porte et que celle-ci résiste, notre effort rencontre autre chose que lui. Ce rapport effectif, qui peut nous surprendre, relève de la <strong>secondéité</strong>. Nous n’avons pas besoin de connaître la règle qui explique la résistance pour la rencontrer.',
 'Enfin, le voyant rouge nous fait attendre parce qu’une règle du plateau relie cette couleur à une prise en cours. La relation n’est plus seulement une rencontre entre deux faits : une généralité rend leur rapport intelligible et peut déterminer d’autres situations. C’est la <strong>tiercéité</strong>.',
 'Les trois dimensions peuvent être présentes dans un même acte. Elles ne constituent ni une chronologie « sentir puis agir puis réfléchir », ni un classement exhaustif des objets concrets en trois boîtes.'
 ],depth:[
 'La qualité considérée pour elle-même ne demande pas une seconde chose. En revanche, la confrontation implique des termes déterminés et la médiation suppose une diversité à mettre en rapport. Un don se distingue ainsi de deux mouvements d’objets : le fait que A remette un objet à B comme destinataire s’inscrit dans une relation qui ne se résume pas à leur succession physique.',
 'Le caractère général d’une règle n’implique pas qu’un esprit humain doive la représenter à chaque occurrence. La tiercéité concerne aussi la médiation, l’habitude et la loi. Cette extension explique pourquoi Peirce n’élabore pas seulement une psychologie de la perception.'
 ],table:{heads:['Dimension','Ce qui est considéré','Exemple de travail','À ne pas confondre'],rows:[['Priméité','Une qualité en elle-même.','Le rouge comme possibilité qualitative.','Le voyant effectivement allumé.'],['Secondéité','Une rencontre de fait.','La porte qui résiste.','La loi mécanique ou la signification.'],['Tiercéité','Une médiation générale.','La règle qui rend le voyant intelligible.','La troisième chose dans une série.']]},q:'Une image rouge est-elle nécessairement une image de priméité au sens exclusif ?',a:'Non. La qualité est isolable, mais l’image effective comporte des circonstances et peut être investie de significations. Les catégories sont des aspects de l’analyse.'},
 {k:'sign',title:'3. Comment un signe fait-il signe ?',problem:'Qu’est-ce qui rend un rapport signifiant plutôt que simplement physique ?',result:'Le signe, son objet et son interprétant forment une relation triadique.',refs:['definitions','triad','sep'],detail:'L’interprétant n’est pas le spectateur',
 paragraphs:[
 'Une empreinte humide sur le sol du studio peut être l’indice d’un passage. Le signe est la trace telle qu’elle fonctionne comme signe. Son objet est le passage auquel elle renvoie. Mais la présence d’eau et la présence d’une personne antérieure ne suffisent pas à constituer une signification : un rapport doit être médiatisé.',
 'Ce que Peirce appelle <strong>interprétant</strong> n’est pas le technicien qui regarde la trace. C’est la détermination suscitée par le signe dans son rapport à l’objet : par exemple, comprendre qu’un passage a pu avoir lieu. Cette compréhension peut à son tour être exprimée par un nouveau signe, puis précisée ou rectifiée.',
 'L’objet ne se réduit pas à ce que nous croyons actuellement de lui. La trace peut provenir d’un chariot plutôt que d’une chaussure. Le signe nous met en relation avec quelque chose qui peut résister à notre interprétation ; une enquête peut améliorer cette relation.',
 'La sémiose n’est donc ni une traduction de toutes choses en mots, ni une libre association illimitée. Elle organise des médiations susceptibles d’être éprouvées, approfondies et corrigées.'
 ],depth:[
 'Le texte de 1903 (CP 2.242) définit la relation par ses trois corrélats : représentamen, objet et interprétant. Le troisième corrélat peut remplir à son tour la fonction du premier par rapport au même objet. C’est une structure de détermination, et non la description de trois objets successifs. Le texte de 1903 distingue en outre le représentamen général du signe dont un interprétant est une cognition ; l’usage du vocabulaire évolue selon les textes.',
 'Dans ses élaborations tardives, Peirce distingue notamment l’objet tel que le signe le présente et l’objet qui détermine effectivement la relation, puis plusieurs statuts de l’interprétant. On n’ajoutera pas ces divisions à la classification de 1903 comme si elle les contenait déjà. Les quatre derniers moments montrent pourquoi ces distinctions deviennent nécessaires, sans les rétroprojeter dans le Syllabus de 1903.'
 ],q:'Dans l’exemple de l’empreinte, la personne qui enquête est-elle l’interprétant ?',a:'Non : elle est l’interprète. L’interprétant est la médiation produite par le signe, par exemple la compréhension provisoire que quelque chose est passé.'},
 {k:'axes',title:'4. Les trois questions qui classent un signe',problem:'Pourquoi icône, indice et symbole ne forment-ils pas toute la sémiotique ?',result:'Trois trichotomies répondent à trois questions différentes.',refs:['triad','sep'],detail:'Ne pas mélanger le type, l’objet et la valeur de l’interprétation',
 paragraphs:[
 'Un plan d’un décor peut ressembler à la géométrie du lieu ; une photo de repérage provient d’une interaction avec le lieu réel ; un panneau portant un nom de pièce fonctionne par un usage appris. Cette première comparaison concerne la manière dont un signe renvoie à son objet : <strong>icône, indice, symbole</strong>.',
 'Mais une occurrence unique d’un panneau et le modèle reproductible de ce panneau ne sont pas la même chose. Il faut une autre question : le signe fonctionne-t-il comme qualité, occurrence ou type général ? Peirce distingue à cet endroit qualisigne, sinsigne et légisigne.',
 'Il reste enfin à déterminer ce que le signe donne à comprendre : une possibilité, un fait soumis à vrai ou faux, ou une inférence. C’est la troisième famille : rhème, dicisigne, argument.',
 'Une photo peut présenter une ressemblance, une connexion physique avec ce qui a été photographié et des usages conventionnels. L’analyse retient les aspects selon lesquels elle fonctionne ici. Peirce ne donne pas une étiquette immuable à chaque support matériel.'
 ],depth:[
 'Un légisigne existe comme type général, mais il agit au moyen de répliques singulières. Le mot « porte » imprimé ici et le même mot écrit dans le scénario sont des occurrences différentes d’un même type. Une convention déterminée ne se réduit à aucune de ses occurrences.',
 'Un rhème ne prétend pas constater un fait : le terme « rouge » indique une possibilité. Un dicisigne peut renseigner sur un état effectif, y compris sans phrase verbale (une girouette orientée). Un argument fait intervenir la règle qui autorise le passage à une conclusion. Ces trois fonctions analytiques ne correspondent pas à trois supports réservés, comme mot, photo et texte.'
 ],table:{heads:['Question posée','Qualité (1)','Fait (2)','Généralité (3)'],rows:[['Le signe en lui-même','Qualisigne','Sinsigne','Légisigne'],['Son rapport à l’objet','Icône','Indice','Symbole'],['Son rapport à l’interprétant','Rhème','Dicisigne','Argument']]},q:'Le mot « porte » et une occurrence de ce mot sur un panneau sont-ils exactement du même ordre ?',a:'Le mot comme type général relève du légisigne ; son inscription singulière en est une réplique. Son rapport symbolique à l’objet relève d’un autre axe.'},
 {k:'classes',title:'5. Comment neuf termes donnent dix classes',problem:'Pourquoi les 27 combinaisons formelles ne sont-elles pas toutes admissibles ?',result:'La dépendance des trois axes impose dix combinaisons dans la taxinomie de 1903.',refs:['triad','sep'],detail:'La construction des dix classes (1903)',
 paragraphs:[
 'Si l’on juxtapose trois choix pour chacune des trois questions, on obtient 27 triplets. Mais ces choix ne sont pas indépendants. Une simple qualité ne dispose pas par elle-même de la connexion effective exigée d’un indice ; elle ne peut pas non plus imposer seule une loi symbolique.',
 'Dans la reconstruction standard du système de 1903, on attribue à chaque ligne des valeurs 1, 2 et 3. L’ordre des trois chiffres est : mode du signe, relation à l’objet, relation à l’interprétant. Une combinaison est admissible si le premier chiffre est au moins égal au deuxième et le deuxième au moins égal au troisième. Il reste exactement dix associations.',
 'Ainsi, 111 est possible : une qualité signifiante par ressemblance, interprétée comme possibilité. 122 ne l’est pas : une qualité pure ne suffit pas à constituer une connexion de fait. 333 est possible : un type général symbolique compris comme argument. L’ordre est une règle de dépendance de cette classification, non une hiérarchie de valeur artistique.',
 'La carte des dix classes appartient à une étape historique du travail de Peirce. Les classifications tardives introduisent d’autres distinctions. Il serait incorrect de présenter ces dix classes comme tout le système achevé de Peirce.'
 ],depth:[
 'La matrice ci-dessous déplie les noms parfois abrégés du texte de 1903. Les nombres sont ceux des catégories appliquées successivement aux trois aspects, et non des numéros de chapitre. Le but est de pouvoir reconstruire le système sans le réciter.',
 'Dans le manuscrit, l’indice suppose une connexion effective et ne saurait être un qualisigne ; le symbole implique un légisigne ; le dicisigne ne peut être une pure icône et l’argument implique un symbole. Ces restrictions expliquent la matrice. Le manuscrit étudie aussi les répliques : un légisigne indiciel rhématique se réalise par une occurrence indicielle rhématique ; un argument symbolique général s’exprime par des occurrences singulières. Un croquis particulier et le type de diagramme dont il est une occurrence diffèrent au premier axe, même si les deux fonctionnent iconiquement. Une girouette peut renseigner sur un fait actuel, sans qu’il soit nécessaire qu’elle produise un énoncé verbal. Il faut donc distinguer la forme matérielle de la fonction logique.'
 ],table:{heads:['Combinaison','Classe','Exemple de travail'],rows:peirceClasses},q:'Pourquoi le triplet 312 est-il exclu ?',a:'Un légisigne peut être iconique, mais lorsqu’il fonctionne iconiquement (second chiffre 1), le troisième axe ne peut pas être 2 : il ne constate pas par ce seul rapport un fait actuel.'},
 {k:'inquiry',title:'6. L’enquête : du doute à la mise à l’épreuve',problem:'Comment une croyance se stabilise-t-elle sans devenir dogmatique ?',result:'Former une hypothèse, en déduire des conséquences, les éprouver.',refs:['belief','inference','triad','mature'],detail:'Quatre façons de fixer une croyance et trois opérations de recherche',
 paragraphs:[
 'Sur le plateau, le voyant reste rouge alors que la prise semble terminée. Une habitude jusque-là satisfaisante ne guide plus l’action. Ce trouble est le point de départ de l’enquête chez Peirce : le doute effectif interrompt une croyance et nous oblige à chercher une détermination meilleure.',
 'Nous supposons qu’un relais s’est bloqué. Cette hypothèse rendrait intelligible la persistance du voyant : c’est l’<strong>abduction</strong>. Nous en déduisons que le voyant devrait rester allumé lors d’une commande indépendante. Puis nous procédons à des essais qui permettent de confronter la prédiction aux faits : c’est le travail inductif de vérification.',
 'Une hypothèse intelligible peut pourtant être fausse : une nouvelle donnée peut indiquer que la commande est encore active. Déduire une conséquence correcte ne démontre pas à lui seul l’hypothèse ; constater plusieurs résultats compatibles n’exclut pas non plus toutes les autres explications.',
 'Le point n’est pas d’avoir absolument raison dès le départ. C’est de rendre ses croyances révisables par une enquête qui ne dépend pas seulement de ses préférences.'
 ],depth:[
 'Dans The Fixation of Belief (1877), Peirce examine quatre manières de rendre une croyance stable : la ténacité résiste aux objections ; l’autorité impose une opinion ; la méthode a priori privilégie des idées jugées raisonnables ; la science s’appuie sur des réalités dont les caractères ne dépendent pas de nos préférences. Les trois premières peuvent stabiliser des opinions, mais n’offrent pas de la même façon un principe commun de correction.',
 'En 1878, Peirce distingue déduction, induction et hypothèse à partir des fonctions de règle, de cas et de résultat. La conception de l’abduction se transforme ensuite : les formulations de 1903 (CP 5.172, 5.189) en font la proposition conjecturale d’une explication, distincte de l’épreuve inductive. L’enquête en trois gestes est une reconstruction du modèle mûr, non le simple tableau des syllogismes de 1878. Dans le MS 540, Peirce distingue notamment déduction nécessaire et probable, et plusieurs opérations d’induction : notre exemple isole l’épreuve expérimentale d’une prédiction, non toute sa théorie de la preuve.'
 ],table:{heads:['Opération','Fonction dans l’enquête','Ce qu’elle ne garantit pas'],rows:[['Abduction','Proposer une explication d’un fait surprenant.','Que l’explication soit vraie.'],['Déduction','Déterminer les conséquences de l’hypothèse.','Que les prémisses soient empiriquement vérifiées.'],['Induction','Évaluer les conséquences par des observations réglées.','Que la conclusion soit définitive.']]},q:'Un essai qui confirme une conséquence du relais bloqué prouve-t-il que ce relais est en cause ?',a:'Non. D’autres hypothèses pourraient rendre compte du résultat ; la confirmation constitue un élément de l’enquête, non une démonstration de la cause.'},
 {k:'pragmatic',title:'7. Une idée claire se reconnaît à ce qu’elle change',problem:'Comment distinguer deux conceptions qui semblent identiques en discours ?',result:'La maxime pragmatique explicite les différences pratiques concevables.',refs:['clarity','belief'],detail:'La signification comme disposition conditionnelle, non comme utilité immédiate',
 paragraphs:[
 'Dire qu’une porte est « verrouillée » semble clair, car nous savons employer le mot. Mais distinguer verrouillée, coincée ou seulement fermée exige autre chose. Que devrait-il se passer si l’on actionne la poignée, si l’on dispose de la clé, si l’on change la pression exercée ? La conception se précise par les différences que ces conditions permettraient d’observer.',
 'Dans How to Make Our Ideas Clear (1878), Peirce oppose à la seule familiarité des idées et à leur définition abstraite une troisième exigence : élaborer ce que leur objet impliquerait de pratiquement concevable. Il ne s’agit pas de choisir l’idée qui nous arrange ni de recommander l’action aveugle.',
 'Cette méthode explique pourquoi les signes, les habitudes et l’enquête appartiennent à un même projet. Comprendre un signe, c’est pouvoir déterminer ce qu’il rend intelligible ; clarifier une conception, c’est rendre explicite la conduite ou l’expérience qu’elle implique ; mettre à l’épreuve, c’est permettre au réel de modifier nos croyances.',
 'Le dossier a ainsi parcouru une logique : des catégories nécessaires à la représentation jusqu’au contrôle des effets de nos conceptions. Avec Deleuze, une autre question surgit : comment une image de cinéma produit-elle ses propres types et ses propres signes, indépendamment d’un modèle linguistique ? Cette confrontation est développée en annexe.'
 ],depth:[
 'Peirce prend notamment l’exemple de la dureté : il ne suffit pas de reconnaître le mot ; il faut envisager les conditions dans lesquelles un corps résiste à certaines opérations. Les conséquences sont concevables et conditionnelles ; elles ne se limitent pas à un effet déjà produit ici et maintenant.',
 'La recherche de croyances contrôlables n’équivaut pas à l’affirmation que le vrai serait ce qui satisfait actuellement un individu. Peirce relie la réalité à ce qui contraint une enquête susceptible d’être poursuivie et corrigée. Le texte de 1907 approfondit cette disposition en distinguant plusieurs effets du signe ; nous y revenons après la double distinction entre objets et interprétants.'
 ],q:'Si deux concepts ont la même définition verbale, sont-ils nécessairement équivalents ?',a:'La méthode demande de préciser leurs conséquences concevables dans les situations pertinentes. Une différence dans ces conséquences révèle une différence de conception.'}
];
// V11.7 — continuation of the Peirce course: keep the 1903 matrix intact.
const peirceLateClasses=[];
function peirceLatePatterns(prefix,last){
 if(prefix.length===6){peirceLateClasses.push([prefix,prefix.split('1').length-1,prefix.split('2').length-1,prefix.split('3').length-1].map(String));return}
 for(let i=1;i<=last;i++)peirceLatePatterns(prefix+i,i);
}
peirceLatePatterns('',3);
peirceCourse.push(
 {k:'objects',title:'8. Le signe ne contient pas tout son objet',problem:'Comment un signe peut-il se tromper sur ce dont il parle ?',result:'Distinguer ce que le signe représente de ce qui contraint sa référence.',refs:['welby1904','welby1908','james1909'],detail:'L’objet immédiat, l’objet dynamique et l’expérience collatérale',
 paragraphs:[
 'Une photographie de repérage montre un espace apparemment vide. Nous préparons le tournage comme si la pièce n’avait aucun obstacle. À notre arrivée, un pilier masque la circulation : il se trouvait hors champ. La photo ne change pas d’objet parce que notre compréhension du lieu se corrige. Elle n’en donnait qu’une présentation partielle.',
 'Dans les lettres de 1904 à 1909, Peirce approfondit cette différence. L’objet immédiat est le lieu tel qu’il est représenté par ce signe ; l’objet dynamique est ce dont cette présentation dépend et qu’elle ne peut épuiser. Le pilier ne surgit pas en vertu de notre interprétation. L’expérience du lieu empêche au contraire que l’image suffise à fixer ce qui est vrai du lieu.',
 'Pour comprendre de quel lieu parle la photo, il faut encore connaître le repère du tournage, l’orientation du photographe ou les autres images du dossier. C’est le rôle de l’expérience collatérale : le signe ne procure pas par lui-même toute la connaissance nécessaire à l’identification de son objet.',
 'L’objet dynamique n’est pourtant pas nécessairement une chose matériellement présente. Si nous lisons le scénario d’un lieu fictif, ce que le texte permet de déterminer du monde de la fiction contraint la lecture. Dans la lettre à James du 14 mars 1909, Peirce écarte précisément le terme d’objet réel comme désignation générale, parce que la référence peut être fictive.'
 ],depth:[
 'Les deux objets ne constituent pas deux choses placées l’une derrière l’autre. Ils répondent à deux questions sur le même rapport : comment l’objet est-il donné dans le signe, et qu’est-ce qui détermine cette relation ? La lettre du 23 décembre 1908 nomme l’objet extérieur au signe « dynamoïde » et décrit l’objet immédiat comme l’indication qui permet d’y accéder.',
 'Peirce précise en 1909 qu’un énoncé erroné reste déterminé par ce dont il parle. Sans rapport à l’objet, il ne pourrait même pas le représenter faussement. Il ne faut donc pas confondre la détermination sémiotique avec la conformité vraie d’une représentation, ni réduire toute détermination à une causalité physique.',
 'L’expérience collatérale n’ajoute pas un quatrième corrélat à la triade. Elle concerne les conditions de connaissance nécessaires pour interpréter le renvoi. Dans l’exemple du lieu photographié, vérifier le plan et visiter la pièce permettent de produire des signes plus adéquats.'
 ],table:{heads:['Distinction','Dans la photographie de repérage','Ce qui est éprouvé'],rows:[
 ['Objet immédiat','La pièce telle qu’elle apparaît dans le cadrage.','Ce que le signe présente.'],
 ['Objet dynamique','Le lieu dont dépend la photographie.','Ce qui contraint et peut corriger ce que nous en disons.'],
 ['Expérience collatérale','Les informations de repérage et la visite.','Ce qui permet de retrouver et préciser le référent.']
 ]},q:'Une photographie qui laisse croire à tort que la pièce est vide a-t-elle nécessairement changé d’objet ?',a:'Non. L’objet immédiat peut être incomplet ; l’objet dynamique contraint la relation. La représentation peut conduire à une erreur sur le même lieu.'},
 {k:'interpretants',title:'9. Comprendre, réagir, pouvoir rectifier',problem:'Comment une interprétation effective peut-elle être jugée insuffisante ?',result:'L’interprétabilité, l’effet produit et la norme d’interprétation ne se confondent pas.',refs:['welby1904','james1909','welby1909'],detail:'Les trois interprétants de 1909',
 paragraphs:[
 'Un message de régie annonce : « accès fermé ». Avant même de connaître la porte concernée, nous comprenons le genre de restriction qu’un tel message peut signifier. Cette interprétabilité relève de l’interprétant immédiat : elle ne désigne pas le premier sentiment que nous aurions effectivement éprouvé.',
 'Un assistant comprend alors que l’accès du quai est fermé, modifie son trajet et informe son équipe. C’est un interprétant dynamique : une interprétation a eu lieu et produit un effet. Elle peut pourtant être inadéquate si le message concernait une autre porte.',
 'Une clarification du lieu, de la durée et des personnes concernées permettrait de comprendre et de suivre correctement la restriction. L’interprétant final désigne la norme conditionnelle de cette compréhension adéquate, non la dernière réaction réellement produite. Le fait que tous aient spontanément pris le mauvais chemin ne rend pas leur interprétation correcte.',
 'Nous pouvons dès lors mieux saisir l’articulation de la sémiotique à l’enquête. Les signes autorisent des interprétations effectives ; leurs objets et les conditions pertinentes permettent de corriger ce qui a été compris. Il ne s’agit pas de choisir arbitrairement une lecture parmi des lectures équivalentes, ni d’attendre une fin historique de toute interprétation.'
 ],depth:[
 'Dans la lettre du 14 mars 1909 à James, Peirce examine une question concernant le temps qu’il fait et sa réponse : ce que le signe exprime intelligiblement, ce qui advient à son interprète et la portée de ce qui est demandé ne coïncident pas. La distinction se précise dans sa correspondance avec Welby, à partir de la possibilité d’interpréter, de l’effet singulier et de l’effet qui serait atteint dans des conditions adéquates.',
 'Cette troisième dimension ne consiste pas nécessairement en un nouvel énoncé mental. Dans un ordre de travail correctement compris, elle peut concerner la conduite qui serait appropriée sous les conditions requises. Elle ne s’identifie ni à la volonté de celui qui parle, ni à une prédiction psychologique de tous les effets réels.',
 'L’articulation 1909 permet de distinguer deux sortes de correction : mieux saisir ce que dit ce signe, et mieux connaître ce dont il parle. Les deux peuvent se développer ensemble à travers d’autres signes.'
 ],table:{heads:['Interprétant','Statut','Dans le message de régie'],rows:[
 ['Immédiat','Possibilité intelligible, attachée au signe.','Comprendre ce que peut vouloir dire un accès fermé.'],
 ['Dynamique','Effet interprétatif réellement produit.','Identifier une porte et modifier le trajet, fût-ce à tort.'],
 ['Final','Norme conditionnelle de l’interprétation adéquate.','Comprendre la restriction dans ses conditions et en tirer la conduite pertinente.']
 ]},q:'Si toute une équipe comprend un message de la même façon, cela constitue-t-il son interprétant final ?',a:'Pas nécessairement. L’accord effectif est un ensemble de réponses dynamiques ; l’interprétant final concerne ce que le signe déterminerait dans les conditions d’une interprétation adéquate.'},
 {k:'effects',title:'10. Ce que les signes font aux dispositions',problem:'Comment distinguer un sentiment, un effort et une transformation durable ?',result:'La signification ne se réduit ni à une représentation ni à une réaction singulière.',refs:['welby1904','pragmatic1907','welby1909','significs'],detail:'Effets du signe et dialogue avec Victoria Welby',
 paragraphs:[
 'À la lecture d’une nouvelle consigne de coordination, nous ressentons d’abord une inquiétude : va-t-on manquer de temps ? Puis nous nous efforçons de comprendre l’organisation proposée et de déplacer le matériel. Enfin, si nous saisissons le principe qui justifie la consigne, nous pouvons apprendre à réorganiser d’autres tournages en fonction de contraintes analogues. Le signe n’a pas produit trois fois le même effet.',
 'Dans le manuscrit de 1907 sur le pragmatisme, Peirce distingue un effet émotionnel, un effort énergétique et un effet logique. Un sentiment, même intense, ne suffit pas à garantir la compréhension ; un effort ponctuel n’équivaut pas non plus au sens d’un concept général. La transformation de la manière de se conduire dans un ensemble de situations manifeste un autre degré de généralité.',
 'Le problème rejoint la réflexion de la philosophe Victoria Welby sur l’expression et l’interprétation. Dans son article de 1911, elle distingue sense, meaning et significance : le registre de la réponse à une situation, l’intention qu’un usage cherche à communiquer, puis la portée de l’expression au-delà de cette intention.',
 'Peirce discute ces distinctions avec elle en 1909. Une divergence essentielle subsiste : ce que le réalisateur veut communiquer et ce que le spectateur comprend effectivement peuvent différer. Le meaning de Welby, dans cette comparaison, vise l’intention de signifier ; l’interprétant dynamique vise l’effet effectivement obtenu. La proximité des triades n’est pas leur identité.'
 ],depth:[
 'Dans CP 5.475–5.477, Peirce réfléchit à ce qui peut mettre un terme à l’analyse du sens d’un concept intellectuel. Si nous répondons par un autre signe intellectuel, celui-ci demande lui-même un interprétant logique. Il recherche l’effet logique ultime dans une modification des dispositions — un changement d’habitude — qui n’est pas seulement une reformulation.',
 'Il ne faut pas superposer automatiquement les trois effets de 1907 aux trois statuts de 1909. Une émotion ou un effort peut être l’effet dynamique d’un signe ; l’interprétant immédiat, lui, concerne une possibilité, même en l’absence de cet effet. Le rapport précis entre ces deux divisions fait l’objet de différentes reconstructions.',
 'La lettre de 1904 prépare déjà cette extension lorsqu’elle envisage des interprétants qui ne sont pas uniquement des pensées. Elle distingue également une proposition susceptible d’être affirmée et son assertion effective : lire une proposition dans un scénario, et l’affirmer en assumant sa vérité, ne sont pas le même acte.',
 'Chez Welby, la portée pratique et sociale d’un usage dépasse sa définition lexicale et même l’intention de l’auteur. La correspondance n’autorise pas à faire de cette philosophie une simple annexe de Peirce : le tableau compare seulement des distinctions ciblées.'
 ],table:{heads:['Effets (1907)','Exemple','Limite'],rows:[
 ['Émotionnel','Sentir une inquiétude ou reconnaître le ton d’une consigne.','Le sentiment ne prouve pas la justesse de l’interprétation.'],
 ['Énergétique','Fournir un effort intellectuel ou déplacer un appareil.','Un acte isolé n’est pas une disposition générale.'],
 ['Logique','Modifier la règle de coordination dans des situations analogues.','L’effet logique ultime ne se réduit pas à réciter une autre règle.']
 ]},extraTables:[{heads:['Welby (1911)','Rapprochement proposé par Peirce en 1909','Différence à maintenir'],rows:[
 ['Sense','Interprétant immédiat.','Welby insiste sur l’expression et la réponse au contexte ; rapprochement prudent.'],
 ['Meaning','Interprétant dynamique.','Intention de communication chez Welby, effet effectivement obtenu chez Peirce.'],
 ['Significance','Interprétant final.','Portée plus large chez Welby, norme conditionnelle de l’interprétation chez Peirce ; convergence proposée, pas équivalence intégrale.']
 ]}],q:'Un changement de conduite à un seul instant démontre-t-il un changement d’habitude ?',a:'Non. Il peut constituer un effet énergétique. Il faut distinguer cette occurrence d’une modification des dispositions générales à agir, laquelle pourrait se manifester sous d’autres conditions.'},
 {k:'late-classes',title:'11. Pourquoi les dix classes ne suffisent plus',problem:'Comment déployer les nouveaux corrélats sans multiplier librement les signes ?',result:'Les 28 classes sont un résultat formel de 1908 ; les 66 restent un projet dont la combinatoire signifiée est discutée.',refs:['welby1904','welby1908','taxonomy','sep'],detail:'Six corrélats, dix trichotomies et statut des classifications',
 paragraphs:[
 'En 1903, nous avons construit dix classes à partir de trois questions. Mais les deux objets et les trois interprétants désormais distingués obligent à poser de nouvelles questions. Le rapport de ressemblance avec un objet ne dit ni comment cet objet est présenté, ni si l’effet déterminé par le signe est possible, effectif ou normatif.',
 'Dès la lettre du 12 octobre 1904, Peirce élargit l’analyse. Il maintient les dix grandes classes, tout en séparant d’autres questions, notamment les manières de présenter un signe à celui qui l’interprète. Une proposition peut être simplement soumise à l’examen, ou affirmée ; le fait de la considérer vraie ne découle pas de sa seule forme.',
 'Dans la lettre du 23 décembre 1908, il cherche à organiser six divisions liées aux corrélats. Les modalités du possible, de l’existant et du nécessitant ne peuvent être attribuées indépendamment à tous les termes : la chaîne de détermination impose un ordre. Ce problème formel ramène 729 combinaisons abstraites à 28 combinaisons admises.',
 'Peirce propose ensuite quatre divisions relationnelles supplémentaires. Le même type de comptage pour dix positions donnerait 66 combinaisons plutôt que 59 049. Mais l’ordre exact des dix trichotomies, et les dénominations qu’il essaye, ne sont pas définitivement établis. Il serait trompeur de proposer les 66 classes nommées comme une taxinomie achevée.'
 ],depth:[
 'Respectons la terminologie de la lettre de décembre 1908 : objet dynamoïde, objet immédiat, signe, interprétant destiné, effectif, explicite. Cet ordre est historique, et non une chronologie cognitive. Les noms d’interprétants sont encore en chantier ; on ne les remplace pas automatiquement par les noms de mars 1909.',
 'Pour contrôler le compte, codons le possible par 1, l’existant par 2 et le nécessitant par 3. Dans la lecture ordonnée de la contrainte de 1908, les chiffres ne peuvent augmenter au long de la chaîne. Chaque chaîne est alors déterminée par les trois effectifs de 3, 2 et 1 dont la somme est 6. Il existe 28 possibilités ; avec dix positions, le compte formel des triplets d’effectifs est 66. Les codes ci-dessous sont une reconstruction mathématique Atlas, non les noms donnés par Peirce aux classes.',
 'La première matrice distingue les six critères attachés aux corrélats et les quatre critères supplémentaires de la famille de décembre 1908. Les formulations françaises sont des repères descriptifs ; certaines tripartitions ont des noms variables dans les lettres et les brouillons. La distinction entre inventaire et ordre de dépendance est essentielle : établir les dix axes ne permet pas de décider comment les ordonner.'
 ],table:{heads:['Critère','Tripartition ou repère de décembre 1908','Statut'],rows:[
 ['Objet dynamoïde','Possible / existant / nécessitant (abstractive, concretive, collective).','Corrélat 1.'],
 ['Objet immédiat','Descriptif / désignatif / copulant (terminologie expérimentale).','Corrélat 2.'],
 ['Signe en lui-même','Possible / occurrence / type général.','Corrélat 3.'],
 ['Interprétant destiné','Modalité du corrélat destiné ; nomenclature en recherche.','Corrélat 4.'],
 ['Interprétant effectif','Modalité du corrélat effectif.','Corrélat 5.'],
 ['Interprétant explicite','Modalité du corrélat explicite.','Corrélat 6.'],
 ['Rapport signe–objet','Icône / indice / symbole.','Division relationnelle supplémentaire.'],
 ['Rapport à un interprétant','Suggestif / impératif / indicatif.','Division supplémentaire envisagée.'],
 ['Assurance interprétative','Instinct / expérience / forme.','Division supplémentaire envisagée.'],
 ['Signe et interprétation','Sème / phème / délome.','Division supplémentaire envisagée.']
 ]},extraTables:[{heads:['Code à six positions','Nombre de 1','Nombre de 2','Nombre de 3'],rows:peirceLateClasses}],q:'Pourquoi le code 321233 est-il exclu, et que démontre le nombre 66 ?',a:'Le code augmente après la troisième position et viole la contrainte de non-augmentation. Le nombre 66 est le compte formel correspondant à dix positions ordonnées à trois valeurs ; il ne suffit pas à établir l’ordre des dix trichotomies et leurs classes nommées.'}
);
const peirceTargets={
 categories:['author-peirce','a0-peirce-categories','Peirce · les trois catégories','Qualité, rencontre et médiation.'],
 sign:['author-peirce','a0-peirce-sign','Peirce · la relation sémiotique','Représentamen, objet et interprétant.'],
 axes:['author-peirce','a0-peirce-axes','Peirce · trois trichotomies','Distinguer ce qu’est le signe, son rapport à l’objet et son rapport à l’interprétant.'],
 classes:['author-peirce','a0-peirce-classes','Peirce · dix classes en 1903','Reconstruire les combinaisons admises.'],
 inquiry:['author-peirce','a0-peirce-inquiry','Peirce · l’enquête','Abduction, déduction, induction et mise à l’épreuve.'],
 lateObjects:['author-peirce','a0-peirce-objects','Peirce · les deux objets','La présentation de l’objet et ce qui contraint la référence.'],
 lateInterpretants:['author-peirce','a0-peirce-interpretants','Peirce · les trois interprétants','Interprétabilité, effet effectif et norme conditionnelle.'],
 lateClasses:['author-peirce','a0-peirce-late-classes','Peirce · les taxinomies tardives','Six corrélats et dix trichotomies : 28 classes et projection de 66.'],
 lateFilm:['author-peirce','a0-peirce-late-film','Peirce et Deleuze · portée de la critique','La sémiotique tardive et les limites de l’identification à une logique de la connaissance.'],
 lateCinema:['work-cinema','a0-peirce-x-late','Cinéma 2 · portée de la confrontation avec Peirce','Distinguer la classification citée et la pensée tardive.'],
 movement:['author-peirce','a0-peirce-film-movement','Peirce et Deleuze · genèse des images','La déduction de six types à partir de l’intervalle de mouvement.'],
 terms:['author-peirce','a0-peirce-film-terms','Peirce et Deleuze · vocabulaire comparé','Distinguer dicisigne, rhème, reume, icône, qualisigne, indice et symbole.'],
 hitchcock:['author-peirce','a0-peirce-film-hitchcock','Peirce et Hitchcock · la relation comme objet','L’image-relation et la clôture du régime sensori-moteur.'],
 time:['author-peirce','a0-peirce-film-time','Peirce et Deleuze · au-delà de l’image-mouvement','Pourquoi opsigne et sonsigne relancent la classification.'],
 cinema1:['work-cinema','a0-peirce-x-cinema1','Cinéma 1 · la déduction depuis Bergson','Chapitre IV : la genèse des variétés, puis définition du signe.'],
 cinema12:['work-cinema','a0-peirce-x-cinema12','Cinéma 1 · la crise de l’image-action','Chapitre XII : le rôle de l’image mentale et de la relation.'],
 cinema2:['work-cinema','a0-peirce-x-cinema2','Cinéma 2 · récapitulation des signes','Chapitre II : comparaison directe des deux taxinomies.'],
 sense:['route-sense-event','a0-peirce-x-sense','Sens / proposition → événement','Distinguer le signifiant de fait, l’interprétant et l’incorporel exprimé.'],
 routeTime:['route-time','a0-peirce-x-time','Temps · les deux régimes cinématographiques','L’écart entre le classement de Peirce et le problème du temps direct.'],
 mp:['work-mp','a1-mp-depth-5','Mille Plateaux · régimes de signes','Retrouver le raccord historique à Peirce, Jakobson et au diagramme, sans prétendre à une nouvelle collation de ce plateau.']
};
function peirceLinks(keys){return '<div class="a0-wh-links">'+keys.map(k=>{const [r,id,t,desc]=peirceTargets[k];return button(t,'data-a0-peirce-dest="'+e(r)+'" data-a0-peirce-focus="'+e(id)+'" data-a0-peirce-summary="'+e(desc)+'"','a0-index-question')}).join('')+'</div>'}
function peirceNote(parent,id,title,paragraphs,refs,links,table=null){
 if(!parent)return null;if(parent.matches('.route-stage'))parent=parent.querySelector('.stage-card')||parent;
 const d=document.createElement('details');d.id=id;d.dataset.peirceComparison='';d.className='a0-wh-comparison';
 d.innerHTML='<summary>'+e(title)+'</summary><div class="bodytext a0-course-body">'+paragraphs.map(p=>'<p>'+p+'</p>').join('')+(table?whTable(table.heads,table.rows.map(row=>[e(row[0]),...row.slice(1)])):'')+'<p class="source-note">'+refs.map(k=>peirceRefs[k]).join(' · ')+'</p>'+peirceLinks(links)+'</div>';parent.append(d);return d;
}
function installPeirceCourse(c,hero){
 if(!hero)return;
 const originals=[...c.children],nav=originals.find(n=>n.matches('nav'));
 hero.querySelector(':scope > p').textContent='Qu’est-ce qui permet à une chose de faire signe, et comment l’interprétation devient-elle une enquête capable de se corriger ? Comprendre la sémiotique de Peirce avant sa transformation dans le cinéma de Deleuze.';
 hero.querySelector('.tagline').textContent='Catégories · sémiose · signes · enquête · pragmatisme · 1904–1909';
 const panel=document.createElement('section');panel.id='a0-peirce-parcours';panel.className='section-card a0-course-section';
 panel.innerHTML='<h3>Parcours de lecture</h3><details id="a0-peirce-map" class="a0-map-shell"><summary>Carte de la pensée</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],peirceCourse.map(ch=>[button(ch.title,'data-a0-jump="a0-peirce-'+ch.k+'"','a0-map-title'),ch.problem,ch.result]))+'</div></details><details id="a0-peirce-chapters"><summary>Les onze moments</summary><div class="a0-depth-index-list">'+peirceCourse.map(ch=>button(ch.title,'data-a0-reader-preview="peirce" data-a0-course-target="a0-peirce-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-index-question')).join('')+'</div></details><details id="a0-peirce-commentaries"><summary>Commentaire des textes</summary><div class="a0-depth-index-list">'+peirceCourse.map(ch=>button(ch.detail,'data-a0-jump="a0-peirce-deep-'+ch.k+'"','a0-index-question')).join('')+'</div></details><details id="a0-peirce-glossary"><summary>Glossaire de Peirce</summary>'+peirceGloss.map(([group,terms])=>'<section class="a0-gloss-group"><h4>'+e(group)+'</h4><div class="a0-gloss-terms">'+terms.map(([n])=>button(n,'data-a0-local-term="'+e(n)+'"','a0-gloss-term')).join('')+'</div></section>').join('')+'</details><details id="a0-peirce-cinema-index"><summary>Peirce dans le cinéma de Deleuze</summary><div class="a0-depth-index-list">'+peirceLinks(['movement','terms','hitchcock','time','lateFilm'])+'</div></details>';
 const frag=document.createDocumentFragment();
 for(const ch of peirceCourse){
  const sec=document.createElement('section');sec.id='a0-peirce-'+ch.k;sec.className='section-card a0-course-section';sec.dataset.a0CourseSection=ch.k;
  sec.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.paragraphs.map(p=>'<p>'+p+'</p>').join('')+'</div><details class="a0-inline-chapter" id="a0-peirce-deep-'+ch.k+'"><summary><h4>'+e(ch.detail)+'</h4></summary><div class="bodytext a0-course-body a0-chapter-reading">'+ch.depth.map(p=>'<p>'+p+'</p>').join('')+(ch.table?whTable(ch.table.heads,ch.table.rows.map(row=>[e(row[0]),...row.slice(1)])):'')+(ch.extraTables||[]).map(t=>whTable(t.heads,t.rows.map(row=>[e(row[0]),...row.slice(1)]))).join('')+'<p class="source-note">'+ch.refs.map(k=>peirceRefs[k]).join(' · ')+'</p><details id="a0-peirce-exercise-'+ch.k+'"><summary>Question de travail</summary><div class="bodytext"><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></div></details></div></details>';
  frag.append(sec);
 }
 const sources=document.createElement('section');sources.id='a0-peirce-sources';sources.className='section-card a0-source-index';
 sources.innerHTML='<h3>Textes et état de lecture</h3><div class="bodytext"><h4>Textes travaillés</h4><ul><li>'+peirceRefs.categories+' : architecture de 1867, préscision et relation triadique, lecture ciblée.</li><li>'+peirceRefs.belief+' et '+peirceRefs.clarity+' : passages sur le doute, les quatre méthodes et la maxime pragmatique.</li><li>'+peirceRefs.inference+' : distinction précoce des formes d’inférence ; évolution de l’abduction vérifiée avec le repère IEP.</li><li>'+peirceRefs.definitions+' ; '+peirceRefs.triad+' : CP 2.242–2.263 lus dans la traduction espagnole de María Fernanda Benitti, et recoupés avec des extraits anglais et le tableau des contraintes dans '+peirceRefs.sep+'. Le texte MS 540 est un volet du Syllabus ; il ne s’agit pas d’une collation anglaise intégrale ni d’une lecture de toutes les conférences de 1903.</li><li>'+peirceRefs.c1+' '+peirceRefs.c2+' Les références de page sont celles des PDF de travail, non les pages imprimées Minuit.</li><li>'+peirceRefs.welby1904+' : passages sur les corrélats, les signes et l’assertion ; '+peirceRefs.welby1908+' : passages taxinomiques, traduction espagnole recoupée avec les extraits anglais et '+peirceRefs.sep+'.</li><li>'+peirceRefs.james1909+' et '+peirceRefs.welby1909+' : distinction des objets et interprétants, confrontation avec les significs. La lettre à Welby de 1909 est étudiée par extraits, pas collationnée intégralement.</li><li>'+peirceRefs.pragmatic1907+' : extraits CP 5.475–5.477 ; '+peirceRefs.significs+' : lecture ciblée de l’article, en particulier sa tripartition. Les classifications et les exemples sont des reconstructions Atlas, pas des citations.</li></ul><h4>À poursuivre</h4><p>Les textes de 1868 sur la cognition ; lecture continue des conférences de 1903 ; l’étude intégrale des brouillons de la classification en 66 classes, la cosmologie, le continuisme et le réalisme des généraux. La comparaison de Welby est ciblée, non une lecture intégrale de ses livres. Les raccords historiques aux autres œuvres sont conservés sans affirmation de nouvelle lecture directe. Les exemples du studio sont des constructions originales de l’Atlas.</p></div>';
 const annex=document.createElement('details');annex.id='a0-peirce-annexes';annex.className='a0-annexes';annex.innerHTML='<summary>Annexes</summary>';
 const families=new Map();
 function family(name){if(!families.has(name)){const f=document.createElement('details');f.className='a0-annex-family';f.innerHTML='<summary>'+e(name)+'</summary>';families.set(name,f);annex.append(f)}return families.get(name)}
 const film=family('La sémiotique du cinéma : Deleuze et Peirce');
 const m=peirceNote(film,'a0-peirce-film-movement','La genèse des images à partir de l’intervalle',[
  'Dans le chapitre IV de <em>Cinéma 1</em>, Deleuze ne part pas d’un sujet spectateur ni d’un ensemble de signes déjà constitués. Dans sa lecture de Bergson, il part d’un champ d’images en mouvement et fait apparaître un centre qui sélectionne les mouvements reçus et diffère la réaction. C’est autour de cet intervalle que se différencient perception, affection et action.',
  'Dans <em>Cinéma 2</em>, II, § 2, il revient sur cette déduction et compare les catégories de Peirce à ses propres résultats : priméité / affection, secondéité / action, tiercéité / relation. Ces rapprochements ne disent pas que Peirce aurait déjà pensé le cinéma. La zéroïté de l’image-perception appartient au point de départ deleuzien : elle concerne le rapport du mouvement au centre, avant que les autres types soient déduits.',
  'L’image-pulsion intervient entre affection et action ; l’image-réflexion entre action et relation. Ce dispositif à six types est une déduction des transformations de l’intervalle, non la liste des classes possibles d’un signe selon trois trichotomies. À chaque type d’image correspondent des signes de composition et de genèse ; leur pluralité permet de décrire un fonctionnement concret plutôt que d’assigner un mot à chaque plan.'
 ],['c1','c2'],['categories','classes','cinema1','cinema2'],{heads:['Type d’image','Ce qui se transforme autour de l’intervalle','Signes de composition et de genèse (repères)'],rows:[
 ['Perception','Sélection et variation des mouvements reçus.','Dicisigne / reume ; engramme.'],
 ['Affection','Qualité-puissance exprimée dans l’intervalle.','Icône à deux pôles ; qualisigne / potisigne.'],
 ['Pulsion','Passage de l’affect à l’action par le monde originaire.','Fétiches ; symptômes.'],
 ['Action','Réponse située, en rapport avec un milieu.','Synsigne / indice ; empreinte.'],
 ['Réflexion','Rapports indirects entre situation et action.','Figures d’attraction ou d’inversion ; discursif.'],
 ['Relation','Mouvement rapporté au tout et à ses relations.','Marque / démarque ; symbole.']
 ]});
 peirceNote(film,'a0-peirce-film-terms','Les mots changent de problème',[
  'Un opérateur peut filmer un personnage qui regarde. Pour Peirce, l’image enregistrée peut fonctionner comme indice de sa situation de tournage, comme icône de ce qui est visible ou suivant des habitudes symboliques. Ce sont autant de rapports du signe à son objet. Pour Deleuze, un tel plan peut devenir le signe d’une perception prise dans une autre perception : cette fonction de composition est appelée dicisigne.',
  'Le rhème de Peirce concerne un signe de possibilité ; le reume de Deleuze concerne le passage fluide à travers le cadre. Même proximité sonore, problèmes différents. Le changement est également net avec l’icône : ce n’est plus la ressemblance du signe avec un objet, mais l’affect considéré dans son expression. Un visage cadré dont le tremblement rend sensible une inquiétude impersonnelle peut fonctionner comme image-affection, sans que la ressemblance soit ce qui explique cette fonction.',
  'Le glossaire de <em>Cinéma 1</em> et le chapitre II de <em>Cinéma 2</em> documentent ces décalages. La comparaison doit chaque fois dire quel mécanisme est repris et lequel est construit de nouveau, sans effacer le sens d’origine. Un film ne devient pas un système peircien par le seul réemploi de ces mots.'
 ],['triad','c1','c2'],['axes','classes','cinema2'],{heads:['Terme','Chez Peirce','Chez Deleuze'],rows:[
 ['Dicisigne','Signe compris comme renseignant sur un fait.','Perception incluse dans une autre perception.'],
 ['Rhème / reume','Avant tout signe de possibilité.','Reume : perception liquide qui traverse le cadre.'],
 ['Icône','Rapport à l’objet par caractère partagé ou structure analogue.','Qualité-puissance et son expression.'],
 ['Qualisigne','Qualité en tant que signifiante.','Qualisigne / potisigne : genèse de l’affect dans l’espace quelconque.'],
 ['Sinsigne / synsigne','Occurrence signifiante singulière.','Synsigne : milieu réel englobant une situation.'],
 ['Indice','Connexion effective à l’objet.','Action ou effet qui fait inférer une situation non donnée ou équivoque.'],
 ['Symbole','Relation à l’objet par une loi ou une habitude.','Support génétique d’une comparaison abstraite.']
 ]});
 peirceNote(film,'a0-peirce-film-hitchcock','Quand la relation devient le véritable objet de l’image',[
  'Un film peut montrer une personne déposant un objet sur une table. Il peut aussi faire de la situation de cet objet le centre de plusieurs relations : un regard l’identifie, un autre l’ignore, une troisième personne noue avec lui une attente. L’action extérieure reste la même, mais la distribution des relations change ce que chaque image donne à penser.',
  'Dans le chapitre XII de <em>Cinéma 1</em>, Deleuze examine précisément cette différence : une action implique des relations, mais une image mentale fait de la relation elle-même son objet. Hitchcock ne se borne pas à filmer des raisonnements psychologiques ; le cadre et la succession des plans organisent les rapports qui entourent une action. Les analyses de La Corde et du Grand Alibi développent cette construction.',
  'Ce qu’il appelle tiercéité est alors l’achèvement logique de l’image-mouvement. Il ne faut ni réduire la tiercéité peircienne au cinéma d’Hitchcock ni conclure que tout montage de trois plans constitue une relation triadique. La logique des relations permet d’interroger la fonction de l’image sans que le film devienne un argument peircien au sens technique.'
 ],['c1','c2'],['categories','cinema12','time']);
 peirceNote(film,'a0-peirce-film-time','La rupture sensori-motrice et le problème du temps',[
  'Si une perception entraîne normalement une décision et une action, l’intervalle produit une variation du mouvement. Mais imaginons une situation qui ne trouve plus de réponse adéquate : le personnage voit et entend, le montage ne délivre plus la résolution attendue. La perception acquiert une consistance que l’action ne suffit plus à expliquer.',
  'Dans <em>Cinéma 2</em>, II, § 2, l’opsigne et le sonsigne sont des situations optiques et sonores pures qui défont le lien sensori-moteur. La relation ne clôt plus la classification comme dans le régime de l’image-mouvement : il faut chercher des signes capables de présenter l’image-temps. Ce n’est ni une quatrième catégorie phénoménologique de Peirce, ni une disparition du mouvement dans chaque film moderne.',
  'L’enjeu devient la manière dont le temps se présente directement dans les images, au lieu de n’être reconstruit qu’indirectement à partir des variations de mouvement. L’opsigne et le sonsigne ouvrent ce problème ; ils ne sont pas déjà les cristaux, les chronosignes, les lectosignes ou les noosignes. Ces développements ont leur propre lecture dans les chapitres suivants.',
  'Deleuze critique également dans ce chapitre la place qu’il estime rester accordée au langage dans la sémiotique de Peirce. Il faut prendre cette proposition au sérieux comme objection de Deleuze, et non la transformer en conclusion historique selon laquelle Peirce n’aurait pensé que des signes verbaux : ses icônes, indices, diagrammes et autres signes non linguistiques montrent précisément le contraire.'
 ],['c2','c1','sep'],['cinema2','routeTime','movement']);
 peirceNote(film,'a0-peirce-late-film','Ce que la sémiotique tardive change dans la confrontation',[
  'Le chapitre II de <em>Cinéma 2</em> reprend notamment les trois catégories et les dix classes associées. Mais réduire toute la pensée peircienne à cette classification effacerait son évolution vers les deux objets et les trois interprétants, ainsi que l’analyse de 1907 des effets de sentiment, d’effort et d’habitude.',
  'La modification ne réfute pas d’elle-même le geste deleuzien : Deleuze cherche à déduire les signes depuis la matière des images et le problème de leur genèse, tandis que Peirce approfondit la détermination sémiotique. Par exemple, un raccord de regard peut être interprété et corrigé à partir d’indices de montage ; ce processus d’interprétation n’est pas ce qui détermine le type d’image auquel ce raccord appartient dans la construction de Deleuze.',
  'Ce rapprochement est une confrontation Atlas entre les textes étudiés, non l’affirmation que Deleuze aurait discuté la lettre du 23 décembre 1908 ou toutes les variantes du système de 66 classes.'
 ],['welby1904','welby1908','pragmatic1907','c2'],['lateObjects','lateInterpretants','lateClasses','lateCinema']);
 // Earlier local sections are represented by their rewritten destination; preserve all historical IDs.
 const oldTargets={'1. Trois catégories devenues types d’images':'a0-peirce-film-movement','2. Reprendre les signes sans reprendre leurs définitions':'a0-peirce-film-terms','3. Hitchcock accomplit la tiercéité ; Cinéma 2 la déborde':'a0-peirce-film-hitchcock','Concepts et opérateurs du dossier':'a0-peirce-glossary'};
 const legacyAliases=['a0-peirce-parcours','a0-peirce-film-movement','a0-peirce-film-terms','a0-peirce-film-hitchcock','a0-peirce-legacy-mp','a0-peirce-glossary'];
 for(const n of originals){
  if(n===hero||n===nav)continue;
  const title=text(n.querySelector('h2,h3'));
  if(title.startsWith('Découvrir ·'))continue;
  if(oldTargets[title]){
   const id=oldTargets[title],dest=frag.querySelector('#'+id)||panel.querySelector('#'+id)||annex.querySelector('#'+id);
   if(dest){[n.id,...[...n.querySelectorAll('[id]')].map(x=>x.id)].filter(Boolean).forEach(id0=>{if(!dest.querySelector('#'+CSS.escape(id0)))alias(dest,id0,id)});}
   continue;
  }
  const group=title.startsWith('Relais local')||n.id.startsWith('a1-mp-')?'Mille Plateaux et les régimes de signes':n.id.startsWith('a1-cinema-')?'Concordances historiques des deux Cinéma':n.id.startsWith('a1-proust-')||title.startsWith('Passages de Proust')?'Proust et les signes':'Autres rapprochements documentés';
  if(title.startsWith('Relais local')){if(!n.id)n.id='a0-peirce-legacy-mp';n.insertAdjacentHTML('beforeend','<p class="source-note">Raccord V10 conservé ; le passage de <em>Mille Plateaux</em> n’a pas été recollationné dans cette version.</p>'+peirceLinks(['mp']));}
  const item=document.createElement('details');item.className='a0-annex-item';item.innerHTML='<summary><span class="a0-annex-item-title">'+e(title||'Raccord')+'</span></summary>';n.classList.add('a0-annex-section');item.append(n);family(group).append(item);
 }
 const compare=family('Enquête, proposition et événement');
 peirceNote(compare,'a0-peirce-compare-sense','Dire un fait et exprimer un événement',[
  'Le dicisigne de Peirce peut présenter un fait, et un argument peut organiser le passage de prémisses à une conclusion. Dans <em>Logique du sens</em>, le problème du sens concerne au contraire ce que la proposition exprime en tant qu’événement incorporel, distinct de la désignation d’un état de choses.',
  'Ces deux dispositifs ne découpent pas la proposition de la même façon : l’interprétant n’est pas le sens-événement. On peut les comparer pour ne pas réduire la signification à une simple relation entre un nom et une chose, mais ce rapprochement ne constitue pas une filiation historique attestée.'
 ],['triad','sep'],['sign','sense']);
 c.replaceChildren(hero,panel,frag,sources,annex);if(nav)c.append(nav);
 // Access aliases for the old section positions; retain every original named anchor.
 legacyAliases.forEach((id,i)=>{const dest=c.querySelector('#'+id);if(dest&&!c.querySelector('#a0-section-'+i))alias(dest,'a0-section-'+i,id)});
}
function installPeirceNetwork(c,r){
 if(r==='work-cinema'){
  peirceNote(c.querySelector('#a1-cinema-depth-1-4'),'a0-peirce-x-cinema1','Peirce ne fournit pas la déduction bergsonienne',[
   'Au chapitre IV de <em>Cinéma 1</em>, l’intervalle entre mouvements reçus et exécutés rend possibles les variétés de l’image-mouvement. La référence à Peirce intervient après cette première construction : une classification des signes doit rendre compte de la composition ou de la formation d’un type d’image. Le chapitre annonce déjà la possibilité d’un temps qui ne se réduirait pas au mouvement.',
   'La priméité, la secondéité et la tiercéité ont chez Peirce d’abord un statut catégorial. Les correspondances avec affection, action et relation seront explicitées puis déplacées dans <em>Cinéma 2</em>. Lire les catégories et les dix classes de Peirce indépendamment permet de comprendre ce que cette déduction transforme.'
  ],['c1','c2'],['categories','movement','cinema2']);
  peirceNote(c.querySelector('#a1-cinema-depth-1-12'),'a0-peirce-x-cinema12','Hitchcock : la relation n’est plus un arrière-plan',[
   'Une action peut être comprise de plusieurs façons selon les relations dans lesquelles elle est inscrite. Deleuze fait de cette organisation le propre de l’image mentale chez Hitchcock : le film compose ce qui relie l’action, les autres personnes et le tout. Le régime est porté à sa limite, plutôt qu’abandonné immédiatement.',
   'Ce point explique la référence à la tiercéité et permet de comprendre sa reprise au chapitre II de <em>Cinéma 2</em>. Il ne transforme pas le cinéaste en auteur d’une sémiotique peircienne.'
  ],['c1','c2'],['hitchcock','time','cinema2']);
  peirceNote(c.querySelector('#a1-cinema-depth-2-2'),'a0-peirce-x-cinema2','Deux taxinomies, deux critères',[
   'Peirce distingue les trois modes du signe, de son rapport à l’objet et de son rapport à l’interprétant. L’ordre de dépendance de ces trois trichotomies produit dix classes en 1903. Deleuze reprend cette organisation dans la note 10 du chapitre II, mais ne s’en sert pas comme règle générative des types d’images.',
   'La sémiotique deleuzienne déduit les six types de l’image-mouvement depuis l’intervalle, avec la perception comme zéroïté. Les signes de composition et de genèse déterminent ensuite les types. La rupture sensori-motrice oblige à reprendre le problème depuis l’opsigne et le sonsigne : il ne s’agit pas d’ajouter une quatrième catégorie à Peirce.',
   'La réserve de Deleuze sur la place de la connaissance et du langage dans le système de Peirce est un geste philosophique de sa propre reconstruction. La théorie peircienne contient aussi explicitement des signes non verbaux : la question est donc celle de leur statut, non de leur absence.'
  ],['c2','c1','triad'],['classes','terms','movement','time']);
  peirceNote(c.querySelector('#a1-cinema-depth-2-2'),'a0-peirce-x-late','La critique de Peirce et l’évolution de sa sémiotique',[
   'La note 10 du chapitre II mobilise le système à trois trichotomies. La correspondance de 1904–1909 en élargit l’analyse : la relation à l’objet et les effets interprétatifs ne se réduisent ni à des mots ni à la réaction unique d’un spectateur. Cela oblige à borner historiquement la classification présentée, sans identifier l’interprétant à un type d’image.',
   'La critique deleuzienne s’évalue à partir de sa propre genèse des images et du passage au temps direct. Le rapprochement avec les lettres tardives est une reconstruction comparative, pas une preuve de lecture de ces lettres par Deleuze.'
  ],['c2','welby1904','welby1908','james1909'],['lateObjects','lateClasses','lateFilm']);
 }
 if(r==='route-sense-event')peirceNote(whStage(c,'Logique du sens'),'a0-peirce-x-sense','Le sens et l’interprétant : deux problèmes de médiation',[
  'Un dicisigne peircien est interprété comme renseignant sur un fait ; la proposition y est un cas, non sa seule forme. Le sens-événement de <em>Logique du sens</em> n’est ni le fait constaté, ni la médiation interprétative. La comparaison ne fait pas de la théorie de Peirce une étape historique de cette route : elle précise la différence entre les problèmes logiques.'
 ],['triad','sep'],['sign','axes']);
 if(r==='route-time')peirceNote(whStage(c,'Cinéma 2'),'a0-peirce-x-time','La tiercéité ne borne plus la sémiotique cinématographique',[
  'La typologie de 1903 classe les relations sémiotiques. Le chapitre II de <em>Cinéma 2</em> montre pourquoi une classification des images depuis le mouvement ne peut plus se clore sur l’image-relation dès lors que la perception n’est plus prolongée par une réponse sensori-motrice adéquate. Les opsignes et sonsignes ouvrent un problème nouveau, celui du temps direct, sans constituer une nouvelle catégorie de Peirce.'
 ],['c2'],['time','cinema2','movement']);
}

/* V11.8 — Riemann: the 1854 lecture first, then its philosophical migrations. */
const riemannContext='Riemann · géométrie et multiplicités';
const riemannRefs={
 lecture:whSource('Riemann, Sur les hypothèses qui servent de fondement à la géométrie (1854), trad. J. Hoüel, Œuvres mathématiques, 1898, p. 280–299','https://fr.wikisource.org/wiki/Sur_les_hypoth%C3%A8ses_qui_servent_de_fondement_%C3%A0_la_g%C3%A9om%C3%A9trie'),
 essai:whSource('Bergson, Essai sur les données immédiates de la conscience, II, éd. 1908, p. 57–106','https://fr.wikisource.org/wiki/Essai_sur_les_donn%C3%A9es_imm%C3%A9diates_de_la_conscience/Chapitre_II'),
 bergson:'Deleuze, <em>Le Bergsonisme</em>, II, p. 30–33 (PDF de travail p. 18–20)',
 dr:'Deleuze, <em>Différence et répétition</em>, III, p. 210–213 ; IV, p. 236–240 (PDF p. 214–217, 239–244)',
 mp:'Deleuze et Guattari, <em>Mille Plateaux</em>, plateau XIV, p. 602–609 (PDF p. 472–475)'
};
const riemannCourse=[
 {k:'hypotheses',title:'1. La géométrie cesse d’être un point de départ',problem:'Pourquoi les propriétés de notre espace devraient-elles être nécessaires ?',result:'Distinguer ce qui rend une géométrie possible de ce que l’expérience établit.',
 paragraphs:[
  'Sur un tournage, le plan du décor suppose que les distances sur le papier correspondent aux distances du plateau. Cette convention est suffisamment fiable pour organiser la journée. Mais elle ne dit pas pourquoi l’espace réel doit avoir exactement les propriétés qu’on lui attribue. Riemann ouvre sa leçon de 1854 en prenant cette difficulté au sérieux : les axiomes hérités ne suffisent pas à rendre compte de leur propre nécessité.',
  'Au lieu de partir de l’espace ordinaire et de chercher à le justifier, il construit le concept plus général de grandeur à plusieurs dimensions. Il pourra alors demander quelles structures permettent de comparer des grandeurs, et lesquelles correspondent effectivement à l’espace physique. L’espace euclidien devient un cas dans un champ de possibilités, non la définition a priori de tout espace.',
  'Le geste est décisif : on ne peut étudier les rapports de mesure sans avoir d’abord déterminé de quoi ils sont les rapports. La première partie distingue ainsi deux régimes de grandeurs avant de poser le problème de leur métrique.'
 ],detail:'Les trois parties de la démarche',depth:[
  'Le plan de la leçon distingue la notion de grandeur à plusieurs dimensions (A), ses rapports métriques possibles (B), puis leur application à l’espace (C). Ce déplacement est un ordre de construction, pas un refus de la preuve. Riemann cherche les hypothèses sous lesquelles on obtient des géométries, avant de demander si ces hypothèses décrivent la nature.',
  'Le vocabulaire historique de variété et de grandeur ne coïncide pas terme à terme avec celui des variétés différentielles modernes. Les exemples et notations qui suivent rendent explicite un contenu mathématique ; ils ne sont pas présentés comme des formulations littérales de 1854.'
 ],table:{heads:['Partie','Question','Ce qui ne doit pas être présupposé'],rows:[['A','Qu’est-ce qu’une variété de déterminations ?','Une métrique unique.'],['B','Comment mesurer directions, longueurs et courbures ?','La planéité.'],['C','Quelles hypothèses valent pour l’espace physique ?','Leur nécessité absolue.']]},ref:'Introduction et plan A–C',q:'Pourquoi la leçon ne commence-t-elle pas simplement par démontrer les axiomes d’Euclide ?',a:'Parce qu’elle distingue les structures de mesure possibles de la détermination empirique de l’espace. Démontrer les conséquences des axiomes ne prouve pas qu’ils soient les seules hypothèses possibles.'},
 {k:'multiplicities',title:'2. Dénombrer ou mesurer',problem:'En quoi diffèrent les transitions dans une variété discrète ou continue ?',result:'La mesure du continu exige une structure supplémentaire.',
 paragraphs:[
  'Imaginez une liste de prises numérotées puis le déplacement continu d’une caméra sur un rail. Dans la liste, on peut passer d’une prise à la suivante sans qu’il existe nécessairement un élément intermédiaire. Sur le rail, une position peut être atteinte par une transition continue. Riemann appelle ces deux régimes des variétés discrètes et continues.',
  'Dans le premier cas, une comparaison quantitative peut procéder par dénombrement. Dans le second, la seule continuité ne fournit pas une unité de longueur. Disposer d’une règle transportable et savoir comment la comparer à elle-même à différents endroits sont des conditions supplémentaires de mesure. Deux régions peuvent même être comparées par inclusion sans que l’on sache établir un rapport numérique exact entre leurs grandeurs.',
  'Riemann dissocie donc la composition d’un domaine et le principe qui fournit ses rapports de mesure. C’est cette ouverture que d’autres penseurs pourront déplacer ; elle n’implique pas que la continuité mathématique soit un vécu temporel.'
 ],detail:'Le continu avant le choix d’une métrique',depth:[
  'Dans A § I, le critère est la possibilité d’un passage continu entre déterminations d’un concept général. Les déterminations individuelles se rapportent aux points d’un domaine continu ou aux éléments d’un domaine discret. Le comptage ne constitue pas à lui seul une distance entre éléments.',
  'Une même droite peut être mesurée par des règles différentes : si la longueur infinitésimale vaut dx ou 2 dx, le domaine des positions et leurs voisinages ne changent pas, mais les longueurs changent. L’exemple isole le choix métrique. Une métrique mathématique moderne est une structure précise ; elle n’est ni le simple fait d’être continu, ni l’idée vague de proximité.'
 ],table:{heads:['Régime','Comparaison','Ce qui reste à déterminer'],rows:[['Discret','Compter les éléments.','Les éventuelles relations ou distances entre eux.'],['Continu','Transition, inclusion ; mesure par étalon.','La structure qui assigne des longueurs.']]},ref:'A § I',q:'Deux métriques sur le même intervalle créent-elles nécessairement deux ensembles de points distincts ?',a:'Non. On peut conserver les mêmes points et voisinages tout en changeant les longueurs attribuées aux parcours.'},
 {k:'dimension',title:'3. Construire plusieurs dimensions',problem:'Comment décrire la variation sans supposer déjà l’espace à trois dimensions ?',result:'Les paramètres locaux sont indépendants du nombre de points et de l’espace ambiant.',
 paragraphs:[
  'Pour préparer une prise, on peut régler la position d’une caméra le long du rail et son angle de rotation. Deux réglages indépendants sont nécessaires pour décrire son état. Cet ensemble de réglages est à deux dimensions, même si la caméra est un objet dans un espace physique à trois dimensions.',
  'Riemann généralise la construction : une variation continue à une dimension peut servir de base à une famille qui varie à son tour ; on obtient ainsi deux dimensions, puis davantage. On représente localement une détermination par plusieurs nombres indépendants, sans imposer que ces nombres soient des coordonnées cartésiennes de l’espace usuel.',
  'Il faut distinguer les paramètres de l’état du domaine ainsi décrit. Une carte de coordonnées n’est pas le domaine lui-même. Cette distinction autorise des changements de coordonnées et prépare la question suivante : comment attribuer une longueur à un déplacement lorsque le système de paramètres change ?'
 ],detail:'Coordonnées, dimension et limites de la description',depth:[
  'A §§ II–III construit les variétés par générations successives et explique leur réduction locale à des grandeurs numériques : sous des conditions de régularité, choisir une fonction et ses niveaux permet de faire descendre la dimension d’une unité. Les valeurs d’un ensemble de fonctions convenables repèrent alors les points.',
  'Le procédé peut échouer près de déterminations singulières ou lorsque les fonctions ne sont pas indépendantes. Riemann envisage également des familles définies par des fonctions, donc des situations où un nombre fini de paramètres ne suffit pas. En langage moderne, une variété de dimension n ressemble localement à un ouvert de l’espace numérique de dimension n ; ses cartes compatibles se recouvrent. Ce langage formalise des distinctions de la leçon sans lui attribuer tous les axiomes modernes.'
 ],table:{heads:['Exemple','Dimension locale','Raison'],rows:[['Rail','1','Un paramètre de position.'],['Surface d’une sphère','2','Deux paramètres locaux ; trois coordonnées ambiantes liées.'],['Réglage position + rotation','2','Deux variations indépendantes.'],['Famille de fonctions','Potentiellement infinie','Une liste finie de paramètres peut être insuffisante.']]},ref:'A §§ II–III',q:'La surface d’une sphère est-elle à trois dimensions parce qu’elle se trouve dans l’espace à trois dimensions ?',a:'Non : deux coordonnées indépendantes suffisent localement à repérer un point sur sa surface. La troisième coordonnée ambiante est contrainte.'},
 {k:'metric',title:'4. Donner une longueur aux déplacements',problem:'Comment une grandeur continue devient-elle mesurable ?',result:'La métrique prescrit des longueurs locales ; les coordonnées ne la déterminent pas.',
 paragraphs:[
  'Sur un décor, un pas d’une unité sur un plan et un pas d’une unité sur un autre ne représentent pas nécessairement la même distance réelle. L’échelle et les déformations éventuelles de chaque plan doivent être connues. De même, les changements numériques de coordonnées ne suffisent pas à définir la longueur d’un déplacement.',
  'Riemann examine un principe de mesure infinitésimal. Sous des hypothèses déterminées, la longueur d’un déplacement très petit est donnée par la racine d’une forme quadratique positive dont les coefficients peuvent varier d’un point à l’autre. C’est le cas qui donnera son nom à la métrique riemannienne moderne. La longueur d’un trajet s’obtient en intégrant les longueurs infinitésimales le long du trajet.',
  'Cette règle ne dit pas encore si l’espace est plat. Il est possible de décrire un plan ordinaire par la distance au centre et l’angle, plutôt que par deux coordonnées cartésiennes. Les coefficients changent, mais le plan reste le même. Pour reconnaître une géométrie, il faut rechercher ce qui demeure invariant lorsque l’on change de carte.'
 ],detail:'La forme quadratique et les changements de coordonnées',depth:[
  'Écriture actuelle : ds² = Σ gᵢⱼ(x) dxⁱ dxʲ. Les coefficients symétriques gᵢⱼ définissent, au point x, un produit scalaire positif sur les directions tangentes. La longueur d’une courbe est l’intégrale de la norme de sa vitesse. La distance intrinsèque entre deux points est l’infimum des longueurs des courbes qui les relient, dans une composante connexe.',
  'Dans le plan cartésien, ds² = dx² + dy². En coordonnées polaires, loin de l’origine, ds² = dr² + r² dθ² : la variation du coefficient angulaire vient de la carte, pas d’une courbure. B § I envisage aussi d’autres expressions de l’élément linéaire ; la restriction quadratique caractérise le cas riemannien usuel, non toute mesure possible.'
 ],table:{heads:['Expression locale','Lecture','Géométrie possible'],rows:[['dx² + dy²','Axes cartésiens du plan.','Plate.'],['dr² + r² dθ²','Coordonnées polaires du même plan, r > 0.','Toujours plate.'],['Σ gᵢⱼ(x) dxⁱ dxʲ','Coefficients symétriques positifs variables.','Courbure à déterminer.']]},ref:'B § I',q:'Si les coefficients de la métrique varient dans une carte, l’espace est-il nécessairement courbe ?',a:'Non. Le plan en coordonnées polaires fournit un contre-exemple. La courbure est une propriété intrinsèque indépendante du choix des coordonnées.'},
 {k:'curvature',title:'5. La courbure appartient à la géométrie elle-même',problem:'Comment savoir si un espace est courbe sans le regarder depuis l’extérieur ?',result:'La courbure se lit dans ses relations métriques internes.',
 paragraphs:[
  'On peut rouler une feuille de papier en cylindre sans l’étirer. Un petit triangle tracé sur elle conserve ses longueurs internes. En revanche, étaler une portion de sphère sur une feuille plane exige généralement de déformer les distances. Le premier objet paraît courbé vu de l’extérieur, mais sa géométrie intrinsèque est localement plane ; celle de la sphère ne l’est pas.',
  'Riemann généralise le résultat de Gauss : la courbure ne dépend pas de la manière dont un domaine serait plongé dans un espace plus grand. Elle s’obtient à partir de la mesure interne des directions. Dans une dimension supérieure, elle varie notamment selon les plans de directions que l’on considère.',
  'Des coordonnées adaptées permettent de retrouver localement, au point choisi, la forme habituelle du produit scalaire. Cela n’abolit pas la courbure : l’écart entre les mesures lorsqu’on s’éloigne de ce point en révèle la structure. Ce n’est donc pas l’apparence immédiate d’un petit fragment qui décide de la géométrie.'
 ],detail:'Courbure, sections et invariance',depth:[
  'B §§ II–III développe la généralisation des mesures de courbure et la comparaison des surfaces. En notation moderne, les coordonnées normales rendent la métrique euclidienne au point considéré et annulent ses dérivées premières en ce point. Les effets de courbure subsistent dans les termes d’ordre supérieur.',
  'En dimension deux, la courbure de Gauss est scalaire. En dimension supérieure, la courbure sectionnelle dépend du point et du plan tangent de dimension deux. Les valeurs ne sont pas des nombres arbitraires que l’on attribue indépendamment : le tenseur de courbure et ses identités imposent des relations. Ce formalisme moderne éclaire le raisonnement de 1854 ; il ne remplace pas son argument historique.'
 ],table:{heads:['Surface','Courbure intrinsèque','Test intuitif'],rows:[['Plan','Nulle.','Triangle euclidien.'],['Cylindre','Nulle localement.','Déroulable sans étirement.'],['Sphère','Positive.','Triangle géodésique à somme angulaire supérieure à 180° (triangle usuel).'],['Surface hyperbolique','Négative dans le modèle à courbure constante.','Triangle géodésique à somme inférieure à 180°.']]},ref:'B §§ II–III',q:'Pourquoi une feuille roulée n’est-elle pas un exemple de courbure intrinsèque positive ?',a:'Parce que les longueurs des courbes tracées sur la feuille sont conservées lors du roulage ; localement sa métrique reste celle du plan.'},
 {k:'global',title:'6. Le local ne règle pas à lui seul le global',problem:'Une géométrie sans bord doit-elle nécessairement avoir une étendue infinie ?',result:'Courbure, topologie, absence de bord et volume doivent être distingués.',
 paragraphs:[
  'Une personne qui avance sur une sphère peut continuer sans rencontrer un bord, alors que la surface possède une aire finie. Une personne avançant sur un plan peut également poursuivre, mais son domaine est d’aire infinie. Une même expérience locale d’absence de bord ne permet donc pas de décider de toute l’organisation du domaine.',
  'Après avoir étudié les conditions métriques, Riemann distingue les espaces selon leur courbure et examine les hypothèses qui permettraient de les traiter comme homogènes. Dans les modèles usuels à courbure constante, les géométries positive, nulle et négative ont des propriétés locales distinctes. Elles ne suffisent pourtant pas à déduire, sans hypothèses globales supplémentaires, la topologie entière.',
  'L’enjeu devient physique : la possibilité de prolonger une mesure, l’absence de bord et le volume total ne sont pas la même propriété. Les affirmations sur l’univers ne peuvent pas être obtenues simplement en extrapolant un petit voisinage.'
 ],detail:'Des modèles locaux à leurs prolongements',depth:[
  'B §§ IV–V étudie les privilèges des structures à courbure constante et la possibilité de déplacer des figures suivant les hypothèses de mesure. C § II différencie l’illimitation et l’infinité : le sens historique de ces termes n’est pas exactement celui de la bornitude métrique contemporaine.',
  'Une construction moderne rend la différence nette : le plan et un tore plat possèdent la même courbure locale nulle, mais le premier est non compact et le second compact, sans bord et d’aire finie. Ces modèles ne doivent pas être présentés comme une déduction détaillée de Riemann dans la leçon.'
 ],table:{heads:['Modèle','Courbure locale','Propriété globale'],rows:[['Plan euclidien','Nulle.','Aire infinie, sans bord.'],['Tore plat','Nulle.','Aire finie, compact, sans bord.'],['Sphère ronde','Positive constante.','Aire finie, compact, sans bord.']]},ref:'B §§ IV–V ; C § II',q:'Si la courbure est nulle partout, peut-on conclure que l’espace est le plan infini ?',a:'Non. Une géométrie globalement différente, comme un tore plat, peut avoir exactement cette propriété locale.'},
 {k:'physical',title:'7. Ce que l’expérience autorise à affirmer',problem:'Les rapports métriques de l’espace physique peuvent-ils être fixés indépendamment de la nature ?',result:'La géométrie physique relève d’hypothèses à éprouver, non d’une spéculation convertie en preuve.',
 paragraphs:[
  'Un plan peut être parfaitement fiable à l’échelle d’un décor. Rien n’autorise cependant à croire que la même approximation, avec une précision illimitée, vaut pour toutes les échelles de l’univers. Riemann interroge la portée des observations lorsque l’on passe de grandeurs accessibles à l’expérience à l’immensément grand ou petit.',
  'Si le domaine physique est continu, les raisons de ses rapports métriques ne sont pas données par le seul caractère continu du domaine. Riemann envisage alors que le principe de ces rapports soit lié à des forces qui s’exercent sur lui ; il évoque aussi la possibilité d’une structure discrète. Ces pistes apparaissent comme des questions ouvertes, pas des résultats expérimentaux sur la constitution ultime de la matière.',
  'Le résultat de la leçon n’est donc pas que toute géométrie serait subjective. Plusieurs structures sont mathématiquement pensables ; déterminer celle qui décrit le monde exige des hypothèses physiques et des observations. La distinction rend possible une nouvelle interrogation scientifique, sans confondre Riemann avec les théories ultérieures.'
 ],detail:'Riemann, physique et relativité : les limites du rapprochement',depth:[
  'Dans C §§ I–III, le raisonnement quitte le champ des constructions géométriques générales pour demander quelles hypothèses valent pour l’espace physique. La conclusion est programmatique : le manuscrit de la leçon comporte d’ailleurs des indications de travail encore à reprendre.',
  'La relativité générale utilisera une métrique lorentzienne sur l’espace-temps, non une métrique riemannienne positive au sens strict. Elle établit sa propre dynamique et ses propres prédictions. Ni cette théorie ni la relativité restreinte ne se déduisent directement d’une lecture de 1854. Le problème de Bergson concernant la durée vécue doit encore être distingué de celui de la mesure physique des temps.'
 ],table:{heads:['Énoncé','Statut'],rows:[['Une variété continue ne fixe pas à elle seule une métrique.','Distinction mathématique.'],['La métrique physique pourrait être liée à des forces.','Hypothèse historique et programme de recherche.'],['L’espace-temps est discret à petite échelle.','Non établi par la leçon.'],['La relativité générale emploie une géométrie lorentzienne.','Résultat théorique ultérieur.']]},ref:'C §§ I–III et notes du manuscrit',q:'Riemann a-t-il démontré que l’espace est discret ou que la gravitation courbe l’espace-temps ?',a:'Non. Il a dégagé des possibilités géométriques et posé un problème physique dont les développements ultérieurs nécessitent des théories et des preuves nouvelles.'}
];
const riemannGloss=[
 ['Domaines et variation',[
  ['Variété discrète','Domaine de déterminations sans passage continu entre éléments au sens étudié en A § I.','A § I'],
  ['Variété continue','Domaine dans lequel on peut passer continûment d’une détermination à une autre ; ce caractère ne fixe pas ses longueurs.','A § I'],
  ['Multiplicité','Chez Riemann, grandeur ou variété de déterminations, dont le nombre de dimensions et la structure métrique doivent être étudiés ; ne pas assimiler à la durée bergsonienne.','A §§ I–III'],
  ['Dimension','Nombre de paramètres locaux indépendants nécessaires pour repérer les points d’une variété régulière de dimension finie.','A §§ II–III'],
  ['Coordonnées locales','Paramètres numériques repérant les points d’un voisinage, distincts du domaine lui-même.','A § III'],
  ['Carte de coordonnées','En terminologie moderne, représentation d’un voisinage de variété dans un ouvert numérique ; les cartes compatibles se raccordent.','A § III, formulation moderne']]],
 ['Mesure et géométrie',[
  ['Métrique','Structure de mesure ; dans le cas riemannien moderne, produit scalaire positif variable sur les directions tangentes, fournissant longueurs et distance.','B § I'],
  ['Élément linéaire','Règle infinitésimale de longueur ; dans le cas quadratique, ds est la racine de la forme positive appliquée au déplacement.','B § I'],
  ['Forme quadratique','Expression du deuxième degré dans les composantes d’un déplacement ; sa positivité permet de définir la norme riemannienne.','B § I'],
  ['Longueur intrinsèque','Intégrale des normes locales du déplacement le long d’une courbe, indépendante des noms donnés aux coordonnées.','B § I'],
  ['Distance intrinsèque','Infimum des longueurs des chemins admissibles entre les points ; définition moderne dans une composante connexe.','B § I, formulation moderne'],
  ['Géodésique','Courbe dont le vecteur vitesse est parallèle le long d’elle-même ; elle minimise localement la longueur entre points assez proches dans le cas riemannien.','B §§ II–III, formulation moderne'],
  ['Coordonnées normales','Coordonnées adaptées à un point par les géodésiques ; elles rendent euclidienne la métrique en ce point sans supprimer sa courbure.','B § II, formulation moderne']]],
 ['Courbure et extension',[
  ['Courbure intrinsèque','Propriété de la métrique locale indépendante de l’immersion dans un espace extérieur.','B §§ II–III'],
  ['Courbure sectionnelle','Courbure associée à un plan tangent de dimension deux en un point.','B § II, formulation moderne'],
  ['Courbure constante','Cas où toutes les courbures sectionnelles ont une même valeur constante, sous les hypothèses usuelles.','B §§ IV–V'],
  ['Isométrie','Transformation préservant la métrique et les longueurs.','B § III, formulation moderne'],
  ['Topologie','Organisation des voisinages et relations globales, que la courbure locale ne suffit pas à fixer.','C § II, distinction moderne'],
  ['Absence de bord','Propriété du domaine qui ne dit pas, à elle seule, si le volume est fini.','C § II, distinction moderne'],
  ['Volume fini','Mesure totale finie d’un domaine, compatible avec l’absence de bord.','C § II'],
  ['Métrique lorentzienne','Métrique à signature indéfinie employée pour l’espace-temps relativiste ; distincte d’une métrique positive riemannienne.','C § III, comparaison moderne']]],
 ['Déplacements philosophiques',[
  ['Multiplicité qualitative','Chez Bergson et dans la lecture de Deleuze, multiplicité dont la division change la nature ; ne se déduit pas de la continuité d’une variété riemannienne.','Essai II ; Le Bergsonisme II'],
  ['Idée (multiplicité)','Chez Deleuze, système de relations différentielles et de singularités se différenciant dans l’actualisation ; emprunt transformé, non objet géométrique identique.','Différence et répétition IV'],
  ['Lisse et strié','Chez Deleuze et Guattari, modèles de spatialisation dont les formes se mélangent et se traduisent ; non synonymes du continu et du discret mathématiques.','Mille Plateaux XIV']]]
];
GLOSS_CONTEXT_AUTHORS[riemannContext]='Riemann';
for(const [,terms] of riemannGloss)for(const [term,definition,sources] of terms){
 if(!GLOSS[term])GLOSS[term]={hook:definition,definition,steps:[],connections:[],guardrail:'Distinguer le texte historique, le formalisme moderne et la reprise philosophique.',sources};
 addGlossContext(term,riemannContext,{hook:'',definition,sources:'Riemann / confrontation, '+sources});
}
const riemannTargets={
 multiplicities:['author-riemann','a0-riemann-multiplicities','Riemann · dénombrer ou mesurer','Comprendre le discret, le continu et les conditions de mesure.'],
 metric:['author-riemann','a0-riemann-metric','Riemann · mettre en place une métrique','La mesure n’est pas contenue dans le seul domaine continu.'],
 curvature:['author-riemann','a0-riemann-curvature','Riemann · courbure intrinsèque','Distinguer la courbure interne de la forme vue de l’extérieur.'],
 global:['author-riemann','a0-riemann-global','Riemann · du local au global','Séparer les relations locales et les propriétés du domaine entier.'],
 bergson:['work-bergson','a0-riemann-x-bergson','Le Bergsonisme · durée et multiplicités','Comment Deleuze transforme la distinction riemannienne.'],
 dr:['work-dr','a0-riemann-x-dr','Différence et répétition · l’Idée comme multiplicité','Détermination réciproque, rapports différentiels et actualisation.'],
 mp:['work-mp','a0-riemann-x-mp','Mille Plateaux · le modèle mathématique','Les déplacements du modèle géométrique dans le lisse et le strié.'],
 bcompare:['author-riemann','a0-riemann-compare-bergson','De Riemann à Bergson','Le changement du critère de distinction.'],
 dcompare:['author-riemann','a0-riemann-compare-dr','De Riemann à Différence et répétition','Le passage du modèle à l’ontologie de l’Idée.'],
 mcompare:['author-riemann','a0-riemann-compare-mp','De Riemann au lisse et au strié','Ce que le patchwork conserve et transforme.']
};
function riemannLinks(keys){return '<div class="a0-wh-links">'+keys.map(k=>{const [r,id,t,desc]=riemannTargets[k];return button(t,'data-a0-riemann-dest="'+e(r)+'" data-a0-riemann-focus="'+e(id)+'" data-a0-riemann-summary="'+e(desc)+'"','a0-index-question')}).join('')+'</div>'}
function riemannNote(parent,id,title,paragraphs,refs,links,table=null){
 if(!parent)return null;
 const d=document.createElement('details');d.id=id;d.dataset.riemannComparison='';d.className='a0-wh-comparison';
 d.innerHTML='<summary>'+e(title)+'</summary><div class="bodytext a0-course-body">'+paragraphs.map(p=>'<p>'+p+'</p>').join('')+(table?whTable(table.heads,table.rows.map(row=>[e(row[0]),...row.slice(1)])):'')+'<p class="source-note">'+refs.map(k=>riemannRefs[k]).join(' · ')+'</p>'+riemannLinks(links)+'</div>';parent.append(d);return d;
}
function installRiemannCourse(c,hero){
 if(!hero)return;
 const originals=[...c.children],nav=originals.find(n=>n.matches('nav'));
 hero.querySelector(':scope > p').textContent='Comment un domaine de variations reçoit-il sa mesure, et pourquoi la géométrie de l’espace ne se déduit-elle pas d’une définition unique ? Lire la leçon de 1854 avant ses transformations philosophiques.';
 hero.querySelector('.tagline').textContent='Variétés · dimension · métrique · courbure · espace physique';
 const panel=document.createElement('section');panel.id='a0-riemann-parcours';panel.className='section-card a0-course-section';
 panel.innerHTML='<h3>Parcours de lecture</h3><details id="a0-riemann-map" class="a0-map-shell"><summary>Carte de la leçon de 1854</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],riemannCourse.map(ch=>[button(ch.title,'data-a0-jump="a0-riemann-'+ch.k+'"','a0-map-title'),ch.problem,ch.result]))+'</div></details><details id="a0-riemann-chapters"><summary>Les sept moments</summary><div class="a0-depth-index-list">'+riemannCourse.map(ch=>button(ch.title,'data-a0-reader-preview="riemann" data-a0-course-target="a0-riemann-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-index-question')).join('')+'</div></details><details id="a0-riemann-commentaries"><summary>Approfondissements de la leçon</summary><div class="a0-depth-index-list">'+riemannCourse.map(ch=>button(ch.detail,'data-a0-jump="a0-riemann-deep-'+ch.k+'"','a0-index-question')).join('')+'</div></details><details id="a0-riemann-glossary"><summary>Glossaire de Riemann</summary>'+riemannGloss.map(([group,terms])=>'<section class="a0-gloss-group"><h4>'+e(group)+'</h4><div class="a0-gloss-terms">'+terms.map(([n])=>button(n,'data-a0-local-term="'+e(n)+'"','a0-gloss-term')).join('')+'</div></section>').join('')+'</details>';
 const frag=document.createDocumentFragment();
 for(const ch of riemannCourse){
  const sec=document.createElement('section');sec.id='a0-riemann-'+ch.k;sec.className='section-card a0-course-section';sec.dataset.a0CourseSection=ch.k;
  sec.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.paragraphs.map(p=>'<p>'+p+'</p>').join('')+'</div><details class="a0-inline-chapter" id="a0-riemann-deep-'+ch.k+'"><summary><h4>'+e(ch.detail)+'</h4></summary><div class="bodytext a0-course-body a0-chapter-reading">'+ch.depth.map(p=>'<p>'+p+'</p>').join('')+whTable(ch.table.heads,ch.table.rows.map(row=>[e(row[0]),...row.slice(1)]))+'<p class="source-note">'+riemannRefs.lecture+' · '+e(ch.ref)+'</p><details id="a0-riemann-exercise-'+ch.k+'"><summary>Question de travail</summary><div class="bodytext"><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></div></details></div></details>';
  frag.append(sec);
 }
 const sources=document.createElement('section');sources.id='a0-riemann-sources';sources.className='section-card a0-source-index';
 sources.innerHTML='<h3>Textes et état de lecture</h3><div class="bodytext"><h4>Textes travaillés</h4><ul><li>'+riemannRefs.lecture+' : plan, A §§ I–III, B §§ I–V, C §§ I–III et indications du manuscrit. Lecture de la traduction française, pas collation de l’allemand.</li><li>'+riemannRefs.essai+' : chapitre II, passages sur nombre, multiplicité et durée.</li><li>'+riemannRefs.bergson+' : distinction riemannienne et transformation bergsonienne.</li><li>'+riemannRefs.dr+' : modèle de géométrie différentielle et théorie de l’Idée.</li><li>'+riemannRefs.mp+' : modèle mathématique du lisse et du strié et médiation de Lautman.</li></ul><h4>À poursuivre</h4><p>Les autres écrits de Riemann (analyse complexe, fonctions, théorie des nombres), la collation allemande, les textes de Lautman au-delà de la lecture ciblée de V11.9 et la relativité dans leurs sources propres. Ce dossier V11.8 traitait Lautman par la médiation de Deleuze et Guattari. Depuis V11.9, le dossier Lautman présente une lecture directe et ciblée de ses textes de 1938–1939, avec renvois réciproques en annexe. Les notations modernes et les exemples sont des reconstructions Atlas.</p></div>';
 const annex=document.createElement('details');annex.id='a0-riemann-annexes';annex.className='a0-annexes';annex.innerHTML='<summary>Annexes</summary>';
 const families=new Map();
 function family(name){if(!families.has(name)){const f=document.createElement('details');f.className='a0-annex-family';f.innerHTML='<summary>'+e(name)+'</summary>';families.set(name,f);annex.append(f)}return families.get(name)}
 const comp=family('Transformations de la multiplicité chez Bergson et Deleuze');
 const bn=riemannNote(comp,'a0-riemann-compare-bergson','Le continu mathématique n’est pas encore la durée',[
  'Riemann distingue le continu du discret selon le passage entre déterminations et les conditions de comparaison. Dans l’<em>Essai</em>, Bergson oppose le nombre, qui exige une juxtaposition d’unités, à la multiplicité de nos états de conscience, dont les moments peuvent se pénétrer. Une mélodie vécue n’est pas la somme de notes isolées : en séparant ses moments, on transforme le tout éprouvé.',
  'Au chapitre II du <em>Bergsonisme</em>, Deleuze relit ce geste à partir de Riemann. La distinction ne porte plus seulement sur dénombrement et mesure : la multiplicité qualitative est divisible, mais chaque division change sa nature. Le continu est pensé comme virtuel et différenciant, tandis que les parties numériques sont actuelles. Cela ne fait pas de la durée une variété différentielle.',
  'Deleuze avance également une hypothèse historique sur les rapports de Bergson à Riemann et sur la confrontation avec Einstein. Elle doit rester présentée comme son hypothèse de lecture ; elle ne prouve pas une filiation documentaire directe ni la validité physique des thèses sur la durée.'
 ],['lecture','essai','bergson'],['multiplicities','bergson'],{heads:['Auteur','Critère','Problème'],rows:[['Riemann','Transition et mesure.','Qu’est-ce qui détermine les rapports métriques ?'],['Bergson','Juxtaposition ou pénétration des moments.','Comment penser une durée sans la spatialiser ?'],['Deleuze (1966)','Division avec ou sans changement de nature.','Comment une multiplicité virtuelle se différencie-t-elle ?']]});
 const dn=riemannNote(comp,'a0-riemann-compare-dr','L’Idée comme multiplicité dans Différence et répétition',[
  'Au chapitre III, Deleuze mobilise une géométrie différentielle de type riemannien pour penser les conditions internes d’un problème, plutôt que de calquer les conditions sur les solutions déjà constituées. Au chapitre IV, l’Idée est définie comme multiplicité : ses éléments différentiels ne sont pas des termes dotés d’une identité actuelle préalable ; ils se déterminent réciproquement par leurs rapports.',
  'La distinction entre variation continue, dimension et relations internes permet de comprendre pourquoi une multiplicité n’est ni une simple collection d’unités ni une unité supérieure. Chez Deleuze, ces rapports constituent aussi les conditions de leur actualisation en qualités, espèces et parties. L’actualisation ne reproduit pas par ressemblance une solution déjà formée.',
  'Cette construction philosophique utilise les mathématiques comme ressource problématique. Une variété géométrique peut être décrite par un cadre formel précis ; le statut ontologique du virtuel et des singularités ne découle pas de ce cadre comme un théorème.'
 ],['lecture','dr'],['metric','dr']);
 const mn=riemannNote(comp,'a0-riemann-compare-mp','Le modèle du lisse : des voisinages sans cadre global privilégié',[
  'Dans le modèle mathématique du plateau XIV de <em>Mille Plateaux</em>, Deleuze et Guattari reprennent la transformation bergsonienne de la multiplicité. La description médiatisée par Lautman porte sur des voisinages raccordés comme un patchwork, sans système global privilégié de repérage. Elle sert à penser des distances non additives et un nombre qui indique des répartitions au lieu de simplement compter.',
  'Une variété riemannienne au sens mathématique possède bien une métrique et des cartes compatibles. L’absence de carte globale unique ne veut pas dire que ses voisinages restent arbitrairement disjoints ni que toute comparaison de directions soit impossible : une connexion permet le transport parallèle, qui peut dépendre du chemin en présence de courbure.',
  'Les auteurs ne posent pas une équivalence entre lisse, non-métrique, continu, et bon, d’une part, strié, métrique, discret, et mauvais, de l’autre. Le lisse et le strié passent l’un dans l’autre selon les opérations. Les exemples fractals ne fournissent pas un critère topologique universel : une dimension fractale non entière n’est pas une dimension de variété et un objet fractal peut être métrique.'
 ],['lecture','mp'],['curvature','global','mp']);
 const superseded={'Découvrir ·':'a0-riemann-hypotheses','Le Bergsonisme — transformer':'a0-riemann-compare-bergson','Mille Plateaux — multiplicité':'a0-riemann-compare-mp','Le modèle mathématique du lisse':'a0-riemann-compare-mp','Concepts et opérateurs':'a0-riemann-glossary','Raccord avec Bergson':'a0-riemann-compare-bergson'};
 for(const n of originals){
  if(n===hero||n===nav)continue;
  const title=text(n.querySelector('h2,h3,h4'));
  const replaced=Object.keys(superseded).find(k=>title.startsWith(k));
  if(replaced){const id=superseded[replaced],dest=frag.querySelector('#'+id)||panel.querySelector('#'+id)||annex.querySelector('#'+id);if(dest){[n.id,...[...n.querySelectorAll('[id]')].map(x=>x.id)].filter(Boolean).forEach(id0=>{if(!dest.querySelector('#'+CSS.escape(id0)))alias(dest,id0,id)});continue}}
  const item=document.createElement('details');item.className='a0-annex-item';item.innerHTML='<summary><span class="a0-annex-item-title">'+e(title||'Confrontation historique')+'</span></summary>';n.classList.add('a0-annex-section');item.append(n);family('Raccords et confrontations conservés').append(item);
 }
 c.replaceChildren(hero,panel,frag,sources,annex);if(nav)c.append(nav);
 // Keep historic section positions for saved links, without duplicating text.
 const legacy=['a0-riemann-hypotheses','a1-qlp-harm-back-author-riemann','a0-riemann-compare-bergson','a0-riemann-compare-mp','a0-riemann-compare-mp','a0-riemann-glossary'];
 legacy.forEach((id,i)=>{const d=c.querySelector('#'+id);if(d&&!c.querySelector('#a0-section-'+i))alias(d,'a0-section-'+i,id)});
 if(bn&&!c.querySelector('#a0-section-18'))alias(bn,'a0-section-18',bn.id);
}
function installRiemannNetwork(c,r){
 if(r==='work-bergson')riemannNote(c.querySelector('#a0-chapter-two'),'a0-riemann-x-bergson','Riemann : ce que le chapitre II transforme',[
 'Avant de reprendre la division qualitative, il faut distinguer un domaine continu de sa métrique. La leçon de 1854 sépare précisément ces questions. Deleuze en déplace le critère : la division de la durée est différenciation qualitative, non mesure d’un trajet dans la variété. L’hypothèse historique d’une relation à Riemann ne remplace ni la lecture de l’Essai ni celle du débat avec Einstein.'
 ],['lecture','essai','bergson'],['multiplicities','bcompare']);
 if(r==='work-dr')riemannNote(c.querySelector('#a1-dr-four'),'a0-riemann-x-dr','Le modèle riemannien et la détermination réciproque',[
 'Le modèle de géométrie différentielle rend pensable une multiplicité déterminée par les relations de variation plutôt que par des éléments substantiels préexistants. Le chapitre IV de <em>Différence et répétition</em> reprend cette structure dans une théorie de l’Idée : les rapports différentiels se déterminent réciproquement et s’actualisent par différenciation. Le passage au virtuel ontologique est un geste propre à Deleuze : ce n’est pas une conclusion mathématique de la leçon de Riemann.'
 ],['lecture','dr'],['metric','dcompare']);
 if(r==='work-mp')riemannNote(c.querySelector('#a1-mp-depth-14'),'a0-riemann-x-mp','Riemann, Lautman et le modèle mathématique du lisse',[
 'Le plateau XIV associe les multiplicités riemanniennes au modèle de voisinages raccordés et transforme la question de la métrique en problème de répartition et de spatialisation. Une variété riemannienne moderne demeure métrique ; elle n’implique pas l’absence de connexions entre voisinages. La médiation de Lautman est ici lue dans <em>Mille Plateaux</em>. Ni la courbure, ni la dimension fractale ne constituent une frontière absolue entre lisse et strié.'
 ],['lecture','mp'],['curvature','global','mcompare']);
}

/* V11.9 — Lautman: structure, genesis and dialectical problem before Deleuze. */
const lautmanContext='Lautman · structure, genèse et dialectique';
const lautmanPDF='https://warwick.ac.uk/fac/soc/philosophy/people/beistegui/175683193-albert-lautman-simon-duffy-translator-mathematics-ideas-and-the-physical-real-2011.pdf';
const lautmanRefs={
 thesis:whSource('Lautman, Essai sur les notions de structure et d’existence en mathématiques (1938), trad. Simon Duffy, Mathematics, Ideas and the Physical Real (2011), p. 87–193',lautmanPDF),
 newwork:whSource('Lautman, Nouvelles recherches sur la structure dialectique des mathématiques (1939), trad. Duffy, p. 197–219',lautmanPDF+'#page=240'),
 letter:whSource('Lautman, lettre à Maurice Fréchet, 30 janvier 1939, trad. Duffy, p. 220–223',lautmanPDF+'#page=263'),
 dr3:'Deleuze, <em>Différence et répétition</em>, III, p. 212–214 (PDF de travail p. 216–218)',
 dr4:'Deleuze, <em>Différence et répétition</em>, IV, p. 236–239 (PDF p. 240–243)',
 lds:'Deleuze, <em>Logique du sens</em>, série IX, p. 68–70 et note 5 (PDF p. 34–35)',
 mp12:'Deleuze et Guattari, <em>Mille Plateaux</em>, plateau XII, p. 462–463 et note 33 (PDF p. 402)',
 mp14:'Deleuze et Guattari, <em>Mille Plateaux</em>, plateau XIV, p. 606–607 et notes 17–18 (PDF p. 474)'
};
const lautmanCourse=[
 {k:'reality',title:'1. Où se trouve la réalité des mathématiques ?',problem:'La vérité mathématique se réduit-elle à la déduction depuis des axiomes ?',result:'Les théories ont une organisation propre dont les transformations révèlent des problèmes communs.',
 paragraphs:[
  'Une suite de plans peut respecter toutes les règles de raccord sans constituer pour autant une scène dont on saisit la nécessité. Il faut regarder comment les plans se distribuent, comment certaines relations produisent un tout, comment un changement de point de vue rend possible ce qui ne l’était pas auparavant. Pour Lautman, le philosophe des mathématiques doit lui aussi étudier des ensembles de constructions, pas seulement la correction de chaque inférence isolée.',
  'Lautman ne refuse ni les axiomes ni la rigueur formelle. Au contraire, la mathématique moderne lui fournit les moyens de décrire des rapports qui traversent des théories très différentes. Son désaccord porte sur la réduction de ces théories à un langage vide, à des identités logiques ou à une déduction linéaire depuis un vocabulaire primitif. La structure d’un domaine et les objets qui y deviennent possibles ont une richesse que cette réduction ne suffit pas à éclairer.',
  'Une difficulté se dessine alors. Les théories semblent avoir une forme cohérente, presque intemporelle, mais elles se développent et se transforment. Comment penser ensemble cette organisation et cette fécondité ? Dans l’<em>Essai</em> de 1938, Lautman explore d’abord trois types de problèmes de structure, puis trois modes de genèse. C’est en suivant leur mouvement qu’il précise ce qu’il appelle une Idée dialectique.'
 ],detail:'Un structuralisme qui ne fige pas les mathématiques',depth:[
  'L’introduction confronte notamment les limites de l’identification rationnelle, du logicisme et d’une lecture purement linguistique des mathématiques. Lautman reprend à Hilbert la possibilité d’examiner l’architecture d’une théorie indépendamment d’une interprétation initialement privilégiée ; il ne prétend pas résoudre les questions de fondement à la place du mathématicien.',
  'Sa méthode est régressive : partir de constructions mathématiques effectives, reconnaître leurs rapports, puis dégager la question qu’elles rendent pensable. L’orientation vers une question n’est pas encore le théorème qui la résout. Il distingue ainsi l’ordre de la découverte, celui de la démonstration et celui de l’analyse philosophique.'
 ],table:{heads:['Plan','Objet de travail','Limite'],rows:[['Démonstration','Établir la validité d’un résultat dans un cadre défini.','Ne donne pas automatiquement son intérêt théorique.'],['Structure','Décrire les relations qui organisent la théorie.','Ne peut être isolée de ses constructions.'],['Dialectique','Dégager la question de relation à laquelle des théories répondent.','Ne calcule ni ne démontre à leur place.']]},ref:'Essai, introduction, p. 87–92',q:'Pourquoi la validité d’un théorème ne suffit-elle pas à expliquer la réalité mathématique au sens de Lautman ?',a:'Parce qu’il interroge aussi l’organisation des théories, les rapports qui rendent leurs résultats possibles et les questions qu’elles articulent. La démonstration reste nécessaire mais ne remplace pas cette analyse.'},
 {k:'local',title:'2. Le local et le global',problem:'Comment des propriétés locales définissent-elles un tout, et que fait le tout aux parties ?',result:'Un passage du local au global exige des conditions de compatibilité et ne se réduit pas à une addition.',
 paragraphs:[
  'Imaginez une série de vues d’une rue filmées avec des caméras différentes. Deux vues proches permettent de raccorder leurs portions communes. Pourtant, en multipliant les raccords, on ne possède pas nécessairement une vue d’ensemble cohérente : un parcours fermé peut révéler une incompatibilité qu’aucune paire de plans considérée seule ne montrait.',
  'Lautman distingue deux démarches mathématiques. L’une construit progressivement un domaine à partir d’informations de voisinage. L’autre part de propriétés du domaine entier qui imposent des conditions à ce qu’on peut y construire. Dans la théorie des fonctions analytiques, le prolongement de séries autour de points voisins illustre la première ; les propriétés globales d’un domaine et de son bord illustrent la seconde.',
  'Le problème ne consiste pas à choisir définitivement entre ces deux méthodes. Certaines théories démontrent que la forme d’un ensemble impose des relations locales, ou que des contraintes locales permettent de retrouver des propriétés globales. Ces correspondances ont des conditions précises. C’est leur diversité qui fait de la relation entre tout et parties une question philosophique, et non une loi universelle de l’organisation.'
 ],detail:'Prolongement analytique, topologie et courbure',depth:[
  'Le chapitre I distingue la perspective de Weierstrass, centrée sur la série convergente et son prolongement, de celle de Cauchy et Riemann, attentive au domaine et à ses propriétés intégrales. Le prolongement doit respecter la coïncidence sur les recouvrements ; la possibilité de définir une fonction globale univoque dépend notamment des chemins et des singularités. Il ne suffit pas de juxtaposer arbitrairement des morceaux.',
  'Un exemple moderne de relation entre structures globales et locales est Gauss–Bonnet : sur une surface lisse compacte orientée sans bord, l’intégrale de la courbure de Gauss vaut 2π fois la caractéristique d’Euler. Une sphère et un tore n’ont pas la même caractéristique ; cette information globale contraint la courbure totale, sans fixer la courbure de chaque point. Lautman étudie précisément ce type de rapport chez Hopf. Il aborde aussi les groupes et l’approximation des fonctions ; ces démonstrations ne sont pas reproduites ici.'
 ],table:{heads:['Démarche','Opération','Condition ou limite'],rows:[['Local → global','Prolonger une série analytique par voisinages.','Accord sur les recouvrements ; éventuelle monodromie.'],['Global → local','Étudier les fonctions permises par un domaine.','Topologie et conditions aux limites.'],['Correspondance','Relier l’intégrale de la courbure à un invariant topologique.','Hypothèses du théorème ; ne fixe pas chaque valeur locale.']]},ref:'Essai, I, p. 95–109, notamment p. 95–103',q:'Connaître exactement la courbure au voisinage d’un point permet-il de déduire à lui seul la topologie entière d’une surface ?',a:'Non. Il faut des informations et hypothèses globales. Les théorèmes de correspondance établissent des liens déterminés, non une identité du local et du global.'},
 {k:'intrinsic',title:'3. Ce qui appartient à une structure et ce qui dépend du milieu',problem:'Les relations d’un objet avec son environnement peuvent-elles être inscrites dans sa structure interne ?',result:'La réduction de l’extrinsèque à l’intrinsèque est un problème fécond, mais elle connaît des limites.',
 paragraphs:[
  'Prenez deux cordes fermées : l’une forme une boucle simple, l’autre un nœud de trèfle. Si l’on s’intéresse seulement à la corde parcourue, chacune est topologiquement un cercle. Mais on ne peut pas dénouer la seconde en la déformant dans l’espace ordinaire sans faire traverser la corde par elle-même. La situation dans l’espace ajoute une propriété que le cercle abstrait, à lui seul, ne décrit pas.',
  'L’autre situation apparaît lorsqu’une surface est dotée d’une métrique intrinsèque. Peut-on décrire de l’intérieur une relation qui semblait exiger un espace extérieur, par exemple la comparaison de directions tangentes en des points voisins ? Le travail de Levi-Civita et de Cartan montre que certaines comparaisons peuvent être définies à partir de la structure interne appropriée.',
  'Lautman ne conclut donc ni que tout dépend du milieu ni que tout lui est indifférent. Il s’intéresse aux conditions auxquelles on peut traduire une relation de la seconde sorte dans les termes de la première. Les succès et les échecs du passage font apparaître une véritable question mathématique.'
 ],detail:'Connexion, parallélisme et propriétés de situation',depth:[
  'Le chapitre II confronte la monade leibnizienne et l’incongruence kantienne avec des problèmes géométriques précis. Lautman s’appuie sur la description de Cartan du transport de directions entre voisinages riemanniens. Dans la formulation moderne, une métrique riemannienne régulière détermine une connexion de Levi-Civita, sans torsion et compatible avec la métrique. Elle donne un transport parallèle le long d’un chemin sans supposer un repère global uniforme.',
  'La courbure signifie notamment que le transport peut dépendre du chemin ; le parallélisme local ne réduit pas toute la géométrie à un plan euclidien global. Dans la topologie des nœuds, le complémentaire d’une courbe plongée apporte des invariants de son mode d’insertion. Distinguer une propriété intrinsèque d’une propriété relative à un plongement n’autorise pas à éliminer toutes les secondes.'
 ],table:{heads:['Relation','Structure nécessaire','Exemple'],rows:[['Intrinsèque','Domaine et structure interne choisis.','Courbure de Gauss d’une surface riemannienne.'],['Induite','Données apportées par un plongement ou un cadre extérieur.','Courbure extrinsèque d’une courbe.'],['Situation','Relations avec l’espace ambiant et d’autres objets.','Type de nœud dans l’espace tridimensionnel.'],['Internalisation','Une construction interne reproduit une comparaison déterminée.','Connexion de Levi-Civita.']]},ref:'Essai, II, p. 110–124, notamment p. 113–118',q:'Deux courbes fermées homéomorphes ont-elles nécessairement le même type de nœud dans l’espace ?',a:'Non. Être homéomorphe comme espace topologique ne détermine pas comment la courbe est plongée dans l’espace ambiant.'},
 {k:'absolute',title:'4. La montée vers l’absolu',problem:'Comment une structure peut-elle indiquer la construction d’une autre, plus simple ou mieux adaptée ?',result:'L’extension d’un domaine peut lever un obstacle et rendre possibles de nouveaux objets.',
 paragraphs:[
  'Si vous filmez une roue en notant seulement l’orientation d’un rayon, un tour complet redonne la même orientation. Pourtant, vous avez besoin de savoir combien de tours la roue a effectués. Au lieu de prendre les orientations modulo un tour, vous pouvez suivre un angle non ramené à son point de départ. Le nouveau domaine conserve les orientations, mais permet de distinguer des chemins qui étaient confondus.',
  'Cette image aide à entrer dans l’idée de revêtement. Pour certains espaces, on peut construire un autre espace qui se projette localement sur le premier, tout en séparant les parcours qui y produisent des boucles non réductibles. Le revêtement universel d’un espace connexe approprié est simplement connexe : une boucle de cet espace se contracte en un point.',
  'Lautman appelle montée vers l’absolu ces opérations par lesquelles les obstacles rencontrés dans une structure conduisent à un domaine où certains rapports deviennent plus simples. Cette montée n’est pas un éloge abstrait de la perfection. Son intérêt vient de ce que la nouvelle structure peut faire apparaître des objets et fonctions qui ne pouvaient pas être définis de la même façon dans la structure initiale. Nous passons ainsi du problème de la structure à celui de la genèse.'
 ],detail:'Revêtement universel, groupes et uniformisation',depth:[
  'Exemple exact : le revêtement de la circonférence par la droite, donnée par t ↦ (cos t, sin t). Deux valeurs séparées de 2π ont la même image. La droite est simplement connexe, malgré son caractère non compact ; un espace plus simple sous un rapport ne devient pas automatiquement complet ou compact sous tous les rapports.',
  'Le chapitre III compare également la théorie de Galois, les corps de classes et l’uniformisation des surfaces de Riemann. Pour une surface de Riemann simplement connexe, le théorème d’uniformisation donne, à équivalence conforme près, la sphère, le plan complexe ou le disque unité. La simplicité topologique de la surface de revêtement permet de nouvelles représentations analytiques ; le groupe des transformations de revêtement conserve l’information de la projection. Une surface de Riemann au sens analytique ne se confond pas avec une variété riemannienne munie d’une métrique positive.'
 ],table:{heads:['Domaine','Obstacle','Nouvelle construction'],rows:[['Cercle','Boucles ayant un nombre de tours non nul.','Droite couvrante ; le nombre de tours devient lisible.'],['Surface avec boucles non contractiles','Prolongement global délicat.','Revêtement universel et, en contexte complexe, uniformisation.'],['Équation algébrique','Certaines racines ne sont pas dans le corps de départ.','Extension appropriée ; étude du groupe de Galois (cas usuel).']]},ref:'Essai, III, p. 125–138, notamment p. 130–138',q:'Le revêtement universel est-il nécessairement compact et de courbure nulle ?',a:'Non. Il remédie à une difficulté de connexité simple sous les hypothèses pertinentes ; cela ne fixe ni sa compacité ni sa métrique.'},
 {k:'essence',title:'5. De l’essence à l’existence',problem:'Comment la structure d’un domaine rend-elle possible l’existence d’entités d’une autre sorte ?',result:'Une genèse mathématique peut relier deux plans de réalité distincts sans déduire l’un par simple définition de l’autre.',
 paragraphs:[
  'Vous pouvez choisir une série de contraintes sur une lumière : atteindre une certaine intensité, respecter des limites et conserver une température de couleur. Décrire ce qu’un réglage devrait être ne suffit pas à prouver qu’il existe. Il faut savoir si les relations entre ces contraintes sont compatibles et quelles ressources rendent le réglage possible.',
  'Chez Lautman, l’essence désigne ici les propriétés de structure dont on part. L’existence concerne des entités mathématiques dont la présence est établie grâce à cette structure. Ainsi, certaines recherches logiques relient les propriétés d’un ensemble d’axiomes à l’existence de domaines qui en réalisent les relations ; d’autres constructions produisent des fonctions à partir d’un domaine de base.',
  'Le rapport n’est pas celui d’une copie à son modèle. Les entités dont on démontre l’existence sont d’une nature différente des propriétés qui interviennent dans leur genèse. L’étude de ces passages oblige à préciser les moyens effectifs de démonstration : un ensemble formel cohérent, une interprétation, une preuve d’existence et un procédé constructif ne sont pas des notions équivalentes.'
 ],detail:'Axiomes, modèles et représentations',depth:[
  'Dans un exemple moderne élémentaire, le groupe abstrait des rotations d’ordre quatre se réalise par quatre matrices agissant sur le plan, représentant les rotations de 0°, 90°, 180° et 270°. La table de composition n’est pas elle-même une matrice agissant sur le plan. Une représentation préserve les relations de groupe ; elle fournit des objets dans un nouveau cadre. Lautman analyse des résultats bien plus riches sur les groupes et leurs représentations, avec des hypothèses déterminées.',
  'Dans le passage par Hilbert, Bernays, Gödel et Gentzen, Lautman examine comment le point de vue des systèmes formels rencontre celui des domaines et des preuves. Il ne faut pas confondre le théorème de complétude de la logique du premier ordre avec les théorèmes d’incomplétude qui concernent certains systèmes effectifs suffisamment puissants pour formaliser l’arithmétique. Le rapprochement de Lautman relève de la philosophie des méthodes ; aucune preuve générale de la cohérence de toutes les mathématiques n’en découle.'
 ],table:{heads:['Terme','Question','Ne pas confondre avec'],rows:[['Système formel','Quelles formules et règles déterminent les déductions ?','Un modèle particulier.'],['Modèle','Dans quel domaine les axiomes sont-ils satisfaits ?','Une preuve interne de cohérence.'],['Représentation','Comment les relations d’une structure sont-elles préservées dans des transformations ?','Une image des objets initiaux.'],['Théorème d’existence','Quelles conditions garantissent un objet ou une solution ?','La seule formulation des propriétés recherchées.']]},ref:'Essai, IV, p. 141–156, notamment p. 141–147 et 152–156',q:'Pourquoi un système de relations et une représentation de ce système ne sont-ils pas identiques ?',a:'Le système spécifie des relations abstraites. La représentation réalise ces relations par des transformations agissant sur un domaine particulier ; la nature des objets du nouveau domaine diffère.'},
 {k:'mixes',title:'6. Les mixtes : inventer un intermédiaire',problem:'Comment faire passer une structure d’un domaine à des entités qui semblent hétérogènes ?',result:'Un espace intermédiaire peut rendre possible une opération structurale qui produit des solutions.',
 paragraphs:[
  'Pour régler le son d’une séquence, il peut être utile de passer de la variation continue du signal à un espace où l’on compare les formes d’onde comme des objets. Chaque signal devient un élément que l’on peut additionner, décomposer ou comparer. On ne traite plus seulement le support temporel ; on construit un autre cadre sur lequel effectuer les opérations.',
  'Lautman étudie de telles médiations, qu’il appelle des mixtes. Dans les équations intégrales, l’espace de variation de la variable et les fonctions que l’on cherche ne sont pas de même nature. Un espace de fonctions, muni de ses propres relations, permet de traiter des fonctions comme les éléments d’un espace et d’appliquer des méthodes de décomposition.',
  'L’intermédiaire n’est pas un simple pont verbal. Il possède une structure mathématique qui le rend opératoire pour les deux aspects du problème. C’est cette dualité qui intéresse Lautman lorsqu’il rapproche les mixtes du schématisme kantien : la médiation doit expliquer effectivement comment s’effectue le passage, non proclamer que deux domaines sont analogues.'
 ],detail:'Le modèle spectral : des fonctions comme éléments d’un espace',depth:[
  'Un modèle fini rend l’opération lisible. Une matrice symétrique réelle de coefficients (2,1 ; 1,2) possède deux directions propres, de valeurs 3 et 1, portées respectivement par (1,1) et (1,−1). La décomposition dans ces directions simplifie l’action de la transformation. Ce petit calcul est une illustration originale, non un exemple cité de Lautman.',
  'Dans le chapitre V, le domaine de base porte des fonctions de carré intégrable ; l’espace de Hilbert permet de les munir d’une géométrie de vecteurs. Sous des conditions appropriées, un opérateur intégral compact autoadjoint admet une décomposition spectrale qui conduit à des valeurs et fonctions propres. Les résultats dépendent des hypothèses d’opérateur ; tous les opérateurs sur un espace de Hilbert n’ont pas un spectre purement discret ni une base de fonctions propres. L’espace intermédiaire est précisément le lieu où les conditions du problème deviennent opératoires.'
 ],table:{heads:['Moment','Objet','Opération'],rows:[['Domaine de base','Valeurs de la variable.','Préciser le domaine et le noyau.'],['Mixte','Espace de fonctions muni d’une structure.','Transformer la question en problème d’opérateur.'],['Décomposition','Sous-espaces propres dans les cas adaptés.','Rendre les relations plus simples.'],['Résultat','Fonctions propres et valeurs propres.','Établir et interpréter les solutions sous les hypothèses.']]},ref:'Essai, V, p. 157–170, notamment p. 157–167',q:'Pourquoi ne peut-on pas identifier une fonction inconnue au domaine sur lequel elle est définie ?',a:'Le domaine porte les variables, la fonction est une entité définie sur ce domaine. Construire un espace dont les éléments sont des fonctions permet de les manipuler sans effacer cette différence.'},
 {k:'exception',title:'7. Ce qui distingue une solution parmi les possibles',problem:'Une propriété exceptionnelle suffit-elle à rendre une entité existante ?',result:'La sélection, l’existence et la répartition des singularités sont des opérations distinctes.',
 paragraphs:[
  'On cherche parfois une manière de filmer qui minimise la durée du déplacement ou maximise l’ensemble des angles utilisables. Il ne suffit pas d’affirmer qu’il faut le meilleur réglage : encore faut-il que les contraintes soient compatibles et qu’un optimum soit réellement atteint. Une valeur vers laquelle on peut s’approcher indéfiniment n’est pas toujours réalisée.',
  'Lautman analyse le problème de Dirichlet : on cherche une fonction harmonique adaptée aux valeurs prescrites sur le bord d’un domaine. Le fait qu’une telle fonction minimise une certaine quantité ne prouve pas à lui seul son existence. Une démonstration doit préciser la famille admissible, établir les conditions de passage à la limite et montrer que celle-ci possède les qualités requises.',
  'Il examine aussi les points singuliers des équations analytiques. Leur rôle n’est pas d’être des solutions particulières arbitrairement remarquables : ils contraignent la construction et le prolongement de solutions. Une même enquête met ainsi en jeu les structures locales, les conditions globales et les opérations par lesquelles des entités spécifiques deviennent déterminables.'
 ],detail:'Minimum non atteint, singularités et conditions de solution',depth:[
  'L’exemple x² sur l’intervalle ouvert (0,1) possède une borne inférieure égale à zéro, mais aucun point de cet intervalle n’atteint zéro. C’est la différence entre un infimum et un minimum. Dans le problème de Dirichlet classique, l’existence du minimiseur de l’énergie exige des conditions sur le domaine, la classe de fonctions, la donnée au bord et le cadre de convergence. Lautman rappelle la critique de Weierstrass de l’inférence initiale de Riemann et les moyens introduits pour établir ce qui manquait.',
  'Dans les équations différentielles complexes étudiées à la fin du chapitre, certaines singularités permettent de déterminer localement des systèmes fondamentaux de solutions ; les prolongements et les chemins peuvent ensuite imposer des contraintes globales. Une singularité d’une équation différentielle n’est pas automatiquement un optimum ni une singularité philosophique. La fonction du point remarquable doit être précisée dans chaque théorie.'
 ],table:{heads:['Opération','Ce qu’elle établit','Ce qu’elle ne garantit pas seule'],rows:[['Caractérisation','La propriété requise d’une solution.','Qu’une solution existe.'],['Sélection','Une valeur ou un élément distingué parmi les admissibles.','Que l’optimum soit atteint.'],['Existence','Qu’au moins un objet satisfait les conditions.','L’unicité.'],['Singularités','Des contraintes sur la forme ou le prolongement de solutions.','Une solution globale unique.']]},ref:'Essai, VI, p. 171–182, notamment p. 172–175 et 178–182',q:'Si une suite de fonctions admissibles approche une énergie inférieure, sait-on déjà qu’un minimiseur admissible existe ?',a:'Non. Il faut encore justifier que la limite pertinente existe dans la classe admissible et satisfait les conditions nécessaires.'},
 {k:'dialectic',title:'8. L’Idée est une question de relation',problem:'Quel type de priorité appartient au problème, si nous le découvrons souvent après ses solutions ?',result:'L’antériorité est problématique et rationnelle, non chronologique ; les solutions effectives déterminent les rapports recherchés.',
 paragraphs:[
  'Nous avons rencontré des théories très différentes : les surfaces, les fonctions, les groupes, les preuves, les équations. Elles ne présentent pas les mêmes objets. Pourtant chacune rend sensible une difficulté de relation entre des notions : entre le tout et ses parties, entre une structure et ce qui peut exister sur elle, entre le continu et le discontinu. Lautman réserve à cette question de liaison le nom d’Idée dialectique.',
  'L’Idée n’est donc pas une notion isolée comme le tout, la partie ou l’existence. C’est la question de savoir comment les notions peuvent être liées. Cette exigence ne contient pas déjà une solution, et elle ne permet pas de prévoir tous les développements des mathématiques. La philosophie remonte des constructions concrètes à ce problème ; les constructions, elles, répondent diversement à la question.',
  'Dans les <em>Nouvelles recherches</em> de 1939, Lautman précise le rapport de la dialectique aux théories. La question possède une priorité de sens sur la réponse, bien que nous découvrions souvent la question à partir des réponses déjà réelles. Elle ne s’inscrit dans le développement mathématique qu’en recevant des déterminations précises, à travers les restrictions et les démonstrations. Voilà pourquoi une dialectique distincte des mathématiques peut pourtant leur être intimement liée.'
 ],detail:'Notion, Idée, schéma et théories : quatre statuts à ne pas confondre',depth:[
  'La conclusion de 1938 et les <em>Nouvelles recherches</em> écartent deux confusions : extraire des lois de développement qui prédiraient les inventions mathématiques, ou considérer les Idées comme des modèles achevés à reproduire. Lautman relit Platon pour penser la relation entre les Idées, et Heidegger pour préciser une priorité ontologique distincte d’une création matérielle. Ce sont ses interprétations philosophiques ; il n’est pas question d’attribuer à ces auteurs ses exemples mathématiques.',
  'La lettre à Fréchet insiste sur la différence entre la question dialectique, que le philosophe peut formuler, et les théories où des réponses sont établies. La question demeure ouverte quant à ses modalités de réalisation. Le schéma de liaison réellement établi est plus déterminé que l’exigence initiale. L’Idée transcende la multiplicité de ses réalisations au sens problématique ; les relations construites sont internes aux théories qui les réalisent. Cette distinction permet de comprendre pourquoi la genèse n’est pas un calendrier d’événements.'
 ],table:{heads:['Statut','Exemple','Fonction'],rows:[['Notions','Tout / partie.','Termes de la mise en relation.'],['Idée dialectique','Comment les propriétés globales peuvent-elles s’inscrire dans les propriétés locales ?','Question de relation, indépendante de telle réponse.'],['Schéma effectif','Lien déterminé entre courbure totale et invariant topologique.','Forme précise d’une relation construite.'],['Théorie et résultat','Théorème sous son cadre géométrique et ses hypothèses.','Réalisation mathématique démontrable.']]},ref:'Essai, conclusion, p. 183–193 ; Nouvelles recherches, I, p. 199–206 ; lettre à Fréchet, p. 220–223',q:'Si un théorème a historiquement été prouvé avant que l’on formule sa question dialectique, l’antériorité du problème est-elle réfutée ?',a:'Non. Lautman parle de priorité rationnelle de la question par rapport à ce qui y répond, et non de sa formulation historique ni d’un savoir qui précéderait les mathématiques.'},
 {k:'arithmetic',title:'9. La dialectique éprouvée par la théorie des nombres',problem:'Pourquoi des méthodes continues permettent-elles d’établir des résultats sur des nombres discrets ?',result:'Des rapports structuraux rendent intelligible le passage entre théories, sans annuler leur différence.',
 paragraphs:[
  'Prenons les carrés des nombres entiers après division par un nombre premier. Certains restes sont possibles, d’autres non. La question est arithmétique : elle concerne des entiers. Pourtant, pour comprendre des relations entre ces restes, certaines démonstrations font intervenir des fonctions définies sur des domaines continus.',
  'Lautman consacre le deuxième chapitre des <em>Nouvelles recherches</em> à deux exemples : la réciprocité quadratique et les études asymptotiques de la distribution des nombres premiers. Il ne prétend pas que les entiers soient en réalité continus. Dans le premier cas, il repère une relation de réciprocité qui se manifeste à la fois dans un résultat arithmétique et dans les transformations de certaines fonctions analytiques. Dans le second, l’étude de la croissance de fonctions fournit des moyens de décrire celle de quantités arithmétiques.',
  'Il dégage ainsi deux rapports : l’affinité structurale entre des théories qui répondent à une question commune, et l’expression, lorsque la structure d’un domaine détermine l’existence d’entités d’un autre type. Les deux genèses étudiées depuis le début deviennent comparables : la réalisation de l’Idée dans les théories et les genèses d’entités au sein de ces théories. Leur différence ne disparaît pas.'
 ],detail:'Un cas calculable et les deux genèses',depth:[
  'Les restes quadratiques non nuls modulo 7 sont 1, 2 et 4 ; 3 n’en fait pas partie. Modulo 3, 7 a pour reste 1, qui est un carré. Le symbole de Legendre vaut donc (3/7) = −1 et (7/3) = +1. La loi de réciprocité quadratique relie ces deux symboles pour des nombres premiers impairs distincts ; ici leur produit est −1 parce que 3 et 7 sont tous deux congrus à 3 modulo 4. Lautman étudie une démonstration par des fonctions thêta et des sommes de Gauss : ce calcul vérifie un cas, il ne remplace pas cette démonstration.',
  'Dans la théorie des nombres premiers, π(x) compte les premiers jusqu’à x ; le théorème des nombres premiers donne π(x) ∼ x/log x lorsque x tend vers l’infini. La fonction zêta de Riemann, sa dérivée logarithmique et des relations analytiques fournissent des voies de preuve. Lautman s’intéresse à la portée structurale de telles correspondances, non à une preuve de l’hypothèse de Riemann. La description reste ciblée : les preuves analytiques et le détail technique de leurs estimations ne sont pas reconstitués ici.'
 ],table:{heads:['Type de genèse','Ce qui est relié','Exemple'],rows:[['Réalisation dialectique','Une question de relation et des théories qui la réalisent diversement.','Réciprocité dans les relations arithmétiques et analytiques.'],['Genèse intramathématique','Structure d’un domaine et existence d’entités sur ce domaine.','Surface de Riemann et fonctions analytiques définissables.'],['Imitation structurale','Affinité précise entre constructions distinctes.','Transformations analytiques contribuant à un résultat arithmétique.'],['Expression','La présence d’une entité manifeste des propriétés structurales du domaine.','Fonctions attachées à une surface.']]},ref:'Nouvelles recherches, II, p. 207–219, notamment p. 208–211 et 213–219',q:'L’usage d’une fonction analytique pour démontrer un résultat sur les nombres premiers fait-il disparaître le caractère discret des nombres ?',a:'Non. Le résultat établit des relations déterminées entre deux domaines hétérogènes. C’est cette médiation précise, et non leur identité, qui intéresse Lautman.'}
];
/* V11.10 — Le Problème du temps: geometric and dynamical time. */
Object.assign(lautmanRefs,{
 time:whSource('Lautman, Le Problème du temps (1946), traduction Simon Duffy (2011), p. 241–262',lautmanPDF+'#page=284'),
 drtime:'Deleuze, <em>Différence et répétition</em>, IV, p. 229–231, note 1 (PDF p. 233–235)',
 ldstime:'Deleuze, <em>Logique du sens</em>, IX, p. 69–70, note 5 ; XV, p. 126–128, note 4 (PDF p. 34–35, 63–64)'
});
const lautmanTimeCourse=[
 {k:'opening',title:'1. Partir des fonctions du temps',ref:'p. 241–242',problem:'Comment les structures mathématiques peuvent-elles éclairer le temps sans le réduire au calcul ?',result:'Distinguer ce par quoi les événements se situent et ce par quoi les états changent.',
 p:['Au montage, l’indication « 12 secondes » peut désigner la place d’un plan sur la ligne de temps ou le paramètre suivant lequel un mouvement se déroule à l’intérieur du plan. Ces opérations se rejoignent dans le film sans être identiques. Lautman part de la même exigence de distinction, mais dans la physique mathématique : il cherche les structures abstraites qui rendent intelligibles des fonctions du temps apparemment différentes.','Nous reconnaissons dans l’expérience une orientation du passé vers l’avenir, la persistance des choses et la variation des grandeurs. Lautman examine comment les deux premiers traits peuvent renvoyer à l’organisation géométrique de l’espace-temps et le troisième à la détermination d’une évolution. Il ne prétend pas déduire la durée vécue d’une équation. Cette méthode remonte du phénomène physique aux constructions qui permettent de le penser, puis aux rapports dialectiques qu’elles réalisent.'],
 d:['La distinction ne sépare pas deux horloges. Elle porte sur deux rôles que peut prendre la même variable. La question devient celle de leur raccord : pourquoi et dans quelles conditions une direction parmi les dimensions d’un espace peut-elle aussi fournir le paramètre suivant lequel une solution se développe ? Cette difficulté guide tout le texte.'],
 rows:[['Orientation','Dans quel sens distingue-t-on les événements ?'],['Persistance','Comment représenter la continuité d’une histoire matérielle ?'],['Évolution','Comment une grandeur varie-t-elle le long d’une solution ?']],q:'Une coordonnée temporelle suffit-elle à déterminer le mouvement d’un corps ?',a:'Non. Il faut encore des relations dynamiques et des données appropriées. La géométrie contraint les possibilités sans spécifier à elle seule une trajectoire.'},
 {k:'geometry',title:'2. La dimension temporelle et l’action',ref:'p. 242–247',problem:'Qu’est-ce qui distingue le temps d’une dimension spatiale ?',result:'La métrique distingue les directions ; les principes variationnels organisent les mouvements.',
 p:['Pour suivre un mobile, il ne suffit pas de nommer quatre coordonnées. L’espace-temps de la relativité restreinte a une métrique dont la signature distingue certaines directions des autres. Dans les coordonnées usuelles, l’intervalle s’écrit c²dt² − dx² − dy² − dz². Les directions de lumière séparent les directions temporelles et spatiales. Un trajet matériel admissible ne se comporte donc pas comme un déplacement arbitraire dans un espace euclidien à quatre dimensions.','La dynamique classique donne au temps un autre rôle. Le principe d’action de Hamilton caractérise un mouvement par la stationnarité de l’intégrale de L = T − V entre conditions fixées. Le principe de Maupertuis, sous des hypothèses déterminées d’énergie fixée, caractérise plutôt un chemin par une action abrégée. Il fait apparaître la différence entre la forme du trajet et la manière dont il est parcouru. Une route dessinée sur une carte ne nous dit pas à quelle vitesse nous la suivons.'],
 d:['La signature de Minkowski distingue les cônes temporels, mais le choix continu de leur moitié future requiert une orientation temporelle : ni cette signature ni ce choix ne démontrent la flèche thermodynamique. Dans le formalisme hamiltonien étendu, la forme Σ pᵢ dqᵢ − H dt articule les variables de phase et le temps ; son signe ne constitue pas une preuve de signature lorentzienne. L’action est stationnaire, et non nécessairement minimale. Les formulations de Hamilton et de Maupertuis ne sont pas interchangeables sans leurs hypothèses.'],
 rows:[['Intervalle relativiste','Distinguer directions temporelles, spatiales et nulles.'],['Action de Hamilton','Stationnarité de ∫ L dt ; mouvement avec conditions temporelles.'],['Action abrégée','Stationnarité de ∫ p·dq sous conditions d’énergie appropriées ; chemin.']],q:'Deux objets suivent exactement la même courbe spatiale. Ont-ils nécessairement la même évolution ?',a:'Non. Le paramétrage du trajet, donc les vitesses et éventuellement les états physiques, peut différer.'},
 {k:'quantum',title:'3. Le temps comme paramètre en mécanique ondulatoire',ref:'p. 247–251',problem:'Le temps a-t-il exactement le même statut que la position ou la quantité de mouvement ?',result:'La coordonnée temporelle et le paramètre d’évolution des états doivent être distingués.',
 p:['Lautman examine ensuite la mécanique ondulatoire. Dans la mécanique quantique non relativiste usuelle, un état ψ évolue suivant iℏ∂ₜψ = Hψ. Le temps intervient pour repérer les états successifs tandis que la position, la quantité de mouvement et l’énergie sont représentées par des observables suivant un autre régime mathématique. On ne peut donc pas simplement transporter au temps tout ce que l’on sait de la position.','Supposons un système isolé dont le hamiltonien est indépendant du temps. Son état peut évoluer alors que certaines quantités restent constantes. Ce n’est pas le temps qui s’arrête : la loi d’évolution a une structure telle que l’observable considérée est conservée. La question de Lautman ne porte plus seulement sur les coordonnées, mais sur les relations entre opérateurs et variations.'],
 d:['Dans la notation moderne, pour une observable A indépendante explicitement de t et sous les conditions de régularité nécessaires, d⟨A⟩/dt = (i/ℏ)⟨[H,A]⟩. Si [H,A]=0, son espérance est constante pour tout état admissible. L’inverse ne vaut pas pour une trajectoire particulière ; pour A dépendant de t s’ajoute ⟨∂ₜA⟩. L’incertitude énergie-temps ne se réduit pas à l’inégalité position-quantité de mouvement entre deux opérateurs canoniques. Cela ne signifie pas que toute observable temporelle soit impossible, ni qu’il existe une formule universelle de durée de mesure. Cette reconstruction moderne éclaire l’argument historique, sans attribuer à Lautman les formulations ultérieures.'],
 rows:[['État ψ(t)','Ce qui évolue.'],['Hamiltonien H','Générateur de l’évolution.'],['Observable A','Grandeur dont la valeur moyenne peut varier ou être conservée.'],['Paramètre t','Variable selon laquelle ces changements sont décrits.']],q:'Si une observable est conservée, le système est-il nécessairement immobile ?',a:'Non. La loi peut conserver cette grandeur alors que l’état et d’autres observables changent.'},
 {k:'characteristics',title:'4. Quand une équation aux dérivées partielles devient une famille de trajectoires',ref:'p. 251–256',problem:'Comment rejoindre la géométrie d’une équation et le déroulement de ses solutions ?',result:'Les caractéristiques relient ces deux fonctions, parfois par un paramètre commun.',
 p:['Imagine un travelling suivant une ligne de mouvement dans une image. L’équation décrivant un champ ne livre pas d’emblée le mouvement de chaque point. La méthode des caractéristiques permet, dans des cas déterminés, de choisir des courbes le long desquelles une équation aux dérivées partielles se ramène à des équations ordinaires. Ce passage fournit à Lautman une construction où la géométrie et l’évolution cessent d’être simplement juxtaposées.','Considérons l’équation de transport uₜ + v uₓ = 0 avec vitesse constante v. Les courbes x = x₀ + vt portent une valeur constante u : le profil initial se déplace sans changer de forme, u(x,t) = f(x − vt). Le paramètre de parcours peut ici être choisi égal à t. Il ne s’ensuit pas que le paramètre d’une caractéristique doive toujours être identique à la coordonnée physique temporelle.'],
 d:['Dans le cas régulier simplifié où F(x,p)=0 est indépendant de la fonction inconnue elle-même, les caractéristiques suivent dxᵢ/ds = ∂F/∂pᵢ, dpᵢ/ds = −∂F/∂xᵢ. Si F=pₜ+H(q,t,p), alors dt/ds=1 : le raccord tient à cette forme normalisée. L’équation de Hamilton-Jacobi ∂ₜS + H(q,∂qS,t)=0 s’inscrit dans ce cadre. Le rapprochement historique avec la mécanique ondulatoire n’établit pas une équivalence générale entre dynamique classique et dynamique quantique.'],
 rows:[['Équation différentielle partielle','Relation locale entre les dérivées du champ.'],['Caractéristique','Courbe suivant laquelle un système ordinaire peut être construit.'],['Paramètre s','Repère de parcours de cette courbe.'],['Normalisation dt/ds=1','Condition précise permettant d’identifier s et t à une constante près.']],q:'Pourquoi l’égalité entre s et t dans l’exemple de transport ne vaut-elle pas en général ?',a:'Elle dépend du choix de paramétrage et de la forme de l’équation ; une autre caractéristique peut obéir à une autre relation entre s et t.'},
 {k:'waves',title:'5. Des fronts d’onde aux cônes caractéristiques',ref:'p. 256–258',problem:'Comment une équation détermine-t-elle des directions de propagation ?',result:'La structure caractéristique contraint les domaines de dépendance sans spécifier chaque onde.',
 p:['Une vibration produite en un point se propage à vitesse finie dans le modèle de l’équation des ondes. En une dimension, ∂ₜ²u − c²∂ₓ²u = 0 admet des profils se déplaçant selon x − ct et x + ct. Les lignes x ± ct = constante déterminent les directions caractéristiques. Dans un milieu homogène en trois dimensions, le front issu d’une perturbation ponctuelle se trouve sur une sphère de rayon ct, pour t positif.','Ces directions dépendent de la structure différentielle de l’équation avant le choix des conditions initiales. Elles rappellent le cône de lumière de la relativité lorsque l’équation et la métrique le permettent. Mais la propagation acoustique dans un milieu ne constitue pas à elle seule un espace-temps relativiste : la vitesse c représente alors celle des ondes dans ce milieu. Lautman cherche les relations structurales qui rapprochent ces problèmes, non l’identité de toutes leurs interprétations physiques.'],
 d:['Les caractéristiques d’une équation hyperbolique se déterminent à partir de son symbole principal. Il faut distinguer les covecteurs caractéristiques des directions des rayons, reliés suivant la structure pertinente. Une équation elliptique d’équilibre n’a pas le même type de problème qu’une onde évolutive ; l’équation de diffusion de la chaleur est parabolique. Les cônes ne sont donc pas une propriété de toutes les équations aux dérivées partielles.'],
 rows:[['Hyperbolique : onde','Propagation et données initiales appropriées.'],['Elliptique : équilibre stationnaire','Détermination par des conditions aux limites, dans un problème bien posé.'],['Parabolique : diffusion','Évolution de type diffusif ; structure caractéristique différente.']],q:'Connaître les directions caractéristiques d’une équation détermine-t-il chaque profil d’onde ?',a:'Non. Elles contraignent la propagation possible ; les données et le problème précis déterminent les profils.'},
 {k:'field',title:'6. Les singularités organisent un champ de solutions',ref:'p. 258–260',problem:'Que savons-nous d’un mouvement avant de résoudre entièrement son équation ?',result:'La distribution et le type des singularités organisent les trajectoires possibles.',
 p:['Sur un plateau de tournage, un plan indiquant en chaque endroit la direction d’un courant révèle déjà des séparations et des zones d’attraction. Il ne montre pourtant pas chaque déplacement particulier. Mathématiquement, un système x′=P(x,y), y′=Q(x,y) définit un champ de vecteurs. Ses courbes intégrales sont les trajectoires qui suivent ce champ ; les points où le vecteur est nul sont des équilibres.','Le même point (0,0) peut commander des comportements très différents selon le champ. Dans un col, certaines directions convergent vers lui et d’autres s’en éloignent. Au voisinage d’un nœud stable, les trajectoires convergent ; dans un foyer stable, elles spiralent ; dans un centre idéal, elles tournent autour du point. La singularité n’est donc pas un obstacle extérieur à la solution : sa structure permet de comprendre l’organisation de tout un ensemble de solutions.'],
 d:['Voici quatre systèmes linéaires de référence, calculés exactement pour illustrer la classification de Poincaré. Dans les champs autonomes lisses, par unicité, les trajectoires non constantes ne traversent pas un équilibre en temps fini. Les séparatrices d’un col approchent ou quittent le point asymptotiquement. Pour un équilibre hyperbolique, la linéarisation donne son type local ; un centre non linéaire exige une étude supplémentaire. La localisation des zéros ne suffit donc pas à spécifier la forme des courbes. C’est précisément cette distinction que Deleuze déplacera dans sa théorie du problématique.'],
 rows:[['Col (x, −y)','Deux directions : répulsion selon x, attraction selon y.'],['Nœud (−x, −2y)','Convergence non oscillante.'],['Foyer (−x − y, x − y)','Convergence avec rotation.'],['Centre (−y, x)','Orbites circulaires dans cet exemple exact.']],q:'Quatre champs ont le même équilibre à l’origine. Pourquoi leurs solutions ne sont-elles pas identiques ?',a:'Leurs relations locales diffèrent : contraction, expansion et rotation produisent des organisations de trajectoires différentes.'},
 {k:'global',title:'7. Une direction temporelle peut-elle exister partout ?',ref:'p. 260–262',problem:'Les directions définies dans chaque voisinage se raccordent-elles nécessairement dans tout l’espace ?',result:'La topologie globale impose des conditions à l’existence des structures temporelles.',
 p:['Une direction de temps choisie dans chaque petit voisinage peut sembler facile à construire. Mais ces choix peuvent être incompatibles lorsque l’on parcourt tout l’espace. Lautman mobilise des résultats d’Ehresmann et de Hopf pour étudier cette difficulté. À partir de faisceaux de sous-espaces tangents, une métrique de signature déterminée peut être construite ; inversement une telle métrique fournit, sous les hypothèses usuelles, une décomposition en directions de signes distincts.','Pour une variété lisse compacte sans bord, connexe, l’existence d’un champ vectoriel partout non nul équivaut à l’annulation de sa caractéristique d’Euler. En dimension quatre, la sphère S⁴ a une caractéristique d’Euler de 2 ; le tore T⁴ a une caractéristique nulle. L’orientation temporelle globale par un champ timelike partout non nul est ainsi soumise à une contrainte qui ne se lit pas dans un voisinage isolé. Il faut distinguer un champ de droites temporelles non orientées d’un choix global de sens.'],
 d:['Une métrique de signature lorentzienne peut, dans les conditions appropriées, être obtenue en changeant le signe sur un sous-fibré de dimension un et en conservant une métrique positive sur son complément. La possibilité d’orienter temporellement une telle métrique n’implique ni l’existence d’une coordonnée temporelle globale, ni l’absence de courbes temporelles fermées, ni la satisfaction des équations d’Einstein. Le théorème topologique porte sur l’existence d’une structure ; il ne décide pas à lui seul de l’évolution physique.'],
 rows:[['Direction locale','Possibilité ponctuelle ou dans un voisinage.'],['Champ global non nul','Choix continu et compatible sur toute la variété.'],['Caractéristique d’Euler','Obstruction à ce choix sur une variété compacte sans bord.'],['Causalité','Condition supplémentaire, non déduite du seul champ.']],q:'Un espace-temps orientable dans le temps possède-t-il nécessairement une horloge globale ?',a:'Non. L’orientation temporelle est un choix continu de sens dans les cônes ; une fonction temporelle globale exige davantage.'},
 {k:'conclusion',title:'8. Le temps du monde et celui des solutions',ref:'p. 261–262',problem:'La géométrie du temps et l’évolution dynamique peuvent-elles se ramener l’une à l’autre ?',result:'Elles se complètent : les structures du tout et les lois de variation ne posent pas la même question.',
 p:['Le parcours permet de comprendre la distinction finale entre temps cosmogonique et temps dynamique. Le premier concerne la place d’une direction temporelle dans la constitution d’un monde considéré globalement. Le second concerne le paramètre suivant lequel les solutions évoluent. Un problème peut être bien posé localement sans que sa solution existe globalement ; réciproquement, un espace global compatible avec une orientation temporelle ne détermine pas une histoire physique unique.','Cette séparation ne condamne pas à choisir entre une géométrie immobile et un devenir sans structure. La méthode des caractéristiques a montré comment leurs rôles peuvent se rejoindre dans des constructions précises. Une solution périodique peut retrouver le même état après une période sans que le temps physique se referme. Une température d’équilibre déterminée par une frontière n’est pas une évolution commandée par une cause finale. Les modes de détermination doivent être examinés à partir de chaque problème.'],
 d:['La détermination d’une trajectoire par des conditions initiales requiert des hypothèses d’existence et d’unicité ; elle peut être locale. Un problème elliptique avec conditions aux limites relève d’un autre type de détermination. Cette complémentarité réinscrit le temps dans le projet général de Lautman : des théories effectives manifestent des rapports problématiques entre dimensions, directions, existence et genèse. Elle ne démontre ni une doctrine métaphysique de la durée ni une théorie physique unique du devenir.'],
 rows:[['Temps cosmogonique','Constitution géométrique et contraintes globales.'],['Temps dynamique','Déroulement des solutions et lois de variation.'],['Leur raccord','Opérations mathématiques précises, non identité générale.']],q:'Pourquoi ne suffit-il pas de connaître la topologie de l’espace-temps pour connaître son histoire ?',a:'La topologie établit des contraintes d’existence globale ; les lois dynamiques, les données et la géométrie physique effective sont encore nécessaires.'}
];
const lautmanTimeGloss=[
 ['Temps dimensionnel','Fonction du temps comme direction distinguée dans une structure géométrique.','Le Problème du temps, p. 242–247'],
 ['Paramètre d’évolution','Variable suivant laquelle un état ou une courbe solution se développe ; peut coïncider avec une coordonnée dans des cas précis.','p. 247–256'],
 ['Signature lorentzienne','Signature métrique présentant un signe distinct pour une dimension par rapport aux autres.','p. 242–247, formulation moderne'],
 ['Orientation temporelle','Choix continu de l’un des deux sens des cônes temporels ; distinct d’une fonction globale de temps.','p. 260–262'],
 ['Cône de lumière','En espace-temps relativiste, ensemble des directions nulles de la métrique.','p. 242–247'],
 ['Action stationnaire','Fonctionnelle dont la première variation s’annule sur les trajectoires admissibles considérées.','p. 244–247'],
 ['Équation de Hamilton-Jacobi','Équation partielle ∂ₜS+H(q,∂qS,t)=0 reliée aux équations de Hamilton par les caractéristiques.','p. 251–256'],
 ['Caractéristique','Courbe ou direction déterminée par la structure différentielle d’une équation et pertinente pour ses solutions.','p. 251–258'],
 ['Cône caractéristique','Ensemble de directions caractéristiques lié au symbole principal et à la géométrie des propagations.','p. 256–258'],
 ['Équation hyperbolique','Type d’équation différentielle partielle permettant notamment de modéliser les ondes à propagation finie.','p. 256–258'],
 ['Champ de vecteurs','Attribution d’un vecteur tangent à chaque point du domaine.','p. 258–260'],
 ['Courbe intégrale','Courbe dont la dérivée coïncide avec le champ vectoriel au point parcouru.','p. 258–260'],
 ['Point d’équilibre','Zéro d’un champ vectoriel autonome ; les solutions constantes y résident.','p. 258–260'],
 ['Col (selle)','Équilibre avec directions stables et instables, notamment dans le modèle linéaire du plan.','p. 258–260'],
 ['Nœud','Type d’équilibre où les trajectoires convergent ou divergent sans spiraler dans les modèles considérés.','p. 258–260'],
 ['Foyer','Type d’équilibre autour duquel les trajectoires convergent ou divergent en spiralant.','p. 258–260'],
 ['Centre','Équilibre entouré de trajectoires fermées dans le modèle plan considéré ; sa stabilité non linéaire requiert une étude spécifique.','p. 258–260'],
 ['Caractéristique d’Euler','Invariant topologique ; sur une variété lisse compacte connexe sans bord, son annulation équivaut à l’existence d’un champ partout non nul.','p. 260–262'],
 ['Temps cosmogonique','Fonction temporelle concernant la constitution géométrique et globale du monde.','p. 261–262'],
 ['Temps dynamique','Fonction temporelle liée au paramétrage des solutions et aux lois de variation.','p. 261–262']
];
function lautmanPhasePortraits(){
 const labels=['Col — (x, −y)','Nœud stable — (−x, −2y)','Foyer stable — (−x − y, x − y)','Centre — (−y, x)'];
 const grid=document.createElement('div');grid.id='a0-lautman-phase-portraits';grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:1em 0';
 labels.forEach((label,k)=>{
  const fig=document.createElement('figure');fig.style.cssText='margin:0;text-align:center';const cvs=document.createElement('canvas');cvs.width=250;cvs.height=180;cvs.style.cssText='width:100%;max-width:225px;height:auto;display:block;margin:auto;border:1px solid #9a875744;border-radius:6px';cvs.setAttribute('role','img');cvs.setAttribute('aria-label',label);
  const cap=document.createElement('figcaption');cap.textContent=label;fig.append(cvs,cap);grid.append(fig);
  const ctx=cvs.getContext('2d');if(!ctx)return;
  const X=x=>125+72*x,Y=y=>90-72*y;ctx.fillStyle='#fcfaf3';ctx.fillRect(0,0,250,180);
  ctx.strokeStyle='#c9c4b9';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,90);ctx.lineTo(250,90);ctx.moveTo(125,0);ctx.lineTo(125,180);ctx.stroke();
  function draw(f,t0,t1){ctx.strokeStyle='#344966';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<=150;i++){const [x,y]=f(t0+(t1-t0)*i/150);if(i===0)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y))}ctx.stroke();const t=t0+(t1-t0)*.48,[x,y]=f(t),[x2,y2]=f(t+.025),a=Math.atan2(Y(y2)-Y(y),X(x2)-X(x));ctx.beginPath();ctx.moveTo(X(x),Y(y));ctx.lineTo(X(x)-6*Math.cos(a-.5),Y(y)-6*Math.sin(a-.5));ctx.moveTo(X(x),Y(y));ctx.lineTo(X(x)-6*Math.cos(a+.5),Y(y)-6*Math.sin(a+.5));ctx.stroke();}
  if(k===0){for(const sx of [-1,1])for(const sy of [-1,1])for(const a of [.16,.38,.7])draw(t=>[sx*a*Math.exp(t),sy*a*Math.exp(-t)],-1.6,1.6);for(const s of [-1,1]){draw(t=>[s*Math.exp(t),0],-2,0);draw(t=>[0,s*Math.exp(-t)],0,2)}}
  if(k===1||k===2){for(let i=0;i<8;i++){const a=i*Math.PI/4;draw(t=>k===1?[1.1*Math.cos(a)*Math.exp(-t),1.1*Math.sin(a)*Math.exp(-2*t)]:[1.1*Math.cos(a+t)*Math.exp(-t),1.1*Math.sin(a+t)*Math.exp(-t)],0,4)}}
  if(k===3)for(const r of [.25,.5,.75,1.05])draw(t=>[r*Math.cos(t),r*Math.sin(t)],0,2*Math.PI);
  ctx.fillStyle='#9a722c';ctx.beginPath();ctx.arc(125,90,3.8,0,2*Math.PI);ctx.fill();
 });
 return grid;
}
function lautmanTimeSection(){
 const sec=document.createElement('section');sec.id='a0-lautman-time';sec.className='section-card a0-course-section';
 sec.innerHTML='<h3>Le Problème du temps (1946)</h3><div class="bodytext a0-course-body"><p>Lautman poursuit ses recherches sur les conditions structurales de l’existence et de la genèse. Il prend cette fois pour point de départ les différentes fonctions du temps dans les théories physiques et mathématiques : comment peuvent-elles se distinguer et se rejoindre ?</p></div><details id="a0-lautman-time-map" class="a0-map-shell"><summary>Carte de l’œuvre</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],lautmanTimeCourse.map(ch=>[button(ch.title,'data-a0-reader-preview="lautman" data-a0-course-target="a0-lautman-time-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-map-title'),ch.problem,ch.result]))+'</div></details>';
 for(const ch of lautmanTimeCourse){
  const n=document.createElement('section');n.id='a0-lautman-time-'+ch.k;n.className='a0-course-section';n.dataset.a0TimeSection=ch.k;
  n.innerHTML='<h4>'+e(ch.title)+'</h4><div class="bodytext a0-course-body">'+ch.p.map(p=>'<p>'+p+'</p>').join('')+'</div><details class="a0-inline-chapter" id="a0-lautman-time-deep-'+ch.k+'"><summary><h4>Approfondissement</h4></summary><div class="bodytext a0-course-body a0-chapter-reading">'+ch.d.map(p=>'<p>'+p+'</p>').join('')+whTable(['Distinction','Ce qu’elle permet de comprendre'],ch.rows.map(row=>row.map(e)))+'<p class="source-note">'+lautmanRefs.time+' · '+e(ch.ref)+'</p><details><summary>Question de travail</summary><div class="bodytext"><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></div></details></div></details>';
  if(ch.k==='field')n.querySelector('.a0-chapter-reading').prepend(lautmanPhasePortraits());
  sec.append(n);
 }
 return sec;
}

const lautmanGloss=[
 ['La philosophie des mathématiques',[
  ['Réalité mathématique','Pour Lautman, organisation et développement effectif des théories par lesquels des rapports dialectiques deviennent déterminés.','Essai, introduction et conclusion'],
  ['Notion dialectique','Terme général susceptible d’entrer dans des relations problématiques : tout, partie, essence, existence, continu, discontinu.','Nouvelles recherches I'],
  ['Idée dialectique','Question concernant la possibilité et les modalités d’une liaison entre notions dialectiques.','Nouvelles recherches I et lettre à Fréchet'],
  ['Exigence du problème','Priorité de la question comme orientation de recherche, sans garantie préalable de réponse.','Essai, conclusion'],
  ['Schéma de structure','Rapport organisant une théorie effective, dont la portée philosophique apparaît par comparaison avec d’autres constructions.','Essai, I–III'],
  ['Antériorité ontologique','Priorité de sens de la question par rapport à la réponse ; ni priorité dans le calendrier ni déduction a priori.','Nouvelles recherches I'],
  ['Dialectique','Étude des problèmes de liaison entre notions qui se réalisent dans les théories ; distincte du calcul et de la contradiction entre propositions.','Essai, conclusion ; Nouvelles recherches I'],
  ['Participation','Rapport par lequel une théorie réalise une liaison dialectique dans ses propres constructions ; ne désigne pas une imitation picturale.','Nouvelles recherches I']]],
 ['Structures et relations',[
  ['Local','Propriété d’un point ou d’un voisinage déterminé, susceptible sous conditions d’être liée aux propriétés du domaine entier.','Essai I'],
  ['Global','Propriété se rapportant au domaine dans sa totalité ; elle ne se déduit pas de n’importe quelle collection de données locales.','Essai I'],
  ['Prolongement analytique','Extension compatible d’une fonction analytique à des domaines plus vastes ; les chemins et singularités importent.','Essai I et VI'],
  ['Monodromie','Transformation obtenue lorsqu’on poursuit analytiquement des déterminations ou relève des chemins autour de boucles.','Essai I, III et VI, formulation moderne'],
  ['Propriété intrinsèque','Propriété définie par la structure de l’objet, indépendamment de la manière dont il est plongé dans un autre espace.','Essai II'],
  ['Propriété de situation','Propriété liée à la position d’un objet dans un espace ambiant, par exemple le type de nœud.','Essai II'],
  ['Connexion de Levi-Civita','Connexion sans torsion, compatible avec une métrique riemannienne, permettant de définir le transport parallèle.','Essai II, formulation moderne'],
  ['Revêtement universel','Revêtement simplement connexe d’un espace connexe approprié ; distingue des parcours confondus dans le domaine de base.','Essai III'],
  ['Uniformisation','Pour les surfaces de Riemann simplement connexes, classification conforme selon la sphère, le plan ou le disque ; permet de représenter sur des domaines modèles.','Essai III'],
  ['Montée vers l’absolu','Construction d’une structure dans laquelle un obstacle déterminé est levé, parfois avec un gain de possibilités nouvelles.','Essai III']]],
 ['Genèses et solutions',[
  ['Essence et existence','Passage d’une structure de départ à l’existence d’entités dont la nature diffère de cette structure.','Essai IV'],
  ['Modèle (logique)','Structure dans laquelle les axiomes ou énoncés d’une théorie sont satisfaits.','Essai IV, formulation moderne'],
  ['Représentation de groupe','Homomorphisme d’un groupe vers un groupe de transformations linéaires inversibles, préservant la composition.','Essai IV, formulation moderne'],
  ['Mixte','Intermédiaire mathématiquement construit dont la double adaptation permet une genèse entre des domaines hétérogènes.','Essai V'],
  ['Espace de Hilbert','Espace vectoriel muni d’un produit scalaire et complet pour sa norme ; peut être un espace de fonctions.','Essai V, formulation moderne'],
  ['Décomposition spectrale','Analyse d’un opérateur suivant son spectre ; dans le cas compact autoadjoint, décomposition selon des sous-espaces propres avec les précisions usuelles.','Essai V, formulation moderne'],
  ['Infimum','Plus grande borne inférieure des valeurs ; elle peut ne pas être atteinte.','Essai VI, formulation moderne'],
  ['Extremum','Valeur minimale ou maximale atteinte dans la classe admissible ; sa caractérisation ne constitue pas toujours une preuve d’existence.','Essai VI'],
  ['Singularité','Point remarquable défini dans un problème déterminé, par exemple un point singulier d’une équation analytique ; peut organiser la construction des solutions.','Essai VI'],
  ['Imitation structurale','Affinité dans les relations de théories distinctes, sans identité de leurs objets.','Nouvelles recherches II'],
  ['Expression','Lien par lequel l’existence ou la nature d’entités manifeste les propriétés du domaine dont elles dépendent.','Nouvelles recherches II'],
  ['Deux genèses','Réalisation des questions dialectiques dans les théories et production d’entités à l’intérieur des théories ; niveaux distincts mais comparables.','Nouvelles recherches II, conclusion']]]
];
lautmanGloss.push(['Le Problème du temps',lautmanTimeGloss]);
GLOSS_CONTEXT_AUTHORS[lautmanContext]='Lautman';
for(const [,terms] of lautmanGloss)for(const [term,definition,sources] of terms){
 if(!GLOSS[term])GLOSS[term]={hook:definition,definition,steps:[],connections:[],guardrail:'Distinguer problème dialectique, structure mathématique et actualisation deleuzienne.',sources};
 addGlossContext(term,lautmanContext,{hook:'',definition,sources:'Lautman, '+sources});
}
const lautmanTargets={
 local:['author-lautman','a0-lautman-local','Lautman · local et global','Comprendre les conditions de raccord et les contraintes exercées par le tout.'],
 intrinsic:['author-lautman','a0-lautman-intrinsic','Lautman · intrinsèque et induit','Décrire la réduction possible de certaines relations extérieures à des relations internes.'],
 mixes:['author-lautman','a0-lautman-mixes','Lautman · les mixtes','Suivre la genèse par médiation et décomposition.'],
 exception:['author-lautman','a0-lautman-exception','Lautman · singularités et existence','Distinguer caractérisation, existence et solution.'],
 dialectic:['author-lautman','a0-lautman-dialectic','Lautman · l’Idée dialectique','Saisir la priorité rationnelle des questions et le statut des réponses.'],
 arithmetic:['author-lautman','a0-lautman-arithmetic','Lautman · les deux genèses','Distinguer réalisation dialectique et production intramathématique.'],
 riemann:['author-riemann','a0-lautman-x-riemann','Riemann · du local à la connexion','Le problème du raccord des voisinages et sa transformation.'],
 dr3:['work-dr','a0-lautman-x-dr3','Différence et répétition III · problème et solution','Les renvois explicites à Lautman et la critique de la dialectique du négatif.'],
 dr4:['work-dr','a0-lautman-x-dr4','Différence et répétition IV · structure et genèse','Pourquoi les rapports différentiels et l’actualisation forment une structure génétique.'],
 lds:['work-lds','a0-lautman-x-lds','Logique du sens IX · le problématique','Les singularités, l’événement et son effectuation.'],
 mp12:['work-mp','a0-lautman-x-mp12','Mille Plateaux XII · cheminement et reproduction','La reprise politique et épistémologique du raccord géométrique.'],
 mp14:['work-mp','a0-lautman-x-mp14','Mille Plateaux XIV · lisse et strié','Accumulation, parallélisme et transformation philosophique.'],
 compareR:['author-lautman','a0-lautman-compare-riemann','Lautman et Riemann','L’espace riemannien comme problème de raccordement.'],
 compareDR3:['author-lautman','a0-lautman-compare-dr3','Lautman et Différence et répétition III','La distinction entre une question et ses solutions.'],
 compareDR4:['author-lautman','a0-lautman-compare-dr4','Lautman et Différence et répétition IV','Le passage aux éléments différentiels et à la genèse virtuelle.'],
 compareLDS:['author-lautman','a0-lautman-compare-lds','Lautman et Logique du sens','La distinction entre événements et effectuations.'],
 compareMP:['author-lautman','a0-lautman-compare-mp','Lautman et Mille Plateaux','Le statut des transferts mathématiques aux modèles de spatialisation.']
};
Object.assign(lautmanTargets,{
 timefield:['author-lautman','a0-lautman-time-field','Le Problème du temps · singularités et trajectoires','Distinguer champ de vecteurs, équilibres et courbes intégrales.'],
 timeglobal:['author-lautman','a0-lautman-time-global','Le Problème du temps · topologie globale','Comprendre les conditions d’existence d’une orientation temporelle.'],
 timeDR:['work-dr','a0-lautman-time-x-dr','Différence et répétition IV · existence et spécification','Lire le passage qui cite explicitement Le Problème du temps.'],
 timeLDS9:['work-lds','a0-lautman-time-x-lds9','Logique du sens IX · le problématique','Distinguer l’événement problématique de ses effectuations.'],
 timeLDS15:['work-lds','a0-lautman-time-x-lds15','Logique du sens XV · singularités et genèse','Distinguer champ mathématique et champ transcendantal impersonnel.'],
 timeRiemann:['author-riemann','a0-lautman-time-x-riemann','Riemann · du local au global','Relier les contraintes géométriques locales à la possibilité d’un champ global.'],
 compareTimeDR:['author-lautman','a0-lautman-time-compare-dr','Lautman et DR IV · du champ aux solutions','Repérer le déplacement philosophique des singularités.'],
 compareTimeLDS:['author-lautman','a0-lautman-time-compare-lds','Lautman et Logique du sens IX et XV','Comprendre comment l’auteur passe des singularités mathématiques au champ transcendantal.'],
 compareTimeR:['author-lautman','a0-lautman-time-compare-riemann','Lautman et Riemann · contraintes globales','Distinguer variété, métrique et existence d’une orientation.']
});
function lautmanLinks(keys){return '<div class="a0-wh-links">'+keys.map(k=>{const [r,id,t,desc]=lautmanTargets[k];return button(t,'data-a0-lautman-dest="'+e(r)+'" data-a0-lautman-focus="'+e(id)+'" data-a0-lautman-summary="'+e(desc)+'"','a0-index-question')}).join('')+'</div>'}
function lautmanNote(parent,id,title,paragraphs,refs,links,table=null){
 if(!parent)return null;
 const d=document.createElement('details');d.id=id;d.dataset.lautmanComparison='';d.className='a0-wh-comparison';
 d.innerHTML='<summary>'+e(title)+'</summary><div class="bodytext a0-course-body">'+paragraphs.map(p=>'<p>'+p+'</p>').join('')+(table?whTable(table.heads,table.rows.map(row=>[e(row[0]),...row.slice(1)])):'')+'<p class="source-note">'+refs.map(k=>lautmanRefs[k]).join(' · ')+'</p>'+lautmanLinks(links)+'</div>';parent.append(d);return d;
}
function installLautmanCourse(c,hero){
 if(!hero)return;
 const originals=[...c.children],nav=originals.find(n=>n.matches('nav'));
 hero.querySelector(':scope > p').textContent='Comment une question peut-elle rester vivante dans les théories qui la résolvent ? Suivre les mathématiques où Lautman découvre les relations entre structure, existence et genèse, avant leur transformation chez Deleuze.';
 hero.querySelector('.tagline').textContent='Structure · genèse · Idées dialectiques · temps (1938–1946)';
 const panel=document.createElement('section');panel.id='a0-lautman-parcours';panel.className='section-card a0-course-section';
 panel.innerHTML='<h3>Parcours de lecture</h3><details id="a0-lautman-map" class="a0-map-shell"><summary>Carte des deux essais</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],lautmanCourse.map(ch=>[button(ch.title,'data-a0-jump="a0-lautman-'+ch.k+'"','a0-map-title'),ch.problem,ch.result]))+'</div></details><details id="a0-lautman-chapters"><summary>Les neuf moments</summary><div class="a0-depth-index-list">'+lautmanCourse.map(ch=>button(ch.title,'data-a0-reader-preview="lautman" data-a0-course-target="a0-lautman-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-index-question')).join('')+'</div></details><details id="a0-lautman-commentaries"><summary>Approfondissements des textes</summary><div class="a0-depth-index-list">'+lautmanCourse.map(ch=>button(ch.detail,'data-a0-jump="a0-lautman-deep-'+ch.k+'"','a0-index-question')).join('')+'</div></details><details id="a0-lautman-glossary"><summary>Glossaire de Lautman</summary>'+lautmanGloss.map(([group,terms])=>'<section class="a0-gloss-group"><h4>'+e(group)+'</h4><div class="a0-gloss-terms">'+terms.map(([n])=>button(n,'data-a0-local-term="'+e(n)+'"','a0-gloss-term')).join('')+'</div></section>').join('')+'</details>';
 panel.insertAdjacentHTML('beforeend',button('Le Problème du temps (1946)','data-a0-reader-preview="lautman" data-a0-course-target="a0-lautman-time" data-a0-preview-summary="Suivre la distinction entre la dimension temporelle, le paramètre d’évolution et les singularités, jusqu’à la topologie globale."','a0-index-question'));
 const frag=document.createDocumentFragment();
 for(const ch of lautmanCourse){
  const sec=document.createElement('section');sec.id='a0-lautman-'+ch.k;sec.className='section-card a0-course-section';sec.dataset.a0CourseSection=ch.k;
  const refs=ch.k==='dialectic'?['thesis','newwork','letter']:ch.k==='arithmetic'?['newwork']:['thesis'];
  sec.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.paragraphs.map(p=>'<p>'+p+'</p>').join('')+'</div><details class="a0-inline-chapter" id="a0-lautman-deep-'+ch.k+'"><summary><h4>'+e(ch.detail)+'</h4></summary><div class="bodytext a0-course-body a0-chapter-reading">'+ch.depth.map(p=>'<p>'+p+'</p>').join('')+whTable(ch.table.heads,ch.table.rows.map(row=>[e(row[0]),...row.slice(1)]))+'<p class="source-note">'+refs.map(k=>lautmanRefs[k]).join(' · ')+' · '+e(ch.ref)+'</p><details id="a0-lautman-exercise-'+ch.k+'"><summary>Question de travail</summary><div class="bodytext"><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></div></details></div></details>';
  frag.append(sec);
 }
 const sources=document.createElement('section');sources.id='a0-lautman-sources';sources.className='section-card a0-source-index';
 sources.innerHTML='<h3>Textes et état de lecture</h3><div class="bodytext"><h4>Textes travaillés</h4><ul><li>'+lautmanRefs.thesis+' : lecture structurante de passages des six chapitres, introduction et conclusion ; sélection des démonstrations et exemples déterminants.</li><li>'+lautmanRefs.newwork+' : passages structurants des deux chapitres, dont les deux genèses et la réciprocité.</li><li>'+lautmanRefs.letter+' : passages sur la distinction entre notion et Idée et la priorité de la question.</li><li>'+lautmanRefs.time+' : lecture suivie du texte, de la distinction des deux fonctions du temps à la topologie globale.</li><li>'+lautmanRefs.drtime+' ; '+lautmanRefs.ldstime+' : renvois explicites à ce texte.</li><li>'+lautmanRefs.dr3+' ; '+lautmanRefs.dr4+' ; '+lautmanRefs.lds+' ; '+lautmanRefs.mp12+' ; '+lautmanRefs.mp14+' : confrontations vérifiées dans les PDF français de travail. Références imprimées distinctes des emplacements PDF.</li></ul><h4>Lectures à poursuivre</h4><p>Collation française de Lautman et relecture intégrale des preuves de l’Essai ; étude autonome de l’Essai sur l’unité des sciences mathématiques, de la conférence sur l’axiomatique et de Symétrie et dissymétrie en mathématiques et en physique. Le Problème du temps est désormais travaillé dans sa traduction publiée en 2011, p. 241–262, sans collation complète de l’original français ni des preuves mathématiques. L’édition anglaise de 2011 est une traduction universitaire ; les formulations françaises, exemples et calculs de ce dossier sont des reconstructions pédagogiques, pas des citations de l’original. Les autres confrontations héritées de V10 sont conservées sans nouvelle collation.</p></div>';
 const annex=document.createElement('details');annex.id='a0-lautman-annexes';annex.className='a0-annexes';annex.innerHTML='<summary>Annexes</summary>';
 const families=new Map();
 function family(name){if(!families.has(name)){const f=document.createElement('details');f.className='a0-annex-family';f.innerHTML='<summary>'+e(name)+'</summary>';families.set(name,f);annex.append(f)}return families.get(name)}
 const comp=family('Riemann et transformations deleuziennes');
 lautmanNote(comp,'a0-lautman-compare-riemann','Riemann, Cartan et la question du raccordement',[
  'Riemann distingue la variété continue de sa métrique et généralise les mesures locales de courbure. Lautman reprend ce domaine de problèmes à travers Cartan et Levi-Civita : comment relier des repères locaux, et jusqu’où l’espace ambiant dont on se sert pour décrire ce lien peut-il être éliminé au profit de la structure intrinsèque ? Il n’identifie donc pas toutes les variétés continues à un ensemble dépourvu de métrique.',
  'La connexion permet de comparer des directions le long d’un trajet, mais la courbure peut rendre cette comparaison dépendante du trajet. Il faut distinguer le raccord des cartes, le transport parallèle et l’existence éventuelle d’un repère global. Lautman s’intéresse à la relation problématique entre ces opérations mathématiques ; le modèle philosophique du patchwork sera une transformation supplémentaire.'
 ],['thesis'],['local','intrinsic','riemann'],{heads:['Opération','Question précise'],rows:[['Recouvrement de cartes','Les descriptions des points sont-elles compatibles ?'],['Transport parallèle','Comment comparer des vecteurs le long d’un chemin ?'],['Plongement','Quelles relations proviennent d’un milieu extérieur ?'],['Structure globale','Quelles contraintes topologiques gouvernent les voisinages ?']]});
 lautmanNote(comp,'a0-lautman-compare-dr3','Le problème ne se déduit pas de ses solutions',[
  'Au chapitre III de <em>Différence et répétition</em>, Deleuze cite explicitement les deux essais de Lautman en distinguant le problème et les propositions qui en réalisent les solutions. Le problème est transcendant à celles-ci par le type de relations qui le constitue, mais ces relations ne prennent de détermination effective que dans des champs de solution. Ce double statut prolonge la question de Lautman sur le rapport entre dialectique et mathématiques.',
  'Deleuze le transforme en théorie du rapport entre sens, problème et apprentissage. Il distingue le problème idéel, le champ symbolique où ses conditions sont exprimées et le champ de résolubilité où se constituent les solutions. Il oppose ainsi la dialectique des problèmes à une dialectique qui ne ferait qu’affronter des propositions contraires. Cette critique du négatif porte la marque de son propre projet philosophique ; elle n’est pas une conséquence déductive de la théorie des fonctions.'
 ],['thesis','newwork','dr3'],['dialectic','dr3'],{heads:['Niveau dans DR III','Fonction'],rows:[['Problème','Système idéel de conditions.'],['Champ symbolique','Expression des conditions et de leur détermination.'],['Champ de résolubilité','Construction de relations et de solutions effectives.']]});
 lautmanNote(comp,'a0-lautman-compare-dr4','Une structure peut avoir une fonction génétique',[
  'Le chapitre IV de <em>Différence et répétition</em> mobilise Lautman et Vuillemin pour soutenir qu’une méthode structurale et une méthode génétique sont compatibles. Deleuze précise cette compatibilité par ses trois conditions de l’Idée : des éléments virtuels sans identité ni fonction actuelle préalable ; leur détermination réciproque dans des rapports différentiels ; leur actualisation en termes et relations d’un autre ordre.',
  'Chez Lautman, une théorie peut engendrer des entités nouvelles et réaliser un problème dialectique. Deleuze porte cet acquis sur le terrain de l’Idée comme multiplicité interne et de la genèse du réel. La distinction entre virtuel et actuel ainsi que l’individuation et les domaines non mathématiques relèvent de la construction deleuzienne. Il ne suffit pas de rebaptiser les Idées de Lautman « virtuel » : leurs définitions et leur portée ne sont pas identiques.'
 ],['thesis','newwork','dr4'],['dialectic','arithmetic','dr4'],{heads:['Lautman','Déplacement chez Deleuze'],rows:[['Questions dialectiques et théories effectives.','Problème idéel, rapports différentiels et champs d’actualisation.'],['Genèses dans les mathématiques.','Genèse structurale-génétique du virtuel à l’actuel.'],['Existence de relations établies.','Actualisation sans reproduction d’un modèle préformé.']]});
 lautmanNote(comp,'a0-lautman-compare-lds','Le problématique et l’événement dans Logique du sens',[
  'Dans la série IX, Deleuze reprend explicitement la distinction entre le problème et la solution, avec les équations différentielles pour modèle. Les singularités spécifient un champ problématique ; les courbes intégrales et leurs formes correspondent au champ des solutions. Déterminer le problème n’est donc pas en avoir déjà construit chaque solution.',
  'Ce déplacement permet de comprendre le rapport entre événement idéal et effectuation spatio-temporelle. L’événement n’est ni une simple essence ni une occurrence empirique : il relève du problématique qui se détermine dans ses conditions. Ce développement appartient à la doctrine du sens de Deleuze. Lautman ne fournit pas à lui seul une théorie de l’Aiôn ou des événements incorporels.'
 ],['thesis','newwork','lds'],['exception','lds']);
 lautmanNote(comp,'a0-lautman-compare-mp','Du raccord géométrique aux modèles du lisse et du strié',[
  'Les plateaux XII et XIV mobilisent expressément les <em>Schémas de structure</em>. Le premier reprend la possibilité de relier des voisinages par une construction de parallélisme pour distinguer une exploration par cheminement et une méthode de reproduction. Le second mobilise la description du raccord des morceaux riemanniens et distingue l’accumulation de voisinages de leur conjonction métrique.',
  'Lautman discute des structures effectives de géométrie différentielle en contexte de métrique et de connexion ; Deleuze et Guattari en tirent une théorie des opérations distinctes de spatialisation et de leurs translations. Le cadre dit lisse n’est pas littéralement toute variété riemannienne moderne, et le striage n’est pas un classement moral des pratiques. Le rapport entre intrinsèque et extrinsèque chez Lautman n’est pas identique à la politique des sciences chez Deleuze et Guattari.'
 ],['thesis','mp12','mp14'],['intrinsic','riemann','mp12','mp14']);
 const timeComp=family('Le Problème du temps : confrontations');
 lautmanNote(timeComp,'a0-lautman-time-compare-dr','De la distribution des singularités à la spécification des solutions',[
  'Au chapitre IV de <em>Différence et répétition</em>, p. 229–231, Deleuze renvoie expressément au <em>Problème du temps</em>, p. 42 de l’édition de 1946, ainsi qu’à l’Essai II. Les types de singularités issus de l’étude différentielle d’un champ constituent une distribution de conditions distincte de la construction effective des courbes intégrales. Il distingue ainsi l’existence et la répartition des singularités de la spécification des solutions.',
  'La priorité du problème est rationnelle et non chronologique. Les conditions du problème n’ont pas à ressembler aux solutions : elles déterminent ce dont celles-ci réalisent les rapports. Deleuze élargit cette distinction à la détermination de l’Idée et à son actualisation. Il ne suffit donc pas d’identifier la singularité philosophique avec le zéro d’un champ vectoriel, ni de prendre les courbes intégrales pour l’ensemble des actualisations possibles du réel.'
 ],['time','drtime'],['timefield','timeDR']);
 lautmanNote(timeComp,'a0-lautman-time-compare-lds','De la singularité mathématique au champ transcendantal',[
  'La série IX de <em>Logique du sens</em>, note 5, renvoie aux trois textes de Lautman dont le <em>Problème du temps</em>, p. 41–42. Le modèle différentiel éclaire le caractère problématique de l’événement : un champ de singularités détermine des conditions de solution sans se confondre avec leurs effectuations. Dans la série XV, note 4, Deleuze revient explicitement sur la classification des singularités et sur le rôle du champ de directions.',
  'Le déplacement est important : il s’agit désormais de penser un champ transcendantal impersonnel, où les singularités précèdent les formes constituées de l’individu et de la personne. Deleuze mobilise aussi Simondon dans cette série. Ni les singularités préindividuelles, ni l’Aiôn ne se déduisent de la seule théorie mathématique des champs de vecteurs ; ils appartiennent à cette construction philosophique.'
 ],['time','ldstime'],['timefield','timeLDS9','timeLDS15']);
 lautmanNote(timeComp,'a0-lautman-time-compare-riemann','De la géométrie locale à la possibilité d’une orientation globale',[
  'La leçon de Riemann distingue la variété et les relations métriques permettant de mesurer en chaque voisinage. Lautman, dans son travail de 1946, examine une question supplémentaire : les familles de directions tangentiellement définies peuvent-elles se prolonger sans obstruction au niveau du tout ? Les conditions de Hopf sur les champs partout non nuls illustrent la différence entre possibilité locale et existence globale.',
  'Cette confrontation est une mise en relation éditoriale entre les deux dossiers, non une assimilation de l’ensemble des théories de Riemann à la relativité. La signature lorentzienne n’est pas la métrique positive riemannienne de la leçon de 1854. Le problème de l’orientation temporelle ajoute des conditions globales spécifiques.'
 ],['time'],['timeglobal','timeRiemann']);
 const superseded={'Découvrir ·':'a0-lautman-reality','1. Problème transcendant':'a0-lautman-compare-dr3','2. Singularités':'a0-lautman-compare-lds','3. Ce que DR':'a0-lautman-compare-dr4','Concepts et opérateurs':'a0-lautman-glossary'};
 for(const n of originals){
  if(n===hero||n===nav)continue;
  const title=text(n.querySelector('h2,h3,h4'));
  const replaced=Object.keys(superseded).find(k=>title.startsWith(k));
  if(replaced){const id=superseded[replaced],dest=frag.querySelector('#'+id)||panel.querySelector('#'+id)||annex.querySelector('#'+id);if(dest){[n.id,...[...n.querySelectorAll('[id]')].map(x=>x.id)].filter(Boolean).forEach(id0=>{if(!dest.querySelector('#'+CSS.escape(id0)))alias(dest,id0,id)});continue}}
  const item=document.createElement('details');item.className='a0-annex-item';item.innerHTML='<summary><span class="a0-annex-item-title">'+e(title||'Confrontation historique')+'</span></summary>';n.classList.add('a0-annex-section');item.append(n);family('Raccords et confrontations conservés').append(item);
 }
 c.replaceChildren(hero,panel,frag,lautmanTimeSection(),sources,annex);if(nav)c.append(nav);
 const legacy=['a0-lautman-reality','a1-fh-local-author-lautman','a1-qlp-harm-back-author-lautman','a0-lautman-compare-dr3','a0-lautman-compare-lds','a0-lautman-compare-dr4','a0-lautman-glossary'];
 legacy.forEach((id,i)=>{const d=c.querySelector('#'+id);if(d&&!c.querySelector('#a0-section-'+i))alias(d,'a0-section-'+i,id)});
}
function installLautmanNetwork(c,r){
 if(r==='author-riemann')lautmanNote(c.querySelector('#a0-riemann-compare-mp'),'a0-lautman-x-riemann','Lecture directe de Lautman : raccord et transport parallèle',[
 'Après la leçon de 1854, la rénovation V11.9 a étudié les passages de Lautman relatifs à la géométrie de Riemann, à Cartan et à la connexion de Levi-Civita (Essai, I–II). Le problème philosophique porte sur les rapports entre le local et le global, l’intrinsèque et l’induit. Le transport des directions au long d’un chemin ne présuppose pas de repère global et n’est pas la même opération que la compatibilité des cartes.'
 ],['thesis'],['local','intrinsic','compareR']);
 if(r==='work-dr'){
  lautmanNote(c.querySelector('#a1-dr-three'),'a0-lautman-x-dr3','Lautman et la priorité du problème',[
   'Les deux essais cités au chapitre III distinguent la question dialectique de ses réalisations mathématiques. Une question peut se manifester au philosophe après un résultat sans perdre sa priorité de sens sur ce qui y répond. Deleuze fait de cette distinction une critique de la confusion entre problème et opposition des propositions : il construit les trois niveaux du problème, de son expression symbolique et de la résolubilité scientifique.'
  ],['thesis','newwork','dr3'],['dialectic','compareDR3']);
  lautmanNote(c.querySelector('#a1-dr-four'),'a0-lautman-x-dr4','Structure et genèse : le déplacement de Lautman',[
   'Lautman montre la fécondité de relations structurales par lesquelles de nouveaux objets deviennent possibles dans les mathématiques. Le chapitre IV transpose ce geste dans la théorie des multiplicités : rapports différentiels déterminant réciproquement leurs éléments et s’actualisant sans leur ressembler. La théorie du virtuel ne se déduit pas d’un théorème mathématique ; les deux sortes de genèse chez Lautman permettent de situer précisément le déplacement.'
  ],['thesis','newwork','dr4'],['arithmetic','compareDR4']);
 }
 if(r==='work-lds')lautmanNote(c.querySelector('#a1-lds-depth-9'),'a0-lautman-x-lds','Du problème mathématique à l’événement',[
  'La série IX cite Lautman pour distinguer problème et solution, en rapportant les singularités au champ défini par l’équation tandis que les courbes intégrales constituent ses solutions. L’interprétation du problématique comme mode de l’événement idéal appartient en revanche à Deleuze : elle ne fait pas de l’événement une courbe ou une équation.'
 ],['thesis','newwork','lds'],['exception','compareLDS']);
 if(r==='work-mp'){
  lautmanNote(c.querySelector('#a1-mp-depth-12'),'a0-lautman-x-mp12','Cheminer et reproduire : le statut du modèle mathématique',[
   'Dans la note 33 du plateau XII, Lautman est mobilisé à propos de la conjonction euclidienne et de la comparaison des directions entre voisinages. Deleuze et Guattari transforment cette question géométrique en contraste entre cheminement et reproduction. Une connexion riemannienne moderne est une structure interne définie mathématiquement ; la distinction entre science nomade et science royale est une construction philosophique supplémentaire.'
  ],['thesis','mp12'],['intrinsic','compareMP']);
  lautmanNote(c.querySelector('#a1-mp-depth-14'),'a0-lautman-x-mp14','Accumulation et parallélisme : la source de Lautman',[
   'La lecture directe des chapitres I–II permet de distinguer relation topologique des voisinages, transport parallèle et réduction possible des propriétés induites. Le plateau XIV reprend et transforme ce matériau dans son modèle mathématique du lisse et du strié. Raccords géométriques et traductions entre régimes de spatialisation ne sont pas des opérations identiques : la métrique n’est pas l’ennemie du devenir.'
  ],['thesis','mp14'],['local','intrinsic','compareMP']);
 }
 if(r==='author-riemann')lautmanNote(c.querySelector('#a0-lautman-x-riemann'),'a0-lautman-time-x-riemann','La topologie globale d’une orientation temporelle',[
  'Le Problème du temps étend précisément la question des contraintes globales : une direction peut exister localement sans pouvoir être choisie partout de façon continue. Les résultats d’Ehresmann et de Hopf mobilisés par Lautman permettent de distinguer variété, signature métrique, champ vectoriel non nul et orientation temporelle. Ils ne constituent pas une conséquence immédiate de la leçon de Riemann.'
 ],['time'],['timeglobal','compareTimeR']);
 if(r==='work-dr')lautmanNote(c.querySelector('#a1-dr-four'),'a0-lautman-time-x-dr','Le Problème du temps : existence et spécification',[
  'Le renvoi de la note 1, p. 230, au Problème du temps p. 42, permet de suivre le passage des singularités du champ de directions à l’existence des courbes intégrales. Deleuze distingue la distribution des singularités et la spécification des solutions, sans réduire la théorie de l’Idée aux propriétés d’un champ vectoriel particulier.'
 ],['time','drtime'],['timefield','compareTimeDR']);
 if(r==='work-lds'){
  lautmanNote(c.querySelector('#a0-lautman-x-lds'),'a0-lautman-time-x-lds9','La source mathématique de la série IX',[
   'La note 5 renvoie expressément au Problème du temps, p. 41–42. Les champs et leurs singularités permettent de distinguer les conditions d’un problème et les courbes qui les résolvent. Ce modèle est déplacé vers l’événement idéel, sans identifier celui-ci à une trajectoire physique.'
  ],['time','ldstime'],['timefield','compareTimeLDS']);
  lautmanNote(c.querySelector('#a1-lds-depth-15'),'a0-lautman-time-x-lds15','De Lautman au champ transcendantal impersonnel',[
   'La note 4 de la série XV revient sur les singularités du Problème du temps (p. 41–42). La série transforme le modèle mathématique afin de penser des singularités qui ne se distribuent pas à partir d’un individu ou d’une personne déjà constitués. Le recours à Simondon est également essentiel ici ; la théorie deleuzienne de l’individuation et du sens ne se déduit pas de Lautman seul.'
  ],['time','ldstime'],['timefield','compareTimeLDS']);
 }

}

const maimonContext='Maïmon · genèse transcendantale';
const maimonRefs={
 essay:'<a href="https://www.academia.edu/186519/Salomon_Maimons_Essay_on_Transcendental_Philosophy_2010_" target="_blank" rel="noopener">Essai sur la philosophie transcendantale (1790), traduction anglaise universitaire de 2010</a>',
 edition:'<a href="https://books.google.co.in/books?id=52hjAAAAcAAJ" target="_blank" rel="noopener">Édition allemande de 1790, table et pagination</a>',
 voss:'<a href="https://www.uni-hildesheim.de/media/fb2/philosophie/Mitarbeiter_innen/Voss/Update_2024/chapter_Reading_Maimon.pdf" target="_blank" rel="noopener">Daniela Voss, Reading Maimon (2023), p. 37–54</a>',
 sep:'<a href="https://plato.stanford.edu/entries/maimon/" target="_blank" rel="noopener">Stanford Encyclopedia of Philosophy, Salomon Maimon</a>',
 duffy:'<a href="https://philpapers.org/archive/DUFMTO.pdf" target="_blank" rel="noopener">Simon Duffy, Maimon’s Theory of Differentials As The Elements of Intuitions (2014)</a>',
 dr1:'Deleuze, Différence et répétition, I, p. 66–67 (PDF p. 70–71)',
 dr4:'Deleuze, Différence et répétition, IV, p. 221–226 (PDF p. 225–230)',
 dr5:'Deleuze, Différence et répétition, IV, p. 249–250 (PDF p. 253–254)'
};
const maimonCourse=[
 {k:'question',title:'Introduction — Pourquoi le réel obéit-il à nos concepts ?',ref:'Introduction, p. 1–11 ; chap. II ; aperçu, p. 203',problem:'Kant établit les conditions de l’expérience. Reste à comprendre leur rapport au donné.',result:'Distinguer le droit de connaître, le fait de connaître et la genèse de ce qui est connu.',paragraphs:[
 'Imagine deux plans d’un film : une main lâche un verre, puis le verre se brise. Tu peux mesurer l’intervalle entre les plans et reconnaître une succession. Mais ni la succession ni le montage ne suffisent à établir que la chute a causé la brisure. Par quel droit passes-tu de ce qui t’est donné à la connaissance de ce qui le détermine ?',
 'Kant répond que certains concepts, comme celui de causalité, sont des conditions de possibilité de l’expérience objective. Maïmon accepte l’importance de cette question mais demande davantage. Si notre sensibilité reçoit des intuitions et notre entendement produit des concepts, comment comprendre leur adéquation ? Et pourquoi sommes-nous certains de posséder effectivement l’expérience nécessaire qui justifierait leur emploi ? L’<em>Essai</em> de 1790 ne traite pas ces difficultés comme deux détails techniques : il va chercher dans la production du donné une voie pour penser leur articulation.',
 'C’est cette exigence génétique qui intéressera Deleuze. Il faut cependant lire Maïmon d’abord pour lui-même : le désir d’une connaissance déterminante ne signifie pas chez lui que nous l’ayons déjà obtenue. Son rationalisme et son scepticisme restent en tension.'
 ],detail:'Les deux questions que l’argument kantien laisse ouvertes',depth:[
 'Le droit (quid juris) concerne la légitimité de l’application d’un concept pur à l’intuition sensible. Le fait (quid facti) demande si l’expérience objective et nécessaire dont Kant expose les conditions est effectivement établie, plutôt que présupposée. Ces questions se recoupent sans être identiques. Une loi générale de l’entendement n’identifie pas encore telle relation causale particulière.',
 'Maïmon cherche à rendre intelligible une origine commune aux formes intellectuelles et au contenu sensible. Le problème de cette origine conduit à l’étude des rapports différentiels. Il ne faut pas transformer cette exigence en résultat acquis : chez le sujet fini, une partie de la genèse reste inconnue.'
 ],rows:[['Droit','Comment les concepts peuvent-ils déterminer une intuition ?'],['Fait','Possédons-nous réellement cette connaissance nécessaire ?'],['Genèse','Par quels rapports le donné pourrait-il devenir intelligible ?']],q:'Deux plans ont toujours été montés dans le même ordre. Cela répond-il à la question du fait ou à celle du droit ?',a:'La répétition fournit une régularité observée ; elle ne suffit ni à établir la nécessité de la relation ni à justifier l’application déterminée de la catégorie.'},
 {k:'space',title:'I — La matière et les formes de la connaissance',ref:'Chapitre I, p. 12–26',problem:'Comment distinguer et relier les éléments d’une intuition ?',result:'L’espace et le temps sont des modes de relation, non des récipients indépendants.',paragraphs:[
 'Devant deux objets semblables placés sur une table, percevoir leur différence implique de pouvoir aussi les rapporter l’un à l’autre. Sans quelque identité, aucune comparaison ; sans quelque différence, rien ne se distingue. Maïmon part de cette articulation au lieu de prendre les objets isolés pour des réalités déjà constituées.',
 'Il reprend la question kantienne des formes sensibles : l’espace et le temps ne viennent pas d’une abstraction opérée sur des objets déjà donnés dans un monde indépendant de la représentation. Mais il insiste sur la fonction de relation qui rend pensables leur coexistence et leur succession. Nous rencontrons une forme intuitive déterminée, sans encore connaître la règle intellectuelle qui la produit.',
 'Si le contenu paraît ainsi donné, ce n’est pas nécessairement qu’il soit absolument étranger à la pensée. Cela ouvre la question suivante : peut-on remonter des formes perçues aux relations qui rendent leur contenu intelligible ?'
 ],detail:'Identité, différence et formes intuitives',depth:[
 'Maïmon distingue matière et forme de la faculté finie. La différence et l’identité expriment les relations sans lesquelles la conscience ne pourrait distinguer une diversité. Espace et temps en fournissent des déterminations sensibles, de séparation ou de succession. Ce n’est ni une théorie de la relativité physique ni une réduction de la diversité empirique à la logique.',
 'La relation peut être considérée dans le concept et dans la représentation intuitive des termes déterminés. Le passage entre ces deux régimes est précisément ce qui doit être expliqué, non une identité préalable que l’on pourrait simplement invoquer.'
 ],rows:[['Diversité sensible','Deux objets donnés à distinguer.'],['Relation','Coexistence, succession, identité et différence.'],['Forme intuitive','La diversité ainsi ordonnée pour nous.']],q:'Deux images parfaitement indiscernables peuvent-elles être distinguées seulement en vertu de leur contenu ?',a:'Non. Il faut un rapport différent, par exemple une position ou un moment distinct ; la différence s’éprouve dans une relation.'},
 {k:'differential',title:'II — Les différentielles : remonter à la formation de l’intuition',ref:'Chapitre II, p. 27–74, en particulier p. 28–36 et 44–74',problem:'La règle peut-elle engendrer l’objet au lieu de seulement lui être appliquée ?',result:'Un modèle de détermination par rapports, avec une limite sceptique pour l’expérience.',paragraphs:[
 'Un tracé animé permet de faire apparaître une courbe. Il ne suffit pas de regarder la courbe achevée pour savoir par quelle règle elle a été produite. Une même propriété visible peut résulter de procédés différents. Maïmon s’intéresse à l’opération déterminante, par contraste avec l’objet déjà offert à la perception.',
 'Dans le calcul différentiel de son époque, il trouve un modèle pour penser ce passage. Les éléments différentiels d’une intuition ne sont pas eux-mêmes de petites intuitions complètes. Considérés isolément, ils ne donnent pas une quantité perceptible ; ce sont leurs rapports qui possèdent une détermination intelligible. L’imagination présente des objets finis, tandis que l’entendement tend à connaître ce qui détermine leur formation.',
 'La force du modèle tient à la possibilité d’exposer une règle de production dans la connaissance mathématique. Mais la difficulté empirique demeure : connaître une courbe à partir de sa formule n’est pas connaître la composition intellectuelle effective d’une qualité sensible. Maïmon ne prétend pas disposer d’une formule qui construirait toutes nos perceptions. Le chapitre débouche donc sur le problème des idées d’entendement.'
 ],detail:'De la différence finie au rapport différentiel',depth:[
 'Contre une lecture atomiste, les différentielles de Maïmon ne sont ni des pixels ni des corps très petits. Leur nullité est relative à la grandeur qui peut être donnée dans l’intuition ; les rapports restent pensables. Le texte de 1790, p. 33, transpose cette démarche à des qualités comme le rouge et le vert. Le statut de cette transposition relève de la philosophie de Maïmon, non d’un acquis de la colorimétrie.',
 'Un calcul moderne permet de rendre l’opération mathématique accessible : pour f(x) = x² au point x = 2, le rapport de variation pour h non nul est ((2+h)²−4)/h = 4+h. Sa limite lorsque h tend vers zéro vaut 4. On n’a pas divisé zéro par zéro : on a déterminé la limite d’un rapport. Cette illustration moderne ne doit pas être identifiée à l’ensemble de la théorie historique des infinitésimaux de Maïmon.',
 'Une autre distinction apparaît dans le chapitre : la définition réelle d’un cercle peut exposer le procédé par lequel un rayon tourne autour d’un centre, au lieu de seulement énumérer des propriétés. La règle de construction intelligible est alors connue. Pour les objets empiriques, Maïmon ne dispose pas généralement d’une telle construction ; le passage de la catégorie à la détermination particulière demeure problématique.'
 ],rows:[['h = 1','Rapport = 5'],['h = 0,1','Rapport = 4,1'],['h = −0,1','Rapport = 3,9'],['h tend vers 0','Limite = 4 ; aucun quotient 0/0 effectué.']],q:'Pourquoi le rapport déterminé n’implique-t-il pas que les deux différentielles soient deux minuscules objets déjà donnés ?',a:'La connaissance porte ici sur la relation déterminante. Des grandeurs isolées accessibles à l’intuition ne sont pas requises pour que le rapport soit intelligible.'},
 {k:'ideas',title:'III — Les idées de l’entendement',ref:'Chapitre III, p. 75–83',problem:'Que cherche exactement la connaissance lorsque la perception est déjà constituée ?',result:'Deux directions d’idéalisation : élément différentiel et complétude du contenu.',paragraphs:[
 'Un cercle dessiné semble complet : le trait revient à son point de départ. Pourtant connaître son apparence n’est pas connaître exhaustivement ce qui constitue le contenu de l’intuition. Maïmon fait de cette différence le problème d’une connaissance qui ne s’arrêterait pas à ce qui se présente à nous.',
 'Il distingue deux directions de l’intelligibilité : vers les éléments différentiels, qui ne sont pas eux-mêmes objets de l’intuition finie, et vers la complétude de la constitution de cette intuition. La première remonte vers les déterminations élémentaires ; la seconde vise leur totalité dans l’objet. Le donné ne devient pas transparent parce que l’on a simplement nommé ces deux exigences.',
 'Pour comprendre ce qu’une règle peut réellement déterminer, il faut désormais distinguer les types de liaisons conceptuelles. Sans ce critère, la genèse ne serait qu’une métaphore.'
 ],detail:'Complétude formelle et complétude matérielle',depth:[
 'Une intuition géométrique peut être formellement complète pour notre représentation, tandis que sa détermination matérielle intégrale relève d’un idéal de connaissance. Maïmon mobilise notamment le cercle et la progression des polygones. La différence est épistémique : nous pouvons construire et représenter certaines relations sans posséder toute la détermination de ce qui est donné.',
 'L’idéal d’un entendement infini, dont la connaissance ne rencontrerait pas cette extériorité du donné, est une hypothèse rationaliste décisive. Il ne faut ni le rabattre sur la seule idée de raison kantienne ni lui conférer immédiatement le statut du virtuel deleuzien.'
 ],rows:[['Intuition finie','Forme présentée au sujet.'],['Différentielle','Élément idéal de détermination.'],['Complétude matérielle','Idéal de connaissance intégrale des déterminations.']],q:'Connaître l’apparence entière d’un contour suffit-il à connaître sa genèse ?',a:'Non : clôture de la représentation et complétude de l’intelligibilité ne sont pas équivalentes.'},
 {k:'determination',title:'IV — Le déterminable et la détermination',ref:'Chapitre IV, p. 84–97',problem:'Pourquoi certaines compositions forment-elles un objet de pensée unifié ?',result:'Un critère d’asymétrie dans la dépendance conceptuelle.',paragraphs:[
 'On peut penser une ligne sans décider qu’elle est droite. Mais la rectitude d’une ligne n’est pas pensable comme détermination géométrique sans ce dont elle est la rectitude. Ce rapport diffère de la rencontre contingente de deux objets ou de deux qualités dans l’expérience.',
 'Maïmon appelle déterminable ce qui peut être pensé indépendamment de telle détermination, et détermination ce qui dépend du premier dans le rapport considéré. Il cherche ainsi un critère positif pour reconnaître une synthèse réelle, au-delà de la simple absence de contradiction.',
 'Ce critère ne démontre pas à lui seul quelles qualités coexistent dans la nature. Il fournit une exigence de pensée, non une procédure empirique omnisciente. Il faut donc étudier le statut du possible.'
 ],detail:'Le principe de déterminabilité',depth:[
 'Le principe concerne l’unité d’une synthèse : les termes doivent posséder un rapport de dépendance approprié, et non seulement être associés dans une phrase. Le sujet peut être pensé sans le prédicat considéré ; la détermination considérée comme telle dépend du sujet. Ce rapport est distinct de la dépendance réciproque de concepts relatifs comme cause et effet.',
 'La notion d’une ligne droite fournit une illustration plus rigoureuse qu’une liste d’attributs empiriques. Dire « cette tasse est verte » peut être une observation vraie, mais ni la notion de tasse ni celle de vert considérée séparément n’expliquent par elles-mêmes la nécessité de cette couleur particulière. Le principe ne permet donc pas de déduire tous les faits du monde.'
 ],rows:[['Ligne','Déterminable.'],['Droite (de la ligne)','Détermination au sein du rapport géométrique.'],['Cause / effet','Concepts réciproquement relatifs, cas distinct.'],['Tasse verte','Prédication empirique ; nécessité non déduite.']],q:'Pourquoi associer un sujet et un prédicat grammaticalement ne constitue-t-il pas forcément une synthèse réelle ?',a:'La syntaxe ne suffit pas : il faut une relation intelligible qui permette de comprendre la dépendance des déterminations.'},
 {k:'possible',title:'V — Le possible n’est pas le simplement non contradictoire',ref:'Chapitre V, p. 98–109',problem:'Qu’est-ce qui autorise la pensée d’une composition réelle ?',result:'Distinguer la cohérence logique d’une détermination positive.',paragraphs:[
 'Un scénario peut juxtaposer deux propriétés sans se contredire explicitement. Cela ne garantit pas qu’un objet puisse être produit avec elles, ni qu’elles appartiennent nécessairement l’une à l’autre. Le chapitre V pousse la distinction précédente jusqu’au statut de la possibilité.',
 'Le principe de contradiction exclut certaines compositions ; il ne rend pas à lui seul raison de la liaison de tous les éléments d’un objet. Le principe de déterminabilité cherche une condition positive de la pensée réelle : il faut pouvoir saisir comment une détermination appartient à un déterminable.',
 'La question n’est donc plus seulement de trier entre énoncés cohérents et incohérents. Il faut comprendre le mode de liaison qui rend une pensée déterminée possible. Cela prépare l’examen des opérations d’identité, de différence et d’opposition.'
 ],detail:'Compatibilité, dépendance et raison',depth:[
 'Le principe de contradiction joue un rôle négatif indispensable. Pour une synthèse, la question est supplémentaire : qu’est-ce qui donne raison de la composition ? La relation de fondement et conséquence ne se réduit pas à une succession de propositions ni à l’usage de deux mots non contradictoires.',
 'Cette exigence ne constitue pas encore le concept deleuzien de virtuel. Maïmon examine l’intelligibilité de la composition et ses limites ; Deleuze développera un autre statut de la multiplicité réelle non actuelle.'
 ],rows:[['Non-contradiction','Exclure les incompatibilités logiques.'],['Déterminabilité','Examiner le rapport productif des déterminations.'],['Existence effective','Question que la simple cohérence ne résout pas.']],q:'Une description sans contradiction explicite prouve-t-elle l’existence de son objet ?',a:'Non ; possibilité logique, détermination réelle et existence sont à distinguer.'},
 {k:'difference',title:'VI — Différence, identité et opposition',ref:'Chapitre VI, p. 110–119',problem:'Comment penser la différence sans réduire toute distinction à une négation ?',result:'Comprendre la fonction relationnelle de la comparaison.',paragraphs:[
 'Dire qu’un son est plus aigu qu’un autre présuppose une dimension selon laquelle les comparer. Leur différence n’est pas une simple absence : elle s’exprime dans un rapport. En revanche, opposer deux déterminations incompatibles par rapport à un même sujet constitue une autre opération.',
 'Maïmon étudie les concepts de réflexion qui permettent de faire varier le point de comparaison. La différence et l’identité se conditionnent dans cette manière de déterminer les représentations. Il ne fait pas encore de la différence en elle-même le principe ontologique radical que Deleuze élaborera par la suite.',
 'La distinction entre une relation de différence et une opposition préparera le problème de la grandeur : comment la diversité et l’unité se donnent-elles ensemble ?'
 ],detail:'Différence et négation ne remplissent pas la même fonction',depth:[
 'Comparer exige un respect déterminé. La différence ne signifie pas simplement qu’un objet manque de toute propriété d’un autre ; elle dépend du rapport selon lequel les termes sont pensés. L’opposition est un cas où une détermination s’exclut au regard d’un sujet ou d’une propriété.',
 'Maïmon conserve le rôle corrélatif de l’identité dans ce travail de réflexion. Lire ce chapitre à partir de Deleuze demande de conserver cette distance, sous peine de faire dire à Maïmon ce que Deleuze lui-même cherche à dégager autrement.'
 ],rows:[['Identité','Ce qui rend possible la comparaison selon un rapport.'],['Différence','Distinction déterminée par ce rapport.'],['Opposition','Incompatibilité sous un même respect.']],q:'Deux degrés de rouge sont-ils nécessairement des qualités opposées ?',a:'Non. Une différence de degré peut être déterminée dans une comparaison sans être une opposition logique.'},
 {k:'magnitude',title:'VII — Grandeurs extensives et intensives',ref:'Chapitre VII, p. 120–123',problem:'Une grandeur suppose-t-elle toujours l’addition de parties ?',result:'Distinguer deux rapports inverses entre unité et multiplicité.',paragraphs:[
 'Deux gouttes réunies sont une pluralité dont on constitue une unité. Un degré de chaleur est d’abord présenté comme une unité ; il devient comparable à un autre degré. Dans le premier cas on compte ou compose une diversité, dans le second on compare une détermination donnée comme une.',
 'Cette distinction entre grandeurs extensives et intensives permet à Maïmon de montrer qu’une multiplicité n’est pas toujours sous la forme d’un ensemble de parties préalables. L’indication du thermomètre traduit extensivement une différence intensive, sans que la graduation soit la chaleur elle-même.',
 'Le chapitre suivant demande comment penser la variation de telles déterminations. Une suite de degrés donnés ne suffit pas encore à expliquer ce qui passe de l’un à l’autre.'
 ],detail:'Les deux directions de la grandeur',depth:[
 'Pour l’extensif, la pluralité d’éléments homogènes distingués en intuition est donnée et l’unité résulte d’une opération de pensée. Pour l’intensif, l’unité de l’intuition est donnée et une pluralité est pensée en comparant plusieurs intuitions homogènes. Le rapport est inversé.',
 'Le rapprochement de l’intensif et de la différentielle, de l’extensif et de l’intégrale appartient au cadre conceptuel de Maïmon. Il ne faut pas convertir ces analogies en une loi physique universelle. Chez Deleuze, la différence d’intensité aura un statut génétique propre, distinct des relations différentielles virtuelles.'
 ],rows:[['Deux gouttes','Pluralité spatiale réunie sous une unité.'],['Deux degrés de chaleur','Unités comparées : différence intensive.'],['Thermomètre','Représentation extensive d’une variation intensive.']],q:'Le doublement d’une longueur se pense-t-il de la même façon que le changement d’un degré de chaleur ?',a:'Non ; la composition de parties extensives diffère de la comparaison intensive. Les échelles de mesure ajoutent une représentation quantitative qui ne supprime pas cette distinction.'},
 {k:'change',title:'VIII — Altération et changement',ref:'Chapitre VIII, p. 124–144',problem:'Qu’est-ce qui fait qu’une suite de descriptions exprime une transformation ?',result:'Passer de la succession constatée à la recherche de relations déterminantes.',paragraphs:[
 'En montant une scène, on peut passer directement d’une pièce éclairée à la même pièce sombre. À l’écran, la coupe est nette ; le changement qu’elle représente peut toutefois être une variation continue de luminosité. Voir deux états n’est pas encore connaître le passage qui les relie.',
 'Maïmon interroge la liaison synthétique dans le changement. Les relations de persistance et d’altération n’ont de sens que l’une par rapport à l’autre. Il examine une exigence de continuité et la recherche d’un rapport déterminant entre états plutôt que la simple constatation de deux états successifs.',
 'Dans l’expérience ordinaire, nous ne connaissons pas exhaustivement tous les intermédiaires ni leur raison. L’exigence rationnelle d’une relation n’efface donc pas le scepticisme relatif à nos jugements effectifs. Il faut alors préciser ce qu’on appelle vrai dans le discours et dans la pensée.'
 ],detail:'La continuité comme exigence de liaison',depth:[
 'La continuité du changement et la recherche de la différence minimale entre états s’inscrivent dans le rationalisme de Maïmon. Elles orientent la détermination intellectuelle d’une transformation plutôt que l’énumération de phénomènes isolés. La permanence n’est pas un support absolu simplement constaté au-delà du changement.',
 'Il serait anachronique de présenter cette exigence comme une réfutation des modèles physiques discontinus. Elle répond à un problème de connaissance et de synthèse en 1790, et non à une expérience contemporaine de laboratoire.'
 ],rows:[['Deux états constatés','Succession empirique.'],['Intermédiaires','Recherche d’une continuité déterminée.'],['Relation de changement','Ce qui permet de penser une transformation plutôt qu’une juxtaposition.']],q:'Un fondu entre deux images prouve-t-il que les phénomènes filmés ont varié continûment ?',a:'Non ; le fondu construit une continuité de représentation. Il faut distinguer cette opération de la continuité effective du phénomène.'},
 {k:'truth',title:'IX — Vérité, fausseté et pensée',ref:'Chapitre IX, p. 145–154',problem:'Qu’est-ce qu’un discours vrai exprime réellement ?',result:'Disjoindre expression, validité logique et vérité métaphysique.',paragraphs:[
 'Un raisonnement peut être cohérent à partir d’une hypothèse fausse. À l’inverse, une phrase peut reproduire des mots philosophiques sans qu’une pensée déterminée leur corresponde. Maïmon refuse de confondre ces difficultés.',
 'Il examine la vérité dans le rapport de l’expression à la pensée, puis le déroulement réglé des opérations de l’entendement. La validité conditionnelle d’une inférence ne garantit pas la vérité métaphysique de ses prémisses. Cette distinction permet de comprendre pourquoi sa quête d’une connaissance rationnelle ne s’achève pas en dogmatisme.',
 'Si toute pensée doit être déterminée, le sujet qui pense doit-il lui-même être connu comme un objet déterminé ? Cette dernière question conduit au chapitre X.'
 ],detail:'Ce qu’une inférence correcte ne prouve pas',depth:[
 'Pour Maïmon, une expression prétendant correspondre à une pensée peut manquer de cette détermination ; il distingue aussi le déroulement logique réglé du statut des principes dont il part. Un raisonnement sous hypothèse peut conserver sa validité interne même lorsque l’hypothèse n’est pas affirmée comme vraie.',
 'Le chapitre ne réduit pas toute vérité à la cohérence. C’est précisément parce que les niveaux ne se confondent pas que la connaissance effective réclame davantage qu’une opération formelle.'
 ],rows:[['Expression','Une pensée déterminée lui correspond-elle ?'],['Déduction','La conséquence suit-elle des prémisses ?'],['Prémisses','Quel est leur statut de connaissance ?']],q:'Une déduction irréprochable à partir d’une hypothèse fictive établit-elle cette hypothèse ?',a:'Non ; validité conditionnelle et vérité des prémisses sont des questions distinctes.'},
 {k:'subject',title:'X — Le moi et les limites de la connaissance de soi',ref:'Chapitre X, p. 155–166',problem:'L’unité de nos représentations permet-elle de connaître une substance indépendante ?',result:'Distinguer la fonction du moi et la prétention à connaître son substrat.',paragraphs:[
 'Une personne dans une cabine peut rester immobile par rapport aux meubles tout en se déplaçant par rapport à la rive. Maïmon utilise un exemple de ce genre pour faire comprendre la relativité des rapports de permanence et de changement. Il applique cette précaution au moi lui-même.',
 'Le moi doit pouvoir être rapporté à une unité pour que ses représentations soient les siennes. Mais cette permanence relative n’établit pas à elle seule une substance immuable connue indépendamment de toute relation. Une psychologie empirique et une connaissance métaphysique du substrat du moi ne sont pas du même ordre.',
 'Les débats entre idéalisme, matérialisme et dualisme réclament alors une clarification de ce qu’on prétend connaître au-delà des représentations. L’ouvrage retrouve son point de départ : la pensée demande la détermination du donné, y compris du sujet, sans pouvoir postuler cette détermination comme déjà accomplie.'
 ],detail:'Le sujet d’attribution et l’objet métaphysique',depth:[
 'L’argument de l’identité relative du moi porte sur la relation de ses représentations à une même conscience, non sur la connaissance démontrée d’une chose immortelle ou immuable. Maïmon distingue explicitement le domaine de la psychologie empirique d’une psychologie rationnelle qui prétendrait connaître son objet transcendantal.',
 'Dans les prises de position sur idéalisme, dualisme et matérialisme, il interroge le substrat inconnu des perceptions internes et externes. La différence entre ces perceptions ne suffit pas à démontrer combien de substances indépendantes leur correspondent.'
 ],rows:[['Moi pour soi','Unité d’attribution des représentations.'],['Moi pour autrui','Peut être représenté comme changeant.'],['Substrat','Objet dont la détermination métaphysique ne découle pas de cette unité.']],q:'L’identité vécue de la conscience constitue-t-elle une preuve de permanence absolue ?',a:'Non ; la première établit un rapport à des représentations données, non la connaissance objective de ce que serait le moi en soi.'},
 {k:'overview',title:'Aperçu de l’ensemble — Le donné et l’entendement infini',ref:'Bref aperçu de l’ensemble, p. 167–238 ; notamment p. 203',problem:'Le donné possède-t-il une genèse intelligible même lorsqu’elle nous échappe ?',result:'Retenir ensemble idéal rationnel et limite de la connaissance finie.',paragraphs:[
 'L’aperçu revient sur les éléments de l’essai et rend explicite un point décisif : ce que nous appelons donné est ce dont le mode de formation nous reste inconnu. Cette formulation fait de la limitation de la connaissance un problème de genèse, plutôt qu’une simple opposition entre deux domaines sans rapport.',
 'L’entendement infini est l’idéal sous lequel les déterminations de ce contenu seraient entièrement intelligibles. L’entendement humain n’y accède pas intégralement. Maïmon demeure sceptique quant à la réalisation effective de l’idéal de connaissance, même lorsqu’il en réclame la nécessité rationnelle.'
 ],detail:'Une origine commune ne garantit pas une connaissance achevée',depth:[
 'Le recours à l’entendement infini doit être compris dans le dialogue de Maïmon avec Leibniz et Wolff. Son statut exact a fait l’objet de lectures divergentes ; il serait excessif de présenter cet idéal comme la connaissance d’une personne divine ou comme un fait établi.',
 'La réponse génétique à Kant et l’objection sceptique sont ainsi indissociables : il ne suffit pas de savoir ce qui devrait rendre l’expérience intelligible pour posséder effectivement ses lois déterminantes.'
 ],rows:[['Donné','Genèse inconnue pour la connaissance finie.'],['Entendement infini','Idéal de détermination intégrale.'],['Finitude','Distance entre l’exigence et notre connaissance effective.']],q:'Si une intuition était entièrement constructible en droit, saurions-nous nécessairement la construire ?',a:'Non. La conception d’une genèse intelligible ne supprime pas la limite effective du sujet fini.'},
 {k:'ontology',title:'Mon ontologie — Les catégories et ce dont elles sont les conditions',ref:'Mon ontologie, p. 239–262',problem:'De quelles relations peut-on dire qu’elles constituent l’objet pensable ?',result:'Distinguer conditions générales et déterminations empiriques.',paragraphs:[
 'La section d’ontologie reprend la question des formes de pensée à partir des catégories et des relations de représentations. Ce déplacement importe : il ne s’agit pas de revenir à une liste d’étants indépendants de toute connaissance, mais de comprendre sous quels rapports un objet peut être pensé.',
 'L’exigence de détermination demeure : les principes généraux permettent d’examiner les relations, mais ne fournissent pas automatiquement toutes les déterminations concrètes. Il faut donc résister à une lecture qui transformerait la critique du donné en savoir absolu.'
 ],detail:'Le champ de validité des catégories',depth:[
 'L’étude est ici ciblée sur la reformulation ontologique du problème catégorial. Maïmon distingue les formes de liaison et leur emploi effectif ; cette distinction prolonge son différend avec Kant, notamment la question de l’expérience comme fait établi.',
 'Les catégories n’expliquent pas une expérience particulière seulement parce qu’elles interviennent dans notre description. Déterminer le rapport effectif reste le travail de connaissance.'
 ],rows:[['Catégorie','Forme de détermination.'],['Relation pensable','Application déterminée dont la légitimité doit être établie.'],['Expérience particulière','Ne se déduit pas de la catégorie seule.']],q:'Le concept général de cause permet-il à lui seul de prédire une panne de caméra ?',a:'Non ; il faut déterminer les relations et conditions particulières.'},
 {k:'symbols',title:'La connaissance symbolique — Penser à travers les signes',ref:'Sur la connaissance symbolique, p. 263–332 ; passages ciblés p. 265–268',problem:'Comment penser efficacement sans présenter intuitivement tous les éléments ?',result:'Distinguer puissance opératoire du signe et intelligibilité de ce qu’il exprime.',paragraphs:[
 'Un calculateur peut employer une lettre à la place d’une grandeur inconnue et travailler avec elle avant même d’en connaître la valeur. Le signe condense une opération et permet de poursuivre le raisonnement. La connaissance symbolique donne ainsi à la pensée une puissance qui dépasse la présentation intuitive immédiate.',
 'Cette puissance exige cependant une discipline : des opérations valides sur les signes doivent être reliées aux déterminations qu’ils expriment. Une formule manipulée correctement ne garantit pas que son objet soit donné ni que les mots employés correspondent à une pensée réelle.',
 'Le problème rejoint la construction du chapitre II et la vérité du chapitre IX. C’est à la fois un instrument pour une connaissance finie et un lieu où elle doit éprouver ses limites.'
 ],detail:'Économie symbolique et fondement de la signification',depth:[
 'La connaissance par signes dispense de dérouler à chaque opération tout le contenu intuitif. Son efficacité est conditionnée par la relation des signes aux opérations et aux significations qu’ils permettent de conserver. Cela n’autorise pas à identifier la manipulation de symboles à une connaissance sans reste de son objet.',
 'Il s’agit ici d’une lecture ciblée de cet important complément ; les notes développées et l’ensemble des opérations symboliques demandent encore une étude suivie.'
 ],rows:[['Signe','Abrège et conserve une détermination.'],['Opération','Transforme les relations selon une règle.'],['Justification','Relie le résultat au contenu et aux conditions de validité.']],q:'Résoudre correctement une équation suffit-il à prouver que le modèle correspond à un phénomène observé ?',a:'Non ; le calcul peut être valide indépendamment de l’adéquation empirique du modèle.'}
];
const maimonGloss=[
 ['Le problème transcendantal',[
 ['Quid juris','Question de la légitimité de l’application des catégories aux intuitions.','Introduction, II'],
 ['Quid facti','Question de savoir si l’expérience objective et nécessaire dont on recherche les conditions est effectivement établie.','II ; aperçu'],
 ['Donné','Contenu dont le mode de formation échappe à la connaissance finie.','Aperçu, p. 203'],
 ['Genèse transcendantale','Exigence d’intelligibilité de la production du donné, plutôt que seule reconnaissance de ses conditions générales.','II, III ; formulation éditoriale'],
 ['Entendement fini','Entendement dont les représentations contiennent une détermination qui n’est pas intégralement connue.','II, III, aperçu'],
 ['Entendement infini','Idéal rationaliste d’une connaissance intégrale des relations qui déterminent les intuitions ; son statut n’est pas celui d’une faculté humaine.','II, III, aperçu'],
 ['Scepticisme rationnel','Exigence de connaissance nécessaire accompagnée du doute sur sa réalisation dans l’expérience humaine.','II ; aperçu']]],
 ['Les mécanismes de détermination',[
 ['Différentielle','Élément idéal d’une intuition, non donné comme grandeur finie ; sa détermination se pense dans ses rapports.','II, p. 28–36'],
 ['Rapport différentiel','Relation intelligible entre éléments différentiels qui ne sont pas eux-mêmes des termes intuitifs finis.','II'],
 ['Définition réelle','Définition qui rend intelligible le mode de production de l’objet, par exemple la construction géométrique du cercle.','II'],
 ['Différence finie','Écart entre deux grandeurs déterminées ; à distinguer du rapport différentiel.','II, clarification mathématique moderne'],
 ['Idée de l’entendement','Exigence qui oriente la connaissance au-delà de l’intuition immédiatement donnée, vers éléments différentiels et complétude.','III'],
 ['Complétude formelle','Achèvement de la forme d’un objet dans une représentation finie.','III'],
 ['Complétude matérielle','Idéal de détermination intégrale de la constitution de cette intuition.','III'],
 ['Déterminable','Terme qui, dans une synthèse, peut être pensé indépendamment de la détermination considérée.','IV'],
 ['Détermination','Dans ce rapport, prédicat dont la pensée dépend du déterminable.','IV'],
 ['Principe de déterminabilité','Critère de synthèse réelle fondé sur la dépendance asymétrique entre le déterminable et sa détermination.','IV–V'],
 ['Détermination réciproque','Relation de termes qui se déterminent mutuellement ; à distinguer de l’asymétrie du déterminable et de sa détermination.','II, IV ; DR I et IV']]],
 ['Les formes de liaison',[
 ['Différence','Relation de distinction entre des représentations selon un rapport déterminé.','I, VI'],
 ['Identité','Relation sous un respect commun qui rend possible la comparaison.','I, VI'],
 ['Opposition','Exclusion de déterminations incompatibles sous un même respect.','VI'],
 ['Grandeur extensive','Pluralité distincte pensée comme unité.','VII, p. 120–123'],
 ['Grandeur intensive','Unité donnée, pensée comme multiplicité dans une comparaison homogène.','VII, p. 120–123'],
 ['Continuité du changement','Exigence de liaison intelligible des états d’une transformation.','VIII'],
 ['Vérité logique','Validité du déroulement des opérations intellectuelles selon leurs règles, distincte du statut de vérité des prémisses.','IX'],
 ['Moi','Unité relative à laquelle les représentations d’une conscience sont rapportées ; ne démontre pas à elle seule une substance immuable.','X'],
 ['Connaissance symbolique','Connaissance opérant au moyen de signes qui condensent des déterminations, dont la signification doit rester justifiée.','Sur la connaissance symbolique']]]
];
GLOSS_CONTEXT_AUTHORS[maimonContext]='Maïmon';
for(const [,terms] of maimonGloss)for(const [term,definition,sources] of terms){
 if(!GLOSS[term])GLOSS[term]={hook:definition,definition,steps:[],connections:[],guardrail:'Distinguer problème de connaissance, modèle mathématique et transformation deleuzienne.',sources};
 addGlossContext(term,maimonContext,{hook:'',definition,sources:'Maïmon, '+sources});
}
const maimonTargets={
 q:['author-maimon','a0-maimon-question','Maïmon · la double question','Droit, fait et genèse de l’expérience.'],
 d:['author-maimon','a0-maimon-differential','Maïmon · les différentielles','Le rapport déterminant, la construction et le donné.'],
 det:['author-maimon','a0-maimon-determination','Maïmon · le déterminable','Distinguer asymétrie et détermination réciproque.'],
 inf:['author-maimon','a0-maimon-overview','Maïmon · l’entendement infini','Comprendre l’idéal rationnel et la persistance du scepticisme.'],
 cK:['author-maimon','a0-maimon-compare-kant','Kant et Maïmon','Pourquoi les conditions de l’expérience ne suffisent pas à rendre raison de sa genèse.'],
 cH:['author-maimon','a0-maimon-compare-hume','Hume et Maïmon','Distinguer le fait de la succession et la nécessité de la relation.'],
 cD1:['author-maimon','a0-maimon-compare-dr1','Maïmon et DR I','La relation réciproque ne suffit pas à la détermination complète.'],
 cD4:['author-maimon','a0-maimon-compare-dr4','Maïmon et DR IV','La structure différentielle et la triple genèse.'],
 cF:['author-maimon','a0-maimon-compare-faculties','Maïmon et les facultés chez Deleuze','Pourquoi Deleuze refuse le modèle de l’entendement infini.'],
 cL:['author-maimon','a0-maimon-compare-lautman','Maïmon et Lautman','Deux fonctions de la genèse et des relations mathématiques.'],
 kant:['author-kant','a0-maimon-x-kant','Kant · le défi de Maïmon','Le double problème du droit et du fait.'],
 hume:['author-hume','a0-maimon-x-hume','Hume · nécessité et expérience','Une comparaison entre deux critiques de la nécessité empirique.'],
 dr1:['work-dr','a0-maimon-x-dr1','Différence et répétition I · détermination réciproque','Note explicite sur Maïmon et Leibniz, p. 66–67.'],
 dr4:['work-dr','a0-maimon-x-dr4','Différence et répétition IV · triple genèse','Les pages 221–226 et les différentielles.'],
 faculties:['work-dr','a0-maimon-x-faculties','Différence et répétition IV · les facultés','La critique explicite de Maïmon, p. 249–250.'],
 lautman:['author-lautman','a0-maimon-x-lautman','Lautman · structure et genèse','Comparaison éditoriale, sans supposer une filiation directe.']
};
function maimonLinks(keys){return '<div class="a0-wh-links">'+keys.map(k=>{const [r,id,t,desc]=maimonTargets[k];return button(t,'data-a0-maimon-dest="'+e(r)+'" data-a0-maimon-focus="'+e(id)+'" data-a0-maimon-summary="'+e(desc)+'"','a0-index-question')}).join('')+'</div>'}
function maimonNote(parent,id,title,paragraphs,refs,links){
 if(!parent)return null;
 const d=document.createElement('details');d.id=id;d.dataset.maimonComparison='';d.className='a0-wh-comparison';
 d.innerHTML='<summary>'+e(title)+'</summary><div class="bodytext a0-course-body">'+paragraphs.map(p=>'<p>'+p+'</p>').join('')+'<p class="source-note">'+refs.map(k=>maimonRefs[k]).join(' · ')+'</p>'+maimonLinks(links)+'</div>';parent.append(d);return d;
}
function installMaimonCourse(c,hero){
 if(!hero)return;
 const originals=[...c.children],nav=originals.find(n=>n.matches('nav'));
 // Preserve the formerly generated section identifiers as well as native source anchors.
 [...originals].filter(x=>x.matches('section,article,.section-card,.a0-map-shell')&&x.querySelector('h2,h3')&&!x.matches('.a0-reader-hero,.a0-annexes,[data-a0-map-in-panel]')).forEach((n,i)=>{if(!n.id)n.id='a0-section-'+i});
 hero.querySelector(':scope > p').textContent='Comment la pensée peut-elle rendre raison de ce qui lui est donné ? Lire l’Essai sur la philosophie transcendantale (1790), de la critique de Kant aux différentielles, puis comprendre ce que Deleuze transforme.';
 hero.querySelector('.tagline').textContent='Conditionnement · détermination · genèse · scepticisme (1790)';
 const panel=document.createElement('section');panel.id='a0-maimon-parcours';panel.className='section-card a0-course-section';
 const preview=ch=>button(ch.title,'data-a0-reader-preview="maimon" data-a0-course-target="a0-maimon-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-index-question');
 panel.innerHTML='<h3>Parcours de lecture</h3><details id="a0-maimon-map" class="a0-map-shell"><summary>Carte de l’œuvre</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],maimonCourse.map(ch=>[button(ch.title,'data-a0-reader-preview="maimon" data-a0-course-target="a0-maimon-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-map-title'),ch.problem,ch.result]))+'</div></details><details id="a0-maimon-chapters"><summary>L’introduction et les dix chapitres</summary><div class="a0-depth-index-list">'+maimonCourse.slice(0,11).map(preview).join('')+'</div></details><details id="a0-maimon-complements"><summary>Les trois compléments de l’Essai</summary><div class="a0-depth-index-list">'+maimonCourse.slice(11).map(preview).join('')+'</div></details><details id="a0-maimon-commentaries"><summary>Approfondissements</summary><div class="a0-depth-index-list">'+maimonCourse.map(ch=>button(ch.detail,'data-a0-reader-preview="maimon" data-a0-course-target="a0-maimon-deep-'+ch.k+'" data-a0-preview-summary="'+e(ch.problem+' '+ch.result)+'"','a0-index-question')).join('')+'</div></details><details id="a0-maimon-glossary"><summary>Glossaire de Maïmon</summary>'+maimonGloss.map(([group,terms])=>'<section class="a0-gloss-group"><h4>'+e(group)+'</h4><div class="a0-gloss-terms">'+terms.map(([n])=>button(n,'data-a0-local-term="'+e(n)+'"','a0-gloss-term')).join('')+'</div></section>').join('')+'</details>';
 const frag=document.createDocumentFragment();
 for(const ch of maimonCourse){
  const sec=document.createElement('section');sec.id='a0-maimon-'+ch.k;sec.className='section-card a0-course-section';sec.dataset.a0CourseSection=ch.k;
  sec.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.paragraphs.map(p=>'<p>'+p+'</p>').join('')+'</div><details class="a0-inline-chapter" id="a0-maimon-deep-'+ch.k+'"><summary><h4>'+e(ch.detail)+'</h4></summary><div class="bodytext a0-course-body a0-chapter-reading">'+ch.depth.map(p=>'<p>'+p+'</p>').join('')+whTable(ch.k==='differential'?['Variation de x','Rapport de variation de f']:['Distinction','Portée'],ch.rows.map(row=>[e(row[0]),...row.slice(1)]))+'<p class="source-note">'+maimonRefs.essay+' · '+e(ch.ref)+'</p><details id="a0-maimon-exercise-'+ch.k+'"><summary>Question de travail</summary><div class="bodytext"><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></div></details></div></details>';
  frag.append(sec);
 }
 const sources=document.createElement('section');sources.id='a0-maimon-sources';sources.className='section-card a0-source-index';
 sources.innerHTML='<h3>Textes et état de lecture</h3><div class="bodytext"><h4>Textes travaillés</h4><p>'+maimonRefs.essay+' (trad. Nick Midgley, Henry Somers-Hall, Alistair Welchman et Merten Reglitz, Continuum, 2010) : lecture structurante de passages dans les dix chapitres et l’introduction, avec étude ciblée de l’aperçu, de l’ontologie et de la connaissance symbolique. Les références françaises indiquent la pagination de 1790, conservée entre crochets dans la transcription anglaise ; voir '+maimonRefs.edition+'.</p><p>'+maimonRefs.dr1+' ; '+maimonRefs.dr4+' ; '+maimonRefs.dr5+' : renvois explicites vérifiés dans le PDF français de travail. Les approfondissements sont des reconstructions pédagogiques, non des citations ni la traduction française de Maïmon.</p><h4>Études complémentaires</h4><p>'+maimonRefs.voss+' ; '+maimonRefs.duffy+' ; '+maimonRefs.sep+'.</p><h4>Lectures à poursuivre</h4><p>Collation suivie de l’original allemand et de la traduction française de Jean-Baptiste Scherrer (Vrin, 1989), lecture exhaustive des compléments et des notes, comparaison avec les écrits ultérieurs de Maïmon. L’évolution de son principe de déterminabilité après 1790 n’est pas présentée comme déjà établie. Les anciens raccords avec Leibniz, Kant, Le Pli et Qu’est-ce que la philosophie ? restent consultables en annexe ; ils n’ont pas tous été collationnés à nouveau.</p></div>';
 const annex=document.createElement('details');annex.id='a0-maimon-annexes';annex.className='a0-annexes';annex.innerHTML='<summary>Annexes</summary>';
 const cmp=document.createElement('details');cmp.className='a0-annex-family';cmp.innerHTML='<summary>Confrontations et transformations</summary>';annex.append(cmp);
 maimonNote(cmp,'a0-maimon-compare-kant','Kant et Maïmon : du conditionnement à la genèse',[
 'Le schématisme kantien expose les médiations temporelles entre catégories et intuitions ; la seconde analogie interroge la succession objective. Maïmon demande à quelles conditions le rapport entre le contenu sensible et la règle intellectuelle peut être génétiquement compris. Il questionne aussi la réalité effective de la connaissance nécessaire que les catégories doivent fonder.',
 'Deleuze reprendra cette exigence de genèse dans sa critique du simple conditionnement du réel par le possible. Ce déplacement n’est pas l’affirmation que Kant ignore toute synthèse ni que Maïmon résout définitivement le problème de l’expérience.'
 ],['essay','voss','dr4'],['q','kant','d']);
 maimonNote(cmp,'a0-maimon-compare-hume','Hume : du fait de la succession à la nécessité',[
 'Hume distingue l’expérience de la conjonction et le pouvoir de déterminer une connexion nécessaire. Maïmon, lecteur de Kant et du problème sceptique, demande si le fait même de l’expérience nécessaire que Kant prend pour point de départ est assuré. Il maintient cependant une exigence rationaliste de détermination dont la forme mathématique est propre à son projet.',
 'Cette comparaison ne transforme pas Hume en partisan d’un entendement infini. Elle situe le point de résistance commun : constater des suites de phénomènes ne suffit pas à en établir la relation déterminante.'
 ],['essay','sep'],['q','hume','inf']);
 maimonNote(cmp,'a0-maimon-compare-dr1','DR I : détermination réciproque et complète',[
 'Dans une note p. 66–67 de <em>Différence et répétition</em>, Deleuze renvoie à Guéroult à propos de Maïmon et Leibniz. Il distingue la détermination réciproque des rapports et la détermination complète de l’objet par la distribution des singularités. Celle-ci ne se ramène pas à une réciprocité et ne signifie pas que l’existence actuelle soit déjà donnée.',
 'Le principe de déterminabilité de Maïmon avait dégagé une dépendance asymétrique ; l’étude des rapports différentiels mettait en jeu la réciprocité. Deleuze réarticule ces problèmes dans sa propre théorie de l’Idée.'
 ],['essay','dr1'],['det','dr1','dr4']);
 maimonNote(cmp,'a0-maimon-compare-dr4','DR IV : les différentielles et la triple genèse',[
 'Deleuze, p. 221–226, reprend l’argument maïmonien du rapport différentiel et cite l’exemple des qualités rouge et verte (Maïmon, p. 33). La genèse recherchée concerne la diversité des qualités, celle des déterminations spatio-temporelles et la spécification des concepts. Le rapport déterminant ne reproduit pas en miniature les termes actuels.',
 'Deleuze distingue les éléments non déterminés isolément, les rapports déterminés réciproquement et la détermination complète par les singularités. Il déplace le modèle vers les Idées virtuelles, dont les rapports s’actualisent en qualités et extensités. Dans sa construction, la différence d’intensité ne se confond pas avec le rapport différentiel. Ce n’est ni une théorie physiologique de la perception ni une application universelle du calcul.'
 ],['essay','dr4','voss','duffy'],['d','det','dr4','faculties']);
 maimonNote(cmp,'a0-maimon-compare-faculties','DR IV : sortir de l’opposition entendement fini / infini',[
 'Les p. 249–250 de <em>Différence et répétition</em> marquent une réserve essentielle : Deleuze reproche à Maïmon de maintenir l’opposition de l’entendement fini et de l’entendement infini, qui risque de conférer au rapport différentiel le statut d’une fiction pour le sujet fini. Deleuze refuse de définir la genèse par ce que connaîtrait idéalement un entendement infini.',
 'Son Idée traverse les facultés dans un exercice discordant, non sous la législation d’un sens commun. L’inconscient de la pensée finie est alors décisif. Il y a donc une reprise de l’exigence génétique et une rupture quant à son fondement.'
 ],['essay','dr5','voss'],['inf','faculties','dr4']);
 maimonNote(cmp,'a0-maimon-compare-lautman','Lautman : deux usages distincts de la genèse mathématique',[
 'Maïmon part d’une difficulté de la connaissance transcendantale : rendre intelligible le donné, par les relations qui en déterminent la formation. Lautman examine comment les problèmes dialectiques trouvent leur réalisation dans les théories mathématiques et comment des structures peuvent engendrer d’autres objets.',
 'Deleuze mobilise ces deux ensembles dans le chapitre IV, mais leurs projets ne sont pas identiques. La comparaison éditoriale aide à distinguer détermination de l’intuition, genèse de structures mathématiques et actualisation de l’Idée virtuelle. Elle ne postule pas une filiation historique directe entre les deux auteurs.'
 ],['essay','dr4'],['d','lautman','dr4']);
 const past=document.createElement('details');past.className='a0-annex-family';past.innerHTML='<summary>Raccords et dossier antérieur (V10)</summary>';annex.append(past);
 for(const n of originals){
  if(n===hero||n===nav)continue;
  const title=text(n.querySelector('h2,h3,h4,summary'));
  const d=document.createElement('details');d.className='a0-annex-item';d.innerHTML='<summary><span class="a0-annex-item-title">'+e(title||'Raccord conservé')+'</span></summary>';
  n.classList.add('a0-annex-section');d.append(n);past.append(d);
 }
 c.replaceChildren(hero,panel,frag,sources,annex);if(nav)c.append(nav);
}
function installMaimonNetwork(c,r){
 if(r==='author-kant'){
  const parent=[...c.children].find(n=>/Maïmon.*conditionnement/i.test(text(n.querySelector('h3'))))||c.querySelector('#a0-section-9');
  maimonNote(parent,'a0-maimon-x-kant','Maïmon : vérifier la genèse et le fait de l’expérience',[
   'Maïmon ne nie pas que les catégories aient une fonction déterminante chez Kant. Il interroge leur rapport aux intuitions et, séparément, la réalité effective d’une expérience possédant la nécessité présupposée. Son modèle différentiel recherche une origine intelligible du donné ; la finitude de l’entendement maintient une limite à son accomplissement.'
  ],['essay','voss'],['q','cK']);
 }
 if(r==='author-hume'){
  const parent=[...c.children].find(n=>/Kant/i.test(text(n.querySelector('h3'))))||[...c.children].find(n=>n.matches('.section-card')&&!n.matches('.a0-reader-hero'));
  maimonNote(parent,'a0-maimon-x-hume','Maïmon et la question du fait',[
   'La répétition d’une succession ne prouve pas sa nécessité. Maïmon transforme cette difficulté, dans sa critique de Kant, en interrogation sur la réalité effective de l’expérience nécessaire ; il conserve une exigence rationaliste de détermination. Cette confrontation ne suppose pas que Hume adopte sa théorie des différentielles.'
  ],['essay','sep'],['q','cH']);
 }
 if(r==='work-dr'){
  maimonNote(c.querySelector('#a1-dr-one'),'a0-maimon-x-dr1','Maïmon et Leibniz : réciprocité et complétude',[
   'La note p. 66–67 distingue chez Deleuze le rapport réciproquement déterminé de la détermination complète par les singularités. Maïmon et Leibniz sont mobilisés comme antécédents, non comme auteurs de cette distinction complète. Le déterminable asymétrique est un autre rapport, à ne pas confondre avec la réciprocité.'
  ],['essay','dr1'],['det','cD1']);
  maimonNote(c.querySelector('#a1-dr-four'),'a0-maimon-x-dr4','La triple genèse et les différentielles de Maïmon',[
   'Le texte p. 221–226 cite Maïmon à propos des qualités sensibles et de la nécessité d’une genèse des déterminations. Deleuze réélabore le modèle en distinguant éléments différentiels, rapports réciproques et singularités. Les rapports virtuels et l’intensité ont chez lui deux fonctions irréductibles.'
  ],['essay','dr4','voss'],['d','cD4','faculties']);
  maimonNote(c.querySelector('#a1-dr-four'),'a0-maimon-x-faculties','La rupture avec l’entendement infini',[
   'P. 249–250 : Deleuze critique explicitement l’alternative maintenue entre entendement fini et infini. L’Idée doit donner lieu à un exercice discordant des facultés, et non à la fiction d’un entendement qui posséderait déjà tous les rapports. La genèse devient problème interne à la pensée finie.'
  ],['dr5','voss'],['inf','cF']);
 }
 if(r==='author-lautman')maimonNote(c.querySelector('#a0-lautman-annexes .a0-annex-family:first-of-type'),'a0-maimon-x-lautman','Maïmon et Lautman : deux problèmes génétiques',[
  'Maïmon demande comment la connaissance finie peut rendre raison de la formation du donné ; Lautman examine la réalisation des problèmes dialectiques dans les mathématiques et la production d’entités par les structures. Le rapprochement dans DR IV n’autorise pas à identifier une genèse transcendantale des intuitions à une genèse intramathématique ou à l’actualisation deleuzienne.'
 ],['essay','dr4'],['d','cL']);
}

/* V11.12 — un axe transversal, et non une quatrième répétition des dossiers. */
const tgKant='Kant · Critique de la raison pure',tgDR='Différence et répétition',tgKantReading='La philosophie critique de Kant';
GLOSS_CONTEXT_AUTHORS[tgKant]='Kant';
const tgSources={
 kant:'<a href="https://www.gutenberg.org/files/4280/4280-h/4280-h.htm" target="_blank" rel="noopener">Kant, Critique de la raison pure, traduction anglaise Meiklejohn (1855)</a> · Déduction §13, A84/B116 ; Schématisme, A137/B176–A147/B187 ; Seconde analogie, A189/B232 sqq.',
 maimon:maimonRefs.essay+' · II–IV, aperçu p. 203',
 dr:maimonRefs.dr4+' ; '+maimonRefs.dr5+' ; DR III et V (repères des dossiers existants)',
 bergson:'Deleuze, Le Bergsonisme, II et V (lecture suivie du dossier Atlas)',
 voss:maimonRefs.voss,
 lautman:'Lautman, Essai sur les notions de structure et d’existence en mathématiques ; Nouvelles recherches sur la structure dialectique des mathématiques (1938–1939) ; dossier Atlas',
 simondon:'Simondon, L’individuation à la lumière des notions de forme et d’information (introduction) ; dossier Atlas',
 hume:'Hume, Enquête sur l’entendement humain, section VII ; Deleuze, Empirisme et subjectivité (dossier Atlas)'
};
/* Each record adds a local reading, preserving other, longer contextual entries. */
const tgGlossRecords=[
 ['Transcendantal',tgKant,'Conditions a priori de la connaissance des objets de l’expérience.','L’enquête transcendantale s’intéresse à notre mode de connaissance des objets en tant qu’il est possible a priori. La déduction justifie la validité objective des catégories pour des objets donnés dans l’intuition sensible ; le schématisme précise la médiation temporelle. Il ne s’agit pas de connaître des choses en soi.','CRP B25 ; A84/B116 ; A137/B176 sqq.'],
 ['Transcendantal',maimonContext,'L’interrogation critique devient exigence génétique.','Maïmon interroge la légitimité de l’application des catégories au sensible et le fait même de l’expérience nécessaire. Il demande que la relation à l’intuition trouve une intelligibilité interne ; la connaissance intégrale reste un idéal.','Essai, II–IV ; aperçu'],
 ['Quid juris',tgKant,'Quel droit avons-nous d’employer un concept ?','La déduction transcendantale justifie la prétention à une validité objective des concepts purs de l’entendement. L’origine empirique ou psychologique de leur possession ne suffit pas à établir ce droit.','CRP A84/B116–A85/B117'],
 ['Quid facti',tgKant,'Quel fait est établi ?','Dans l’analogie juridique de la déduction, la question de fait est distincte de celle du droit ou titre de légitimité. Maïmon la déplace en demandant si l’expérience objective et nécessaire qui constitue le point de départ kantien est effectivement établie.','CRP A84/B116 ; comparaison avec Maïmon'],
 ['Condition de possibilité',tgKant,'Condition de droit de l’expérience objective.','Espace et temps, catégories et principes établissent les conditions sous lesquelles des phénomènes sont connaissables comme objets d’une expérience possible. Elles ne fournissent pas, à elles seules, les lois empiriques particulières.','CRP A158/B197 ; analogies A176/B218 sqq.'],
 ['Condition de possibilité',tgDR,'La possibilité générale ne suffit pas à rendre raison du réel singulier.','Deleuze reprend la recherche des conditions mais critique leur décalque sur le conditionné. La genèse exige des conditions réelles qui ne soient pas simplement des formes plus générales du résultat : problème, rapports différentiels et intensités.','DR III–V'],
 ['Conditionnement',tgKant,'Établir la validité de droit d’une expérience.','Expression comparative employée pour distinguer l’enquête sur les conditions de l’expérience possible de l’exigence génétique développée chez Maïmon et Deleuze. Ne pas en conclure que Kant ignore la synthèse, le schématisme, ou la production de l’unité de l’objet.','CRP Déduction et Schématisme ; reconstruction comparative'],
 ['Genèse transcendantale',tgDR,'Expliquer les déterminations singulières du réel par leurs conditions génétiques.','Les rapports différentiels et les singularités déterminent un problème virtuel ; les processus intensifs et l’individuation conditionnent son actualisation dans des qualités et des étendues. La condition n’est ni le double du produit ni sa cause antérieure dans le temps.','DR IV–V'],
 ['Empirisme transcendantal',tgDR,'Rechercher les conditions de l’expérience réelle, non décalquées sur les faits reconnus.','La rencontre force les facultés à un exercice qui échappe à leur accord ordinaire ; l’Idée-problème et les intensités permettent de rechercher les conditions génétiques du sensible et de la pensée. Ce n’est ni l’accumulation de perceptions ni la déduction depuis un sujet constituant déjà présupposé.','DR III–V ; p. 249–250'],
 ['Expérience réelle',tgDR,'Le réel dans sa détermination singulière et ses conditions.','L’expression distingue l’enquête génétique deleuzienne de la seule recherche des conditions générales d’une expérience possible. Elle ne signifie pas que Kant se désintéresse des expériences effectives, ni que tout fait singulier révèle immédiatement sa genèse.','DR III–V'],
 ['Donné',tgKant,'Divers reçu dans l’intuition sensible.','La sensibilité reçoit des représentations ; leur liaison par des synthèses et l’unité de l’entendement permettent une connaissance objective. Le donné ne signifie pas la chose en soi connue directement.','CRP A19/B33 ; B129–B136'],
 ['Donné',tgDR,'Ce qui apparaît dans l’expérience et dont on recherche la genèse.','Les qualités et les étendues constituées ne suffisent pas à rendre intelligibles leurs propres conditions. La rencontre sensible et les différences intensives conduisent à examiner ce qui rend possible leur production, sans reproduire leurs formes.','DR III et V'],
 ['Intuition',tgKant,'Rapport immédiat et singulier à un objet.','L’intuition humaine est sensible et réceptive ; ses formes pures sont espace et temps. Elle n’est pas le concept discursif sous lequel ses données sont pensées, et ne doit pas être confondue avec la méthode de l’intuition chez Bergson.','CRP A19/B33 ; A51/B75'],
 ['Catégorie',tgKant,'Concept pur de l’entendement.','Forme de l’unité d’une synthèse du divers rapportée à un objet. Sa validité objective exige la déduction et son application aux phénomènes relève des conditions sensibles précisées dans le schématisme. Elle ne permet pas de déduire une loi empirique particulière.','CRP A79/B104–A83/B109 ; B143–B146'],
 ['Schématisme',tgKant,'Médiation par une détermination du temps selon une règle.','Les concepts purs ne se rencontrent pas tels quels dans les intuitions ; le schème transcendantal rend possible leur emploi relatif aux phénomènes. Un schème n’est pas une image particulière : il est une règle de synthèse.','CRP A137/B176–A147/B187'],
 ['Entendement',tgKant,'Faculté des règles et des concepts.','L’entendement humain est discursif : il pense par concepts ce qui est donné dans l’intuition sensible ; il ne crée pas l’objet de cette intuition par sa seule pensée.','CRP A51/B75 ; A68/B93 ; B145'],
 ['Entendement infini',tgDR,'Un modèle dont Deleuze refuse de faire la condition de la genèse.','En discutant Maïmon, Deleuze critique l’opposition entre entendement fini et infini : les Idées appartiennent à l’exercice problématique des facultés, et le rapport différentiel n’est pas simplement la fiction d’un sujet privé d’un entendement supérieur.','DR IV, p. 249–250'],
 ['Différentielle',tgDR,'Élément virtuel déterminable dans un rapport.','Le symbole différentiel ne désigne ni un petit objet actuel ni une quantité isolée. La théorie philosophique distingue déterminabilité des éléments, détermination réciproque des rapports et détermination complète du problème.','DR IV, p. 221–226'],
 ['Déterminable',tgDR,'Première détermination de l’élément virtuel : il n’est déterminé qu’en entrant dans un rapport.','Ce moment ne doit pas être assimilé au principe de déterminabilité de Maïmon, qui décrit une asymétrie logique entre déterminable et détermination. Dans DR, le déterminable renvoie aux éléments différentiels indéterminés pris isolément.','DR IV, p. 221–223 ; comparaison Maïmon IV'],
 ['Détermination',tgDR,'Opération interne à l’Idée et à son actualisation.','La déterminabilité des éléments, leur détermination réciproque et la détermination complète par les singularités constituent trois moments distincts de l’Idée. Une Idée complètement déterminée reste virtuelle : ce n’est pas encore son actualisation.','DR I, p. 66–67 ; IV, p. 221–230'],
 ['Détermination réciproque',tgDR,'Détermination mutuelle des éléments dans un rapport différentiel.','Les éléments différentiels ne sont pas définis isolément puis mis en relation ; le rapport fixe leur détermination mutuelle. La seule réciprocité ne rend pas encore compte de la distribution des singularités.','DR I, p. 66–67 ; IV, p. 221–226'],
 ['Détermination complète',tgDR,'Détermination du problème par ses rapports, valeurs et singularités.','Elle se distingue de la détermination réciproque des rapports et de l’existence actuelle des solutions. Une Idée peut être complètement déterminée sans ressembler à ce qui l’actualise ; complet ne veut pas dire entièrement réalisé.','DR I, p. 66–67 ; IV, p. 221–230'],
 ['Principe de déterminabilité',tgDR,'Antécédent maïmonien à ne pas confondre avec les trois moments de l’Idée.','Chez Maïmon ce principe porte sur la dépendance asymétrique au sein d’une synthèse réelle. Deleuze transforme le problème : il distingue le déterminable, la réciprocité des rapports et la détermination complète. Le principe maïmonien ne constitue pas à lui seul cette théorie de l’Idée.','Maïmon IV ; DR I, p. 66–67 et IV, p. 221–226'],
 ['Idée',tgKant,'Concept de la raison qui vise l’inconditionné.','Les Idées transcendantales dépassent la détermination d’un objet dans l’expérience possible. Elles orientent la systématisation de la connaissance mais ne permettent pas par elles-mêmes de connaître comme objets l’âme, le monde total ou Dieu.','CRP A327/B383 sqq. ; appendice à la dialectique'],
 ['Idée',tgDR,'Multiplicité problématique réelle et virtuelle.','L’Idée est constituée d’éléments différentiels, de rapports et de singularités ; elle se détermine en elle-même sans être une copie de ses solutions. Deleuze transforme le caractère problématique des Idées kantiennes en fonction génétique.','DR IV, p. 218–230'],
 ['Genèse',tgDR,'Production des déterminations et de l’acte de penser, non récit d’une succession.','Distinguer la détermination idéelle du problème, les conditions intensives et les processus d’individuation/actualisation ; distinguer aussi la genèse de la pensée dans la rencontre. Ces opérations n’ont pas toutes le même statut ni le même ordre chronologique.','DR III–V'],
 ['Facultés',tgKantReading,'Pouvoirs distincts et rapports déterminés selon les régimes critiques.','Sensibilité, imagination, entendement et raison ne sont pas interchangeables. Dans la lecture de Deleuze, les trois Critiques donnent à voir des rapports différents ; la question de la genèse de leur accord apparaît notamment dans le jugement esthétique.','La philosophie critique de Kant, architecture des trois Critiques'],
 ['Facultés',tgDR,'Exercice singulier des facultés au-delà de leur accord de récognition.','Une rencontre force une faculté à son exercice propre, communiquant une violence à d’autres. L’accord discordant ne fait pas de la raison ou de l’entendement infini une faculté qui coordonne le tout d’avance.','DR III et IV, p. 249–250'],
 ['Accord discordant',tgDR,'Communication entre les exercices hétérogènes des facultés.','Le signe rencontré force à sentir, à se souvenir ou à penser ce qui ne peut être reconnu sur le modèle d’un objet commun. Discordance n’est ni dispersion arbitraire ni rejet de la connaissance ordinaire.','DR III ; IV, p. 249–250']
];
for(const [term,regime,hook,definition,sources] of tgGlossRecords){
 if(!GLOSS[term])GLOSS[term]={hook,definition,steps:[],connections:[],guardrail:'Ne pas transférer une définition d’un auteur à l’autre sans examiner sa fonction.',sources};
 const old=GLOSS_CONTEXTS[term]?.[regime];
 // Preserve extensive local readings. Where a local entry exists, add only a distinct clarification.
 if(old){
  if(term==='Accord discordant')continue;
  const joined=old.definition?.includes(definition)?old.definition:[old.definition,definition].filter(Boolean).join(' ');
  addGlossContext(term,regime,{...old,hook:old.hook||hook,definition:joined,sources:[old.sources,sources].filter(Boolean).join(' · ')});
 }else addGlossContext(term,regime,{hook,definition,sources});
}
const tgGeneral={
 'Transcendantal':['Interroger les conditions de droit d’une expérience ou d’une connaissance.','Chez Kant, l’enquête transcendantale examine les conditions a priori de la connaissance des objets de l’expérience possible. Maïmon met à l’épreuve la légitimité et le fait de cette expérience ; Deleuze transforme la question en exigence de genèse du réel. Ces opérations ne se confondent pas avec le transcendant, qui désigne ce qui prétend outrepasser un domaine ou son immanence.'],
 'Quid juris':['Question du droit ou de la légitimité.','Chez Kant, distinguer la légitimité objective des catégories du fait de leur possession. Chez Maïmon, examiner également si leur rapport au contenu sensible est intelligible génétiquement.'],
 'Quid facti':['Question du fait, distincte de celle du droit.','Chez Kant, la distinction juridique structure la déduction des concepts purs ; chez Maïmon, le fait même de l’expérience nécessaire est soumis à examen. Ne pas donner à ces deux emplois exactement le même sens.'],
 'Donné':['Ce qui se présente à la sensibilité ou à la pensée, dont le statut dépend du régime philosophique.','Kant distingue réceptivité et synthèse ; Maïmon interroge la formation inconnue du donné ; Deleuze recherche les conditions génétiques de ce qui apparaît.'],
 'Déterminable':['Ce qui peut recevoir ou entrer dans une détermination, selon un rapport précis.','Chez Maïmon, le déterminable peut être pensé indépendamment de sa détermination dans une synthèse asymétrique. Chez Deleuze, la déterminabilité des éléments différentiels est un moment de l’Idée distinct de la détermination réciproque et complète.'],
 'Détermination':['Ce qui confère une relation ou un contenu déterminé à ce qui est à penser.','Il faut préciser le régime : dépendance asymétrique chez Maïmon, déterminations différentielles et singularités dans DR, déterminations temporelles selon une règle chez Kant.'],
 'Détermination réciproque':['Détermination mutuelle dans une relation.','Le rapport différentiel permet de déterminer les termes relativement les uns aux autres. Le principe maïmonien de déterminabilité asymétrique ne se réduit pas à cette opération ; Deleuze distingue encore réciprocité et détermination complète du problème.'],
 'Genèse transcendantale':['Recherche des opérations déterminantes à l’intérieur des conditions du réel.','Maïmon recherche l’intelligibilité de la production de l’intuition. Deleuze transforme cette exigence en genèse problématique et intensive du réel et de la pensée, sans recours à un entendement infini. La genèse n’est pas une simple succession chronologique de faits.']
};
for(const [term,[hook,definition]] of Object.entries(tgGeneral)){const g=GLOSS[term];g.hook=hook;g.definition=definition;}
const tgStageData=[
 {id:'a0-section-2',title:'Kant — De la succession à l’expérience objective',summary:'Distinguer les conditions d’un jugement objectif de l’explication de tel événement singulier.',acquis:'La légitimité des catégories ne se réduit pas à une habitude.',body:[
 'Tu filmes un bateau qui descend un cours d’eau. Les prises de vue peuvent être montrées dans n’importe quel ordre au montage ; mais pour connaître son déplacement objectif, il faut déterminer l’ordre de ses positions. Kant utilise lui-même le déplacement d’un bateau pour distinguer la succession des perceptions d’une succession dans l’objet. Une série d’images est insuffisante pour décider à elle seule de cette différence.',
 'La catégorie de causalité n’est donc pas un contenu visible parmi les images : elle règle la liaison objective de leurs déterminations temporelles. Le schématisme n’est pas un simple pont extérieur ; il rend précisément possible l’application des concepts purs aux phénomènes par des déterminations du temps. Cela donne à Kant une théorie des synthèses et de l’objectivité, et non seulement un catalogue de formes.',
 'Reste pourtant à distinguer la règle générale de l’expérience et la loi qui détermine cette succession singulière. La déduction des catégories ne fournit pas la connaissance empirique du courant, du vent ou du moteur du bateau. Maïmon s’installe dans ce problème, en demandant à la fois le droit et le fait de l’expérience objective.'
 ],terms:[['Quid juris',tgKant],['Quid facti',tgKant],['Schématisme',tgKant],['Catégorie',tgKant]],ref:'kant',detail:'Deux questions à ne pas confondre',rows:[['Droit','Comment la liaison catégoriale vaut-elle pour les phénomènes ?'],['Connaissance particulière','Quelle loi et quelles conditions déterminent ce déplacement effectif ?'],['Fait chez Maïmon','Est-il établi que nous connaissons effectivement cette nécessité ?']],q:'La seule observation de l’ordre des images suffit-elle à établir la loi du déplacement ?',a:'Non. L’ordre objectif et sa liaison sous une règle ne s’identifient ni à la succession subjective des images ni à la découverte d’une loi particulière.'},
 {id:'a0-section-3',title:'Maïmon — La règle doit rendre raison du donné',summary:'Le double problème de droit et de fait conduit au modèle différentiel, sans supprimer la finitude.',acquis:'Les rapports déterminants ne ressemblent pas à la représentation achevée.',body:[
 'Le problème devient plus aigu si l’on suppose que sensibilité et entendement ont des sources irréductiblement distinctes. Comment une règle de l’entendement peut-elle expliquer une intuition dont le contenu lui serait extérieur ? Maïmon recherche une intelligibilité commune au donné et à sa détermination. Il définit le donné par l’ignorance où nous sommes de son mode de formation.',
 'Une courbe peut être visible sans que nous connaissions la règle qui l’engendre. Le modèle différentiel de Maïmon s’intéresse aux rapports des éléments de l’intuition plutôt qu’à une décomposition en petites perceptions. Une définition réelle exprime une règle de construction ; mais ce modèle n’établit pas à lui seul la genèse de toutes les qualités sensibles ni une loi empirique particulière.',
 'La déterminabilité chez Maïmon désigne aussi un rapport asymétrique : une ligne peut être pensée indépendamment de sa rectitude, mais la rectitude d’une ligne dépend d’elle. Cela se distingue de la réciprocité d’un rapport différentiel. La connaissance intégrale reste l’idéal d’un entendement infini, et l’objection sceptique demeure pour le sujet fini. Deleuze conservera la recherche des rapports déterminants tout en refusant de fonder la genèse sur cet entendement supérieur.'
 ],terms:[['Donné',maimonContext],['Principe de déterminabilité',maimonContext],['Rapport différentiel',maimonContext],['Entendement infini',maimonContext]],ref:'maimon',detail:'Trois distinctions dans la recherche de la genèse',rows:[['Déterminabilité asymétrique','Ligne et rectitude : un terme dépend de l’autre.'],['Rapport différentiel','Des éléments sont déterminés dans leur relation.'],['Complétude idéale','La connaissance intégrale du donné ne résulte pas de la seule formulation de la règle.']],q:'Le fait de connaître une construction mathématique permet-il de déduire toutes nos perceptions ?',a:'Non. Le modèle de genèse et la connaissance effective des déterminations empiriques doivent être distingués.'},
 {id:'a0-section-4',title:'Bergson — La condition ne ressemble pas à son produit',summary:'La réalité virtuelle et la différence de nature écartent le modèle d’une reproduction du possible.',acquis:'L’actualisation est différenciation, non reconnaissance d’une forme préexistante.',body:[
 'L’intuition bergsonienne ne se contente pas de chercher une cause derrière ce que l’on voit. Elle remonte du mixte de l’expérience aux tendances qui le composent, par exemple la perception et la mémoire. Il s’agit de distinguer des différences de nature que la comparaison des résultats tout faits tend à ramener à des différences de degré.',
 'Le passé pur de Bergson n’existe pas comme une petite image présente mise en réserve ; son actualisation en souvenir constitue une détermination nouvelle dans le présent. Deleuze trouve dans cette lecture la possibilité de penser un réel virtuel dont le mode d’existence diffère de celui de ses actualisations.',
 'Maïmon et Bergson ne forment pas une chaîne historique linéaire : leurs problèmes sont distincts. C’est leur rencontre dans la construction de Deleuze qui permet de tenir ensemble l’exigence de détermination interne et l’idée que l’actualisation ne reproduit pas une forme déjà donnée.'
 ],terms:[['Virtuel','Le Bergsonisme'],['Actualisation','Le Bergsonisme'],['Intuition','Le Bergsonisme']],ref:'bergson',detail:'Le passage du possible au virtuel',rows:[['Possible / réalisation','L’objet réalisé possède la forme du possible représenté.'],['Virtuel / actualisation','Les conditions se différencient ; le produit n’est pas leur copie.'],['Limite de la comparaison','Le virtuel bergsonien et les rapports différentiels de Maïmon ne sont pas identiques.']],q:'Un souvenir actuel est-il exactement l’image déjà stockée d’une perception passée ?',a:'Selon la reconstruction bergsonienne, non : il résulte de l’actualisation d’un passé virtuel dans une situation présente.'},
 {id:'a0-section-5',title:'Deleuze — De la rencontre à la genèse du sensible',summary:'Distinguer genèse de la pensée, détermination idéelle et individuation intensive.',acquis:'L’empirisme transcendantal cherche des conditions singulières du réel.',body:[
 'Différence et répétition ne se limite pas à remplacer les catégories kantiennes par des équations. Le chapitre III demande ce qui fait réellement penser : une rencontre qui déjoue la récognition ordinaire force les facultés à exercer ce qui leur est propre. Le sens commun et l’identité de l’objet reconnu ne sont donc pas le modèle suffisant de la genèse de l’acte de penser.',
 'Le chapitre IV reconstruit l’Idée comme multiplicité. Les éléments différentiels, indéterminés pris isolément, se déterminent réciproquement dans des rapports ; la distribution des singularités donne une détermination complète du problème. Lautman aide à préciser pourquoi un problème ne se confond pas avec ses solutions, et Maïmon pourquoi les rapports ne doivent pas être extérieurs à des termes déjà formés.',
 'Le chapitre V distingue cette détermination virtuelle du rôle des différences d’intensité : l’individuation et les dynamismes spatio-temporels conditionnent l’actualisation de l’Idée. Les qualités et étendues produites ne ressemblent pas aux conditions qui les engendrent. Simondon fournit une ressource pour penser les tensions préindividuelles et l’individu comme résultat, sans que les deux théories de l’individuation soient identiques.',
 'Ces trois mouvements sont complémentaires, mais ils ne décrivent pas trois étapes chronologiques d’un même calcul. C’est pourquoi l’empirisme transcendantal n’est ni un empirisme psychologique, ni la fiction d’un entendement infini, ni la simple application d’un modèle mathématique aux phénomènes.'
 ],terms:[['Empirisme transcendantal',tgDR],['Détermination réciproque',tgDR],['Détermination complète',tgDR],['Facultés',tgDR],['Intensité',tgDR]],ref:'dr',detail:'Trois problèmes génétiques qui ne se confondent pas',rows:[['DR III','Qu’est-ce qui engendre la pensée ? Rencontre, signe et exercice discordant.'],['DR IV','Qu’est-ce qui détermine le problème ? Éléments, rapports différentiels, singularités.'],['DR V','Qu’est-ce qui préside à l’actualisation ? Intensités, dynamismes, individuation.'],['Garde-fou','Le virtuel complètement déterminé n’est pas un objet déjà actualisé.']],q:'Un problème complètement déterminé contient-il sa solution actuelle comme une image en miniature ?',a:'Non. Les rapports et singularités déterminent le problème ; l’actualisation suppose des conditions intensives et des processus qui produisent des termes d’un autre régime.'}
];
const tgRoutes={
 'route-transc-genesis':{id:'a0-tg-map',title:'Condition transcendantale → genèse',summary:'Quatre moments distincts : conditions de droit, détermination du donné, différenciation et genèse de la pensée et du sensible.'},
 'route-subject':{id:'a0-tg-subject',title:'Sujet → impersonnel / préindividuel',summary:'Distinguer sujet de connaissance, sujet fini, champ impersonnel et individuation.'},
 'route-difference':{id:'a0-tg-difference',title:'Représentation → différence',summary:'Distinguer différence conceptuelle, rapport différentiel et intensité.'},
 'route-image-thought':{id:'a0-tg-thought',title:'Image de la pensée',summary:'Le passage du modèle de la récognition à la genèse de l’acte de penser.'},
 'interlude-emp-rat':{id:'a0-tg-emp',title:'Empirisme ↔ rationalisme',summary:'Pourquoi Maïmon maintient une exigence rationaliste et un doute empirique, et pourquoi Deleuze est empiriste transcendantal.'},
 'interlude-struct':{id:'a0-tg-struct',title:'Structuralisme',summary:'Distinguer rapports structuraux, détermination du problème et actualisation.'}
};
const tgDest={
 kant:['author-kant','a0-maimon-x-kant','Kant · le défi de Maïmon','Les questions de légitimité et de fait.'],
 kantwork:['work-kant','a0-tg-x-kantwork','La philosophie critique de Kant · le droit et les facultés','Le rapport entre déduction, schématisme et genèse de l’accord.'],
 hume:['author-hume','a0-maimon-x-hume','Hume · nécessité et succession','Ce que la répétition de perceptions ne suffit pas à établir.'],
 maimon:['author-maimon','a0-maimon-question','Maïmon · la double question','Le droit et le fait de la connaissance, puis la genèse du donné.'],
 md:['author-maimon','a0-maimon-differential','Maïmon · les différentielles','Le modèle de rapport et sa limite empirique.'],
 mi:['author-maimon','a0-maimon-overview','Maïmon · le donné et l’entendement infini','La tension entre rationalisme et scepticisme.'],
 bergson:['work-bergson','a0-course-five','Le Bergsonisme · actualisation et création','Les divergences et les conditions du nouveau.'],
 dr3:['work-dr','a0-tg-x-dr3','Différence et répétition III · la rencontre','Genèse des actes de pensée et critique de la récognition.'],
 dr4:['work-dr','a0-maimon-x-dr4','Différence et répétition IV · la triple genèse','Déterminabilité, rapports, singularités.'],
 dr5:['work-dr','a0-tg-x-dr5','Différence et répétition V · l’intensité','La condition intensive ne se confond pas avec le rapport différentiel.'],
 lautman:['author-lautman','a0-maimon-x-lautman','Lautman · structure et genèse','Différence entre problème dialectique et détermination de l’intuition.'],
 simondon:['author-simondon','a0-tg-x-simondon','Simondon · individuation','Distinguer le champ préindividuel et le virtuel deleuzien.']
};
for(const [r,{id,title,summary}] of Object.entries(tgRoutes))tgDest[r]=[r,id,title,summary];
function tgTerms(terms){return '<div class="a0-gloss-terms" aria-label="Notions dans ce régime">'+terms.filter(([name,regime])=>getConceptRecord(name).regimes[regime]).map(([name,regime])=>button(name,'data-a0-local-term="'+e(name)+'" data-a0-context-regime="'+e(regime)+'"','a0-gloss-term')).join('')+'</div>'}
function tgLinks(keys){return '<div class="a0-wh-links">'+keys.map(k=>{const [r,id,t,desc]=tgDest[k];return button(t,'data-a0-tg-dest="'+e(r)+'" data-a0-tg-focus="'+e(id)+'" data-a0-tg-summary="'+e(desc)+'"','a0-index-question')}).join('')+'</div>'}
function tgDeep(parent,id,title,paras,refs,links,terms=[]){
 if(!parent)return null;
 const d=document.createElement('details');d.id=id;d.dataset.tgNote='';d.className='a0-wh-comparison';d.innerHTML='<summary>'+e(title)+'</summary><div class="bodytext a0-course-body">'+paras.map(t=>'<p>'+e(t)+'</p>').join('')+tgTerms(terms)+'<p class="source-note">'+refs.map(k=>tgSources[k]).join(' · ')+'</p>'+tgLinks(links)+'</div>';parent.append(d);return d;
}
function tgAnnex(c,r){
 const original=[...c.children],nav=original.find(n=>n.matches('nav.entity-pager'));
 const annex=document.createElement('details');annex.id='a0-tg-annexes';annex.className='a0-annexes';annex.innerHTML='<summary>Annexes</summary>';
 const families=new Map();
 function family(name){if(!families.has(name)){const f=document.createElement('details');f.className='a0-annex-family';f.innerHTML='<summary>'+e(name)+'</summary>';families.set(name,f);annex.append(f)}return families.get(name)}
 const kept=original.filter(n=>{
  if(!n.matches('section,article,.section-card')||n.matches('.route-stage,.a0-reader-hero'))return false;
  const title=norm(text(n.querySelector('h2,h3,h4')));
  return n.id==='a1-proust-territory'||!!appendixGroup(n)||/^raccord(s)? (avec|dans|spinoza|a |du |sur )/.test(title)||!!(nav&&original.indexOf(n)>original.indexOf(nav));
 });
 for(const n of kept){
  const title=text(n.querySelector('h2,h3,h4'));
  const otherFamilies={arch:'L’Archéologie du savoir',mas:'Présentation de Sacher-Masoch',sim:'Simondon',bacon:'Francis Bacon. Logique de la sensation',stoa:'Les Stoïciens',marx:'Karl Marx'};
  const name=n.id==='a1-proust-territory'?'Proust et les signes':/^Raccord/i.test(title)&&!/^Raccords dans l’Atlas/.test(title)?'Raccords entre dossiers':otherFamilies[n.id.split('-')[1]]||annexFamily(n);
  const d=document.createElement('details');d.className='a0-annex-item';d.innerHTML='<summary><span class="a0-annex-item-title">'+e(title||'Passage conservé')+'</span></summary>';
  n.removeAttribute('data-a0-section');n.classList.add('a0-annex-section');d.append(n);family(name).append(d);
 }
 c.append(annex);if(nav)c.append(nav);
 return {annex,family};
}
const tgSide=[
 {route:'route-subject',id:'a0-tg-subject',title:'De l’unité de conscience à l’individuation',at:'a0-section-6',body:[
 'Hume demande comment se constitue un sujet dans le donné ; Kant établit le rôle de l’unité de l’aperception dans la possibilité d’une connaissance objective. Ces problèmes ne s’annulent pas l’un l’autre : ils n’accordent pas le même statut au sujet. Maïmon introduit une difficulté supplémentaire. Le moi unifie ses représentations, mais cette unité relative n’établit pas à elle seule une substance connue comme immuable (Essai X).',
 'Chez Deleuze, la genèse de la pensée ne repose pas sur une récognition préalable ni sur l’entendement infini de Maïmon. La théorie des singularités impersonnelles de Logique du sens et la théorie de l’individuation dans DR V ouvrent un autre plan. Simondon invite à penser la résolution des tensions d’un champ préindividuel ; il ne s’agit pas de remplacer le sujet kantien par une substance impersonnelle, mais de rendre compte de la formation d’individus et de milieux. L’impersonnel ne signifie donc ni indistinction ni disparition de toute subjectivité.'
 ],refs:['maimon','dr','simondon'],links:['route-transc-genesis','maimon','mi','simondon','dr5'],terms:[['Facultés',tgDR],['Entendement infini',tgDR]]},
 {route:'route-difference',id:'a0-tg-difference',title:'De la différence représentée à la relation déterminante',at:'a0-section-6',body:[
 'Dans le régime représentatif, une différence peut servir à distinguer des objets sous un concept commun. Kant ne réduit pas toute connaissance à ce classement : il examine la synthèse et la diversité sensible. Maïmon interroge la constitution de ce qui est ainsi déterminé, en recherchant des rapports différentiels plutôt que des termes donnés indépendamment les uns des autres.',
 'Deleuze pousse plus loin la critique de la primauté de l’identité. Le rapport virtuel se détermine en lui-même ; l’intensité joue un rôle dans l’actualisation, produisant qualités et étendues qui présentent des différences mesurables ou représentables. Il faut donc distinguer la différence entre objets déjà constitués, le problème différentiel et l’inégalité intensive. Passer de l’un à l’autre ne signifie pas que toute différence quantitative observable est un rapport différentiel virtuel.'
 ],refs:['maimon','dr'],links:['route-transc-genesis','md','dr4','dr5','interlude-struct'],terms:[['Différence',maimonContext],['Rapport différentiel',tgDR],['Intensité',tgDR]]},
 {route:'route-image-thought',id:'a0-tg-thought',title:'Pourquoi reconnaître n’explique pas encore la pensée',at:'a0-section-5',body:[
 'Le désaccord entre les facultés ne commence pas tout simplement avec Deleuze : sa lecture de la troisième Critique de Kant a déjà posé la question de la genèse de l’accord libre entre imagination et entendement. Il ne faut donc pas rabattre tout Kant sur le sens commun logique ni lui attribuer directement les huit postulats de l’image dogmatique de la pensée.',
 'Maïmon demande une genèse intelligible du donné mais conserve l’horizon de l’entendement infini. DR III et IV relancent le problème autrement : une rencontre sensible force les facultés à un exercice propre, sans garantie d’un objet commun déjà reconnu et sans se placer du point de vue d’un esprit supérieur. L’exercice discordant ne déprécie pas la reconnaissance quotidienne ; il en refuse le statut de modèle suffisant de la genèse de la pensée.'
 ],refs:['dr','voss'],links:['route-transc-genesis','kantwork','mi','dr3'],terms:[['Sens commun',tgKantReading],['Facultés',tgDR],['Accord discordant',tgDR]]},
 {route:'interlude-emp-rat',id:'a0-tg-emp',title:'Maïmon : pourquoi rationalisme et scepticisme coexistent',at:'a0-section-4',body:[
 'L’alternative entre l’empirisme comme inventaire des faits et le rationalisme comme déduction de vérités est trop simple. Hume interroge la formation des croyances et l’écart entre conjonction et nécessité ; Kant cherche une légitimité de droit des synthèses objectives. Maïmon revendique des rapports intelligibles, mais doute que notre connaissance finie atteigne effectivement la nécessité recherchée. Son rationalisme ne supprime pas le scepticisme : il en rend le problème plus exigeant.',
 'Deleuze nomme empirisme transcendantal une recherche des conditions de l’expérience réelle. La rencontre, l’Idée-problème et les intensités ne sont ni des perceptions élémentaires accumulées ni les déductions d’un entendement infini. Le terme empirisme n’efface donc pas l’ambition transcendantale ; il signale un déplacement du problème, non un compromis entre deux écoles.'
 ],refs:['hume','maimon','dr','voss'],links:['route-transc-genesis','hume','maimon','mi','dr3'],terms:[['Quid facti',maimonContext],['Empirisme transcendantal',tgDR]]},
 {route:'interlude-struct',id:'a0-tg-struct',title:'La structure peut être génétique sans devenir un mécanisme unique',at:'a0-section-4',body:[
 'Dans une structure relationnelle, les termes tirent certaines déterminations de leur place et de leurs relations. Maïmon permet de remonter à une question distincte : comment des éléments non donnés comme intuitions finies peuvent-ils entrer dans des rapports intelligibles ? Lautman examine comment les problèmes dialectiques trouvent leur réalisation dans les théories mathématiques. Ces rapprochements explicitent plusieurs usages de la genèse, non une filiation historique directe avec le structuralisme.',
 'Chez Deleuze, la structure virtuelle de l’Idée comprend des rapports différentiels et des singularités. Leur détermination complète ne correspond pas à un inventaire de positions fixes ni à l’existence des individus actuels. Il faut un autre niveau d’explication — les intensités, les dynamismes et l’individuation — pour rendre compte des solutions et des formes produites. Une théorie de la structure ne suffit donc pas en elle-même à rendre raison de l’actualisation.'
 ],refs:['maimon','lautman','dr'],links:['route-transc-genesis','md','lautman','dr4','dr5','route-difference'],terms:[['Rapport différentiel',tgDR],['Détermination complète',tgDR],['Actualisation',tgDR]]}
];
function installTg(c,r){
 const rec=tgRoutes[r];
 if(rec){
  // setToc has already assigned all historical generated section IDs.
  // Move original nodes, not copies: links, anchors, tables and actions survive.
  const {annex,family}=tgAnnex(c,r);
  if(r==='route-transc-genesis'){
   const hero=c.querySelector('.route-intro');if(hero){hero.querySelector('p').textContent='De la validité de l’expérience possible à la genèse de l’expérience réelle : pourquoi Deleuze reprend et transforme la question de Kant.'}
   const panel=document.createElement('section');panel.id='a0-tg-map';panel.className='section-card a0-course-section';panel.innerHTML='<h3>Parcours de lecture</h3><div class="bodytext a0-course-body"><p>Les quatre moments de cette route ne sont pas quatre doctrines identiques : Maïmon interroge la détermination du donné, Bergson la différenciation du virtuel, et Deleuze reprend ces deux exigences dans un projet propre.</p></div><details id="a0-tg-map-fold" class="a0-map-shell"><summary>Carte du parcours</summary><div class="section-card">'+whTable(['Moment','Problème','Acquis'],tgStageData.map(ch=>[button(ch.title,'data-a0-reader-preview="tg" data-a0-course-target="'+ch.id+'" data-a0-preview-summary="'+e(ch.summary)+'"','a0-map-title'),ch.summary,ch.acquis]))+'</div></details><details id="a0-tg-gloss"><summary>Les notions dans leur contexte</summary><div class="bodytext">'+tgStageData.map(ch=>'<section class="a0-gloss-group"><h4>'+e(ch.title.split(' — ')[0])+'</h4>'+tgTerms(ch.terms)+'</section>').join('')+'</div></details>';
   hero?.after(panel);
   const archive=family('Versions antérieures du parcours');
   const stageLinks=[['kant','kantwork','hume'],['maimon','md','mi'],['bergson'],['dr3','dr4','dr5','lautman','simondon']];
   for(const [i,ch] of tgStageData.entries()){
    const n=c.querySelector('#'+ch.id), card=n?.querySelector('.stage-card');if(!card)continue;
    const h=card.querySelector('h3');if(h)h.textContent=ch.title;
    const prior=document.createElement('details');prior.id='a0-tg-archive-'+i;prior.className='a0-annex-item';prior.innerHTML='<summary>'+e(ch.title.split(' — ')[0]+' · rédaction antérieure')+'</summary>';
    card.querySelectorAll(':scope > .route-short,:scope > .route-rich').forEach(x=>prior.append(x));archive.append(prior);
    const content=document.createElement('div');content.className='bodytext a0-course-body';content.dataset.tgStage='';content.innerHTML=ch.body.map(p=>'<p>'+e(p)+'</p>').join('')+tgTerms(ch.terms)+'<p class="source-note">'+tgSources[ch.ref]+'</p>';
    const after=card.querySelector(':scope > .stage-ref:last-of-type')||card.querySelector(':scope > .stage-ref');if(after)after.before(content);else card.append(content);
    const deep=document.createElement('details');deep.id='a0-tg-deep-'+i;deep.className='a0-inline-chapter';deep.innerHTML='<summary><h4>'+e(ch.detail)+'</h4></summary><div class="bodytext a0-course-body">'+whTable(['Distinction','Portée'],ch.rows.map(row=>[e(row[0]),row[1]]))+'<details id="a0-tg-exercise-'+i+'"><summary>Question de travail</summary><p>'+e(ch.q)+'</p><details><summary>Correction</summary><p>'+e(ch.a)+'</p></details></details></div>';
    card.append(deep);card.insertAdjacentHTML('beforeend',tgLinks(stageLinks[i]));n.dataset.a0CourseSection='tg-'+i;
   }
   const closing=c.querySelector('.route-closing');if(closing)closing.querySelector('p').textContent='Le geste transcendantal ne disparaît pas : il est transformé. Le problème est maintenant de comprendre les rapports qui déterminent les conditions, et la manière dont des déterminations singulières s’actualisent. La genèse du sensible et la genèse de la pensée sont deux problèmes articulés, non une même formule.';
   const continuation=document.createElement('section');continuation.id='a0-tg-continuations';continuation.className='section-card a0-course-section';continuation.innerHTML='<h3>Les prolongements du parcours</h3><div class="bodytext a0-course-body"><p>Ces cinq dossiers reprennent chacun une conséquence distincte. Leurs titres indiquent la question étudiée avant le passage vers le dossier correspondant.</p></div>'+tgLinks(['route-subject','route-difference','route-image-thought','interlude-emp-rat','interlude-struct']);
   annex.before(continuation);
   const source=document.createElement('details');source.id='a0-tg-sources';source.className='a0-annex-family';source.innerHTML='<summary>Sources et état de lecture</summary><div class="bodytext"><p>'+tgSources.kant+'</p><p>'+tgSources.maimon+'</p><p>'+tgSources.dr+'</p><p>'+tgSources.voss+'</p><p>La V11.12 constitue une synthèse éditoriale appuyée sur les lectures antérieures et les passages kantiens de la déduction, du schématisme et de la seconde analogie, consultés en traduction. Elle n’est pas une nouvelle collation intégrale des œuvres ; les limites de lecture de chaque dossier demeurent explicites. Les exemples filmiques et les tableaux sont des reconstructions pédagogiques.</p></div>';annex.prepend(source);
  }else{
   const side=tgSide.find(x=>x.route===r);
   if(side){
    const sec=document.createElement('section');sec.id=side.id;sec.className='section-card a0-course-section';sec.dataset.tgSide='';sec.innerHTML='<h3>'+e(side.title)+'</h3><div class="bodytext a0-course-body">'+side.body.map(p=>'<p>'+e(p)+'</p>').join('')+tgTerms(side.terms)+'<p class="source-note">'+side.refs.map(k=>tgSources[k]).join(' · ')+'</p>'+tgLinks(side.links)+'</div>';
    const at=c.querySelector('#'+side.at);if(at&&!at.closest('.a0-annexes'))at.after(sec);else annex.before(sec);
   }
  }
  // Old numbering is retained; the sommaire only contains the main reading.
  categorize(c);setToc();
 }
 if(r==='author-kant')tgDeep(c.querySelector('#a0-maimon-x-kant'),'a0-tg-x-kant','Le parcours Kant–Maïmon–Deleuze',[],['kant','maimon'],['route-transc-genesis']);
 if(r==='work-kant')tgDeep(c.querySelector('#a0-section-9'),'a0-tg-x-kantwork','De la déduction et du schématisme à la genèse de l’accord',[
  'La Critique de la raison pure légitime la portée des catégories pour l’expérience possible ; le schématisme en expose la médiation temporelle. La troisième Critique, dans la lecture de Deleuze, aborde aussi la genèse du libre accord de l’imagination et de l’entendement : il serait donc erroné d’attribuer à Kant une absence pure et simple de tout problème génétique.'
 ],['kant','voss'],['route-transc-genesis','route-image-thought'],[['Transcendantal',tgKant],['Schématisme',tgKant]]);
 if(r==='author-maimon'){
  const p=c.querySelector('#a0-maimon-parcours');if(p)p.insertAdjacentHTML('beforeend',tgLinks(['route-transc-genesis','interlude-emp-rat']));
 }
 if(r==='work-dr'){
  tgDeep(c.querySelector('#a1-dr-three'),'a0-tg-x-dr3','Le problème transcendantal de la rencontre',[
   'La récognition ne rend pas raison du commencement de la pensée. La critique du décalque des conditions sur les faits reconnus conduit à l’exercice propre et discordant des facultés. Le passage au chapitre IV ne remplace pas cette question par une équation ; il approfondit le statut du problématique.'
  ],['dr','voss'],['route-transc-genesis','route-image-thought'],[['Empirisme transcendantal',tgDR],['Accord discordant',tgDR]]);
  tgDeep(c.querySelector('#a1-dr-five'),'a0-tg-x-dr5','L’intensité n’est pas le rapport différentiel virtuel',[
   'L’Idée détermine le problème dans les rapports et singularités ; l’intensité préside aux processus d’individuation et d’actualisation. Une genèse des qualités et des étendues ne s’explique donc ni par la seule structure virtuelle ni par leur comparaison représentative.'
  ],['dr','simondon'],['route-transc-genesis','route-difference','route-subject','interlude-struct'],[['Intensité',tgDR],['Détermination complète',tgDR]]);
 }
 if(r==='author-simondon'){
  const p=[...c.children].find(n=>/^\d+\.\s*.*[Ii]ndividuation/.test(text(n.querySelector('h3'))))||[...c.children].find(n=>n.matches('section.section-card')&&!n.matches('.a0-reader-hero'));
  tgDeep(p,'a0-tg-x-simondon','Du préindividuel à la genèse deleuzienne',[
   'La relation individu–milieu et le champ métastable font comprendre que l’individuation ne se déduit pas de l’individu achevé. Deleuze rapproche l’individuation de l’actualisation des Idées tout en maintenant un statut propre aux rapports virtuels et à l’intensité. Préindividuel et virtuel ne désignent donc pas deux noms rigoureusement synonymes.'
  ],['simondon','dr'],['route-transc-genesis','route-subject','dr5']);
 }
}

function decorateReader(r){
 const c=main();if(!c)return;
 const hero=c.querySelector(':scope > .page-intro,:scope > .work-hero,:scope > .author-hero,:scope > .concept-hero');
 if(hero)hero.classList.add('a0-reader-hero');
 c.querySelectorAll('.a1-reading-stops,.a1kant-view,.a1hume-view').forEach(x=>x.hidden=true);
 const map=c.querySelector(':scope > .a1matrix-card');
 if(map){const heading=map.querySelector('h3');if(heading)heading.textContent='Carte-mère';const help=map.querySelector('.a1matrix-help');if(help){const wording=text(help);help.textContent=wording.replace('Les renvois § mènent aux sections du guide.','Les titres des lignes mènent aux sections du guide.').replace(' ; le mode vertical conserve les mêmes cellules.','.')}const wrap=document.createElement('details');wrap.className='a0-map-shell';wrap.id='a0-map-shell';wrap.dataset.a0Kind='map';const s=document.createElement('summary');s.textContent='Carte de l’œuvre';wrap.append(s);map.before(wrap);wrap.append(map)}
 arrangeAnnexes(c,r);prepareBergsonPanel(c,r,map);
 c.querySelectorAll('.atlas-internal-note').forEach(n=>{if(n.closest('details'))return;const d=document.createElement('details');d.className='a0-editorial-note';d.innerHTML='<summary>Note éditoriale</summary>';n.before(d);d.append(n)});
 for(const b of c.querySelectorAll('button[data-a1-bergson-target]'))if(text(b)==='Retour au choix de lecture')b.textContent='Retour au parcours de lecture';
 deNoiseTerms(c);if(r==='work-bergson')installBergsonCourse(c,hero);if(r==='author-whitehead')installWhiteheadCourse(c,hero);if(r==='author-peirce')installPeirceCourse(c,hero);if(r==='author-riemann')installRiemannCourse(c,hero);if(r==='author-lautman')installLautmanCourse(c,hero);if(r==='author-maimon')installMaimonCourse(c,hero);categorize(c);setToc();installWhiteheadNetwork(c,r);installPeirceNetwork(c,r);installRiemannNetwork(c,r);installLautmanNetwork(c,r);installMaimonNetwork(c,r);installTg(c,r);decorateTables(c);decorateDetails(c);
 // Give each remaining source anchor a DOM identifier, without changing its destination.
 for(const b of c.querySelectorAll('[data-a1-bergson-target]')){const t=targetBySelector(b.dataset.a1BergsonTarget);if(t&&!t.id)t.id='a0-bergson-target-'+Array.from(c.querySelectorAll('section,details,article,div')).indexOf(t)}
}
function filterList(){
 const q=norm(document.getElementById('a0-search')?.value),tier=document.getElementById('a0-filter')?.value||'';
 let count=0;main().querySelectorAll('[data-a0-filter-text]').forEach(n=>{const show=(!q||n.dataset.a0FilterText.includes(q))&&(!tier||n.dataset.a0Tier===tier);n.hidden=!show;if(show)count++});
 const c=main().querySelector('.a0-count');if(c)c.textContent=count+' dossier'+(count!==1?'s':'');savePosition();
}
function filterGloss(){
 const query=norm(document.getElementById('a0-search')?.value),regime=document.getElementById('a0-filter')?.value||'',letter=state.letter||'';
 const all=Object.keys(GLOSS).filter(n=>n!=='Récognition'||!recognitionAlias(n));
 const exact=all.some(n=>(!regime||glossaryRegimes(n)[regime])&&norm(n).includes(query));
 const filtered=all.filter(n=>{
  if(letter&&!norm(n).startsWith(norm(letter)))return false;
  const regs=glossaryRegimes(n);
  if(regime&&!regs[regime])return false;
  if(!query||norm(n).includes(query))return true;
  if(exact)return false;
  return norm(Object.keys(regs).join(' ')+' '+(GLOSS[n]?.hook||'')+' '+(GLOSS[n]?.definition||'')).includes(query)
 }).sort((a,b)=>{if(query){const score=x=>norm(x)===query?0:norm(x).startsWith(query)?1:2;const d=score(a)-score(b);if(d)return d}return a.localeCompare(b,'fr')});
 const size=40,pages=Math.max(1,Math.ceil(filtered.length/size));glossPage=Math.min(Math.max(glossPage,0),pages-1);
 document.getElementById('a0-gloss-results').innerHTML=filtered.slice(glossPage*size,(glossPage+1)*size).map(n=>'<article class="a0-gloss-entry" data-a0-term="'+e(n)+'"><button type="button" class="a0-term-entry" data-a0-gloss-open="'+e(n)+'"><strong>'+e(n)+'</strong><span>'+e((regime?glossaryRegimes(n)[regime]?.hook:'')||GLOSS[n]?.hook||'')+'</span><span class="a0-term-cue">Consulter →</span></button></article>').join('')||'<p>Aucune entrée ne correspond à cette recherche.</p>';
 document.getElementById('a0-gloss-page').textContent=(glossPage+1)+' / '+pages;
 document.querySelector('[data-a0-page="-1"]').disabled=glossPage===0;
 document.querySelector('[data-a0-page="1"]').disabled=glossPage>=pages-1;
 main().querySelector('.a0-count').textContent=filtered.length+' définition'+(filtered.length!==1?'s':'');
 document.querySelectorAll('[data-a0-letter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a0Letter===letter)));
 savePosition();
}
function definition(name,context='',explicitRegime=''){
 const r=getConceptRecord(name);
 if(!r.hook&&!r.definition&&!Object.keys(r.regimes).length&&!(activeRoute==='work-bergson'&&bergsonLocalGloss.has(name))){navigate('concept/'+encodeURIComponent(name));return}
 const [p]=split(activeRoute);
 const selectedRegime=p==='glossary'?document.getElementById('a0-filter')?.value:'';
 const preferred=[explicitRegime,selectedRegime,...(WORK_GLOSS_CONTEXT[p]||[]),p==='author-kant'?tgKant:'',p==='author-bergson'?'Le Bergsonisme':'',p==='author-whitehead'?whiteheadContext:'',p==='author-peirce'?peirceContext:'',p==='author-riemann'?riemannContext:'',p==='author-lautman'?lautmanContext:'',p==='author-maimon'?maimonContext:'',p==='author-leibniz'?leibContext:'',p==='author-simondon'?'Simondon · ontogenèse et individuation':''].filter(Boolean).find(k=>r.regimes[k]);
 const localDef=p==='work-bergson'?bergsonLocalGloss.get(name):'';
 const first=localDef?{hook:'',definition:localDef,sources:preferred?r.regimes[preferred]?.sources:''}:preferred?r.regimes[preferred]:{hook:r.hook,definition:r.definition,sources:r.sources};
 const ordered=Object.entries(r.regimes).filter(([k])=>k!==preferred);
 const para=x=>'<p>'+e(x||'')+'</p>';
 const local=(localDef||preferred)?'<p class="a0-context-label">Dans '+e(localDef?'Le Bergsonisme':preferred)+'</p>':'<p class="a0-context-label">Définition générale</p>';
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
function onClick(ev){
 const b=ev.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(!b.closest('.a0-app'))return;
 if('a0Menu'in a){closeDialog();openDrawer();return}
 if(a.a0TgDest){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:text(b),summary:a.a0TgSummary,route:a.a0TgDest,target:a.a0TgFocus});return}
 if(a.a0MaimonDest){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:text(b),summary:a.a0MaimonSummary,route:a.a0MaimonDest,target:a.a0MaimonFocus});return}
 if(a.a0LautmanDest){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:text(b),summary:a.a0LautmanSummary,route:a.a0LautmanDest,target:a.a0LautmanFocus});return}
 if(a.a0RiemannDest){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:text(b),summary:a.a0RiemannSummary,route:a.a0RiemannDest,target:a.a0RiemannFocus});return}
 if(a.a0PeirceDest){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:text(b),summary:a.a0PeirceSummary,route:a.a0PeirceDest,target:a.a0PeirceFocus});return}
 if(a.a0WhDest){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:text(b),summary:a.a0WhSummary,route:a.a0WhDest,target:a.a0WhFocus});return}
 if('a0LocalTerm'in a){definition(a.a0LocalTerm,'',a.a0ContextRegime);return}
 if('a0MapAll'in a){const ds=[...main().querySelectorAll('#a0-map-shell details.a1kant-extra')],open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);b.setAttribute('aria-expanded',String(open));b.textContent=open?'Replier les six volets':'Ouvrir les six volets';savePosition();return}
 if('a0Nav'in a){closeDialog();navigate(a.a0Nav);return}
 if('a0Preview'in a||'a0ReaderPreview'in a){ev.preventDefault();ev.stopImmediatePropagation();previewForButton(b);return}
 if('a0ConfirmRoute'in a){const r=a.a0ConfirmRoute,id=a.a0ConfirmTarget;closeDialog();if(r===activeRoute){if(id)reveal(id)}else{pendingJump=id;navigate(r)}return}
 if('a0MapTargets'in a){const ids=JSON.parse(a.a0MapTargets);if(ids.length===1){reveal(ids[0]);return}dialog(text(b),'<p class="a0-destination">'+e(destinationText(activeRoute))+'</p>'+ids.map(id=>button(text(document.getElementById(id)?.querySelector('h2,h3,h4,summary')||document.getElementById(id))||id,'data-a0-jump="'+e(id)+'"','a0-toc-item')).join(''));return}
 if('a0Exit'in a){savePosition();baseGo('home');return}
 if('a0CloseDialog'in a){closeDialog();return}
 if('a0Dialog'in a){dialog('Sommaire · '+titleFor(activeRoute),document.getElementById('a0-toc').innerHTML);return}
 if('a0Return'in a){returnPassage();return}
 if('a0Details'in a){toolDetails(a.a0Details);return}
 if('a0All'in a){const sec=document.getElementById(a.a0All);sec?.querySelectorAll('details').forEach(d=>d.open=a.open==='true');closeDialog();savePosition();return}
 if('a0Close'in a){const d=document.getElementById(a.a0Close);if(d){closeReadingDetail(d)}savePosition();return}
 if('a0CloseCurrent'in a){if(lastDetails){closeReadingDetail(lastDetails)}lastDetails=null;updateProgress();savePosition();return}
 if('a0Compact'in a){const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));main().classList.toggle('a0-compact-list',v);return}
 if('a0Letter'in a){state.letter=a.a0Letter;glossPage=0;filterGloss();return}
 if('a0Page'in a){glossPage+=Number(a.a0Page);filterGloss();document.querySelector('.a0-gloss-tools')?.scrollIntoView();return}
 if('a0GlossOpen'in a){definition(a.a0GlossOpen);return}
 const jump=a.a0Jump||a.a1Anchor||a.a1ReadingTarget;
 if(jump&&document.getElementById(jump)){ev.preventDefault();ev.stopImmediatePropagation();if(b.matches('.a1matrix-back,.a1-reading-back')&&jumpStack.length)returnPassage();else reveal(jump);return}
 const destKey=Object.keys(a).find(k=>/^a1.*Dest$/.test(k)&&a[k.slice(0,-4)+'Focus']);
 if(destKey&&adapted(a[destKey])){const dest=a[destKey],id=a[destKey.slice(0,-4)+'Focus'];ev.preventDefault();ev.stopImmediatePropagation();if(dest===activeRoute)reveal(id);else previewDestination({title:text(b),summary:summaryOf(dest),route:dest,target:id});return}
 if(a.a1BergsonTarget){const t=targetBySelector(a.a1BergsonTarget);if(t?.id){ev.preventDefault();ev.stopImmediatePropagation();reveal(t.id);return}}
 const inline=b.getAttribute('onclick')||'';
 const cross=inline.match(/^\s*go\(['"]([^'"]+)['"]\)\s*;?\s*$/);
 if(cross&&adapted(cross[1])&&cross[1]!==activeRoute&&!cross[1].startsWith('glossary/')){ev.preventDefault();ev.stopImmediatePropagation();previewDestination({title:titleFor(cross[1]),summary:summaryOf(cross[1]),route:cross[1]});return}
 const match=inline.match(/getElementById\(['"]([^'"]+)['"]\)\??\.scrollIntoView/);
 if(match&&document.getElementById(match[1])){ev.preventDefault();ev.stopImmediatePropagation();reveal(match[1]);return}
}
function closeReadingDetail(d){d.open=false;const focus=d.matches('[data-a0-map-in-panel]')?(document.querySelector('[data-a0-preview="map"]')||d.querySelector('summary')):d.querySelector('summary');if(focus){focus.scrollIntoView({block:'start'});focus.focus({preventScroll:true})}}
function updateProgress(){
 const app=document.querySelector('.a0-app');if(!app)return;
 const progress=app.querySelector('.a0-progress');if(progress&&!progress.hidden){const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);const percent=Math.round(Math.max(0,Math.min(1,scrollY/max))*1000)/10;progress.setAttribute('aria-valuenow',String(percent));progress.firstElementChild.style.width=percent+'%'}
 const sections=[...app.querySelectorAll('[data-a0-section]')],highlight=sections.filter(s=>s.getBoundingClientRect().top<=150).at(-1)||sections[0];
 app.querySelectorAll('#a0-toc [data-a0-jump]').forEach(b=>{if(b.dataset.a0Jump===highlight?.id)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});
 const top=app.querySelector('.a0-top').getBoundingClientRect().bottom;const open=[...app.querySelectorAll('#a0-content details[open][data-a0-detail]')].filter(d=>{const rect=d.getBoundingClientRect();return rect.top<top+25&&rect.bottom>top+100});
 lastDetails=open.at(-1)||null;const f=app.querySelector('.a0-bottom-tools');f.hidden=!lastDetails;f.querySelector('button').textContent=lastDetails?.matches('.a0-inline-chapter')?'Fermer le commentaire':'Fermer le volet';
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
 document.querySelector('.a0-app').dataset.tableView='auto';const index=p==='glossary'||types.some(t=>t[0]===p)||activeRoute==='lab';document.querySelector('.a0-progress').hidden=index;if(index)document.querySelector('.a0-toc-toggle').hidden=true;updateReturn();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(pendingJump){const id=pendingJump;pendingJump='';if(!reveal(id,false))window.scrollTo(0,Number(state.y)||0)}else if(state.resumeAnchor&&state.anchor){const id=state.anchor;delete state.resumeAnchor;if(store[activeRoute])delete store[activeRoute].resumeAnchor;persist();reveal(id,false)}else window.scrollTo(0,Number(state.y)||0);updateProgress()}));
}
resolvePageHandler=function(p,arg){
 if(p==='atlas0'){
  const dest=routeFor(baseCurrent()),r=dest==='lab'||adapted(dest)?dest:'lab';
  history.replaceState(history.state,'','#/'+canonical(r));
  return app;
 }
 if(p==='atlas1'||adapted(p+(arg?'/'+encodeURIComponent(arg):'')))return app;
 return baseResolve(p,arg);
};
afterRender=function(p,arg){
 if(document.querySelector('.a0-app')){
  document.body.classList.remove('nav-hidden');
  mounted();
 }else{baseAfter(p,arg);activeRoute='';jumpStack=[];lastDetails=null}
};
document.addEventListener('click',onClick,true);
document.addEventListener('toggle',event=>{if(active()&&event.target.matches?.('details[data-a0-detail]')){updateProgress();savePosition()}},true);
window.addEventListener('scroll',()=>{if(!active()||!document.querySelector('.a0-app'))return;updateProgress();clearTimeout(scrollTimer);scrollTimer=setTimeout(savePosition,130)},{passive:true});
window.addEventListener('resize',()=>{if(active())requestAnimationFrame(updateProgress)},{passive:true});
window.addEventListener('pagehide',()=>{if(active())savePosition()});
window.ATLAS1_V11=Object.freeze({version:'11.12',prototype:false,source:'Atlas 1',sourceMain,route,savePosition});
persist();
if(active()||baseCurrent().startsWith('atlas0'))render();
})();
