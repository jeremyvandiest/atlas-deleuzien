/* Atlas 0 · prototype V11. Read-only adapter for the established Atlas 1 renderers. */
(function(){
'use strict';
if(window.ATLAS0_V11 || typeof PAGE_HANDLERS==='undefined')return;
const baseGo=go,baseCurrent=current,baseAfter=afterRender,baseTerm=openTerm;
const key='atlas0-v11-reading-v2';
const readStore=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}};
let store=readStore(),activeRoute='',jumpStack=[],lastDetails=null,scrollTimer=0,glossPage=0,pendingJump='';
if(!Array.isArray(store.trail))store.trail=store.trail?[store.trail]:[];
// Chapter order changes only in this experimental dossier; old positional bookmarks are incompatible.
if(store.bergsonLayout!==7){const old=store['work-bergson'],valid=old?.anchor&&/^a0-course-(intro|one|two|three|four|five|end)$/.test(old.anchor);delete store['work-bergson'];if(valid)store['work-bergson']={anchor:old.anchor,y:0,open:[],resumeAnchor:true};store.trail=store.trail.filter(t=>t.route!=='work-bergson');store.bergsonLayout=7;persist()}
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
 store[activeRoute]={...previous,y:window.scrollY||0,anchor:section?.id||'',open:[...root.querySelectorAll('details[data-a0-detail][open]')].map(d=>d.dataset.a0Detail),query:root.querySelector('#a0-search')?.value??previous.query??'',letter:state.letter||'',filter:root.querySelector('#a0-filter')?.value||'',page:glossPage};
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
 return '<nav class="a0-categories" aria-label="Catégories">'+categoryNav(r)+'</nav>';
}
function viewTitle(r){const [p,arg]=split(r);return p==='glossary'&&arg?'Glossaire · '+arg:titleFor(r)}
function breadcrumb(r){
 const g=group(r),[p,arg]=split(r);
 return '<nav class="a0-breadcrumb" aria-label="Fil d’Ariane">'+button('Atlas','data-a0-exit','a0-link')+'<span aria-hidden="true">/</span>'+link('lab','Atlas 0')+(g?'<span aria-hidden="true">/</span>'+((p===g&&!arg)?'<span aria-current="page">'+e(groupName(r))+'</span>':link(g,groupName(r))+'<span aria-hidden="true">/</span><span aria-current="page">'+e(titleFor(r))+'</span>'):'')+'</nav>';
}
function lab(){
 return '<div class="a0-lab a0-intro"><h2>Atlas 0</h2><p>Laboratoire V11 · nouvelle architecture de lecture.</p><section class="a0-lab-feature"><h3>'+link('work-bergson','Le Bergsonisme','a0-entry-link')+'</h3><p>Gilles Deleuze · 1966</p></section><div class="a0-lab-grid">'+types.map(([r,n,d])=>'<article><h3>'+link(r,n,'a0-entry-link')+'</h3><p>'+e(d)+'</p></article>').join('')+'</div></div>';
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
 return '<div class="app a0-app" data-a0-route="'+e(r)+'" data-table-view="auto"><header class="a0-top"><div class="a0-top-inner"><button type="button" class="a0-menu" data-a0-menu aria-label="Menu Atlas">☰</button><div class="a0-brand-context"><button type="button" class="a0-brand" data-a0-nav="lab"><img src="./atlas-bull.svg" alt="" width="28" height="28"><span>Atlas 0</span></button><span class="a0-active-title" aria-live="polite">'+e(r==='lab'?'Laboratoire V11':viewTitle(r))+'</span></div>'+button('Sommaire','data-a0-dialog="toc"','a0-top-button a0-toc-toggle')+'</div><div class="a0-returnbar" hidden><button type="button" data-a0-return>← Revenir au passage</button></div><div class="a0-progress" hidden role="progressbar" aria-label="Position dans le dossier" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div></header><div class="a0-layout"><aside class="a0-sidebar" hidden><div class="a0-side-toc"><p class="a0-side-title">Sommaire</p><nav id="a0-toc" aria-label="Sommaire du dossier"></nav></div></aside><main class="main a0-main">'+breadcrumb(r)+'<div id="a0-content">'+body+'</div></main></div><dialog class="a0-dialog" id="a0-dialog" aria-labelledby="a0-dialog-title"><div class="a0-dialog-header"><h2 id="a0-dialog-title"></h2><button type="button" aria-label="Fermer le panneau" data-a0-close-dialog>×</button></div><div id="a0-dialog-body"></div></dialog><div class="a0-bottom-tools" hidden><button type="button" data-a0-close-current>Fermer le volet</button></div></div>';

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
 const inlineChapter=dest.querySelector(':scope > .a0-inline-chapter');if(inlineChapter)inlineChapter.open=true;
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
 if(jumpStack.length){const pos=jumpStack.pop();if(activeRoute==='work-bergson'&&pos.open){const ids=new Set(pos.open);main().querySelectorAll('details').forEach(d=>d.open=ids.has(d.id))}window.scrollTo({top:pos.y,behavior:'auto'});if(pos.focus)document.getElementById(pos.focus)?.focus({preventScroll:true});updateReturn();savePosition();return}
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
  const close=document.createElement('button');close.type='button';close.className='a0-local-close';close.dataset.a0Close=d.id;close.textContent=d.matches('.a0-inline-chapter')?'Fermer le chapitre':'Fermer ce volet';d.append(close);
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
<p>Nous allons suivre ce raisonnement dans l'ordre des cinq chapitres. Tu n'as pas besoin de connaître les huit ouvrages de Bergson pour commencer. Les expériences proposées ici sont des exemples pédagogiques ; elles servent à comprendre les problèmes, non à les démontrer toutes seules.</p>`},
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
<p>Il reste une règle décisive. Pour comprendre un changement, il ne faut pas seulement comparer l'objet avant et après. Il faut le suivre pendant qu'il change. Bergson nous invite donc à formuler les problèmes dans le temps plutôt que de traiter le temps comme un simple cadre extérieur.</p>
<p>Mais alors, <b>quel est ce temps dans lequel une chose se transforme ?</b> Est-ce uniquement le temps que nous mesurons avec l'horloge ? C'est la difficulté du deuxième chapitre.</p>`},
 {key:'two',title:'II. Comprendre le changement de l’intérieur — la durée',html:`
<h4>Le temps mesuré et le temps qui se déroule</h4>
<p>Écoute mentalement une mélodie : trois ou quatre notes suffisent. Lorsque la dernière note arrive, elle n'est pas entendue comme un son complètement indépendant. Les notes précédentes ne résonnent plus physiquement de la même manière, mais elles donnent à celle-ci sa place dans l'ensemble. Si tu changes l'ordre ou si tu interromps la mélodie au milieu, tu changes ce que tu entends comme mélodie.</p>
<p>Il serait pourtant parfaitement possible de mesurer ces notes, de les compter et de les inscrire sur une partition. La mesure n'est pas fausse. Mais la partition aligne des éléments que tu peux examiner séparément ; l'écoute les fait intervenir les uns dans les autres au fur et à mesure. Ces opérations n'ont pas la même fonction.</p>
<p>Bergson appelle <b>durée</b> ce déroulement dans lequel les moments se prolongent les uns dans les autres, de sorte que l'arrivée d'un moment nouveau modifie la qualité de l'ensemble. Ce n'est pas simplement l'impression que le temps passe lentement ou rapidement. C'est le mode de succession même de l'expérience.</p>
<h4>Pourquoi Deleuze parle-t-il de deux multiplicités ?</h4>
<p>Il faut maintenant comprendre un mot qui paraît savant : une <b>multiplicité</b> est une manière pour plusieurs éléments de former un ensemble. Pense à cinq mètres de pellicule. Tu peux les diviser en cinq morceaux d'un mètre. Les morceaux peuvent être comptés séparément ; leur métrage total reste le même. C'est une multiplicité numérique.</p>
<p>À présent, décompose un sentiment complexe, par exemple la joie de rentrer chez toi mêlée à une inquiétude que tu ne savais pas encore formuler. En distinguant l'inquiétude, tu modifies la manière dont tu éprouves la joie. Tu ne fais pas simplement apparaître deux objets qui attendaient déjà, séparés, à l'intérieur du sentiment. La division elle-même change la qualité du sentiment. C'est une multiplicité qualitative.</p>
<p>La durée appartient à ce second régime. Elle peut être divisée et analysée, mais pas sans changement de nature. Il serait donc inexact de dire qu'elle est absolument indivisible. Ce qui intéresse Deleuze, c'est que la différence n'a pas nécessairement besoin d'opposer deux choses déjà constituées. Une expérience peut devenir autre en se différenciant elle-même.</p>
<p>Il introduit alors une idée nouvelle : certaines distinctions du sentiment sont réelles avant que tu les aies dégagées sous une forme séparée. Elles ne sont pas encore des parties actuelles, toutes faites. Il emploie le terme <b>virtuel</b> pour penser cette réalité qui n'est pas encore présente sous une forme distincte. Virtuel ne veut donc pas dire imaginaire ou irréel.</p>
<h4>Est-ce seulement une affaire de conscience ?</h4>
<p>Regarde le mouvement d'une main. Tu peux représenter sa trajectoire par une série de positions, et les calculer avec une grande précision. Pourtant, saisir une position et saisir le mouvement d'une position vers l'autre sont deux opérations différentes. Bergson ne remet pas en cause l'utilité de la représentation ; il refuse de réduire le mouvement réel à cette représentation.</p>
<p>Deleuze en tire une question plus ambitieuse. Si le changement appartient aussi aux choses, et non seulement à l'impression qu'un être humain en a, pourquoi enfermer la durée dans notre conscience ? La philosophie de Bergson commence à devenir une question sur le mode d'existence du réel, ce que les philosophes appellent une question <b>ontologique</b>.</p>
<p>Revenons à la mélodie. La première note n'est plus audible et pourtant la dernière note ne serait pas entendue de la même façon sans elle. Si chaque instant disparaissait absolument à mesure qu'il passait, comment une succession pourrait-elle former une expérience ? <b>Il faut comprendre comment le passé continue de compter dans le présent.</b> Nous arrivons ainsi au troisième chapitre.</p>`},
 {key:'three',title:'III. Où est le passé quand il n’est plus présent ? — la mémoire',html:`
<h4>Deux choses que nous appelons mémoire</h4>
<p>Tu sais monter un film parce que tu as appris des gestes, des raccourcis, des façons de repérer une coupe. Tu n'as pas besoin de revoir mentalement toutes les fois où tu les as appris. Mais tu peux aussi te rappeler un tournage précis, une rencontre, un lieu. Cette fois, c'est un événement particulier de ton passé qui revient sous une forme actuelle.</p>
<p>Le premier exemple est celui de la mémoire-habitude, inscrite dans nos capacités d'action. Le second permet d'aborder ce que Bergson appelle la mémoire-souvenir. Il existe aussi une fonction plus fondamentale de la mémoire : même lorsque nous ne nous rappelons rien volontairement, les moments précédents se contractent dans notre expérience actuelle. C'est ce qui permettait d'entendre la mélodie du chapitre II comme un ensemble.</p>
<p>Bergson demande alors : faut-il identifier la mémoire tout entière à ce que notre corps ou notre cerveau est capable d'utiliser dans l'instant ? Pour lui, cela reviendrait encore à confondre deux questions : la conservation du passé et sa mobilisation dans le présent.</p>
<h4>Le présent, le passé et le souvenir d'un événement</h4>
<p>Revois mentalement un moment de ton dernier tournage. Ce qui se présente à toi maintenant est une image-souvenir, éventuellement imprécise. Cette image est actuelle : tu la produis en ce moment. Le tournage lui-même n'a pas recommencé. Il faut distinguer l'événement passé et la manière dont tu le fais revenir.</p>
<p>Deleuze reconstruit ici quatre propositions difficiles de Bergson. Elles deviennent plus claires si nous les prenons une à une.</p>
<p><b>Le passé n'est pas un présent moins intense.</b> Le présent est engagé dans la perception et l'action en cours. Un événement passé n'agit plus de la même manière. Pour Bergson, cela ne signifie pas qu'il ait cessé d'être. Son mode d'existence a changé. Deleuze parle de l'être du passé.</p>
<p><b>Le passé ne peut pas attendre la disparition du présent pour se constituer.</b> Si c'était le cas, nous ne pourrions pas expliquer comment ce présent commence à passer. Du point de vue de Bergson, l'instant qui est en train d'arriver se constitue en même temps comme ce qui sera passé. Deleuze appelle cela la contemporanéité du passé et du présent : ce sont deux dimensions de l'événement, et non deux événements identiques qui auraient lieu côte à côte.</p>
<p><b>Se souvenir signifie d'abord s'orienter vers le passé.</b> Quand tu cherches une scène de ton enfance, tu n'inventes pas progressivement son caractère passé à partir d'images présentes. Tu te places d'emblée dans ce que tu cherches comme passé, avant même que l'image précise revienne. C'est ce geste que Deleuze appelle le saut dans le passé. Il ne s'agit évidemment pas d'un voyage dans le temps.</p>
<p><b>Le passé entier est impliqué dans chaque nouveau présent, à des niveaux différents.</b> En travaillant, une grande partie de ce que tu as vécu se trouve concentrée dans tes habitudes et tes décisions. Lorsque tu te remémores une époque, tu peux développer des détails qui étaient étrangers à ton activité immédiate. Bergson figure ces degrés de contraction et de détente par un cône. Ce cône n'est pas un espace de rangement où les souvenirs occuperaient des cases. Il représente des manières différentes pour le passé de coexister.</p>
<h4>Comment un souvenir devient-il utilisable ?</h4>
<p>Tu ne fais pas entrer ton passé entier dans chacune de tes décisions sous la forme de milliers d'images. Ton besoin présent oriente la recherche du souvenir ; ton attention et ton corps participent à sa mise en forme. Un souvenir qui se précise devient une image, puis peut guider ce que tu fais. Ce passage de la réalité virtuelle du passé à une forme actuelle est une <b>actualisation</b>.</p>
<p>Nous touchons ici à une thèse métaphysique propre à Bergson, et non à un résultat établi par les neurosciences : le passé pur se conserverait en lui-même, tandis que le cerveau participerait à son utilisation et à son actualisation. La philosophie de la mémoire que Deleuze reconstruit ne permet pas de nier le rôle biologique du cerveau ni de diagnostiquer les troubles de mémoire.</p>
<p>Nous avons commencé par distinguer le passé et le présent. Nous découvrons maintenant des degrés de contraction qui les mettent en relation. Si cette relation appartient au temps lui-même, et pas seulement à notre psychologie, <b>peut-on penser que les différents rythmes de la nature participent d'un même temps ?</b> C'est le problème du quatrième chapitre.</p>`},
 {key:'four',title:'IV. Plusieurs rythmes peuvent-ils appartenir à un même temps ?',html:`
<h4>La coexistence des durées</h4>
<p>Assieds-toi près d'une fenêtre ouverte. Tu entends le vent, tu sens ta respiration, tu regardes quelqu'un marcher. Ces mouvements ont des rythmes et des qualités distincts. Pourtant tu ne dois pas vivre successivement trois univers isolés pour pouvoir les percevoir ensemble.</p>
<p>Nous disons très facilement qu'il y a plusieurs temps : celui d'une plante, celui d'un animal, celui d'une journée humaine. Mais parlons-nous de plusieurs réalités temporelles absolument séparées ou de plusieurs façons pour le changement de se produire ? Reprenons ce que nous avons acquis. La durée n'est pas une collection d'instants identiques ; c'est une multiplicité qualitative. Pourquoi voudrait-on alors compter les durées exactement comme on compterait les objets sur une table ?</p>
<p>Deleuze distingue trois hypothèses qu'il trouve dans les textes de Bergson. On pourrait supposer que les êtres possèdent chacun leur durée ; on pourrait limiter cette pluralité en faisant participer les êtres à la durée d'un tout ; on pourrait enfin penser l'unité d'un Temps. Il ne présente pas simplement ces trois hypothèses comme trois réponses contradictoires. Il cherche comment elles peuvent être réarticulées.</p>
<p>La solution qu'il reconstruit associe une pluralité de rythmes réels et une unité <i>virtuelle</i> du Temps. Reprends la distinction de la mémoire : plusieurs degrés de contraction et de détente peuvent coexister sans être des pièces séparées. Il devient possible de penser les durées comme des degrés ou des tensions d'un même devenir, sans réduire la diversité des changements à une horloge universelle.</p>
<h4>Pourquoi le débat avec Einstein intervient-il ?</h4>
<p>La relativité oblige à distinguer la mesure du temps et les conditions physiques de la simultanéité. Deux observateurs peuvent décrire les événements à l'aide de coordonnées temporelles différentes. Les différences de temps propres mesurées entre des trajectoires distinctes sont des effets physiques, et ne disparaissent pas si l'on adopte une autre philosophie du temps.</p>
<p>Le problème philosophique qui intéresse Bergson est autre : lorsque plusieurs flux sont pensés ensemble, cette coexistence est-elle réductible au procédé par lequel nous synchronisons des horloges ? Il distingue notamment la simultanéité d'événements établie par une mesure et la coexistence vécue de flux. Deleuze privilégie cette seconde dimension dans sa reconstruction du Temps unique.</p>
<p>Attention à ne pas confondre ces plans. La thèse de l'unité virtuelle du Temps n'est ni une mesure en physique ni une preuve que les horloges devraient toujours indiquer les mêmes durées. Certaines conclusions de Bergson sur la relativité sont contestées. Nous étudions ici la fonction de ce débat dans l'argument philosophique, sans invalider la relativité.</p>
<h4>Un seul temps ne veut pas dire que tout est identique</h4>
<p>On appelle <b>monisme</b> une pensée qui rapporte une pluralité à une réalité fondamentale commune. Deleuze voit dans le bergsonisme un monisme du virtuel : différentes tensions, de la matière jusqu'aux formes de mémoire, peuvent être pensées au sein d'une Nature commune. Cela ne veut pas dire que le monde soit homogène ou que tout obéisse au même rythme.</p>
<p>Mais cette réponse semble menacer ce que nous avons appris au tout début. Le premier chapitre exigeait de ne pas confondre une différence de nature avec une simple différence de degré. Si la matière, la mémoire et la vie prennent place dans un même ensemble selon des degrés de contraction ou de détente, avons-nous perdu ces différences de nature ?</p>
<p>Voilà pourquoi le dernier chapitre est nécessaire. Il ne suffit plus de retrouver les différences et de penser leur coexistence. <b>Il faut comprendre comment une réalité commune peut produire des formes qui diffèrent véritablement en nature.</b></p>`},
 {key:'five',title:'V. Comment quelque chose de réellement nouveau apparaît-il ? — l’élan vital',html:`
<h4>Une création n'est pas toujours l'exécution d'un plan</h4>
<p>Suppose que tu cherches la forme d'un film. Tu peux partir d'un scénario déjà arrêté et réaliser les plans prévus. Mais tu peux également découvrir au tournage un geste, un lieu ou une relation inattendue, qui change le problème du film. Le projet qui existait avant cette découverte n'était pas la reproduction miniature du film qui en résultera.</p>
<p>Les deux situations se distinguent. Dans la première, tu réalises un possible préalablement défini : le plan ressemble déjà à ce que tu comptes obtenir. Dans la seconde, les contraintes, les questions et les tendances du projet sont bien réelles, mais elles ne contiennent pas l'image toute faite du résultat. La solution prend forme en même temps que le problème se transforme.</p>
<p>Deleuze se sert de cette distinction entre le <b>possible</b> et le <b>virtuel</b> pour comprendre Bergson. Actualiser le virtuel n'est pas donner une existence à une copie qui attendait d'être réalisée. C'est produire une forme déterminée à partir d'un ensemble de relations et de tendances qui ne se confondaient pas avec cette forme. La créativité n'est pas l'absence de toute contrainte ; elle est un mode de transformation de ce qui était déjà réel.</p>
<h4>Comment le vivant produit-il de la différence ?</h4>
<p>Le passage à la vie devient alors compréhensible. Des lignées de vivants issues d'une histoire commune ne prennent pas toutes la même direction. Des fonctions distinctes se développent, chacune dans des rapports singuliers à son milieu. Une plante et un animal ne sont pas simplement une quantité plus ou moins grande du même fonctionnement. Leurs manières de persister et d'agir diffèrent.</p>
<p>Bergson appelle <b>élan vital</b> le mouvement de cette différenciation créatrice. Deleuze insiste sur ce geste : la vie ne se contente pas de répartir entre des espèces des propriétés qui existeraient déjà séparément. Elle se différencie en produisant des lignes divergentes. Les contraintes matérielles comptent, mais Bergson refuse de réduire la nouveauté à l'exécution d'un programme déjà entièrement donné.</p>
<p>Cette notion appartient à une philosophie historique de l'évolution. Elle ne constitue pas un mécanisme biologique mesurable qui remplacerait les théories scientifiques contemporaines de l'évolution. L'enjeu qui nous occupe est de comprendre comment penser la genèse de différences nouvelles sans supposer qu'elles existent déjà sous leur forme finale.</p>
<h4>Pourquoi le dernier chapitre résout-il le problème du premier ?</h4>
<p>Au chapitre I, nous avons appris à séparer ce qui est mélangé : distinguer, par exemple, une perception et les souvenirs qui s'y mêlent. C'était un travail d'analyse. Nous partions d'une expérience déjà constituée.</p>
<p>Au chapitre V, nous cherchons l'opération inverse. Comment des formes distinctes se constituent-elles ? Comment une multiplicité commune peut-elle produire une diversité irréductible ? Nous ne partons plus de deux éléments actuels pour les séparer. Nous partons d'une unité virtuelle qui se différencie en plusieurs formes actuelles.</p>
<p>C'est le sens de la formule difficile « dualisme engendré ». Une différence entre deux formes n'est pas forcément le signe de deux principes éternellement séparés. Elle peut être le résultat de leur histoire commune. L'unité du virtuel n'abolit donc pas les différences de nature. Elle en explique philosophiquement la production.</p>
<h4>Pourquoi Deleuze finit-il par parler de liberté, de morale et de création ?</h4>
<p>Ce problème vaut aussi pour notre manière d'agir. Dans certaines situations, une excitation appelle une réaction presque automatique. Dans d'autres, tu disposes d'un intervalle pour chercher, hésiter, te rappeler ce que tu as vécu et inventer une réponse. Bergson voit dans l'ouverture de cet intervalle une condition de la liberté : une action peut exprimer une durée personnelle tout entière au lieu d'être la répétition mécanique d'une réaction.</p>
<p>Les sociétés, elles aussi, ont des façons de se conserver : habitudes, obligations et croyances assurent leur cohésion. Bergson les distingue de l'ouverture morale qui peut déplacer les limites mêmes du groupe. Une émotion créatrice n'est pas simplement une émotion plus forte. Elle peut faire naître de nouvelles manières de voir et d'agir, plutôt que de nous pousser seulement à reproduire ce que nous connaissons.</p>
<p>C'est dans ce contexte qu'apparaît la figure du mystique. Ce qui intéresse Bergson et Deleuze dans certaines expériences mystiques, c'est l'hypothèse d'une ouverture qui ne reste pas contemplation intérieure mais devient action et création. Ce passage appartient à la philosophie bergsonienne de la morale et de la religion ; le comprendre ne demande pas d'adopter une croyance religieuse.</p>
<p>Le trajet du livre est accompli. Nous étions partis de la difficulté à poser correctement une question. Nous avons découvert une façon de penser le changement qui ne réduit pas le nouveau à quelque chose de déjà donné. Deleuze retrouve alors chez Bergson une pensée où la différence, le temps et la création sont inséparables.</p>`},
 {key:'end',title:'Ce que Deleuze cherchait dans la pensée de Bergson',html:`
<p>Reprenons une dernière fois le film que tu voulais comprendre. Tu observes d'abord que le problème de la scène n'est pas forcément celui que l'on t'a donné. Tu apprends ensuite à saisir son déroulement au lieu de ne considérer que la durée chiffrée des plans. Tu comprends que chaque moment retient ceux qui l'ont précédé. Tu découvres que plusieurs rythmes peuvent coexister sans être identiques. Enfin, tu comprends qu'une forme nouvelle peut apparaître en modifiant le problème lui-même, et pas seulement en exécutant un plan.</p>
<p>Ces exemples ne démontrent pas toutes les thèses de Bergson. Ils permettent cependant de retrouver le fil philosophique que Deleuze construit : <b>l'intuition</b> distingue correctement les problèmes ; <b>la durée</b> donne un sens positif au changement ; <b>la mémoire</b> conduit à penser la conservation virtuelle du passé ; l'unité virtuelle du temps permet d'interroger la coexistence des durées ; <b>l'élan vital</b> pose le problème de la production de différences nouvelles.</p>
<p>Il y a encore beaucoup à étudier dans les arguments textuels de Deleuze, notamment sa lecture de Riemann, sa confrontation avec Einstein et la fin consacrée aux Deux Sources de la morale et de la religion. Les approfondissements au terme de chaque chapitre et le guide analytique conservé plus bas permettent de reprendre ces difficultés, avec leurs références et leurs ateliers. Ils ne constituent pas une deuxième lecture préalable obligatoire.</p>
<p>Si tu peux expliquer à quelqu'un pourquoi Deleuze passe de la méthode au temps, puis du temps au passé, et finalement à la création, tu as compris l'architecture fondamentale du livre. C'est sur cette compréhension que nous pourrons ensuite construire les subtilités.</p>`}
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
const bergsonDeep={
 one:[
  {title:'Le statut singulier de la méthode',from:1,to:4,lead:'Il faut distinguer l’ordre dans lequel Bergson a découvert ses concepts de celui dans lequel Deleuze décide de les exposer.',notes:[
   'L’intuition est historiquement seconde : l’expérience de la durée précède sa constitution comme méthode dans les textes de Bergson. Deleuze la met pourtant en tête du livre, parce que les autres découvertes demeureraient indéterminées sans les opérations qui permettent de les articuler.',
   'La simplicité de l’acte intuitif ne signifie pas l’absence de médiations. Deleuze explicite trois règles principales et deux compléments : poser le problème, distinguer les tendances, puis penser en durée ; les compléments éprouvent les faux problèmes et recoupent les lignes. Le tableau des règles en donne l’ordre d’exposition, non une procédure mécanique.',
   'Le vrai et le faux concernent également la constitution du problème. La liberté philosophique n’est donc pas seulement celle de choisir une solution : elle porte sur les termes mêmes de la recherche. Un problème bien construit n’est pas arbitraire, car ses conditions doivent être dégagées de ce qui arrive réellement.',
   'Invention et découverte ont des fonctions différentes. La découverte concerne ce qui existait déjà sans être reconnu ; l’invention institue le problème tel que ses conditions singulières sont enfin saisissables. La solution n’est pas pour autant laissée à la fantaisie du chercheur.'
  ]},
  {title:'Pourquoi les faux problèmes sont-ils si persistants ?',from:5,to:9,lead:'Deux diagnostics distincts débouchent sur une même question : comment l’intelligence fabrique-t-elle des différences qui ne sont pas celles du réel ?',notes:[
   'Le problème inexistant pose comme premier un terme qui résulte déjà d’une opération de pensée ; le problème mal posé divise mal un mixte réel. Leur racine commune est la confusion du plus et du moins avec des différences de nature. Il faut conserver cette différence entre les deux diagnostics.',
   'Le non-être et le désordre ne constituent pas simplement un être ou un ordre diminués : leur représentation ajoute une négation ou l’attente d’un ordre différent. Demander comment l’être surgit du néant, ou l’ordre du désordre, transforme ce résultat d’une opération en origine fictive.',
   'Le mouvement rétrograde du vrai explique une autre inversion : une fois le nouveau produit, la pensée en projette la possibilité dans le passé. Ce n’est pas la même chose que la prévision pratique d’un projet ; la critique vise la prétention à faire du possible abstrait la raison de l’existence réelle.',
   'Les deux familles de faux problèmes reconduisent ce qu’elles distinguent à une mesure commune. La différence qualitative n’est alors plus pensée positivement : il ne reste que des degrés d’une identité supposée. Deleuze prépare par là sa critique du négatif au chapitre II.',
   'Intelligence, instinct et intuition ne sont pas trois facultés concurrentes. L’intelligence constitue spontanément des problèmes et l’instinct trouve plutôt des solutions ajustées ; ni l’un ni l’autre ne garantissent la vérité du problème. L’intuition intervient dans l’intelligence elle-même, en exerçant sur ses découpages une fonction critique.'
  ]},
  {title:'Dépasser le tournant de l’expérience et recouper les lignes',from:10,to:14,lead:'La difficulté technique est de rejoindre les conditions de l’expérience sans transformer une distinction de méthode en séparation de deux mondes.',notes:[
   'Les tendances pures ne sont pas des parties matérielles qu’on pourrait extraire du mixte. L’intuition prolonge chaque ligne au-delà de sa composition utilitaire pour découvrir les articulations qui rendent l’expérience possible. Les conditions recherchées doivent être singulières, non plus générales que l’expérience.',
   'La perception pure de Matière et mémoire désigne une limite de droit : une perception soustraite à l’apport du souvenir et de l’affection, rapportée à la matière selon les actions possibles du corps. Ce n’est ni une perception totale ni un état ordinaire de conscience.',
   'La perception concrète comporte au moins trois contributions : sélection des images en fonction de l’action, affection lorsque le corps subit une action sur lui-même, mémoire qui enrichit la perception présente. La division méthodique ne prétend pas qu’on puisse vivre empiriquement chacune de ces lignes à l’état pur.',
   'Le tournant de l’expérience est le point où le réel devient expérience orientée par l’utilité. Remonter au-delà de ce tournant consiste à prolonger les lignes vers des limites concrètes, les percepts purs. Le rapprochement avec le calcul infinitésimal concerne cette exigence de précision qualitative ; il ne transforme pas la métaphysique en calcul mathématique.',
   'Le retournement vient après la division : les lignes prolongées se recoupent en un point qui rend raison de leur composition, non dans le mixte indifférencié de départ. Le probabilisme qualitatif désigne la convergence de recherches distinctes. Les rapports du corps et de l’âme, puis le rapprochement de la mémoire et de l’expérience mystique, illustrent cette démarche sans en faire des démonstrations expérimentales.'
  ]},
  {title:'Le temps comme critère de précision',from:15,to:16,lead:'La dernière règle change le plan sur lequel le problème doit être formulé.',notes:[
   'Temporaliser le problème, c’est rechercher comment ses termes se constituent dans leur changement, plutôt que d’opposer des abstractions simultanément données. Cette règle engage la métaphysique vers des rythmes et des durées qui ne se réduisent pas à notre expérience humaine.',
   'L’intelligence orientée vers l’action tend à spatialiser, mais la matière présente elle-même un versant quantitatif. La science n’est donc pas illusoire : elle atteint un aspect réel. L’erreur commence lorsque son régime d’intelligibilité est étendu à toute différence, ce que les chapitres IV et V devront expliquer ontologiquement.'
  ]}
 ],
 two:[
  {title:'Construire le problème des deux multiplicités',from:1,to:5,lead:'Le rapprochement de Bergson et de Riemann est un moment de construction conceptuelle, non une simple analogie avec une mélodie.',notes:[
   'La durée associe continuité et hétérogénéité : ses phases ne sont pas des états extérieurs les uns aux autres. Deleuze en fait une multiplicité dont les différences sont internes au changement et non des quantités ajoutées à un substrat identique.',
   'Le temps homogène combine deux opérations : conserver une succession et la représenter par des positions simultanément disponibles dans un espace idéal. La mesure est légitime, mais elle résulte d’une spatialisation ; elle n’explique pas la succession qu’elle représente.',
   'L’espace apparaît d’abord comme le côté impur du mixte. Cette opposition n’est que provisoire : dès que la durée reçoit une portée ontologique, il faut donner aussi à l’étendue et à la spatialisation un fondement dans les choses. Le chapitre IV apporte cette médiation.',
   'Le critère décisif ne tient pas au nombre de parties, mais à leur régime de division. Dans une multiplicité numérique, des parties distinctes peuvent être posées avant l’opération ; dans une multiplicité qualitative, la division transforme le tout et actualise des différences qui n’étaient pas déjà séparées.',
   'Riemann distingue des multiplicités discrètes, dont le principe de mesure réside dans le comptage des éléments, et continues, dont les rapports métriques requièrent une détermination supplémentaire. Deleuze rapproche cette distinction de la lecture bergsonienne, puis la déplace vers la division qualitative. Il ne faut donc identifier ni toute variété continue à la durée, ni une métrique mathématique à une expérience vécue.'
  ]},
  {title:'Objectivité, subjectivité et virtualité',from:6,to:10,lead:'Ces termes désignent ici des régimes de multiplicité, et non le partage ordinaire entre opinion subjective et connaissance objective.',notes:[
   'Dans le régime objectif tel que Deleuze le caractérise, les parties sont actuelles ou distinctes en droit : leur division ne change pas la nature de la multiplicité. Il ne s’agit pas de nier toute interaction matérielle, mais de préciser le modèle de la divisibilité numérique.',
   'Le nombre se constitue en traitant provisoirement chaque unité comme indivisible et en juxtaposant les unités. Une autre convention d’unité reste possible sans changer le régime du comptage : un métrage peut être exprimé en mètres ou en centimètres.',
   'Le régime subjectif est au contraire celui d’une multiplicité dont les parties sont virtuelles. Isoler une composante d’un sentiment complexe ne fait pas simplement apparaître un élément déjà autonome : cette opération peut transformer le sentiment même. Cette définition technique prépare le déplacement hors de la psychologie.',
   'La durée est simultanément continue, hétérogène et simple. Sa simplicité ne signifie pas qu’elle soit indivisible : elle se divise en changeant de nature. Il faut éviter de remplacer la pluralité numérique par l’image d’une unité compacte et sans articulation.',
   'Le virtuel prend ici un premier sens positif : les différences appartiennent réellement au tout sans être données comme parties actuelles. Leur actualisation est une différenciation. Deleuze n’a pas encore établi l’être du passé pur ; c’est le travail du chapitre III.'
  ]},
  {title:'La différence positive et la portée ontologique du mouvement',from:11,to:14,lead:'La critique dialectique est une conséquence de la théorie des multiplicités, non un débat philosophique ajouté au chapitre.',notes:[
   'L’Un et le Multiple sont des concepts trop larges tant qu’ils ne disent pas quel mode d’unité et de division est à l’œuvre. Une synthèse de ces abstractions ne restitue pas la nuance singulière d’une durée. Le concept de multiplicité substitue à leur opposition une typologie précise.',
   'Deleuze refuse de faire de la négation, par limitation ou opposition, le principe de la différence. L’asymétrie du dualisme devient ici décisive : c’est la durée qui diffère qualitativement d’elle-même ; l’espace homogène ne fournit que des variations de degré. Cela ne revient pas à nier les oppositions réelles entre formes constituées.',
   'La trajectoire peut être divisée en segments homogènes, mais un mouvement en train de s’accomplir n’est pas addition de positions immobiles. Les articulations de ce mouvement peuvent être qualitativement distinctes. Les propositions de Matière et mémoire IV éclairent ce passage.',
   'Si le changement et les qualités appartiennent aux choses, la durée n’est plus seulement une donnée de l’introspection. La conscience humaine ouvre sur d’autres rythmes du réel ; elle ne leur fournit pas une mesure universelle. La mémoire et la contraction permettent de comprendre ce déplacement ontologique.'
  ]}
 ],
 three:[
  {title:'Les deux mémoires et les cinq sens de la subjectivité',from:1,to:4,lead:'Il faut distinguer la constitution du passé, son actualisation et les mécanismes de reconnaissance : trois problèmes que le mot mémoire risque de confondre.',notes:[
   'Mémoire-souvenir et mémoire-contraction sont deux aspects de la durée : conservation du passé en soi, condensation de la succession dans une qualité ou un présent. Ils ne recouvrent pas la distinction de la mémoire motrice et de la mémoire représentative, qui concerne les formes de reconnaissance.',
   'En droit, durée et mémoire sont solidaires : la succession comporte conservation. En fait, la disponibilité psychologique d’un souvenir dépend de conditions d’actualisation. L’identité de la durée et de la mémoire n’implique pas que chaque souvenir soit immédiatement accessible.',
   'Deleuze distribue cinq fonctions : besoin et cerveau appartiennent encore à la ligne objective de la sélection et de l’action ; l’affection se situe au croisement ; souvenir et contraction constituent la ligne subjective pure. Cette typologie empêche de rabattre toutes les opérations sur un moi psychologique unique.',
   'Le cerveau appartient, chez Bergson, au présent matériel et aux conditions sensorimotrices de l’action. La question ontologique de la conservation du passé pur n’est donc pas celle d’une localisation anatomique. Cette thèse philosophique ne réfute pas les recherches neuroscientifiques sur les traces, la consolidation et le rappel.'
  ]},
  {title:'Les paradoxes du passé pur et le sens',from:5,to:10,lead:'Les quatre paradoxes sont liés : saut, être, contemporanéité et coexistence à des degrés de contraction. Ils ne constituent pas quatre étapes temporelles du rappel.',notes:[
   'Le paradoxe de l’être distingue existence et efficacité actuelle. Le fait qu’un passé ait cessé d’agir immédiatement ne permet pas de déduire qu’il a cessé d’être. Deleuze transforme ainsi une opposition psychologique en distinction ontologique de régimes.',
   'Le paradoxe du saut exclut une reconstruction du passé à partir de présents successifs : il faut se placer d’emblée dans l’élément du passé, puis chercher un souvenir singulier. Il s’agit d’une condition philosophique de l’évocation, pas d’un mouvement dans le cerveau.',
   'Le rapprochement avec le langage précise le saut : entendre le sens d’une phrase ne consiste pas à additionner des sons et des images déjà identifiés indépendamment. Deleuze suppose une installation dans un élément virtuel de sens, puis son actualisation. L’analogie ne constitue pas une théorie linguistique exhaustive.',
   'Le paradoxe de la contemporanéité répond à la difficulté de la formation du passé : si le présent devait attendre de disparaître pour devenir passé, on ne pourrait expliquer son passage. Il se constitue comme présent actuel et passé virtuel selon des rapports différents ; cela ne signifie pas deux événements physiques simultanés.',
   'Les sections du cône ne sont ni des tiroirs ni des périodes successives. Chacune figure la totalité virtuelle du passé à un degré différent de contraction ou détente. La pointe figure la situation présente et active ; le schéma est une construction philosophique, non une représentation cérébrale.',
   'Le paradoxe de la répétition psychique ajoute que ces niveaux coexistent virtuellement avec chaque présent. Une actualisation se produit depuis un niveau propre ; elle ne fait pas glisser un souvenir à travers toutes les sections. Il faut distinguer la répétition virtuelle de la reproduction empirique du même événement.'
  ]},
  {title:'Les opérations de l’actualisation du souvenir',from:11,to:18,lead:'Le commentaire distingue plusieurs dimensions du rappel. Le tableau des cinq aspects et les repères qui suivent ne sont pas un protocole psychologique universel.',notes:[
   'L’appel à un niveau du passé, l’évocation d’une image et son engagement dans l’action désignent des dimensions différentes. Il faut rendre raison du passage du souvenir pur virtuel à l’image-souvenir présente, puis à la reconnaissance pratiquement efficace.',
   'La translation-contraction désigne le mouvement par lequel un souvenir se rapproche de la situation présente à partir de son niveau. Elle ne se confond pas avec la contraction ontologique des différents niveaux : déplacer spatialement un souvenir de coupe en coupe effacerait précisément son individualité.',
   'La rotation oriente le souvenir vers la face pertinente pour le présent. Le schéma dynamique rend pensable son développement d’une représentation encore indivise vers des images déterminées. L’expansion psychologique relève d’une autre opération que la contraction ontologique.',
   'Le rêve et l’automatisme sont des limites du rapport entre souvenir et action : la disponibilité de souvenirs détachés de l’action ne se confond pas avec la répétition d’un geste pratiquement efficace. Ces limites ne décrivent pas des régimes empiriques absolument purs.',
   'La reconnaissance automatique se prolonge en mouvements appropriés ; la reconnaissance attentive revient vers l’objet et mobilise mémoire et perception en circuits. Cette distinction selon l’action n’est pas celle des deux aspects ontologiques de la mémoire (souvenir et contraction).',
   'Bergson interprète des cas historiques d’aphasie et de troubles de reconnaissance comme des dissociations des conditions d’actualisation. Deleuze en tire une distinction philosophique entre passé pur et disponibilité psychologique. Les troubles et lésions cérébrales peuvent altérer réellement les souvenirs accessibles ; le passé pur n’est pas un diagnostic ni une preuve de conservation clinique.',
   'L’attitude dynamique du corps soutient les opérations psychiques d’évocation et d’orientation ; le schème moteur est le prolongement sensori-moteur dans l’action utile. Ne pas confondre ce dernier avec le schéma dynamique, qui intervient dans le développement de la représentation.',
   'Un cinquième aspect est nécessaire : l’image-souvenir doit s’incarner dans un présent nouveau, non dans celui avec lequel le souvenir pur était contemporain. Bergson lit la paramnésie, ou impression de déjà-vécu, comme un cas limite révélant cette condition. C’est une interprétation philosophique historique, pas une explication clinique générale.'
  ]},
  {title:'Deux inconscients et changement de problème',from:19,to:20,lead:'À la fin du chapitre, le problème n’est plus seulement le rapport du passé à un sujet.',notes:[
   'L’inconscient ontologique désigne le passé pur, virtuel et inactif ; l’inconscient psychologique concerne le souvenir engagé dans une actualisation, mais non intégré à l’action présente. Ces sens n’équivalent pas à l’inconscient freudien ni à une localisation nerveuse.',
   'Lorsque le présent concentre une multiplicité et que les niveaux du passé diffèrent par tension, la question s’élargit aux rapports entre rythmes et degrés au sein de la nature. Le chapitre IV examine cette coexistence sans réduire les deux lignes, perception et mémoire, à une distinction entre deux objets.'
  ]}
 ],
 four:[
  {title:'Du dualisme méthodique à l’hypothèse moniste',from:1,to:5,lead:'Le problème technique est de savoir comment l’unité ontologique des degrés de contraction peut rester compatible avec les différences qualitatives dégagées précédemment.',notes:[
   'Le dualisme du début appartient à l’analyse d’un mixte actuel ; le monisme porte sur la coexistence virtuelle des degrés. Les deux affirmations ne se situent donc pas au même niveau. Le chapitre V doit encore expliquer la production de différences actuelles à partir de cette unité.',
   'Le présent acquiert le statut de degré le plus contracté du passé, considéré sous le rapport de la mémoire-contraction. Il ne faut pas effacer pour autant la distinction de nature entre souvenir pur et perception actuelle qui organisait le chapitre III.',
   'La contraction relie le rythme de vibrations matérielles et la qualité perçue sans réduire l’une à un simple nombre d’impressions. Bergson propose une genèse qualitative de la perception ; il ne fournit pas une loi physique ou neurophysiologique de conversion de la fréquence en qualité.',
   'Deleuze distribue trois formulations à travers les textes : pluralisme généralisé des durées spécifiques, pluralisme restreint des êtres qui durent par participation au Tout, puis monisme d’un Temps unique. Ce ne sont pas trois théories physiques concurrentes ni nécessairement trois périodes strictement successives.',
   'La question « un ou plusieurs ? » n’est résolue qu’en changeant de type de multiplicité : un temps virtuel n’est pas une unité numérique contenant des instants juxtaposés. Il faut comprendre le mode de coexistence des flux, et non les compter comme des objets.'
  ]},
  {title:'Simultanéité vécue, temps métriques et relativité',from:6,to:10,lead:'La triplicité des flux et le débat Einstein/Bergson doivent être étudiés en distinguant soigneusement les domaines de validité.',notes:[
   'La simultanéité de deux flux vécus suppose une durée dans laquelle ils sont saisis ensemble. Ce troisième flux peut lui-même participer à ce qu’il englobe. Deleuze parle d’une structure fondamentale de coexistence, et non d’une horloge absolue extérieure à tous les événements.',
   'Deleuze conserve ensemble le monisme virtuel, la pluralité actuelle des flux et les degrés coexistants de contraction. La pluralité des rythmes n’implique donc pas chez lui une pluralité numérique de touts temporels indépendants. Cette synthèse demeure une thèse de métaphysique.',
   'Dans Durée et simultanéité, Bergson distingue temps vécu et temps mesuré dans le contexte de la relativité restreinte. Deleuze reprend une défense de sa démarche. Les écarts de temps propre selon les trajectoires sont cependant des phénomènes physiques vérifiables ; ils ne sont pas une illusion de calcul. Le monisme philosophique n’autorise pas à les nier.',
   'Il faut séparer la synchronisation conventionnelle d’horloges éloignées, la coïncidence locale d’un événement et d’une horloge, le rapport de ce couple à notre durée vécue et la coexistence qualitative des flux. Ces rapports ne sont pas quatre versions interchangeables de la simultanéité physique.',
   'L’espace-temps de Minkowski constitue une construction physique rigoureuse qui n’a pas pour finalité de restituer l’expérience vécue. La critique de Deleuze vise le passage non justifié de la représentation métrique à une ontologie du temps ; elle ne démontre ni l’insuffisance empirique de la relativité ni un présent simultané absolu.'
  ]},
  {title:'Pourquoi l’espace reçoit enfin un fondement réel',from:11,to:12,lead:'La spatialisation, d’abord dénoncée comme source de confusion, doit désormais être expliquée.',notes:[
   'La matière concrète est déjà étendue et conserve un minimum de durée. L’espace homogène est le schème limite d’une détente telle que les moments deviendraient entièrement extérieurs les uns aux autres. Il est donc fondé dans une tendance réelle sans être identique à la matière concrète.',
   'Matière et intelligence ont une genèse corrélative : l’intelligence se forme comme organe d’action sur la matière, tandis que cette matière offre le versant de spatialisation sur lequel elle s’exerce. Il ne s’agit pas de déduire une réalité d’un ordre préconstitué dans l’autre ; la différenciation de leurs lignes devient la question du chapitre V.'
  ]}
 ],
 five:[
  {title:'Du dualisme qui analyse au dualisme qui s’engendre',from:1,to:5,lead:'Le dernier chapitre reprend rétrospectivement la méthode du premier : distinguer des tendances dans un produit n’explique pas encore la production de ce produit.',notes:[
   'L’analyse du mixte actuel distingue des tendances de nature différente. L’exposé du livre n’en fait pas deux substances éternellement séparées ; la question est désormais de reconstruire les conditions de leur genèse.',
   'Le dualisme initial est asymétrique : la durée porte la différence de nature elle-même, tandis que l’espace homogène fournit des degrés. Cette asymétrie évite de donner aux deux tendances une essence positive indépendante équivalente.',
   'Après le passage par le monisme, les degrés du virtuel coexistent dans une totalité qui n’est pas déjà actualisée. La distinction de nature ne se déduit donc pas de deux degrés mesurables : elle doit être produite par une différenciation.',
   'Le dualisme engendré désigne précisément la divergence des lignes actuelles à partir de l’unité virtuelle. Matière/vie, plante/animal et instinct/intelligence sont des lignes qui se distinguent génétiquement, non les deux termes abstraits d’un partage antérieur.',
   'Deux modes de division se répondent : l’intuition remonte du mixte actuel aux tendances pures ; l’actualisation descend pour ainsi dire du virtuel vers les produits différenciés. Le recoupement des lignes et leur divergence ne sont pas une même opération effectuée en sens inverse.'
  ]},
  {title:'Différencier positivement : nouveauté et vie',from:6,to:12,lead:'Il faut comprendre le statut des produits, des obstacles et du Tout ouvert sans transformer l’élan vital en une force scientifique.',notes:[
   'Le possible critiqué par Bergson est l’image du réel constitué projetée en arrière. Le virtuel deleuzien possède au contraire une réalité propre sans la forme actuelle à venir. Un projet humain peut évidemment comporter des options prévues ; ce n’est pas la cible de la critique ontologique.',
   'La réalisation suit le modèle de la ressemblance et de la limitation : certaines formes possibles deviennent réelles. L’actualisation produit des déterminations qui ne ressemblent pas à la virtualité dont elles procèdent. Création ne veut donc pas dire apparition sans conditions.',
   'Les résistances de la matière interviennent dans les bifurcations ; elles ne sont pas, dans cette lecture, le principe positif de la différenciation. Les oppositions entre produits sont secondes par rapport à leur production. Deleuze ne prétend pas que les conflits et obstacles empiriques n’existent pas.',
   'La critique bergsonienne du mécanisme, du finalisme et de certains modèles évolutionnistes appartient à son contexte historique. L’élan vital nomme un problème métaphysique de la nouveauté et non un processus biologique mesurable, une réfutation de la sélection naturelle ou une explication concurrente de l’évolution contemporaine.',
   'Les degrés du cône fournissent à Deleuze un schème de coexistence virtuelle, tandis que les lignes de vie actualisent des différences qualitatives. Chaque ligne conserve virtuellement quelque chose de la totalité : une frange d’instinct dans l’intelligence, une frange d’intelligence dans l’instinct. La séparation actuelle n’est jamais une pureté absolue.',
   'Le vivant est décrit comme poseur et résolveur de problèmes : par exemple, les formes de l’œil relativement à la lumière. Une solution peut être réussie dans son milieu tout en arrêtant relativement un mouvement de création. Cela ne constitue pas un jugement de valeur biologique sur les espèces.',
   'Le Tout ouvert n’est pas la somme de toutes les formes produites. Il ne contient pas les résultats comme un plan : les directions et les moyens se constituent au cours du mouvement. La finalité ainsi déplacée désigne une orientation qui se crée, et non une providence prévoyant les résultats.'
  ]},
  {title:'De la liberté à l’émotion créatrice et à l’ouverture mystique',from:13,to:16,lead:'Le dernier déplacement vers Les Deux Sources de la morale et de la religion n’est pas une morale plaquée sur la biologie : il interroge la capacité d’une ligne actuelle à rouvrir le mouvement créateur.',notes:[
   'Bergson fait du cerveau un centre d’indétermination : l’écart matériel entre excitation et réaction laisse place à plusieurs réponses et à l’actualisation de la mémoire. L’intérêt philosophique de l’intervalle est qu’une conduite peut exprimer la durée personnelle, sans invoquer un supplément de force spirituelle mesurable.',
   'L’intelligence organise des moyens mais ne suffit pas à fonder la cohésion sociale. Obligation et fonction fabulatrice jouent le rôle d’un instinct virtuel de l’intelligence : stabiliser la société close. Le second écart entre intelligence individuelle et pression sociale prépare une ouverture différente de l’intervalle sensorimoteur.',
   'L’émotion créatrice n’est pas un affect ordinaire simplement plus intense : au lieu de découler d’une représentation, elle engendre des représentations et des idées. Personnelle sans être individuelle, elle traverse les limites de la société close. Deleuze y lit une mémoire cosmique et une genèse de l’intuition ; la musique est un cas privilégié, sans exclure les arts de fabulation.',
   'Le philosophe recoupe des lignes de faits et atteint une probabilité qualitative ; le mystique, chez Bergson, prolonge l’émotion créatrice dans l’action, notamment dans son interprétation de la mystique chrétienne. Deleuze en fait la limite active de la méthode, non un quatrième concept après durée, mémoire et élan vital. La certitude de cette expérience ne devient pas pour le philosophe une démonstration de Dieu ou de l’immortalité ; il la considère du dehors.'
  ]}
 ]
};

