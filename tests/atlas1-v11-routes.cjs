const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
(async()=>{const browser=await chromium.launch();try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.goto(BASE);
 await page.waitForFunction(()=>window.ATLAS1_V11?.version==='11.66');
 const report=await page.evaluate(()=>{
  const spAuditCross=[["route-being-immanence","i-production","ex","xi"],["route-subject","ii-esprit","ex","xii"],["route-image-thought","v-connaissance","ex","xvii"],["route-time","v-eternite","ex","xix"],["route-law","iv-commun","",""],["interlude-emp-rat","ii-communes","ex","xvii"],["interlude-prag","iv-commun","pr","6"],["route-difference","i-distinction","ex","ii"],["work-mp","v-aptitudes","pr","6"],["work-ao","iii-imitation","pr","2"],["transversal-anti-judgment","iv-preface","pr","2"],["route-transc-genesis","i-production","ex","xi"],["route-sense-event","iii-primitifs","ex","xiv"],["interlude-phenom","ii-esprit","ex","vi"],["interlude-struct","ii-composition","ex","xiii"],["interlude-psy","iii-conatus","pr","2"],["interlude-french-theory","i-production","ex","xi"],["interlude-analytic","ii-premisses","ex","viii"],["work-dr","i-distinction","ex","xi"],["work-qlp","i-production","ex","xi"],["work-cc","iv-joie","pr","2"],["author-descartes","ii-ordre","ex","vi"],["author-leibniz","i-distinction","ex","ii"],["author-scot","i-distinction","ex","iii"],["author-nietzsche","iii-activite","pr","2"]],spAuditPolitical=[["route-law","II.13"],["route-being-immanence","II.3"],["route-subject","II.9"],["route-capital-control","VI.5"],["route-history-becoming","V.7"],["interlude-emp-rat","II.13"],["interlude-prag","I.6"],["author-hume","II.13"],["work-es","II.12"],["author-foucault","III.8"],["work-foucault","III.2"],["work-ao","V.4"],["work-mp","II.13"]],spAuditTerms=[["Immanence","i-production","ex","xi","Immanence","I"],["Mode fini","i-finis","ex","xii","Mode","I"],["Parallélisme","ii-ordre","ex","vi","Parallélisme","II"],["Puissance","i-puissance","ex","v","Puissance","I"],["Conatus","iii-conatus","ex","xiv","Conatus","III"],["Désir","iii-conatus","pr","4","Désir","III"],["Affection","ii-imagination","ex","xiv","Affection","II"],["Affect","iii-premisses","ex","xiv","Affect","III"],["Passion / action","iii-activite","pr","4","Passion","III"],["Joie / tristesse","iii-primitifs","pr","2","Joie","III"],["Bon / mauvais","iv-preface","pr","2","Bien","IV"],["Notion commune","ii-communes","ex","xvii","Notions communes","II"],["Genres de connaissance","ii-genres","ex","xix","Genres de connaissance","II"],["Troisième genre","v-science","ex","xix","Troisième genre de connaissance","V"],["Éternité","v-eternite","ex","xix","Éternité","V"],["Béatitude","v-beatitude","ex","xix","Béatitude","V"],["Pouvoir d’être affecté","v-aptitudes","pr","6","Aptitude corporelle","V"],["Éthologie","v-aptitudes","pr","6","Aptitude corporelle","V"]],spAuditAuthorTerms={"ontologie":[["Substance","I"],["Attribut","I"],["Mode","I"],["Immanence","I"],["Nécessité","I"]],"connaissance":[["Parallélisme","II"],["Imagination","II"],["Idée adéquate","II"],["Notions communes","II"],["Genres de connaissance","II"]],"individu":[["Individu","II"],["Rapport de mouvement et de repos","II"],["Conatus","III"],["Aptitude corporelle","IV"]],"affects":[["Affection","III"],["Affect","III"],["Conatus","III"],["Désir","III"],["Joie","III"],["Tristesse","III"],["Passion","III"],["Action","III"]],"liberte":[["Nécessité","V"],["Liberté finie","V"],["Notion commune","V"],["Troisième genre de connaissance","V"],["Éternité","V"],["Béatitude","V"]],"politique":[["Droit naturel","IV"],["Droit civil","IV"],["Cité","IV"],["Concorde","IV"],["Multitude","TP"],["Souveraineté","TP"],["Liberté de philosopher","TTP"]]};
  const spAuditCrossId=r=>'a0-spinoza-cross-'+r,spAuditPolId=r=>'a0-spinoza-pol-'+r,spAuditNetworkId=r=>'a0-spinoza-network-'+r,spAuditTPId=n=>'a0-spinoza-tp-'+n.replace('.','-'),spAuditRoute=type=>type==='ex'?'work-spinoza-expression':'work-spinoza-pratique',spAuditFocus=(type,k)=>type==='ex'?'a0-sp-ex-'+k:'a0-sp-pr-section-'+k;
  const records=[...AUTHORS,...WORKS,...ROUTES,...INTERLUDES];
  const index=['atlas1','authors','works','concepts','glossary','routes','interludes'];
  const paths=[...new Set([...index,...records.map(r=>r.page),...Object.keys(PAGE_HANDLERS).filter(k=>k.startsWith('transversal-')),...['Durée','Différence','Individuation'].map(s=>'concept/'+encodeURIComponent(s))])];
  const failures=[],whLinks=[],whDestinations={},whNotes=[],peirceLinks=[],peirceNotes=[],riemannLinks=[],riemannNotes=[],lautmanLinks=[],lautmanNotes=[],maimonLinks=[],maimonNotes=[],tgLinks=[],tgSides=[],tgNotes=[],tgAnnexes={},teLinks=[],teNotes=[],teSides=[],teAnnexes={},teStages={},teTermButtons={},oiLinks=[],oiNotes=[],oiAnnexes={},oiStages={},oiTerms={},loLinks=[],loNotes=[],loAnnexes={},loStages={},loTerms={},caLinks=[],caNotes=[],caAnnexes={},caStages={},caTerms={},hiLinks=[],hiNotes=[],hiAnnexes={},hiStages={},hiTerms={},suLinks=[],suNotes=[],suAnnexes={},suStages={},suTerms={},diLinks=[],diNotes=[],diAnnexes={},diStages={},diTerms={},imLinks=[],imNotes=[],imAnnexes={},imStages={},imTerms={},afLinks=[],afNotes=[],afStages={},afTerms={},deLinks=[],deNotes=[],deStages={},deTerms={},muLinks=[],muNotes=[],muStages={},muTerms={},arLinks=[],arNotes=[],arStages={},arTerms={},laLinks=[],laNotes=[],laStages={},laTerms={},inLinks=[],inNotes=[],inStages={},inTerms={},geLinks=[],geNotes=[],geStages={},geTerms={},etLinks=[],etNotes=[],etStages={},etTerms={},scLinks=[],scNotes=[],scStages={},scTerms={},coLinks=[],coNotes=[],coStages={},coTerms={};
  const auditSpecs={"route-transc-genesis": ["a0-tg-map", 4, "tg"], "route-difference": ["a0-di-map", 12, "di"], "route-being-immanence": ["a0-oi-map", 7, "oi"], "route-individuation-intensity-form": ["a0-in-map", 14, "in"], "route-science-mathematics-philosophy": ["a0-sc-map", 14, "sc"], "route-subject": ["a0-su-map", 10, "su"], "route-sense-event": ["a0-te-sense-map", 5, "te-sense"], "route-image-thought": ["a0-im-map", 12, "im"], "route-time": ["a0-te-time-map", 8, "te-time"], "route-body-affects": ["a0-af-map", 12, "af"], "route-multiplicities-assemblages": ["a0-mu-map", 13, "mu"], "route-art-sensation-creation": ["a0-ar-map", 14, "ar"], "route-language-signs-enunciation": ["a0-la-map", 14, "la"], "route-territory-space-geophilosophy": ["a0-ge-map", 14, "ge"], "route-history-becoming": ["a0-hi-map", 9, "hi"], "route-law": ["a0-lo-map", 8, "lo"], "route-capital-control": ["a0-ca-map", 9, "ca"], "route-desire-production": ["a0-de-map", 14, "de"], "route-ethics-evaluation-judgment": ["a0-et-map", 14, "et"], "route-community-resistance-people": ["a0-co-map", 14, "co"]},auditRoutes={},auditLinks=[],auditCatalog={};
  const editorialRows=[],catalogueMap=new Map(records.map(rec=>[rec.page,rec]));
  const editorialGloss={raw:Object.keys(GLOSS).length,rawContexts:Object.values(GLOSS_CONTEXTS).reduce((sum,r)=>sum+Object.keys(r).length,0),contextRegimes:new Set(Object.values(GLOSS_CONTEXTS).flatMap(r=>Object.keys(r))).size,definitionsWithoutText:Object.keys(GLOSS).filter(n=>!GLOSS[n].definition?.trim()),definitionsWithoutSource:Object.keys(GLOSS).filter(n=>!GLOSS[n].sources?.trim()),definitionsWithoutContext:Object.keys(GLOSS).filter(n=>!Object.keys(glossaryRegimes(n)).length),missingConceptDefinitions:CONCEPT_NAV_TERMS.filter(n=>!GLOSS[n]),concepts:new Set(CONCEPT_NAV_TERMS).size,contextsWithoutText:Object.entries(GLOSS_CONTEXTS).flatMap(([term,regimes])=>Object.entries(regimes).filter(([r,c])=>!c.definition?.trim()||!c.sources?.trim()).map(([r])=>[term,r]))};
  for(const route of paths){try{
   history.replaceState(null,'','#/'+route);render();
   const root=document.querySelector('.a0-app'),s=document.querySelector('#a0-content'),issues=[];
   const spScope=(selector)=>s.querySelector(selector)||s.querySelector(selector.replace(/^#([^ ]+) /,'#$1-support '))||s.querySelector(selector.replace(/^#([^ ]+) /,'#$1-sources '));
   const originalScope=id=>{const reading=s.querySelector('#'+id);if(!reading)return null;const roots=[reading,...s.querySelectorAll('[data-sp-original-part="'+id+'"]')];return {querySelectorAll:sel=>roots.flatMap(n=>[...n.querySelectorAll(sel)]),querySelector:sel=>roots.map(n=>n.querySelector(sel)).find(Boolean)||spScope(sel)}};
   if(!root||!s||!s.textContent.trim())issues.push('missing reader');
   if(document.documentElement.scrollWidth>innerWidth+2)issues.push('overflow '+document.documentElement.scrollWidth);
   if(/^(author|work|interlude)-/.test(route)&&catalogueMap.has(route)){
    const record=catalogueMap.get(route),type=route.split('-')[0];
    const mainText=[...s.querySelectorAll('p')].filter(n=>!n.closest('details')&&!n.matches('.source-note,.a0-origin')).map(n=>n.textContent.trim()).filter(Boolean);
    const maps=[...s.querySelectorAll('.a1matrix-card,#a0-map-shell')];
    const targets=new Set();for(const n of s.querySelectorAll('button,a')){
     const nav=n.dataset.a0Nav||n.getAttribute('onclick')?.match(/go\(['"]([^'"]+)['"]\)/)?.[1];if(nav&&catalogueMap.has(nav)&&nav!==route)targets.add(nav);
     for(const [key,val] of Object.entries(n.dataset))if(/^a0.+Dest$/.test(key)&&catalogueMap.has(val)&&val!==route)targets.add(val);
    }
    editorialRows.push({route,type,tier:record.tier||'',proseParagraphs:mainText.length,proseWords:mainText.join(' ').split(/\s+/).filter(Boolean).length,tables:s.querySelectorAll('table').length,maps:maps.length,mapTables:maps.reduce((sum,n)=>sum+n.querySelectorAll('table').length,0),mapReachable:maps.some(n=>!!n.getClientRects().length),linkedDossiers:targets.size,explicitQuestionPanels:[...s.querySelectorAll('details > summary')].filter(n=>/^Question de (travail|compréhension)/.test(n.textContent.trim())).length});
   }

   for(const [rs,anchor,key] of [['route-being-immanence','a0-oi-map','ordre'],['route-subject','a0-su-map','reflexivite'],['route-body-affects','a0-af-map','composition'],['route-individuation-intensity-form','a0-in-map','composition'],['route-image-thought','a0-im-map','imagination'],['route-science-mathematics-philosophy','a0-sc-map','communes'],['route-ethics-evaluation-judgment','a0-et-map','volonte'],['work-spinoza-expression','a0-sp-ex-xvii','communes'],['work-spinoza-pratique','a0-sp-pr-section-6','composition']])if(route===rs&&!spScope('#'+anchor+' [data-a0-np-dest="author-spinoza"][data-a0-np-focus="a0-eth-ii-'+key+'"]'))issues.push('Ethique II reverse link '+anchor);
   for(const [rs,anchor,key] of [['route-body-affects','a0-af-map','primitifs'],['route-desire-production','a0-de-map','conatus'],['route-subject','a0-su-map','activite'],['route-image-thought','a0-im-map','association'],['route-time','a0-te-time-map','fluctuation'],['route-ethics-evaluation-judgment','a0-et-map','raison'],['route-community-resistance-people','a0-co-map','social'],['route-being-immanence','a0-oi-map','conatus'],['work-spinoza-expression','a0-sp-ex-xix','raison'],['work-spinoza-pratique','a0-sp-pr-section-2','primitifs']])if(route===rs&&!spScope('#'+anchor+' [data-a0-np-dest="author-spinoza"][data-a0-np-focus="a0-eth-iii-'+key+'"]'))issues.push('Ethique III reverse link '+anchor);
   for(const [rs,anchor,key] of [["route-ethics-evaluation-judgment","a0-et-map","preface"],["route-body-affects","a0-af-map","forces"],["route-desire-production","a0-de-map","desir"],["route-time","a0-te-time-map","choix"],["route-being-immanence","a0-oi-map","finitude"],["route-subject","a0-su-map","soi"],["route-community-resistance-people","a0-co-map","commun"],["route-law","a0-lo-map","cite"],["route-capital-control","a0-ca-map","app-4"],["route-image-thought","a0-im-map","verite"],["route-individuation-intensity-form","a0-in-map","corps"],["work-spinoza-expression","a0-sp-ex-xviii","desir"],["work-spinoza-pratique","a0-sp-pr-section-2","joie"]])if(route===rs&&!spScope('#'+anchor+' [data-a0-np-dest="author-spinoza"][data-a0-np-focus="a0-eth-iv-'+key+'"]'))issues.push('Ethique IV reverse link '+anchor);
   for(const [rs,anchor,key] of [["route-ethics-evaluation-judgment","a0-et-map","beatitude"],["route-body-affects","a0-af-map","connaissance"],["route-desire-production","a0-de-map","desir"],["route-time","a0-te-time-map","eternite"],["route-being-immanence","a0-oi-map","expression"],["route-subject","a0-su-map","preface"],["route-community-resistance-people","a0-co-map","remedes"],["route-image-thought","a0-im-map","associations"],["route-individuation-intensity-form","a0-in-map","aptitudes"],["work-spinoza-expression","a0-sp-ex-xix","expression"],["work-spinoza-pratique","a0-sp-pr-section-2","beatitude"]])if(route===rs&&!spScope('#'+anchor+' [data-a0-np-dest="author-spinoza"][data-a0-np-focus="a0-eth-v-'+key+'"]'))issues.push('Ethique V reverse link '+anchor);
   const treRemote=[["vie","work-spinoza-pratique","a0-sp-pr-section-1"],["perceptions","interlude-emp-rat","a0-spinoza-cross-interlude-emp-rat"],["erreur","author-descartes","a0-spinoza-cross-author-descartes"],["langage","route-image-thought","a0-spinoza-cross-route-image-thought"],["perceptions","work-spinoza-expression","a0-sp-ex-xvii"]];
   for(const [key,rs,id] of treRemote)if(route===rs&&!spScope('#'+id+' [data-tre-return="'+key+'"] [data-a0-np-focus="a0-tre-'+key+'"]'))issues.push('TRE reverse link '+rs);
   const smSpecs=[['author-stoiciens','stoic','manuel',10,4,2],['author-stoiciens','stoic','entretiens',28,13,6,3],['author-marx','marx','introduction',12,4,3],['author-marx','marx','capital-i',28,20,7,2]];
   for(const [rs,kind,book,count,terms,links,sources=1] of smSpecs)if(route===rs){
    const id='a0-original-'+kind+'-'+book,el=s.querySelector('#'+id);
    if(!el||el.querySelectorAll('[data-sm-unit]').length!==count||el.querySelectorAll('[data-sm-prose] > p').length!==count*3||el.querySelectorAll('[data-sm-unit] a,[data-sm-unit] button').length||el.querySelectorAll('#'+id+'-map tbody tr').length!==count||el.querySelectorAll('#'+id+'-support [data-a0-context-regime]').length!==terms||el.querySelectorAll('#'+id+'-support [data-a0-np-dest]').length!==links||el.querySelectorAll('#'+id+'-sources a[href^="https://"]').length!==sources)issues.push('missing corpus '+id);
   }
   for(const [rs,id,author,target] of [['work-lds','a0-la-x-lds-prop','author-stoiciens','a0-original-stoic-manuel-i-ii'],['route-ethics-evaluation-judgment','a0-et-map','author-stoiciens','a0-original-stoic-manuel-vii-xi'],['work-ao','a0-de-x-ao-synth','author-marx','a0-original-marx-introduction-ii-a-besoin'],['route-capital-control','a0-ca-map','author-marx','a0-original-marx-introduction-ii-b'],['work-mp','a0-ge-x-mp13','author-marx','a0-original-marx-introduction-iii-histoire'],['route-capital-control','a0-ca-map','author-marx','a0-original-marx-capital-i-ch1-iv'],["route-ethics-evaluation-judgment","a0-et-map","author-stoiciens","a0-original-stoic-entretiens-i-1-2"],["work-lds","a0-la-x-lds-prop","author-stoiciens","a0-original-stoic-entretiens-i-7-8"],["route-body-affects","a0-af-map","author-stoiciens","a0-original-stoic-entretiens-i-11-12"],["work-ao","a0-de-x-ao-social","author-marx","a0-original-marx-capital-i-ch2-cristal"],["route-capital-control","a0-ca-map","author-marx","a0-original-marx-capital-i-ch3-iia-coupure"],["work-ao","a0-de-x-ao-production","author-marx","a0-original-marx-capital-i-ch3-iiib-paiement"],["route-ethics-evaluation-judgment","a0-et-map","author-stoiciens","a0-original-stoic-entretiens-ii-5-6"],["route-body-affects","a0-af-map","author-stoiciens","a0-original-stoic-entretiens-ii-17-18"],["route-time","a0-te-time-map","author-stoiciens","a0-original-stoic-entretiens-ii-19"],["work-ao","a0-de-x-ao-social","author-marx","a0-original-marx-capital-i-ch4-sujet"],["route-capital-control","a0-ca-map","author-marx","a0-original-marx-capital-i-ch6-double-liberte"],["work-ao","a0-de-x-ao-production","author-marx","a0-original-marx-capital-i-ch6-propriete"]]){
    if(route===rs&&!s.querySelector('#'+id+' [data-sm-return] [data-a0-np-dest="'+author+'"][data-a0-np-focus="'+target+'"]'))issues.push('missing original return '+target);
    if(route===author&&(!s.querySelector('[data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]')||!s.querySelector('#'+target)))issues.push('missing original outgoing '+target);
   }
   if(route==='author-spinoza'){
    const tre=originalScope('a0-tre-reading'),arch=s.querySelector('#a0-tre-references');
    if(tre?.querySelectorAll('[data-tre-unit]').length!==12||tre.querySelectorAll('[data-tre-prose] > p').length!==36||tre.querySelectorAll('table').length!==4||arch?.querySelectorAll('[data-a1-spinoza-tie-paragraph]').length!==110||arch.querySelectorAll('[data-a1-spinoza-tie-author-note]').length!==31)issues.push('TRE reading and references');
    if(tre?.querySelectorAll('[data-a0-context-regime="Traité de l’amendement de l’intellect — Spinoza"]:not([data-sp-inline-term])').length!==28||s.querySelectorAll('[data-tre-local-return]').length!==7||s.querySelectorAll('[data-tre-author-link]').length!==1)issues.push('TRE local contexts and returns');
    for(const n of tre?.querySelectorAll('[data-a0-jump]')||[])if(!document.getElementById(n.dataset.a0Jump))issues.push('TRE missing target '+n.dataset.a0Jump);
    for(const [key,rs,id] of treRemote)if(!tre?.querySelector('#a0-tre-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('TRE forward link '+rs);
   }
   const ctRemote=[["dialogue","work-spinoza-expression","a0-sp-ex-xi"],["nature","work-spinoza-pratique","a0-sp-pr-section-2"],["cause","route-being-immanence","a0-spinoza-cross-route-being-immanence"],["connaitre","interlude-emp-rat","a0-spinoza-cross-interlude-emp-rat"]];
   for(const [key,rs,id] of ctRemote)if(route===rs&&!spScope('#'+id+' [data-ct-return="'+key+'"] [data-a0-np-focus="a0-ct-'+key+'"]'))issues.push('Court Traité reverse link '+rs);
   if(route==='author-spinoza'){
    const ct=originalScope('a0-ct-reading'),arch=s.querySelector('#a0-ct-references');
    const original=arch?.querySelectorAll('[data-a1-spinoza-ct-unit],[data-a1-spinoza-ct-second-unit],[data-a1-spinoza-ct-final-unit]');
    if(ct?.querySelectorAll('[data-ct-unit]').length!==16||ct.querySelectorAll('[data-ct-prose] > p').length!==48||ct.querySelectorAll('table').length!==5||original?.length!==41||arch.querySelectorAll('[data-a1-spinoza-ct-chapter-index]').length!==36)issues.push('Court Traité reading and references');
    if(s.querySelectorAll('[data-ct-local-return]').length!==9||s.querySelectorAll('[data-ct-author-link]').length!==1)issues.push('Court Traité local returns');
    const jumps=[...ct?.querySelectorAll('[data-a0-jump]')||[]].map(n=>document.getElementById(n.dataset.a0Jump));
    if(jumps.some(n=>!n)||new Set(jumps.filter(n=>n&&[...original].includes(n))).size!==41)issues.push('Court Traité source anchors');
    for(const [key,rs,id] of ctRemote)if(!ct?.querySelector('#a0-ct-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('Court Traité forward link '+rs);
   }
   const ppRemote=[["ppd","meyer","author-descartes","a0-spinoza-cross-author-descartes"],["ppd","corps","work-spinoza-expression","a0-sp-ex-vi"],["ppd","fragment","route-science-mathematics-philosophy","a0-sc-map"],["pm","simplicite","work-spinoza-expression","a0-sp-ex-i"],["pm","creation","work-spinoza-expression","a0-sp-ex-xi"],["pm","duree","route-time","a0-spinoza-cross-route-time"]];
   for(const [book,key,rs,id] of ppRemote)if(route===rs&&!spScope('#'+id+' [data-pp-return="'+book+'-'+key+'"] [data-a0-np-focus="a0-'+book+'-'+key+'"]'))issues.push('1663 reverse link '+id+' '+key);
   if(route==='author-spinoza'){
    const configs=[["ppd",14,42,49,"Principes de la philosophie de Descartes — Spinoza",67,'[data-a1-spinoza-ppd-prelude],[data-a1-spinoza-ppd-prop],[data-a1-spinoza-ppd-workshop],[data-a1-spinoza-ppd-second-prelude],[data-a1-spinoza-ppd-second-prop],[data-a1-spinoza-ppd-fragment-unit]'],["pm",11,33,44,"Pensées métaphysiques — Spinoza",18,'[data-a1-spinoza-pm-first]:not([data-a1-spinoza-pm-first=""]),[data-a1-spinoza-pm-unit],[data-a1-spinoza-pm-second-unit]']];
    for(const [book,units,paras,terms,reg,amount,selector] of configs){
     const root=originalScope('a0-'+book+'-reading'),arch=s.querySelector('#a0-'+book+'-references'),orig=arch?.querySelectorAll(selector);
     if(root?.querySelectorAll('[data-pp-unit]').length!==units||root.querySelectorAll('[data-pp-prose] > p').length!==paras||root.querySelectorAll('table').length!==4||orig?.length!==amount)issues.push(book+' reading and historical units');
     if(root?.querySelectorAll('[data-a0-context-regime="'+reg+'"]:not([data-sp-inline-term])').length!==terms||s.querySelectorAll('[data-pp-author-link="'+book+'"]').length!==1)issues.push(book+' contexts and author link');
     const jumps=[...root?.querySelectorAll('[data-a0-jump]')||[]].map(n=>document.getElementById(n.dataset.a0Jump));
     if(jumps.some(n=>!n)||new Set(jumps.filter(n=>n&&[...orig].includes(n))).size!==amount)issues.push(book+' source anchors');
    }
    if(s.querySelectorAll('[data-pp-local-return]').length!==16)issues.push('1663 local returns');
    for(const [book,key,rs,id] of ppRemote)if(!spScope('#a0-'+book+'-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('1663 forward link '+key);
   }
   const ttpRemote=[["preface","route-desire-production","a0-de-map"],["miracles","work-spinoza-expression","a0-sp-ex-xi"],["loi","work-spinoza-pratique","a0-sp-pr-section-2"],["methode","interlude-emp-rat","a0-spinoza-cross-interlude-emp-rat"],["droit","route-law","a0-spinoza-cross-route-law"],["transfert","route-community-resistance-people","a0-co-map"],["liberte","route-law","a0-lo-map"]];
   for(const [key,rs,id] of ttpRemote)if(route===rs&&!spScope('#'+id+' [data-ttp-return="'+key+'"] [data-a0-np-focus="a0-ttp-'+key+'"]'))issues.push('TTP reverse link '+id+' '+key);
   if(route==='author-spinoza'){
    const ttp=originalScope('a0-ttp-reading'),arch=s.querySelector('#a0-ttp-references');
    if(ttp?.querySelectorAll('[data-ttp-read-unit]').length!==21||ttp.querySelectorAll('[data-ttp-prose] > p').length!==63||ttp.querySelectorAll('table').length!==6||ttp.querySelectorAll('[data-ttp-note]').length!==35)issues.push('TTP reading and notes');
    if(ttp?.querySelectorAll('[data-a0-context-regime="Traité théologico-politique — Spinoza"]:not([data-sp-inline-term])').length!==87||s.querySelectorAll('[data-ttp-author-link]').length!==1||s.querySelectorAll('[data-ttp-local-return]').length!==13||s.querySelectorAll('[data-ttp-note-return]').length!==2)issues.push('TTP contexts and local returns');
    const checks=[['[data-a1-spinoza-ttp-unit]',21],['[data-a1-spinoza-ttp-lab]',24],['[data-a1-spinoza-ttp-index]',20],['[data-a1-spinoza-ttp-dogma]',7],['[data-a1-spinoza-ttp-religion-distinction]',6],['[data-a1-spinoza-ttp-herm-step]',5],['[data-a1-spinoza-ttp-politics]',6],['[data-a1-spinoza-ttp-internal-link]',5]];
    for(const [sel,count] of checks)if(arch?.querySelectorAll(sel).length!==count)issues.push('TTP historical '+sel+' expected '+count+' got '+arch?.querySelectorAll(sel).length);
    const jumps=[...ttp?.querySelectorAll('[data-a0-jump]')||[]].map(n=>document.getElementById(n.dataset.a0Jump));
    if(jumps.some(n=>!n))issues.push('TTP missing source anchor');
    for(const [sel,count] of [['[data-a1-spinoza-ttp-unit]',21],['[data-a1-spinoza-ttp-lab]',24],['[data-ttp-note]',35]])if(new Set(jumps.filter(n=>n?.matches(sel))).size!==count)issues.push('TTP incomplete access '+sel);
    for(const [key,rs,id] of ttpRemote)if(!spScope('#a0-ttp-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('TTP forward link '+key);
   }
   const tpcRemote=[["methode","route-body-affects","a0-af-map"],["droit","work-spinoza-expression","a0-sp-ex-xi"],["multitude","route-community-resistance-people","a0-co-map"],["competences","route-law","a0-lo-map"],["paix","work-spinoza-pratique","a0-sp-pr-section-2"],["monarchie","work-es","a0-spinoza-pol-work-es"],["syndics","author-foucault","a0-spinoza-pol-author-foucault"],["union","route-history-becoming","a0-spinoza-pol-route-history-becoming"],["affects","route-desire-production","a0-de-map"],["democratie","route-community-resistance-people","a0-co-map"]];
   for(const [key,rs,id] of tpcRemote)if(route===rs&&!spScope('#'+id+' [data-tpc-return="'+key+'"] [data-a0-np-focus="a0-tpc-'+key+'"]'))issues.push('TP reverse link '+id+' '+key);
   if(route==='author-spinoza'){
    const tp=originalScope('a0-tpc-reading'),arch=s.querySelector('#a0-tpc-references');
    if(tp?.querySelectorAll('[data-tpc-unit]').length!==38||tp.querySelectorAll('[data-tpc-prose] > p').length!==114||tp.querySelectorAll('table').length!==8)issues.push('TP continuous reading');
    if(tp?.querySelectorAll('[data-a0-context-regime="Traité politique — Spinoza"]:not([data-sp-inline-term])').length!==152||s.querySelectorAll('[data-tpc-local-return]').length!==20||s.querySelectorAll('[data-tpc-author-link]').length!==1)issues.push('TP contexts and local returns');
    const checks=[['[data-a1-spinoza-tp-article]',211],['[data-a1-spinoza-tp-lab]',32],['[data-a1-spinoza-tp-chain]',33],['[data-a1-spinoza-tp-preface]',1],['[data-a1-spinoza-tp-map]',9],['[data-a1-spinoza-tp-overview]',6],['[data-a1-spinoza-tp-regime]',3],['[data-a1-spinoza-tp-distinction]',6]];
    for(const [sel,count] of checks)if(arch?.querySelectorAll(sel).length!==count)issues.push('TP historical '+sel+' expected '+count+' got '+arch?.querySelectorAll(sel).length);
    const jumps=[...tp?.querySelectorAll('[data-a0-jump]')||[]].map(n=>document.getElementById(n.dataset.a0Jump));
    if(jumps.some(n=>!n))issues.push('TP missing target');
    for(const [sel,count] of [['[data-a1-spinoza-tp-article]',211],['[data-a1-spinoza-tp-lab]',32],['[data-a1-spinoza-tp-preface]',1]])if(new Set(jumps.filter(n=>n?.matches(sel))).size!==count)issues.push('TP incomplete access '+sel);
    for(const row of arch?.querySelectorAll('[data-a1-spinoza-tp-article]')||[]){const back=row.querySelector('[data-tpc-source-return] [data-a0-jump]');if(!back||!tp.querySelector('#'+back.dataset.a0Jump+' [data-a0-jump="'+row.id+'"]'))issues.push('TP source return '+row.id)}
    for(const [key,rs,id] of tpcRemote)if(!tp?.querySelector('#a0-tpc-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('TP forward link '+key);
   }
   const splRemote=[["substance","work-spinoza-expression","a0-sp-ex-xi"],["infini","route-science-mathematics-philosophy","a0-sc-map"],["ver","route-individuation-intensity-form","a0-in-map"],["mal","work-spinoza-pratique","a0-sp-pr-section-2"],["ethique-mal","route-ethics-evaluation-judgment","a0-et-map"],["libre-necessite","route-body-affects","a0-af-map"],["jelles50","route-law","a0-lo-map"],["methode","interlude-emp-rat","a0-spinoza-cross-interlude-emp-rat"],["cartesien","author-descartes","a0-spinoza-cross-author-descartes"],["modes-infinis","route-being-immanence","a0-oi-map"]];
   for(const [key,rs,id] of splRemote)if(route===rs&&!spScope('#'+id+' [data-spl-remote-return="'+key+'"] [data-a0-np-focus="a0-spl-'+key+'"]'))issues.push('Letters reverse link '+id+' '+key);
   if(route==='author-spinoza'){
    const spl=originalScope('a0-spl-reading'),arch=s.querySelector('#a0-spl-references');
    if(spl?.querySelectorAll('[data-spl-unit]').length!==39||spl.querySelectorAll('[data-spl-prose] > p').length!==117||spl.querySelectorAll('table').length!==9)issues.push('Letters continuous reading');
    if(spl?.querySelectorAll('[data-a0-context-regime="Correspondance — Spinoza"]:not([data-sp-inline-term])').length!==184||s.querySelectorAll('[data-spl-local-return]').length!==29||s.querySelectorAll('[data-spl-author-link]').length!==1)issues.push('Letters contexts or local returns '+s.querySelectorAll('[data-spl-local-return]').length);
    const checks=[['[data-a1-spinoza-letter]',85],['[data-a1-spinoza-letter-lab]',29],['[data-a1-spinoza-letter-chain]',29],['[data-a1-spinoza-letter-map]',7],['[data-a1-spinoza-letter-synthesis]',6],['[data-a1-spinoza-letter-mal]',4],['[data-a1-spinoza-letter-group]',30]];
    for(const [sel,count] of checks)if(arch?.querySelectorAll(sel).length!==count)issues.push('Letters historical '+sel+' expected '+count+' got '+arch?.querySelectorAll(sel).length);
    const jumps=[...spl?.querySelectorAll('[data-a0-jump]')||[]].map(n=>document.getElementById(n.dataset.a0Jump));
    if(jumps.some(n=>!n))issues.push('Letters missing targets '+[...spl.querySelectorAll('[data-a0-jump]')].map(n=>n.dataset.a0Jump).filter(x=>!document.getElementById(x)).join(','));
    for(const [sel,count] of [['[data-a1-spinoza-letter]',85],['[data-a1-spinoza-letter-lab]',29]])if(new Set(jumps.filter(n=>n?.matches(sel))).size!==count)issues.push('Letters incomplete access '+sel);
    for(const row of arch?.querySelectorAll('[data-a1-spinoza-letter]')||[]){const back=row.querySelector('[data-spl-source-return] [data-a0-jump]');if(!back||!spl.querySelector('#'+back.dataset.a0Jump+' [data-a0-jump="'+row.id+'"]'))issues.push('Letter source return '+row.id)}
    for(const [key,rs,id] of splRemote)if(!spl?.querySelector('#a0-spl-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('Letters forward link '+key);
   }
   const spcRemote=[["g","lettres","route-language-signs-enunciation","a0-la-map"],["g","paradigmes","interlude-emp-rat","a0-spinoza-cross-interlude-emp-rat"],["d","index","work-spinoza-pratique","a0-sp-pr-section-4"],["d","lucas","work-spinoza-pratique","a0-sp-pr-section-1"]];
   for(const [kind,key,rs,id] of spcRemote)if(route===rs&&!spScope('#'+id+' [data-spc-remote-return="'+kind+'-'+key+'"] [data-a0-np-focus="a0-'+(kind==='g'?'spg':'spdoc')+'-'+key+'"]'))issues.push('Complements reverse link '+id+' '+key);
   if(route==='author-spinoza'){
    const grammar=originalScope('a0-spg-reading'),docs=originalScope('a0-spdoc-reading'),gArch=s.querySelector('#a0-spg-references'),dArch=s.querySelector('#a0-spdoc-references');
    if(grammar?.querySelectorAll('[data-spg-unit]').length!==9||grammar.querySelectorAll('[data-spg-prose] > p').length!==27||grammar.querySelectorAll('table').length!==4||grammar.querySelectorAll('[data-spg-chapter]').length!==33)issues.push('Grammar reading and chapter index');
    if(docs?.querySelectorAll('[data-spdoc-unit]').length!==6||docs.querySelectorAll('[data-spdoc-prose] > p').length!==18||docs.querySelectorAll('table').length!==3)issues.push('Six documentary readings');
    if(gArch?.querySelectorAll('[data-a1-spinoza-grammar-row]').length!==4||dArch?.querySelectorAll('[data-a1-spinoza-appendix-entry]').length!==6)issues.push('Complements historical preservation');
    if(grammar?.querySelectorAll('[data-a0-context-regime="Précis de grammaire hébraïque — Spinoza"]:not([data-sp-inline-term])').length!==36||docs?.querySelectorAll('[data-a0-context-regime="Appendices documentaires — dossier Spinoza"]:not([data-sp-inline-term])').length!==19||s.querySelectorAll('[data-spc-local-return]').length!==19||s.querySelectorAll('[data-spc-guide] [data-a0-jump]').length!==2)issues.push('Complements contexts, guide or local returns '+s.querySelectorAll('[data-spc-local-return]').length);
    const chapters=[...grammar?.querySelectorAll('#a0-spg-chapters [data-a0-jump]')||[]].map(n=>document.getElementById(n.dataset.a0Jump));
    if(new Set(chapters.filter(n=>n?.matches('[data-spg-chapter]'))).size!==33)issues.push('Grammar incomplete chapter coverage');
    for(const n of dArch?.querySelectorAll('[data-a1-spinoza-appendix-entry]')||[]){const back=n.querySelector('[data-spdoc-source-return] [data-a0-jump]');if(!back||!docs?.querySelector('#'+back.dataset.a0Jump+' [data-a0-jump="'+n.id+'"]'))issues.push('Document source return '+n.id)}
    for(const [kind,key,rs,id] of spcRemote)if(!spScope('#a0-'+(kind==='g'?'spg':'spdoc')+'-'+key+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('Complements forward link '+key);
    if(!s.querySelector('#a0-spinoza-original-8 #a0-spg-reading')||!s.querySelector('#a0-spinoza-corpus-registre [data-a1-spinoza-appendix-panel] #a0-spdoc-reading'))issues.push('Complements distinct placement');
   }
   const spFinalSpec=[["methode",[["author-spinoza","a0-tre-vie"],["author-spinoza","a0-tre-perceptions"],["author-spinoza","a0-ct-connaitre"],["author-spinoza","a0-eth-ii-communes"],["author-spinoza","a0-eth-ii-genres"],["work-spinoza-pratique","a0-sp-pr-section-5"],["work-spinoza-expression","a0-sp-ex-xvii"],["interlude-emp-rat","a0-spinoza-cross-interlude-emp-rat"]]],["substance",[["author-spinoza","a0-ct-dialogue"],["author-spinoza","a0-ppd-meyer"],["author-spinoza","a0-pm-duree"],["author-spinoza","a0-eth-i-production"],["author-spinoza","a0-eth-i-finis"],["author-spinoza","a0-spl-modes-infinis"],["work-spinoza-expression","a0-sp-ex-ii"],["work-spinoza-expression","a0-sp-ex-xi"],["route-being-immanence","a0-oi-map"]]],["corps",[["author-spinoza","a0-eth-ii-ordre"],["author-spinoza","a0-eth-ii-physique"],["author-spinoza","a0-spl-ver"],["author-spinoza","a0-eth-iv-corps"],["work-spinoza-expression","a0-sp-ex-xiv"],["work-spinoza-pratique","a0-sp-pr-section-6"],["route-individuation-intensity-form","a0-in-map"],["route-multiplicities-assemblages","a0-mu-map"]]],["desir",[["author-spinoza","a0-eth-ii-imagination"],["author-spinoza","a0-eth-iii-conatus"],["author-spinoza","a0-eth-iii-activite"],["author-spinoza","a0-eth-iv-verite"],["work-spinoza-expression","a0-sp-ex-xiv"],["work-spinoza-pratique","a0-sp-pr-section-4"],["route-desire-production","a0-de-map"],["route-body-affects","a0-af-map"]]],["mal",[["author-spinoza","a0-spl-mal"],["author-spinoza","a0-spl-ethique-mal"],["author-spinoza","a0-eth-iv-preface"],["work-spinoza-pratique","a0-sp-pr-section-3"],["route-ethics-evaluation-judgment","a0-et-map"]]],["liberte",[["author-spinoza","a0-spl-libre-necessite"],["author-spinoza","a0-eth-ii-communes"],["author-spinoza","a0-eth-v-eternite"],["author-spinoza","a0-eth-v-science"],["author-spinoza","a0-eth-v-beatitude"],["work-spinoza-expression","a0-sp-ex-xix"],["route-time","a0-te-time-map"]]],["interpretation",[["author-spinoza","a0-ttp-methode"],["author-spinoza","a0-ttp-foi"],["author-spinoza","a0-spg-relations"],["author-spinoza","a0-spl-oldenburg-religion"],["author-spinoza","a0-spdoc-jelles"],["route-language-signs-enunciation","a0-la-map"]]],["politique",[["author-spinoza","a0-eth-iv-commun"],["author-spinoza","a0-ttp-droit"],["author-spinoza","a0-ttp-liberte"],["author-spinoza","a0-tpc-multitude"],["author-spinoza","a0-tpc-paix"],["author-spinoza","a0-tpc-democratie"],["author-spinoza","a0-spl-jelles50"],["route-law","a0-lo-map"],["route-community-resistance-people","a0-co-map"]]]];
   for(const [key,links] of spFinalSpec)for(const [rs,id] of links)if(route===rs&&rs!=='author-spinoza'&&!spScope('#'+id+' [data-sp-final-remote-return="'+key+'"] [data-a0-np-focus="a0-sp-final-'+key+'"]'))issues.push('Concordance remote return '+key+' '+id);
   if(route==='author-spinoza'){
    const final=s.querySelector('#a0-sp-final-reading');
    if(!final||final.querySelectorAll('[data-sp-final-problem]').length!==8||final.querySelectorAll('[data-sp-final-prose] > p').length!==16||final.querySelectorAll('table').length!==1||final.querySelectorAll('tbody tr').length!==8||final.querySelectorAll('[data-a0-context-regime]').length!==23||s.querySelectorAll('[data-sp-final-guide]').length!==3||!s.querySelector('#a0-spinoza-author-map [data-sp-final-entry] [data-a0-jump="a0-sp-final-reading"]'))issues.push('Spinoza concordance architecture/context '+final?.querySelectorAll('[data-a0-context-regime]').length);
    for(const [key,links] of spFinalSpec)for(const [rs,id] of links){
     const n=final?.querySelector('#a0-sp-final-'+key);
     if(rs==='author-spinoza'){if(!n?.querySelector('[data-sp-final-links] [data-a0-jump="'+id+'"]')||!spScope('#'+id+' [data-sp-final-local-return="'+key+'"] [data-a0-jump="a0-sp-final-'+key+'"]'))issues.push('Concordance local pair '+key+' '+id)}
     else{if(!n?.querySelector('[data-sp-final-links] [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+id+'"]'))issues.push('Concordance remote forward '+key+' '+id)}
    }
   }
   const spCross=spAuditCross.find(x=>x[0]===route),spPol=spAuditPolitical.find(x=>x[0]===route);
   if(spCross){const panel=s.querySelector('[data-a1-spinoza-cross-page="'+route+'"]');if(!panel?.querySelector('#'+spAuditCrossId(route))||!panel.querySelector('[data-a0-np-dest="author-spinoza"][data-a0-np-focus="a0-eth-'+spCross[1]+'"]')||!panel.querySelector('[data-a0-np-dest="author-spinoza"][data-a0-np-focus="'+spAuditNetworkId(route)+'"]'))issues.push('Spinoza precise comparison '+route);}
   if(spPol){const panel=s.querySelector('[data-a1-tp-cross="'+route+'"]');if(!panel?.querySelector('#'+spAuditPolId(route))||!panel.querySelector('[data-a0-np-dest="author-spinoza"][data-a0-np-focus="'+spAuditTPId(spPol[1])+'"]')||!panel.querySelector('[data-a0-np-dest="author-spinoza"][data-a0-np-focus="'+spAuditNetworkId(route)+'"]'))issues.push('Spinoza precise political comparison '+route);}
   if(route==='author-spinoza'){
    const net=s.querySelector('[data-a1-spinoza-network="author-spinoza"]');
    if(net?.querySelectorAll('[data-sp-audit-network-link]').length!==31||net.querySelectorAll('[data-sp-audit-network-extra]').length!==7)issues.push('Spinoza network exact links');
    for(const [rs] of spAuditCross)if(!net?.querySelector('#'+spAuditNetworkId(rs)+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+spAuditCrossId(rs)+'"]'))issues.push('Spinoza network cross '+rs);
    for(const [rs,article] of spAuditPolitical)if(!net?.querySelector('#'+spAuditNetworkId(rs)+' [data-a0-np-dest="'+rs+'"][data-a0-np-focus="'+spAuditPolId(rs)+'"]')||!s.querySelector('#'+spAuditTPId(article)+'[data-a1-spinoza-tp-article="'+article+'"]'))issues.push('Spinoza network political '+rs);
    const cp=s.querySelector('[data-a1-spinoza-cross-panel]');
    if(cp?.querySelectorAll('[data-sp-audit-term-links]').length!==18||s.querySelectorAll('[data-sp-audit-source-bridge]').length!==9||s.querySelectorAll('[data-sp-audit-retarget]').length!==7)issues.push('Spinoza comparison, corpus and guide');
    for(const [key,terms] of Object.entries(spAuditAuthorTerms)){const part=s.querySelector('#a0-spinoza-author-'+key+'-support');if(part?.querySelectorAll(':scope > .a0-gloss-terms [data-a0-context-regime]').length!==terms.length)issues.push('Spinoza context '+key);}
    for(const [name,src,type,key,term,part] of spAuditTerms){const n=[...cp.querySelectorAll('[data-a1-spinoza-cross-term]')].find(x=>x.dataset.a1SpinozaCrossTerm===name);if(!n?.querySelector('[data-a0-jump="a0-eth-'+src+'"]')||!n.querySelector('[data-a0-np-dest="'+spAuditRoute(type)+'"][data-a0-np-focus="'+spAuditFocus(type,key)+'"]')||!n.querySelector('[data-a0-local-term="'+term+'"][data-a0-context-regime="Éthique '+part+' — Spinoza"]'))issues.push('Spinoza conceptual comparison '+name);}
   }
   if(route==='works'){
    if(s.querySelector('.a0-catalog [data-a0-nav="work-spinoza"]')||s.querySelector('.a0-catalog [data-a0-nav="work-spinoza-expression"]')||s.querySelector('.a0-catalog [data-a0-nav="work-spinoza-pratique"]')||s.querySelectorAll('.a0-catalog [data-a0-nav="work-spinoza-synthesis"]').length!==1)issues.push('Spinoza unique reading entry');
   }
   if(route==='author-spinoza'&&!s.querySelector('#a0-spinoza-author-reference #a0-spinoza-common-archives [data-a0-np-dest="work-spinoza"][data-a0-np-focus="a1-spinoza-deleuze"]'))issues.push('Spinoza shared archive in author references');
   if(route==='work-spinoza-synthesis'){if(s.querySelectorAll('[data-sp-unified-stage]').length!==7||s.querySelectorAll('[data-sp-unified-stage] .a0-course-body > p').length!==28||!s.querySelector('#a0-sp-unified-references [data-a0-np-dest="work-spinoza-expression"]')||!s.querySelector('#a0-sp-unified-references [data-a0-np-dest="work-spinoza-pratique"]'))issues.push('Spinoza unified reading and preserved sources');}
   if(route==='work-spinoza'){
    if(s.querySelectorAll('[data-sp-archive-intro]').length!==1||document.querySelector('.a0-active-title')?.textContent!=='Archives des lectures de Spinoza'||s.querySelectorAll('[data-a1-spinoza-expression]').length!==22||s.querySelectorAll('[data-a1-spinoza-pratique]').length!==6)issues.push('Spinoza historical URL and preserved notices');
   }
   if(route==='work-spinoza-expression'||route==='work-spinoza-pratique'){
    const ex=route==='work-spinoza-expression',ids=ex?['intro','i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv','xvi','xvii','xviii','xix','conclusion','appendice']:[1,2,3,4,5,6];
    for(const k of ids){
     const target=ex?'a0-sp-ex-depth-'+k:'a0-sp-pr-section-'+k,id=(ex?'a0-sp-ex-legacy-':'a0-sp-pr-legacy-')+k,section=s.querySelector('#'+target+(ex?'':'-support')),notice=section?.querySelector('#'+id+'[data-sp-archive-local]');
     if(!notice||notice.open||notice.querySelectorAll(':scope > .bodytext > p').length!==3||!section.querySelector('[data-a0-jump="'+id+'"]'))issues.push('Exact historical notice in own work '+id);
    }
    if(s.querySelectorAll('[data-sp-archive-local]').length!==ids.length||s.querySelector(ex?'[data-a1-spinoza-pratique]':'[data-a1-spinoza-expression]'))issues.push('Cross-book duplication');
   }
   const broken=[...s.querySelectorAll('[data-a1-anchor],[data-a0-jump]')].map(n=>n.dataset.a1Anchor||n.dataset.a0Jump).filter(x=>!document.getElementById(x));
   if(broken.length)issues.push('anchors '+broken.join(','));
   // The validated Bergsonisme and Whitehead have been rewritten; compare table counts
   // of the other actual reader DOMs to their independent source renderer.
   if(!index.includes(route)&&!['work-bergson','author-whitehead','author-peirce','author-riemann','author-lautman','author-maimon'].includes(route)){
    const original=document.createElement('template');original.innerHTML=ATLAS1_V11.sourceMain(route);
    const expected=original.content.querySelectorAll('table').length,actual=s.querySelectorAll('table').length;
    // Spinoza: 71 original tables + author map + 23 Éthique tables + 4 TRE tables = 99.
    if(route==='author-spinoza'){
      const originalCourses=[...s.querySelectorAll('[data-sp-original-course]')],apparatuses=[...s.querySelectorAll('[data-sp-original-apparatus]')],unitAttr='[data-tre-unit],[data-ct-unit],[data-pp-unit],[data-ttp-read-unit],[data-eth-i-unit],[data-eth-ii-unit],[data-eth-iii-unit],[data-eth-iv-unit],[data-eth-v-unit],[data-tpc-unit],[data-spl-unit],[data-spg-unit],[data-spdoc-unit]';
      if(originalCourses.length!==14||apparatuses.length!==10)issues.push('Original Spinoza work and appendix inventory '+originalCourses.length+'/'+apparatuses.length);
      const units=originalCourses.flatMap(n=>[...n.querySelectorAll(unitAttr)]);
      if(units.length!==250||units.some(n=>[...n.children].some(el=>!el.matches('h3,h4,.a0-course-body')))||units.some(n=>n.querySelector(':scope > .a0-course-body > :not(p),.a0-course-body .a0-source-ref')||n.querySelectorAll('[data-sp-inline-term]').length>2))issues.push('Original continuous reading '+units.length);
      for(const app of apparatuses){const fs=app.querySelector(':scope > details:first-child'),sup=app.querySelector(':scope > details:last-child');if(!fs||!sup||fs.open||sup.open||!fs.querySelector('details[id$="-references"]'))issues.push('Original final apparatus '+app.id)}
      if(s.querySelectorAll('#a0-ethique-final-apparatus [data-sp-original-part]').length!==10||!(s.querySelector('#a0-eth-v-reading').compareDocumentPosition(s.querySelector('#a0-ethique-final-apparatus'))&Node.DOCUMENT_POSITION_FOLLOWING))issues.push('Common Ethique final apparatus');
      const course=originalScope('a0-eth-i-reading');
      if(!course||course.querySelectorAll('[data-eth-i-unit]').length!==10||course.querySelectorAll('[data-eth-i-prose] > p').length!==40||course.querySelectorAll('[data-eth-i-question]').length!==10||course.querySelectorAll('table').length!==3||course.querySelectorAll('[data-a0-context-regime="Éthique I — Spinoza"]:not([data-sp-inline-term])').length<40)issues.push('Ethique I reading and contextual glossary');
      const part2=originalScope('a0-eth-ii-reading');
      if(!part2||part2.querySelectorAll('[data-eth-ii-unit]').length!==14||part2.querySelectorAll('[data-eth-ii-prose] > p').length!==56||part2.querySelectorAll('[data-eth-ii-question]').length!==14||part2.querySelectorAll('table').length!==4||part2.querySelectorAll('[data-a0-context-regime="Éthique II — Spinoza"]:not([data-sp-inline-term])').length<75||part2.querySelectorAll('[data-a0-np-dest]').length!==9)issues.push('Ethique II reading, tables, contextual glossary and links');
      if(!s.querySelector('#a0-ethique-part-map [data-a0-jump="a0-eth-ii-reading"]'))issues.push('Ethique II general map target');
      if(part2){const linked=[...part2.querySelectorAll('[data-a0-jump]')].map(b=>document.getElementById(b.dataset.a0Jump));if(new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-ethics-ii-prop')).filter(Boolean)).size!==49||new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-ethics-ii-physics-unit')).filter(Boolean)).size!==12)issues.push('Ethique II proposition and physics targets');}
      const part3=originalScope('a0-eth-iii-reading');
      if(!part3||part3.querySelectorAll('[data-eth-iii-unit]').length!==17||part3.querySelectorAll('[data-eth-iii-prose] > p').length!==68||part3.querySelectorAll('[data-eth-iii-question]').length!==17||part3.querySelectorAll('table').length!==4||part3.querySelectorAll('[data-a0-context-regime="Éthique III — Spinoza"]:not([data-sp-inline-term])').length<120||part3.querySelectorAll('[data-a0-np-dest]').length!==10)issues.push('Ethique III reading, tables, contextual glossary and links');
      if(!s.querySelector('#a0-ethique-part-map [data-a0-jump="a0-eth-iii-reading"]')||!spScope('#a0-spinoza-author-politique [data-a0-jump="a0-eth-iii-attribution"]'))issues.push('Ethique III map and local reciprocal target');
      if(part3){const linked=[...part3.querySelectorAll('[data-a0-jump]')].map(b=>document.getElementById(b.dataset.a0Jump));if(new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-ethics-iii-prop')).filter(Boolean)).size!==59||new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-affect-def')).filter(Boolean)).size!==48||s.querySelectorAll('[data-a1-spinoza-affect-def]').length!==48)issues.push('Ethique III propositions and 48 affect definitions');}
      const part4=originalScope('a0-eth-iv-reading');
      if(!part4||part4.querySelectorAll('[data-eth-iv-unit]').length!==24||part4.querySelectorAll('[data-eth-iv-prose] > p').length!==96||part4.querySelectorAll('[data-eth-iv-question]').length!==24||part4.querySelectorAll('table').length!==6||part4.querySelectorAll('[data-a0-context-regime="Éthique IV — Spinoza"]:not([data-sp-inline-term])').length<170||part4.querySelectorAll('[data-a0-np-dest]').length!==13)issues.push('Ethique IV reading, tables, contextual glossary and links');
      if(!s.querySelector('#a0-ethique-part-map [data-a0-jump="a0-eth-iv-reading"]')||!spScope('#a0-spinoza-author-politique [data-a0-jump="a0-eth-iv-cite"]'))issues.push('Ethique IV map and local reciprocal target');
      if(part4){const linked=[...part4.querySelectorAll('[data-a0-jump]')].map(b=>document.getElementById(b.dataset.a0Jump));if(new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-ethics-iv-prop')).filter(Boolean)).size!==73||new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-ethics-iv-appendix-chapter')).filter(Boolean)).size!==32||s.querySelectorAll('[data-a1-spinoza-ethics-iv-appendix-chapter]').length!==32)issues.push('Ethique IV propositions and appendix targets');}
      const part5=originalScope('a0-eth-v-reading');
      if(!part5||part5.querySelectorAll('[data-eth-v-unit]').length!==19||part5.querySelectorAll('[data-eth-v-prose] > p').length!==76||part5.querySelectorAll('[data-eth-v-question]').length!==19||part5.querySelectorAll('table').length!==6||part5.querySelectorAll('[data-a0-context-regime="Éthique V — Spinoza"]:not([data-sp-inline-term])').length<135||part5.querySelectorAll('[data-a0-np-dest]').length!==11)issues.push('Ethique V reading, tables, contextual glossary and links');
      const wholeMap=s.querySelector('#a0-ethique-part-map');
      for(const id of ['i','ii','iii','iv','v'])if(!wholeMap?.querySelector('[data-a0-jump="a0-eth-'+id+'-reading"]'))issues.push('Ethique whole map '+id);
      if(!s.querySelector('#a0-eth-iv-reading > .a0-index-list [data-a0-jump="a0-eth-v-reading"]'))issues.push('Ethique IV to V continuity');
      if(part5){const linked=[...part5.querySelectorAll('[data-a0-jump]')].map(b=>document.getElementById(b.dataset.a0Jump));if(new Set(linked.map(n=>n?.getAttribute('data-a1-spinoza-ethics-v-prop')).filter(Boolean)).size!==42)issues.push('Ethique V proposition targets');}
      for(const [id,key] of [["a0-eth-i-production","expression"],["a0-eth-ii-ordre","ordre"],["a0-eth-ii-genres","science"],["a0-eth-iii-raison","connaissance"],["a0-eth-iv-verite","remedes"],["a0-eth-iv-corps","aptitudes"]])if(!spScope('#'+id+' [data-a0-jump="a0-eth-v-'+key+'"]')||!spScope('#a0-eth-v-'+key+' [data-a0-jump="'+id+'"]'))issues.push('Ethique V local reciprocal '+id);
      if(s.querySelectorAll('[data-a1-spinoza-ethics-prop]').length!==36||s.querySelectorAll('[data-a1-spinoza-ethics-ii-prop]').length!==49||s.querySelectorAll('[data-a1-spinoza-ethics-iii-prop]').length!==59||s.querySelectorAll('[data-a1-spinoza-ethics-iv-prop]').length!==73||s.querySelectorAll('[data-a1-spinoza-ethics-v-prop]').length!==42)issues.push('Ethique corpus preservation');
    }
    if(route==='author-spinoza'&&s.querySelectorAll('#a0-spinoza-author-map table').length!==1)issues.push('missing Spinoza author map table');
    if(expected+(route==='author-nietzsche'?2:route==='author-spinoza'?72:route==='author-stoiciens'?4:route==='author-marx'?4:route==='author-hume'||route==='author-kant'?1:route==='route-transc-genesis'?5:route==='route-time'?9:route==='route-sense-event'?6:route==='route-being-immanence'?8:route==='author-scot'?4:route==='route-law'?9:route==='route-capital-control'?10:route==='route-history-becoming'?10:route==='route-subject'?11:route==='route-difference'?13:route==='route-image-thought'?13:route==='route-body-affects'?13:route==='route-desire-production'?15:route==='route-multiplicities-assemblages'?14:route==='route-art-sensation-creation'?15:route==='route-language-signs-enunciation'?15:route==='route-individuation-intensity-form'?15:route==='route-territory-space-geophilosophy'?15:route==='route-ethics-evaluation-judgment'?15:route==='route-science-mathematics-philosophy'?15:route==='route-community-resistance-people'?15:0)!==actual)issues.push('tables '+expected+'/'+actual);
   }
   if(['author-hume','work-es'].includes(route)){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Hume source anchors '+lost.join(','));
    if(s.querySelectorAll('[data-hume-reading]').length!==(route==='author-hume'?5:7))issues.push('Hume reading stages');
    if(s.querySelectorAll('[data-hume-historic]').length<20)issues.push('Hume historic apparatus');
    if(route==='work-es'&&(s.querySelectorAll('#a1-lock-work-es .a1matrix-cols-6 tbody tr').length!==14||s.querySelectorAll('#a1-lock-work-es .a1matrix-cols-2 tbody tr').length!==2))issues.push('Hume LOCK rows');
    if(route==='work-es'){
     if(s.querySelectorAll('[data-hume-deep]').length!==14||s.querySelectorAll('[data-hume-depth-chapter]').length!==7||s.querySelectorAll('[data-hume-deep] .a0-depth-comment p').length!==28)issues.push('Hume complementary reading');
     if(s.querySelectorAll('[data-hume-deep] [data-a0-context-regime="Empirisme et subjectivité"]').length!==46)issues.push('Hume local gloss');
     const normalize=q=>q?.textContent.replace(/\s+/g,' ').trim();
     for(let i=1;i<=14;i++){
      const before=src.content.querySelector('#a1-es-moment-'+i),after=s.querySelector('#a1-es-moment-'+i),archive=s.querySelector('[data-hume-archive-moment="'+i+'"]');
      if(!after?.matches('[data-hume-deep]')||!after.closest('[data-hume-depth-chapter]')||!archive||normalize(before?.querySelector('.meta'))!==normalize(archive.querySelector('.meta'))||normalize(before?.querySelector('.explain'))!==normalize(archive.querySelector('.explain'))||normalize(before?.querySelector('[data-a1-hume-moment]'))!==normalize(archive.querySelector('[data-a1-hume-moment]')))issues.push('Hume retained moment '+i);
     }
     if(s.querySelectorAll('[data-hume-deep] [data-a0-hume-dest="author-hume"][data-a0-hume-focus]').length!==5)issues.push('Hume reciprocity work');
    }else if(s.querySelectorAll('[data-hume-reading] [data-a0-hume-dest="work-es"][data-a0-hume-focus]').length!==5)issues.push('Hume reciprocity author');

   }
   if(['author-kant','work-kant'].includes(route)){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Kant source anchors '+lost.join(','));
    const count=route==='author-kant'?6:5;
    if(s.querySelectorAll('[data-kant-reading]').length!==count||s.querySelectorAll('[data-kant-reading] .a0-course-body p').length!==count*3)issues.push('Kant main reading');
    if(!s.querySelector('[data-kant-historic]'))issues.push('Kant historic apparatus');
    if(route==='work-kant'){
     const oldTables=src.content.querySelectorAll('#a1-lock-work-kant table'),newTables=s.querySelectorAll('#a1-lock-work-kant table');
     const normalize=q=>q.textContent.replace(/\s+/g,' ').trim();
     if(oldTables.length!==6||newTables.length!==6||s.querySelectorAll('#a1-lock-work-kant tbody :is(td,th)').length!==113)issues.push('Kant LOCK size');
     for(let i=0;i<oldTables.length;i++){const old=[...oldTables[i].querySelectorAll('tbody td')].map(normalize),next=[...newTables[i].querySelectorAll('tbody td')].map(normalize);if(JSON.stringify(old)!==JSON.stringify(next))issues.push('Kant LOCK content '+i)}
     const original=[...src.content.querySelectorAll('li[data-a1-kant-primary] h5')].map(normalize),retained=[...s.querySelectorAll('li[data-a1-kant-primary] h5')].map(normalize);
     const refs=[...s.querySelectorAll('[data-kant-reference]')],ids=refs.map(x=>Number(x.dataset.kantReference));
     if(original.length!==31||JSON.stringify([...original].sort())!==JSON.stringify([...retained].sort())||new Set(ids).size!==31||refs.length!==31||!refs.every(x=>normalize(x)===normalize(s.querySelector('#a0-kant-repere-'+x.dataset.kantReference+' h5'))))issues.push('Kant reference coverage');
     if(s.querySelectorAll('[data-kant-depth-chapter]').length!==5||s.querySelectorAll('[data-kant-theme]').length!==14||s.querySelectorAll('[data-kant-theme] .a0-depth-comment p').length!==28)issues.push('Kant depth');
     if(s.querySelectorAll('[data-kant-theme] [data-a0-context-regime="La philosophie critique de Kant"]').length!==49)issues.push('Kant gloss');
     const mapTargets=[...s.querySelectorAll('[data-a0-kant-targets]')];if(mapTargets.length!==31||mapTargets.some(b=>JSON.parse(b.dataset.a0KantTargets).some(id=>!s.querySelector('#'+id))))issues.push('Kant map focus '+mapTargets.length);
     if(s.querySelectorAll('[data-kant-theme] [data-a0-kant-dest="author-kant"]').length!==6)issues.push('Kant work reciprocity');
    }else if(s.querySelectorAll('[data-kant-reading] [data-a0-kant-dest="work-kant"]').length!==6)issues.push('Kant author reciprocity');
   }
   if(['author-nietzsche','work-nietzsche'].includes(route)){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const normalize=n=>n?.textContent.replace(/\s+/g,' ').trim();
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Nietzsche source anchors '+lost.join(','));
    const count=route==='author-nietzsche'?7:6;if(s.querySelectorAll('[data-np-reading]').length!==count||s.querySelectorAll('[data-np-reading] .a0-course-body p').length!==count*(route==='author-nietzsche'?4:3))issues.push('Nietzsche reading');
    if(!s.querySelector('[data-np-historic]'))issues.push('Nietzsche historic source');
    if(route==='work-nietzsche'){
     const cells=[...src.content.querySelectorAll('[data-a1-lock-cell]')],after=[...s.querySelectorAll('[data-a1-lock-cell]')];
     if(cells.length!==28||after.length!==28||cells.some((n,i)=>n.dataset.a1LockCell!==after[i]?.dataset.a1LockCell||normalize(n)!==normalize(after[i])))issues.push('Nietzsche LOCK content');
     if(s.querySelectorAll('[data-np-theme]').length!==23||s.querySelectorAll('[data-np-depth-chapter]').length!==5||s.querySelectorAll('[data-np-theme] .a0-depth-comment p').length!==46)issues.push('Nietzsche depth');
     const expected=[['I',16],['II',15],['III',15],['IV',16],['V',13]].flatMap(([ch,n])=>Array.from({length:n},(_,i)=>ch+'-'+(i+1)));
     const refs=[...s.querySelectorAll('[data-np-reference]')];if(JSON.stringify(refs.map(n=>n.dataset.npReference))!==JSON.stringify(expected)||!refs.every(n=>/§\d+ · .+ — PDF p\. \d+/.test(normalize(n))))issues.push('Nietzsche reference coverage');
     if(s.querySelectorAll('[data-np-theme] [data-a0-context-regime="Nietzsche et la philosophie"]').length!==73)issues.push('Nietzsche context gloss');
     const links=[...s.querySelectorAll('#a1-nietzsche-matrix [data-a0-course-target]')];if(links.length!==12||links.some(n=>!s.querySelector('#'+n.dataset.a0CourseTarget)))issues.push('Nietzsche map destinations');
     if(s.querySelectorAll('[data-np-theme] [data-a0-np-dest="author-nietzsche"]').length!==7)issues.push('Nietzsche reciprocal work');
     for(const attr of ['data-a1-nietzsche-book','data-a1-nietzsche-source','data-a1-revision'])if(src.content.querySelectorAll('['+attr+']').length!==s.querySelectorAll('['+attr+']').length)issues.push('Nietzsche historical '+attr);
    }else{
     if(s.querySelectorAll('[data-np-reading] [data-a0-np-dest="work-nietzsche"]').length!==7)issues.push('Nietzsche reciprocal author');
     if(s.querySelectorAll('[data-a1-nietzsche-primary] a').length!==9)issues.push('Nietzsche primary text accessibility');
    }
   }
   if(route==='work-royaumont'){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const normalize=n=>n?.textContent.replace(/\s+/g,' ').trim();
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Royaumont source anchors '+lost.join(','));
    if(s.querySelectorAll('[data-roy-stage]').length!==5||s.querySelectorAll('[data-roy-unit]').length!==24||s.querySelectorAll('[data-roy-discussion]').length!==8||s.querySelectorAll('[data-roy-crossing]').length!==5)issues.push('Royaumont structure');
    if(s.querySelectorAll('table').length!==139)issues.push('Royaumont preserved tables');
    for(let i=1;i<=24;i++){const old=src.content.querySelector('#a1-roy-depth-'+i),next=s.querySelector('#a1-roy-depth-'+i),unit=s.querySelector('#a0-roy-unit-'+i);if(!old||!next||!unit?.contains(next)||next.closest('details')?.open||old.querySelectorAll('table').length!==next.querySelectorAll('table').length||[...old.querySelectorAll('table')].some((t,j)=>normalize(t)!==normalize(next.querySelectorAll('table')[j])))issues.push('Royaumont retained unit '+i);if(!unit?.querySelector('[data-a0-context-regime="Cahiers de Royaumont — Nietzsche"]'))issues.push('Royaumont local gloss '+i)}
    const mapLinks=[...s.querySelectorAll('#a0-map-shell [data-a0-course-target]')];if(mapLinks.length!==29||mapLinks.some(n=>!s.querySelector('#'+n.dataset.a0CourseTarget)))issues.push('Royaumont map links '+mapLinks.length);
    if(s.querySelectorAll('[data-roy-unit] [data-a0-np-dest]').length!==9)issues.push('Royaumont reciprocal links');
    for(const id of ['a1-lock-work-royaumont','a1-roy-agenda']){const from=[...src.content.querySelectorAll('#'+id+' tbody :is(th,td)')].map(normalize),to=[...s.querySelectorAll('#'+id+' tbody :is(th,td)')].map(normalize);if(JSON.stringify(from)!==JSON.stringify(to))issues.push('Royaumont map cells '+id)}
   }
   if(route==='author-klossowski'){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Klossowski source anchors '+lost.join(','));
    if(s.querySelectorAll('[data-kl-author]').length!==4||!s.querySelector('[data-kl-historic]')||s.querySelectorAll('[data-kl-author] [data-a0-np-dest="work-klossowski"]').length!==2)issues.push('Klossowski author and original work');
   }
   if(route==='work-klossowski'){
    const pages=[9,17,37,89,113,139,177,251,285,301,357];
    const chapters=[...s.querySelectorAll('[data-kl-chapter]')];if(chapters.length!==11||chapters.some((n,i)=>!n.querySelector('.a0-source-ref')?.textContent.endsWith('p. '+pages[i])))issues.push('Klossowski structure and pagination');
    if(s.querySelectorAll('[data-kl-depth]').length!==8||s.querySelectorAll('table').length!==7||s.querySelectorAll('[data-kl-chapter] [data-a0-context-regime="Nietzsche et le cercle vicieux"]').length!==47)issues.push('Klossowski commentary and contextual glossary');
    const links=[...s.querySelectorAll('#a0-kl-map [data-a0-course-target]')];if(links.length!==11||links.some(n=>!s.querySelector('#'+n.dataset.a0CourseTarget)))issues.push('Klossowski map destinations');
    if(s.querySelectorAll('[data-kl-chapter] [data-a0-np-dest]').length!==21||s.querySelectorAll('[data-kl-depth][open]').length)issues.push('Klossowski cross references and depth');
   }
   for(const [routeName,anchors] of [['work-royaumont',['a0-roy-unit-20']],['author-nietzsche',['a0-np-author-retour']],['work-nietzsche',['a0-np-deep-retouraffirmatif']],['work-dr',['a0-di-x-dr5']],['work-lds',['a0-di-x-lds']],['work-ao',['a0-de-x-ao-synth','a0-de-x-ao-social']],['route-subject',['a0-su-map']],['route-time',['a0-te-time-map']],['route-desire-production',['a0-de-map']]])if(route===routeName)for(const id of anchors)if(!spScope('#'+id+' [data-a0-np-dest="work-klossowski"]'))issues.push('Klossowski reverse link '+id);
   if(route==='author-nietzsche'){
    const rows=[...s.querySelectorAll('[data-nt60-corpus-entry]')];
    if(rows.length!==13||rows.some((row,i)=>row.cells.length!==3||!row.querySelector('th [data-a0-np-dest]')||!row.cells[2].textContent.trim())||s.querySelectorAll('[data-nt60-transition]').length!==7||s.querySelectorAll('#a0-nt60-interpretations [data-a0-np-dest]').length!==3||s.querySelector('#a0-nietzsche-corpus-registre').open)issues.push('Nietzsche consolidated corpus and distinct interpretations');
   }
   if(['work-nietzsche-tragedie','work-nietzsche-inactuelles'].includes(route)){
    const tr=route==='work-nietzsche-tragedie',read=[...s.querySelectorAll('[data-nt60-reading]')],folds=[...s.querySelectorAll('[data-nt60-reference]')],articleSelector=tr?'[data-nt-tr-unit],[data-nt-tr-auto]':'[data-nt-ci-unit],[data-nt-ci-preface]';
    if(read.length!==(tr?6:4)||folds.length!==read.length||read.some(n=>n.querySelectorAll('p').length!==3)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll(articleSelector).length,0)!==(tr?32:42)||read.some(n=>n.closest('details'))||read.reduce((sum,n)=>sum+n.querySelectorAll('[data-a0-context-regime]').length,0)!==(tr?14:12))issues.push('Nietzsche continuous reading and preserved source commentary');
   }
   for(const [r,id] of [['work-nietzsche','a0-np-work-reading'],['work-klossowski','a0-kl-reading'],['work-royaumont','a0-roy-reading']])if(route===r&&!s.querySelector('#'+id))issues.push('Nietzsche interpretation destination '+id);
   if(route==='work-nietzsche-tragedie'){
    const pages=[27,35,41,47,53,62,68,77,87,96,102,111,121,127,134,142,151,161,168,181,186,198,205,212,219],autoPages=[4,7,9,11,14,18,21];
    const units=[...s.querySelectorAll('[data-nt-tr-unit]')],auto=[...s.querySelectorAll('[data-nt-tr-auto]')];
    if(units.length!==25||units.some((n,i)=>n.dataset.ntTrUnit!==String(i+1)||!n.querySelector('.a0-unit-source')?.textContent.endsWith('p. '+pages[i])||n.querySelectorAll('.a0-course-body p').length!==2))issues.push('Tragédie 1872 source order');
    if(auto.length!==7||auto.some((n,i)=>n.dataset.ntTrAuto!==String(i+1)||!n.querySelector('.a0-unit-source')?.textContent.endsWith('p. '+autoPages[i])))issues.push('Tragédie 1886 source order');
    if(s.querySelectorAll('[data-nt-tr-stage]').length!==5||s.querySelectorAll('[data-nt-tr-depth]').length!==8||s.querySelectorAll('table').length!==8||s.querySelectorAll('[data-nt-tr-unit] [data-a0-context-regime="Nietzsche — La Naissance de la tragédie"]').length!==77)issues.push('Tragédie depth, tables and contextual glossary');
    const links=[...s.querySelectorAll('#a0-nt-tr-map [data-a0-course-target]')];if(links.length!==31||links.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget)))issues.push('Tragédie map');
    if(s.querySelectorAll('[data-nt-tr-unit] [data-a0-np-dest]').length!==11)issues.push('Tragédie reciprocal links');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-tragedie"]'))issues.push('Nietzsche corpus original access');
   if(route==='author-nietzsche'){
    const titles=[...s.querySelectorAll('#a0-nietzsche-corpus-registre tbody th')].map(n=>n.textContent.trim());
    const expected=['La Naissance de la tragédie','Considérations inactuelles','Humain, trop humain','Aurore','Le Gai savoir','Ainsi parlait Zarathoustra','Par-delà bien et mal','La Généalogie de la morale','Le Cas Wagner','Le Crépuscule des idoles','L’Antéchrist','Nietzsche contre Wagner','Dithyrambes de Dionysos'];
    if(JSON.stringify(titles)!==JSON.stringify(expected))issues.push('Nietzsche corpus agreed exclusions and order');
   }

   for(const [routeName,anchor] of [['author-nietzsche','a0-np-author-tragique'],['work-nietzsche','a0-np-deep-art'],['work-klossowski','a0-kl-culture'],['work-royaumont','a0-roy-unit-15'],['route-art-sensation-creation','a0-ar-map']])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-tragedie"]'))issues.push('Tragédie reverse link '+anchor);
   if(route==='work-nietzsche-inactuelles'){
    const units=[...s.querySelectorAll('[data-nt-ci-unit]')],expected=[['strauss',12],['histoire',10],['education',8],['wagner',11]].flatMap(([k,n])=>Array.from({length:n},(_,i)=>k+'-'+(i+1)));
    if(JSON.stringify(units.map(n=>n.dataset.ntCiUnit))!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||s.querySelectorAll('[data-nt-ci-preface]').length!==1||s.querySelectorAll('[data-nt-ci-essay]').length!==4)issues.push('Inactuelles four essays and source order');
    if(s.querySelectorAll('[data-nt-ci-depth]').length!==12||s.querySelectorAll('table').length!==10||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Considérations inactuelles"]').length!==134)issues.push('Inactuelles depth, tables and glossary');
    const links=[...s.querySelectorAll('#a0-nt-ci-map [data-a0-course-target]')];if(links.length!==46||links.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget)))issues.push('Inactuelles map destinations');
    if(s.querySelectorAll('[data-nt-ci-unit] [data-a0-np-dest]').length!==13||s.querySelectorAll('[data-nt-ci-essay] > .a0-unit-source a').length!==4)issues.push('Inactuelles source access and reciprocal links');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-inactuelles"]'))issues.push('Inactuelles corpus access');
   for(const [routeName,anchor] of [['author-nietzsche','a0-np-author-style'],['work-nietzsche','a0-np-deep-culture'],['work-nietzsche-tragedie','a0-nt-tr-unit-20'],['route-history-becoming','a0-hi-map'],['work-klossowski','a0-kl-culture'],['route-art-sensation-creation','a0-ar-map'],['work-royaumont','a0-roy-unit-12']])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-inactuelles"]'))issues.push('Inactuelles reverse link '+anchor);
   if(['work-nietzsche-humain','work-nietzsche-aurore'].includes(route)){
    const ht=route==='work-nietzsche-humain',read=[...s.querySelectorAll('[data-nt61-reading]')],folds=[...s.querySelectorAll('[data-nt61-reference]')],units=ht?'[data-nt-ht-unit],[data-nt-h2-unit]':'[data-nt-au-unit]';
    if(read.length!==(ht?15:5)||folds.length!==read.length||read.some(n=>n.querySelectorAll('p').length!==3||n.closest('details')||n.querySelectorAll('[data-a0-context-regime]').length!==2)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll(units).length,0)!==(ht?81:40))issues.push('Nietzsche aphorisms continuous reading and complete reference folds');
   }
   if(route==='work-nietzsche-humain'){
    const units=[...s.querySelectorAll('[data-nt-ht-unit]')],bounds=units.map(n=>[+n.dataset.ntHtFrom,+n.dataset.ntHtTo]);const chapters=[...s.querySelectorAll('[data-nt-ht-chapter]')];const chapterBounds=chapters.map(n=>{const children=[...n.querySelectorAll('[data-nt-ht-unit]')];return [+children[0].dataset.ntHtFrom,+children.at(-1).dataset.ntHtTo]});
    if(units.length!==35||bounds[0][0]!==1||bounds.at(-1)[1]!==638||bounds.some(([a,b],i)=>b<a||(i&&a!==bounds[i-1][1]+1))||JSON.stringify(chapterBounds)!==JSON.stringify([[1,34],[35,107],[108,144],[145,223],[224,292],[293,376],[377,437],[438,482],[483,638]])||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2))issues.push('Humain I original order and full range index');
    if(s.querySelectorAll('[data-nt-ht-depth]').length!==11||s.querySelectorAll('[data-nt-ht-depth][open]').length||s.querySelectorAll('table').length!==19||s.querySelectorAll('[data-nt-ht-preface]').length!==4||!s.querySelector('#a0-nt-ht-postlude')||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Humain, trop humain I"]').length!==126)issues.push('Humain I commentary, depth and glossary');
    const buttons=[...s.querySelectorAll('#a0-nt-ht-map [data-a0-course-target]')];if(buttons.length!==49||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-ht-unit] [data-a0-np-dest]').length!==7||s.querySelectorAll('[data-nt-ht-chapter] > .a0-unit-source a').length!==9)issues.push('Humain I map, source and reciprocal links');
    for(const [k,count,end] of [['o',24,408],['v',22,350]]){
     const u=[...s.querySelectorAll('[data-nt-h2-collection="'+k+'"] [data-nt-h2-unit]')],ranges=u.map(n=>[+n.dataset.ntH2From,+n.dataset.ntH2To]);
     if(u.length!==count||ranges[0]?.[0]!==1||ranges.at(-1)?.[1]!==end||ranges.some(([a,b],i)=>b<a||(i&&a!==ranges[i-1][1]+1))||u.some(n=>n.querySelectorAll('.a0-course-body p').length!==2))issues.push('Humain II coverage '+k);
    }
    const ht2=[...s.querySelectorAll('#a0-nt-h2-map [data-a0-course-target]')];
    if(ht2.length!==46||ht2.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-h2-preface]').length!==7||s.querySelectorAll('[data-nt-h2-depth]').length!==13||s.querySelectorAll('[data-nt-h2-depth][open]').length||!s.querySelector('#a0-nt-h2-opening')||!s.querySelector('#a0-nt-h2-closing')||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Humain, trop humain II"]').length!==150||s.querySelectorAll('[data-nt-h2-unit] [data-a0-np-dest]').length!==10||s.querySelectorAll('[data-nt-h2-collection] > .a0-unit-source a').length!==2)issues.push('Humain II map, depth, glossary and links');

   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-humain"]'))issues.push('Humain corpus access');
   for(const [routeName,anchor] of [['author-nietzsche','a0-np-author-style'],['work-nietzsche','a0-np-deep-culture'],['work-nietzsche-inactuelles','a0-nt-ci-education-3'],['work-nietzsche-tragedie','a0-nt-tr-unit-20'],['route-ethics-evaluation-judgment','a0-et-map'],['route-history-becoming','a0-hi-map'],['route-law','a0-lo-map']])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-humain"]'))issues.push('Humain reverse link '+anchor);
   for(const [routeName,anchor,focus] of [['author-nietzsche','a0-np-author-style','o-119'],['work-nietzsche','a0-np-deep-art','v-122'],['route-law','a0-lo-map','v-18'],['route-capital-control','a0-ca-map','v-218'],['route-ethics-evaluation-judgment','a0-et-map','v-9'],['route-art-sensation-creation','a0-ar-map','o-158'],['route-history-becoming','a0-hi-map','o-218']])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-humain"][data-a0-np-focus="a0-nt-h2-'+focus+'"]'))issues.push('Humain II reverse link '+anchor);
   if(route==='work-nietzsche-aurore'){
    const units=[...s.querySelectorAll('[data-nt-au-unit]')],bounds=units.map(n=>[+n.dataset.ntAuFrom,+n.dataset.ntAuTo]);const books=[...s.querySelectorAll('[data-nt-au-book]')],bookBounds=books.map(n=>{const children=[...n.querySelectorAll('[data-nt-au-unit]')];return [+children[0].dataset.ntAuFrom,+children.at(-1).dataset.ntAuTo]});
    if(units.length!==40||bounds[0]?.[0]!==1||bounds.at(-1)?.[1]!==575||bounds.some(([a,b],i)=>b<a||(i&&a!==bounds[i-1][1]+1))||JSON.stringify(bookBounds)!==JSON.stringify([[1,96],[97,148],[149,207],[208,422],[423,575]])||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2))issues.push('Aurore continuous original order');
    const buttons=[...s.querySelectorAll('#a0-nt-au-map [data-a0-course-target]')];
    if(buttons.length!==46||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-au-depth]').length!==16||s.querySelectorAll('[data-nt-au-depth][open]').length||s.querySelectorAll('[data-nt-au-preface]').length!==5||s.querySelectorAll('table').length!==13||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Aurore"]').length!==133||s.querySelectorAll('[data-nt-au-unit] [data-a0-np-dest]').length!==12||s.querySelectorAll('[data-nt-au-book] > .a0-unit-source a').length!==5)issues.push('Aurore map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Aurore nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-aurore"]'))issues.push('Aurore corpus access');
   for(const [routeName,anchor,focus] of [['author-nietzsche','a0-np-author-style',423],['work-nietzsche','a0-np-deep-critique',97],['author-spinoza','a0-af-x-spinoza',26],['route-law','a0-lo-map',105],['route-ethics-evaluation-judgment','a0-et-map',9],['route-subject','a0-su-map',114],['route-desire-production','a0-de-map',179],['route-capital-control','a0-ca-map',173],['route-history-becoming','a0-hi-map',534]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-aurore"][data-a0-np-focus="a0-nt-au-unit-'+focus+'"]'))issues.push('Aurore reverse link '+anchor);
   if(['work-nietzsche-gai','work-nietzsche-zarathoustra'].includes(route)){
    const gs=route==='work-nietzsche-gai',read=[...s.querySelectorAll('[data-nt62-reading]')],folds=[...s.querySelectorAll('[data-nt62-reference]')],units=gs?'[data-nt-gs-unit],[data-nt-gs-preface],[data-nt-gs-poem]':'[data-nt-za-unit]';
    if(read.length!==(gs?8:28)||folds.length!==read.length||read.some(n=>n.querySelectorAll('p').length!==(gs?3:2)||n.closest('details')||n.querySelectorAll('[data-a0-context-regime]').length!==2)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll(units).length,0)!==(gs?44:172))issues.push('Gai savoir and Zarathoustra continuous, genre-sensitive reading; preserved commentary');
   }
   if(route==='work-nietzsche-gai'){
    const units=[...s.querySelectorAll('[data-nt-gs-unit]')],bounds=units.map(n=>[+n.dataset.ntGsFrom,+n.dataset.ntGsTo]);const books=[...s.querySelectorAll('[data-nt-gs-book]')],bookBounds=books.map(n=>{const children=[...n.querySelectorAll('[data-nt-gs-unit]')];return [+children[0].dataset.ntGsFrom,+children.at(-1).dataset.ntGsTo]});
    if(units.length!==31||bounds[0]?.[0]!==1||bounds.at(-1)?.[1]!==383||bounds.some(([a,b],i)=>b<a||(i&&a!==bounds[i-1][1]+1))||JSON.stringify(bookBounds)!==JSON.stringify([[1,56],[57,107],[108,275],[276,342],[343,383]])||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2))issues.push('Gai savoir continuous original order');
    const buttons=[...s.querySelectorAll('#a0-nt-gs-map [data-a0-course-target]')];
    if(buttons.length!==39||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-gs-depth]').length!==15||s.querySelectorAll('[data-nt-gs-depth][open]').length||s.querySelectorAll('[data-nt-gs-preface]').length!==4||s.querySelectorAll('[data-nt-gs-poem]').length!==9||s.querySelectorAll('table').length!==16||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Le Gai savoir"]').length!==109||s.querySelectorAll('[data-nt-gs-unit] [data-a0-np-dest]').length!==26||s.querySelectorAll('[data-nt-gs-book] > .a0-unit-source a').length!==5)issues.push('Gai savoir map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Gai savoir nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-gai"]'))issues.push('Gai savoir corpus access');
   for(const [routeName,anchor,focus] of [['author-nietzsche','a0-np-author-retour',341],['work-nietzsche','a0-np-deep-retouraffirmatif',341],['work-klossowski','a0-kl-culture',348],['author-spinoza','a0-af-x-spinoza',330],['work-nietzsche-aurore','a0-nt-au-unit-114',7],['work-nietzsche-tragedie','a0-nt-tr-unit-24',364],['route-time','a0-te-time-map',341],['route-ethics-evaluation-judgment','a0-et-map',343],['route-art-sensation-creation','a0-ar-map',57],['route-subject','a0-su-map',348],['route-image-thought','a0-im-map',343]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-gai"][data-a0-np-focus="a0-nt-gs-unit-'+focus+'"]'))issues.push('Gai savoir reverse link '+anchor);

   if(route==='work-nietzsche-zarathoustra'){
    const units=[...s.querySelectorAll('[data-nt-za-unit]')],ids=units.map(n=>n.dataset.ntZaUnit),expected=[...Array.from({length:10},(_,i)=>'p'+(i+1)),...Array.from({length:22},(_,i)=>'d'+(i+1)),...Array.from({length:22},(_,i)=>'s'+(i+1)),...Array.from({length:60},(_,i)=>'t'+(i+1)),...Array.from({length:58},(_,i)=>'u'+(i+1))];
    if(JSON.stringify(ids)!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||s.querySelectorAll('[data-nt-za-group]').length!==28||s.querySelectorAll('[data-nt-za-unit] > .a0-unit-source a').length!==172)issues.push('Zarathoustra I–IV original order and source');
    const iii=[...s.querySelectorAll('[data-nt-za-iii-chapter]')],sections=iii.map(n=>[+n.dataset.ntZaIiiChapter,+n.dataset.ntZaIiiSection]),chapterCounts=[1,2,1,1,3,1,1,2,1,2,2,30,2,1,3,7],expectedIII=chapterCounts.flatMap((c,i)=>Array.from({length:c},(_,j)=>[i+1,c===1?0:j+1]));
    if(JSON.stringify(sections)!==JSON.stringify(expectedIII))issues.push('Zarathoustra III original numbered sections');
    const iv=[...s.querySelectorAll('[data-nt-za-iv-chapter]')],sectionsIV=iv.map(n=>[+n.dataset.ntZaIvChapter,+n.dataset.ntZaIvSection]),countsIV=[1,1,2,1,2,1,1,1,1,1,1,1,20,3,1,2,2,3,12,1],expectedIV=countsIV.flatMap((c,i)=>Array.from({length:c},(_,j)=>[i+1,c===1?0:j+1]));
    if(JSON.stringify(sectionsIV)!==JSON.stringify(expectedIV))issues.push('Zarathoustra IV original numbered sections');
    if(s.querySelectorAll('#a0-nt-za-synthesis table').length!==2||s.querySelector('#a0-nt-za-synthesis table')?.querySelectorAll('tbody tr').length!==8)issues.push('Zarathoustra whole-work synthesis and eight figures');
    const buttons=[...s.querySelectorAll('#a0-nt-za-map [data-a0-course-target]')];
    if(buttons.length!==205||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-za-depth]').length!==61||s.querySelectorAll('[data-nt-za-depth][open]').length||s.querySelectorAll('table').length!==68||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Ainsi parlait Zarathoustra"]').length!==572||s.querySelectorAll('[data-nt-za-unit] [data-a0-np-dest]').length!==71)issues.push('Zarathoustra map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Zarathoustra nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-zarathoustra"]'))issues.push('Zarathoustra corpus access');
   for(const [routeName,anchor,focus] of [['author-nietzsche','a0-np-author-style','d7'],['work-nietzsche','a0-np-deep-retouraffirmatif','d1'],['work-nietzsche-gai','a0-nt-gs-unit-341','p1'],['work-klossowski','a0-kl-culture','d4'],['author-spinoza','a0-af-x-spinoza','d4'],['route-subject','a0-su-map','d4'],['route-ethics-evaluation-judgment','a0-et-map','d15'],['route-art-sensation-creation','a0-ar-map','d7'],['route-history-becoming','a0-hi-map','d1'],['route-law','a0-lo-map','d19'],['route-community-resistance-people','a0-co-map','p9']])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-zarathoustra"][data-a0-np-focus="a0-nt-za-unit-'+focus+'"]'))issues.push('Zarathoustra reverse link '+anchor);
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-style","s17"],["work-nietzsche","a0-np-deep-critique","s12"],["work-nietzsche-gai","a0-nt-gs-unit-343","s12"],["work-klossowski","a0-kl-culture","s12"],["author-spinoza","a0-af-x-spinoza","s3"],["work-nietzsche-inactuelles","a0-nt-ci-reading","s14"],["route-body-affects","a0-af-map","s3"],["route-ethics-evaluation-judgment","a0-et-map","s7"],["route-art-sensation-creation","a0-ar-map","s10"],["route-time","a0-te-time-map","s20"],["route-image-thought","a0-im-map","s15"],["route-sense-event","a0-te-sense-map","s18"],["route-law","a0-lo-map","s5"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-zarathoustra"][data-a0-np-focus="a0-nt-za-unit-'+focus+'"]'))issues.push('Zarathoustra II reverse link '+anchor);
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-retour","t49"],["work-nietzsche","a0-np-deep-retouraffirmatif","t49"],["work-klossowski","a0-kl-retour","t49"],["work-royaumont","a0-roy-unit-20","t49"],["work-nietzsche-gai","a0-nt-gs-unit-341","t3"],["route-time","a0-te-time-map","t3"],["route-history-becoming","a0-hi-map","t25"],["route-ethics-evaluation-judgment","a0-et-map","t15"],["route-law","a0-lo-map","t27"],["route-community-resistance-people","a0-co-map","t42"],["route-subject","a0-su-map","t49"],["route-art-sensation-creation","a0-ar-map","t53"],["route-image-thought","a0-im-map","t10"],["route-being-immanence","a0-oi-map","t56"],["route-body-affects","a0-af-map","t48"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-zarathoustra"][data-a0-np-focus="a0-nt-za-unit-'+focus+'"]'))issues.push('Zarathoustra III reverse link '+anchor);
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-retour","u55"],["work-nietzsche","a0-np-deep-retouraffirmatif","u55"],["work-klossowski","a0-kl-retour","u56"],["work-royaumont","a0-roy-unit-20","u57"],["work-nietzsche-gai","a0-nt-gs-unit-341","u46"],["route-time","a0-te-time-map","u55"],["route-ethics-evaluation-judgment","a0-et-map","u42"],["route-community-resistance-people","a0-co-map","u13"],["route-subject","a0-su-map","u11"],["route-art-sensation-creation","a0-ar-map","u37"],["route-image-thought","a0-im-map","u38"],["route-body-affects","a0-af-map","u9"],["route-history-becoming","a0-hi-map","u58"],["route-language-signs-enunciation","a0-la-map","u48"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-zarathoustra"][data-a0-np-focus="a0-nt-za-unit-'+focus+'"]'))issues.push('Zarathoustra IV reverse link '+anchor);
   if(['work-nietzsche-pardela','work-nietzsche-genealogie'].includes(route)){
    const bm=route==='work-nietzsche-pardela',read=[...s.querySelectorAll('[data-nt63-reading]')],folds=[...s.querySelectorAll('[data-nt63-reference]')],units=bm?'[data-nt-bm-unit],[data-nt-bm-extra]':'[data-nt-gm-unit]';
    if(read.length!==(bm?11:16)||folds.length!==read.length||read.some(n=>n.querySelectorAll('p').length!==3||n.closest('details')||n.querySelectorAll('[data-a0-context-regime]').length!==2)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll(units).length,0)!==(bm?46:78)||(!bm&&s.querySelectorAll('[data-nt63-transition]').length!==3))issues.push('Par-delà and Généalogie continuous reading and complete reference folds');
   }
   if(route==='work-nietzsche-pardela'){
    const units=[...s.querySelectorAll('[data-nt-bm-unit]')],bounds=units.map(n=>[+n.dataset.ntBmFrom,+n.dataset.ntBmTo]);const books=[...s.querySelectorAll('[data-nt-bm-book]')],bookBounds=books.map(n=>{const children=[...n.querySelectorAll('[data-nt-bm-unit]')];return [+children[0].dataset.ntBmFrom,+children.at(-1).dataset.ntBmTo]});
    if(units.length!==42||bounds[0]?.[0]!==1||bounds.at(-1)?.[1]!==296||bounds.some(([a,b],i)=>b<a||(i&&a!==bounds[i-1][1]+1))||JSON.stringify(bookBounds)!==JSON.stringify([[1,23],[24,44],[45,62],[63,185],[186,203],[204,213],[214,239],[240,256],[257,296]])||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||s.querySelector('#a0-nt-bm-unit-63')?.dataset.ntBmBis!=='65bis,73bis')issues.push('Par-delà original order and bis');
    const buttons=[...s.querySelectorAll('#a0-nt-bm-map [data-a0-course-target]')];
    if(buttons.length!==58||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-bm-depth]').length!==19||s.querySelectorAll('[data-nt-bm-depth][open]').length||s.querySelectorAll('[data-nt-bm-extra]').length!==4||s.querySelectorAll('table').length!==21||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Par-delà bien et mal"]').length!==160||s.querySelectorAll('[data-nt-bm-unit] [data-a0-np-dest]').length!==31||s.querySelectorAll('[data-nt-bm-book] > .a0-unit-source a').length!==9)issues.push('Par-delà map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Par-delà nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-pardela"]'))issues.push('Par-delà corpus access');
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-style",287],["work-nietzsche","a0-np-deep-critique",20],["work-nietzsche","a0-np-deep-retouraffirmatif",56],["work-klossowski","a0-kl-culture",261],["work-royaumont","a0-roy-unit-20",56],["work-nietzsche-gai","a0-nt-gs-unit-341",56],["work-nietzsche-aurore","a0-nt-au-unit-114",109],["work-nietzsche-zarathoustra","a0-nt-za-unit-u55",56],["author-spinoza","a0-af-x-spinoza",10],["route-transc-genesis","a0-tg-map",10],["route-subject","a0-su-map",16],["route-image-thought","a0-im-map",1],["route-ethics-evaluation-judgment","a0-et-map",186],["route-language-signs-enunciation","a0-la-map",261],["route-body-affects","a0-af-map",226],["route-history-becoming","a0-hi-map",199],["route-community-resistance-people","a0-co-map",257],["route-art-sensation-creation","a0-ar-map",287]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-pardela"][data-a0-np-focus="a0-nt-bm-unit-'+focus+'"]'))issues.push('Par-delà reverse link '+anchor);
   if(route==='work-nietzsche-genealogie'){
    const units=[...s.querySelectorAll('[data-nt-gm-unit]')],ids=units.map(n=>n.dataset.ntGmUnit),expected=[['p',8],['a',17],['b',25],['c',28]].flatMap(([g,n])=>Array.from({length:n},(_,i)=>g+(i+1)));
    if(JSON.stringify(ids)!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||s.querySelectorAll('[data-nt-gm-book]').length!==4||s.querySelectorAll('[data-nt-gm-moment]').length!==16)issues.push('Généalogie original order and sixteen moments');
    const buttons=[...s.querySelectorAll('#a0-nt-gm-map [data-a0-course-target]')];
    if(buttons.length!==99||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-gm-depth]').length!==25||s.querySelectorAll('[data-nt-gm-depth][open]').length||s.querySelectorAll('table').length!==29||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Généalogie de la morale (lecture suivie)"]').length!==188||s.querySelectorAll('[data-nt-gm-unit] [data-a0-np-dest]').length!==39||s.querySelectorAll('[data-nt-gm-book] > .a0-unit-source a').length!==4)issues.push('Généalogie map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Généalogie nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-genealogie"]'))issues.push('Généalogie corpus access');
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-style","p8"],["work-nietzsche","a0-np-deep-critique","a10"],["work-nietzsche","a0-np-deep-culture","b12"],["work-nietzsche","a0-np-deep-retouraffirmatif","c28"],["work-klossowski","a0-kl-culture","c12"],["author-spinoza","a0-af-x-spinoza","b15"],["work-nietzsche-pardela","a0-nt-bm-unit-257","a10"],["work-nietzsche-pardela","a0-nt-bm-unit-186","p6"],["work-nietzsche-aurore","a0-nt-au-unit-114","b16"],["work-nietzsche-humain","a0-nt-ht-reading","p2"],["work-nietzsche-gai","a0-nt-gs-unit-343","c24"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u55","b25"],["route-ethics-evaluation-judgment","a0-et-map","p6"],["route-history-becoming","a0-hi-map","b12"],["route-law","a0-lo-map","b11"],["route-subject","a0-su-map","b16"],["route-image-thought","a0-im-map","c24"],["route-body-affects","a0-af-map","c15"],["route-community-resistance-people","a0-co-map","b9"],["route-art-sensation-creation","a0-ar-map","c25"],["route-language-signs-enunciation","a0-la-map","a4"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-genealogie"][data-a0-np-focus="a0-nt-gm-unit-'+focus+'"]'))issues.push('Généalogie reverse link '+anchor);
   if(['work-nietzsche-cas-wagner','work-nietzsche-crepuscule'].includes(route)){
    const cw=route==='work-nietzsche-cas-wagner',read=[...s.querySelectorAll('[data-nt64-reading]')],folds=[...s.querySelectorAll('[data-nt64-reference]')],units=cw?'[data-nt-cw-unit]':'[data-nt-gd-unit]';
    if(read.length!==(cw?5:17)||folds.length!==read.length||read.some(n=>n.querySelectorAll('p').length!==3||n.closest('details')||n.querySelectorAll('[data-a0-context-regime]').length!==2)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll(units).length,0)!==(cw?34:117))issues.push('Wagner and Crépuscule continuous reading and complete reference folds');
    if(cw&&s.querySelectorAll('#a0-nt-cw-map table:first-of-type [data-a0-course-target^="a0-nt64-cw-"]').length!==5){
     const first=s.querySelector('#a0-nt-cw-map table');if(first?.querySelectorAll('[data-a0-course-target^="a0-nt64-cw-"]').length!==5)issues.push('Cas Wagner map to five narrative movements');
    }
   }
   if(route==='work-nietzsche-cas-wagner'){
    const units=[...s.querySelectorAll('[data-nt-cw-unit]')],ids=units.map(n=>n.dataset.ntCwUnit);
    const expected=['p1','p2','n1a','n1b','n2a','n2b','n3a','n3b','n3c','n4a','n4b','n5a','n5b','n6a','n6b','n7a','n7b','n8a','n8b','n9a','n9b','n10a','n10b','n11a','n11b','n12a','s1','s2','s3','t1','t2','e1','e2','e3'];
    const books=[...s.querySelectorAll('[data-nt-cw-book]')].map(n=>n.dataset.ntCwBook);
    if(JSON.stringify(ids)!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||JSON.stringify(books)!==JSON.stringify(['p',...Array.from({length:12},(_,i)=>String(i+1)),'s','t','e']))issues.push('Cas Wagner original order and editorial subdivisions');
    const buttons=[...s.querySelectorAll('#a0-nt-cw-map [data-a0-course-target]')];
    if(buttons.length!==56||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-cw-depth]').length!==16||s.querySelectorAll('[data-nt-cw-depth][open]').length||s.querySelectorAll('table').length!==20||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Le Cas Wagner"]').length!==78||s.querySelectorAll('[data-nt-cw-unit] [data-a0-np-dest]').length!==24||s.querySelectorAll('[data-nt-cw-book] > .a0-unit-source a').length!==16)issues.push('Cas Wagner map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Cas Wagner nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-cas-wagner"]'))issues.push('Cas Wagner corpus access');
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-style","p2"],["work-nietzsche","a0-np-deep-art","n1b"],["work-nietzsche","a0-np-deep-critique","e2"],["work-nietzsche-tragedie","a0-nt-tr-unit-24","n2a"],["work-nietzsche-inactuelles","a0-nt-ci-wagner-1","p1"],["work-nietzsche-inactuelles","a0-nt-ci-education-3","n4b"],["work-nietzsche-pardela","a0-nt-bm-unit-252","n3a"],["work-nietzsche-gai","a0-nt-gs-unit-364","n5b"],["work-nietzsche-genealogie","a0-nt-gm-unit-b12","n4b"],["work-nietzsche-genealogie","a0-nt-gm-unit-c2","s2"],["work-nietzsche-genealogie","a0-nt-gm-unit-c13","e2"],["route-art-sensation-creation","a0-ar-map","n8a"],["route-body-affects","a0-af-map","n5b"],["route-history-becoming","a0-hi-map","t1"],["route-image-thought","a0-im-map","n1b"],["route-ethics-evaluation-judgment","a0-et-map","e1"],["route-language-signs-enunciation","a0-la-map","n8a"],["route-subject","a0-su-map","p1"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-cas-wagner"][data-a0-np-focus="a0-nt-cw-unit-'+focus+'"]'))issues.push('Cas Wagner reverse link '+anchor);

   if(route==='work-nietzsche-crepuscule'){
    const units=[...s.querySelectorAll('[data-nt-gd-unit]')],ids=units.map(n=>n.dataset.ntGdUnit);
    const expected=['p0',... [1,6,11,16,21,27,33,37,42].map(i=>'m'+i),...Object.entries({s:12,r:6,v:6,n:6,e:8,i:5,a:7,f:51,c:5}).flatMap(([g,num])=>Array.from({length:num},(_,i)=>g+(i+1))),'h0'];
    const books=[...s.querySelectorAll('[data-nt-gd-book]')].map(n=>n.dataset.ntGdBook);
    const ranges=units.flatMap(n=>Array.from({length:+n.dataset.ntGdTo-+n.dataset.ntGdFrom+1},(_,i)=>n.dataset.ntGdUnit[0]+(+n.dataset.ntGdFrom+i)));
    const full=['p0',...Object.entries({m:44,s:12,r:6,v:6,n:6,e:8,i:5,a:7,f:51,c:5}).flatMap(([g,num])=>Array.from({length:num},(_,i)=>g+(i+1))),'h0'];
    if(JSON.stringify(ids)!==JSON.stringify(expected)||JSON.stringify(ranges)!==JSON.stringify(full)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||books.join('')!=='pmsrvneiafch')issues.push('Crépuscule original order and coverage');
    const buttons=[...s.querySelectorAll('#a0-nt-gd-map [data-a0-course-target]')];
    if(buttons.length!==138||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-gd-depth]').length!==48||s.querySelectorAll('[data-nt-gd-depth][open]').length||s.querySelectorAll('table').length!==54||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Le Crépuscule des idoles"]').length!==273||s.querySelectorAll('[data-nt-gd-unit] [data-a0-np-dest]').length!==57||s.querySelectorAll('[data-nt-gd-book] > .a0-unit-source a').length!==12||s.querySelectorAll('[data-nt-gd-pending]').length!==0)issues.push('Crépuscule map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Crépuscule nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-crepuscule"]'))issues.push('Crépuscule corpus access');
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-style","p0"],["work-nietzsche","a0-np-deep-critique","s2"],["work-nietzsche","a0-np-deep-retouraffirmatif","e8"],["work-nietzsche","a0-np-deep-culture","i2"],["work-nietzsche-genealogie","a0-nt-gm-unit-p6","n5"],["work-nietzsche-genealogie","a0-nt-gm-unit-b12","i1"],["work-nietzsche-genealogie","a0-nt-gm-unit-c13","s11"],["work-nietzsche-pardela","a0-nt-bm-unit-16","e3"],["work-nietzsche-cas-wagner","a0-nt-cw-unit-p2","p0"],["work-nietzsche-gai","a0-nt-gs-unit-348","e5"],["work-nietzsche-inactuelles","a0-nt-ci-education-3","a5"],["author-spinoza","a0-af-x-spinoza","e7"],["route-difference","a0-di-map","r1"],["route-transc-genesis","a0-tg-map","r4"],["route-being-immanence","a0-oi-map","v6"],["route-ethics-evaluation-judgment","a0-et-map","n5"],["route-subject","a0-su-map","e3"],["route-language-signs-enunciation","a0-la-map","r5"],["route-image-thought","a0-im-map","a6"],["route-law","a0-lo-map","e7"],["route-history-becoming","a0-hi-map","i5"],["route-body-affects","a0-af-map","n1"],["route-art-sensation-creation","a0-ar-map","r6"],["author-nietzsche","a0-np-author-style","f51"],["work-nietzsche","a0-np-deep-art","f24"],["work-nietzsche","a0-np-deep-retouraffirmatif","c5"],["work-nietzsche-tragedie","a0-nt-tr-unit-24","f10"],["work-nietzsche-tragedie","a0-nt-tr-unit-24","c5"],["work-nietzsche-cas-wagner","a0-nt-cw-unit-n8a","f10"],["work-nietzsche-cas-wagner","a0-nt-cw-unit-n4a","f21"],["work-nietzsche-genealogie","a0-nt-gm-unit-b12","f5"],["work-nietzsche-genealogie","a0-nt-gm-unit-c13","f35"],["work-nietzsche-pardela","a0-nt-bm-unit-10","f14"],["work-nietzsche-pardela","a0-nt-bm-unit-222","f35"],["work-nietzsche-gai","a0-nt-gs-unit-341","c5"],["work-nietzsche-gai","a0-nt-gs-unit-348","f26"],["work-nietzsche-zarathoustra","a0-nt-za-unit-t46","h0"],["work-nietzsche-zarathoustra","a0-nt-za-unit-t49","c5"],["work-nietzsche-inactuelles","a0-nt-ci-education-3","f29"],["author-spinoza","a0-af-x-spinoza","f49"],["route-desire-production","a0-de-map","f32"],["route-art-sensation-creation","a0-ar-map","f8"],["route-language-signs-enunciation","a0-la-map","c1"],["route-multiplicities-assemblages","a0-mu-map","f41"],["route-individuation-intensity-form","a0-in-map","f44"],["route-law","a0-lo-map","f39"],["route-ethics-evaluation-judgment","a0-et-map","f37"],["route-history-becoming","a0-hi-map","f43"],["route-body-affects","a0-af-map","f47"],["route-image-thought","a0-im-map","f23"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-crepuscule"][data-a0-np-focus="a0-nt-gd-unit-'+focus+'"]'))issues.push('Crépuscule reverse link '+anchor);

   if(['work-nietzsche-antechrist','work-nietzsche-contre-wagner'].includes(route)){
    const ac=route==='work-nietzsche-antechrist',read=[...s.querySelectorAll('[data-nt65-reading]')],folds=[...s.querySelectorAll('[data-nt65-reference]')],units=ac?'[data-nt-ac-unit]':'[data-nt-nw-unit]';
    if(read.length!==(ac?11:5)||folds.length!==read.length||read.some(n=>n.querySelectorAll('p').length!==3||n.closest('details')||n.querySelectorAll('[data-a0-context-regime]').length!==2)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll(units).length,0)!==(ac?63:28))issues.push('Antéchrist and Contre Wagner continuous reading and complete reference folds');
    if(!ac&&s.querySelectorAll('#a0-nt-nw-map [data-a0-course-target^="a0-nt65-nw-"]').length!==5)issues.push('Contre Wagner map to five montage movements');
   }
   if(route==='work-nietzsche-antechrist'){
    const units=[...s.querySelectorAll('[data-nt-ac-unit]')],ids=units.map(n=>n.dataset.ntAcUnit);
    const expected=Array.from({length:63},(_,i)=>String(i));
    const books=[...s.querySelectorAll('[data-nt-ac-book]')].map(n=>n.dataset.ntAcBook);
    if(JSON.stringify(ids)!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||books.join('')!=='pabcdefgh')issues.push('Antéchrist original order and coverage');
    const buttons=[...s.querySelectorAll('#a0-nt-ac-map [data-a0-course-target]')];
    if(buttons.length!==73||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-ac-depth]').length!==39||s.querySelectorAll('[data-nt-ac-depth][open]').length||s.querySelectorAll('table').length!==44||s.querySelectorAll('[data-a0-context-regime="Nietzsche — L’Antéchrist"]').length!==176||s.querySelectorAll('[data-nt-ac-unit] [data-a0-np-dest]').length!==47||s.querySelectorAll('[data-nt-ac-book] > .a0-unit-source a').length!==9||s.querySelectorAll('[data-nt-ac-pending]').length!==0)issues.push('Antéchrist map, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Antéchrist nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-antechrist"]'))issues.push('Antéchrist corpus access');
   for(const [routeName,anchor,focus] of [["author-nietzsche","a0-np-author-style","0"],["work-nietzsche","a0-np-deep-critique","6"],["work-nietzsche","a0-np-deep-retouraffirmatif","18"],["work-nietzsche","a0-np-deep-culture","22"],["work-nietzsche-crepuscule","a0-nt-gd-unit-e3","14"],["work-nietzsche-crepuscule","a0-nt-gd-unit-e5","15"],["work-nietzsche-crepuscule","a0-nt-gd-unit-e7","26"],["work-nietzsche-crepuscule","a0-nt-gd-unit-f42","12"],["work-nietzsche-genealogie","a0-nt-gm-unit-a7","5"],["work-nietzsche-genealogie","a0-nt-gm-unit-a10","24"],["work-nietzsche-genealogie","a0-nt-gm-unit-b12","31"],["work-nietzsche-genealogie","a0-nt-gm-unit-c15","7"],["work-nietzsche-pardela","a0-nt-bm-unit-16","14"],["work-nietzsche-pardela","a0-nt-bm-unit-222","7"],["work-nietzsche-zarathoustra","a0-nt-za-unit-d4","14"],["author-spinoza","a0-af-x-spinoza","2"],["author-kant","a0-maimon-x-kant","10"],["author-descartes","a0-di-x-descartes","14"],["route-ethics-evaluation-judgment","a0-et-map","6"],["route-subject","a0-su-map","14"],["route-image-thought","a0-im-map","13"],["route-history-becoming","a0-hi-map","4"],["route-language-signs-enunciation","a0-la-map","34"],["route-body-affects","a0-af-map","30"],["route-being-immanence","a0-oi-map","18"],["route-law","a0-lo-map","26"],["work-nietzsche","a0-np-deep-critique","52"],["work-nietzsche","a0-np-deep-retouraffirmatif","62"],["work-nietzsche","a0-np-deep-culture","57"],["work-nietzsche-crepuscule","a0-nt-gd-unit-e5","49"],["work-nietzsche-crepuscule","a0-nt-gd-unit-f18","54"],["work-nietzsche-crepuscule","a0-nt-gd-unit-f42","52"],["work-nietzsche-genealogie","a0-nt-gm-unit-b12","37"],["work-nietzsche-genealogie","a0-nt-gm-unit-b16","49"],["work-nietzsche-genealogie","a0-nt-gm-unit-c15","40"],["work-nietzsche-genealogie","a0-nt-gm-unit-c28","62"],["work-nietzsche-zarathoustra","a0-nt-za-unit-s4","53"],["work-nietzsche-humain","a0-nt-ht-reading","55"],["author-spinoza","a0-af-x-spinoza","49"],["route-ethics-evaluation-judgment","a0-et-map","62"],["route-history-becoming","a0-hi-map","61"],["route-language-signs-enunciation","a0-la-map","37"],["route-law","a0-lo-map","57"],["route-image-thought","a0-im-map","52"],["route-subject","a0-su-map","39"],["route-community-resistance-people","a0-co-map","43"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-antechrist"][data-a0-np-focus="a0-nt-ac-unit-'+focus+'"]'))issues.push('Antéchrist reverse link '+anchor);

   if(route==='work-nietzsche-contre-wagner'){
    const units=[...s.querySelectorAll('[data-nt-nw-unit]')],ids=units.map(n=>n.dataset.ntNwUnit);
    const expected=["p1","a1","a2","b1","b2","i1","c1","c2","d1","d2","e1","e2","e3","f1","f2","g1","g2","g3","h1","h2","j1","j2","j3","k1","k2","k3","l1","l2"];
    const books=[...s.querySelectorAll('[data-nt-nw-book]')].map(n=>n.dataset.ntNwBook);
    if(JSON.stringify(ids)!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||books.join('')!=='pabicdefghjkl')issues.push('Contre Wagner original order and coverage');
    const buttons=[...s.querySelectorAll('#a0-nt-nw-map [data-a0-course-target]')];
    if(buttons.length!==47||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-nw-depth]').length!==15||s.querySelectorAll('[data-nt-nw-depth][open]').length||s.querySelectorAll('table').length!==19||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Nietzsche contre Wagner"]').length!==94||s.querySelectorAll('[data-nt-nw-unit] [data-a0-np-dest]').length!==34||s.querySelectorAll('[data-nt-nw-book] > .a0-unit-source a').length!==13||s.querySelectorAll('#a0-nt-nw-concordance tbody tr').length!==13)issues.push('Contre Wagner map, concordance, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Contre Wagner nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-contre-wagner"]'))issues.push('Contre Wagner corpus access');
   for(const [routeName,anchor,focus] of [["work-nietzsche-gai","a0-nt-gs-unit-84","a1"],["work-nietzsche-gai","a0-nt-gs-unit-364","b1"],["work-nietzsche-humain","a0-nt-h2-o-119","c1"],["work-nietzsche-humain","a0-nt-h2-v-149","c2"],["work-nietzsche-humain","a0-nt-h2-o-158","d1"],["work-nietzsche-gai","a0-nt-gs-unit-364","e1"],["work-nietzsche-pardela","a0-nt-bm-unit-252","f1"],["work-nietzsche-pardela","a0-nt-bm-unit-252","g1"],["work-nietzsche-genealogie","a0-nt-gm-unit-c2","g2"],["work-nietzsche-genealogie","a0-nt-gm-unit-c3","g3"],["work-nietzsche-humain","a0-nt-h2-preface","h1"],["work-nietzsche-humain","a0-nt-h2-preface","h2"],["work-nietzsche-pardela","a0-nt-bm-unit-269","j1"],["work-nietzsche-pardela","a0-nt-bm-unit-269","j2"],["work-nietzsche-pardela","a0-nt-bm-unit-269","j3"],["work-nietzsche-gai","a0-nt-gs-preface","k1"],["work-nietzsche-gai","a0-nt-gs-preface","k2"],["work-nietzsche-cas-wagner","a0-nt-cw-unit-n7a","a2"],["work-nietzsche-cas-wagner","a0-nt-cw-unit-n8a","b2"],["work-nietzsche-cas-wagner","a0-nt-cw-unit-p2","h2"],["work-nietzsche-tragedie","a0-nt-tr-autocritique","e1"],["work-nietzsche-inactuelles","a0-nt-ci-wagner-1","h1"],["work-nietzsche","a0-np-deep-art","e3"],["work-nietzsche","a0-np-deep-critique","j1"],["work-nietzsche","a0-np-deep-retouraffirmatif","l2"],["work-nietzsche-antechrist","a0-nt-ac-unit-52","k3"],["route-art-sensation-creation","a0-ar-map","b1"],["route-body-affects","a0-af-map","e2"],["route-multiplicities-assemblages","a0-mu-map","c1"],["route-ethics-evaluation-judgment","a0-et-map","e3"],["route-history-becoming","a0-hi-map","d2"],["route-language-signs-enunciation","a0-la-map","p1"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-contre-wagner"][data-a0-np-focus="a0-nt-nw-unit-'+focus+'"]'))issues.push('Contre Wagner reverse link '+anchor);

   if(route==='work-nietzsche-dithyrambes'){
    const read=[...s.querySelectorAll('[data-nt66-reading]')],folds=[...s.querySelectorAll('[data-nt66-reference]')],motifs=[...s.querySelectorAll('[data-nt66-motif] [data-a0-course-target]')];
    if(read.length!==9||folds.length!==9||read.some(n=>n.querySelectorAll('p').length!==3||n.closest('details')||n.querySelectorAll('[data-a0-context-regime]').length!==2)||folds.some(n=>n.open||!n.querySelector(':scope > summary')||!n.querySelector(':scope > [data-a0-close]'))||folds.reduce((sum,n)=>sum+n.querySelectorAll('[data-nt-dd-unit]').length,0)!==28)issues.push('Dithyrambes continuous reading and complete reference folds');
    if(s.querySelectorAll('[data-nt66-motif]').length!==5||motifs.length!==12||motifs.some(n=>!s.querySelector('#'+n.dataset.a0CourseTarget))||JSON.stringify(motifs.map(n=>n.dataset.a0CourseTarget.replace('a0-nt-dd-unit-','')))!==JSON.stringify(['a2','i4','b2','i1','e2','f3','c1','g3','h1','g4','h4','i4']))issues.push('Dithyrambes motif links');

    const units=[...s.querySelectorAll('[data-nt-dd-unit]')],ids=units.map(n=>n.dataset.ntDdUnit);
    const expected=["a1","a2","a3","b1","b2","b3","c1","c2","d1","d2","d3","e1","e2","f1","f2","f3","g1","g2","g3","g4","h1","h2","h3","h4","i1","i2","i3","i4"];
    const books=[...s.querySelectorAll('[data-nt-dd-book]')].map(n=>n.dataset.ntDdBook);
    if(JSON.stringify(ids)!==JSON.stringify(expected)||units.some(n=>n.querySelectorAll('.a0-course-body p').length!==2)||books.join('')!=='abcdefghi')issues.push('Dithyrambes original order and coverage');
    const buttons=[...s.querySelectorAll('#a0-nt-dd-map [data-a0-course-target]')];
    if(buttons.length!==38||buttons.some(b=>!s.querySelector('#'+b.dataset.a0CourseTarget))||s.querySelectorAll('[data-nt-dd-depth]').length!==14||s.querySelectorAll('[data-nt-dd-depth][open]').length||s.querySelectorAll('table').length!==18||s.querySelectorAll('[data-a0-context-regime="Nietzsche — Dithyrambes de Dionysos"]').length!==102||s.querySelectorAll('[data-nt-dd-unit] [data-a0-np-dest]').length!==30||s.querySelectorAll('[data-nt-dd-book] > .a0-unit-source a').length!==9||s.querySelectorAll('#a0-nt-dd-concordance tbody tr').length!==4)issues.push('Dithyrambes map, concordance, depth, glossary and links');
    if(s.querySelectorAll('details > summary .auto-term-link').length)issues.push('Dithyrambes nested glossary control');
   }
   if(route==='author-nietzsche'&&!s.querySelector('#a0-nt-tr-corpus [data-a0-np-dest="work-nietzsche-dithyrambes"]'))issues.push('Dithyrambes corpus access');
   for(const [routeName,anchor,focus] of [["work-nietzsche-zarathoustra","a0-nt-za-unit-u36","a1"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u37","a2"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u39","b1"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u39","b3"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u18","d1"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u1","e2"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u6","g1"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u7","g3"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u55","g4"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u25","h2"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u56","h4"],["work-nietzsche-zarathoustra","a0-nt-za-unit-u52","i4"],["work-nietzsche-contre-wagner","a0-nt-nw-unit-l1","i1"],["work-nietzsche-contre-wagner","a0-nt-nw-unit-l2","i4"],["work-nietzsche-gai","a0-nt-gs-unit-341","h4"],["work-nietzsche-gai","a0-nt-gs-unit-364","i3"],["work-nietzsche","a0-np-deep-art","a3"],["work-nietzsche","a0-np-deep-retouraffirmatif","g4"],["work-nietzsche","a0-np-deep-critique","h2"],["author-nietzsche","a0-np-author-style","a2"],["route-art-sensation-creation","a0-ar-map","f2"],["route-language-signs-enunciation","a0-la-map","g1"],["route-language-signs-enunciation","a0-la-map","e1"],["route-ethics-evaluation-judgment","a0-et-map","h2"],["route-body-affects","a0-af-map","f1"],["route-time","a0-te-time-map","f3"],["route-multiplicities-assemblages","a0-mu-map","b2"],["route-desire-production","a0-de-map","i4"],["work-klossowski","a0-kl-retour","h4"],["work-klossowski","a0-kl-culture","a2"]])if(route===routeName&&!spScope('#'+anchor+' [data-a0-np-dest="work-nietzsche-dithyrambes"][data-a0-np-focus="a0-nt-dd-unit-'+focus+'"]'))issues.push('Dithyrambes reverse link '+anchor);
   if(route==='author-whitehead'){const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const lost=[...src.content.querySelectorAll('[id^=a1-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Whitehead source anchors '+lost.join(','));if(s.querySelectorAll('table').length!==11+src.content.querySelectorAll('table').length)issues.push('Whitehead table count');}
   if(route==='author-peirce'){const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Peirce source anchors '+lost.join(','));if(s.querySelectorAll('table').length!==13+src.content.querySelectorAll('table').length)issues.push('Peirce table count');const rows=[...s.querySelectorAll('#a0-peirce-deep-classes tbody th')].map(n=>n.textContent.trim());const expected=[];for(let a=1;a<=3;a++)for(let b=1;b<=a;b++)for(let c=1;c<=b;c++)expected.push(''+a+b+c);if(rows.join(',')!==expected.join(','))issues.push('Peirce class constraints '+rows.join(','));const lateRows=[...(s.querySelectorAll('#a0-peirce-deep-late-classes table')[1]?.querySelectorAll('tbody th')||[])].map(n=>n.textContent.trim());const expectedLate=[];const count=(prefix,last)=>{if(prefix.length===6){expectedLate.push(prefix);return}for(let i=1;i<=last;i++)count(prefix+i,i)};count('',3);if(lateRows.join(',')!==expectedLate.join(',')||lateRows.length!==28)issues.push('Peirce late class constraints '+lateRows.join(','));if(s.querySelectorAll('#a0-peirce-chapters [data-a0-course-target]').length!==11)issues.push('Peirce course count');}
   if(route==='author-riemann'){const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Riemann source anchors '+lost.join(','));if(s.querySelectorAll('table').length!==9+src.content.querySelectorAll('table').length)issues.push('Riemann table count');if(s.querySelectorAll('#a0-riemann-chapters [data-a0-course-target]').length!==7)issues.push('Riemann course count');}
   if(route==='author-lautman'){const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Lautman source anchors '+lost.join(','));if(s.querySelectorAll('table').length!==22+src.content.querySelectorAll('table').length)issues.push('Lautman table count');if(s.querySelectorAll('#a0-lautman-chapters [data-a0-course-target]').length!==9)issues.push('Lautman course count');if(s.querySelectorAll('[data-a0-time-section]').length!==8)issues.push('Lautman time count');if(s.querySelectorAll('#a0-lautman-phase-portraits canvas').length!==4)issues.push('Lautman phase portrait count');}
   if(route==='author-maimon'){const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('Maimon source anchors '+lost.join(','));if(s.querySelectorAll('table').length!==15+src.content.querySelectorAll('table').length)issues.push('Maimon table count');if(s.querySelectorAll('[data-a0-course-section]').length!==14)issues.push('Maimon course count');if(s.querySelectorAll('#a0-maimon-map tbody tr').length!==14)issues.push('Maimon map count');}
   if(['route-transc-genesis','route-subject','route-difference','route-image-thought','interlude-emp-rat','interlude-struct'].includes(route)){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('TG source anchors '+lost.join(','));
    const annex=s.querySelector('#a0-tg-annexes');if(!annex)issues.push('missing TG annex');else {tgAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('annex in sommaire '+b.dataset.a0Jump)}
    if(route==='route-transc-genesis'){if(s.querySelectorAll('[data-tg-stage]').length!==4||s.querySelectorAll('#a0-tg-map-fold tbody tr').length!==4)issues.push('TG map or stages');}
   }
   if(['route-time','route-sense-event','route-history-becoming','interlude-phenom'].includes(route)){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('TE source anchors '+lost.join(','));
    const annex=s.querySelector('#a0-te-annexes');if(!annex)issues.push('missing TE annex');else {teAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('TE annex in sommaire '+b.dataset.a0Jump)}
    const key=route==='route-time'?'time':route==='route-sense-event'?'sense':'',count=key==='time'?8:key==='sense'?5:0;
    if(key){const n=s.querySelectorAll('[data-te-stage]').length;teStages[route]=n;teTermButtons[route]=s.querySelectorAll('[data-te-stage] [data-a0-context-regime]').length;if(n!==count||s.querySelectorAll('#a0-te-'+key+'-map-fold tbody tr').length!==count||s.querySelectorAll('[id^=a0-te-'+key+'-exercise-]').length!==count)issues.push('TE stage/map/exercise counts');}
   }
   for(const b of s.querySelectorAll('[data-a0-te-dest]'))teLinks.push([route,b.dataset.a0TeDest,b.dataset.a0TeFocus]);
   for(const d of s.querySelectorAll('[data-te-note]'))teNotes.push([route,d.id]);
   for(const d of s.querySelectorAll('[data-te-side]'))teSides.push([route,d.id]);
   if(['route-being-immanence','author-scot'].includes(route)){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('OI source anchors '+lost.join(','));
    const key=route==='author-scot'?'scot':'route',count=key==='scot'?3:7,annex=s.querySelector(key==='scot'?'#a0-oi-scot-annexes':'#a0-oi-annexes'),map=s.querySelector(key==='scot'?'#a0-oi-scot-map-fold':'#a0-oi-map-fold');
    if(!annex)issues.push('missing OI annex');else{oiAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('OI annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-oi-stage]').length;oiStages[route]=n;oiTerms[route]=s.querySelectorAll('[data-oi-stage] [data-a0-context-regime]').length;
    if(n!==count||map?.querySelectorAll('tbody tr').length!==count||s.querySelectorAll('[id^=a0-oi-'+key+'-exercise-]').length!==count)issues.push('OI stage/map/exercise counts');
    if(key==='route'&&[...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7')issues.push('OI stage numbering');
   }
   for(const b of s.querySelectorAll('[data-a0-oi-dest]'))oiLinks.push([route,b.dataset.a0OiDest,b.dataset.a0OiFocus]);
   for(const d of s.querySelectorAll('[data-oi-note]'))oiNotes.push([route,d.id]);
   if(route==='route-law'){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('LO source anchors '+lost.join(','));
    const annex=s.querySelector('#a0-lo-annexes');if(!annex)issues.push('missing LO annex');else{loAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('LO annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-lo-stage]').length;loStages[route]=n;loTerms[route]=s.querySelectorAll('[data-lo-stage] [data-a0-context-regime]').length;
    if(n!==8||s.querySelectorAll('#a0-lo-map-fold tbody tr').length!==8||s.querySelectorAll('[id^=a0-lo-exercise-]').length!==8)issues.push('LO stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8')issues.push('LO stage numbering');
   }
   for(const b of s.querySelectorAll('[data-a0-lo-dest]'))loLinks.push([route,b.dataset.a0LoDest,b.dataset.a0LoFocus]);
   for(const d of s.querySelectorAll('[data-lo-note]'))loNotes.push([route,d.id]);
   if(route==='route-capital-control'){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('CA source anchors '+lost.join(','));
    const annex=s.querySelector('#a0-ca-annexes');if(!annex)issues.push('missing CA annex');else{caAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('CA annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-ca-stage]').length;caStages[route]=n;caTerms[route]=s.querySelectorAll('[data-ca-stage] [data-a0-context-regime]').length;
    if(n!==9||s.querySelectorAll('#a0-ca-map-fold tbody tr').length!==9||s.querySelectorAll('[id^=a0-ca-exercise-]').length!==9)issues.push('CA stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9')issues.push('CA stage numbering');
    if(!s.querySelector('#a0-lo-side-capital'))issues.push('missing V11.15 link target');
   }
   for(const b of s.querySelectorAll('[data-a0-ca-dest]'))caLinks.push([route,b.dataset.a0CaDest,b.dataset.a0CaFocus]);
   for(const d of s.querySelectorAll('[data-ca-note]'))caNotes.push([route,d.id]);
   if(route==='route-history-becoming'){
    const src=document.createElement('template');src.innerHTML=ATLAS1_V11.sourceMain(route);
    const lost=[...src.content.querySelectorAll('[id^=a1-],[id^=a1ped-]')].map(n=>n.id).filter(id=>!document.getElementById(id));if(lost.length)issues.push('HI source anchors '+lost.join(','));
    const annex=s.querySelector('#a0-te-annexes');if(!annex)issues.push('missing HI annex');else{hiAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('HI annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-hi-stage]').length;hiStages[route]=n;hiTerms[route]=s.querySelectorAll('[data-hi-stage] [data-a0-context-regime]').length;
    if(n!==9||s.querySelectorAll('#a0-hi-map-fold tbody tr').length!==9||s.querySelectorAll('[id^=a0-hi-exercise-]').length!==9)issues.push('HI stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9')issues.push('HI stage numbering');
    if(!annex?.querySelector('#a0-te-history')||!s.querySelector('#a0-hi-marx #a0-ca-side-history'))issues.push('missing V11.13 or V11.16 links');
   }
   if(route==='route-subject'){
    const annex=s.querySelector('#a0-tg-annexes');if(!annex)issues.push('missing SU annex');else{suAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('SU annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-su-stage]').length;suStages[route]=n;suTerms[route]=s.querySelectorAll('[data-su-stage] [data-a0-context-regime]').length;
    if(n!==10||s.querySelectorAll('#a0-su-map-fold tbody tr').length!==10||s.querySelectorAll('[id^=a0-su-exercise-]').length!==10)issues.push('SU stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10')issues.push('SU numbering');
    if(!annex?.querySelector('#a0-tg-subject')||!annex?.querySelector('#a0-hi-side-subject')||!s.querySelector('#a0-su-mp #a0-ca-side-subject')||!s.querySelector('#a0-section-5 #a0-whx-route-subject'))issues.push('missing prior subject anchors');
   }
   if(route==='route-difference'){
    const annex=s.querySelector('#a0-tg-annexes');if(!annex)issues.push('missing DI annex');else{diAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('DI annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-di-stage]').length;diStages[route]=n;diTerms[route]=s.querySelectorAll('[data-di-stage] [data-a0-context-regime]').length;
    if(n!==12||s.querySelectorAll('#a0-di-map-fold tbody tr').length!==12||s.querySelectorAll('[id^=a0-di-exercise-]').length!==12)issues.push('DI stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12')issues.push('DI numbering');
    if(!annex?.querySelector('#a0-tg-difference #a0-oi-side-difference')||!annex?.querySelector('#a0-hi-side-difference')||!annex?.querySelector('#a0-su-side-difference')||!s.querySelector('#a0-di-intensite #a0-whx-route-difference'))issues.push('missing prior difference anchors');
   }
   if(route==='route-image-thought'){
    const annex=s.querySelector('#a0-tg-annexes');if(!annex)issues.push('missing IM annex');else{imAnnexes[route]=annex.querySelectorAll('.a0-annex-item').length;for(const b of root.querySelectorAll('#a0-toc [data-a0-jump]'))if(annex.querySelector('#'+CSS.escape(b.dataset.a0Jump)))issues.push('IM annex in sommaire '+b.dataset.a0Jump)}
    const n=s.querySelectorAll('[data-im-stage]').length;imStages[route]=n;imTerms[route]=s.querySelectorAll('[data-im-stage] [data-a0-context-regime]').length;
    if(n!==12||s.querySelectorAll('#a0-im-map-fold tbody tr').length!==12||s.querySelectorAll('[id^=a0-im-exercise-]').length!==12||s.querySelectorAll('#a0-im-deep-7 tbody tr').length!==8)issues.push('IM stage/map/exercise/postulate counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12')issues.push('IM numbering');
    if(!annex?.querySelector('#a0-tg-thought')||!annex?.querySelector('#a0-hi-side-image')||!annex?.querySelector('#a0-di-side-image'))issues.push('missing prior image anchors');
   }
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-body-affects"]'))issues.push('missing new route in catalog');
   if(route==='route-body-affects'){
    const n=s.querySelectorAll('[data-af-stage]').length;afStages[route]=n;afTerms[route]=s.querySelectorAll('[data-af-stage] [data-a0-context-regime]').length;
    if(n!==12||s.querySelectorAll('#a0-af-map-fold tbody tr').length!==12||s.querySelectorAll('[id^=a0-af-exercise-]').length!==12)issues.push('AF stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12')issues.push('AF numbering');
    if(s.querySelectorAll('[data-af-stage] > p:not(.source-note)').length!==48)issues.push('AF prose count');
    if(!s.querySelector('#a0-af-annexes #a0-af-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-af-annexes"]'))issues.push('AF sources');
   }
   for(const b of s.querySelectorAll('[data-a0-af-dest]'))afLinks.push([route,b.dataset.a0AfDest,b.dataset.a0AfFocus]);
   for(const d of s.querySelectorAll('[data-af-note]'))afNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-desire-production"]'))issues.push('missing new route in catalog');
   if(route==='route-desire-production'){
    const n=s.querySelectorAll('[data-de-stage]').length;deStages[route]=n;deTerms[route]=s.querySelectorAll('[data-de-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-de-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-de-exercise-]').length!==14)issues.push('DE stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('DE numbering');
    if(s.querySelectorAll('[data-de-stage] > p:not(.source-note)').length!==56)issues.push('DE prose count');
    if(!s.querySelector('#a0-de-annexes #a0-de-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-de-annexes"]'))issues.push('DE sources');
   }
   for(const b of s.querySelectorAll('[data-a0-de-dest]'))deLinks.push([route,b.dataset.a0DeDest,b.dataset.a0DeFocus]);
   for(const d of s.querySelectorAll('[data-de-note]'))deNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-multiplicities-assemblages"]'))issues.push('missing new route in catalog');
   if(route==='route-multiplicities-assemblages'){
    const n=s.querySelectorAll('[data-mu-stage]').length;muStages[route]=n;muTerms[route]=s.querySelectorAll('[data-mu-stage] [data-a0-context-regime]').length;
    if(n!==13||s.querySelectorAll('#a0-mu-map-fold tbody tr').length!==13||s.querySelectorAll('[id^=a0-mu-exercise-]').length!==13)issues.push('MU stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13')issues.push('MU numbering');
    if(s.querySelectorAll('[data-mu-stage] > p:not(.source-note)').length!==52)issues.push('MU prose count');
    if(!s.querySelector('#a0-mu-annexes #a0-mu-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-mu-annexes"]'))issues.push('MU sources');
   }
   for(const b of s.querySelectorAll('[data-a0-mu-dest]'))muLinks.push([route,b.dataset.a0MuDest,b.dataset.a0MuFocus]);
   for(const d of s.querySelectorAll('[data-mu-note]'))muNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-art-sensation-creation"]'))issues.push('missing new route in catalog');
   if(route==='route-art-sensation-creation'){
    const n=s.querySelectorAll('[data-ar-stage]').length;arStages[route]=n;arTerms[route]=s.querySelectorAll('[data-ar-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-ar-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-ar-exercise-]').length!==14)issues.push('AR stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('AR numbering');
    if(s.querySelectorAll('[data-ar-stage] > p:not(.source-note)').length!==56)issues.push('AR prose count');
    if(!s.querySelector('#a0-ar-annexes #a0-ar-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-ar-annexes"]'))issues.push('AR sources');
   }
   for(const b of s.querySelectorAll('[data-a0-ar-dest]'))arLinks.push([route,b.dataset.a0ArDest,b.dataset.a0ArFocus]);
   for(const d of s.querySelectorAll('[data-ar-note]'))arNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-language-signs-enunciation"]'))issues.push('missing new route in catalog');
   if(route==='route-language-signs-enunciation'){
    const n=s.querySelectorAll('[data-la-stage]').length;laStages[route]=n;laTerms[route]=s.querySelectorAll('[data-la-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-la-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-la-exercise-]').length!==14)issues.push('LA stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('LA numbering');
    if(s.querySelectorAll('[data-la-stage] > p:not(.source-note)').length!==56)issues.push('LA prose count');
    if(!s.querySelector('#a0-la-annexes #a0-la-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-la-annexes"]'))issues.push('LA sources');
   }
   for(const b of s.querySelectorAll('[data-a0-la-dest]'))laLinks.push([route,b.dataset.a0LaDest,b.dataset.a0LaFocus]);
   for(const d of s.querySelectorAll('[data-la-note]'))laNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-individuation-intensity-form"]'))issues.push('missing new route in catalog');
   if(route==='route-individuation-intensity-form'){
    const n=s.querySelectorAll('[data-in-stage]').length;inStages[route]=n;inTerms[route]=s.querySelectorAll('[data-in-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-in-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-in-exercise-]').length!==14)issues.push('IN stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('IN numbering');
    if(s.querySelectorAll('[data-in-stage] > p:not(.source-note)').length!==56)issues.push('IN prose count');
    if(!s.querySelector('#a0-in-annexes #a0-in-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-in-annexes"]'))issues.push('IN sources');
   }
   for(const b of s.querySelectorAll('[data-a0-in-dest]'))inLinks.push([route,b.dataset.a0InDest,b.dataset.a0InFocus]);
   for(const d of s.querySelectorAll('[data-in-note]'))inNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-territory-space-geophilosophy"]'))issues.push('missing new route in catalog');
   if(route==='route-territory-space-geophilosophy'){
    const n=s.querySelectorAll('[data-ge-stage]').length;geStages[route]=n;geTerms[route]=s.querySelectorAll('[data-ge-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-ge-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-ge-exercise-]').length!==14)issues.push('GE stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('GE numbering');
    if(s.querySelectorAll('[data-ge-stage] > p:not(.source-note)').length!==56)issues.push('GE prose count');
    if(!s.querySelector('#a0-ge-annexes #a0-ge-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-ge-annexes"]'))issues.push('GE sources');
   }
   for(const b of s.querySelectorAll('[data-a0-ge-dest]'))geLinks.push([route,b.dataset.a0GeDest,b.dataset.a0GeFocus]);
   for(const d of s.querySelectorAll('[data-ge-note]'))geNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-ethics-evaluation-judgment"]'))issues.push('missing new route in catalog');
   if(route==='route-ethics-evaluation-judgment'){
    const n=s.querySelectorAll('[data-et-stage]').length;etStages[route]=n;etTerms[route]=s.querySelectorAll('[data-et-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-et-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-et-exercise-]').length!==14)issues.push('ET stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('ET numbering');
    if(s.querySelectorAll('[data-et-stage] > p:not(.source-note)').length!==56)issues.push('ET prose count');
    if(!s.querySelector('#a0-et-annexes #a0-et-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-et-annexes"]'))issues.push('ET sources');
   }
   for(const b of s.querySelectorAll('[data-a0-et-dest]'))etLinks.push([route,b.dataset.a0EtDest,b.dataset.a0EtFocus]);
   for(const d of s.querySelectorAll('[data-et-note]'))etNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-science-mathematics-philosophy"]'))issues.push('missing new route in catalog');
   if(route==='route-science-mathematics-philosophy'){
    const n=s.querySelectorAll('[data-sc-stage]').length;scStages[route]=n;scTerms[route]=s.querySelectorAll('[data-sc-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-sc-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-sc-exercise-]').length!==14)issues.push('SC stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('SC numbering');
    if(s.querySelectorAll('[data-sc-stage] > p:not(.source-note)').length!==56)issues.push('SC prose count');
    if(!s.querySelector('#a0-sc-annexes #a0-sc-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-sc-annexes"]'))issues.push('SC sources');
   }
   for(const b of s.querySelectorAll('[data-a0-sc-dest]'))scLinks.push([route,b.dataset.a0ScDest,b.dataset.a0ScFocus]);
   for(const d of s.querySelectorAll('[data-sc-note]'))scNotes.push([route,d.id]);
   if(route==='routes'&&!s.querySelector('[data-a0-nav="route-community-resistance-people"]'))issues.push('missing new route in catalog');
   if(route==='route-community-resistance-people'){
    const n=s.querySelectorAll('[data-co-stage]').length;coStages[route]=n;coTerms[route]=s.querySelectorAll('[data-co-stage] [data-a0-context-regime]').length;
    if(n!==14||s.querySelectorAll('#a0-co-map-fold tbody tr').length!==14||s.querySelectorAll('[id^=a0-co-exercise-]').length!==14)issues.push('CO stage/map/exercise counts');
    if([...s.querySelectorAll('.route-stage .stage-no')].map(n=>n.textContent).join(',')!=='1,2,3,4,5,6,7,8,9,10,11,12,13,14')issues.push('CO numbering');
    if(s.querySelectorAll('[data-co-stage] > p:not(.source-note)').length!==56)issues.push('CO prose count');
    if(!s.querySelector('#a0-co-annexes #a0-co-sources')||root.querySelector('#a0-toc [data-a0-jump="a0-co-annexes"]'))issues.push('CO sources');
   }
   for(const b of s.querySelectorAll('[data-a0-co-dest]'))coLinks.push([route,b.dataset.a0CoDest,b.dataset.a0CoFocus]);
   for(const d of s.querySelectorAll('[data-co-note]'))coNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-im-dest]'))imLinks.push([route,b.dataset.a0ImDest,b.dataset.a0ImFocus]);
   for(const d of s.querySelectorAll('[data-im-note]'))imNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-di-dest]'))diLinks.push([route,b.dataset.a0DiDest,b.dataset.a0DiFocus]);
   for(const d of s.querySelectorAll('[data-di-note]'))diNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-su-dest]'))suLinks.push([route,b.dataset.a0SuDest,b.dataset.a0SuFocus]);
   for(const d of s.querySelectorAll('[data-su-note]'))suNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-hi-dest]'))hiLinks.push([route,b.dataset.a0HiDest,b.dataset.a0HiFocus]);
   for(const d of s.querySelectorAll('[data-hi-note]'))hiNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-tg-dest]'))tgLinks.push([route,b.dataset.a0TgDest,b.dataset.a0TgFocus]);
   for(const d of s.querySelectorAll('[data-tg-note]'))tgNotes.push([route,d.id]);
   for(const d of s.querySelectorAll('[data-tg-side]'))tgSides.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-maimon-dest]'))maimonLinks.push([route,b.dataset.a0MaimonDest,b.dataset.a0MaimonFocus]);
   for(const d of s.querySelectorAll('[data-maimon-comparison]'))maimonNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-lautman-dest]'))lautmanLinks.push([route,b.dataset.a0LautmanDest,b.dataset.a0LautmanFocus]);
   for(const d of s.querySelectorAll('[data-lautman-comparison]'))lautmanNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-riemann-dest]'))riemannLinks.push([route,b.dataset.a0RiemannDest,b.dataset.a0RiemannFocus]);
   for(const d of s.querySelectorAll('[data-riemann-comparison]'))riemannNotes.push([route,d.id]);
   for(const b of s.querySelectorAll('[data-a0-peirce-dest]'))peirceLinks.push([route,b.dataset.a0PeirceDest,b.dataset.a0PeirceFocus]);
   for(const d of s.querySelectorAll('[data-peirce-comparison]'))peirceNotes.push([route,d.id]);
   if(route==='routes'){
    const cards=[...s.querySelectorAll('[data-a0-audit-route]')];auditCatalog.routes=cards.map(n=>n.dataset.a0AuditRoute);auditCatalog.nodes=[...s.querySelectorAll('[data-a0-historical-node] h3')].map(n=>n.textContent.trim());
    auditCatalog.groups=[...s.querySelectorAll('[data-a0-route-group]')].map(n=>[n.dataset.a0RouteGroup,n.querySelectorAll('.a0-list-card').length]);
    if(cards.length!==20||cards.some(n=>!auditSpecs[n.dataset.a0AuditRoute]||n.dataset.a0AuditMap!==auditSpecs[n.dataset.a0AuditRoute][0]||+n.dataset.a0AuditSteps!==auditSpecs[n.dataset.a0AuditRoute][1]))issues.push('incorrect audit catalogue');
    if(auditCatalog.nodes.length!==6||auditCatalog.nodes.some(n=>n.startsWith('transversal-')))issues.push('unlabelled historical node');
   }
   if(auditSpecs[route]){
    const [map,expected,code]=auditSpecs[route],stages=[...s.querySelectorAll(':scope > .route-stage')],bodies=stages.map(n=>n.querySelector('.stage-card > .a0-course-body'));
    const stem=code==='oi'?'oi-route':code;
    const exercises=[...s.querySelectorAll('[id^="a0-'+stem+'-exercise-"]')];
    auditRoutes[route]={stages:stages.length,mapRows:s.querySelectorAll('#'+map+'-fold tbody tr').length,prose:bodies.reduce((sum,n)=>sum+(n?.querySelectorAll(':scope > p:not(.source-note)').length||0),0),terms:bodies.reduce((sum,n)=>sum+(n?.querySelectorAll('[data-a0-context-regime]').length||0),0),sources:bodies.filter(n=>n?.querySelector('.source-note')?.textContent.trim()).length,exercises:exercises.length,corrections:exercises.filter(n=>[...n.querySelectorAll('details>summary')].some(s=>s.textContent.trim()==='Correction')).length};
    const m=auditRoutes[route];if(m.stages!==expected||m.mapRows!==expected||m.prose<expected||m.terms<expected||m.sources!==expected||m.exercises!==expected||m.corrections!==expected||bodies.some(n=>!n?.querySelector('p:not(.source-note)')||!n.querySelector('[data-a0-context-regime]')))issues.push('audit stage coverage '+JSON.stringify(m));
    const historicalProse={'route-transc-genesis':17,'route-time':29,'route-sense-event':20,'route-being-immanence':31};
    if(Object.hasOwn(historicalProse,route)){
     if(m.prose!==historicalProse[route])issues.push('historical route prose count '+m.prose);
     for(const q of exercises){
      const question=q.querySelector(':scope > p')?.textContent.trim()||'',answer=q.querySelector(':scope > details > p')?.textContent.trim()||'';
      if(q.querySelector(':scope > summary')?.textContent.trim()!=='Question de compréhension (facultatif)'||q.open||q.querySelector(':scope > details')?.open||question.length<45||answer.length<85||/^(Non|Oui)[.! ,:]/i.test(answer))issues.push('historical question not optional or insufficiently reasoned '+q.id);
     }
    }
    if(stages.some((n,i)=>n.querySelector('.stage-no')?.textContent.trim()!==String(i+1)))issues.push('audit stage order');
    const links=[...s.querySelectorAll('#a0-route-comparisons [data-a0-guide-dest]')];if(links.length<2)issues.push('missing complementary routes');
    for(const b of links){auditLinks.push([route,b.dataset.a0GuideDest,b.dataset.a0GuideFocus]);if(!b.dataset.a0GuideSummary?.trim())issues.push('unqualified complementary route')}
   }
   whDestinations[route]=[...s.querySelectorAll('[id]')].map(n=>n.id);
   for(const b of s.querySelectorAll('[data-a0-wh-dest]'))whLinks.push([route,b.dataset.a0WhDest,b.dataset.a0WhFocus]);
   for(const d of s.querySelectorAll('[data-wh-comparison]'))whNotes.push([route,d.id]);
   if(issues.length)failures.push({route,issues});
  }catch(e){failures.push({route,issues:[e.message]})}}
  history.replaceState(null,'','#/atlas1');render();
  for(const [from,to,id] of whLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing reciprocal target '+to+' #'+id]});
  for(const [from,to,id] of peirceLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing Peirce target '+to+' #'+id]});
  for(const [from,to,id] of riemannLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing Riemann target '+to+' #'+id]});
  for(const [from,to,id] of lautmanLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing Lautman target '+to+' #'+id]});
  for(const [from,to,id] of maimonLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing Maimon target '+to+' #'+id]});
  for(const [from,to,id] of tgLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing TG target '+to+' #'+id]});
  for(const [from,to,id] of teLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing TE target '+to+' #'+id]});
  for(const [from,to,id] of oiLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing OI target '+to+' #'+id]});
  for(const [from,to,id] of loLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing LO target '+to+' #'+id]});
  for(const [from,to,id] of caLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing CA target '+to+' #'+id]});
  for(const [from,to,id] of hiLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing HI target '+to+' #'+id]});
  for(const [from,to,id] of suLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing SU target '+to+' #'+id]});
  for(const [from,to,id] of diLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing DI target '+to+' #'+id]});
  for(const [from,to,id] of imLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing IM target '+to+' #'+id]});
  for(const [from,to,id] of afLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing AF target '+to+' #'+id]});
  for(const [from,to,id] of deLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing DE target '+to+' #'+id]});
  for(const [from,to,id] of muLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing MU target '+to+' #'+id]});
  for(const [from,to,id] of arLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing AR target '+to+' #'+id]});
  for(const [from,to,id] of laLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing LA target '+to+' #'+id]});
  for(const [from,to,id] of inLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing IN target '+to+' #'+id]});
  for(const [from,to,id] of geLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing GE target '+to+' #'+id]});
  for(const [from,to,id] of etLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing ET target '+to+' #'+id]});
  for(const [from,to,id] of scLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing SC target '+to+' #'+id]});
  for(const [from,to,id] of coLinks)if(!whDestinations[to]?.includes(id))failures.push({route:from,issues:['missing CO target '+to+' #'+id]});
  for(const [from,to,id] of auditLinks){
   if(!whDestinations[to]?.includes(id)||auditSpecs[to]?.[0]!==id)failures.push({route:from,issues:['missing audit comparison '+to+' #'+id]});
   if(!auditLinks.some(([a,b])=>a===to&&b===from))failures.push({route:from,issues:['non-reciprocal audit comparison '+to]});
  }
  return {paths:paths.length,failures,editorialRows,editorialGloss,auditRoutes,auditCatalog,auditLinks,coLinks:coLinks.length,coNotes,coStages,coTerms,scLinks:scLinks.length,scNotes,scStages,scTerms,etLinks:etLinks.length,etNotes,etStages,etTerms,geLinks:geLinks.length,geNotes,geStages,geTerms,inLinks:inLinks.length,inNotes,inStages,inTerms,laLinks:laLinks.length,laNotes,laStages,laTerms,arLinks:arLinks.length,arNotes,arStages,arTerms,muLinks:muLinks.length,muNotes,muStages,muTerms,deLinks:deLinks.length,deNotes,deStages,deTerms,afLinks:afLinks.length,afNotes,afStages,afTerms,imLinks:imLinks.length,imNotes,imAnnexes,imStages,imTerms,diLinks:diLinks.length,diNotes,diAnnexes,diStages,diTerms,suLinks:suLinks.length,suNotes,suAnnexes,suStages,suTerms,hiLinks:hiLinks.length,hiNotes,hiAnnexes,hiStages,hiTerms,caLinks:caLinks.length,caNotes,caAnnexes,caStages,caTerms,loLinks:loLinks.length,loNotes,loAnnexes,loStages,loTerms,oiLinks:oiLinks.length,oiNotes,oiAnnexes,oiStages,oiTerms,teLinks:teLinks.length,teNotes,teSides,teAnnexes,teStages,teTermButtons,whLinks:whLinks.length,whNotes,peirceLinks:peirceLinks.length,peirceNotes,riemannLinks:riemannLinks.length,riemannNotes,lautmanLinks:lautmanLinks.length,lautmanNotes,maimonLinks:maimonLinks.length,maimonNotes,tgLinks:tgLinks.length,tgNotes,tgSides,tgAnnexes};
 });
 await page.waitForTimeout(300);
 const eg=report.editorialGloss,er=report.editorialRows;
 assert.equal(er.filter(r=>r.type==='author').length,107);assert.equal(er.filter(r=>r.type==='work').length,40);assert.equal(er.filter(r=>r.type==='interlude').length,7);
 assert.deepEqual(Object.fromEntries(['essential','major','secondary'].map(t=>[t,er.filter(r=>r.tier===t).length])),{essential:8,major:30,secondary:69});
 for(const k of ['definitionsWithoutText','definitionsWithoutSource','definitionsWithoutContext','missingConceptDefinitions','contextsWithoutText'])assert.deepEqual(eg[k],[],k);
 assert.equal(eg.concepts,154);
 console.log('V11.33 EDITORIAL INVENTORY',JSON.stringify({gloss:eg,rows:er}));
 const totals=Object.values(report.auditRoutes).reduce((a,r)=>{for(const k of Object.keys(r))a[k]=(a[k]||0)+r[k];return a;},{});
 console.log('V11.33 AUDIT',JSON.stringify({totals,routes:report.auditRoutes,catalog:report.auditCatalog,comparisons:report.auditLinks.length,failures:report.failures}));
 assert.equal(Object.keys(report.auditRoutes).length,20);assert.equal(totals.stages,221);assert.equal(totals.mapRows,221);assert.equal(totals.exercises,221);assert.equal(totals.corrections,221);assert.equal(totals.sources,221);
 assert.deepEqual(report.auditCatalog.groups,[['genese',5],['experience',5],['expression',4],['politique',6],['noeuds',6]]);
 assert.equal(new Set(report.auditCatalog.routes).size,20);assert.equal(report.auditLinks.length,52);assert.equal(new Set(report.auditLinks.map(x=>x[0]+' '+x[1])).size,52);
 console.log("V11.30 CO",JSON.stringify({links:report.coLinks,notes:report.coNotes,stages:report.coStages,terms:report.coTerms,failures:report.failures}));
 assert.deepEqual(report.coStages,{'route-community-resistance-people':14});assert.equal(report.coLinks,172);assert.equal(report.coNotes.length,41);assert.deepEqual(report.coTerms,{'route-community-resistance-people':84});
 console.log("V11.29 SC",JSON.stringify({links:report.scLinks,notes:report.scNotes,stages:report.scStages,terms:report.scTerms,failures:report.failures}));
 assert.deepEqual(report.scStages,{'route-science-mathematics-philosophy':14});assert.equal(report.scLinks,164);assert.equal(report.scNotes.length,39);assert.deepEqual(report.scTerms,{'route-science-mathematics-philosophy':84});
 console.log("V11.28 ET",JSON.stringify({links:report.etLinks,notes:report.etNotes,stages:report.etStages,terms:report.etTerms,failures:report.failures}));
 assert.deepEqual(report.etStages,{'route-ethics-evaluation-judgment':14});assert.equal(report.etLinks,158);assert.equal(report.etNotes.length,39);assert.deepEqual(report.etTerms,{'route-ethics-evaluation-judgment':84});
 console.log("V11.27 GE",JSON.stringify({links:report.geLinks,notes:report.geNotes,stages:report.geStages,terms:report.geTerms,failures:report.failures}));
 assert.deepEqual(report.geStages,{'route-territory-space-geophilosophy':14});assert.equal(report.geLinks,158);assert.equal(report.geNotes.length,38);assert.deepEqual(report.geTerms,{'route-territory-space-geophilosophy':84});
 console.log("V11.26 IN",JSON.stringify({links:report.inLinks,notes:report.inNotes,stages:report.inStages,terms:report.inTerms,failures:report.failures}));
 assert.deepEqual(report.inStages,{'route-individuation-intensity-form':14});assert.equal(report.inLinks,121);assert.equal(report.inNotes.length,27);assert.deepEqual(report.inTerms,{'route-individuation-intensity-form':84});
 console.log("V11.25 LA",JSON.stringify({links:report.laLinks,notes:report.laNotes,stages:report.laStages,terms:report.laTerms,failures:report.failures}));
 assert.deepEqual(report.laStages,{'route-language-signs-enunciation':14});assert.equal(report.laLinks,131);assert.equal(report.laNotes.length,28);assert.deepEqual(report.laTerms,{'route-language-signs-enunciation':84});
 console.log("V11.24 AR",JSON.stringify({links:report.arLinks,notes:report.arNotes,stages:report.arStages,terms:report.arTerms,failures:report.failures}));
 assert.deepEqual(report.arStages,{'route-art-sensation-creation':14});assert.equal(report.arLinks,140);assert.equal(report.arNotes.length,31);assert.deepEqual(report.arTerms,{'route-art-sensation-creation':84});
 console.log("V11.23 MU",JSON.stringify({links:report.muLinks,notes:report.muNotes,stages:report.muStages,terms:report.muTerms,failures:report.failures}));
 assert.deepEqual(report.muStages,{'route-multiplicities-assemblages':13});assert.equal(report.muLinks,127);assert.equal(report.muNotes.length,30);assert.deepEqual(report.muTerms,{'route-multiplicities-assemblages':78});
 console.log("V11.22 DE",JSON.stringify({links:report.deLinks,notes:report.deNotes,stages:report.deStages,terms:report.deTerms,failures:report.failures}));
 assert.deepEqual(report.deStages,{'route-desire-production':14});assert.equal(report.deLinks,158);assert.equal(report.deNotes.length,26);assert.deepEqual(report.deTerms,{'route-desire-production':84});
 console.log("V11.21 AF",JSON.stringify({links:report.afLinks,notes:report.afNotes,stages:report.afStages,terms:report.afTerms,failures:report.failures}));
 assert.deepEqual(report.afStages,{'route-body-affects':12});assert.equal(report.afLinks,138);assert.equal(report.afNotes.length,23);assert.deepEqual(report.afTerms,{'route-body-affects':72});
 console.log("V11.20 IM",JSON.stringify({links:report.imLinks,notes:report.imNotes,annexes:report.imAnnexes,stages:report.imStages,terms:report.imTerms,failures:report.failures}));
 assert.deepEqual(report.imStages,{'route-image-thought':12});assert.equal(report.imLinks,140);assert.equal(report.imNotes.length,22);assert.deepEqual(report.imTerms,{'route-image-thought':72});assert.deepEqual(report.imAnnexes,{'route-image-thought':164});
 console.log("V11.19 DI",JSON.stringify({links:report.diLinks,notes:report.diNotes,annexes:report.diAnnexes,stages:report.diStages,terms:report.diTerms,failures:report.failures}));
 assert.deepEqual(report.diStages,{'route-difference':12});assert.equal(report.diLinks,151);assert.equal(report.diNotes.length,25);assert.deepEqual(report.diTerms,{'route-difference':72});assert.deepEqual(report.diAnnexes,{'route-difference':178});
 console.log("V11.18 SU",JSON.stringify({links:report.suLinks,notes:report.suNotes,annexes:report.suAnnexes,stages:report.suStages,terms:report.suTerms,failures:report.failures}));
 assert.deepEqual(report.suStages,{'route-subject':10});assert.equal(report.suLinks,114);assert.equal(report.suNotes.length,16);assert.deepEqual(report.suTerms,{'route-subject':60});assert.deepEqual(report.suAnnexes,{'route-subject':189});
 console.log("V11.17 HI",JSON.stringify({links:report.hiLinks,notes:report.hiNotes,annexes:report.hiAnnexes,stages:report.hiStages,terms:report.hiTerms,failures:report.failures}));
 assert.equal(report.hiNotes.length,22);assert.equal(report.hiLinks,144);assert.deepEqual(report.hiStages,{'route-history-becoming':9});assert.deepEqual(report.hiTerms,{'route-history-becoming':64});assert.deepEqual(report.hiAnnexes,{'route-history-becoming':140});
 console.log("V11.16 CA",JSON.stringify({links:report.caLinks,notes:report.caNotes,annexes:report.caAnnexes,stages:report.caStages,terms:report.caTerms,failures:report.failures}));
 assert.equal(report.caNotes.length,15);assert.equal(report.caLinks,102);assert.deepEqual(report.caStages,{'route-capital-control':9});assert.deepEqual(report.caTerms,{'route-capital-control':58});assert.deepEqual(report.caAnnexes,{'route-capital-control':85});
 console.log("V11.15 LO",JSON.stringify({links:report.loLinks,notes:report.loNotes,annexes:report.loAnnexes,stages:report.loStages,terms:report.loTerms,failures:report.failures}));
 assert.equal(report.loNotes.length,12);assert.equal(report.loLinks,76);assert.deepEqual(report.loStages,{'route-law':8});assert.deepEqual(report.loTerms,{'route-law':50});assert.deepEqual(report.loAnnexes,{'route-law':74});assert.ok(report.paths>=187);assert.deepEqual(report.failures,[]);assert.equal(report.whNotes.length,13);assert.equal(report.whLinks,64);assert.equal(report.peirceNotes.length,12);assert.equal(report.peirceLinks,43);assert.equal(report.riemannNotes.length,6);assert.equal(report.riemannLinks,14);assert.equal(report.lautmanNotes.length,18);assert.equal(report.lautmanLinks,43);assert.equal(report.maimonNotes.length,12);assert.equal(report.maimonLinks,32);assert.equal(report.tgNotes.length,5);assert.equal(report.tgSides.length,5);assert.equal(report.tgLinks,56);assert.equal(Object.keys(report.tgAnnexes).length,6);assert.equal(report.teLinks,84);assert.deepEqual(report.teStages,{'route-sense-event':5,'route-time':8});assert.deepEqual(report.teTermButtons,{'route-sense-event':27,'route-time':33});assert.deepEqual(report.teAnnexes,{'route-sense-event':145,'route-time':140,'route-history-becoming':140,'interlude-phenom':68});assert.equal(report.teNotes.length,9);assert.equal(report.teSides.length,2);assert.equal(Object.keys(report.teAnnexes).length,4);assert.equal(report.oiLinks,76);assert.deepEqual(report.oiStages,{'author-scot':3,'route-being-immanence':7});assert.deepEqual(report.oiTerms,{'author-scot':15,'route-being-immanence':42});assert.deepEqual(report.oiAnnexes,{'author-scot':9,'route-being-immanence':118});assert.equal(report.oiNotes.length,9);assert.equal(Object.keys(report.oiAnnexes).length,2);assert.deepEqual(errors,[]);
 console.log('V11.14 OI',JSON.stringify({links:report.oiLinks,notes:report.oiNotes,annexes:report.oiAnnexes,stages:report.oiStages,terms:report.oiTerms}));
 console.log('V11.13 TE',JSON.stringify({links:report.teLinks,notes:report.teNotes,side:report.teSides,annexes:report.teAnnexes,stages:report.teStages,terms:report.teTermButtons}));
 console.log('Atlas 1 V11 integrated DOM route matrix:',report.paths,'routes, table counts, anchors and mobile width OK; reciprocal links',report.whLinks,'notes',report.whNotes.length,'Peirce links',report.peirceLinks,'Peirce notes',report.peirceNotes.length,'Riemann links',report.riemannLinks,'Riemann notes',report.riemannNotes.length,'Lautman links',report.lautmanLinks,'Lautman notes',report.lautmanNotes.length,'Maïmon links',report.maimonLinks,'Maïmon notes',report.maimonNotes.length,'TG links',report.tgLinks,'TG notes',report.tgNotes.length,'TG sides',report.tgSides.length,'TG annexes',JSON.stringify(report.tgAnnexes));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
