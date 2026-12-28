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
if(store.bergsonLayout!==6){delete store['work-bergson'];store.trail=store.trail.filter(t=>t.route!=='work-bergson');store.bergsonLayout=6;persist()}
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
 const dest=document.getElementById(id);if(!dest)return false;
 if(remember){jumpStack.push({y:window.scrollY,focus:document.activeElement?.id||''});if(jumpStack.length>24)jumpStack.shift();updateReturn()}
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
 if(jumpStack.length){const pos=jumpStack.pop();window.scrollTo({top:pos.y,behavior:'auto'});if(pos.focus)document.getElementById(pos.focus)?.focus({preventScroll:true});updateReturn();savePosition();return}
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
  if(section.matches('[data-a0-inline-section],[data-a0-course-section],.a0-course-archive,.a0-app[data-a0-route="work-bergson"] #a1-bergson-reader'))return;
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
/* One main reading path; scholarly material remains in place as optional study.
   No original paragraph, table, anchor or link is copied/discarded. */
function installBergsonCourse(c,hero){
 const panel=c.querySelector('#a1-bergson-reader'),map=c.querySelector('#a0-map-shell'),annex=c.querySelector('#a0-annexes');if(!panel||!hero)return;
 const original=[...c.children];const detailed=new Map(chapterKeys.map(k=>[k,c.querySelector('[data-a0-chapter="'+k+'"]')]));
 if(detailed.size!==5||[...detailed.values()].some(n=>!n))return;
 const archive=document.createElement('details');archive.className='section-card a0-course-archive';archive.id='a0-course-archive';archive.innerHTML='<summary><h3>Guide analytique et travaux complémentaires</h3></summary>';
 const oldIntro=hero.querySelector(':scope > p');if(oldIntro){const p=document.createElement('p');p.textContent='Comment comprendre le changement, le passé et la création ?';oldIntro.before(p);archive.append(oldIntro)}
 original.forEach((node,i)=>{if([hero,panel,map,annex,...detailed.values()].includes(node))return;if(!node.id)node.id='a0-course-original-'+i;archive.append(node)});
 const frag=document.createDocumentFragment();
 bergsonCourse.forEach(ch=>{
  const section=document.createElement('section');section.className='section-card a0-course-section';section.id='a0-course-'+ch.key;section.dataset.a0CourseSection=ch.key;
  section.innerHTML='<h3>'+e(ch.title)+'</h3><div class="bodytext a0-course-body">'+ch.html+'</div>';
  const deep=detailed.get(ch.key);if(deep){
   const index=chapterKeys.indexOf(ch.key),fold=deep.querySelector('.a0-inline-chapter');const heading=fold?.querySelector(':scope > summary h3');if(heading)heading.textContent='Approfondissement · '+chapterNames[index];
   const note=deep.querySelector('.a0-chapter-context');if(note&&note.firstChild)note.firstChild.textContent='Guide analytique : ';
   if(fold)fold.open=false;section.append(deep);
  }
  frag.append(section);
 });
 hero.after(frag);c.append(panel);if(map)c.append(map);c.append(archive);if(annex)c.append(annex);
 const previewSummaries=[
  'Pourquoi une bonne réponse peut-elle échouer si la question est mal posée ? Partir d’une situation concrète pour comprendre la méthode de Bergson.',
  'Pourquoi entendre une mélodie n’est-il pas la même chose que compter ses notes ? Comprendre la durée et les deux manières de former un ensemble.',
  'Comment un événement passé peut-il encore compter dans notre présent ? Distinguer souvenir, action présente et conservation du passé.',
  'Comment des changements de rythmes différents peuvent-ils avoir lieu ensemble ? Distinguer la coexistence des durées et la mesure physique.',
  'Comment une forme nouvelle se crée-t-elle plutôt que d’exécuter un plan ? Comprendre la différenciation, le virtuel et l’ouverture.'
 ];
 panel.querySelectorAll('[data-a0-reader-preview="chapter"]').forEach((b,i)=>{b.dataset.a0CourseTarget='a0-course-'+chapterKeys[i];b.dataset.a0PreviewSummary=previewSummaries[i]+' Lecture principale, suivie de son approfondissement facultatif.'});
 const note=panel.querySelector('.a0-chapters-panel > .a0-chapter-context');if(note)note.textContent='Ces cinq entrées mènent à la lecture principale. Chaque chapitre contient son étude approfondie, ses tableaux, ses ateliers et ses sources si tu souhaites aller plus loin.';
 const help=map?.querySelector('.a1matrix-help');if(help)help.textContent=help.textContent.replace('Les titres des lignes mènent aux sections du guide.','Les titres des lignes mènent aux sections du guide analytique conservé en fin de dossier.');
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
function onClick(ev){
 const b=ev.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(!b.closest('.a0-app'))return;
 if('a0Menu'in a){closeDialog();openDrawer();return}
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
function closeReadingDetail(d){d.open=false;const focus=d.matches('[data-a0-map-in-panel]')?document.querySelector('[data-a0-preview="map"]'):d.querySelector('summary');if(focus){focus.scrollIntoView({block:'start'});focus.focus({preventScroll:true})}}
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
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(pendingJump){const id=pendingJump;pendingJump='';if(!reveal(id,false))window.scrollTo(0,Number(state.y)||0)}else window.scrollTo(0,Number(state.y)||0);updateProgress()}));
}
PAGE_HANDLERS.atlas0=app;
afterRender=function(p,arg){baseAfter(p,arg);if(p==='atlas0')mounted();else{activeRoute='';jumpStack=[];lastDetails=null}};
document.addEventListener('click',onClick,true);
document.addEventListener('toggle',event=>{if(active()&&event.target.matches?.('details[data-a0-detail]')){updateProgress();savePosition()}},true);
window.addEventListener('scroll',()=>{if(!active()||!document.querySelector('.a0-app'))return;updateProgress();clearTimeout(scrollTimer);scrollTimer=setTimeout(savePosition,130)},{passive:true});
window.addEventListener('resize',()=>{if(active())requestAnimationFrame(updateProgress)},{passive:true});
window.addEventListener('pagehide',()=>{if(active())savePosition()});
window.ATLAS0_V11=Object.freeze({version:'0.6',prototype:true,source:'Atlas 1',sourceMain,route,savePosition});
if(active())render();
})();