/* V11.07: one reading, one analytical level. The historic Atlas 1 renderer
   remains the authority for the unedited source; the former general guide is
   deliberately not reproduced in the experimental dossier. */
const bergsonLocalGloss=new Map();
const deepThemes={one:'Méthode',two:'Durée et multiplicité',three:'Mémoire et subjectivité',four:'Temps et Nature',five:'Vie et création'};
function reviseBergsonDepth(target,k){
 const fold=target.querySelector('.a0-inline-chapter'),body=fold?.querySelector(':scope > .bodytext'),flow=fold?.querySelector('.a0-argument-flow');if(!fold||!body||!flow)return;
 const units=[...flow.querySelectorAll('.a0-reading-argument')],groups=bergsonDeep[k];if(!groups||groups.reduce((n,g)=>n+g.notes.length,0)!==units.length)throw Error('Repères non concordants : '+k);
 fold.querySelector(':scope > summary h3').textContent='Approfondir le chapitre';
 const count=fold.querySelector('.a0-chapter-meta');count.textContent=units.length+' repères · '+groups.length+' questions de fond';
 // The introduction and the three generic summaries have already done their
 // job in the main course. Replace them, not add another layer.
 for(const node of [...body.children])if(node.matches('p'))node.remove();
 fold.querySelector(':scope > .a0-chapter-context')?.remove();
 const first=document.createElement('p');first.className='a0-depth-intro';first.textContent='Ces questions reprennent les passages du livre qui demandent un examen plus précis. Les références de lecture restent celles du chantier V10 ; le découpage et les reformulations sont les nôtres.';
 const controls=document.createElement('div');controls.className='a0-depth-tools';controls.innerHTML=button('Tout lire','data-a0-deep-all="'+e(k)+'" aria-expanded="false"','a0-deep-all');
 flow.replaceChildren(first,controls);
 groups.forEach((g,i)=>{
  const d=document.createElement('details');d.id='a0-deep-'+k+'-'+(i+1);d.className='a0-depth-theme';d.dataset.a0DepthTheme=k;
  d.innerHTML='<summary><span>'+e(g.title)+'</span></summary><p class="a0-theme-lead">'+e(g.lead)+'</p>';
  for(let n=g.from;n<=g.to;n++){
   const article=units[n-1];article.id='a0-unit-'+k+'-'+n;const content=article.querySelector('.bodytext'),source=content.querySelector('.a0-unit-source');
   const p=document.createElement('p');p.className='a0-depth-comment';p.textContent=g.notes[n-g.from];
   content.replaceChildren(p,source);source.querySelector('b').textContent='Passages :';d.append(article);
  }
  flow.append(d);
 });
 const extras=fold.querySelector('.a0-chapter-support'),practice=fold.querySelector('.a0-chapter-practice'),refs=fold.querySelector('.a0-chapter-references');
 extras.id='a0-tables-'+k;extras.querySelector(':scope > summary').textContent='Tableaux de travail ('+extras.querySelectorAll('table').length+')';
 practice.id='a0-ateliers-'+k;practice.querySelector(':scope > summary').textContent='Ateliers corrigés ('+practice.querySelectorAll('[data-a1-bergson-deleuze-'+k+'-lab]').length+')';
 refs.id='a0-sources-'+k;refs.querySelector(':scope > summary').textContent='Textes, références et état de lecture';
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
 const mk=(name,definition='')=>{if(names.has(name))return '';names.add(name);if(definition)bergsonLocalGloss.set(name,corrections[name]||definition);return button(name,'data-a0-local-term="'+e(name)+'"','a0-gloss-term')};
 const html=groups.map(g=>{const title=text(g.querySelector('h4'));return '<section class="a0-gloss-group"><h4>'+e(title)+'</h4><div class="a0-gloss-terms">'+[...g.querySelectorAll('.term-card')].map(b=>mk(text(b.querySelector('b')),text(b.querySelector('span > span')))).join('')+'</div></section>'}).join('');
 const remaining=existing.filter(n=>!names.has(n));
 const extra=remaining.length?'<section class="a0-gloss-group"><h4>Autres notions contextualisées</h4><div class="a0-gloss-terms">'+remaining.map(n=>mk(n)).join('')+'</div></section>':'';
 gloss.id='a0-bergson-glossary';gloss.replaceChildren();gloss.innerHTML='<summary>Glossaire du Bergsonisme</summary>'+html+extra;
 alias(gloss,'a1ped-work-bergson-10',gloss.id);alias(gloss,old.id,gloss.id);
 // The original transversal index is a network, not the local glossary.
 
}
function retargetBergsonMap(map){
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
  'Pourquoi une bonne réponse peut-elle échouer si la question est mal posée ? Partir d’une situation concrète pour comprendre la méthode de Bergson.',
  'Pourquoi entendre une mélodie n’est-il pas la même chose que compter ses notes ? Comprendre la durée et les deux manières de former un ensemble.',
  'Comment un événement passé peut-il encore compter dans notre présent ? Distinguer souvenir, action présente et conservation du passé.',
  'Comment des changements de rythmes différents peuvent-ils avoir lieu ensemble ? Distinguer la coexistence des durées et la mesure physique.',
  'Comment une forme nouvelle se crée-t-elle plutôt que d’exécuter un plan ? Comprendre la différenciation, le virtuel et l’ouverture.'
 ];
 panel.querySelectorAll('[data-a0-reader-preview="chapter"]').forEach((b,i)=>{b.dataset.a0CourseTarget='a0-course-'+chapterKeys[i];b.dataset.a0PreviewSummary=previewSummaries[i];});
 reviseBergsonGloss(panel,oldGloss,oldConcepts);
 const transforms=panel.querySelector('[data-a1-bergson-reader-transformations]')?.closest('details'),raccord=panel.querySelector(':scope > .a1matrix-links > button[data-a1-bergson-target]')?.parentElement;
 const links=document.createElement('details');links.className='a0-annex-group';links.id='a0-annex-links';links.innerHTML='<summary>Accès aux dossiers liés</summary>';if(transforms)links.append(transforms);if(raccord)links.append(raccord);if(oldConcepts){oldConcepts.querySelector('h3').textContent='Notions transversales';links.append(oldConcepts)}
 annex.querySelector('summary').after(links);
 // One concise index for the second level, accessible without searching passages.
 const idx=document.createElement('details');idx.id='a0-depth-index';idx.className='a0-depth-index';idx.innerHTML='<summary>Approfondissements par question</summary><div class="a0-depth-index-list">'+chapterKeys.map((k,i)=>'<section><h4>'+e(chapterNames[i])+'</h4>'+bergsonDeep[k].map((g,j)=>button(g.title,'data-a0-jump="a0-deep-'+k+'-'+(j+1)+'"','a0-index-question')).join('')+'</section>').join('')+'</div>';
 chPanel.after(idx);
 // Retain the former overall exercise as the cross-chapter check, separate from
 // chapter workshops. Its six questions are replaced by three integrative ones.
 const end=c.querySelector('#a0-course-end');const assessment=document.createElement('details');assessment.id='a0-bergson-bilan';assessment.className='a0-bilan';
 assessment.innerHTML='<summary>Mettre les cinq chapitres en relation</summary><p>Essaie de reconstruire l’enchaînement sans relire les définitions.</p>'+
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
 deNoiseTerms(c);if(r==='work-bergson')installBergsonCourse(c,hero);categorize(c);setToc();decorateTables(c);decorateDetails(c);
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
 if(!r.hook&&!r.definition&&!Object.keys(r.regimes).length&&!(activeRoute==='work-bergson'&&bergsonLocalGloss.has(name))){navigate('concept/'+encodeURIComponent(name));return}
 const [p]=split(activeRoute);
 const preferred=[...(WORK_GLOSS_CONTEXT[p]||[]),p==='author-bergson'?'Le Bergsonisme':''].filter(Boolean).find(k=>r.regimes[k]);
 const localDef=p==='work-bergson'&&(!preferred||['Liberté','Sujet','Finalité','Perception pure'].includes(name))?bergsonLocalGloss.get(name):'';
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
 if('a0LocalTerm'in a){definition(a.a0LocalTerm);return}
 if('a0MapAll'in a){const ds=[...main().querySelectorAll('#a0-map-shell details.a1kant-extra')],open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);b.setAttribute('aria-expanded',String(open));b.textContent=open?'Replier les six volets':'Ouvrir les six volets';savePosition();return}
 if('a0DeepAll'in a){const ds=[...main().querySelectorAll('[data-a0-depth-theme="'+a.a0DeepAll+'"]')],open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);b.setAttribute('aria-expanded',String(open));b.textContent=open?'Replier les questions':'Tout lire';savePosition();return}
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
 lastDetails=open.at(-1)||null;const f=app.querySelector('.a0-bottom-tools');f.hidden=!lastDetails;f.querySelector('button').textContent=lastDetails?.matches('.a0-inline-chapter')?'Fermer le chapitre':'Fermer le volet';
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
PAGE_HANDLERS.atlas0=app;
afterRender=function(p,arg){baseAfter(p,arg);if(p==='atlas0')mounted();else{activeRoute='';jumpStack=[];lastDetails=null}};
document.addEventListener('click',onClick,true);
document.addEventListener('toggle',event=>{if(active()&&event.target.matches?.('details[data-a0-detail]')){updateProgress();savePosition()}},true);
window.addEventListener('scroll',()=>{if(!active()||!document.querySelector('.a0-app'))return;updateProgress();clearTimeout(scrollTimer);scrollTimer=setTimeout(savePosition,130)},{passive:true});
window.addEventListener('resize',()=>{if(active())requestAnimationFrame(updateProgress)},{passive:true});
window.addEventListener('pagehide',()=>{if(active())savePosition()});
window.ATLAS0_V11=Object.freeze({version:'0.7',prototype:true,source:'Atlas 1',sourceMain,route,savePosition});
if(active())render();
})();
