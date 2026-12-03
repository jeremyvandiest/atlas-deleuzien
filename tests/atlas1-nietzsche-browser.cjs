const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.ATLAS_TEST_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE);
  await page.waitForFunction(()=>window.ATLAS1_PEDAGOGY_STATUS?.wrapped>0);
  await page.evaluate(()=>go('work-nietzsche'));
  await page.locator('.a1matrix-table').waitFor();
  assert.equal(await page.locator('[data-a1-revision^="nietzsche-"]').count(),17);
  for(const n of Array.from({length:17},(_,i)=>i+4)){
    const body=page.locator('[data-a1-revision="nietzsche-'+n+'"]');
    assert.ok(await body.isVisible());
    assert.ok(await body.locator('p').count()>=2);
  }
  assert.ok((await page.locator('[data-a1-revision="nietzsche-6"]').innerText()).includes('génétique'));
  assert.ok((await page.locator('[data-a1-revision="nietzsche-13"]').innerText()).includes('raison de connaître'));
  assert.ok((await page.locator('[data-a1-revision="nietzsche-16"]').innerText()).includes('ontologique'));
  assert.ok((await page.locator('.a1matrix-card').innerText()).includes('Lis une ligne de gauche à droite'));
  assert.ok((await page.locator('.main').innerText()).includes('Kant demande à quelles conditions'));
  assert.ok((await page.locator('.main').innerText()).includes('Grande santé et normalité'));
  assert.equal(await page.locator('.a1matrix-table thead th').count(),6);
  assert.equal(await page.locator('.a1matrix-active tr').count(),3);
  assert.equal(await page.locator('.a1matrix-reactive tr').count(),4);
  assert.equal(await page.locator('.nietzsche-matrix').count(),0);
  assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-nietzsche-matrix');
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))),true);
  assert.ok(await page.locator('.a1matrix-table').innerText().then(s=>s.includes('Dionysos')&&s.includes('Négation')));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    const dim=await page.locator('.a1matrix-scroll').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth,viewport:innerWidth,outer:document.documentElement.scrollWidth}));
    assert.ok(dim.outer<=dim.viewport+2,'Débordement de page à '+width+' '+JSON.stringify(dim));
    if(width<=390){
      assert.ok(dim.scroll>dim.client);
      await page.locator('.a1matrix-scroll').evaluate(e=>{e.scrollLeft=e.scrollWidth});
      assert.ok(await page.locator('.a1matrix-scroll').evaluate(e=>e.scrollLeft>0));
      await page.locator('.a1matrix-scroll').evaluate(e=>{e.scrollLeft=0});
    }
    await page.locator('.a1matrix-card').scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-'+width+'.png'});
  }
  await page.locator('.a1matrix-table .a1matrix-jump').first().click();
  const id=await page.locator('.a1matrix-table .a1matrix-jump').first().getAttribute('data-a1-anchor');
  await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},id);
  await page.locator('#'+id+' + .a1matrix-back').click();
  await page.waitForFunction(()=>{const r=document.getElementById('a1-nietzsche-matrix').getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2});
  await page.evaluate(()=>go('work-proust'));
  await page.locator('.work-hero h2').filter({hasText:'Proust'}).waitFor();
  assert.equal(await page.locator('#a1-nietzsche-matrix').count(),0);

  const works=[['work-proust',[8]],['work-mp',[10,10]],['work-cinema',[7,4,6]],['work-qlp',[8]],['work-epuise',[4]],['work-kant',[10]],['work-bergson',[5]],['work-dr',[9]],['work-masoch',[11]],['work-kafka',[10]],['work-lds',[8]],['work-es',[14,2]],['work-foucault',[6]],['work-artaud-theatre',[9]],['work-royaumont',[5]],['work-spinoza',[6,6]],['work-foucault-archeologie',[8]],['work-ao',[6]],['work-bacon',[9]],['work-baudrillard',[7]],['work-pli',[9]],['work-cc',[4]]];
  for(const [route,counts] of works){
    await page.evaluate(r=>go(r),route);
    const card=page.locator('#a1-lock-'+route);
    await card.waitFor();
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-'+route);
    const tables=card.locator('table');
    assert.equal(await tables.count(),counts.length);
    for(let i=0;i<counts.length;i++)assert.equal(await tables.nth(i).locator('tbody tr').count(),counts[i]);
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))));
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      const dims=await page.evaluate(()=>({outer:document.documentElement.scrollWidth,inner:innerWidth}));
      assert.ok(dims.outer<=dims.inner+2,'Débordement '+route+' '+width+' '+JSON.stringify(dims));
      if(width===390||width===1280){await card.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-'+route+'-'+width+'.png'});}
    }
    if(route==='work-es'){
      assert.equal(await card.locator('[data-a1-anchor^="a1-es-moment-"]').count(),14);
      assert.equal(await page.locator('article.moment[id^="a1-es-moment-"]').count(),14);
      const genetic=tables.first().locator('tbody tr');
      assert.equal(await genetic.locator('th,td').count(),84);
      const expectedHume=[
        [0,2,"Atomisme — « tout ce qui est séparable est discernable, tout ce qui est discernable est différent »"],
        [1,4,"Idées générales, substance/mode, relations"],
        [4,5,"Invention — « la justice est un schème » (p. 22)"],
        [5,2,"Utilité (contenu) + imagination (circonstances)"],
        [5,5,"Généralité corrigée pour ne pas devenir excès"],
        [6,5,"Plaisir du jeu infini de l'imagination — mais aussi préjugé"],
        [8,2,"Superstition (polythéisme) / finalité pensée, non connue (théisme)"],
        [9,5,"Démence — « le fruit monstrueux de deux principes contraires que l'esprit embrasse tous les deux à la fois » (p. 86)"],
        [11,5,"Attente — le sujet comme durée, non comme instant"],
        [12,4,"Une science du particulier, non du général"],
        [13,4,"Possibilité de croire et d'agir dans une Nature"]
      ];
      for(const [row,col,expected] of expectedHume)assert.equal(await genetic.nth(row).locator('th,td').nth(col).innerText(),expected);
      const humeNotes=await card.locator('.a1matrix-chain').innerText();
      assert.ok(humeNotes.includes('† Moments 4–6')&&humeNotes.includes('‡ Moment 12'));
      for(let n=1;n<=14;n++){
        assert.equal(await card.locator('[data-a1-anchor="a1-es-moment-'+n+'"]').count(),1);
        assert.equal(await page.locator('#a1-es-moment-'+n+' > .a1matrix-back').count(),1);
      }

    }
    const jump=card.locator('.a1matrix-jump').first();
    const target=await jump.getAttribute('data-a1-anchor');
    await jump.click();
    await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},target);
    await page.locator('#'+target+' + .a1matrix-back, #'+target+' > .a1matrix-back').click();
    await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},'a1-lock-'+route);
  }


  // Vérifier le moteur transversal, pas seulement la présence de la carte.
  await page.evaluate(()=>go('author-nietzsche'));
  await page.locator('[data-a1-nietzsche-author="1"]').waitFor();
  assert.equal(await page.locator('[data-a1-nietzsche-author]').count(),10);
  for(let n=1;n<=10;n++){
    assert.ok(await page.locator('[data-a1-nietzsche-author="'+n+'"] p').count()>=2);
  }
  for(const route of ['route-difference','route-being-immanence','route-image-thought','route-time','route-history-becoming','route-subject','route-sense-event','route-law','route-capital-control']){
    await page.evaluate(r=>go(r),route);
    await page.locator('.main h3').filter({hasText:'Approfondir le raccord nietzschéen'}).waitFor();
  }
  for(const route of ['author-kant','author-bergson','author-leibniz','author-hegel','author-schopenhauer','author-klossowski','author-spinoza','author-foucault']){
    await page.evaluate(r=>go(r),route);
    const reciprocal=page.locator('[data-a1-nietzsche-reciprocal="'+route+'"]');
    await reciprocal.waitFor();
    assert.equal(await reciprocal.locator('button[onclick="go(\'work-nietzsche\')"]').count(),1);
  }
  for(const route of ['interlude-french-theory','interlude-psy','interlude-struct']){
    await page.evaluate(r=>go(r),route);
    await page.locator('.main button').filter({hasText:'Friedrich Nietzsche'}).first().waitFor();
  }
  const regimes=await page.evaluate(()=>({
    force:Object.keys(GLOSS_CONTEXTS.Force||{}),
    affirmation:Object.keys(GLOSS_CONTEXTS['Affirmation / négation']||{}),
    genealogy:Object.keys(GLOSS_CONTEXTS['Généalogie']||{}),
    thought:Object.keys(GLOSS_CONTEXTS['Pensée forcée']||{})
  }));
  assert.ok(regimes.force.includes('Nietzsche et la philosophie'));
  assert.ok(regimes.force.includes('Francis Bacon. Logique de la sensation'));
  assert.ok(regimes.affirmation.includes('Nietzsche et la philosophie'));
  assert.ok(regimes.genealogy.includes('Foucault'));
  assert.ok(regimes.thought.includes('Différence et répétition'));


  // Les onze passages doivent exister dans les sections effectives des dix œuvres.
  for(const [route,n] of [['work-dr',2],['work-lds',1],['work-ao',1],['work-mp',1],['work-bacon',1],['work-cinema',1],['work-foucault',1],['work-cc',1],['work-qlp',1],['work-royaumont',1]]){
    await page.evaluate(r=>go(r),route);
    const blocks=page.locator('[data-a1-nietzsche-raccord="'+route+'"]');
    await blocks.first().waitFor();
    assert.equal(await blocks.count(),n,route);
    assert.equal(await blocks.locator('button[onclick="go(\'work-nietzsche\')"]').count(),n,route);
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-'+route);
  }
  for(const route of ['author-nietzsche','work-nietzsche']){
    await page.evaluate(r=>go(r),route);
    const section=page.locator('.main section').filter({has:page.locator('h3').filter({hasText:/^Les transformations dans les œuvres$/})});
    await section.waitFor();
    assert.equal(await section.locator('.a1matrix-links button').count(),10);
  }
  const debt=await page.evaluate(()=>Object.keys(GLOSS_CONTEXTS.Dette||{}));
  for(const work of ['Nietzsche et la philosophie','L’Anti-Œdipe','Critique et clinique'])assert.ok(debt.includes(work));


  // Vérifier la distinction des sources primaires et des lectures deleuziennes.
  await page.evaluate(()=>go('work-nietzsche'));
  await page.locator('[data-a1-nietzsche-source="16"]').waitFor();
  assert.equal(await page.locator('[data-a1-nietzsche-source]').count(),9);
  assert.ok((await page.locator('[data-a1-revision="nietzsche-16"]').innerText()).includes('même ordre'));
  assert.ok(await page.locator('[data-a1-nietzsche-source] a[href^="https://fr.wikisource.org/"]').count()===9);
  assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-nietzsche-matrix');
  await page.evaluate(()=>go('author-nietzsche'));
  await page.locator('[data-a1-nietzsche-primary="7"]').waitFor();
  assert.equal(await page.locator('[data-a1-nietzsche-primary] a').count(),9);
  for(const route of ['interlude-emp-rat','interlude-phenom','interlude-analytic']){
    await page.evaluate(r=>go(r),route);
    await page.locator('[data-a1-nietzsche-interlude="'+route+'"]').waitFor();
  }
  await page.evaluate(()=>go('route-transc-genesis'));
  await page.locator('[data-a1-nietzsche-transc]').waitFor();
  const primaryRegimes=await page.evaluate(()=>({
    return:Object.keys(GLOSS_CONTEXTS['Éternel retour']||{}),
    genealogy:Object.keys(GLOSS_CONTEXTS['Généalogie']||{}),
    health:Object.keys(GLOSS_CONTEXTS['Grande santé']||{}),
    resentment:Object.keys(GLOSS_CONTEXTS['Ressentiment']||{})
  }));
  assert.ok(primaryRegimes.return.includes('Nietzsche — Le Gai savoir'));
  assert.ok(primaryRegimes.return.includes('Nietzsche et la philosophie'));
  assert.ok(primaryRegimes.genealogy.includes('Nietzsche — La Généalogie de la morale'));
  assert.ok(primaryRegimes.health.includes('Nietzsche — Le Gai savoir'));
  assert.ok(primaryRegimes.resentment.includes('Nietzsche — La Généalogie de la morale'));


  // Collation avec le document LOCK original : contrôle textuel des 28 cellules.
  await page.evaluate(()=>go('work-nietzsche'));
  await page.locator('[data-a1-lock-cell="0-0"]').waitFor();
  const expected=[
    ["ART","Rêve et ivresse","Apollon / Dionysos","L'artiste : création, métamorphose, affirmation"],
    ["CONSCIENCE","Excitation présente non envahie par les traces","Faculté d'oubli","Le noble : peut en finir, agir de nouveau"],
    ["CULTURE","Dressage / sélection → responsabilité","Mémoire de la parole donnée","L'individu souverain : capable de promettre"],
    ["RESSENTIMENT","Les traces envahissent la conscience ; la réaction vise l'ancien","Déplacement des forces réactives","L'homme qui n'en finit avec rien"],
    ["RENVERSEMENT","Une force est fictivement séparée de ce qu'elle peut","Fiction morale / accusation","L'accusateur : « tu es méchant, donc je suis bon »"],
    ["MAUVAISE CONSCIENCE","La force empêchée se retourne contre elle-même","Intériorisation / culpabilité","L'homme qui multiplie sa douleur"],
    ["IDÉAL ASCÉTIQUE","La souffrance reçoit un sens contre la vie","Volonté de néant","Le nihilisme comme organisation de la négation"]
  ];
  assert.equal(await page.locator('[data-a1-lock-cell]').count(),28);
  for(let i=0;i<7;i++)for(let j=0;j<4;j++)assert.equal(await page.locator('[data-a1-lock-cell="'+i+'-'+j+'"]').innerText(),expected[i][j]);
  assert.equal(await page.locator('[data-a1-nietzsche-chapters] .a1matrix-jump').count(),5);
  assert.equal(await page.locator('[data-a1-nietzsche-book]').count(),10);
  for(const n of [5,6,7,8,10,11,12,15,16,18]){
    assert.ok(await page.locator('[data-a1-nietzsche-book="'+n+'"] .source-note').isVisible());
  }
  assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-nietzsche-matrix');
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))),true);


  // Les relations latérales recensées dans le LOCK ne doivent plus être unilatérales.
  for(const route of ['author-hume','author-proust','author-masoch','author-heidegger','author-lucrece','author-artaud','author-heraclite','author-mallarme']){
    await page.evaluate(r=>go(r),route);
    const reciprocal=page.locator('[data-a1-nietzsche-reciprocal="'+route+'"]');
    await reciprocal.waitFor();
    assert.equal(await reciprocal.locator('button[onclick="go(\'work-nietzsche\')"]').count(),1);
    assert.ok(await page.locator('.main button[onclick="go(\'work-nietzsche\')"]').count()>=1,route);
  }
  for(const route of ['author-nietzsche','work-nietzsche']){
    await page.evaluate(r=>go(r),route);
    const panel=page.locator('[data-a1-nietzsche-lock-peers]');
    await panel.waitFor();
    assert.equal(await panel.locator('.a1matrix-links button').count(),8);
  }



  // Hume : vérifier la collation complète, la lisibilité des développements et les liens réciproques.
  await page.evaluate(()=>go('work-es'));
  await page.locator('#a1-lock-work-es').waitFor();
  assert.equal(await page.locator('[data-a1-hume-moment]').count(),14);
  assert.equal(await page.locator('[data-a1-hume-chapter]').count(),7);
  assert.equal(await page.locator('[data-a1-hume-section]').count(),8);
  assert.equal(await page.locator('[data-a1-hume-sources] a').count(),9);
  const humeExpected=[
  [
    "1 · L'esprit avant toute nature (ch. I)",
    "Flux libre des perceptions, sans lien nécessaire",
    "Atomisme — « tout ce qui est séparable est discernable, tout ce qui est discernable est différent »",
    "« Collection sans album, pièce sans théâtre » (p. 3)",
    "Collection d'idées séparées",
    "Indifférence, fantaisie"
  ],
  [
    "2 · L'entendement (association) (ch. I)",
    "Certaines idées en entraînent régulièrement d'autres",
    "Contiguïté, ressemblance, causalité — extérieures aux idées qu'elles lient",
    "La transition facile de l'esprit d'une idée à une autre (p. 6)",
    "Idées générales, substance/mode, relations",
    "Régularité"
  ],
  [
    "3 · La croyance causale (ch. I)",
    "Transfert de vivacité de l'impression à l'idée par habitude",
    "L'habitude, « autre principe » que l'expérience",
    "Je crois : César est mort, Rome a existé (p. 10)",
    "Attente, inférence",
    "Dépassement du donné — mais passivement subi"
  ],
  [
    "4 · La sympathie et sa partialité (ch. II) †",
    "Communication d'affections, limitée aux circonstances vives",
    "Sympathie naturelle et partiale",
    "« L'homme est beaucoup moins égoïste qu'il n'est partial » (p. 24)",
    "Générosité limitée aux proches",
    "Partialité — la société est impossible en l'état"
  ],
  [
    "5 · La justice comme schème (ch. II) †",
    "Intégration artificielle des intérêts qui s'excluent",
    "Utilité, invention (non contrat)",
    "Suffit-il de planter son javelot sur la porte d'une cité abandonnée ? (p. 38)",
    "Propriété, convention",
    "Invention — « la justice est un schème » (p. 22)"
  ],
  [
    "6 · Les règles générales (ch. II) †",
    "Extension, puis réflexion correctrice",
    "Utilité (contenu) + imagination (circonstances)",
    "Le tableau de Deleuze lui-même : justice / gouvernement / commerce (p. 46)",
    "Stabilité de la possession, loyalisme, prospérité",
    "Généralité corrigée pour ne pas devenir excès"
  ],
  [
    "7 · Le pouvoir de l'imagination (ch. III)",
    "La passion s'imagine, l'imagination se passionne",
    "« La règle est possible »",
    "Un bel homme en prison perpétuelle reste objet de jugement esthétique (p. 50)",
    "Goût, jugement esthétique et moral",
    "Plaisir du jeu infini de l'imagination — mais aussi préjugé"
  ],
  [
    "8 · Les limites de la croyance (ch. III)",
    "Probabilité philosophique vs non-philosophique",
    "Conformité maintenue à l'expérience",
    "« Un Irlandais ne peut avoir d'esprit, un Français ne peut avoir de solidité » (p. 7, 67)",
    "Dissipation des préjugés — fiction corrigible",
    "Prudence ; ou autodestruction si l'entendement agit seul"
  ],
  [
    "9 · Dieu et le monde (ch. IV)",
    "Réflexion des passions et de la causalité dans la fantaisie pure",
    "Superstition (polythéisme) / finalité pensée, non connue (théisme)",
    "L'idolâtre cherche « un service immédiat de l'Être Suprême » (p. 73)",
    "L'idole / Dieu comme cause pensée",
    "Débordement — connaissance et passion s'y rejoignent"
  ],
  [
    "10 · Le Monde comme fiction devenue principe (ch. IV)",
    "La fiction s'oppose elle-même comme principe aux principes d'association",
    "Existence continue et distincte des corps",
    "Un fantôme d'objet uni comble les intervalles de perception (p. 82)",
    "Le Monde comme Idée — fiction non corrigible, devenue principe",
    "Démence — « le fruit monstrueux de deux principes contraires que l'esprit embrasse tous les deux à la fois » (p. 86)"
  ],
  [
    "11 · Le sujet comme synthèse (ch. V)",
    "Double opération : croire (inférer) et inventer (artifice)",
    "Principes d'association + principes de la passion, conjugués",
    "« Croire et inventer, voilà ce que fait le sujet comme sujet » (p. 91)",
    "Sujet empirique / nature humaine",
    "Synthèse passive et pratique"
  ],
  [
    "12 · Le sujet temporel (ch. V) ‡",
    "L'habitude synthétise le passé dans le présent et ouvre une attente vers l'avenir",
    "Accoutumance",
    "« L'accoutumance est le grand guide de la vie humaine » (p. 103)",
    "Synthèse pratique du temps",
    "Attente — le sujet comme durée, non comme instant"
  ],
  [
    "13 · Les principes eux-mêmes et la circonstance (ch. V–VI)",
    "Passions directes et indirectes ; rôle sélectif et constituant des principes",
    "Impressions de réflexion procédant de sensations choisies",
    "Agrippine est la mère de Néron : tout était connu d'avance, mais la vengeance l'emporte (p. 147)",
    "Une science du particulier, non du général",
    "Individuation du sujet par la circonstance"
  ],
  [
    "14 · La finalité (conclusion)",
    "Concordance contingente entre les principes qui constituent le sujet et les pouvoirs du donné",
    "Accord pensé, jamais connu, de la nature humaine avec la Nature",
    "La philosophie comme théorie de ce que nous faisons, non de ce qui est (p. 152)",
    "Possibilité de croire et d'agir dans une Nature",
    "Accord sans nécessité"
  ]
];
  const humeRows=page.locator('#a1-lock-work-es table').first().locator('tbody tr');
  assert.equal(await humeRows.count(),14);
  for(let i=0;i<14;i++){
    const cells=humeRows.nth(i).locator('th,td');
    assert.equal(await cells.count(),6);
    assert.equal(await cells.first().evaluate(e=>e.firstChild.textContent.trim()),humeExpected[i][0]);
    for(let j=1;j<6;j++)assert.equal(await cells.nth(j).innerText(),humeExpected[i][j]);
  }
  // Même DOM, deux présentations : aucune perte ni duplication de cellules sur mobile.
  await page.setViewportSize({width:390,height:900});
  await page.locator('[data-hume-view-choice="moments"]').click();
  assert.equal(await page.locator('#a1-lock-work-es').getAttribute('data-a1-hume-view'),'moments');
  assert.equal(await page.locator('[data-hume-view-choice="moments"]').getAttribute('aria-pressed'),'true');
  assert.equal(await humeRows.locator('th,td').count(),84);
  assert.equal(await humeRows.locator('td[data-hume-label]').count(),70);
  const momentDim=await page.locator('#a1-lock-work-es .a1matrix-scroll').first().evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth,outer:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(momentDim.scroll<=momentDim.client+2&&momentDim.outer<=momentDim.viewport+2,JSON.stringify(momentDim));
  await page.locator('[data-hume-view-choice="table"]').click();
  assert.equal(await page.locator('#a1-lock-work-es').getAttribute('data-a1-hume-view'),'table');
  assert.ok(await page.locator('#a1-lock-work-es .a1matrix-scroll').first().evaluate(e=>e.scrollWidth>e.clientWidth));
  await page.setViewportSize({width:1280,height:900});
  for(const n of [1,3,7,10,12,14]){
    assert.ok(await page.locator('#a1-es-moment-'+n+' [data-a1-hume-moment="'+n+'"]').isVisible());
  }
  assert.equal(await page.locator('[data-a1-hume-rhizome="work-es"] button').count(),20);
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))),true);
  await page.evaluate(()=>go('author-hume'));
  await page.locator('[data-a1-hume-author="1"]').waitFor();
  assert.equal(await page.locator('[data-a1-hume-author]').count(),12);
  assert.equal(await page.locator('[data-a1-hume-author] a[href^="https://davidhume.org/"]').count(),8);
  assert.equal(await page.locator('[data-a1-hume-rhizome="author-hume"] button').count(),20);
  for(const [kind,routes] of Object.entries({"route":["route-subject","route-time","route-law","route-transc-genesis","route-image-thought"],"interlude":["interlude-emp-rat","interlude-prag","interlude-french-theory","interlude-phenom","interlude-analytic"],"work":["work-dr","work-kant","work-cc","work-mp","work-qlp","work-lds"],"peer":["author-kant","author-bergson","author-whitman","author-nietzsche"]})){
    for(const route of routes){
      await page.evaluate(r=>go(r),route);
      const marker=page.locator('[data-a1-hume-'+kind+'="'+route+'"]');
      await marker.waitFor();
      assert.equal(await marker.count(),1,route);
      assert.ok(await page.locator(`.main button[onclick="go('work-es')"]`).count()>=1,route);
      if(kind==='work')assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-'+route);
    }
  }
  const humeTerms=["Esprit","Sujet","Principe","Relations extérieures","Association","Passion","Croyance","Habitude","Sympathie","Artifice","Institution","Règle générale","Fiction","Nature humaine","Finalité","Schématisme","Imagination","Causalité","Partialité","Circonstance","Vivacité","Justice","Utilité","Droit","Réflexion","Raison","Probabilité philosophique","Religion","Monde","Scepticisme","Démence","Atomisme","Relation naturelle","Relation philosophique","Temps / mémoire / attente"];
  const humeGloss=await page.evaluate(names=>names.map(name=>[name,!!GLOSS[name],GLOSS_CONTEXTS[name]?.['Empirisme et subjectivité']?.definition||'']),humeTerms);
  assert.equal(humeGloss.length,35);
  for(const [name,base,def] of humeGloss)assert.ok(base&&def.length>40,'Notice Hume '+name);
  assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS.Habitude?.['Différence et répétition']));
  assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS.Finalité?.['La philosophie critique de Kant']));
  assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS.Finalité?.['Spinoza selon Deleuze']));
  assert.equal(await page.evaluate(()=>window.ATLAS1_PEDAGOGY_STATUS.wrapped),147);

  await page.evaluate(()=>go('atlas3'));
  await page.locator('.a3r-wrap h1').first().waitFor();
  assert.equal(await page.locator('.a1matrix-card').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Atlas 1 : 23 cartes-mères, 4 largeurs, 10 développements Nietzsche, 9 routes, 8 raccords auteurs, 3 interludes, régimes du glossaire et navigation Atlas 3 OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
