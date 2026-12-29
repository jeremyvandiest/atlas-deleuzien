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

  const works=[['work-proust',[8]],['work-mp',[10,10]],['work-cinema',[7,4,6]],['work-qlp',[8]],['work-epuise',[4]],['work-kant',[10,3,6,4,5,3]],['work-bergson',[5,5,8,9,4,7,7]],['work-dr',[9]],['work-masoch',[11]],['work-kafka',[10]],['work-lds',[8]],['work-es',[14,2]],['work-foucault',[6]],['work-artaud-theatre',[9]],['work-royaumont',[5]],['work-spinoza',[6,6,6,7,5,4,4,7,6,6,4,7,12]],['work-foucault-archeologie',[8]],['work-ao',[6]],['work-bacon',[9]],['work-baudrillard',[7]],['work-pli',[9]],['work-cc',[4]]];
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
    if(route==='work-bergson'){
      assert.equal(await card.locator('tbody th, tbody td').count(),159);
      assert.equal(await card.locator('details.a1kant-extra').count(),6);
      assert.equal(await card.locator('details.a1kant-extra[open]').count(),0);
      assert.ok((await tables.first().locator('tbody tr').nth(3).innerText()).includes('Tous les degrés de détente-contraction coexistent virtuellement dans un Temps unique.'));
      await page.setViewportSize({width:390,height:900});
      await card.locator('[data-kant-view="rows"]').click();
      assert.equal(await card.getAttribute('data-a1-kant-view'),'rows');
      for(const panel of await card.locator('details.a1kant-extra').all()){
        await panel.locator('summary').click();
        const d=await panel.locator('.a1matrix-scroll').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth}));
        assert.ok(d.scroll<=d.client+2,JSON.stringify(d));
        await panel.locator('summary').click();
      }
      assert.equal(await card.locator('tbody th, tbody td').count(),159);
      await card.locator('[data-kant-view="table"]').click();
      await page.setViewportSize({width:1280,height:900});
    }
    if(route==='work-spinoza'){
      assert.equal(await card.locator('tbody th, tbody td').count(),184);
      assert.equal(await card.locator('details.a1kant-extra').count(),10);
      assert.equal(await card.locator('details.a1kant-extra[open]').count(),0);
      assert.equal(await card.locator('[data-a1-spinoza-practical]').count(),1);
      await page.setViewportSize({width:390,height:900});
      await card.locator('[data-kant-view="rows"]').click();
      assert.equal(await card.getAttribute('data-a1-kant-view'),'rows');
      for(const panel of await card.locator('details.a1kant-extra').all()){
        await panel.locator('summary').click();
        const d=await panel.locator('.a1matrix-scroll').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth}));
        assert.ok(d.scroll<=d.client+2,JSON.stringify(d));
        await panel.locator('summary').click();
      }
      assert.equal(await card.locator('tbody th, tbody td').count(),184);
      await card.locator('[data-kant-view="table"]').click();
      await page.setViewportSize({width:1280,height:900});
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


  // Kant : 113 cellules collationnées avec le guide, cinq approfondissements repliables.
  await page.evaluate(()=>go('work-kant'));
  const kantCard=page.locator('#a1-lock-work-kant');
  await kantCard.waitFor();
  assert.equal(await page.locator('[data-a1-kant-work]').count(),9);
  assert.equal(await page.locator('[data-a1-kant-chapter]').count(),5);
  assert.equal(await kantCard.locator('details:not([open])').count(),5);
  const kantExpected=[
  [
    [
      "Faculté (1er sens) rendue supérieure",
      "Faculté de connaître (p. 9).",
      "Faculté de désirer (p. 11).",
      "Sentiment de plaisir et de peine — dont Kant s'était longtemps demandé s'il avait une forme supérieure (p. 8, 67)."
    ],
    [
      "Intérêt de la raison",
      "Intérêt spéculatif : porte sur les phénomènes, jamais sur les choses en soi (p. 11).",
      "Intérêt pratique : « la Raison pratique est profondément intéressée » (p. 12).",
      "Aucun intérêt déterminant propre : le jugement esthétique est désintéressé (p. 68-69). Mais tout le chapitre III prépare et médiatise le passage entre intérêt spéculatif et intérêt pratique, via l'esthétique puis la téléologie (p. 94-96)."
    ],
    [
      "Instance de détermination / législation",
      "L'entendement. « La raison pure abandonne tout à l'entendement » (p. 16, 27).",
      "La raison elle-même — « raison pure pratique » (p. 43).",
      "Jugement réfléchissant : héautonomie — aucune législation sur l'objet, seulement sur sa propre manière de réfléchir (p. 70)."
    ],
    [
      "Domaine soumis (objet)",
      "Les phénomènes uniquement — jamais les choses en soi, sous peine d'usage transcendant (p. 11, 37).",
      "Les êtres libres comme choses en soi (causalité nouménale, « monde suprasensible ») (p. 45-47).",
      "Aucun objet propre : un accord purement subjectif des facultés (p. 71)."
    ],
    [
      "Rôle de l'imagination",
      "Synthétise (appréhension, reproduction) et schématise, sous la présidence de l'entendement : le schème est une détermination spatio-temporelle de la catégorie (p. 24-29).",
      "Aucun rôle direct : remplacée par le « type », forme de la loi naturelle utilisée par analogie, sans matière sensible (p. 49-50).",
      "Rôle central. Beau : réfléchit librement la forme d'un objet, sans concept déterminé. Sublime : se heurte à sa propre limite devant l'immense/le puissant (p. 68-74)."
    ],
    [
      "Rôle de l'entendement",
      "Légifère : il juge, dispose des catégories a priori ; usage légitime = « expérimental », exclusivement sur les phénomènes (p. 26-27, 37).",
      "Ne légifère plus, mais « reçoit en retour » un rôle : il juge/raisonne par comparaison, symbolise la loi morale à l'aide d'un type tiré de la nature sensible (p. 49-51).",
      "Esthétique : s'accorde librement, sans concept déterminé, avec l'imagination libre (goût, p. 70-71). Téléologique : « acquiert » des concepts conformes aux Idées de la raison, sans légiférer sur la matière (p. 90)."
    ],
    [
      "Rôle de la raison",
      "Raisonne : forme des Idées régulatrices (Âme, Monde, Dieu) par analogie/symbolisation, pour donner à l'entendement un maximum d'unité systématique (p. 29-32).",
      "Légifère par elle-même : la loi morale est la simple forme d'une législation universelle (p. 42-43).",
      "Sublime : met l'imagination en présence de sa propre limite — rapport direct, d'abord discordant (p. 73-74). Téléologique : fournit le concept de fin naturelle (p. 90-91)."
    ],
    [
      "Produit / résultat",
      "La connaissance : une « Nature sensible en général », c'est-à-dire l'expérience possible (p. 27).",
      "L'action morale ; réalité objective (pratique) de la liberté ; le Bien moral (p. 59).",
      "Esthétique : le jugement « c'est beau », le sentiment du sublime. Téléologique : le jugement « fin naturelle » (p. 68, 73, 91)."
    ],
    [
      "Sens commun engendré",
      "Sens commun logique : accord entendement/imagination/raison sous la présidence de l'entendement — seulement présumé (p. 33-34).",
      "Sens commun moral : accord entendement/raison sous la présidence de la raison — également présumé (p. 52).",
      "Sens commun esthétique (le goût) : le seul dont la genèse soit expliquée. Il révèle et engendre, à un niveau originaire, la possibilité de l'accord libre dont les sens communs logique et moral sont des déterminations (p. 71-75)."
    ],
    [
      "Illusion / usage illégitime dénoncé",
      "Usage transcendantal de l'entendement (connaître un « objet en général ») + usage transcendant de la raison (prétendre connaître les choses en soi) → faux problèmes de l'Âme, du Monde, de Dieu (p. 38-40).",
      "Confondre le contentement intellectuel négatif avec un plaisir sensible positif (vitium subreptionis) → antinomie du bonheur et de la vertu (p. 54-55).",
      "Faire dépendre le jugement esthétique d'un concept déterminé : il cesse alors d'être pur et libre (p. 70)."
    ]
  ],
  [
    [
      "1er sens (rapport de la représentation)",
      "Rapport de la représentation à quelque chose d'autre : à l'objet (accord/conformité), à l'objet par causalité, ou au sujet (effet sur sa force vitale).",
      "Faculté de connaître · Faculté de désirer · Sentiment de plaisir et de peine (p. 8-9).",
      "Chaque faculté a une forme inférieure (empirique, a posteriori) et une forme supérieure (a priori, autonome). C'est à la forme supérieure que correspond un intérêt de la raison."
    ],
    [
      "2e sens (source de représentations)",
      "Instance qui produit elle-même des représentations, réceptive ou active.",
      "Sensibilité (réceptive) · Imagination, Entendement, Raison (actives) (p. 13-15).",
      "Pour chaque intérêt découvert au 1er sens, il faut chercher laquelle de ces sources légifère réellement — « rien ne nous garantit que la raison se charge elle-même de réaliser son propre intérêt » (p. 16)."
    ],
    [
      "Rapport entre les deux sens",
      "Le rapport varie selon l'intérêt considéré : ce n'est jamais automatiquement la même faculté qui légifère.",
      "CRP : l'entendement légifère · CRPr : la raison légifère elle-même · CJ : le jugement légifère sur soi (héautonome).",
      "« Suivant chaque Critique, l'entendement, la raison, l'imagination entreront dans des rapports divers, sous la présidence d'une de ces facultés » — d'où la doctrine des facultés comme un réseau (p. 17)."
    ]
  ],
  [
    [
      "Finalité en jeu",
      "Finalité subjective, formelle, sans fin — liée à une forme objective de l'objet (dessin, composition) (p. 69, 92).",
      "Présentation directe mais négative de l'infini, par projection sur la nature (p. 74, 83)."
    ],
    [
      "Rapport des facultés",
      "Accord LIBRE entre imagination et entendement : l'imagination réfléchit librement la forme, sans concept déterminé (p. 70-71).",
      "Rapport DIRECT et d'abord DISCORDANT entre imagination et raison : l'imagination est mise en présence de sa propre limite (p. 73-74)."
    ],
    [
      "Occasion dans la nature",
      "Une forme (le dessin, la composition — la couleur et le son ne sont que des « adjuvants ») (p. 69).",
      "L'informe ou le difforme ; l'immense (sublime mathématique) ou le puissant (sublime dynamique) (p. 73, 75)."
    ],
    [
      "Mouvement affectif",
      "Plaisir, contentement immédiat (p. 68).",
      "D'abord une peine (l'imagination perd sa liberté), puis un plaisir par le fond d'accord retrouvé : le sentiment « élargit l'âme » (p. 74)."
    ],
    [
      "Genèse du sens commun",
      "Plus difficile : réclame un principe objectif — l'intérêt (rationnel) du beau et le symbolisme dans la Nature (p. 76-79).",
      "Engendrée directement DANS le désaccord lui-même, par une « culture » (p. 75)."
    ],
    [
      "Ce que cela révèle",
      "Le beau est « symbole du bien » : disposition (non perception confuse) à la moralité (p. 80).",
      "La destination suprasensible de nos facultés = la pré-destinée d'un être moral (p. 75)."
    ]
  ],
  [
    [
      "1. Directe mais négative (par projection)",
      "Imagination / Raison, rapport d'abord discordant.",
      "Le Sublime (p. 73-75).",
      "L'immensité de l'océan « présente » négativement l'infini rationnel."
    ],
    [
      "2. Positive mais indirecte (par réflexion / analogie)",
      "Entendement élargi / Imagination libérée.",
      "Le symbolisme naturel, l'intérêt du beau (p. 78-79).",
      "Le lis blanc n'est pas simplement « blanc » et « fleur » : il éveille par analogie l'Idée de pure innocence."
    ],
    [
      "3. Positive mais seconde (par création d'une autre nature)",
      "Génie : disposition innée qui donne à l'art une matière (Idées esthétiques).",
      "Le symbolisme dans l'art (p. 81-83).",
      "Une œuvre d'art invente des « événements spirituels » qui expriment l'inexprimable d'une Idée rationnelle."
    ],
    [
      "4. La plus parfaite : par système de fins",
      "Jugement téléologique + théorie pratique des fins.",
      "Annoncé p. 83, développé en Conclusion (p. 97-107).",
      "L'homme comme « but final » de la création ; l'Histoire comme réalisation."
    ]
  ],
  [
    [
      "Entendement (CRP)",
      "Usage « expérimental » : s'applique exclusivement aux phénomènes soumis (p. 37).",
      "Usage « transcendantal » : prétend connaître un « objet en général » indépendamment de la sensibilité → illusion d'une connaissance des noumènes (p. 38-39)."
    ],
    [
      "Raison (CRP)",
      "Usage « immanent ou régulateur » : les Idées organisent les concepts de l'entendement sans prétendre les connaître (p. 30, 38).",
      "Usage « transcendant ou constitutif » : prétend connaître un objet déterminé correspondant à l'Idée (p. 38-39)."
    ],
    [
      "Entendement (CRPr)",
      "« Symbolise » : extrait de la loi naturelle un type pour la loi morale, par simple analogie (p. 49-50).",
      "« Schématiser » la loi morale : lui chercher un schème qui la rapporte à une intuition, comme si elle était une loi de la nature (p. 53)."
    ],
    [
      "Raison (CRPr)",
      "Légifère par elle-même, dans son propre intérêt (p. 53).",
      "Accommoder le devoir à nos désirs empiriques au lieu de commander sans condition → « dialectique naturelle » (p. 53)."
    ],
    [
      "Jugement (CJ)",
      "Reste réfléchissant, sans concept déterminé : pur et libre (p. 70-71).",
      "Se laisser déterminer par un concept (espèce biologique, figure géométrique) : le jugement esthétique cesse alors d'être pur (p. 70)."
    ]
  ],
  [
    [
      "Liberté",
      "Idée cosmologique : un aspect de l'antinomie du Monde (causalité). Purement problématique (p. 44-45).",
      "Immédiatement déterminée par la loi morale : ce n'est pas un postulat mais une « matière de fait » — la seule Idée dont on soit sûr (p. 62).",
      "Condition de possibilité du Souverain Bien lui-même ; réalité objective donnée directement."
    ],
    [
      "Âme (immortalité)",
      "Idée psychologique : le sujet absolu, purement problématique (p. 30).",
      "Postulat : condition nécessaire pour qu'un progrès à l'infini vers la sainteté soit possible (p. 61).",
      "Assure, dans la durée, la connexion possible entre vertu et bonheur."
    ],
    [
      "Dieu",
      "Idée théologique : ens realissimum, connu seulement par analogie — une opinion, non une croyance (p. 102).",
      "Postulat : cause morale du monde, garantissant l'accord entre bonheur et vertu (p. 61).",
      "Garantit la réalisation du Souverain Bien dans la nature sensible."
    ]
  ]
];
  const kantTables=kantCard.locator('table');
  assert.equal(await kantTables.locator('tbody th,tbody td').count(),113);
  for(let i=0;i<kantExpected.length;i++){
    if(i>0)await kantCard.locator('details summary').nth(i-1).click();
    const rows=kantTables.nth(i).locator('tbody tr');
    for(let j=0;j<kantExpected[i].length;j++){
      const cells=rows.nth(j).locator('th,td');
      assert.equal(await cells.first().evaluate(e=>e.firstChild.textContent.trim()),kantExpected[i][j][0]);
      for(let k=1;k<kantExpected[i][j].length;k++)assert.equal(await cells.nth(k).innerText(),kantExpected[i][j][k]);
    }
  }
  await page.setViewportSize({width:390,height:900});
  await kantCard.locator('[data-kant-view="rows"]').click();
  assert.equal(await kantCard.getAttribute('data-a1-kant-view'),'rows');
  assert.equal(await kantTables.locator('tbody th,tbody td').count(),113);
  assert.ok(await kantCard.locator('.a1matrix-scroll').evaluateAll(es=>es.every(e=>e.scrollWidth<=e.clientWidth+2)));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await kantCard.locator('[data-kant-view="table"]').click();
  assert.ok(await kantCard.locator('.a1matrix-scroll').first().evaluate(e=>e.scrollWidth>e.clientWidth));
  await page.setViewportSize({width:1280,height:900});
  for(const route of ['author-kant','work-kant']){
    await page.evaluate(r=>go(r),route);
    assert.equal(await page.locator('[data-a1-kant-rhizome] button').count(),24);
    if(route==='author-kant')assert.equal(await page.locator('[data-a1-kant-author]').count(),13);
  }
  for(const route of ["author-hume","author-nietzsche","author-bergson","author-maimon","work-nietzsche","work-es","work-dr","work-lds","work-ao","work-foucault","work-cc","route-transc-genesis","route-subject","route-difference","route-image-thought","route-time","route-history-becoming","route-law","interlude-emp-rat","interlude-phenom","interlude-struct","interlude-psy","interlude-french-theory","interlude-analytic"]){
    await page.evaluate(r=>go(r),route);
    const ret=page.locator('[data-a1-kant-return]');
    await ret.waitFor();
    assert.equal(await ret.locator('button').count(),2);
  }
  for(const name of ["Entendement","Imagination","Raison","Liberté","Schème","Type","Sens commun","Loi morale","Respect","Souverain Bien","Héautonomie","Sublime","Symbolisme","Génie","Jugement déterminant","Jugement réfléchissant","Fin naturelle","Entendement archétype","Fin dernière","But final","Ruse de la Nature","Intérêt du beau","Méta-esthétique matérielle"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['La philosophie critique de Kant']?.definition,name),name);
  }


  // Les intertitres suivent la table des matières imprimée et les cinq groupes sont repliés.
  await page.evaluate(()=>go('work-kant'));
  assert.equal(await page.locator('.a1kant-chapter-index').count(),5);
  assert.equal(await page.locator('.a1kant-chapter-index[open]').count(),0);
  assert.deepEqual(await page.locator('[data-a1-kant-primary]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1KantPrimary))),[5,8,9,11,13,15,19,22,24,28,29,33,37,42,44,48,52,56,60,63,67,70,73,75,78,81,84,87,97,99,104]);
  for(const name of ["A priori","Transcendantal","Transcendant","Faculté","Faculté supérieure","Intérêt de la raison","Législation","Sensibilité","Synthèse","Idée de la raison","Illusion transcendantale","Beau","Idée esthétique","Finalité","Sujet","Croyance","Noumène / phénomène","Idée régulatrice / constitutive","Antinomie"]){
    assert.ok(await page.evaluate(n=>!!GLOSS[n]&&!!GLOSS_CONTEXTS[n]?.['La philosophie critique de Kant']?.definition,name),name);
  }
  await page.locator('.a1kant-chapter-index summary').first().click();
  assert.ok(await page.locator('[data-a1-kant-primary="5"]').isVisible());
  for(const route of ['work-kant','work-es','work-nietzsche']){
    await page.evaluate(r=>go(r),route);
    const questions=page.locator('.a1kant-question');
    assert.equal(await questions.count(),6);
    assert.equal(await page.locator('.a1kant-question[open]').count(),0);
    await questions.first().locator('summary').click();
    assert.ok(await questions.first().locator('p').isVisible());
    assert.equal(await page.locator('.a1kant-question[open]').count(),1);
  }
  await page.setViewportSize({width:390,height:900});
  const nietzsche=page.locator('#a1-nietzsche-matrix');
  await nietzsche.locator('[data-nietzsche-view="rows"]').click();
  assert.equal(await nietzsche.getAttribute('data-a1-nietzsche-view'),'rows');
  assert.equal(await nietzsche.locator('[data-a1-lock-cell]').count(),28);
  assert.equal(await nietzsche.locator('[data-nietzsche-label]').count(),21);
  const nDim=await nietzsche.locator('.a1matrix-scroll').evaluate(e=>({scroll:e.scrollWidth,client:e.clientWidth,outer:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(nDim.scroll<=nDim.client+2&&nDim.outer<=nDim.viewport+2,JSON.stringify(nDim));
  await nietzsche.locator('[data-nietzsche-view="table"]').click();
  assert.ok(await nietzsche.locator('.a1matrix-scroll').evaluate(e=>e.scrollWidth>e.clientWidth));
  await page.evaluate(()=>go('work-es'));
  assert.ok(await page.locator('[data-a1-hume-primer]').isVisible());
  assert.equal(await page.locator('#a1-lock-work-es table').first().locator('tbody th,tbody td').count(),84);
  await page.setViewportSize({width:1280,height:900});

  // Les six raccourcis donnent accès à des sections existantes et ne remplacent pas la carte-mère.
  for(const route of ['work-nietzsche','work-es','work-kant']){
    await page.evaluate(r=>go(r),route);
    const nav=page.locator('.a1-reading-stops');
    try{await nav.waitFor();}catch(e){console.error('Navigation de lecture absente',route,await page.evaluate(()=>({hash:location.hash,heading:document.querySelector('.main h2')?.textContent,sections:[...document.querySelectorAll('.main .section-card')].map(n=>({id:n.id,title:n.querySelector('h3')?.textContent})).slice(0,40),readingStops:document.querySelectorAll('.a1-reading-stops').length,pedagogy:window.ATLAS1_PEDAGOGY_STATUS})));throw e;}
    assert.equal(await nav.locator('button').count(),6);
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-reading-target]')].every(b=>document.getElementById(b.dataset.a1ReadingTarget))));
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    const jump=nav.locator('button').filter({hasText:'Vérifier ma compréhension'});
    const target=await jump.getAttribute('data-a1-reading-target');
    assert.ok(await nav.locator('button').evaluateAll(bs=>new Set(bs.map(b=>b.dataset.a1ReadingTarget)).size===6),'Six destinations distinctes '+route);
    assert.ok(await page.locator('#'+target+' + .a1-reading-back').count()===1,'Retour unique '+route);
    await jump.click();
    await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},target);
    await page.locator('#'+target+' + .a1-reading-back').click();
    const card=route==='work-nietzsche'?'a1-nietzsche-matrix':'a1-lock-'+route;
    await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=-5&&r.top<innerHeight/2},card);
  }
  // Bergson V10.97 : raccords réciproques, glossaire contextualisé et appropriation.
  await page.evaluate(()=>go('author-bergson'));
  await page.locator('[data-a1-bergson-rhizome]').waitFor();
  assert.equal(await page.locator('[data-a1-bergson-author]').count(),11);
  assert.equal(await page.locator('[data-a1-bergson-rhizome] button').count(),33);
  assert.equal(await page.locator('[data-a1-bergson-crossings="author"] [data-a1-bergson-crossing]').count(),8);
  assert.equal(await page.locator('[data-a1-bergson-crossings="author"] [data-a1-bergson-crossing-source]').count(),4);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-four]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-four-unit]').count(),12);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-five]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-five-unit]').count(),16);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-one]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-one-unit]').count(),16);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-two]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-two-unit]').count(),14);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-three]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-three-unit]').count(),20);
  assert.equal(await page.locator('[data-a1-bergson-deleuze-nav] button').count(),5);
  assert.match(await page.locator('main').innerText(),/Le rôle du cerveau selon Bergson/);
  assert.match(await page.locator('main').innerText(),/ne tranche pas les débats neuroscientifiques/);
  const bergsonCorpus=page.locator('#a1-bergson-corpus');
  await bergsonCorpus.waitFor();
  assert.equal(await bergsonCorpus.locator('[data-a1-bergson-corpus-row]').count(),8);
  assert.equal(await bergsonCorpus.locator('[data-a1-bergson-original]').count(),8);
  // V10.205 — navigation by original book and glossary, without moving the LOCK table.
  const reader=page.locator('[data-a1-bergson-reader="author"]');
  assert.equal(await reader.count(),1);
  assert.equal(await reader.locator('[data-a1-bergson-reader-books] button').count(),8);
  assert.equal(await reader.locator('[data-a1-bergson-reader-comparison] button').count(),5);
  assert.equal(await reader.locator('[data-a1-bergson-reader-transformations] button').count(),4);
  assert.equal(await reader.locator('[data-a1-bergson-gloss-work]').count(),9);
  assert.equal(await reader.locator('[data-a1-bergson-gloss-term]').count(),385);
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-bergson-target]')].every(b=>!!document.querySelector(b.dataset.a1BergsonTarget))),true);
  const bergsonGlossCounts=await page.evaluate(()=>{
    const works=["Essai sur les données immédiates de la conscience","Matière et mémoire","Le Rire","L’Évolution créatrice","L’Énergie spirituelle","Durée et simultanéité","Les Deux Sources de la morale et de la religion","La Pensée et le mouvant","Le Bergsonisme"];
    return works.map(w=>{const entries=Object.entries(GLOSS_CONTEXTS).filter(([n,by])=>!!by[w]);return [entries.length,entries.every(([n,by])=>!!(GLOSS[n]&&by[w].hook&&by[w].definition&&by[w].sources)&&GLOSS_CONTEXT_AUTHORS[w]==='Bergson')];});
  });
  assert.deepEqual(bergsonGlossCounts,[[3,true],[9,true],[37,true],[25,true],[90,true],[68,true],[38,true],[69,true],[46,true]]);
  const originalCoverage=await bergsonCorpus.evaluate(c=>{
    const names=[...c.querySelectorAll('*')].flatMap(e=>e.getAttributeNames()).filter(a=>/^data-a1-bergson-.*-(?:unit|lab)$/.test(a));
    return [names.filter(a=>a.endsWith('-unit')&&!a.includes('conclusion')).length,names.filter(a=>a==='data-a1-bergson-conclusion-unit').length,names.filter(a=>a.endsWith('-lab')).length];
  });
  assert.deepEqual(originalCoverage,[1336,9,298]);
  await page.setViewportSize({width:390,height:900});
  const directBook=bergsonCorpus.locator('[data-a1-bergson-original="0"]');
  await reader.locator('[data-a1-bergson-reader-books] button').first().click();
  assert.equal(await directBook.getAttribute('open'),'');
  await page.waitForFunction(()=>{const el=document.querySelector('[data-a1-bergson-original="0"]');const r=el?.getBoundingClientRect();return r&&r.top<innerHeight&&r.bottom>0});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await directBook.getByRole('button',{name:'Retour au choix de lecture',exact:true}).click();
  await page.waitForFunction(()=>{const r=document.getElementById('a1-bergson-reader')?.getBoundingClientRect();return r&&r.top<innerHeight&&r.bottom>0});
  await directBook.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  const corpusAudit=bergsonCorpus.locator('[data-a1-bergson-audit]');
  await corpusAudit.locator(':scope > summary').click();
  assert.equal(await corpusAudit.locator('[data-a1-bergson-audit-ouvrage]').count(),9);
  assert.equal(await corpusAudit.locator('[data-a1-bergson-audit-dimension]').count(),6);
  assert.equal(await corpusAudit.locator('[data-a1-bergson-audit-comparison]').count(),6);
  assert.equal(await corpusAudit.locator('[data-a1-bergson-audit-theme]').count(),6);
  assert.match(await corpusAudit.innerText(),/153/);
  assert.match(await corpusAudit.innerText(),/33 raccords réciproques/);
  assert.match(await corpusAudit.innerText(),/1 336/);
  assert.match(await corpusAudit.innerText(),/298/);
  assert.match(await corpusAudit.innerText(),/385 contextes/);
  assert.ok(await corpusAudit.getByRole('table',{name:'Six dimensions · état et travail restant'}).isVisible());
  await corpusAudit.locator(':scope > summary').click();
  const durationDetails=bergsonCorpus.locator('[data-a1-bergson-original="5"]');
  await durationDetails.locator(':scope > summary').click();
  const durationMap=durationDetails.locator('[data-a1-bergson-duration-map]');
  assert.equal(await durationMap.locator('[data-a1-bergson-duration-row]').count(),12);
  assert.equal(await durationMap.locator('[data-a1-bergson-duration-plan]').count(),3);
  assert.match(await durationMap.innerText(),/dilatation temporelle est confirmée expérimentalement/);
  assert.ok(await durationMap.getByRole('link',{name:'Texte intégral · PUF, 1968, numérisation UQAC',exact:true}).isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const durationOne=durationMap.locator('[data-a1-bergson-duration-one]');
  await durationOne.locator(':scope > summary').click();
  assert.equal(await durationOne.locator('[data-a1-bergson-duration-one-frame]').count(),6);
  assert.equal(await durationOne.locator('[data-a1-bergson-duration-one-model]').count(),3);
  assert.equal(await durationOne.locator('[data-a1-bergson-duration-one-relation]').count(),3);
  assert.equal(await durationOne.locator('[data-a1-bergson-duration-one-group]').count(),6);
  assert.equal(await durationOne.locator('[data-a1-bergson-duration-one-unit]').count(),24);
  assert.equal(await durationOne.locator('[data-a1-bergson-duration-one-lab]').count(),6);
  for(const [j,g] of (await durationOne.locator('[data-a1-bergson-duration-one-group]').all()).entries()){
    assert.equal(await g.locator('[data-a1-bergson-duration-one-unit]').count(),4);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-one-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le chapitre I · Alcan, 1923',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  const lastDurationLab=durationOne.locator('[data-a1-bergson-duration-one-lab]').last();
  await lastDurationLab.locator(':scope > summary').click();
  await lastDurationLab.locator('details > summary').click();
  assert.match(await lastDurationLab.innerText(),/0,882c/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Demi-relativité","Expérience de Michelson–Morley","Référentiel inertiel","Contraction des longueurs","Dilatation temporelle","Synchronisation d’Einstein","Temps coordonné","Transformations de Lorentz"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('Alcan 1923')),name),name);
  }
  await durationOne.locator(':scope > summary').click();
  const durationTwo=durationMap.locator('[data-a1-bergson-duration-two]');
  await durationTwo.locator(':scope > summary').click();
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-frame]').count(),6);
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-access]').count(),3);
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-guard]').count(),4);
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-cross]').count(),3);
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-group]').count(),6);
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-unit]').count(),24);
  assert.equal(await durationTwo.locator('[data-a1-bergson-duration-two-lab]').count(),6);
  for(const g of await durationTwo.locator('[data-a1-bergson-duration-two-group]').all()){
    assert.equal(await g.locator('[data-a1-bergson-duration-two-unit]').count(),4);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-two-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le chapitre II · Alcan, 1923',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  const lastDurationTwoLab=durationTwo.locator('[data-a1-bergson-duration-two-lab]').last();
  await lastDurationTwoLab.locator(':scope > summary').click();
  await lastDurationTwoLab.locator('details > summary').click();
  assert.match(await lastDurationTwoLab.innerText(),/quatre niveaux/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Relativité complète","Réciprocité du déplacement","Mouvement absolu vécu","Accélération propre","Découpage perceptif","Propagation et transport","Système invariable","Système de référence"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('chap. II')),name),name);
  }
  await durationTwo.locator(':scope > summary').click();
  const durationThree=durationMap.locator('[data-a1-bergson-duration-three]');
  await durationThree.locator(':scope > summary').click();
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-frame]').count(),8);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-status]').count(),4);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-sim]').count(),4);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-chain]').count(),5);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-cross]').count(),6);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-group]').count(),8);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-unit]').count(),40);
  assert.equal(await durationThree.locator('[data-a1-bergson-duration-three-lab]').count(),8);
  for(const g of await durationThree.locator('[data-a1-bergson-duration-three-group]').all()){
    assert.equal(await g.locator('[data-a1-bergson-duration-three-unit]').count(),5);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-three-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le chapitre III · Alcan, 1923',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  const lastDurationThreeLab=durationThree.locator('[data-a1-bergson-duration-three-lab]').last();
  await lastDurationThreeLab.locator(':scope > summary').click();
  await lastDurationThreeLab.locator('details > summary').click();
  assert.match(await lastDurationThreeLab.innerText(),/temps propre réel et mesurable/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Mémoire élémentaire","Durée impersonnelle","Chaîne des consciences","Simultanéité de flux","Simultanéité dans l’instant","Coïncidence locale","Temps spatialisé","Instant virtuel","Mouvement modèle","Déroulement et déroulé","Espace-temps et devenir","Perceptibilité du temps"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('chap. III')),name),name);
  }
  await durationThree.locator(':scope > summary').click();
  const durationFour=durationMap.locator('[data-a1-bergson-duration-four]');
  await durationFour.locator(':scope > summary').click();
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-frame]').count(),6);
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-physics]').count(),6);
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-compare]').count(),4);
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-cross]').count(),4);
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-group]').count(),6);
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-unit]').count(),36);
  assert.equal(await durationFour.locator('[data-a1-bergson-duration-four-lab]').count(),7);
  for(const g of await durationFour.locator('[data-a1-bergson-duration-four-group]').all()){
    assert.equal(await g.locator('[data-a1-bergson-duration-four-unit]').count(),6);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-four-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le chapitre IV · PUF, numérisation UQAC',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  const tripLab=durationFour.locator('[data-a1-bergson-duration-four-lab]').nth(2);
  await tripLab.locator(':scope > summary').click();
  await tripLab.locator('details > summary').click();
  assert.match(await tripLab.innerText(),/B mesure donc huit ans, A dix/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Temps réel bergsonien","Temps attribué","Perspective temporelle","Physicien référant","Physicien référé","Voyage en boulet","Simultanéité savante","Ligne de simultanéité","Dédoublement perspectif","Universalité des lois"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('chap. IV')),name),name);
  }
  await durationFour.locator(':scope > summary').click();
  const durationFive=durationMap.locator('[data-a1-bergson-duration-five]');
  await durationFive.locator(':scope > summary').click();
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-frame]').count(),5);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-effects]').count(),3);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-calc]').count(),7);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-guard]').count(),4);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-cross]').count(),4);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-group]').count(),5);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-unit]').count(),25);
  assert.equal(await durationFive.locator('[data-a1-bergson-duration-five-lab]').count(),6);
  assert.ok(await durationFive.locator('[data-a1-bergson-duration-five-figure]').isVisible());
  for(const g of await durationFive.locator('[data-a1-bergson-duration-five-group]').all()){
    assert.equal(await g.locator('[data-a1-bergson-duration-five-unit]').count(),5);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-five-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le chapitre V · PUF, numérisation UQAC',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  const clockLab=durationFive.locator('[data-a1-bergson-duration-five-lab]').nth(1);
  await clockLab.locator(':scope > summary').click();
  await clockLab.locator('details > summary').click();
  assert.match(await clockLab.innerText(),/7,5 m au total/);
  const rodLab=durationFive.locator('[data-a1-bergson-duration-five-lab]').nth(4);
  await rodLab.locator(':scope > summary').click();
  await rodLab.locator('details > summary').click();
  assert.match(await rodLab.innerText(),/2,4 m/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Ligne rigide","Ligne de lumière","Figure de lumière","Horloge lumineuse","Facteur de Lorentz","Effet longitudinal optique","Longueur propre","Mesure et étalon"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('chap. V')),name),name);
  }
  await durationFive.locator(':scope > summary').click();
  const durationSix=durationMap.locator('[data-a1-bergson-duration-six]');
  await durationSix.locator(':scope > summary').click();
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-frame]').count(),8);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-calc]').count(),3);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-causal]').count(),3);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-double]').count(),4);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-layers]').count(),4);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-cross]').count(),4);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-group]').count(),8);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-unit]').count(),40);
  assert.equal(await durationSix.locator('[data-a1-bergson-duration-six-lab]').count(),8);
  for(const g of await durationSix.locator('[data-a1-bergson-duration-six-group]').all()){
    assert.equal(await g.locator('[data-a1-bergson-duration-six-unit]').count(),5);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-six-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le chapitre VI · PUF, numérisation UQAC',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  for(const [idx,answer] of [[1,'3,75² − 2,25² = 9 m²'],[2,'56,25 − 72,25 = −16 m²']]){
    const lab=durationSix.locator('[data-a1-bergson-duration-six-lab]').nth(idx);
    await lab.locator(':scope > summary').click();
    await lab.locator('details > summary').click();
    assert.ok((await lab.innerText()).includes(answer));
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Événement spatio-temporel","Intervalle de Minkowski","Signature lorentzienne","Coordonnée ct","Notation ict","Séparation de genre espace","Séparation de genre temps","Séparation de genre lumière","Projection de la trajectoire","Bloc et devenir","Double inadéquation de la représentation","Espace-temps virtuel chez Bergson"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('chap. VI')),name),name);
  }
  await durationSix.locator(':scope > summary').click();
  const durationEnd=durationMap.locator('[data-a1-bergson-duration-end]');
  await durationEnd.locator(':scope > summary').click();
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-frame]').count(),5);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-clock]').count(),5);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-compare]').count(),5);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-concepts]').count(),5);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-cross]').count(),5);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-group]').count(),5);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-unit]').count(),40);
  assert.equal(await durationEnd.locator('[data-a1-bergson-duration-end-lab]').count(),8);
  const endGroups=durationEnd.locator('[data-a1-bergson-duration-end-group]');
  for(const [idx,n] of [4,6,8,6,16].entries()){
    const g=endGroups.nth(idx);
    assert.equal(await g.locator('[data-a1-bergson-duration-end-unit]').count(),n);
    await g.locator(':scope > summary').click();
    const item=g.locator('[data-a1-bergson-duration-end-unit]').last();
    await item.locator(':scope > summary').click();
    assert.match(await item.innerText(),/Distinction/);
    assert.ok(await item.getByRole('link',{name:'Lire le passage original · PUF, numérisation UQAC',exact:true}).isVisible());
    await g.locator(':scope > summary').click();
  }
  for(const [idx,answer] of [[2,'4 h accumulées à bord contre 8 h sur Terre'],[5,'3,6 h'],[6,'Centre : 10 h ; bord : 8 h']]){
    const lab=durationEnd.locator('[data-a1-bergson-duration-end-lab]').nth(idx);
    await lab.locator(':scope > summary').click();
    await lab.locator('details > summary').click();
    assert.ok((await lab.innerText()).includes(answer));
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const name of ["Temps propre accumulé","Ligne d’univers inertielle","Mesure accélérométrique","Réciprocité descriptive","Comparaison à la réunion","Disque tournant","Dilatation gravitationnelle des temps","Référentiel local en chute libre","Vieillissement et mesure","Controverse du voyageur"]){
    assert.ok(await page.evaluate(n=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]&&GLOSS_CONTEXTS[n]['Durée et simultanéité']&&GLOSS_CONTEXTS[n]['Durée et simultanéité'].sources.includes('appendices I–III')),name),name);
  }
  await durationEnd.locator(':scope > summary').click();
  await durationDetails.locator(':scope > summary').click();
  await bergsonCorpus.locator('[data-a1-bergson-original="0"] > summary').click();
  assert.equal(await bergsonCorpus.locator('[data-a1-bergson-essay-map]').count(),3);
  assert.equal(await bergsonCorpus.locator('[data-a1-bergson-essay-chapter]').count(),3);
  assert.equal(await bergsonCorpus.locator('[data-a1-bergson-essay-chain]').count(),3);
  const essayDeep=bergsonCorpus.locator('[data-a1-bergson-essay-deep]');
  assert.equal(await essayDeep.locator('[data-a1-bergson-essay-frame]').count(),2);
  assert.equal(await essayDeep.locator('[data-a1-bergson-essay-group]').count(),3);
  assert.equal(await essayDeep.locator('[data-a1-bergson-essay-unit]').count(),19);
  assert.equal(await essayDeep.locator('[data-a1-bergson-essay-lab]').count(),3);
  const essayGroups=essayDeep.locator('[data-a1-bergson-essay-group]');
  for(const [j,n] of [6,6,7].entries()){
    const group=essayGroups.nth(j);
    assert.equal(await group.locator('[data-a1-bergson-essay-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-essay-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Revenir au chapitre original'}).isVisible());
  }
  await essayDeep.locator('[data-a1-bergson-essay-unit="III.6"] > summary').click();
  assert.match(await essayDeep.locator('[data-a1-bergson-essay-unit="III.6"]').innerText(),/Spinoza/);
  assert.match(await essayDeep.locator('[data-a1-bergson-essay-unit="III.6"]').innerText(),/reconstructions critiques/);
  assert.ok(await essayDeep.getByRole('button',{name:'Comparer la liberté et la nécessité chez Spinoza'}).isVisible());
  await essayDeep.locator('[data-a1-bergson-essay-lab]').last().locator(':scope > summary').click();
  await essayDeep.locator('[data-a1-bergson-essay-lab]').last().getByText('Proposition de réponse',{exact:true}).click();
  assert.match(await essayDeep.locator('[data-a1-bergson-essay-lab]').last().innerText(),/désaccord métaphysique/);
  await bergsonCorpus.locator('[data-a1-bergson-original="1"] > summary').click();
  const memory=bergsonCorpus.locator('[data-a1-bergson-memory]');
  assert.equal(await memory.locator('[data-a1-bergson-memory-map]').count(),4);
  assert.equal(await memory.locator('[data-a1-bergson-memory-chapter]').count(),4);
  assert.equal(await memory.locator('[data-a1-bergson-memory-frame]').count(),2);
  assert.equal(await memory.locator('[data-a1-bergson-memory-chain]').count(),5);
  assert.equal(await memory.locator('[data-a1-bergson-memory-check]').count(),4);
  for(const entry of await memory.locator('[data-a1-bergson-memory-chapter]').all()){
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    assert.match(await entry.innerText(),/Assimiler/);
    assert.match(await entry.innerText(),/Approfondir/);
    assert.ok(await entry.getByRole('link',{name:'Lire le chapitre original'}).isVisible());
    await entry.locator('[data-a1-bergson-memory-check] > summary').click();
    assert.ok(await entry.locator('[data-a1-bergson-memory-check] p').isVisible());
  }
  assert.match(await memory.locator('[data-a1-bergson-memory-chapter="III"]').innerText(),/carte anatomique/);
  assert.match(await memory.locator('[data-a1-bergson-memory-chapter="IV"]').innerText(),/dualisme/);
  const perception=memory.locator('[data-a1-bergson-perception]');
  assert.equal(await perception.locator('[data-a1-bergson-perception-unit]').count(),12);
  assert.equal(await perception.locator('[data-a1-bergson-perception-group]').count(),3);
  assert.equal(await perception.locator('[data-a1-bergson-perception-lab]').count(),3);
  const perceptionGroups=perception.locator('[data-a1-bergson-perception-group]');
  for(const [j,n] of [4,5,3].entries()){
    const group=perceptionGroups.nth(j);
    assert.equal(await group.locator('[data-a1-bergson-perception-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-perception-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Revenir au chapitre I · Alcan 1929, p. 1–72'}).isVisible());
  }
  await perception.locator('[data-a1-bergson-perception-unit="I.6"] > summary').click();
  assert.match(await perception.locator('[data-a1-bergson-perception-unit="I.6"]').innerText(),/limite théorique/);
  assert.match(await perception.locator('[data-a1-bergson-perception-unit="I.10"]').innerText(),/affect de Spinoza/);
  const cinemaLab=perception.locator('[data-a1-bergson-perception-lab]').last();
  await cinemaLab.locator(':scope > summary').click();
  await cinemaLab.getByText('Proposition de réponse',{exact:true}).click();
  assert.match(await cinemaLab.innerText(),/déplacement/);
  assert.ok(await perception.getByRole('button',{name:'Cinéma 1–2 · dossier Deleuze'}).isVisible());
  const recognition=memory.locator('[data-a1-bergson-recognition]');
  assert.equal(await recognition.locator('[data-a1-bergson-recognition-unit]').count(),13);
  assert.equal(await recognition.locator('[data-a1-bergson-recognition-group]').count(),3);
  assert.equal(await recognition.locator('[data-a1-bergson-recognition-lab]').count(),4);
  const recChapter=memory.locator('[data-a1-bergson-memory-chapter="II"]');
  if(!(await recChapter.evaluate(el=>el.open))) await recChapter.locator(':scope > summary').click();
  for(const [j,n] of [4,3,6].entries()){
    const group=recognition.locator('[data-a1-bergson-recognition-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-recognition-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-recognition-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Revenir au chapitre II · Alcan 1929, p. 73–142'}).isVisible());
  }
  assert.match(await recognition.locator('[data-a1-bergson-recognition-circuits]').innerText(),/Chaque circuit revient/);
  const recLab=recognition.locator('[data-a1-bergson-recognition-lab]').nth(2);
  await recLab.locator(':scope > summary').click();
  await recLab.getByText('Proposition de réponse',{exact:true}).click();
  assert.match(await recLab.innerText(),/ne constitue pas une preuve/);
  assert.ok(await recognition.getByRole('button',{name:'Cinéma 1–2 · dossier Deleuze'}).isVisible());
  const past=memory.locator('[data-a1-bergson-past]');
  assert.equal(await past.locator('[data-a1-bergson-past-unit]').count(),16);
  assert.equal(await past.locator('[data-a1-bergson-past-group]').count(),4);
  assert.equal(await past.locator('[data-a1-bergson-past-lab]').count(),5);
  const pastChapter=memory.locator('[data-a1-bergson-memory-chapter="III"]');
  if(!(await pastChapter.evaluate(el=>el.open))) await pastChapter.locator(':scope > summary').click();
  for(const [j,n] of [4,5,4,3].entries()){
    const group=past.locator('[data-a1-bergson-past-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-past-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-past-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Revenir au chapitre III · Alcan 1929, p. 143–196'}).isVisible());
  }
  const cone=past.locator('[data-a1-bergson-past-cone]');
  assert.ok(await cone.getByRole('img').isVisible());
  assert.match(await cone.innerText(),/même passé entier/);
  assert.match(await cone.innerText(),/Translation/);
  const pastLab=past.locator('[data-a1-bergson-past-lab]').nth(1);
  await pastLab.locator(':scope > summary').click();
  await pastLab.getByText('Proposition de réponse',{exact:true}).click();
  assert.match(await pastLab.innerText(),/tension différente/);
  assert.ok(await past.getByRole('button',{name:'Différence et répétition · dossier Deleuze'}).isVisible());
  const union=memory.locator('[data-a1-bergson-union]');
  assert.equal(await union.locator('[data-a1-bergson-union-unit]').count(),16);
  assert.equal(await union.locator('[data-a1-bergson-union-group]').count(),4);
  assert.equal(await union.locator('[data-a1-bergson-union-lab]').count(),5);
  assert.equal(await union.locator('[data-a1-bergson-union-proposition]').count(),4);
  assert.equal(await union.locator('[data-a1-bergson-union-opposition]').count(),3);
  const unionChapter=memory.locator('[data-a1-bergson-memory-chapter="IV"]');
  if(!(await unionChapter.evaluate(el=>el.open))) await unionChapter.locator(':scope > summary').click();
  for(const [j,n] of [3,5,4,4].entries()){
    const group=union.locator('[data-a1-bergson-union-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-union-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-union-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Revenir au chapitre IV · Alcan 1929, p. 197–249'}).isVisible());
  }
  const unionLab=union.locator('[data-a1-bergson-union-lab]').nth(2);
  await unionLab.locator(':scope > summary').click();
  await unionLab.getByText('Proposition de réponse',{exact:true}).click();
  assert.match(await unionLab.innerText(),/Extension concrète/);
  const conclusion=memory.locator('[data-a1-bergson-conclusion]');
  assert.equal(await conclusion.locator('[data-a1-bergson-conclusion-unit]').count(),9);
  const conclusionUnit=conclusion.locator('[data-a1-bergson-conclusion-unit]').last();
  await conclusionUnit.locator(':scope > summary').click();
  assert.ok(await conclusionUnit.getByRole('link',{name:'Lire le résumé et la conclusion · Alcan 1929, p. 251–279'}).isVisible());
  await conclusion.locator('[data-a1-bergson-conclusion-check] > summary').click();
  assert.match(await conclusion.locator('[data-a1-bergson-conclusion-check]').innerText(),/reformule leur union/);
  assert.ok(await memory.getByRole('button',{name:'Cinéma 1 et 2'}).isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.160 : carte-mère de L’Évolution créatrice et régimes primaires.
  // V10.178 : Le Rire, carte-mère et premier chapitre.
  await bergsonCorpus.locator('[data-a1-bergson-original="2"] > summary').click();
  const rire=bergsonCorpus.locator('[data-a1-bergson-rire]');
  assert.equal(await rire.locator('[data-a1-bergson-rire-map]').count(),3);
  assert.equal(await rire.locator('[data-a1-bergson-rire-chapter]').count(),3);
  for(const entry of await rire.locator('[data-a1-bergson-rire-chapter]').all()){
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    assert.ok(await entry.getByRole('link',{name:'Lire le chapitre original · Alcan, 1938',exact:true}).isVisible());
  }
  assert.equal(await rire.locator('[data-a1-bergson-rire-unit]').count(),36);
  assert.equal(await rire.locator('[data-a1-bergson-rire-group]').count(),6);
  assert.equal(await rire.locator('[data-a1-bergson-rire-lab]').count(),8);
  for(const [suffix,rows] of [['original',5],['observations',3],['process',5],['branches',3],['cross',3]])assert.equal(await rire.locator('[data-a1-bergson-rire-'+suffix+']').count(),rows);
  for(const group of await rire.locator('[data-a1-bergson-rire-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-rire-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-rire-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre I · Alcan, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const rireLab=rire.locator('[data-a1-bergson-rire-lab]').nth(3);
  await rireLab.locator(':scope > summary').click();
  await rireLab.locator('details > summary').click();
  assert.match(await rireLab.innerText(),/ne la légitime pas/);
  assert.match(await rire.innerText(),/préjugés corporels et raciaux/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.179 : Le Rire, chapitre II ; situation et langage.
  const rireSituation=rire.locator('[data-a1-bergson-rire-situation]');
  assert.equal(await rireSituation.locator('[data-a1-bergson-rire-situation-unit]').count(),48);
  assert.equal(await rireSituation.locator('[data-a1-bergson-rire-situation-group]').count(),8);
  assert.equal(await rireSituation.locator('[data-a1-bergson-rire-situation-lab]').count(),10);
  for(const [suffix,rows] of [['original',2],['models',3],['operations',3],['quiproquo',4],['language',6],['satire',4]])assert.equal(await rireSituation.locator('[data-a1-bergson-rire-situation-'+suffix+']').count(),rows);
  for(const group of await rireSituation.locator('[data-a1-bergson-rire-situation-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-rire-situation-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-rire-situation-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre II · Alcan, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const satireLab=rireSituation.locator('[data-a1-bergson-rire-situation-lab]').last();
  await satireLab.locator(':scope > summary').click();
  await satireLab.locator('details > summary').click();
  assert.match(await satireLab.innerText(),/sans constituer des définitions universelles/);
  assert.equal(await rire.locator('[data-a1-bergson-rire-unit],[data-a1-bergson-rire-situation-unit]').count(),84);
  assert.equal(await rire.locator('[data-a1-bergson-rire-lab],[data-a1-bergson-rire-situation-lab]').count(),18);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.180 : troisième chapitre et appendice du Rire.
  const rireCharacter=rire.locator('[data-a1-bergson-rire-character]');
  assert.equal(await rireCharacter.locator('[data-a1-bergson-rire-character-unit]').count(),54);
  assert.equal(await rireCharacter.locator('[data-a1-bergson-rire-character-group]').count(),9);
  assert.equal(await rireCharacter.locator('[data-a1-bergson-rire-character-lab]').count(),12);
  for(const [suffix,rows] of [['original',5],['conditions',3],['veil',4],['arts',4],['vanity',3],['dream',3],['limits',4]])assert.equal(await rireCharacter.locator('[data-a1-bergson-rire-character-'+suffix+']').count(),rows);
  for(const group of await rireCharacter.locator('[data-a1-bergson-rire-character-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-rire-character-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-rire-character-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre III · Alcan, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const limitsLab=rireCharacter.locator('[data-a1-bergson-rire-character-lab]').nth(9);
  await limitsLab.locator(':scope > summary').click();
  await limitsLab.locator('details > summary').click();
  assert.match(await limitsLab.innerText(),/ne garantit pas la justice/);
  const rireAppend=rire.locator('[data-a1-bergson-rire-append]');
  await rireAppend.locator(':scope > summary').click();
  assert.equal(await rireAppend.locator('[data-a1-bergson-rire-append-unit]').count(),6);
  assert.equal(await rireAppend.locator('[data-a1-bergson-rire-append-lab]').count(),2);
  assert.equal(await rireAppend.locator('[data-a1-bergson-rire-append-methods]').count(),3);
  assert.ok(await rireAppend.getByRole('link',{name:'Lire le texte original · Alcan, 1938, p. 205–208',exact:true}).isVisible());
  const appUnit=rireAppend.locator('[data-a1-bergson-rire-append-unit]').nth(2);
  await appUnit.locator(':scope > summary').click();
  assert.ok(await appUnit.getByRole('link',{name:'Lire l’appendice · Alcan, 1938',exact:true}).isVisible());
  assert.match(await appUnit.innerText(),/recomposer/);
  const appLab=rireAppend.locator('[data-a1-bergson-rire-append-lab]').first();
  await appLab.locator(':scope > summary').click();
  await appLab.locator('details > summary').click();
  assert.match(await appLab.innerText(),/Des disproportions existent/);
  assert.equal(await rire.locator('[data-a1-bergson-rire-unit],[data-a1-bergson-rire-situation-unit],[data-a1-bergson-rire-character-unit],[data-a1-bergson-rire-append-unit]').count(),144);
  assert.equal(await rire.locator('[data-a1-bergson-rire-lab],[data-a1-bergson-rire-situation-lab],[data-a1-bergson-rire-character-lab],[data-a1-bergson-rire-append-lab]').count(),32);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.181 — carte-mère de L’Énergie spirituelle et conférence I.
  await bergsonCorpus.locator('[data-a1-bergson-original="4"] > summary').click();
  const energy=bergsonCorpus.locator('[data-a1-bergson-energy]');
  assert.equal(await energy.locator('[data-a1-bergson-energy-map]').count(),7);
  assert.equal(await energy.locator('[data-a1-bergson-energy-text]').count(),7);
  assert.equal(await energy.locator('[data-a1-bergson-energy-synthesis]').count(),4);
  assert.ok(await energy.getByRole('link',{name:'Lire l’avant-propos · Alcan, 1919',exact:true}).isVisible());
  for(const roman of ['I','II','III','IV','V','VI','VII']){
    const entry=energy.locator('[data-a1-bergson-energy-text="'+roman+'"]');
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    const link=entry.getByRole('link',{name:'Lire le texte · Alcan, 1919',exact:true});
    assert.ok(await link.isVisible());
    assert.ok((await link.getAttribute('href')).endsWith('/Chapitre_'+roman));
    assert.match(await entry.innerText(),/Lecture suivie/);
    assert.ok(!(await entry.innerText()).includes('Orientation · à approfondir'));
  }
  const energyLife=energy.locator('[data-a1-bergson-energy-life]');
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-repers]').count(),17);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-convergence]').count(),5);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-choice]').count(),3);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-matter]').count(),3);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-status]').count(),4);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-group]').count(),6);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-unit]').count(),36);
  assert.equal(await energyLife.locator('[data-a1-bergson-energy-life-lab]').count(),8);
  assert.ok(await energyLife.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 1–29',exact:true}).isVisible());
  const lifeLastGroup=energyLife.locator('[data-a1-bergson-energy-life-group]').last();
  await lifeLastGroup.locator(':scope > summary').click();
  const lifeLast=energyLife.locator('[data-a1-bergson-energy-life-unit="I.36"]');
  await lifeLast.locator(':scope > summary').click();
  assert.match(await lifeLast.innerText(),/simple possibilité/);
  assert.ok(await lifeLast.getByRole('link',{name:'Lire la conférence I · Alcan, 1919',exact:true}).isVisible());
  const energyLab=energyLife.locator('[data-a1-bergson-energy-life-lab]').last();
  await energyLab.locator(':scope > summary').click();
  await energyLab.locator('details > summary').click();
  assert.match(await energyLab.innerText(),/reste conjecturale/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.182 — conférence II : dépendance n’est pas identité, statut des hypothèses.
  const energyBody=energy.locator('[data-a1-bergson-energy-body]');
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-repers]').count(),12);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-relations]').count(),4);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-history]').count(),4);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-metaphors]').count(),5);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-memory]').count(),4);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-status]').count(),5);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-group]').count(),6);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-unit]').count(),36);
  assert.equal(await energyBody.locator('[data-a1-bergson-energy-body-lab]').count(),8);
  assert.ok(await energyBody.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 31–63',exact:true}).isVisible());
  const bodyGroup=energyBody.locator('[data-a1-bergson-energy-body-group]').last();
  await bodyGroup.locator(':scope > summary').click();
  const bodyLast=energyBody.locator('[data-a1-bergson-energy-body-unit="II.36"]');
  await bodyLast.locator(':scope > summary').click();
  assert.match(await bodyLast.innerText(),/charge de la preuve/);
  assert.ok(await bodyLast.getByRole('link',{name:'Lire la conférence II · Alcan, 1919',exact:true}).isVisible());
  const bodyLab=energyBody.locator('[data-a1-bergson-energy-body-lab]').last();
  await bodyLab.locator(':scope > summary').click();
  await bodyLab.locator('details > summary').click();
  assert.match(await bodyLab.innerText(),/ne contient pas de démonstration expérimentale/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.183 — conférence III : critique documentaire et statut des conjectures.
  const energyPsychic=energy.locator('[data-a1-bergson-energy-psychic]');
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-repers]').count(),9);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-methods]').count(),4);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-coincidence]').count(),4);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-hypothesis]').count(),4);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-status]').count(),4);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-group]').count(),6);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-unit]').count(),30);
  assert.equal(await energyPsychic.locator('[data-a1-bergson-energy-psychic-lab]').count(),8);
  assert.ok(await energyPsychic.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 65–89',exact:true}).isVisible());
  assert.ok(await energyPsychic.getByRole('link',{name:'Lire cette évaluation (1988)',exact:true}).isVisible());
  const psychicGroup=energyPsychic.locator('[data-a1-bergson-energy-psychic-group]').last();
  await psychicGroup.locator(':scope > summary').click();
  const psychicLast=energyPsychic.locator('[data-a1-bergson-energy-psychic-unit="III.30"]');
  await psychicLast.locator(':scope > summary').click();
  assert.match(await psychicLast.innerText(),/absence de confirmation/);
  assert.ok(await psychicLast.getByRole('link',{name:'Lire la conférence III · Alcan, 1919',exact:true}).isVisible());
  const psychicLab=energyPsychic.locator('[data-a1-bergson-energy-psychic-lab]').nth(2);
  await psychicLab.locator(':scope > summary').click();
  await psychicLab.locator('details > summary').click();
  assert.match(await psychicLab.innerText(),/enregistrer toutes les tentatives/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.184 — conférence IV : rêve, mémoire et régimes d’attention.
  const energyDream=energy.locator('[data-a1-bergson-energy-dream]');
  for(const [suffix,expected] of [['repers',7],['sensory',4],['memory',4],['compare',4],['effects',3],['limits',4],['group',6],['unit',36],['lab',8]]){
    assert.equal(await energyDream.locator('[data-a1-bergson-energy-dream-'+suffix+']').count(),expected);
  }
  assert.ok(await energyDream.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 91–116',exact:true}).isVisible());
  for(const group of await energyDream.locator('[data-a1-bergson-energy-dream-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-energy-dream-unit]').count(),6);
  }
  const dreamGroup=energyDream.locator('[data-a1-bergson-energy-dream-group]').last();
  await dreamGroup.locator(':scope > summary').click();
  const dreamLast=energyDream.locator('[data-a1-bergson-energy-dream-unit="IV.36"]');
  await dreamLast.locator(':scope > summary').click();
  assert.match(await dreamLast.innerText(),/ne sont pas confirmées/);
  assert.ok(await dreamLast.getByRole('link',{name:'Lire la conférence IV · Alcan, 1919',exact:true}).isVisible());
  const dreamLab=energyDream.locator('[data-a1-bergson-energy-dream-lab]').nth(4);
  await dreamLab.locator(':scope > summary').click();
  await dreamLab.locator('details > summary').click();
  assert.match(await dreamLab.innerText(),/vérification par l’objet/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.185 — étude V : phénoménologie, théorie de la mémoire et limites.
  const energyRecognition=energy.locator('[data-a1-bergson-energy-recognition]');
  for(const [suffix,expected] of [['repers',12],['modes',3],['theories',3],['dual',5],['effects',3],['process',4],['limits',5],['group',8],['unit',48],['lab',10]]){
    assert.equal(await energyRecognition.locator('[data-a1-bergson-energy-recognition-'+suffix+']').count(),expected);
  }
  assert.ok(await energyRecognition.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 117–161',exact:true}).isVisible());
  for(const [name,target] of [['Le Bergsonisme · coexistence du passé','work-bergson'],['Différence et répétition · deuxième synthèse du temps','work-dr'],['Cinéma 2 · coexistence de l’actuel et du virtuel','work-cinema']]){
    const button=energyRecognition.getByRole('button',{name,exact:true});
    assert.ok(await button.isVisible(),name);
    assert.equal(await button.getAttribute('onclick'),"go('"+target+"')");
  }
  for(const group of await energyRecognition.locator('[data-a1-bergson-energy-recognition-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-energy-recognition-unit]').count(),6);
  }
  const recognitionGroup=energyRecognition.locator('[data-a1-bergson-energy-recognition-group]').last();
  await recognitionGroup.locator(':scope > summary').click();
  const recognitionLast=energyRecognition.locator('[data-a1-bergson-energy-recognition-unit="V.48"]');
  await recognitionLast.locator(':scope > summary').click();
  assert.match(await recognitionLast.innerText(),/conjecture protectrice/);
  assert.ok(await recognitionLast.getByRole('link',{name:'Lire l’étude V · Alcan, 1919',exact:true}).isVisible());
  const recognitionLab=energyRecognition.locator('[data-a1-bergson-energy-recognition-lab]').nth(6);
  await recognitionLab.locator(':scope > summary').click();
  await recognitionLab.locator('details > summary').click();
  assert.match(await recognitionLab.innerText(),/n’est pas prédire/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.186 — étude VI : genèse et résistances du travail intellectuel.
  const energyEffort=energy.locator('[data-a1-bergson-energy-effort]');
  for(const [suffix,expected] of [['repers',7],['modes',4],['schema',4],['tasks',3],['process',4],['outcomes',4],['status',4],['group',8],['unit',48],['lab',10]]){
    assert.equal(await energyEffort.locator('[data-a1-bergson-energy-effort-'+suffix+']').count(),expected);
  }
  assert.ok(await energyEffort.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 163–202',exact:true}).isVisible());
  for(const [name,target] of [['Le Bergsonisme · actualisation','work-bergson'],['Différence et répétition · problème et différenciation','work-dr'],['Pragmatisme américain · Dewey','interlude-prag']]){
    const button=energyEffort.getByRole('button',{name,exact:true});
    assert.ok(await button.isVisible(),name);
    assert.equal(await button.getAttribute('onclick'),"go('"+target+"')");
  }
  for(const group of await energyEffort.locator('[data-a1-bergson-energy-effort-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-energy-effort-unit]').count(),6);
  }
  const effortGroup=energyEffort.locator('[data-a1-bergson-energy-effort-group]').last();
  await effortGroup.locator(':scope > summary').click();
  const effortLast=energyEffort.locator('[data-a1-bergson-energy-effort-unit="VI.48"]');
  await effortLast.locator(':scope > summary').click();
  assert.match(await effortLast.innerText(),/extension philosophique/);
  assert.ok(await effortLast.getByRole('link',{name:'Lire l’étude VI · Alcan, 1919',exact:true}).isVisible());
  const effortLab=energyEffort.locator('[data-a1-bergson-energy-effort-lab]').nth(5);
  await effortLab.locator(':scope > summary').click();
  await effortLab.locator('details > summary').click();
  assert.match(await effortLab.innerText(),/modifient le projet/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.187 — étude VII : distinctions de statut et contradictions annoncées.
  const energyBrain=energy.locator('[data-a1-bergson-energy-brain]');
  for(const [suffix,expected] of [['repers',6],['levels',4],['notations',2],['points',3],['oscillation',4],['illusions',4],['status',4],['group',6],['unit',36],['lab',8]]){
    assert.equal(await energyBrain.locator('[data-a1-bergson-energy-brain-'+suffix+']').count(),expected);
  }
  assert.ok(await energyBrain.getByRole('link',{name:'Lire le texte original · Alcan, 1919, p. 203–223',exact:true}).isVisible());
  for(const [name,target] of [['Le Bergsonisme · rapport entre matière et esprit','work-bergson'],['Cinéma · plan des images','work-cinema'],['Descartes · contexte métaphysique','author-descartes']]){
    const button=energyBrain.getByRole('button',{name,exact:true});
    assert.ok(await button.isVisible(),name);
    assert.equal(await button.getAttribute('onclick'),"go('"+target+"')");
  }
  for(const group of await energyBrain.locator('[data-a1-bergson-energy-brain-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-energy-brain-unit]').count(),6);
  }
  const brainGroup=energyBrain.locator('[data-a1-bergson-energy-brain-group]').last();
  await brainGroup.locator(':scope > summary').click();
  const brainLast=energyBrain.locator('[data-a1-bergson-energy-brain-unit="VII.36"]');
  await brainLast.locator(':scope > summary').click();
  assert.match(await brainLast.innerText(),/ne se déduit pas/);
  assert.ok(await brainLast.getByRole('link',{name:'Lire l’étude VII · Alcan, 1919',exact:true}).isVisible());
  const brainLab=energyBrain.locator('[data-a1-bergson-energy-brain-lab]').last();
  await brainLab.locator(':scope > summary').click();
  await brainLab.locator('details > summary').click();
  assert.match(await brainLab.innerText(),/ne tranche pas à elle seule/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await bergsonCorpus.locator('[data-a1-bergson-original="4"] > summary').click();
  assert.equal(await bergsonCorpus.locator('[data-a1-bergson-orientation]').count(),1);
  await bergsonCorpus.locator('[data-a1-bergson-original="3"] > summary').click();
  const evolution=page.locator('[data-a1-bergson-evolution]');
  assert.equal(await evolution.locator('[data-a1-bergson-evolution-map]').count(),4);
  assert.equal(await evolution.locator('[data-a1-bergson-evolution-chapter]').count(),4);
  assert.equal(await evolution.locator('[data-a1-bergson-evolution-repere]').count(),21);
  assert.equal(await evolution.locator('[data-a1-bergson-evolution-check]').count(),4);
  for(const ch of ['I','II','III','IV']){
    const entry=evolution.locator('[data-a1-bergson-evolution-chapter="'+ch+'"]');
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    assert.match(await entry.innerText(),/Assimiler/);
    assert.match(await entry.innerText(),/Approfondir/);
    assert.ok(await entry.getByRole('link',{name:'Lire le chapitre · Alcan, 1908'}).isVisible());
    await entry.locator('[data-a1-bergson-evolution-check] > summary').click();
    assert.ok(await entry.locator('[data-a1-bergson-evolution-check] p').isVisible());
  }
  // V10.161 : suivre l’argument du premier chapitre sans confondre biologie historique et philosophie.
  const life=evolution.locator('[data-a1-bergson-life]');
  assert.equal(await life.locator('[data-a1-bergson-life-unit]').count(),19);
  assert.equal(await life.locator('[data-a1-bergson-life-group]').count(),4);
  assert.equal(await life.locator('[data-a1-bergson-life-lab]').count(),5);
  assert.equal(await life.locator('[data-a1-bergson-life-contrast]').count(),3);
  for(const [j,n] of [6,5,5,3].entries()){
    const group=life.locator('[data-a1-bergson-life-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-life-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-life-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre I · Alcan, 1908'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const lifeLab=life.locator('[data-a1-bergson-life-lab]').nth(2);
  await lifeLab.locator(':scope > summary').click();
  await lifeLab.locator('details > summary').click();
  assert.match(await lifeLab.innerText(),/ne prouve pas son interprétation métaphysique/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.162 : divergence, distinctions de nature et prudence sur les savoirs historiques.
  const divergence=evolution.locator('[data-a1-bergson-divergence]');
  assert.equal(await divergence.locator('[data-a1-bergson-divergence-unit]').count(),24);
  assert.equal(await divergence.locator('[data-a1-bergson-divergence-group]').count(),5);
  assert.equal(await divergence.locator('[data-a1-bergson-divergence-lab]').count(),6);
  assert.equal(await divergence.locator('[data-a1-bergson-divergence-contrast]').count(),5);
  for(const [j,n] of [4,5,5,4,6].entries()){
    const group=divergence.locator('[data-a1-bergson-divergence-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-divergence-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-divergence-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre II · Alcan, 1908'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const divergenceLab=divergence.locator('[data-a1-bergson-divergence-lab]').nth(4);
  await divergenceLab.locator(':scope > summary').click();
  await divergenceLab.locator('details > summary').click();
  assert.match(await divergenceLab.innerText(),/expliciter cette méthode/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.163 : genèse de la matérialité, ordre et création ; quatre groupes du sommaire.
  const genesis=evolution.locator('[data-a1-bergson-genesis]');
  assert.equal(await genesis.locator('[data-a1-bergson-genesis-unit]').count(),30);
  assert.equal(await genesis.locator('[data-a1-bergson-genesis-group]').count(),4);
  assert.equal(await genesis.locator('[data-a1-bergson-genesis-lab]').count(),7);
  assert.equal(await genesis.locator('[data-a1-bergson-genesis-accord]').count(),4);
  assert.equal(await genesis.locator('[data-a1-bergson-genesis-ordre]').count(),5);
  for(const [j,n] of [6,8,7,9].entries()){
    const group=genesis.locator('[data-a1-bergson-genesis-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-genesis-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-genesis-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre III · Alcan, 1908'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const genesisLab=genesis.locator('[data-a1-bergson-genesis-lab]').nth(3);
  await genesisLab.locator(':scope > summary').click();
  await genesisLab.locator('details > summary').click();
  assert.match(await genesisLab.innerText(),/absence absolue/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.164 : les sept articulations du chapitre IV, bilan complet et source primaire Deleuze.
  const finalEvolution=evolution.locator('[data-a1-bergson-cinema]');
  assert.equal(await finalEvolution.locator('[data-a1-bergson-cinema-unit]').count(),37);
  assert.equal(await finalEvolution.locator('[data-a1-bergson-cinema-group]').count(),7);
  assert.equal(await finalEvolution.locator('[data-a1-bergson-cinema-lab]').count(),8);
  assert.equal(await finalEvolution.locator('[data-a1-bergson-cinema-illusion]').count(),2);
  assert.equal(await finalEvolution.locator('[data-a1-bergson-cinema-science]').count(),4);
  assert.equal(await evolution.locator('[data-a1-bergson-evolution-synthesis]').count(),4);
  for(const [j,n] of [7,7,5,5,5,4,4].entries()){
    const group=finalEvolution.locator('[data-a1-bergson-cinema-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-cinema-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-cinema-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre IV · Alcan, 1908'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  assert.equal(await finalEvolution.locator('[data-a1-bergson-cinema-source] a[href*="deleuze.cla.purdue.edu"]').count(),2);
  assert.ok(await finalEvolution.locator('[data-a1-bergson-cinema-source] a[href*="page=11"]').isVisible());
  const finalLab=finalEvolution.locator('[data-a1-bergson-cinema-lab]').nth(7);
  await finalLab.locator(':scope > summary').click();
  await finalLab.locator('details > summary').click();
  assert.match(await finalLab.innerText(),/10 novembre 1981/);
  assert.equal(await evolution.locator('[data-a1-bergson-life-unit],[data-a1-bergson-divergence-unit],[data-a1-bergson-genesis-unit],[data-a1-bergson-cinema-unit]').count(),110);
  assert.equal(await evolution.locator('[data-a1-bergson-life-lab],[data-a1-bergson-divergence-lab],[data-a1-bergson-genesis-lab],[data-a1-bergson-cinema-lab]').count(),26);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.165 : architecture des Deux Sources et argumentation de l’obligation morale.
  await bergsonCorpus.locator('[data-a1-bergson-original="6"] > summary').click();
  const twoSources=page.locator('[data-a1-bergson-sources]');
  assert.equal(await twoSources.locator('[data-a1-bergson-sources-map]').count(),4);
  assert.equal(await twoSources.locator('[data-a1-bergson-sources-chapter]').count(),4);
  assert.equal(await twoSources.locator('[data-a1-bergson-sources-repere]').count(),18);
  assert.equal(await twoSources.locator('[data-a1-bergson-sources-check]').count(),4);
  for(const entry of await twoSources.locator('[data-a1-bergson-sources-chapter]').all()){
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    assert.match(await entry.innerText(),/Assimiler/);
    assert.match(await entry.innerText(),/Approfondir/);
    assert.ok(await entry.getByRole('link',{name:'Lire le chapitre · Alcan, 1937',exact:true}).isVisible());
    await entry.locator('[data-a1-bergson-sources-check] > summary').click();
    await entry.locator('[data-a1-bergson-sources-check] > summary').click();
  }
  const obligation=twoSources.locator('[data-a1-bergson-obligation]');
  assert.equal(await obligation.locator('[data-a1-bergson-obligation-unit]').count(),33);
  assert.equal(await obligation.locator('[data-a1-bergson-obligation-group]').count(),6);
  assert.equal(await obligation.locator('[data-a1-bergson-obligation-lab]').count(),8);
  assert.equal(await obligation.locator('[data-a1-bergson-obligation-contrast]').count(),5);
  assert.equal(await obligation.locator('[data-a1-bergson-obligation-emotion]').count(),2);
  for(const [j,n] of [6,5,6,5,6,5].entries()){
    const group=obligation.locator('[data-a1-bergson-obligation-group]').nth(j);
    assert.equal(await group.locator('[data-a1-bergson-obligation-unit]').count(),n);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-obligation-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre I · Alcan, 1937'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const obligationLab=obligation.locator('[data-a1-bergson-obligation-lab]').nth(2);
  await obligationLab.locator(':scope > summary').click();
  await obligationLab.locator('details > summary').click();
  assert.match(await obligationLab.innerText(),/nombre de membres/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.166 : religion statique, les trois assurances et la genèse de la fabulation.
  const staticReligion=twoSources.locator('[data-a1-bergson-static]');
  assert.equal(await staticReligion.locator('[data-a1-bergson-static-unit]').count(),42);
  assert.equal(await staticReligion.locator('[data-a1-bergson-static-group]').count(),7);
  assert.equal(await staticReligion.locator('[data-a1-bergson-static-lab]').count(),9);
  assert.equal(await staticReligion.locator('[data-a1-bergson-static-assurance]').count(),3);
  assert.equal(await staticReligion.locator('[data-a1-bergson-static-form]').count(),4);
  assert.equal(await staticReligion.locator('[data-a1-bergson-static-method]').count(),3);
  for(const group of await staticReligion.locator('[data-a1-bergson-static-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-static-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-static-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre II · Alcan, 1937'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const staticLab=staticReligion.locator('[data-a1-bergson-static-lab]').nth(7);
  await staticLab.locator(':scope > summary').click();
  await staticLab.locator('details > summary').click();
  assert.match(await staticLab.innerText(),/preuve indépendante/);
  assert.equal(await twoSources.locator('[data-a1-bergson-obligation-unit],[data-a1-bergson-static-unit]').count(),75);
  assert.equal(await twoSources.locator('[data-a1-bergson-obligation-lab],[data-a1-bergson-static-lab]').count(),17);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.167 : religion dynamique, itinéraire, recoupement et fabulation politique.
  const dynamicReligion=twoSources.locator('[data-a1-bergson-dynamic]');
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-unit]').count(),36);
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-group]').count(),6);
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-lab]').count(),9);
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-regime]').count(),4);
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-itinerary]').count(),4);
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-method]').count(),3);
  assert.equal(await dynamicReligion.locator('[data-a1-bergson-dynamic-cross] a[href*="deleuze.cla.purdue.edu"]').count(),2);
  assert.ok(await dynamicReligion.locator('[data-a1-bergson-dynamic-cross] a[href*="lecture-23-3"]').isVisible());
  for(const group of await dynamicReligion.locator('[data-a1-bergson-dynamic-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-dynamic-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-dynamic-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre III · Alcan, 1937'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const dynamicLab=dynamicReligion.locator('[data-a1-bergson-dynamic-lab]').nth(6);
  await dynamicLab.locator(':scope > summary').click();
  await dynamicLab.locator('details > summary').click();
  assert.match(await dynamicLab.innerText(),/même tradition/);
  assert.equal(await twoSources.locator('[data-a1-bergson-obligation-unit],[data-a1-bergson-static-unit],[data-a1-bergson-dynamic-unit]').count(),111);
  assert.equal(await twoSources.locator('[data-a1-bergson-obligation-lab],[data-a1-bergson-static-lab],[data-a1-bergson-dynamic-lab]').count(),26);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.168 : chapitre IV et clôture de la lecture argumentative des Deux Sources.
  const mechanics=twoSources.locator('[data-a1-bergson-mechanics]');
  assert.equal(await mechanics.locator('[data-a1-bergson-mechanics-unit]').count(),42);
  assert.equal(await mechanics.locator('[data-a1-bergson-mechanics-group]').count(),7);
  assert.equal(await mechanics.locator('[data-a1-bergson-mechanics-lab]').count(),9);
  assert.equal(await mechanics.locator('[data-a1-bergson-mechanics-politics]').count(),4);
  assert.equal(await mechanics.locator('[data-a1-bergson-mechanics-law]').count(),3);
  assert.equal(await mechanics.locator('[data-a1-bergson-mechanics-scale]').count(),4);
  assert.equal(await twoSources.locator('[data-a1-bergson-sources-synthesis]').count(),4);
  assert.equal(await twoSources.locator('[data-a1-bergson-sources-thread]').count(),4);
  assert.ok(await twoSources.locator('[data-a1-bergson-sources-bilan]').isVisible());
  for(const group of await mechanics.locator('[data-a1-bergson-mechanics-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-mechanics-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-mechanics-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire le chapitre IV · Alcan, 1937'}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const mechanicsLab=mechanics.locator('[data-a1-bergson-mechanics-lab]').nth(4);
  await mechanicsLab.locator(':scope > summary').click();
  await mechanicsLab.locator('details > summary').click();
  assert.match(await mechanicsLab.innerText(),/calendrier fatal/);
  assert.equal(await twoSources.locator('[data-a1-bergson-obligation-unit],[data-a1-bergson-static-unit],[data-a1-bergson-dynamic-unit],[data-a1-bergson-mechanics-unit]').count(),153);
  assert.equal(await twoSources.locator('[data-a1-bergson-obligation-lab],[data-a1-bergson-static-lab],[data-a1-bergson-dynamic-lab],[data-a1-bergson-mechanics-lab]').count(),35);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.169 : neuf textes de La Pensée et le mouvant et introduction I.
  await bergsonCorpus.locator('[data-a1-bergson-original="7"] > summary').click();
  const thought=page.locator('[data-a1-bergson-thought]');
  assert.equal(await thought.locator('[data-a1-bergson-thought-map]').count(),9);
  assert.equal(await thought.locator('[data-a1-bergson-thought-text]').count(),9);
  assert.equal(await thought.locator('[data-a1-bergson-thought-check]').count(),9);
  assert.equal(await thought.locator('[data-a1-bergson-thought-repere]').count(),8);
  for(const entry of await thought.locator('[data-a1-bergson-thought-text]').all()){
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    assert.match(await entry.innerText(),/Assimiler/);
    assert.match(await entry.innerText(),/Approfondir/);
    assert.ok(await entry.getByRole('link',{name:'Lire le texte · PUF, 1938',exact:true}).isVisible());
    await entry.locator('[data-a1-bergson-thought-check] > summary').click();
    assert.ok(await entry.locator('[data-a1-bergson-thought-check] p').isVisible());
    await entry.locator('[data-a1-bergson-thought-check] > summary').click();
  }
  const retro=thought.locator('[data-a1-bergson-retro]');
  assert.equal(await retro.locator('[data-a1-bergson-retro-unit]').count(),24);
  assert.equal(await retro.locator('[data-a1-bergson-retro-group]').count(),4);
  assert.equal(await retro.locator('[data-a1-bergson-retro-lab]').count(),6);
  assert.equal(await retro.locator('[data-a1-bergson-retro-measure]').count(),3);
  assert.equal(await retro.locator('[data-a1-bergson-retro-possible]').count(),2);
  assert.equal(await retro.locator('[data-a1-bergson-retro-retrospection]').count(),3);
  for(const group of await retro.locator('[data-a1-bergson-retro-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-retro-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-retro-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire l’introduction I · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const retroLab=retro.locator('[data-a1-bergson-retro-lab]').nth(2);
  await retroLab.locator(':scope > summary').click();
  await retroLab.locator('details > summary').click();
  assert.match(await retroLab.innerText(),/absence d’obstacle/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.170 : introduction II, méthode et épreuve des problèmes.
  const method=thought.locator('[data-a1-bergson-method]');
  assert.equal(await method.locator('[data-a1-bergson-method-unit]').count(),54);
  assert.equal(await method.locator('[data-a1-bergson-method-group]').count(),9);
  assert.equal(await method.locator('[data-a1-bergson-method-repere]').count(),20);
  assert.equal(await method.locator('[data-a1-bergson-method-lab]').count(),10);
  for(const [suffix,rows] of [['clarity',4],['field',3],['general',3],['problem',3],['learning',4]])assert.equal(await method.locator('[data-a1-bergson-method-'+suffix+']').count(),rows);
  for(const group of await method.locator('[data-a1-bergson-method-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-method-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-method-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire l’introduction II · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const methodLab=method.locator('[data-a1-bergson-method-lab]').nth(5);
  await methodLab.locator(':scope > summary').click();
  await methodLab.locator('details > summary').click();
  assert.match(await methodLab.innerText(),/histoire du vivant/);
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit]').count(),78);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab]').count(),16);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.171 : Le possible et le réel, note sur les obstacles et raccord primaire à Deleuze.
  const possible=thought.locator('[data-a1-bergson-possible]');
  assert.equal(await possible.locator('[data-a1-bergson-possible-unit]').count(),30);
  assert.equal(await possible.locator('[data-a1-bergson-possible-group]').count(),5);
  assert.equal(await possible.locator('[data-a1-bergson-possible-lab]').count(),7);
  for(const [suffix,rows] of [['craft',4],['neg',3],['modal',4],['compare',3]])assert.equal(await possible.locator('[data-a1-bergson-possible-'+suffix+']').count(),rows);
  for(const group of await possible.locator('[data-a1-bergson-possible-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-possible-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-possible-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire Le possible et le réel · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const possibleLab=possible.locator('[data-a1-bergson-possible-lab]').nth(4);
  await possibleLab.locator(':scope > summary').click();
  await possibleLab.locator('details > summary').click();
  assert.match(await possibleLab.innerText(),/obstacle surmontable/);
  assert.equal(await possible.locator('[data-a1-bergson-possible-source]').getAttribute('href'),'https://www.webdeleuze.com/textes/275');
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit]').count(),108);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab]').count(),23);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.172 : L’Intuition philosophique, image médiatrice et sources de Berkeley/Spinoza.
  const gesture=thought.locator('[data-a1-bergson-gesture]');
  assert.equal(await gesture.locator('[data-a1-bergson-gesture-unit]').count(),36);
  assert.equal(await gesture.locator('[data-a1-bergson-gesture-group]').count(),6);
  assert.equal(await gesture.locator('[data-a1-bergson-gesture-lab]').count(),8);
  for(const [suffix,rows] of [['level',4],['berkeley',4],['image',2],['practice',4]])assert.equal(await gesture.locator('[data-a1-bergson-gesture-'+suffix+']').count(),rows);
  for(const group of await gesture.locator('[data-a1-bergson-gesture-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-gesture-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-gesture-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire L’Intuition philosophique · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const gestureLab=gesture.locator('[data-a1-bergson-gesture-lab]').nth(4);
  await gestureLab.locator(':scope > summary').click();
  await gestureLab.locator('details > summary').click();
  assert.match(await gestureLab.innerText(),/reconstruite par Bergson/);
  assert.equal(await gesture.locator('[data-a1-bergson-gesture-source]').count(),3);
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit],[data-a1-bergson-gesture-unit]').count(),144);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab],[data-a1-bergson-gesture-lab]').count(),31);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.173 : les deux conférences de La Perception du changement.
  const change=thought.locator('[data-a1-bergson-change]');
  assert.equal(await change.locator('[data-a1-bergson-change-unit]').count(),42);
  assert.equal(await change.locator('[data-a1-bergson-change-group]').count(),7);
  assert.equal(await change.locator('[data-a1-bergson-change-lab]').count(),9);
  for(const [suffix,rows] of [['architecture',4],['attention',3],['contrasts',5],['raccords',4]])assert.equal(await change.locator('[data-a1-bergson-change-'+suffix+']').count(),rows);
  for(const group of await change.locator('[data-a1-bergson-change-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-change-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-change-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire La Perception du changement · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const changeLab=change.locator('[data-a1-bergson-change-lab]').nth(4);
  await changeLab.locator(':scope > summary').click();
  await changeLab.locator('details > summary').click();
  assert.match(await changeLab.innerText(),/se prolongent/);
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit],[data-a1-bergson-gesture-unit],[data-a1-bergson-change-unit]').count(),186);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab],[data-a1-bergson-gesture-lab],[data-a1-bergson-change-lab]').count(),40);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.174 : Introduction à la métaphysique, neuf propositions et comparaison primaire.
  const metaphysics=thought.locator('[data-a1-bergson-metaphysics]');
  assert.equal(await metaphysics.locator('[data-a1-bergson-metaphysics-unit]').count(),60);
  assert.equal(await metaphysics.locator('[data-a1-bergson-metaphysics-group]').count(),10);
  assert.equal(await metaphysics.locator('[data-a1-bergson-metaphysics-lab]').count(),12);
  for(const [suffix,rows] of [['architecture',5],['operations',5],['images',4],['personality',3],['principles',9],['deleuze',3]])assert.equal(await metaphysics.locator('[data-a1-bergson-metaphysics-'+suffix+']').count(),rows);
  assert.deepEqual(await metaphysics.locator('[data-a1-bergson-metaphysics-principles] th').allTextContents(),['I','II','III','IV','V','VI','VII','VIII','IX']);
  for(const group of await metaphysics.locator('[data-a1-bergson-metaphysics-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-metaphysics-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-metaphysics-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire Introduction à la métaphysique · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const metaLab=metaphysics.locator('[data-a1-bergson-metaphysics-lab]').last();
  await metaLab.locator(':scope > summary').click();
  await metaLab.locator('details > summary').click();
  assert.match(await metaLab.innerText(),/décomposition des expériences mixtes/);
  assert.equal(await metaphysics.locator('[data-a1-bergson-metaphysics-source]').count(),2);
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit],[data-a1-bergson-gesture-unit],[data-a1-bergson-change-unit],[data-a1-bergson-metaphysics-unit]').count(),246);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab],[data-a1-bergson-gesture-lab],[data-a1-bergson-change-lab],[data-a1-bergson-metaphysics-lab]').count(),52);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.175 : Claude Bernard, contrôle primaire et méthode expérimentale.
  const bernard=thought.locator('[data-a1-bergson-bernard]');
  assert.equal(await bernard.locator('[data-a1-bergson-bernard-unit]').count(),24);
  assert.equal(await bernard.locator('[data-a1-bergson-bernard-group]').count(),4);
  assert.equal(await bernard.locator('[data-a1-bergson-bernard-lab]').count(),6);
  for(const [suffix,rows] of [['method',5],['logic',3],['life',4],['intuition',3]])assert.equal(await bernard.locator('[data-a1-bergson-bernard-'+suffix+']').count(),rows);
  for(const group of await bernard.locator('[data-a1-bergson-bernard-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-bernard-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-bernard-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire La philosophie de Claude Bernard · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const bernardLab=bernard.locator('[data-a1-bergson-bernard-lab]').nth(4);
  await bernardLab.locator(':scope > summary').click();
  await bernardLab.locator('details > summary').click();
  assert.match(await bernardLab.innerText(),/vocabulaire de force vitale créatrice/);
  assert.equal(await bernard.locator('[data-a1-bergson-bernard-source]').count(),4);
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit],[data-a1-bergson-gesture-unit],[data-a1-bergson-change-unit],[data-a1-bergson-metaphysics-unit],[data-a1-bergson-bernard-unit]').count(),270);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab],[data-a1-bergson-gesture-lab],[data-a1-bergson-change-lab],[data-a1-bergson-metaphysics-lab],[data-a1-bergson-bernard-lab]').count(),58);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.176 : William James, vérité et réalité, sources et raccord Deleuze.
  const james=thought.locator('[data-a1-bergson-james]');
  assert.equal(await james.locator('[data-a1-bergson-james-unit]').count(),36);
  assert.equal(await james.locator('[data-a1-bergson-james-group]').count(),6);
  assert.equal(await james.locator('[data-a1-bergson-james-lab]').count(),8);
  for(const [suffix,rows] of [['architecture',6],['regimes',4],['constraints',3],['readings',4],['differences',3]])assert.equal(await james.locator('[data-a1-bergson-james-'+suffix+']').count(),rows);
  for(const group of await james.locator('[data-a1-bergson-james-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-james-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-james-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire Sur le pragmatisme de William James · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const jamesLab=james.locator('[data-a1-bergson-james-lab]').nth(4);
  await jamesLab.locator(':scope > summary').click();
  await jamesLab.locator('details > summary').click();
  assert.match(await jamesLab.innerText(),/James l’exclut explicitement/);
  assert.equal(await james.locator('[data-a1-bergson-james-source]').count(),5);
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit],[data-a1-bergson-gesture-unit],[data-a1-bergson-change-unit],[data-a1-bergson-metaphysics-unit],[data-a1-bergson-bernard-unit],[data-a1-bergson-james-unit]').count(),306);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab],[data-a1-bergson-gesture-lab],[data-a1-bergson-change-lab],[data-a1-bergson-metaphysics-lab],[data-a1-bergson-bernard-lab],[data-a1-bergson-james-lab]').count(),66);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  // V10.177 : Ravaisson, l'habitude, l'art et la distinction des registres.
  const rav=thought.locator('[data-a1-bergson-ravaisson]');
  assert.equal(await rav.locator('[data-a1-bergson-ravaisson-unit]').count(),48);
  assert.equal(await rav.locator('[data-a1-bergson-ravaisson-group]').count(),8);
  assert.equal(await rav.locator('[data-a1-bergson-ravaisson-lab]').count(),10);
  for(const [suffix,rows] of [['architecture',8],['method',3],['habit',4],['art',4],['comparisons',4]])assert.equal(await rav.locator('[data-a1-bergson-ravaisson-'+suffix+']').count(),rows);
  for(const group of await rav.locator('[data-a1-bergson-ravaisson-group]').all()){
    assert.equal(await group.locator('[data-a1-bergson-ravaisson-unit]').count(),6);
    await group.locator(':scope > summary').click();
    const unit=group.locator('[data-a1-bergson-ravaisson-unit]').first();
    await unit.locator(':scope > summary').click();
    assert.match(await unit.innerText(),/Argument/);
    assert.match(await unit.innerText(),/Distinction/);
    assert.ok(await unit.getByRole('link',{name:'Lire La vie et l’œuvre de Ravaisson · PUF, 1938',exact:true}).isVisible());
    await unit.locator(':scope > summary').click();
    await group.locator(':scope > summary').click();
  }
  const ravLab=rav.locator('[data-a1-bergson-ravaisson-lab]').nth(4);
  await ravLab.locator(':scope > summary').click();
  await ravLab.locator('details > summary').click();
  assert.match(await ravLab.innerText(),/Non à partir du seul exemple/);
  assert.equal(await rav.locator('[data-a1-bergson-ravaisson-source]').count(),1);
  assert.ok(await rav.getByRole('link',{name:'Ravaisson · De l’habitude, original de 1838',exact:true}).isVisible());
  assert.equal(await thought.locator('[data-a1-bergson-retro-unit],[data-a1-bergson-method-unit],[data-a1-bergson-possible-unit],[data-a1-bergson-gesture-unit],[data-a1-bergson-change-unit],[data-a1-bergson-metaphysics-unit],[data-a1-bergson-bernard-unit],[data-a1-bergson-james-unit],[data-a1-bergson-ravaisson-unit]').count(),354);
  assert.equal(await thought.locator('[data-a1-bergson-retro-lab],[data-a1-bergson-method-lab],[data-a1-bergson-possible-lab],[data-a1-bergson-gesture-lab],[data-a1-bergson-change-lab],[data-a1-bergson-metaphysics-lab],[data-a1-bergson-bernard-lab],[data-a1-bergson-james-lab],[data-a1-bergson-ravaisson-lab]').count(),76);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  for(const [work,names] of [['Essai sur les données immédiates de la conscience',['Durée','Multiplicité','Liberté']],['Matière et mémoire',['Image','Perception pure','Centre d’indétermination','Mémoire-habitude','Reconnaissance','Souvenir pur','Image-souvenir','Cône','Contraction / détente']],['L’Évolution créatrice',['Durée','Finalité','Élan vital','Adaptation','Divergence','Torpeur','Instinct','Intelligence','Intuition','Conscience','Homo faber','Matérialité','Spatialité','Ordre vital','Ordre géométrique','Désordre','Individuation','Création','Néant','Négation','Mécanisme cinématographique','Devenir','Instant quelconque','Faux problème','Genèse']],['Les Deux Sources de la morale et de la religion',['Obligation morale','Tout de l’obligation','Moi social','Morale close','Morale ouverte','Aspiration','Émotion créatrice','Société close','Société ouverte','Justice','Fonction fabulatrice','Religion statique','Instinct virtuel','Tabou','Hasard','Personnalisation partielle','Magie','Mythologie','Rite','Religion dynamique','Religion mixte','Mysticisme complet','Extase','Nuit obscure','Amour créateur','Recoupement','Optimisme empirique','Survie','Dimorphisme psychique','Démocratie','Fraternité','Patriotisme','Loi de dichotomie','Loi de double frénésie','Machinisme','Supplément d’âme','Simplicité','Mécanique et mystique']],['La Pensée et le mouvant',["Durée","Précision philosophique","Temps spatialisé","Possibilité négative","Possibilité positive","Mouvement rétrograde du vrai","Logique de rétrospection","Création","Intuition","Intelligence","Deux espèces de clarté","Idée générale","Généralisation vécue","Position des problèmes","Faux problème","Contrôle réciproque","Homo loquax","Attention à la vie","Possible","Imprévisibilité","Fabrication","Indétermination","Surmontabilité","Création de soi","Virtuel","Intuition génératrice","Image médiatrice","Puissance de négation","Mouvement de pensée","Sympathie philosophique","Sub specie durationis","Conversion de l’attention","Perception artistique","Détachement","Mobilité","Indivisibilité du mouvement","Changement substantiel","Présent épais","Connaissance relative","Connaissance absolue","Analyse","Concept souple","Élément / partie","Empirisme véritable","Différenciation qualitative","Expérience intégrale","Éternité de vie","Hypothèse expérimentale","Observation active","Déterminisme expérimental","Idée organisatrice","Vérité provisoire","Philosophie non systématique","Réalité surabondante","Empirisme radical","Pluralisme","Accord avec le réel","Vérité-invention","Vérité de sentiment","Structures historiques de la pensée","Utilité pragmatiste","Unité par concentration","Ligne génératrice","Disposition acquise","Spontanéité acquise","Spiritualisme de Ravaisson","Grâce chez Ravaisson","Tout expressif","Générosité originaire"]],['Le Rire',["Comique","Distance affective","Raideur","Correction sociale par le rire","Caricature","Imitation mécanique","Expansion du comique","Formalisme comique","Réification comique","Ressort comique","Pantin à ficelles","Boule de neige comique","Répétition de situation","Inversion comique","Interférence de séries","Quiproquo","Comique créé par les mots","Mot d’esprit","Transposition comique","Ironie chez Bergson","Humour chez Bergson","Insociabilité comique","Geste et action","Type comique","Perception utile","Désintéressement artistique","Individualité artistique","Universalité de l'effet artistique","Virtualités poétiques","Vanité","Endurcissement professionnel","Inversion du sens commun","Logique du rêve chez Bergson","Détente comique","Ambivalence du rire social","Règle de construction du comique","Risible et réaction de rire"]],["L’Énergie spirituelle",["Lignes de faits","Conscience et anticipation","Épaisseur du présent","Conscience et choix","Conscience en droit et en fait","Automatisme et vigilance","Indétermination de l’action","Tension de durée","Matière et effort","Joie et création","Création de soi par soi","Probable et possible","Solidarité psychophysiologique","Équivalence cérébral-mental","Parallélisme psychophysiologique","Épiphénoménisme","Double observation","Pantomime cérébrale","Direction de pensée","Rythme de la pensée","Attention à la vie","Conservation et rappel","Mimabilité du mot","Survivance et immortalité","Métaphysique implicite","Témoignage et expérimentation","Coïncidence et sélection des cas","Singularité concrète","Mesure et méthode","Attention de l’espèce","Perceptions virtuelles","Recherche psychique","Science contrefactuelle","Matière sensible du rêve","Transposition sensorielle","Sentiment organique","Souvenir informateur","Sélection relâchée","Réajustement au réveil","Désintéressement du dormeur","Tension et détente psychologiques","Précision de l’ajustement","Instabilité du rêve","Rythme de la mémoire interprétative","Souvenirs de distraction","Fausse reconnaissance","Déjà-vécu","Marque temporelle du passé","Contemporanéité du souvenir","Souvenir du présent","Dédoublement du présent","Passé en général","Reconnaissance anticipée","Fonctions antagonistes","Reconnaissance impersonnelle","Association orientée vers l’action","Anticipation pratique","Insuffisance d’élan","Cause initiale et cause prochaine","Schéma dynamique","Plans de conscience","Mouvement horizontal","Mouvement vertical","Implication réciproque","Rappel laborieux","Rappel machinal","Intellection","Préperception","Effort d’invention","Adaptation réciproque","Images kinesthésiques","Hésitation intellectuelle","Écho sensoriel de l’effort","Idée directrice","Causalité intermédiaire","Du moins réalisé au plus réalisé","Équivalence psychophysiologique","Parallélisme au sens fort","Règle heuristique","Notation idéaliste","Notation réaliste","Glissement de notation","La partie et le tout","Solidarité du réel","La relation et ses termes","Cadre moteur","Chambre noire cérébrale","Abstraction et ontologie","Solidarité et équivalence","Calculabilité intégrale"]]]){
    assert.equal(await page.evaluate(w=>GLOSS_CONTEXT_AUTHORS[w],work),'Bergson');
    for(const name of names)assert.ok(await page.evaluate(([w,n])=>!!(GLOSS[n]&&GLOSS_CONTEXTS[n]?.[w]?.definition&&GLOSS_CONTEXTS[n][w].sources.includes('Bergson original')),[work,name]),name);
  }
  await bergsonCorpus.locator('[data-a1-bergson-original="3"] > summary').click();
  for(const entry of await bergsonCorpus.locator('[data-a1-bergson-essay-chapter]').all()){
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir/);
    assert.match(await entry.innerText(),/Assimiler/);
    assert.match(await entry.innerText(),/Approfondir/);
    assert.ok(await entry.getByRole('link',{name:'Lire le chapitre · Alcan, 1908'}).isVisible());
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.equal(await page.locator('[data-a1-bergson-dr-time]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-dr-unit]').count(),14);
  assert.equal(await page.locator('[data-a1-bergson-dr-idea]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-dr-idea-unit]').count(),16);
  assert.equal(await page.locator('[data-a1-bergson-cinema-one]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-cinema-one-unit]').count(),21);
  assert.equal(await page.locator('[data-a1-bergson-cinema-two]').count(),1);
  assert.equal(await page.locator('[data-a1-bergson-cinema-two-unit]').count(),24);
  await page.evaluate(()=>go('work-bergson'));
  await page.locator('#a1-lock-work-bergson').waitFor();
  assert.equal(await page.locator('[data-a1-bergson-work]').count(),7);
  assert.equal(await page.locator('[data-a1-bergson-crossings="work"] [data-a1-bergson-crossing]').count(),8);
  assert.equal(await page.locator('[data-a1-bergson-crossings="work"] [data-a1-bergson-crossing-source]').count(),4);
  const deleuzeOne=page.locator('[data-a1-bergson-deleuze-one]');
  assert.equal(await deleuzeOne.count(),1);
  const oneGuide=deleuzeOne.locator('[data-a1-bergson-deleuze-one-guide]');
  await oneGuide.locator(':scope > summary').click();
  assert.equal(await oneGuide.locator('[data-a1-bergson-deleuze-one-rule]').count(),5);
  assert.equal(await oneGuide.locator('[data-a1-bergson-deleuze-one-problem]').count(),3);
  assert.equal(await oneGuide.locator('[data-a1-bergson-deleuze-one-case]').count(),4);
  assert.equal(await oneGuide.locator('[data-a1-bergson-deleuze-one-limit]').count(),4);
  assert.equal(await oneGuide.locator('[data-a1-bergson-deleuze-one-unit]').count(),16);
  assert.equal(await oneGuide.locator('[data-a1-bergson-deleuze-one-lab]').count(),6);
  const oneCritical=oneGuide.locator('[data-a1-bergson-deleuze-one-unit="D.I.14"]');
  await oneCritical.locator(':scope > summary').click();
  assert.match(await oneCritical.innerText(),/n’établit pas à elle seule une certitude/);
  const oneLab=oneGuide.locator('[data-a1-bergson-deleuze-one-lab]').nth(1);
  await oneLab.locator(':scope > summary').click();
  await oneLab.locator('details > summary').click();
  assert.match(await oneLab.innerText(),/origine négative/);
  assert.ok(await deleuzeOne.getByRole('link',{name:'Bergson · tournant de l’expérience, MM IV p. 204',exact:true}).isVisible());
  for(const name of ["Intuition","Durée","Différence de nature","Possible","Multiplicité","Souvenir pur"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Le Bergsonisme I, traduction'),name),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await oneGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  const deleuzeTwo=page.locator('[data-a1-bergson-deleuze-two]');
  assert.equal(await deleuzeTwo.count(),1);
  const twoGuide=deleuzeTwo.locator('[data-a1-bergson-deleuze-two-guide]');
  await twoGuide.locator(':scope > summary').click();
  assert.equal(await twoGuide.locator('[data-a1-bergson-deleuze-two-contrast]').count(),5);
  assert.equal(await twoGuide.locator('[data-a1-bergson-deleuze-two-riemann]').count(),5);
  assert.equal(await twoGuide.locator('[data-a1-bergson-deleuze-two-quality]').count(),3);
  assert.equal(await twoGuide.locator('[data-a1-bergson-deleuze-two-transition]').count(),4);
  assert.equal(await twoGuide.locator('[data-a1-bergson-deleuze-two-unit]').count(),14);
  assert.equal(await twoGuide.locator('[data-a1-bergson-deleuze-two-lab]').count(),6);
  const twoCritical=twoGuide.locator('[data-a1-bergson-deleuze-two-unit="D.II.5"]');
  await twoCritical.locator(':scope > summary').click();
  assert.match(await twoCritical.innerText(),/continu mathématique n’est pas identique à la durée/);
  const twoLab=twoGuide.locator('[data-a1-bergson-deleuze-two-lab]').nth(2);
  await twoLab.locator(':scope > summary').click();
  await twoLab.locator('details > summary').click();
  assert.match(await twoLab.innerText(),/pas une identité mathématique/);
  assert.ok(await deleuzeTwo.getByRole('link',{name:'Riemann · leçon de 1854, A § I et C § III',exact:true}).isVisible());
  for(const name of ["Durée","Multiplicité","Différence de nature","Virtuel","Actualisation","Possible"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Le Bergsonisme II, traduction'),name),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await twoGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  // V10.204 — Cinéma 2, commentaries III/V and crystal IV.
  const cinemaTwo=page.locator('[data-a1-bergson-cinema-two]');
  assert.equal(await cinemaTwo.count(),1);
  const cinemaTwoGuide=cinemaTwo.locator('[data-a1-bergson-cinema-two-guide]');
  await cinemaTwoGuide.locator(':scope > summary').click();
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-map]').count(),4);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-circuit]').count(),5);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-aspect]').count(),3);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-state]').count(),4);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-chronosign]').count(),2);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-crossing]').count(),4);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-unit]').count(),24);
  assert.equal(await cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-lab]').count(),8);
  const cinemaTwoCritical=cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-unit="C2.V.3"]');
  await cinemaTwoCritical.locator(':scope > summary').click();
  assert.match(await cinemaTwoCritical.innerText(),/Ne pas attribuer directement cette seconde figure/);
  const cinemaTwoLab=cinemaTwoGuide.locator('[data-a1-bergson-cinema-two-lab]').nth(4);
  await cinemaTwoLab.locator(':scope > summary').click();
  await cinemaTwoLab.locator('details > summary').click();
  assert.match(await cinemaTwoLab.innerText(),/Le seul objet miroir ne suffit pas/);
  assert.ok(await cinemaTwo.getByRole('link',{name:'Deleuze · Cinéma 2, Minuit 1985, table des matières',exact:true}).isVisible());
  assert.ok(await cinemaTwo.getByRole('link',{name:'Bergson · Matière et mémoire II',exact:true}).isVisible());
  for(const [work,name] of [["Matière et mémoire","Reconnaissance"],["Matière et mémoire","Souvenir pur"],["Matière et mémoire","Cône"],["Matière et mémoire","Image-souvenir"],["L’Énergie spirituelle","Souvenir du présent"],["Le Bergsonisme","Durée"],["Le Bergsonisme","Souvenir pur"],["Le Bergsonisme","Virtuel"],["Le Bergsonisme","Image-souvenir"],["Le Bergsonisme","Cône"]]){
    assert.ok(await page.evaluate(([w,n])=>!!GLOSS_CONTEXTS[n]?.[w]?.sources?.includes('Cinéma 2, Minuit 1985'),[work,name]),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await cinemaTwoGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  // V10.203 — Two explicitly Bergsonian commentaries in Cinéma 1.
  const cinemaOne=page.locator('[data-a1-bergson-cinema-one]');
  assert.equal(await cinemaOne.count(),1);
  const cinemaOneGuide=cinemaOne.locator('[data-a1-bergson-cinema-one-guide]');
  await cinemaOneGuide.locator(':scope > summary').click();
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-thesis]').count(),3);
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-levels]').count(),3);
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-interval]').count(),3);
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-variety]').count(),3);
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-crossing]').count(),4);
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-unit]').count(),21);
  assert.equal(await cinemaOneGuide.locator('[data-a1-bergson-cinema-one-lab]').count(),7);
  const cinemaOneCritical=cinemaOneGuide.locator('[data-a1-bergson-cinema-one-unit="C1.IV.11"]');
  await cinemaOneCritical.locator(':scope > summary').click();
  assert.match(await cinemaOneCritical.innerText(),/ne suffit pas à définir l’image-temps directe/);
  const cinemaOneLab=cinemaOneGuide.locator('[data-a1-bergson-cinema-one-lab]').nth(5);
  await cinemaOneLab.locator(':scope > summary').click();
  await cinemaOneLab.locator('details > summary').click();
  assert.match(await cinemaOneLab.innerText(),/le gros plan est un procédé/);
  assert.ok(await cinemaOne.getByRole('link',{name:'Deleuze · Cinéma 1, Minuit 1983, table des matières',exact:true}).isVisible());
  assert.ok(await cinemaOne.getByRole('link',{name:'Bergson · Matière et mémoire I',exact:true}).isVisible());
  for(const [work,name] of [["Le Bergsonisme","Durée"],["Le Bergsonisme","Différence de nature"],["Le Bergsonisme","Image-souvenir"],["Le Bergsonisme","Virtuel"],["Matière et mémoire","Image"],["Matière et mémoire","Perception pure"],["Matière et mémoire","Centre d’indétermination"],["L’Évolution créatrice","Mécanisme cinématographique"]]){
    assert.ok(await page.evaluate(([w,n])=>!!GLOSS_CONTEXTS[n]?.[w]?.sources?.includes('Cinéma 1, Minuit 1983'),[work,name]),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await cinemaOneGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  // V10.202 — Bergson and DR IV, distinct from DR II and Le Bergsonisme.
  const drIdea=page.locator('[data-a1-bergson-dr-idea]');
  assert.equal(await drIdea.count(),1);
  const drIdeaGuide=drIdea.locator('[data-a1-bergson-dr-idea-guide]');
  await drIdeaGuide.locator(':scope > summary').click();
  assert.equal(await drIdeaGuide.locator('[data-a1-bergson-dr-idea-conditions]').count(),3);
  assert.equal(await drIdeaGuide.locator('[data-a1-bergson-dr-idea-operations]').count(),3);
  assert.equal(await drIdeaGuide.locator('[data-a1-bergson-dr-idea-contrast]').count(),4);
  assert.equal(await drIdeaGuide.locator('[data-a1-bergson-dr-idea-corpus]').count(),4);
  assert.equal(await drIdeaGuide.locator('[data-a1-bergson-dr-idea-unit]').count(),16);
  assert.equal(await drIdeaGuide.locator('[data-a1-bergson-dr-idea-lab]').count(),6);
  const drIdeaCritical=drIdeaGuide.locator('[data-a1-bergson-dr-idea-unit="DR.IV.14"]');
  await drIdeaCritical.locator(':scope > summary').click();
  assert.match(await drIdeaCritical.innerText(),/cette unification est l’interprétation explicite de Deleuze/);
  const drIdeaLab=drIdeaGuide.locator('[data-a1-bergson-dr-idea-lab]').nth(4);
  await drIdeaLab.locator(':scope > summary').click();
  await drIdeaLab.locator('details > summary').click();
  assert.match(await drIdeaLab.innerText(),/explication biologique requiert/);
  assert.ok(await drIdea.getByRole('link',{name:'Deleuze · DR IV, texte français OCR',exact:true}).isVisible());
  assert.ok(await drIdea.getByRole('link',{name:'Repère biologique · évolution de la vision',exact:true}).isVisible());
  for(const name of ["Multiplicité","Virtuel","Actualisation","Possible","Différence de nature","Cône","Élan vital"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Différence et répétition IV, PUF 1968'),name),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await drIdeaGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  // V10.201 — comparison DR II, separate from the five Bergsonisme panels.
  const drTime=page.locator('[data-a1-bergson-dr-time]');
  assert.equal(await drTime.count(),1);
  const drTimeGuide=drTime.locator('[data-a1-bergson-dr-guide]');
  await drTimeGuide.locator(':scope > summary').click();
  assert.equal(await drTimeGuide.locator('[data-a1-bergson-dr-synthesis]').count(),3);
  assert.equal(await drTimeGuide.locator('[data-a1-bergson-dr-paradox]').count(),4);
  assert.equal(await drTimeGuide.locator('[data-a1-bergson-dr-contraction]').count(),3);
  assert.equal(await drTimeGuide.locator('[data-a1-bergson-dr-crossing]').count(),4);
  assert.equal(await drTimeGuide.locator('[data-a1-bergson-dr-unit]').count(),14);
  assert.equal(await drTimeGuide.locator('[data-a1-bergson-dr-lab]').count(),5);
  const drTimeCritical=drTimeGuide.locator('[data-a1-bergson-dr-unit="DR.II.7"]');
  await drTimeCritical.locator(':scope > summary').click();
  assert.match(await drTimeCritical.innerText(),/n'est pas un événement très ancien/);
  const drTimeLab=drTimeGuide.locator('[data-a1-bergson-dr-lab]').nth(2);
  await drTimeLab.locator(':scope > summary').click();
  await drTimeLab.locator('details > summary').click();
  assert.match(await drTimeLab.innerText(),/deux critères indépendants/);
  assert.ok(await drTime.getByRole('link',{name:'Deleuze · les paradoxes, p. 111–112',exact:true}).isVisible());
  for(const name of ["Souvenir pur","Cône","Contraction / détente","Durée","Virtuel","Image-souvenir"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Différence et répétition II, PUF 1968'),name),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await drTimeGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  const deleuzeThree=page.locator('[data-a1-bergson-deleuze-three]');
  assert.equal(await deleuzeThree.count(),1);
  const comparisonNav=page.locator('[data-a1-bergson-deleuze-nav]');
  assert.equal(await comparisonNav.locator('button').count(),5);
  for(const name of ["one","two","three","four","five"]){
    assert.equal(await page.locator('[data-a1-bergson-deleuze-'+name+']').count(),1,name);
  }
  await comparisonNav.getByRole('button',{name:'III · Mémoire',exact:true}).click();
  await page.waitForFunction(()=>{const el=document.querySelector('[data-a1-bergson-deleuze-three]');const r=el?.getBoundingClientRect();return r&&r.top<innerHeight&&r.bottom>0});
  const threeGuide=deleuzeThree.locator('[data-a1-bergson-deleuze-three-guide]');
  await threeGuide.locator(':scope > summary').click();
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-paradox]').count(),4);
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-subjectivity]').count(),5);
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-contraction]').count(),3);
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-actualisation]').count(),5);
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-distinction]').count(),4);
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-unit]').count(),20);
  assert.equal(await threeGuide.locator('[data-a1-bergson-deleuze-three-lab]').count(),7);
  const threeCritical=threeGuide.locator('[data-a1-bergson-deleuze-three-unit="D.III.9"]');
  await threeCritical.locator(':scope > summary').click();
  assert.match(await threeCritical.innerText(),/ni des périodes chronologiques séparées ni des emplacements anatomiques/);
  const threeLab=threeGuide.locator('[data-a1-bergson-deleuze-three-lab]').nth(5);
  await threeLab.locator(':scope > summary').click();
  await threeLab.locator('details > summary').click();
  assert.match(await threeLab.innerText(),/ne constitue pas une preuve expérimentale/);
  assert.ok(await deleuzeThree.getByRole('link',{name:'Bergson · Matière et mémoire III',exact:true}).isVisible());
  assert.ok(await threeGuide.getByRole('link',{name:'Repère clinique · NIDCD, aphasie',exact:true}).isVisible());
  for(const name of ["Souvenir pur","Image-souvenir","Cône","Durée","Virtuel","Actualisation","Contraction / détente","Différence de nature"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Le Bergsonisme III, traduction'),name),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await threeGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  const deleuzeFour=page.locator('[data-a1-bergson-deleuze-four]');
  assert.equal(await deleuzeFour.count(),1);
  const deleuzeGuide=deleuzeFour.locator('[data-a1-bergson-deleuze-four-guide]');
  await deleuzeGuide.locator(':scope > summary').click();
  assert.equal(await deleuzeGuide.locator('[data-a1-bergson-deleuze-four-hypothesis]').count(),3);
  assert.equal(await deleuzeGuide.locator('[data-a1-bergson-deleuze-four-sim]').count(),4);
  assert.equal(await deleuzeGuide.locator('[data-a1-bergson-deleuze-four-level]').count(),6);
  assert.equal(await deleuzeGuide.locator('[data-a1-bergson-deleuze-four-note]').count(),4);
  assert.equal(await deleuzeGuide.locator('[data-a1-bergson-deleuze-four-unit]').count(),12);
  assert.equal(await deleuzeGuide.locator('[data-a1-bergson-deleuze-four-lab]').count(),5);
  const critical=deleuzeGuide.locator('[data-a1-bergson-deleuze-four-unit="D.IV.8"]');
  await critical.locator(':scope > summary').click();
  assert.match(await critical.innerText(),/temps propre expérimental/);
  assert.ok(await deleuzeGuide.getByRole('link',{name:'Lire la note 2 · PUF 1938',exact:true}).isVisible());
  const criticalLab=deleuzeGuide.locator('[data-a1-bergson-deleuze-four-lab]').nth(2);
  await criticalLab.locator(':scope > summary').click();
  await criticalLab.locator('details > summary').click();
  assert.match(await criticalLab.innerText(),/leurs temps propres comparés/);
  for(const name of ["Temps unique","Durée","Multiplicité","Virtuel","Contraction / détente","Différence de nature"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Tomlinson–Habberjam'),name),name);
  }
  await deleuzeGuide.locator(':scope > summary').click();
  const deleuzeFive=page.locator('[data-a1-bergson-deleuze-five]');
  assert.equal(await deleuzeFive.count(),1);
  const fiveGuide=deleuzeFive.locator('[data-a1-bergson-deleuze-five-guide]');
  await fiveGuide.locator(':scope > summary').click();
  for(const name of ["moment","contrast","divergence","ethics"]){
    assert.equal(await fiveGuide.locator('[data-a1-bergson-deleuze-five-'+name+']').count(),4,name);
  }
  assert.equal(await fiveGuide.locator('[data-a1-bergson-deleuze-five-unit]').count(),16);
  assert.equal(await fiveGuide.locator('[data-a1-bergson-deleuze-five-lab]').count(),6);
  const fiveCritical=fiveGuide.locator('[data-a1-bergson-deleuze-five-unit="D.V.6"]');
  await fiveCritical.locator(':scope > summary').click();
  assert.match(await fiveCritical.innerText(),/ni un menu de choix/);
  const fiveLab=fiveGuide.locator('[data-a1-bergson-deleuze-five-lab]').nth(3);
  await fiveLab.locator(':scope > summary').click();
  await fiveLab.locator('details > summary').click();
  assert.match(await fiveLab.innerText(),/ne prouve pas une force vitale/);
  assert.ok(await deleuzeFive.getByRole('link',{name:'Bergson · Le Possible et le réel',exact:true}).isVisible());
  assert.ok(await fiveGuide.getByRole('link',{name:'Repère biologique · évolution convergente et génomique',exact:true}).isVisible());
  for(const name of ["Virtuel","Actualisation","Possible","Élan vital","Émotion créatrice","Fonction fabulatrice","Différence de nature","Intuition"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.sources?.includes('Le Bergsonisme V, traduction'),name),name);
  }
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await fiveGuide.locator(':scope > summary').click();
  await page.setViewportSize({width:1280,height:900});
  assert.equal(await page.locator('#a1-lock-work-bergson tbody th,#a1-lock-work-bergson tbody td').count(),159);
  assert.equal(await page.locator('.a1-reading-stops button').count(),6);
  assert.equal(await page.locator('.a1kant-question').count(),6);
  assert.equal(await page.locator('.a1kant-question[open]').count(),0);
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-anchor],[data-a1-reading-target]')].every(b=>document.getElementById(b.dataset.a1Anchor||b.dataset.a1ReadingTarget))));
  await page.setViewportSize({width:390,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('.a1-reading-stops button').filter({hasText:'Vérifier ma compréhension'}).click();
  await page.locator('.a1kant-question summary').first().click();
  assert.ok(await page.locator('.a1kant-question p').first().isVisible());
  for(const name of ["Intuition","Durée","Virtuel","Souvenir pur","Image-souvenir","Cône","Temps unique","Actualisation","Élan vital","Émotion créatrice","Fonction fabulatrice","Multiplicité","Différence de nature","Possible","Contraction / détente"]){
    assert.ok(await page.evaluate(n=>!!GLOSS_CONTEXTS[n]?.['Le Bergsonisme']?.definition,name),name);
  }
  const workReader=page.locator('[data-a1-bergson-reader="work"]');
  assert.equal(await workReader.count(),1);
  assert.equal(await workReader.locator('[data-a1-bergson-reader-comparison] button').count(),5);
  assert.equal(await workReader.locator('[data-a1-bergson-reader-transformations] button').count(),4);
  assert.equal(await workReader.locator('[data-a1-bergson-gloss-term]').count(),46);
  const workGloss=workReader.locator('[data-a1-bergson-gloss-index]');
  await workGloss.locator(':scope > summary').click();
  await workGloss.locator('[data-a1-bergson-gloss-work] > summary').click();
  await workGloss.getByRole('button',{name:'Durée',exact:true}).click();
  await page.locator('#glossSearchInput').waitFor();
  assert.equal(await page.locator('#glossSearchInput').inputValue(),'Durée');
  for(const route of ["author-hume","author-kant","author-nietzsche","author-hegel","author-riemann","author-rossellini","author-ozu","author-welles","author-resnais","interlude-struct","work-es","work-kant","work-proust","work-dr","work-cinema","work-foucault","work-cc","work-qlp","route-transc-genesis","route-difference","route-image-thought","route-time","route-being-immanence","interlude-emp-rat","interlude-phenom","interlude-psy","interlude-french-theory","interlude-analytic","author-spinoza","author-leibniz","route-subject","route-history-becoming","interlude-prag"]){
    await page.evaluate(r=>go(r),route);
    const raccord=page.locator('[data-a1-bergson-return="'+route+'"]');
    await raccord.waitFor();
    assert.equal(await raccord.locator('button').count(),2,route);
    assert.ok((await raccord.locator('[data-a1-bergson-evidence]').innerText()).trim().length>40,route);
    if(route==='author-riemann')assert.ok(await raccord.locator('[data-a1-bergson-riemann-source]').isVisible());
    if(route==='work-cinema'){
      const cinemaPanel=page.locator('[data-a1-bergson-cinema-one]');
      assert.equal(await cinemaPanel.count(),1);
      assert.equal(await cinemaPanel.locator('[data-a1-bergson-cinema-one-unit]').count(),21);
      const cinemaTwoPanel=page.locator('[data-a1-bergson-cinema-two]');
      assert.equal(await cinemaTwoPanel.count(),1);
      assert.equal(await cinemaTwoPanel.locator('[data-a1-bergson-cinema-two-unit]').count(),24);
      assert.equal(await cinemaPanel.locator('table').count(),5);
      assert.ok(await cinemaPanel.getByRole('link',{name:'Bergson · L’Évolution créatrice IV',exact:true}).isVisible());
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    }
    if(route==='work-dr'){
      // V10.206 : plan publié distinct du LOCK, ouverture et renvois.
      const originalMap=page.locator('[data-a1-dr-original-map]');
      assert.equal(await originalMap.count(),1);
      assert.equal(await originalMap.locator('[data-a1-dr-chapter]').count(),8);
      assert.equal(await page.locator('#a1-lock-work-dr tbody tr').count(),9);
      const opening=page.locator('[data-a1-dr-opening]');
      assert.equal(await opening.count(),1);
      assert.equal(await opening.locator('[data-a1-dr-opening-unit]').count(),18);
      assert.equal(await opening.locator('[data-a1-dr-opening-lab]').count(),6);
      assert.equal(await opening.locator('table').count(),1);
      assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-dr-target]')].every(b=>!!document.querySelector(b.dataset.a1DrTarget))));
      await originalMap.locator('[data-a1-dr-chapter="1"] button').click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-intro');
      const sign=opening.locator('[data-a1-dr-opening-unit="Int.13"]');
      await sign.locator(':scope > summary').click();
      assert.match(await sign.innerText(),/nageur/);
      assert.equal(await sign.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page=39');
      const lab=opening.locator('[data-a1-dr-opening-lab="4"]');
      await lab.locator(':scope > summary').click();
      assert.match(await lab.innerText(),/Correction/);
      await opening.getByRole('button',{name:'Retour au plan du livre'}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-original-map');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      // V10.207 : lecture suivie I et raccords réciproques.
      const one=page.locator('[data-a1-dr-one]');
      assert.equal(await one.count(),1);
      assert.equal(await one.locator('[data-a1-dr-one-unit]').count(),29);
      assert.equal(await one.locator('[data-a1-dr-one-part]').count(),5);
      assert.equal(await one.locator('[data-a1-dr-one-lab]').count(),8);
      assert.equal(await one.locator('table').count(),5);
      assert.equal(await one.locator('[data-a1-dr-one-link]').count(),13);
      await originalMap.locator('[data-a1-dr-chapter="2"]').getByRole('button',{name:'Lire le chapitre',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-one');
      const uni=one.locator('[data-a1-dr-one-unit="8"]');
      await uni.locator(':scope > summary').click();
      assert.match(await uni.innerText(),/modalités/);
      assert.equal(await uni.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page=57');
      const oneLab=one.locator('[data-a1-dr-one-lab="3"]');
      await oneLab.locator(':scope > summary').click();
      assert.match(await oneLab.innerText(),/Correction/);
      await one.locator('[data-a1-dr-one-link="author-scot"] button').click();
      const scotBack=page.locator('[data-a1-dr-one-backlink="author-scot"]');
      await scotBack.waitFor();
      assert.match(await scotBack.innerText(),/57–58/);
      await scotBack.getByRole('button',{name:'Lire le chapitre I dans le dossier œuvre'}).click();
      await page.locator('[data-a1-dr-one]').waitFor();
      for(const path of ['author-aristote','author-spinoza','author-nietzsche','author-hegel','author-leibniz','author-kant','author-platon','author-heidegger','author-joyce','route-difference','route-being-immanence','interlude-phenom']){
        await page.evaluate(r=>go(r),path);
        const backlink=page.locator('[data-a1-dr-one-backlink="'+path+'"]');
        assert.equal(await backlink.count(),1);
        assert.ok(await backlink.getByRole('button',{name:'Lire le chapitre I dans le dossier œuvre'}).isVisible());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      await page.evaluate(()=>go('work-dr'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      // V10.208 : chapitre II complet dans son architecture, distingué de la confrontation Bergson.
      const two=page.locator('[data-a1-dr-two]');
      assert.equal(await two.count(),1);
      assert.equal(await two.locator('[data-a1-dr-two-unit]').count(),45);
      assert.equal(await two.locator('[data-a1-dr-two-part]').count(),6);
      assert.equal(await two.locator('[data-a1-dr-two-lab]').count(),11);
      assert.equal(await two.locator('table').count(),7);
      assert.equal(await two.locator('[data-a1-dr-two-link]').count(),29);
      assert.equal(await two.locator('[data-a1-dr-two-link-group]').count(),4);
      await two.locator('[data-a1-dr-two-link-group="author-"] > summary').click();
      assert.ok(await two.locator('[data-a1-dr-two-link="author-holderlin"] button').isVisible());
      await page.locator('[data-a1-dr-chapter="3"]').getByRole('button',{name:'Lire le chapitre',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-two');
      const past=two.locator('[data-a1-dr-two-unit="14"]');
      await past.locator(':scope > summary').click();
      assert.match(await past.innerText(),/contraction/);
      assert.equal(await past.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page=116');
      const labTwo=two.locator('[data-a1-dr-two-lab="10"]');
      await labTwo.locator(':scope > summary').click();
      assert.match(await labTwo.innerText(),/Correction/);
      await two.getByRole('button',{name:'Comparer Matière et mémoire et la seconde synthèse'}).click();
      assert.ok(await page.evaluate(()=>document.activeElement.hasAttribute('data-a1-bergson-dr-time')));
      // Les deux nouveaux contextes conservent les contextes historiques.
      assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS['Résonance']['Proust et les signes']&&!!GLOSS_CONTEXTS['Résonance']['Différence et répétition']&&!!GLOSS_CONTEXTS['Répétition-lien / répétition-gomme']['Présentation de Sacher-Masoch']&&!!GLOSS_CONTEXTS['Répétition-lien / répétition-gomme']['Différence et répétition']));
      for(const path of ["author-hume","author-tarde","author-bergson","author-proust","author-kant","author-nietzsche","author-marx","author-kierkegaard","author-peguy","author-freud","author-lacan","author-joyce","author-holderlin","author-beckett","author-blanchot","author-levi-strauss","author-platon","work-proust","work-es","work-bergson","work-nietzsche","work-kant","work-lds","route-time","route-subject","route-transc-genesis","route-difference","interlude-struct","interlude-psy"]){
        await page.evaluate(r=>go(r),path);
        const backlink=page.locator('[data-a1-dr-two-backlink="'+path+'"]');
        assert.equal(await backlink.count(),1);
        assert.ok(await backlink.getByRole('button',{name:'Lire le chapitre II dans le dossier œuvre'}).isVisible());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      await page.locator('[data-a1-dr-two-backlink="interlude-psy"] button').click();
      await page.locator('[data-a1-dr-two]').waitFor();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

      // V10.209 — huit postulats, lecture structurante, glossaire contextualisé et navigation réciproque.
      const three=page.locator('[data-a1-dr-three]');
      assert.equal(await three.count(),1);
      assert.equal(await three.locator('[data-a1-dr-three-unit]').count(),45);
      assert.equal(await three.locator('[data-a1-dr-three-part]').count(),8);
      assert.equal(await three.locator('[data-a1-dr-three-lab]').count(),11);
      assert.equal(await three.locator('table').count(),7);
      assert.equal(await three.locator('[data-a1-dr-three-link]').count(),30);
      assert.equal(await three.locator('[data-a1-dr-three-link-group]').count(),4);
      assert.equal(await three.locator('[data-a1-dr-three-term]').count(),12);
      await page.locator('[data-a1-dr-chapter="4"]').getByRole('button',{name:'Lire le chapitre',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-three');
      const encounter=three.locator('[data-a1-dr-three-unit="16"]');
      await encounter.locator(':scope > summary').click();
      assert.match(await encounter.innerText(),/contingent/);
      assert.equal(await encounter.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page=186');
      const learning=three.locator('[data-a1-dr-three-unit="42"]');
      await learning.locator(':scope > summary').click();
      assert.match(await learning.innerText(),/singularités/);
      const labThree=three.locator('[data-a1-dr-three-lab="9"]');
      await labThree.locator(':scope > summary').click();
      assert.match(await labThree.innerText(),/Correction/);
      assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS_CONTEXTS[n]?.['Différence et répétition']?.sources.includes('chap. III')),["Pensée forcée","Signe","Accord discordant","Para-sens","Distinct-obscur / clair-confus","Je fêlé","Idée-problème","Problème","Différence","Répétition","Intensité","Individuation","Multiplicité","Sens commun","Sens","Apprentissage","Exercice transcendant des facultés","Transcendantal","Non-sens","Image dogmatique de la pensée","Bon sens","Récognition","Bêtise"]),[]);
      assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS['Sens commun']['La philosophie critique de Kant']&&!!GLOSS_CONTEXTS['Apprentissage']['Proust et les signes']&&!!GLOSS_CONTEXTS['Sens']['Logique du sens']));
      await three.locator('[data-a1-dr-three-link-group="author-"] > summary').click();
      await three.locator('[data-a1-dr-three-link="author-artaud"] button').click();
      const artaudBack=page.locator('[data-a1-dr-three-backlink="author-artaud"]');
      await artaudBack.waitFor();
      assert.match(await artaudBack.innerText(),/191–192/);
      await artaudBack.getByRole('button',{name:'Lire le chapitre III dans le dossier œuvre'}).click();
      await page.locator('[data-a1-dr-three]').waitFor();
      for(const path of ["author-descartes","author-hegel","author-heidegger","author-nietzsche","author-kant","author-platon","author-bergson","author-artaud","author-spinoza","author-lucrece","author-schopenhauer","author-stoiciens","author-aristote","author-riemann","author-leibniz","author-lautman","work-nietzsche","work-kant","work-proust","work-lds","work-cc","work-qlp","route-image-thought","route-transc-genesis","route-difference","route-sense-event","route-subject","interlude-phenom","interlude-emp-rat","interlude-analytic"]){
        await page.evaluate(r=>go(r),path);
        const backlink=page.locator('[data-a1-dr-three-backlink="'+path+'"]');
        assert.equal(await backlink.count(),1);
        assert.ok(await backlink.getByRole('button',{name:'Lire le chapitre III dans le dossier œuvre'}).isVisible());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      await page.evaluate(()=>go('work-dr'));
      await page.locator('[data-a1-dr-three-term="Bêtise"] button').click();
      await page.locator('.glossary-item[data-name="betise"]').waitFor();
      assert.match(await page.locator('.glossary-item[data-name="betise"]').innerText(),/Différence et répétition/);
      await page.evaluate(()=>go('work-dr'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      // V10.210 — synthèse idéelle : huit mouvements, trois principes, dynamiques d’actualisation.
      const four=page.locator('[data-a1-dr-four]');
      assert.equal(await four.count(),1);
      assert.equal(await four.locator('[data-a1-dr-four-unit]').count(),43);
      assert.equal(await four.locator('[data-a1-dr-four-part]').count(),8);
      assert.equal(await four.locator('[data-a1-dr-four-lab]').count(),11);
      assert.equal(await four.locator('table').count(),7);
      assert.equal(await four.locator('[data-a1-dr-four-link]').count(),27);
      assert.equal(await four.locator('[data-a1-dr-four-link-group]').count(),4);
      assert.equal(await four.locator('[data-a1-dr-four-term]').count(),17);
      await page.locator('[data-a1-dr-chapter="5"]').getByRole('button',{name:'Lire le chapitre',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-four');
      const diffT=four.locator('[data-a1-dr-four-unit="34"]');
      await diffT.locator(':scope > summary').click();
      assert.match(await diffT.innerText(),/Différentiation : avec un t/);
      assert.equal(await diffT.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page=275');
      const diffC=four.locator('[data-a1-dr-four-unit="35"]');
      await diffC.locator(':scope > summary').click();
      assert.match(await diffC.innerText(),/Différenciation : avec un c/);
      await four.locator('[data-a1-dr-four-lab="10"] > summary').click();
      assert.match(await four.locator('[data-a1-dr-four-lab="10"]').innerText(),/Correction/);
      assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS_CONTEXTS[n]?.['Différence et répétition']?.sources.includes('chap. IV')),["Idée-problème","Problème","Multiplicité","Virtuel","Possible","Actualisation","Vice-diction","Distinct-obscur / clair-confus","Différence","Répétition","Individuation","Transcendantal","Différentiation / différenciation","Perplication","Dramatisation","Rapport différentiel","Singularité"]),[]);
      assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS['Actualisation']['Foucault']&&!!GLOSS_CONTEXTS['Multiplicité']['Le Bergsonisme']));
      await four.getByRole('button',{name:'Relire la confrontation Bergson : Idée et virtuel'}).click();
      assert.ok(await page.evaluate(()=>document.activeElement.matches('[data-a1-bergson-dr-idea]')));
      await four.locator('[data-a1-dr-four-link-group="author-"] > summary').click();
      await four.locator('[data-a1-dr-four-link="author-maimon"] button').click();
      const maimonBack=page.locator('[data-a1-dr-four-backlink="author-maimon"]');
      await maimonBack.waitFor();
      assert.match(await maimonBack.innerText(),/224–225/);
      await maimonBack.getByRole('button',{name:'Lire le chapitre IV dans le dossier œuvre'}).click();
      await page.locator('[data-a1-dr-four]').waitFor();
      for(const path of ["author-kant","author-maimon","author-leibniz","author-riemann","author-lautman","author-platon","author-hegel","author-bergson","author-nietzsche","author-marx","author-descartes","author-freud","author-peguy","work-bergson","work-kant","work-nietzsche","work-lds","work-qlp","route-transc-genesis","route-difference","route-being-immanence","route-image-thought","route-subject","route-sense-event","interlude-struct","interlude-emp-rat","interlude-analytic"]){
        await page.evaluate(r=>go(r),path);
        const backlink=page.locator('[data-a1-dr-four-backlink="'+path+'"]');
        assert.equal(await backlink.count(),1);
        assert.ok(await backlink.getByRole('button',{name:'Lire le chapitre IV dans le dossier œuvre'}).isVisible());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      await page.evaluate(()=>go('work-dr'));
      await page.locator('[data-a1-dr-four-term="Dramatisation"] button').click();
      await page.locator('.glossary-item[data-name="dramatisation"]').waitFor();
      assert.match(await page.locator('.glossary-item[data-name="dramatisation"]').innerText(),/Différence et répétition/);
      await page.evaluate(()=>go('work-dr'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      // V10.211 — intensité, individuation et actualisation ; préserver les chapitres antérieurs.
      const five=page.locator('[data-a1-dr-five]');
      assert.equal(await five.count(),1);
      assert.equal(await five.locator('[data-a1-dr-five-unit]').count(),44);
      assert.equal(await five.locator('[data-a1-dr-five-part]').count(),8);
      assert.equal(await five.locator('[data-a1-dr-five-lab]').count(),12);
      assert.equal(await five.locator('table').count(),7);
      assert.equal(await five.locator('[data-a1-dr-five-link]').count(),29);
      assert.equal(await five.locator('[data-a1-dr-five-link-group]').count(),4);
      assert.equal(await five.locator('[data-a1-dr-five-term]').count(),22);
      await page.locator('[data-a1-dr-chapter="6"]').getByRole('button',{name:'Lire le chapitre',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-five');
      const reasons=five.locator('[data-a1-dr-five-unit="33"]');
      await reasons.locator(':scope > summary').click();
      assert.match(await reasons.innerText(),/différentiation de l’Idée, individuation intensive, dramatisation spatio-temporelle et différenciation/);
      assert.equal(await reasons.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page=327');
      await five.locator('[data-a1-dr-five-unit="42"] > summary').click();
      assert.match(await five.locator('[data-a1-dr-five-unit="42"]').innerText(),/monde possible/);
      await five.locator('[data-a1-dr-five-lab="12"] > summary').click();
      assert.match(await five.locator('[data-a1-dr-five-lab="12"]').innerText(),/Correction/);
      assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS_CONTEXTS[n]?.['Différence et répétition']?.sources.includes('chap. V')),["Intensité","Spatium","Dispars","Individuation","Différentiation / différenciation","Perplication","Implication","Explication","Distinct-obscur / clair-confus","Éternel retour","Sens commun","Bon sens","Différence","Différence de nature","Différence de degré","Virtuel","Préindividuel","Disparation","Dramatisation","Autrui","Possible","Centres d’enveloppement"]),[]);
      assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS['Éternel retour']['Nietzsche et la philosophie']&&!!GLOSS_CONTEXTS['Virtuel']['Le Bergsonisme']));
      await five.getByRole('button',{name:'Relire le chapitre IV : Idée et virtuel'}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-four');
      await five.locator('[data-a1-dr-five-link-group="author-"] > summary').click();
      await five.locator('[data-a1-dr-five-link="author-simondon"] button').click();
      const simondonBack=page.locator('[data-a1-dr-five-backlink="author-simondon"]');
      await simondonBack.waitFor();
      assert.match(await simondonBack.innerText(),/316–322/);
      await simondonBack.getByRole('button',{name:'Lire le chapitre V dans le dossier œuvre'}).click();
      await page.locator('[data-a1-dr-five]').waitFor();
      for(const path of ["author-kant","author-bergson","author-nietzsche","author-simondon","author-leibniz","author-proust","author-tournier","author-freud","author-hegel","author-platon","author-klossowski","author-bacon","author-riemann","work-bergson","work-kant","work-nietzsche","work-proust","work-lds","work-bacon","work-pli","route-transc-genesis","route-subject","route-difference","route-time","route-being-immanence","route-sense-event","interlude-phenom","interlude-struct","interlude-psy"]){
        await page.evaluate(r=>go(r),path);
        const backlink=page.locator('[data-a1-dr-five-backlink="'+path+'"]');
        assert.equal(await backlink.count(),1);
        assert.ok(await backlink.getByRole('button',{name:'Lire le chapitre V dans le dossier œuvre'}).isVisible());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      await page.evaluate(()=>go('work-dr'));
      await page.locator('[data-a1-dr-five-term="Disparation"] button').click();
      await page.locator('.glossary-item[data-name="disparation"]').waitFor();
      assert.match(await page.locator('.glossary-item[data-name="disparation"]').innerText(),/Différence et répétition/);
      await page.evaluate(()=>go('work-dr'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      // V10.212 — Conclusion: carte de convergence, repères et raccords réciproques.
      {
      const concl=page.locator('[data-a1-dr-conclusion]');
      assert.equal(await concl.count(),1);
      for(const [suffix,number] of [['unit',52],['part',8],['lab',14],['link',31],['link-group',4],['term',24]]) assert.equal(await concl.locator('[data-a1-dr-conclusion-'+suffix+']').count(),number);
      assert.equal(await concl.locator('table').count(),9);
      await page.locator('[data-a1-dr-chapter="7"]').getByRole('button',{name:'Lire la conclusion',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-conclusion');
      for(const [unit,print,phrase] of [['43',376,'césure'],['48',385,'rétroactivement']]){
        const entry=concl.locator('[data-a1-dr-conclusion-unit="'+unit+'"]');
        await entry.locator(':scope > summary').click();
        assert.ok((await entry.innerText()).includes(phrase));
        assert.equal(await entry.locator('a').getAttribute('href'),'https://mlav.land/uploads/pdfs/books/DELEUZE-1968-DifferenceEtRepetition.pdf#page='+(Number(print)+4));
      }
      await concl.locator('[data-a1-dr-conclusion-lab="14"] > summary').click();
      assert.match(await concl.locator('[data-a1-dr-conclusion-lab="14"]').innerText(),/Correction/);
      assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS_CONTEXTS[n]?.['Différence et répétition']?.sources.includes('conclusion')),["Différence","Répétition","Représentation","Simulation","Simulacre","Univocité","Éternel retour","Idée-problème","Problème","Virtuel","Actuel","Actualisation","Intensité","Individuation","Différentiation / différenciation","Synthèse passive","Passé pur","Forme vide du temps","Je fêlé","Bon sens","Sens commun","Apprentissage","Fondement","Affirmation"]),[]);
      assert.ok(await page.evaluate(()=>!!GLOSS_CONTEXTS['Éternel retour']['Nietzsche et la philosophie']&&!!GLOSS_CONTEXTS['Virtuel']['Le Bergsonisme']));
      for(const id of ['one','two','three','four','five']){
        await concl.locator('button[data-a1-dr-target="#a1-dr-'+id+'"]').click();
        assert.equal(await page.evaluate(()=>document.activeElement.id),'a1-dr-'+id);
      }
      await concl.locator('[data-a1-dr-conclusion-link-group="author-"] > summary').click();
      await concl.locator('[data-a1-dr-conclusion-link="author-scot"] button').click();
      const scotConclusion=page.locator('[data-a1-dr-conclusion-backlink="author-scot"]');
      await scotConclusion.waitFor();
      assert.match(await scotConclusion.innerText(),/387–389/);
      await scotConclusion.getByRole('button',{name:'Lire la conclusion dans le dossier œuvre'}).click();
      await concl.waitFor();
      for(const path of ["author-platon","author-aristote","author-leibniz","author-hegel","author-scot","author-spinoza","author-nietzsche","author-kant","author-hume","author-bergson","author-freud","author-simondon","author-proust","author-joyce","work-nietzsche","work-kant","work-spinoza","work-bergson","work-es","work-proust","work-lds","route-difference","route-being-immanence","route-transc-genesis","route-time","route-image-thought","route-subject","route-sense-event","interlude-struct","interlude-psy","interlude-phenom"]){
        await page.evaluate(r=>go(r),path);
        const backlink=page.locator('[data-a1-dr-conclusion-backlink="'+path+'"]');
        assert.equal(await backlink.count(),1);
        assert.ok(await backlink.getByRole('button',{name:'Lire la conclusion dans le dossier œuvre'}).isVisible());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      await page.evaluate(()=>go('work-dr'));
      await concl.locator('[data-a1-dr-conclusion-term="Simulacre"] button').click();
      await page.locator('.glossary-item[data-name="simulacre"]').waitFor();
      assert.match(await page.locator('.glossary-item[data-name="simulacre"]').innerText(),/Différence et répétition/);
      await page.evaluate(()=>go('work-dr'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      // V10.213 : concordance de l’œuvre, retours ciblés, parcours du glossaire, plan mobile.
      {
        const network=page.locator('[data-a1-dr-network]');
        assert.equal(await network.count(),1);
        assert.equal(await network.locator('[data-a1-dr-network-group]').count(),4);
        assert.equal(await network.locator('[data-a1-dr-network-page]').count(),58);
        assert.equal(await network.locator('[data-a1-dr-dest]').count(),165);
        assert.equal(await page.locator('[data-a1-dr-opening-link]').count(),6);
        for(const p of ['author-kierkegaard','author-nietzsche','author-peguy','author-hegel','author-freud','route-difference']){
          await page.evaluate(r=>go(r),p);
          const back=page.locator('[data-a1-dr-opening-backlink="'+p+'"]');
          assert.equal(await back.count(),1);
          assert.equal(await back.getAttribute('id'),'a1-dr-back-opening-'+p);
        }
        await page.evaluate(()=>go('work-dr'));
        await network.locator('[data-a1-dr-network-group="author-"] > summary').click();
        const match=network.locator('[data-a1-dr-network-page="author-scot"]');
        assert.equal(await match.locator('button').count(),2);
        await match.getByRole('button',{name:'Conclusion · p. 387–389',exact:true}).click();
        await page.waitForFunction(()=>document.activeElement?.id==='a1-dr-back-conclusion-author-scot');
        await page.locator('[data-a1-dr-conclusion-backlink="author-scot"]').getByRole('button',{name:'Lire la conclusion dans le dossier œuvre'}).click();
        await page.waitForFunction(()=>document.activeElement?.id==='a1-dr-conclusion');
        await page.locator('[data-a1-dr-opening-link="author-kierkegaard"] button').click();
        await page.waitForFunction(()=>document.activeElement?.id==='a1-dr-back-opening-author-kierkegaard');
        await page.locator('[data-a1-dr-opening-backlink="author-kierkegaard"] button').click();
        await page.waitForFunction(()=>document.activeElement?.id==='a1-dr-intro');
        await page.evaluate(()=>go('glossary/'+encodeURIComponent('Différence')));
        const course=page.locator('[data-a1-dr-gloss-course="Différence"]');
        await course.waitFor();
        assert.equal(await course.locator('[data-a1-dr-gloss-part]').count(),6);
        assert.deepEqual(await course.locator('[data-a1-dr-gloss-part]').evaluateAll(nodes=>nodes.map(n=>n.dataset.a1DrGlossPart)),['opening','one','three','four','five','conclusion']);
        const stage=course.locator('[data-a1-dr-gloss-part="four"]');
        await stage.locator(':scope > summary').click();
        assert.match(await stage.innerText(),/261–268/);
        await stage.getByRole('button',{name:'Lire dans l’œuvre'}).click();
        await page.waitForFunction(()=>document.activeElement?.id==='a1-dr-four');
        const priorViewport=page.viewportSize();
        await page.setViewportSize({width:390,height:900});
        const plan=page.locator('.a1-dr-plan-table');
        assert.equal(await plan.evaluate(el=>getComputedStyle(el).display),'block');
        assert.equal(await plan.locator('tbody tr').count(),8);
        assert.ok(await plan.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
        await page.setViewportSize({width:1280,height:900});
        assert.equal(await plan.evaluate(el=>getComputedStyle(el).display),'table');
        if(priorViewport)await page.setViewportSize(priorViewport);
        assert.equal(await page.locator('[data-a1-dr-opening-unit],[data-a1-dr-one-unit],[data-a1-dr-two-unit],[data-a1-dr-three-unit],[data-a1-dr-four-unit],[data-a1-dr-five-unit],[data-a1-dr-conclusion-unit]').count(),276);
        assert.equal(await page.locator('[data-a1-dr-opening-lab],[data-a1-dr-one-lab],[data-a1-dr-two-lab],[data-a1-dr-three-lab],[data-a1-dr-four-lab],[data-a1-dr-five-lab],[data-a1-dr-conclusion-lab]').count(),73);
      }
      const drPanel=page.locator('[data-a1-bergson-dr-time]');
      assert.equal(await drPanel.count(),1);
      assert.equal(await drPanel.locator('[data-a1-bergson-dr-unit]').count(),14);
      const ideaPanel=page.locator('[data-a1-bergson-dr-idea]');
      assert.equal(await ideaPanel.count(),1);
      assert.equal(await ideaPanel.locator('[data-a1-bergson-dr-idea-unit]').count(),16);
      assert.ok(await ideaPanel.getByRole('link',{name:'Bergson · Le Possible et le réel',exact:true}).isVisible());
      assert.equal(await page.locator('[data-a1-bergson-dr-idea] table').count(),4);

      assert.ok(await drPanel.getByRole('link',{name:'Bergson · Matière et mémoire III',exact:true}).isVisible());
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    }
    assert.ok(await page.evaluate(r=>current().split('/')[0]===r,route));
  }
  // V10.214 : corrections du guide DR et ouverture du plan paginé de Logique du sens.
  {
    await page.evaluate(()=>go('work-dr'));
    const same=page.locator('.dr-depth-card').filter({hasText:'Les trois sens du « Même »'});
    await same.waitFor();
    assert.match(await same.innerText(),/Illusion :/);
    assert.match(await same.innerText(),/Erreur de la représentation :/);
    assert.match(await same.innerText(),/projetés rétrospectivement/);
    assert.match(await page.evaluate(()=>GLOSS_CONTEXTS['Passé pur']['Différence et répétition'].hook),/distinct d’un ancien présent/);
    assert.match(await page.evaluate(()=>GLOSS_CONTEXTS['Synthèse passive']['Différence et répétition'].hook),/synthèse du passé pur/);
    await page.evaluate(()=>go('work-lds'));
    const preface=page.locator('[data-a1-lds-preface]');
    await preface.waitFor();
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await preface.locator('[data-a1-lds-preface-unit]').count(),5);
    assert.equal(await preface.locator('[data-a1-lds-preface-lab]').count(),1);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-block]').count(),7);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('.lds-source-link').count(),44);
    const pages=[9,13,22,36,41,50,57,63,67,74,83,92,101,115,122,133,143,152,159,167,174,180,190,198,208,212,217,228,236,245,253,261,273,279];
    const published=await page.locator('[data-a1-lds-series]').evaluateAll(nodes=>nodes.map(el=>[+el.dataset.a1LdsSeries,+el.dataset.a1LdsPage,el.querySelector('a.lds-source-link').getAttribute('href')]));
    assert.deepEqual(published,pages.map((p,i)=>[i+1,p,'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page='+Math.floor(p/2)]));
    assert.deepEqual(await page.locator('[data-a1-lds-appendix]').evaluateAll(nodes=>nodes.map(e=>Number(e.dataset.a1LdsPage))),[292,307,325,350,373]);
    assert.match(await page.locator('[data-a1-lds-series="7"] h4').innerText(),/mots ésotériques/);
    assert.equal(await preface.locator('summary .auto-term-link').count(),0,'Les titres déroulants ne doivent pas contenir un second contrôle interactif');
    await preface.locator('[data-a1-lds-preface-unit="2"] > summary').click();
    assert.equal(await preface.locator('[data-a1-lds-preface-unit="2"]').evaluate(el=>el.open),true);
    assert.match(await preface.locator('[data-a1-lds-preface-unit="2"]').innerText(),/non-sens/);
    assert.equal(await preface.locator('[data-a1-lds-preface-unit="2"] a').getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=3');
    await preface.getByRole('button',{name:'Lire les premières séries'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-block-1');
    await preface.getByRole('button',{name:'Retrouver les appendices'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-appendices');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.215 : lecture approfondie des deux premières séries de LDS et réseau réciproque.
  {
    await page.evaluate(()=>go('work-lds'));
    const first=page.locator('[data-a1-lds-depth="1"]');
    const second=page.locator('[data-a1-lds-depth="2"]');
    await first.waitFor();
    const initialDepth=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"]');
    assert.equal(await first.locator('[data-a1-lds-depth-unit]').count(),8);
    assert.equal(await second.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await initialDepth.locator('[data-a1-lds-depth-lab]').count(),6);
    assert.equal(await initialDepth.locator('[data-a1-lds-depth-table]').count(),3);
    assert.equal(await initialDepth.locator('.lds-depth-source').count(),22);
    assert.equal(await initialDepth.locator('[data-a1-lds-related]').count(),15);
    assert.equal(await initialDepth.locator('[data-a1-lds-gloss]').count(),12);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="1"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-1');
    await first.locator('[data-a1-lds-depth-unit="1"] summary').click();
    assert.match(await first.locator('[data-a1-lds-depth-unit="1"]').innerText(),/température/);
    await second.locator('[data-a1-lds-depth-lab="1"] summary').click();
    assert.match(await second.locator('[data-a1-lds-depth-lab="1"]').innerText(),/deuxième fleur/);
    const links=await initialDepth.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    assert.equal(links.length,15);
    await second.locator('[data-a1-lds-related="author-stoiciens"] button').click();
    const back=page.locator('#a1-lds-back-2-author-stoiciens');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-2-author-stoiciens');
    assert.match(await page.locator('.main').innerText(),/temps, le lieu, le vide/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await second.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-2');
    // Vérifier les cibles réciproques de chacun des dossiers (sans évaluer l'interface au moyen d'un simple comptage).
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await second.waitFor();
    await second.locator('[data-a1-lds-gloss="Incorporels"]').click();
    const entry=page.locator('.glossary-item[data-name="incorporels"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/temps, le lieu et le vide/);
    await entry.getByRole('button',{name:'Lire la série 2',exact:true}).click();
    await second.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-2');
    assert.match(await page.evaluate(()=>GLOSS_CONTEXTS['Quasi-cause']['Logique du sens'].definition),/liaison causale des corps/);
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.216 — proposition et dualités : approfondissement cumulatif.
  {
    await page.evaluate(()=>go('work-lds'));
    const third=page.locator('[data-a1-lds-depth="3"]');
    const fourth=page.locator('[data-a1-lds-depth="4"]');
    const expanded=page.locator('[data-a1-lds-depth="3"],[data-a1-lds-depth="4"]');
    await third.waitFor();
    const firstFour=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"]');
    assert.equal(await third.locator('[data-a1-lds-depth-unit]').count(),19);
    assert.equal(await fourth.locator('[data-a1-lds-depth-unit]').count(),9);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),7);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),4);
    assert.equal(await expanded.locator('.lds-depth-source').count(),28);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),21);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),17);
    assert.equal(await firstFour.locator('[data-a1-lds-depth-unit]').count(),50);
    assert.equal(await firstFour.locator('[data-a1-lds-depth-lab]').count(),13);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="3"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-3');
    await third.locator('[data-a1-lds-depth-unit="9"] summary').click();
    assert.match(await third.locator('[data-a1-lds-depth-unit="9"]').innerText(),/règle d’inférence/);
    await fourth.locator('[data-a1-lds-depth-lab="2"] summary').click();
    assert.match(await fourth.locator('[data-a1-lds-depth-lab="2"]').innerText(),/terme sert à désigner/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await third.locator('[data-a1-lds-related="author-husserl"] button').click();
    const back=page.locator('#a1-lds-back-3-author-husserl');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-3-author-husserl');
    assert.match(await back.innerText(),/divergences d’interprétation/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await third.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-3');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await fourth.waitFor();
    await fourth.locator('[data-a1-lds-gloss="Désignation"]').click();
    const entry=page.locator('.glossary-item[data-name="designation"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/même terme peut cependant reprendre/);
    // Les nouveaux appendices peuvent enrichir la notion : vérifier les destinations historiques plutôt que leur nombre total.
    for(const n of [3,4,'A3']){
      assert.equal(await entry.locator('[data-a1-lds-dest="work-lds"][data-a1-lds-focus="a1-lds-depth-'+n+'"]').count(),1);
    }
    await entry.getByRole('button',{name:'Lire la série 4',exact:true}).click();
    await fourth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-4');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.217 — Les paradoxes du sens et la mise en séries.
  {
    await page.evaluate(()=>go('work-lds'));
    const fifth=page.locator('[data-a1-lds-depth="5"]');
    const sixth=page.locator('[data-a1-lds-depth="6"]');
    const expanded=page.locator('[data-a1-lds-depth="5"],[data-a1-lds-depth="6"]');
    const firstSix=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"]');
    await fifth.waitFor();
    assert.equal(await fifth.locator('[data-a1-lds-depth-unit]').count(),16);
    assert.equal(await sixth.locator('[data-a1-lds-depth-unit]').count(),16);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),32);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),21);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),19);
    assert.equal(await firstSix.locator('[data-a1-lds-depth-unit]').count(),82);
    assert.equal(await firstSix.locator('[data-a1-lds-depth-lab]').count(),23);
    assert.equal(await firstSix.locator('[data-a1-lds-depth-table]').count(),13);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="5"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-5');
    await fifth.locator('[data-a1-lds-depth-unit="10"] summary').click();
    assert.match(await fifth.locator('[data-a1-lds-depth-unit="10"]').innerText(),/logiquement équivalentes/);
    await sixth.locator('[data-a1-lds-depth-lab="2"] summary').click();
    assert.match(await sixth.locator('[data-a1-lds-depth-lab="2"]').innerText(),/Le ministre passe/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await sixth.locator('[data-a1-lds-related="author-lacan"] button').click();
    const back=page.locator('#a1-lds-back-6-author-lacan');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-6-author-lacan');
    assert.match(await back.innerText(),/circulation et de dissymétrie/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await sixth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-6');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await fifth.waitFor();
    await fifth.locator('[data-a1-lds-gloss="Objets impossibles"]').click();
    const entry=page.locator('.glossary-item[data-name="objets impossibles"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/Meinong/);
    await entry.getByRole('button',{name:'Lire la série 5',exact:true}).click();
    await fifth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-5');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.218 — Les mots ésotériques et les conditions de structure.
  {
    await page.evaluate(()=>go('work-lds'));
    const seventh=page.locator('[data-a1-lds-depth="7"]');
    const eighth=page.locator('[data-a1-lds-depth="8"]');
    const expanded=page.locator('[data-a1-lds-depth="7"],[data-a1-lds-depth="8"]');
    const firstEight=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"]');
    await seventh.waitFor();
    assert.equal(await seventh.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await eighth.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),8);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),5);
    assert.equal(await expanded.locator('.lds-depth-source').count(),28);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),18);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),18);
    assert.equal(await firstEight.locator('[data-a1-lds-depth-unit]').count(),110);
    assert.equal(await firstEight.locator('[data-a1-lds-depth-lab]').count(),31);
    assert.equal(await firstEight.locator('[data-a1-lds-depth-table]').count(),18);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="7"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-7');
    await seventh.locator('[data-a1-lds-depth-unit="12"] summary').click();
    assert.match(await seventh.locator('[data-a1-lds-depth-unit="12"]').innerText(),/Rilchiam/);
    await eighth.locator('[data-a1-lds-depth-lab="3"] summary').click();
    assert.match(await eighth.locator('[data-a1-lds-depth-lab="3"]').innerText(),/taquin/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await eighth.locator('[data-a1-lds-related="author-levi-strauss"] button').click();
    const back=page.locator('#a1-lds-back-8-author-levi-strauss');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-8-author-levi-strauss');
    assert.match(await back.innerText(),/dissymétrie symbolisation/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await eighth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-8');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await seventh.waitFor();
    await seventh.locator('[data-a1-lds-gloss="Mot-valise"]').click();
    const entry=page.locator('.glossary-item[data-name="mot-valise"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/directions de parcours concurrentes/);
    await entry.getByRole('button',{name:'Lire la série 7',exact:true}).click();
    await seventh.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-7');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.219 — Le problématique, le jeu idéal et les deux lectures du temps.
  {
    await page.evaluate(()=>go('work-lds'));
    const ninth=page.locator('[data-a1-lds-depth="9"]');
    const tenth=page.locator('[data-a1-lds-depth="10"]');
    const expanded=page.locator('[data-a1-lds-depth="9"],[data-a1-lds-depth="10"]');
    const firstTen=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"]');
    await ninth.waitFor();
    assert.equal(await ninth.locator('[data-a1-lds-depth-unit]').count(),18);
    assert.equal(await tenth.locator('[data-a1-lds-depth-unit]').count(),21);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),39);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),22);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),22);
    assert.equal(await firstTen.locator('[data-a1-lds-depth-unit]').count(),149);
    assert.equal(await firstTen.locator('[data-a1-lds-depth-lab]').count(),41);
    assert.equal(await firstTen.locator('[data-a1-lds-depth-table]').count(),24);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="9"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-9');
    await ninth.locator('[data-a1-lds-depth-unit="12"] summary').click();
    assert.match(await ninth.locator('[data-a1-lds-depth-unit="12"]').innerText(),/Lautman/);
    await tenth.locator('[data-a1-lds-depth-lab="3"] summary').click();
    assert.match(await tenth.locator('[data-a1-lds-depth-lab="3"]').innerText(),/Chronos/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await ninth.locator('[data-a1-lds-related="author-lautman"] button').click();
    const back=page.locator('#a1-lds-back-9-author-lautman');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-9-author-lautman');
    assert.match(await back.innerText(),/distinction de nature/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await ninth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-9');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await tenth.waitFor();
    await tenth.locator('[data-a1-lds-gloss="Lancer unique"]').click();
    const entry=page.locator('.glossary-item[data-name="lancer unique"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/formule probabiliste/);
    await entry.getByRole('button',{name:'Lire la série 10',exact:true}).click();
    await tenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-10');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.220 — Non-sens et paradoxe, distinction des régimes.
  {
    await page.evaluate(()=>go('work-lds'));
    const eleventh=page.locator('[data-a1-lds-depth="11"]');
    const twelfth=page.locator('[data-a1-lds-depth="12"]');
    const expanded=page.locator('[data-a1-lds-depth="11"],[data-a1-lds-depth="12"]');
    const firstTwelve=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"]');
    await eleventh.waitFor();
    assert.equal(await eleventh.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await twelfth.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),8);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),4);
    assert.equal(await expanded.locator('.lds-depth-source').count(),28);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),18);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),16);
    assert.equal(await firstTwelve.locator('[data-a1-lds-depth-unit]').count(),177);
    assert.equal(await firstTwelve.locator('[data-a1-lds-depth-lab]').count(),49);
    assert.equal(await firstTwelve.locator('[data-a1-lds-depth-table]').count(),28);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="11"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-11');
    await eleventh.locator('[data-a1-lds-depth-unit="5"] summary').click();
    assert.match(await eleventh.locator('[data-a1-lds-depth-unit="5"]').innerText(),/chaise est rouge/);
    await twelfth.locator('[data-a1-lds-depth-lab="2"] summary').click();
    assert.match(await twelfth.locator('[data-a1-lds-depth-lab="2"]').innerText(),/Reconnaître rapporte/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await eleventh.locator('[data-a1-lds-related="author-russell"] button').click();
    const back=page.locator('#a1-lds-back-11-author-russell');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-11-author-russell');
    assert.match(await back.innerText(),/théorie des types/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await eleventh.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-11');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await twelfth.waitFor();
    await twelfth.locator('[data-a1-lds-gloss="Organisation secondaire"]').click();
    const entry=page.locator('.glossary-item[data-name="organisation secondaire"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/exprimable et attribut/);
    await entry.getByRole('button',{name:'Lire la série 12',exact:true}).click();
    await twelfth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-12');
    assert.equal(await page.locator('[data-a1-lds-depth="12"] .lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=50');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.221 — Profondeur et double causalité.
  {
    await page.evaluate(()=>go('work-lds'));
    const thirteenth=page.locator('[data-a1-lds-depth="13"]');
    const fourteenth=page.locator('[data-a1-lds-depth="14"]');
    const expanded=page.locator('[data-a1-lds-depth="13"],[data-a1-lds-depth="14"]');
    const firstFourteen=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"]');
    await thirteenth.waitFor();
    assert.equal(await thirteenth.locator('[data-a1-lds-depth-unit]').count(),15);
    assert.equal(await fourteenth.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),8);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),5);
    assert.equal(await expanded.locator('.lds-depth-source').count(),29);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),18);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),16);
    assert.equal(await firstFourteen.locator('[data-a1-lds-depth-unit]').count(),206);
    assert.equal(await firstFourteen.locator('[data-a1-lds-depth-lab]').count(),57);
    assert.equal(await firstFourteen.locator('[data-a1-lds-depth-table]').count(),33);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="13"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-13');
    await thirteenth.locator('[data-a1-lds-depth-unit="1"] summary').click();
    assert.match(await thirteenth.locator('[data-a1-lds-depth-unit="1"]').innerText(),/ne constitue pas un diagnostic/);
    await fourteenth.locator('[data-a1-lds-depth-lab="2"] summary').click();
    assert.match(await fourteenth.locator('[data-a1-lds-depth-lab="2"]').innerText(),/Autonomie n'est pas indépendance matérielle/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await fourteenth.locator('[data-a1-lds-related="author-sartre"] button').click();
    const back=page.locator('#a1-lds-back-14-author-sartre');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-14-author-sartre');
    assert.match(await back.innerText(),/forme conscience/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await fourteenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-14');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await fourteenth.waitFor();
    await fourteenth.locator('[data-a1-lds-gloss="Impassibilité"]').click();
    const entry=page.locator('.glossary-item[data-name="impassibilite"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/puissance génétique/);
    await entry.getByRole('button',{name:'Lire la série 14',exact:true}).click();
    await fourteenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-14');
    assert.equal(await fourteenth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=60');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.222 — Singularités et deux niveaux de la genèse ontologique.
  {
    await page.evaluate(()=>go('work-lds'));
    const fifteenth=page.locator('[data-a1-lds-depth="15"]');
    const sixteenth=page.locator('[data-a1-lds-depth="16"]');
    const expanded=page.locator('[data-a1-lds-depth="15"],[data-a1-lds-depth="16"]');
    const firstSixteen=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"],[data-a1-lds-depth="15"],[data-a1-lds-depth="16"]');
    await fifteenth.waitFor();
    assert.equal(await fifteenth.locator('[data-a1-lds-depth-unit]').count(),16);
    assert.equal(await sixteenth.locator('[data-a1-lds-depth-unit]').count(),17);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),33);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),22);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),20);
    assert.equal(await firstSixteen.locator('[data-a1-lds-depth-unit]').count(),239);
    assert.equal(await firstSixteen.locator('[data-a1-lds-depth-lab]').count(),67);
    assert.equal(await firstSixteen.locator('[data-a1-lds-depth-table]').count(),39);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="15"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-15');
    await fifteenth.locator('[data-a1-lds-depth-unit="6"] summary').click();
    assert.match(await fifteenth.locator('[data-a1-lds-depth-unit="6"]').innerText(),/solution sursaturée/);
    await sixteenth.locator('[data-a1-lds-depth-lab="4"] summary').click();
    assert.match(await sixteenth.locator('[data-a1-lds-depth-lab="4"]').innerText(),/forme produite au deuxième niveau/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await fifteenth.locator('[data-a1-lds-related="author-simondon"] button').click();
    const back=page.locator('#a1-lds-back-15-author-simondon');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-15-author-simondon');
    assert.match(await back.innerText(),/dette précise/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await fifteenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-15');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await sixteenth.waitFor();
    await sixteenth.locator('[data-a1-lds-gloss="Signe ambigu"]').click();
    const entry=page.locator('.glossary-item[data-name="signe ambigu"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/se complètent différemment/);
    await entry.getByRole('button',{name:'Lire la série 16',exact:true}).click();
    await sixteenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-16');
    assert.equal(await sixteenth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=71');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.223 — Genèse logique et trois orientations ; correction de la fin de la série 16.
  {
    await page.evaluate(()=>go('work-lds'));
    const seventeenth=page.locator('[data-a1-lds-depth="17"]');
    const eighteenth=page.locator('[data-a1-lds-depth="18"]');
    const expanded=page.locator('[data-a1-lds-depth="17"],[data-a1-lds-depth="18"]');
    const firstEighteen=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"],[data-a1-lds-depth="15"],[data-a1-lds-depth="16"],[data-a1-lds-depth="17"],[data-a1-lds-depth="18"]');
    await seventeenth.waitFor();
    assert.equal(await seventeenth.locator('[data-a1-lds-depth-unit]').count(),18);
    assert.equal(await eighteenth.locator('[data-a1-lds-depth-unit]').count(),14);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),32);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),22);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),20);
    assert.equal(await firstEighteen.locator('[data-a1-lds-depth-unit]').count(),271);
    assert.equal(await firstEighteen.locator('[data-a1-lds-depth-lab]').count(),77);
    assert.equal(await firstEighteen.locator('[data-a1-lds-depth-table]').count(),45);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('[data-a1-lds-series="17"]').getAttribute('data-a1-lds-page'),'143');
    await page.locator('[data-a1-lds-series="17"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-17');
    await seventeenth.locator('[data-a1-lds-depth-unit="4"] summary').click();
    assert.match(await seventeenth.locator('[data-a1-lds-depth-unit="4"]').innerText(),/chaque rapport suppose aussi les autres/);
    await eighteenth.locator('[data-a1-lds-depth-lab="2"] summary').click();
    assert.match(await eighteenth.locator('[data-a1-lds-depth-lab="2"]').innerText(),/authenticité biographique/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await eighteenth.locator('[data-a1-lds-related="author-presocratiques"] button').click();
    const back=page.locator('#a1-lds-back-18-author-presocratiques');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-18-author-presocratiques');
    assert.match(await back.innerText(),/pluralité des doctrines/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await eighteenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-18');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await seventeenth.waitFor();
    await seventeenth.locator('[data-a1-lds-gloss="Résolubilité"]').click();
    const entry=page.locator('.glossary-item[data-name="resolubilite"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/forme du domaine dépend elle-même/);
    await entry.getByRole('button',{name:'Lire la série 17',exact:true}).click();
    await seventeenth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-17');
    assert.equal(await eighteenth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=79');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.224 — Humour et problème moral ; correction du repère de la série 21.
  {
    await page.evaluate(()=>go('work-lds'));
    const nineteenth=page.locator('[data-a1-lds-depth="19"]');
    const twentieth=page.locator('[data-a1-lds-depth="20"]');
    const expanded=page.locator('[data-a1-lds-depth="19"],[data-a1-lds-depth="20"]');
    const firstTwenty=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"],[data-a1-lds-depth="15"],[data-a1-lds-depth="16"],[data-a1-lds-depth="17"],[data-a1-lds-depth="18"],[data-a1-lds-depth="19"],[data-a1-lds-depth="20"]');
    await nineteenth.waitFor();
    assert.equal(await nineteenth.locator('[data-a1-lds-depth-unit]').count(),16);
    assert.equal(await twentieth.locator('[data-a1-lds-depth-unit]').count(),16);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),32);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),20);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),20);
    assert.equal(await firstTwenty.locator('[data-a1-lds-depth-unit]').count(),303);
    assert.equal(await firstTwenty.locator('[data-a1-lds-depth-lab]').count(),87);
    assert.equal(await firstTwenty.locator('[data-a1-lds-depth-table]').count(),51);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('[data-a1-lds-series="21"]').getAttribute('data-a1-lds-page'),'174');
    await page.locator('[data-a1-lds-series="19"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-19');
    await nineteenth.locator('[data-a1-lds-depth-unit="2"] summary').click();
    assert.match(await nineteenth.locator('[data-a1-lds-depth-unit="2"]').innerText(),/premier déplacement/);
    await twentieth.locator('[data-a1-lds-depth-lab="5"] summary').click();
    assert.match(await twentieth.locator('[data-a1-lds-depth-lab="5"]').innerText(),/ni un devoir d’approbation/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await twentieth.locator('[data-a1-lds-related="author-stoiciens"] button').click();
    const back=page.locator('#a1-lds-back-20-author-stoiciens');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-20-author-stoiciens');
    assert.match(await back.innerText(),/quasi-causalité/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await twentieth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-20');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await nineteenth.waitFor();
    await twentieth.locator('[data-a1-lds-gloss="Usage des représentations"]').click();
    const entry=page.locator('.glossary-item[data-name="usage des representations"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/impression, assentiment et rapport expressif/);
    await entry.getByRole('button',{name:'Lire la série 20',exact:true}).click();
    await twentieth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-20');
    assert.equal(await twentieth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=86');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.225 — Événement, contre-effectuation et fêlure.
  {
    await page.evaluate(()=>go('work-lds'));
    const twentyFirst=page.locator('[data-a1-lds-depth="21"]');
    const twentySecond=page.locator('[data-a1-lds-depth="22"]');
    const expanded=page.locator('[data-a1-lds-depth="21"],[data-a1-lds-depth="22"]');
    const firstTwentyTwo=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"],[data-a1-lds-depth="15"],[data-a1-lds-depth="16"],[data-a1-lds-depth="17"],[data-a1-lds-depth="18"],[data-a1-lds-depth="19"],[data-a1-lds-depth="20"],[data-a1-lds-depth="21"],[data-a1-lds-depth="22"]');
    await twentyFirst.waitFor();
    assert.equal(await twentyFirst.locator('[data-a1-lds-depth-unit]').count(),15);
    assert.equal(await twentySecond.locator('[data-a1-lds-depth-unit]').count(),20);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),35);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),23);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),20);
    assert.equal(await firstTwentyTwo.locator('[data-a1-lds-depth-unit]').count(),338);
    assert.equal(await firstTwentyTwo.locator('[data-a1-lds-depth-lab]').count(),97);
    assert.equal(await firstTwentyTwo.locator('[data-a1-lds-depth-table]').count(),57);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('[data-a1-lds-series="22"]').getAttribute('data-a1-lds-page'),'180');
    await page.locator('[data-a1-lds-series="21"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-21');
    await twentyFirst.locator('[data-a1-lds-depth-unit="2"] summary').click();
    assert.match(await twentyFirst.locator('[data-a1-lds-depth-unit="2"]').innerText(),/priorité est celle/);
    await twentySecond.locator('[data-a1-lds-depth-lab="5"] summary').click();
    assert.match(await twentySecond.locator('[data-a1-lds-depth-lab="5"]').innerText(),/ne requiert jamais de recréer/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await twentySecond.locator('[data-a1-lds-related="author-fitzgerald"] button').click();
    const back=page.locator('#a1-lds-back-22-author-fitzgerald');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-22-author-fitzgerald');
    assert.match(await back.innerText(),/fêlure silencieuse/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await twentySecond.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-22');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await twentyFirst.waitFor();
    await twentyFirst.locator('[data-a1-lds-gloss="Eventum tantum"]').click();
    const entry=page.locator('.glossary-item[data-name="eventum tantum"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/substance transcendante/);
    await entry.getByRole('button',{name:'Lire la série 21',exact:true}).click();
    await twentyFirst.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-21');
    assert.equal(await twentySecond.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=94');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.226 — Aïon, communication des événements et disjonction affirmative.
  {
    await page.evaluate(()=>go('work-lds'));
    const twentyThird=page.locator('[data-a1-lds-depth="23"]');
    const twentyFourth=page.locator('[data-a1-lds-depth="24"]');
    const expanded=page.locator('[data-a1-lds-depth="23"],[data-a1-lds-depth="24"]');
    const firstTwentyFour=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"],[data-a1-lds-depth="15"],[data-a1-lds-depth="16"],[data-a1-lds-depth="17"],[data-a1-lds-depth="18"],[data-a1-lds-depth="19"],[data-a1-lds-depth="20"],[data-a1-lds-depth="21"],[data-a1-lds-depth="22"],[data-a1-lds-depth="23"],[data-a1-lds-depth="24"]');
    await twentyThird.waitFor();
    assert.equal(await twentyThird.locator('[data-a1-lds-depth-unit]').count(),20);
    assert.equal(await twentyFourth.locator('[data-a1-lds-depth-unit]').count(),22);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),42);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),25);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),22);
    assert.equal(await firstTwentyFour.locator('[data-a1-lds-depth-unit]').count(),380);
    assert.equal(await firstTwentyFour.locator('[data-a1-lds-depth-lab]').count(),107);
    assert.equal(await firstTwentyFour.locator('[data-a1-lds-depth-table]').count(),63);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('[data-a1-lds-series="24"]').getAttribute('data-a1-lds-page'),'198');
    await page.locator('[data-a1-lds-series="23"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-23');
    await twentyThird.locator('[data-a1-lds-depth-unit="2"] summary').click();
    assert.match(await twentyThird.locator('[data-a1-lds-depth-unit="2"]').innerText(),/étendue variable/);
    await twentyFourth.locator('[data-a1-lds-depth-lab="5"] summary').click();
    assert.match(await twentyFourth.locator('[data-a1-lds-depth-lab="5"]').innerText(),/n'a pas pour principe/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await twentyFourth.locator('[data-a1-lds-related="author-klossowski"] button').click();
    const back=page.locator('#a1-lds-back-24-author-klossowski');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-24-author-klossowski');
    assert.match(await back.innerText(),/disjonction affirmative/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await twentyFourth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-24');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await twentyThird.waitFor();
    await twentyFourth.locator('[data-a1-lds-gloss="Compatibilité alogique"]').click();
    const entry=page.locator('.glossary-item[data-name="compatibilite alogique"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/traduction logique/);
    await entry.getByRole('button',{name:'Lire la série 24',exact:true}).click();
    await twentyFourth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-24');
    assert.equal(await twentyFourth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=103');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.227 — Univocité, événement et langage.
  {
    await page.evaluate(()=>go('work-lds'));
    const twentyFifth=page.locator('[data-a1-lds-depth="25"]');
    const twentySixth=page.locator('[data-a1-lds-depth="26"]');
    const expanded=page.locator('[data-a1-lds-depth="25"],[data-a1-lds-depth="26"]');
    const firstTwentySix=page.locator('[data-a1-lds-depth="1"],[data-a1-lds-depth="2"],[data-a1-lds-depth="3"],[data-a1-lds-depth="4"],[data-a1-lds-depth="5"],[data-a1-lds-depth="6"],[data-a1-lds-depth="7"],[data-a1-lds-depth="8"],[data-a1-lds-depth="9"],[data-a1-lds-depth="10"],[data-a1-lds-depth="11"],[data-a1-lds-depth="12"],[data-a1-lds-depth="13"],[data-a1-lds-depth="14"],[data-a1-lds-depth="15"],[data-a1-lds-depth="16"],[data-a1-lds-depth="17"],[data-a1-lds-depth="18"],[data-a1-lds-depth="19"],[data-a1-lds-depth="20"],[data-a1-lds-depth="21"],[data-a1-lds-depth="22"],[data-a1-lds-depth="23"],[data-a1-lds-depth="24"],[data-a1-lds-depth="25"],[data-a1-lds-depth="26"]');
    await twentyFifth.waitFor();
    assert.equal(await twentyFifth.locator('[data-a1-lds-depth-unit]').count(),17);
    assert.equal(await twentySixth.locator('[data-a1-lds-depth-unit]').count(),20);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),37);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),24);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),22);
    assert.equal(await firstTwentySix.locator('[data-a1-lds-depth-unit]').count(),417);
    assert.equal(await firstTwentySix.locator('[data-a1-lds-depth-lab]').count(),117);
    assert.equal(await firstTwentySix.locator('[data-a1-lds-depth-table]').count(),69);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('[data-a1-lds-series="26"]').getAttribute('data-a1-lds-page'),'212');
    await page.locator('[data-a1-lds-series="25"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-25');
    await twentyFifth.locator('[data-a1-lds-depth-unit="2"] summary').click();
    assert.match(await twentyFifth.locator('[data-a1-lds-depth-unit="2"]').innerText(),/monde donné/);
    await twentySixth.locator('[data-a1-lds-depth-lab="5"] summary').click();
    assert.match(await twentySixth.locator('[data-a1-lds-depth-lab="5"]').innerText(),/surface se produit effectivement/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await twentySixth.locator('[data-a1-lds-related="author-epicure"] button').click();
    const back=page.locator('#a1-lds-back-26-author-epicure');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-26-author-epicure');
    assert.match(await back.innerText(),/composition atomique/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await twentySixth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-26');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await twentyFifth.waitFor();
    await twentySixth.locator('[data-a1-lds-gloss="Pré-insistance"]').click();
    const entry=page.locator('.glossary-item[data-name="pre-insistance"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/ne préexiste pas comme chose/);
    await entry.getByRole('button',{name:'Lire la série 26',exact:true}).click();
    await twentySixth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-26');
    assert.equal(await twentySixth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=108');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.228 — Genèse dynamique : oralité et sexualité ; régression de la carte-mère longue.
  {
    await page.evaluate(()=>go('work-lds'));
    const twentySeventh=page.locator('[data-a1-lds-depth="27"]');
    const twentyEighth=page.locator('[data-a1-lds-depth="28"]');
    const expanded=page.locator('[data-a1-lds-depth="27"],[data-a1-lds-depth="28"]');
    await twentySeventh.waitFor();
    assert.equal(await twentySeventh.locator('[data-a1-lds-depth-unit]').count(),18);
    assert.equal(await twentyEighth.locator('[data-a1-lds-depth-unit]').count(),16);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),9);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),4);
    assert.equal(await expanded.locator('.lds-depth-source').count(),34);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),18);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),18);
    // Le cumul historique ne doit pas compter les séries ajoutées dans les versions ultérieures.
    const throughVersion=page.locator(Array.from({length:28},(_,i)=>'[data-a1-lds-depth="'+(i+1)+'"]').join(','));
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-unit]').count(),451);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-lab]').count(),126);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-table]').count(),73);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-work-lds');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#a1-lock-work-lds [data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))));
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="27"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-27');
    await twentySeventh.locator('[data-a1-lds-depth-unit="1"] summary').click();
    assert.match(await twentySeventh.locator('[data-a1-lds-depth-unit="1"]').innerText(),/Ne pas supposer déjà la surface/);
    await twentyEighth.locator('[data-a1-lds-depth-lab="3"] summary').click();
    assert.match(await twentyEighth.locator('[data-a1-lds-depth-lab="3"]').innerText(),/surface métaphysique/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await twentyEighth.locator('[data-a1-lds-related="author-simondon"] button').click();
    const back=page.locator('#a1-lds-back-28-author-simondon');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-28-author-simondon');
    assert.match(await back.innerText(),/membrane/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await twentyEighth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-28');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await twentySeventh.waitFor();
    await twentyEighth.locator('[data-a1-lds-gloss="Raccordement"]').click();
    const entry=page.locator('.glossary-item[data-name="raccordement"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/raccord local ou distant/i);
    await entry.getByRole('button',{name:'Lire la série 28',exact:true}).click();
    await twentyEighth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-28');
    assert.equal(await twentyEighth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=117');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.229 — Deux surfaces et trois caractères du phantasme.
  {
    await page.evaluate(()=>go('work-lds'));
    const twentyNinth=page.locator('[data-a1-lds-depth="29"]');
    const thirtieth=page.locator('[data-a1-lds-depth="30"]');
    const expanded=page.locator('[data-a1-lds-depth="29"],[data-a1-lds-depth="30"]');
    await twentyNinth.waitFor();
    assert.equal(await twentyNinth.locator('[data-a1-lds-depth-unit]').count(),21);
    assert.equal(await thirtieth.locator('[data-a1-lds-depth-unit]').count(),23);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),12);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),44);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),25);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),23);
    // Le cumul historique ne doit pas compter les séries ajoutées dans les versions ultérieures.
    const throughVersion=page.locator(Array.from({length:30},(_,i)=>'[data-a1-lds-depth="'+(i+1)+'"]').join(','));
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-unit]').count(),495);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-lab]').count(),138);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-table]').count(),79);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-work-lds');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#a1-lock-work-lds [data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))));
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="29"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-29');
    await twentyNinth.locator('[data-a1-lds-depth-unit="15"] summary').click();
    assert.match(await twentyNinth.locator('[data-a1-lds-depth-unit="15"]').innerText(),/deux régimes/);
    await thirtieth.locator('[data-a1-lds-depth-lab="5"] summary').click();
    assert.match(await thirtieth.locator('[data-a1-lds-depth-lab="5"]').innerText(),/événement incorporel/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await thirtieth.locator('[data-a1-lds-related="author-benveniste"] button').click();
    const back=page.locator('#a1-lds-back-30-author-benveniste');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-30-author-benveniste');
    assert.match(await back.innerText(),/opérations paradoxales/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await thirtieth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-30');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await twentyNinth.waitFor();
    await twentyNinth.locator('[data-a1-lds-gloss="Double écran"]').click();
    const entry=page.locator('.glossary-item[data-name="double ecran"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/deux ordres/);
    await entry.getByRole('button',{name:'Lire la série 29',exact:true}).click();
    await twentyNinth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-29');
    assert.equal(await thirtieth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=126');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.230 — Genèse de la pensée et synthèses sérielles.
  {
    await page.evaluate(()=>go('work-lds'));
    const thirtyFirst=page.locator('[data-a1-lds-depth="31"]');
    const thirtySecond=page.locator('[data-a1-lds-depth="32"]');
    const expanded=page.locator('[data-a1-lds-depth="31"],[data-a1-lds-depth="32"]');
    await thirtyFirst.waitFor();
    assert.equal(await thirtyFirst.locator('[data-a1-lds-depth-unit]').count(),19);
    assert.equal(await thirtySecond.locator('[data-a1-lds-depth-unit]').count(),30);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),11);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await expanded.locator('.lds-depth-source').count(),49);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),29);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),26);
    // Le cumul historique ne doit pas compter les séries ajoutées dans les versions ultérieures.
    const throughVersion=page.locator(Array.from({length:32},(_,i)=>'[data-a1-lds-depth="'+(i+1)+'"]').join(','));
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-unit]').count(),544);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-lab]').count(),149);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-table]').count(),85);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-work-lds');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#a1-lock-work-lds [data-a1-anchor]')].every(b=>document.getElementById(b.dataset.a1Anchor))));
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="31"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-31');
    await thirtyFirst.locator('[data-a1-lds-depth-unit="12"] summary').click();
    assert.match(await thirtyFirst.locator('[data-a1-lds-depth-unit="12"]').innerText(),/surface métaphysique/);
    await thirtySecond.locator('[data-a1-lds-depth-lab="3"] summary').click();
    assert.match(await thirtySecond.locator('[data-a1-lds-depth-lab="3"]').innerText(),/différences et des décalages/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await thirtyFirst.locator('[data-a1-lds-related="author-simondon"] button').click();
    const back=page.locator('#a1-lds-back-31-author-simondon');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-31-author-simondon');
    assert.match(await back.innerText(),/cortex/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await thirtyFirst.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-31');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await thirtyFirst.waitFor();
    await thirtySecond.locator('[data-a1-lds-gloss="Co-sens"]').click();
    const entry=page.locator('.glossary-item[data-name="co-sens"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/ne réduit pas toute pensée/);
    await entry.getByRole('button',{name:'Lire la série 32',exact:true}).click();
    await thirtySecond.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-32');
    assert.equal(await thirtySecond.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=136');
    assert.equal(await page.locator('[data-a1-lds-series="33"]').getAttribute('data-a1-lds-page'),'273');
    assert.equal(await page.locator('[data-a1-lds-series="33"] a.lds-source-link').getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=136');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.231 — Les deux dernières séries et la fin de la genèse dynamique.
  {
    await page.evaluate(()=>go('work-lds'));
    const thirtyThird=page.locator('[data-a1-lds-depth="33"]');
    const thirtyFourth=page.locator('[data-a1-lds-depth="34"]');
    const expanded=page.locator('[data-a1-lds-depth="33"],[data-a1-lds-depth="34"]');
    await thirtyThird.waitFor();
    assert.equal(await thirtyThird.locator('[data-a1-lds-depth-unit]').count(),18);
    assert.equal(await thirtyFourth.locator('[data-a1-lds-depth-unit]').count(),29);
    assert.equal(await expanded.locator('[data-a1-lds-depth-lab]').count(),13);
    assert.equal(await expanded.locator('[data-a1-lds-depth-table]').count(),8);
    assert.equal(await expanded.locator('.lds-depth-source').count(),47);
    assert.equal(await expanded.locator('[data-a1-lds-related]').count(),27);
    assert.equal(await expanded.locator('[data-a1-lds-gloss]').count(),28);
    const throughVersion=page.locator(Array.from({length:34},(_,i)=>'[data-a1-lds-depth="'+(i+1)+'"]').join(','));
    assert.equal(await throughVersion.count(),34);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-unit]').count(),591);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-lab]').count(),162);
    assert.equal(await throughVersion.locator('[data-a1-lds-depth-table]').count(),93);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-work-lds');
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    await page.locator('[data-a1-lds-series="33"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-33');
    await thirtyThird.locator('[data-a1-lds-depth-unit="13"] summary').click();
    assert.match(await thirtyThird.locator('[data-a1-lds-depth-unit="13"]').innerText(),/seul cas personnel/);
    await thirtyFourth.locator('[data-a1-lds-depth-unit="10"] summary').click();
    assert.match(await thirtyFourth.locator('[data-a1-lds-depth-unit="10"]').innerText(),/genèse statique/);
    await thirtyFourth.locator('[data-a1-lds-depth-lab="6"] summary').click();
    assert.match(await thirtyFourth.locator('[data-a1-lds-depth-lab="6"]').innerText(),/une seule définition/);
    const links=await expanded.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await thirtyFourth.locator('[data-a1-lds-related="author-lacan"] button').click();
    const back=page.locator('#a1-lds-back-34-author-lacan');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-34-author-lacan');
    assert.match(await back.innerText(),/monosémie/);
    await back.getByRole('button',{name:'Lire la série dans le dossier œuvre'}).click();
    await thirtyFourth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-34');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await thirtyFourth.waitFor();
    await thirtyFourth.locator('[data-a1-lds-gloss="Ordonnance tertiaire"]').click();
    const entry=page.locator('.glossary-item[data-name="ordonnance tertiaire"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/ne sont pas identiques au sens/);
    await entry.getByRole('button',{name:'Lire la série 34',exact:true}).click();
    await thirtyFourth.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-34');
    assert.equal(await thirtyFourth.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=145');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await page.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.232 — Appendice 1 : parcours distinct des 34 séries, Platon et le simulacre.
  {
    await page.evaluate(()=>go('work-lds'));
    const appendix=page.locator('[data-a1-lds-appendix-depth="A1"]');
    await appendix.waitFor();
    assert.equal(await page.locator('[data-a1-lds-depth]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await appendix.locator('[data-a1-lds-depth-unit]').count(),36);
    assert.equal(await appendix.locator('[data-a1-lds-depth-lab]').count(),9);
    assert.equal(await appendix.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await appendix.locator('[data-a1-lds-related]').count(),20);
    assert.equal(await appendix.locator('[data-a1-lds-gloss]').count(),20);
    assert.equal(await appendix.locator('.lds-depth-source').count(),36);
    assert.equal(await appendix.locator('.lds-depth-source').first().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=146');
    assert.equal(await appendix.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=153');
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    await page.locator('[data-a1-lds-appendix="1"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A1');
    await appendix.locator('[data-a1-lds-depth-unit="14"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-unit="14"]').innerText(),/dernier échelon quantitatif/);
    await appendix.locator('[data-a1-lds-depth-lab="3"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-lab="3"]').innerText(),/changement de nature/);
    const links=await appendix.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await appendix.locator('[data-a1-lds-related="author-platon"] button[data-a1-lds-dest="author-platon"]').click();
    const back=page.locator('#a1-lds-back-A1-author-platon');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-A1-author-platon');
    assert.match(await back.innerText(),/Phèdre/);
    await back.getByRole('button',{name:'Lire l’appendice dans le dossier œuvre'}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A1');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await appendix.waitFor();
    await appendix.locator('[data-a1-lds-gloss="Factice"]').click();
    const entry=page.locator('.glossary-item[data-name="factice"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/changement doit être de nature/);
    await entry.getByRole('button',{name:'Lire l’appendice 1',exact:true}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A1');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await appendix.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }

  // V10.233 — Lucrèce : distinguer la pluralité des causes, le clinamen et les images.
  {
    await page.evaluate(()=>go('work-lds'));
    const appendix=page.locator('[data-a1-lds-appendix-depth="A2"]');
    await appendix.waitFor();
    assert.equal(await page.locator('[data-a1-lds-depth]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await appendix.locator('[data-a1-lds-depth-unit]').count(),48);
    assert.equal(await appendix.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await appendix.locator('[data-a1-lds-depth-table]').count(),8);
    assert.equal(await appendix.locator('[data-a1-lds-related]').count(),24);
    assert.equal(await appendix.locator('[data-a1-lds-gloss]').count(),22);
    assert.equal(await appendix.locator('.lds-depth-source').count(),48);
    assert.equal(await appendix.locator('.lds-depth-source').first().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=153');
    assert.equal(await appendix.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=162');
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    await page.locator('[data-a1-lds-appendix="2"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A2');
    await appendix.locator('[data-a1-lds-depth-unit="15"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-unit="15"]').innerText(),/détermine originairement/);
    await appendix.locator('[data-a1-lds-depth-lab="4"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-lab="4"]').innerText(),/pluralité des séries causales/);
    // Le lien de navigation doit être identifié par sa destination, jamais par un button générique
    // (le rendu réel ajoute des boutons de renvoi au glossaire dans les paragraphes).
    const links=await appendix.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await appendix.locator('[data-a1-lds-related="author-epicure"] button[data-a1-lds-dest="author-epicure"]').click();
    const back=page.locator('#a1-lds-back-A2-author-epicure');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-A2-author-epicure');
    assert.match(await back.innerText(),/minima pensables/);
    await back.getByRole('button',{name:'Lire l’appendice dans le dossier œuvre'}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A2');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await appendix.waitFor();
    await appendix.locator('[data-a1-lds-gloss="Clinamen"]').click();
    const entry=page.locator('.glossary-item[data-name="clinamen"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/hasard chronologique/);
    await entry.getByRole('button',{name:'Lire l’appendice 2',exact:true}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A2');
    await appendix.getByRole('button',{name:'Appendice 1',exact:true}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A1');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await appendix.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.234 — Klossowski : articulation corps-langage, répétition et disjonction affirmative.
  {
    await page.evaluate(()=>go('work-lds'));
    const appendix=page.locator('[data-a1-lds-appendix-depth="A3"]');
    await appendix.waitFor();
    assert.equal(await page.locator('[data-a1-lds-depth]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await appendix.locator('[data-a1-lds-depth-unit]').count(),50);
    assert.equal(await appendix.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await appendix.locator('[data-a1-lds-depth-table]').count(),8);
    assert.equal(await appendix.locator('[data-a1-lds-related]').count(),26);
    assert.equal(await appendix.locator('[data-a1-lds-gloss]').count(),26);
    assert.equal(await appendix.locator('.lds-depth-source').count(),50);
    assert.equal(await appendix.locator('.lds-depth-source').first().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=162');
    assert.equal(await appendix.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=175');
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    await page.locator('[data-a1-lds-appendix="3"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A3');
    await appendix.locator('[data-a1-lds-depth-unit="15"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-unit="15"]').innerText(),/réciprocité/);
    await appendix.locator('[data-a1-lds-depth-lab="4"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-lab="4"]').innerText(),/singularité/);
    // Le lien de navigation doit être identifié par sa destination, jamais par un button générique
    // (le rendu réel ajoute des boutons de renvoi au glossaire dans les paragraphes).
    const links=await appendix.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await appendix.locator('[data-a1-lds-related="author-klossowski"] button[data-a1-lds-dest="author-klossowski"]').click();
    const back=page.locator('#a1-lds-back-A3-author-klossowski');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-A3-author-klossowski');
    assert.match(await back.innerText(),/différence intensive/);
    await back.getByRole('button',{name:'Lire l’appendice dans le dossier œuvre'}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A3');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await appendix.waitFor();
    await appendix.locator('[data-a1-lds-gloss="Synthèse disjonctive"]').click();
    const entry=page.locator('.glossary-item[data-name="synthese disjonctive"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/Quand leurs termes ne sont plus distribués/);
    await entry.getByRole('button',{name:'Lire l’appendice 3',exact:true}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A3');
    await appendix.getByRole('button',{name:'Appendice 2',exact:true}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A2');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await appendix.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.235 — Tournier : Autrui, le possible et les transformations du champ perceptif.
  {
    await page.evaluate(()=>go('work-lds'));
    const appendix=page.locator('[data-a1-lds-appendix-depth="A4"]');
    await appendix.waitFor();
    assert.equal(await page.locator('[data-a1-lds-depth]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await appendix.locator('[data-a1-lds-depth-unit]').count(),47);
    assert.equal(await appendix.locator('[data-a1-lds-depth-lab]').count(),10);
    assert.equal(await appendix.locator('[data-a1-lds-depth-table]').count(),8);
    assert.equal(await appendix.locator('[data-a1-lds-related]').count(),26);
    assert.equal(await appendix.locator('[data-a1-lds-gloss]').count(),24);
    assert.equal(await appendix.locator('.lds-depth-source').count(),47);
    assert.equal(await appendix.locator('.lds-depth-source').first().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=175');
    assert.equal(await appendix.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=186');
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    await page.locator('[data-a1-lds-appendix="4"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A4');
    await appendix.locator('[data-a1-lds-depth-unit="16"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-unit="16"]').innerText(),/preuve de l’existence d’un danger|preuve de l'existence d'un danger/);
    await appendix.locator('[data-a1-lds-depth-lab="4"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-lab="4"]').innerText(),/non-présence des personnes/);
    // Le lien de navigation doit être identifié par sa destination, jamais par un button générique
    // (le rendu réel ajoute des boutons de renvoi au glossaire dans les paragraphes).
    const links=await appendix.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await appendix.locator('[data-a1-lds-related="author-tournier"] button[data-a1-lds-dest="author-tournier"]').click();
    const back=page.locator('#a1-lds-back-A4-author-tournier');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-A4-author-tournier');
    assert.match(await back.innerText(),/deux séries de métamorphoses/);
    await back.getByRole('button',{name:'Lire l’appendice dans le dossier œuvre'}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A4');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await appendix.waitFor();
    await appendix.locator('[data-a1-lds-gloss="Autrui"]').click();
    const entry=page.locator('.glossary-item[data-name="autrui"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/les autres concrets effectuent la structure/);
    await entry.getByRole('button',{name:'Lire l’appendice 4',exact:true}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A4');
    await appendix.getByRole('button',{name:'Appendice 3',exact:true}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A3');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await appendix.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.236 — Zola : deux hérédités, symbole épique et fêlure.
  {
    await page.evaluate(()=>go('work-lds'));
    const appendix=page.locator('[data-a1-lds-appendix-depth="A5"]');
    await appendix.waitFor();
    assert.equal(await page.locator('[data-a1-lds-depth]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-series]').count(),34);
    assert.equal(await page.locator('[data-a1-lds-appendix]').count(),5);
    assert.equal(await page.locator('[data-a1-lds-appendix-depth]').count(),5);
    for(let n=1;n<=5;n++){
      assert.equal(await page.locator('[data-a1-lds-appendix="'+n+'"] [data-a1-lds-target="a1-lds-depth-A'+n+'"]').count(),1);
      assert.equal(await page.locator('#a1-lds-depth-A'+n).count(),1);
    }
    assert.equal(await appendix.locator('[data-a1-lds-depth-unit]').count(),40);
    assert.equal(await appendix.locator('[data-a1-lds-depth-lab]').count(),9);
    assert.equal(await appendix.locator('[data-a1-lds-depth-table]').count(),7);
    assert.equal(await appendix.locator('[data-a1-lds-related]').count(),24);
    assert.equal(await appendix.locator('[data-a1-lds-gloss]').count(),20);
    assert.equal(await appendix.locator('.lds-depth-source').count(),40);
    assert.equal(await appendix.locator('.lds-depth-source').first().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=186');
    assert.equal(await appendix.locator('.lds-depth-source').last().getAttribute('href'),'https://www.archipress.org/docs/pdf/Deleuze_Logique_du_sens.pdf#page=193');
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    await page.locator('[data-a1-lds-appendix="5"]').getByRole('button',{name:'Lire les arguments'}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A5');
    await appendix.locator('[data-a1-lds-depth-unit="18"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-unit="18"]').innerText(),/deux ordres inséparables/);
    await appendix.locator('[data-a1-lds-depth-lab="3"] summary').click();
    assert.match(await appendix.locator('[data-a1-lds-depth-lab="3"]').innerText(),/petite hérédité/);
    // Le lien de navigation doit être identifié par sa destination, jamais par un button générique
    // (le rendu réel ajoute des boutons de renvoi au glossaire dans les paragraphes).
    const links=await appendix.locator('[data-a1-lds-related] [data-a1-lds-dest]').evaluateAll(nodes=>nodes.map(b=>[b.dataset.a1LdsDest,b.dataset.a1LdsFocus]));
    await appendix.locator('[data-a1-lds-related="author-zola"] button[data-a1-lds-dest="author-zola"]').click();
    const back=page.locator('#a1-lds-back-A5-author-zola');
    await back.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-back-A5-author-zola');
    assert.match(await back.innerText(),/Le train réfléchit et distribue/);
    await back.getByRole('button',{name:'Lire l’appendice dans le dossier œuvre'}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A5');
    for(const [route,id] of links){
      await page.evaluate(route=>go(route),route);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('#'+id+' [data-a1-lds-dest="work-lds"]').count(),1);
    }
    await page.evaluate(()=>go('work-lds'));
    await appendix.waitFor();
    await appendix.locator('[data-a1-lds-gloss="Fêlure"]').click();
    const entry=page.locator('.glossary-item[data-name="felure"]');
    await entry.waitFor();
    assert.match(await entry.innerText(),/Deleuze distingue chez Zola la fêlure et les atteintes corporelles/);
    await entry.getByRole('button',{name:'Lire l’appendice 5',exact:true}).click();
    await appendix.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A5');
    await appendix.getByRole('button',{name:'Appendice 4',exact:true}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A4');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('[data-a1-lds-target]')].every(b=>document.getElementById(b.dataset.a1LdsTarget))));
    const pastViewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await appendix.locator('.lds-depth-table-scroll').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(pastViewport)await page.setViewportSize(pastViewport);
  }
  // V10.237 — Harmonisation transversale : les 39 panneaux, parcours et régimes du glossaire.
  {
    await page.evaluate(()=>go('work-lds'));
    const paths=page.locator('[data-a1-lds-cross-paths]');
    await paths.waitFor();
    assert.equal(await paths.locator('[data-a1-lds-cross-path]').count(),8);
    assert.equal(await page.locator('[data-a1-lds-cross-dist]').count(),11);
    assert.equal(await page.locator('[data-a1-lds-panel-body]').count(),39);
    assert.equal(await page.locator('[data-a1-lds-depth-unit]').count(),812);
    assert.equal(await page.locator('[data-a1-lds-depth-lab]').count(),210);
    assert.equal(await page.locator('[data-a1-lds-depth-table]').count(),130);
    assert.equal(await page.locator('[data-a1-lds-related]').count(),488);
    assert.equal(await page.locator('[data-a1-lds-gloss]').count(),451);
    assert.equal(await page.locator('#a1-lock-work-lds tbody tr').count(),8);
    const targets=await paths.locator('[data-a1-lds-cross-path] [data-a1-lds-target]').evaluateAll(nodes=>[...new Set(nodes.map(x=>x.dataset.a1LdsTarget))]);
    assert.equal(targets.length,39);
    assert.ok(await page.evaluate(ids=>ids.every(id=>document.getElementById(id)),targets));
    await paths.locator('[data-a1-lds-mode="compact"]').click();
    assert.equal(await page.locator('[data-a1-lds-panel-body][open]').count(),0);
    const panel=page.locator('[data-a1-lds-panel-body="22"]');
    await paths.locator('[data-a1-lds-cross-path="temps"] [data-a1-lds-target="a1-lds-depth-22"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-22');
    assert.equal(await panel.getAttribute('open'),'');
    assert.equal(await page.locator('[data-a1-lds-panel-body][open]').count(),1);
    // Le renvoi au panneau suivant doit rouvrir son corps même en mode compact.
    await page.locator('#a1-lds-depth-22 [data-a1-lds-target="a1-lds-depth-23"]').click();
    assert.equal(await page.locator('[data-a1-lds-panel-body="23"]').getAttribute('open'),'');
    await paths.locator('[data-a1-lds-mode="expanded"]').click();
    assert.equal(await page.locator('[data-a1-lds-panel-body][open]').count(),39);
    // L'index de raccords sur la route doit conserver les anciennes cibles et permettre un accès direct au parcours.
    await page.evaluate(()=>go('route-sense-event'));
    const index=page.locator('[data-a1-lds-backindex="route-sense-event"]');
    await index.waitFor();
    assert.ok(await index.locator('[data-a1-lds-target]').count()>10);
    await index.locator('details > summary').click();
    const jump=index.locator('[data-a1-lds-target]').first();
    const id=await jump.getAttribute('data-a1-lds-target');
    await jump.click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),id);
    await index.locator('[data-a1-lds-focus="a1-lds-cross-event"]').click();
    await paths.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-cross-event');
    // La fêlure de Zola ne doit plus se fondre dans le contexte Fitzgerald/Lowry.
    await page.evaluate(()=>go('glossary/'+encodeURIComponent('Fêlure')));
    const term=page.locator('.glossary-item[data-name="felure"]');
    await term.waitFor();
    const c22=term.locator('[data-a1-lds-gloss-context="22"]');
    const c5=term.locator('[data-a1-lds-gloss-context="A5"]');
    assert.equal(await c22.count(),1);
    assert.equal(await c5.count(),1);
    assert.match(await c5.innerText(),/Deleuze distingue chez Zola la fêlure et les atteintes corporelles/);
    assert.equal(await c5.getByRole('button',{name:'Lire l’appendice 5',exact:true}).count(),1);
    await c5.getByRole('button',{name:'Lire l’appendice 5',exact:true}).click();
    await paths.waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-lds-depth-A5');
    const viewport=page.viewportSize();
    await page.setViewportSize({width:390,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await paths.locator('[data-a1-lds-cross-path]').evaluateAll(nodes=>nodes.every(el=>el.clientWidth<=innerWidth)));
    if(viewport) await page.setViewportSize(viewport);
  }
  // V10.99 — Corpus original distinct du dossier des commentaires.
  await page.evaluate(()=>go('author-spinoza'));
  const synth=page.locator('#a1-spinoza-synthesis');
  await synth.waitFor();
  assert.equal(await synth.locator('[data-a1-spinoza-synthesis-map]').count(),6);
  assert.equal(await synth.locator('[data-a1-spinoza-synthesis-module]').count(),6);
  assert.equal(await synth.locator('[data-a1-spinoza-synthesis-chain]').count(),10);
  assert.equal(await synth.locator('[data-a1-spinoza-synthesis-case]').count(),3);
  assert.equal(await synth.locator('[data-a1-spinoza-synthesis-tension]').count(),6);
  assert.equal(await synth.locator('[data-a1-spinoza-synthesis-check]').count(),6);
  for(const entry of await synth.locator('[data-a1-spinoza-synthesis-module]').all()){
    await entry.locator(':scope > summary').click();
    assert.match(await entry.innerText(),/Découvrir · situation/);
    assert.match(await entry.innerText(),/Assimiler · articulation/);
    assert.match(await entry.innerText(),/Approfondir · distinction et difficulté/);
    await entry.locator('[data-a1-spinoza-synthesis-check] > summary').click();
    assert.ok(await entry.locator('[data-a1-spinoza-synthesis-check] p').isVisible());
  }
  assert.ok(await synth.getByRole('button',{name:'Approfondir dans les textes originaux'}).isVisible());
  assert.ok(await synth.getByRole('button',{name:'Confronter aux commentaires de Deleuze'}).isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const corpus=page.locator('#a1-spinoza-corpus');
  await corpus.waitFor();
  assert.equal(await corpus.locator('[data-a1-spinoza-text]').count(),9);
  assert.equal(await corpus.locator('[data-a1-spinoza-text][open]').count(),0);
  await page.setViewportSize({width:390,height:900});
  await page.getByRole('button',{name:'Explorer les textes originaux de Spinoza'}).click();
  await corpus.locator('[data-a1-spinoza-text="0"] > summary').click();
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-movement]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-quiz]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-deep-unit]').count(),12);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-distinction]').count(),8);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-case]').count(),4);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-paragraph]').count(),110);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-tie-paragraph]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaTieParagraph))),Array.from({length:110},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-lab]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-property]').count(),8);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-confrontation-unit]').count(),4);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-author-note]').count(),31);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-tie-author-note]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaTieAuthorNote))),Array.from({length:32},(_,i)=>i+1).filter(n=>n!==29));
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-editorial-note="29"]').count(),1);
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-concordance]').count(),11);
  await corpus.locator('[data-a1-spinoza-tie-note-group] > summary').nth(1).click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-author-note="13"]').isVisible());
  await corpus.locator('[data-a1-spinoza-tie-editorial-note="29"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-editorial-note="29"] .bodytext').isVisible());
  assert.match(await corpus.locator('[data-a1-spinoza-tie-paragraph="65"]').textContent(), /non posse fingi/);
  assert.match(await corpus.locator('[data-a1-spinoza-tie-paragraph="66"]').textContent(), /l’idée fausse/);
  await corpus.locator('[data-a1-spinoza-tie-confrontation-unit] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-confrontation-unit] .bodytext').last().isVisible());
  await corpus.locator('[data-a1-spinoza-tie-follow-range="106"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-paragraph="110"]').isVisible());
  await corpus.locator('[data-a1-spinoza-tie-follow-range="30"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-paragraph="34"]').isVisible());
  assert.equal(await corpus.locator('[data-a1-spinoza-tie-deep-unit][open]').count(),0);
  await corpus.locator('[data-a1-spinoza-tie-deep-unit="106"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-deep-unit="106"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-tie-quiz] summary').first().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-tie-quiz] p').first().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await corpus.locator('[data-a1-spinoza-text="0"] > summary').click();
  await corpus.locator('[data-a1-spinoza-text="1"] > summary').click();
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-map]').count(),10);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-chapter-index]').count(),36);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-unit]').count(),12);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-quiz]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-second-unit]').count(),19);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ct-second-unit]').evaluateAll(es=>es.map(e=>e.dataset.a1SpinozaCtSecondUnit)),['P',...Array.from({length:18},(_,i)=>String(i+1))]);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-knowledge]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-second-quiz]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-final-unit]').count(),10);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ct-final-unit]').evaluateAll(es=>es.map(e=>e.dataset.a1SpinozaCtFinalUnit)),[...Array.from({length:8},(_,i)=>String(i+19)),'A1','A2']);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-final-quiz]').count(),7);
  assert.equal(await corpus.locator('[data-a1-spinoza-ct-tension]').count(),6);
  await corpus.locator('[data-a1-spinoza-ct-final-group="chapters"] > summary').click();
  await corpus.locator('[data-a1-spinoza-ct-final-unit="26"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-final-unit="26"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ct-final-group="appendices"] > summary').click();
  await corpus.locator('[data-a1-spinoza-ct-final-unit="A2"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-final-unit="A2"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ct-final-quiz] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-final-quiz] p').last().isVisible());
  await corpus.locator('[data-a1-spinoza-ct-second-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ct-second-unit="15"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-second-unit="15"] .bodytext').isVisible());
  assert.match(await corpus.locator('[data-a1-spinoza-ct-second-unit="15"]').textContent(),/passif/);
  await corpus.locator('[data-a1-spinoza-ct-second-quiz] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-second-quiz] p').last().isVisible());
  await corpus.locator('[data-a1-spinoza-ct-toc="2"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-chapter-index="2-26"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ct-unit="D2"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-unit="D2"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ct-quiz] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ct-quiz] p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await corpus.locator('[data-a1-spinoza-text="1"] > summary').click();
  await corpus.locator('[data-a1-spinoza-text="2"] > summary').click();
  assert.equal(await corpus.locator('[data-a1-spinoza-ppd-map]').count(),9);
  assert.equal(await corpus.locator('[data-a1-spinoza-ppd-prelude]').count(),2);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ppd-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaPpdProp))),Array.from({length:21},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ppd-quiz]').count(),4);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ppd-second-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaPpdSecondProp))),Array.from({length:37},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ppd-second-lab]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ppd-fragment-unit]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ppd-fragment-lab]').count(),1);
  await corpus.locator('[data-a1-spinoza-ppd-fragment-unit="2"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ppd-fragment-unit="2"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ppd-second-group] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ppd-second-prop="37"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ppd-second-lab] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ppd-second-lab] p').last().isVisible());
  await corpus.locator('[data-a1-spinoza-ppd-workshop] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ppd-workshop] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-text="2"] > summary').click();
  await corpus.locator('[data-a1-spinoza-text="3"] > summary').click();
  assert.equal(await corpus.locator('[data-a1-spinoza-pm-index]').count(),18);
  assert.deepEqual(await corpus.locator('details[data-a1-spinoza-pm-first]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaPmFirst))),[1,2,3,4,5]);
  assert.equal(await corpus.locator('[data-a1-spinoza-pm-first-lab]').count(),3);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-pm-second-unit]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaPmSecondUnit))),Array.from({length:12},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-pm-second-lab]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-pm-tension]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-pm-index^="2-"]').filter({hasText:'Lecture par passages'}).count(),12);
  await corpus.locator('[data-a1-spinoza-pm-second-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-pm-second-unit="12"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-pm-second-unit="12"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-pm-second-lab] > summary').nth(2).click();
  assert.ok(await corpus.locator('[data-a1-spinoza-pm-second-lab] p').nth(2).isVisible());
  assert.equal(await corpus.locator('[data-a1-spinoza-pm-index^="1-"]').filter({hasText:'Lecture approfondie'}).count(),6);
  await corpus.locator('[data-a1-spinoza-pm-first="4"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-pm-first="4"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-pm-first="3"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-pm-first="3"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-pm-unit="1-6"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-pm-unit="1-6"] .bodytext').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await corpus.locator('[data-a1-spinoza-text="3"] > summary').click();
  await corpus.locator('[data-a1-spinoza-text="4"] > summary').click();
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-map]').count(),7);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ttp-index]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaTtpIndex))),Array.from({length:20},(_,i)=>i+1));
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ttp-unit]').evaluateAll(es=>es.map(e=>e.dataset.a1SpinozaTtpUnit)),['P',...Array.from({length:20},(_,i)=>String(i+1))]);
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-lab]').count(),24);
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-politics]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-internal-link]').count(),5);
  await corpus.locator('[data-a1-spinoza-ttp-unit="20"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-unit="20"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-politics-tension] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-politics-tension] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-internal-link] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-internal-link] .bodytext').last().isVisible());
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ttp-dogma]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaTtpDogma))),[1,2,3,4,5,6,7]);
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-faith-comparison]').count(),4);
  await corpus.locator('[data-a1-spinoza-ttp-unit="15"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-unit="15"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-faith-tension] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-faith-tension] .bodytext').isVisible());
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ttp-herm-step]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaTtpHermStep))),[1,2,3,4,5]);
  await corpus.locator('[data-a1-spinoza-ttp-unit="11"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-unit="11"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-herm-limit] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-herm-limit] .bodytext').isVisible());
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-religion-distinction]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-ttp-index]').filter({hasText:'Lecture par passages'}).count(),20);
  await corpus.locator('[data-a1-spinoza-ttp-unit="6"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-unit="6"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-method] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-method] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-index-panel] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-index="20"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-unit="2"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-unit="2"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ttp-lab] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ttp-lab] p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await corpus.locator('[data-a1-spinoza-text="4"] > summary').click();
  await corpus.locator('[data-a1-spinoza-text="5"] > summary').click();
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-map]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-block]').count(),7);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-def]').count(),8);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-axiom]').count(),7);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ethics-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaEthicsProp))),Array.from({length:36},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-dependency]').count(),36);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-lab]').count(),11);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-appendix-unit]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-group]').count(),8);
  await corpus.locator('[data-a1-spinoza-ethics-premises] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-def="D8"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-group] > summary').nth(3).click();
  await corpus.locator('[data-a1-spinoza-ethics-prop="15"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-prop="15"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ethics-prop="36"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-prop="36"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-appendix-unit="A2"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-appendix-unit="A2"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-nature] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-nature] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-proof-panel] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-dependency="14"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-lab] > summary').first().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-lab] p').first().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-block]').count(),8);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-def]').count(),7);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-axiom]').count(),5);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ethics-ii-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaEthicsIiProp))),Array.from({length:49},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-dependency]').count(),49);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-physics-unit]').count(),12);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-postulate]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-lab]').count(),18);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-kind]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-objection]').count(),4);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-use]').count(),4);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-stage]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-ii-group]').count(),10);
  await corpus.locator('[data-a1-spinoza-ethics-ii-premises] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-def="D2"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-group] > summary').nth(2).click();
  await corpus.locator('[data-a1-spinoza-ethics-ii-prop="13"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-prop="13"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-proof] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-dependency="II.7"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-physics] > summary').click();
  await corpus.locator('[data-a1-spinoza-ethics-ii-physics-unit="L7"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-physics-unit="L7"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-postulates] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-postulate="P4"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-group] > summary').nth(6).click();
  await corpus.locator('[data-a1-spinoza-ethics-ii-prop="35"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-prop="35"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ethics-ii-prop="49"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-prop="49"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-ii-final-scholium] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-objection="4"]').isVisible());
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-use="Politique"]').isVisible());
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-stage="Erreur"]').isVisible());
  assert.ok(await corpus.evaluate(el=>Boolean(el.querySelector('[data-a1-spinoza-ethics-ii-postulates]').compareDocumentPosition(el.querySelector('[data-a1-spinoza-ethics-ii-prop="14"]')) & Node.DOCUMENT_POSITION_FOLLOWING)));
  await corpus.locator('[data-a1-spinoza-ethics-ii-lab] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-ii-lab] p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-block]').count(),9);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-preface-unit]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-def]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-postulate]').count(),2);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ethics-iii-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaEthicsIiiProp))),Array.from({length:59},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-dependency]').count(),59);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-group]').count(),11);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-genesis]').count(),13);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-primitive]').count(),3);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iii-lab]').count(),25);
  await corpus.locator('[data-a1-spinoza-ethics-iii-preface] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-preface-unit="La méthode"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-premises] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-def="D3"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-group] > summary').nth(1).click();
  await corpus.locator('[data-a1-spinoza-ethics-iii-prop="7"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="7"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-group] > summary').nth(2).click();
  await corpus.locator('[data-a1-spinoza-ethics-iii-prop="11"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="11"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-group] > summary').nth(5).click();
  await corpus.locator('[data-a1-spinoza-ethics-iii-prop="27"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="27"] .bodytext').isVisible());
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="27"] .bodytext').innerText(),/absence d’affect préalable/);
  await corpus.locator('[data-a1-spinoza-ethics-iii-prop="34"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="34"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ethics-iii-prop="59"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="59"] .bodytext').isVisible());
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iii-prop="59"] .bodytext').innerText(),/fermeté.*générosité/s);
  await corpus.locator('[data-a1-spinoza-ethics-iii-proof] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-dependency="III.7"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-axes] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-axes] .bodytext').isVisible());
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-affect-def]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaAffectDef))),Array.from({length:48},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-affect-family]').count(),8);
  assert.equal(await corpus.locator('[data-a1-spinoza-affect-index-row]').count(),48);
  assert.equal(await corpus.locator('[data-a1-spinoza-affect-general-unit]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-affect-scolie-unit]').count(),3);
  await corpus.locator('[data-a1-spinoza-affect-family] > summary').first().click();
  await corpus.locator('[data-a1-spinoza-affect-def="1"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-affect-def="1"] .bodytext').innerText(),/conscients ou non/);
  await corpus.locator('[data-a1-spinoza-affect-family] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-affect-def="48"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-affect-def="48"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-affect-index] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-affect-index-row]').first().isVisible());
  await corpus.locator('[data-a1-spinoza-affect-general] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-affect-general-unit="Limite du champ"]').isVisible());
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-block]').count(),9);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-preface-unit]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-def]').count(),8);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-axiom]').count(),1);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ethics-iv-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaEthicsIvProp))),Array.from({length:73},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-dependency]').count(),73);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-group]').count(),17);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-civil-unit]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-chain]').count(),16);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-lab]').count(),34);
  await corpus.locator('[data-a1-spinoza-ethics-iv-premises] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-def="D8"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iv-group] > summary').nth(3).click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="14"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="14"] .bodytext').innerText(),/puissance est supérieure/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="18"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="18"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iv-group] > summary').nth(7).click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="35"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="35"] .bodytext').innerText(),/restriction.*en tant que/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="37"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="37"] .bodytext').innerText(),/Second chemin/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-civil] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-civil-unit]').last().isVisible());
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-evaluation-unit]').count(),7);
  await corpus.locator('[data-a1-spinoza-ethics-iv-group] > summary').nth(9).click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="43"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="43"] .bodytext').innerText(),/indirectement/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-group] > summary').nth(12).click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="58"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="58"] .bodytext').innerText(),/vaine gloire/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-evaluation] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-evaluation-unit]').last().isVisible());
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-freedom-unit]').count(),6);
  await corpus.locator('[data-a1-spinoza-ethics-iv-group] > summary').nth(15).click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="68"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="68"] .bodytext').innerText(),/hypothèse fausse/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="72"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="72"] .bodytext').innerText(),/danger mortel/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-prop="73"] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="73"] .bodytext').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iv-freedom] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-freedom-unit]').last().isVisible());
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-chapter]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaEthicsIvAppendixChapter))),Array.from({length:32},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-theme]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-group]').count(),5);
  await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-group] > summary').nth(2).click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-chapter="17"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-chapter="17"] .bodytext').innerText(),/organisation collective/);
  await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-chapter="32"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-iv-appendix-chapter="32"] .bodytext').innerText(),/fatalisme/);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-block]').count(),9);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-preface-unit]').count(),6);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-axiom]').count(),2);
  assert.deepEqual(await corpus.locator('[data-a1-spinoza-ethics-v-prop]').evaluateAll(es=>es.map(e=>Number(e.dataset.a1SpinozaEthicsVProp))),Array.from({length:42},(_,i)=>i+1));
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-dependency]').count(),42);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-group]').count(),11);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-chain]').count(),10);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-remedy]').count(),5);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-lab]').count(),16);
  await corpus.locator('[data-a1-spinoza-ethics-v-group] > summary').first().click();
  await corpus.locator('[data-a1-spinoza-ethics-v-prop="3"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-v-prop="3"] .bodytext').innerText(),/Nommer une émotion/);
  await corpus.locator('[data-a1-spinoza-ethics-v-group] > summary').nth(2).click();
  await corpus.locator('[data-a1-spinoza-ethics-v-prop="9"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-v-prop="9"] .bodytext').innerText(),/intensité totale égale/);
  await corpus.locator('[data-a1-spinoza-ethics-v-group] > summary').nth(4).click();
  await corpus.locator('[data-a1-spinoza-ethics-v-prop="20"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-v-prop="20"] .bodytext').innerText(),/pas toutes supprimées/);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-distinction]').count(),7);
  assert.equal(await corpus.locator('[data-a1-spinoza-ethics-v-question]').count(),4);
  await corpus.locator('[data-a1-spinoza-ethics-v-group] > summary').nth(5).click();
  await corpus.locator('[data-a1-spinoza-ethics-v-prop="23"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-v-prop="23"] .bodytext').innerText(),/prolongation indéfinie/);
  await corpus.locator('[data-a1-spinoza-ethics-v-group] > summary').nth(8).click();
  await corpus.locator('[data-a1-spinoza-ethics-v-prop="36"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-v-prop="36"] .bodytext').innerText(),/deux rapports/);
  await corpus.locator('[data-a1-spinoza-ethics-v-group] > summary').last().click();
  await corpus.locator('[data-a1-spinoza-ethics-v-prop="42"] > summary').click();
  assert.match(await corpus.locator('[data-a1-spinoza-ethics-v-prop="42"] .bodytext').innerText(),/vertu elle-même/);
  await corpus.locator('[data-a1-spinoza-ethics-v-questions] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-v-question]').last().isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-v-proof] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-v-dependency="V.20"]').isVisible());
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-v-dependency="V.42"]').isVisible());
  const overview=corpus.locator('[data-a1-ethics-overview]');
  assert.equal(await overview.count(),1);
  assert.equal(await overview.locator('[data-a1-ethics-overview-part]').count(),5);
  assert.equal(await overview.locator('[data-a1-ethics-route]').count(),6);
  assert.equal(await overview.locator('[data-a1-ethics-scene]').count(),4);
  assert.equal(await overview.locator('[data-a1-ethics-bridge]').count(),5);
  assert.equal(await overview.locator('[data-a1-ethics-limit]').count(),8);
  assert.equal(await overview.locator('[data-a1-ethics-select] option').count(),259);
  assert.deepEqual(await overview.evaluate(el=>{
    const root=el.closest('[data-a1-spinoza-ethics]');
    const refs=[...el.querySelectorAll('option,[data-a1-ethics-jump]')].map(e=>e.value||e.dataset.ethicsRef);
    return refs.filter(ref=>{const [p,n]=ref.split('.'),a={I:'',II:'ii-',III:'iii-',IV:'iv-',V:'v-'}[p];return root.querySelectorAll('[data-a1-spinoza-ethics-'+a+'prop='+JSON.stringify(n)+']').length!==1;});
  }),[]);
  await overview.locator('[data-a1-ethics-route="2"] > summary').click();
  await overview.locator('[data-a1-ethics-route="2"] [data-a1-ethics-jump="IV.38"]').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-prop="38"] .bodytext').isVisible());
  assert.equal(await page.evaluate(()=>document.activeElement.parentElement.dataset.a1SpinozaEthicsIvProp),'38');
  await overview.locator('[data-a1-ethics-select]').selectOption('V.31');
  await overview.locator('[data-a1-ethics-open]').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-v-prop="31"] .bodytext').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  await corpus.locator('[data-a1-spinoza-ethics-iv-proof] > summary').click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iv-dependency="IV.14"]').isVisible());
  await corpus.locator('[data-a1-spinoza-ethics-iii-lab] > summary').last().click();
  assert.ok(await corpus.locator('[data-a1-spinoza-ethics-iii-lab] p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await corpus.locator('[data-a1-spinoza-text="6"] > summary').click();
  const tp=corpus.locator('[data-a1-spinoza-tp]');
  assert.equal(await tp.locator('[data-a1-spinoza-tp-map]').count(),9);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-preface-unit]').count(),3);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-group]').count(),36);
  assert.deepEqual(await tp.locator('[data-a1-spinoza-tp-article]').evaluateAll(es=>es.map(e=>e.dataset.a1SpinozaTpArticle)),[...Array.from({length:7},(_,i)=>'I.'+(i+1)),...Array.from({length:24},(_,i)=>'II.'+(i+1)),...Array.from({length:18},(_,i)=>'III.'+(i+1)),...Array.from({length:6},(_,i)=>'IV.'+(i+1)),...Array.from({length:7},(_,i)=>'V.'+(i+1)),...Array.from({length:40},(_,i)=>'VI.'+(i+1)),...Array.from({length:31},(_,i)=>'VII.'+(i+1)),...Array.from({length:49},(_,i)=>'VIII.'+(i+1)),...Array.from({length:15},(_,i)=>'IX.'+(i+1)),...Array.from({length:10},(_,i)=>'X.'+(i+1)),...Array.from({length:4},(_,i)=>'XI.'+(i+1))]);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-chain]').count(),33);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-lab]').count(),32);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(1).click();
  await tp.locator('[data-a1-spinoza-tp-article="I.6"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="I.6"] .bodytext').innerText(),/vertu personnelle/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(4).click();
  await tp.locator('[data-a1-spinoza-tp-article="II.17"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="II.17"] .bodytext').innerText(),/puissance de la multitude/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(7).click();
  await tp.locator('[data-a1-spinoza-tp-article="III.9"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="III.9"] .bodytext').innerText(),/grief partagé/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(10).click();
  await tp.locator('[data-a1-spinoza-tp-article="IV.5"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="IV.5"] .bodytext').innerText(),/infraction à une loi civile/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(12).click();
  await tp.locator('[data-a1-spinoza-tp-article="V.6"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="V.6"] .bodytext').innerText(),/affects instables/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(13).click();
  await tp.locator('[data-a1-spinoza-tp-article="VI.5"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VI.5"] .bodytext').innerText(),/Aristocratie cachée/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(15).click();
  await tp.locator('[data-a1-spinoza-tp-article="VI.25"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VI.25"] .bodytext').innerText(),/avis concurrents/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(17).click();
  await tp.locator('[data-a1-spinoza-tp-article="VI.37"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VI.37"] .bodytext').innerText(),/exclusion des femmes/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(18).click();
  await tp.locator('[data-a1-spinoza-tp-article="VII.1"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VII.1"] .bodytext').innerText(),/Ulysse/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(22).click();
  await tp.locator('[data-a1-spinoza-tp-article="VII.25"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VII.25"] .bodytext').innerText(),/bien personnel/);
  await tp.locator('[data-a1-spinoza-tp-article="VII.31"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VII.31"] .bodytext').innerText(),/multitude/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(23).click();
  await tp.locator('[data-a1-spinoza-tp-article="VIII.3"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VIII.3"] .bodytext').innerText(),/éternité au sens/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(25).click();
  await tp.locator('[data-a1-spinoza-tp-article="VIII.25"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VIII.25"] .bodytext').innerText(),/peine de mort/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(26).click();
  await tp.locator('[data-a1-spinoza-tp-article="VIII.35"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VIII.35"] .bodytext').innerText(),/ordre du jour/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(28).click();
  await tp.locator('[data-a1-spinoza-tp-article="VIII.49"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="VIII.49"] .bodytext').innerText(),/enseigner publiquement/);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-overview]').count(),6);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-regime]').count(),3);
  assert.equal(await tp.locator('[data-a1-spinoza-tp-distinction]').count(),6);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(31).click();
  await tp.locator('[data-a1-spinoza-tp-article="IX.14"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="IX.14"] .bodytext').innerText(),/solution que nul/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(32).click();
  await tp.locator('[data-a1-spinoza-tp-article="X.2"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="X.2"] .bodytext').innerText(),/correction continue/);
  await tp.locator('[data-a1-spinoza-tp-group] > summary').nth(35).click();
  await tp.locator('[data-a1-spinoza-tp-article="XI.4"] > summary').click();
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="XI.4"] .bodytext').innerText(),/infériorité naturelle/);
  assert.match(await tp.locator('[data-a1-spinoza-tp-article="XI.4"] .bodytext').innerText(),/interrompt ici/);
  await corpus.locator('[data-a1-spinoza-text="7"] > summary').click();
  const letters=corpus.locator('[data-a1-spinoza-letters]');
  assert.equal(await letters.locator('[data-a1-spinoza-letter-map]').count(),7);
  assert.equal(await letters.locator('[data-a1-spinoza-letter-group]').count(),30);
  assert.deepEqual(await letters.locator('[data-a1-spinoza-letter]').evaluateAll(es=>es.map(e=>e.dataset.a1SpinozaLetter)),[...Array.from({length:48},(_,i)=>String(i+1)),'48 bis',...Array.from({length:36},(_,i)=>String(i+49))]);
  assert.equal(await letters.locator('[data-a1-spinoza-letter-chain]').count(),29);
  assert.equal(await letters.locator('[data-a1-spinoza-letter-lab]').count(),29);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(0).click();
  await letters.locator('[data-a1-spinoza-letter="3"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="3"] .bodytext').innerText(),/objections de son correspondant/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(2).click();
  await letters.locator('[data-a1-spinoza-letter="9"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="9"] .bodytext').innerText(),/temple/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(3).click();
  await letters.locator('[data-a1-spinoza-letter="12"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="12"] .bodytext').innerText(),/éternité et durée/);
  assert.ok(await letters.locator('[data-a1-spinoza-letter="12"] a').isVisible());
  assert.equal(await letters.locator('[data-a1-spinoza-letter-mal]').count(),4);
  assert.equal(await corpus.locator('[data-a1-spinoza-appendices] li').count(),6);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(5).click();
  await letters.locator('[data-a1-spinoza-letter="21"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="21"] .bodytext').innerText(),/privation|négation/i);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(6).click();
  await letters.locator('[data-a1-spinoza-letter="23"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="23"] .bodytext').innerText(),/prolongement interprétatif/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(7).click();
  await letters.locator('[data-a1-spinoza-letter="27"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="27"] .bodytext').innerText(),/métaphysique et la physique/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(8).click();
  await letters.locator('[data-a1-spinoza-letter="30"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="30"] .bodytext').innerText(),/liberté de philosopher/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(9).click();
  await letters.locator('[data-a1-spinoza-letter="32"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="32"] .bodytext').innerText(),/ver hypothétique/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(10).click();
  await letters.locator('[data-a1-spinoza-letter="36"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="36"] .bodytext').innerText(),/séparation substantielle/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(11).click();
  await letters.locator('[data-a1-spinoza-letter="37"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="37"] .bodytext').innerText(),/règle de vie/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(12).click();
  await letters.locator('[data-a1-spinoza-letter="41"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="41"] .bodytext').innerText(),/limites de précision/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(13).click();
  await letters.locator('[data-a1-spinoza-letter="43"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="43"] .bodytext').innerText(),/contrainte extérieure/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(15).click();
  await letters.locator('[data-a1-spinoza-letter="48 bis"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="48 bis"] .bodytext').innerText(),/date est incertaine/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(16).click();
  await letters.locator('[data-a1-spinoza-letter="50"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="50"] .bodytext').innerText(),/droit naturel demeure/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(17).click();
  await letters.locator('[data-a1-spinoza-letter="52"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="52"] .bodytext').innerText(),/absence de contradicteurs/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(18).click();
  await letters.locator('[data-a1-spinoza-letter="56"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="56"] .bodytext').innerText(),/sans en produire une image/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(19).click();
  await letters.locator('[data-a1-spinoza-letter="58"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="58"] .bodytext').innerText(),/pierre consciente/);
  assert.match(await letters.locator('[data-a1-spinoza-letter="58"] .bodytext').innerText(),/fatalisme/);
  assert.ok(await letters.locator('[data-a1-spinoza-letter="58"] a').isVisible());
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(20).click();
  await letters.locator('[data-a1-spinoza-letter="60"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="60"] .bodytext').innerText(),/cause efficiente/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(21).click();
  await letters.locator('[data-a1-spinoza-letter="62"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="62"] .bodytext').innerText(),/publication effective/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(22).click();
  await letters.locator('[data-a1-spinoza-letter="64"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="64"] .bodytext').innerText(),/mode infini médiat/);
  await letters.locator('[data-a1-spinoza-letter="66"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="66"] .bodytext').innerText(),/pluralité de substances/);
  assert.ok(await letters.locator('[data-a1-spinoza-letter="66"] a').isVisible());
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(23).click();
  await letters.locator('[data-a1-spinoza-letter="68"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="68"] .bodytext').innerText(),/report de l’impression|report de l'impression/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(24).click();
  await letters.locator('[data-a1-spinoza-letter="72"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="72"] .bodytext').innerText(),/cause efficiente/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(25).click();
  await letters.locator('[data-a1-spinoza-letter="73"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="73"] .bodytext').innerText(),/causalité immanente/);
  await letters.locator('[data-a1-spinoza-letter="75"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="75"] .bodytext').innerText(),/suspendre le jugement/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(26).click();
  await letters.locator('[data-a1-spinoza-letter="76"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="76"] .bodytext').innerText(),/justice et la charité/);
  assert.ok(await letters.locator('[data-a1-spinoza-letter="76"] a').isVisible());
  assert.equal(await letters.locator('[data-a1-spinoza-letter-synthesis]').count(),6);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(27).click();
  await letters.locator('[data-a1-spinoza-letter="77"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="77"] .bodytext').innerText(),/16 janvier/);
  await letters.locator('[data-a1-spinoza-letter="78"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="78"] .bodytext').innerText(),/absence de colère divine/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(28).click();
  await letters.locator('[data-a1-spinoza-letter="83"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="83"] .bodytext').innerText(),/déduction physique détaillée reste ouverte/);
  await letters.locator('[data-a1-spinoza-letter-group] > summary').nth(29).click();
  await letters.locator('[data-a1-spinoza-letter="84"] > summary').click();
  assert.match(await letters.locator('[data-a1-spinoza-letter="84"] .bodytext').innerText(),/chapitres effectivement conservés/);
  assert.ok(await letters.locator('[data-a1-spinoza-letter="84"] a').isVisible());
  await corpus.locator('[data-a1-spinoza-text="8"] > summary').click();
  const grammar=corpus.locator('[data-a1-spinoza-grammar]');
  assert.equal(await grammar.locator('[data-a1-spinoza-grammar-row]').count(),4);
  assert.match(await grammar.innerText(),/hypothèse discutée/);
  assert.match(await grammar.innerText(),/sans lecture suivie/);
  assert.ok(await grammar.locator('a').first().isVisible());
  await corpus.locator('[data-a1-spinoza-appendix-panel] > summary').click();
  const appendix=corpus.locator('[data-a1-spinoza-appendix-panel]');
  assert.equal(await appendix.locator('[data-a1-spinoza-appendix-entry]').count(),6);
  for(const entry of await appendix.locator('[data-a1-spinoza-appendix-entry]').all()){
    await entry.locator('summary').click();
    assert.match(await entry.innerText(),/Précaution/);
    assert.match(await entry.innerText(),/Vérification/);
    assert.equal(await entry.locator('a').count(),2);
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.evaluate(()=>go('work-spinoza'));
  await page.locator('#a1-lock-work-spinoza').waitFor();
  assert.equal(await page.locator('#a1-lock-work-spinoza tbody th,#a1-lock-work-spinoza tbody td').count(),184);
  assert.ok(await page.getByRole('button',{name:'Corpus original dans le dossier auteur'}).isVisible());
  const comparison=page.locator('#a1-spinoza-deleuze');
  await comparison.waitFor();
  assert.equal(await comparison.locator('[data-a1-spinoza-deleuze-map]').count(),4);
  assert.equal(await comparison.locator('[data-a1-spinoza-expression]').count(),22);
  assert.equal(await comparison.locator('[data-a1-spinoza-pratique]').count(),6);
  assert.equal(await comparison.locator('[data-a1-spinoza-deleuze-move]').count(),5);
  assert.equal(await comparison.locator('[data-a1-spinoza-deleuze-lab]').count(),4);
  await comparison.locator('[data-a1-spinoza-expression] > summary').nth(1).click();
  assert.match(await comparison.locator('[data-a1-spinoza-expression]').nth(1).innerText(),/pluralité qualitative/);
  await comparison.locator('[data-a1-spinoza-pratique] > summary').nth(5).click();
  assert.match(await comparison.locator('[data-a1-spinoza-pratique]').nth(5).innerText(),/formulations deleuziennes/);
  for(const entry of await comparison.locator('[data-a1-spinoza-deleuze-move]').all()){
    await entry.locator(':scope > summary').click();
    assert.ok(await entry.getByRole('button',{name:'Explorer le dossier de l’œuvre'}).isVisible());
  }
  assert.ok(await page.getByRole('button',{name:'Confronter les deux commentaires'}).isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.equal(await page.locator('[data-a1-spinoza-cross-panel] [data-a1-spinoza-cross-term]').count(),18);
  await page.locator('[data-a1-spinoza-cross-term="Conatus"] > summary').click();
  assert.match(await page.locator('[data-a1-spinoza-cross-term="Conatus"] .bodytext').innerText(),/essence actuelle/);
  const localTerms=['Immanence','Mode fini','Parallélisme','Puissance','Conatus','Désir','Affection','Affect','Passion / action','Joie / tristesse','Bon / mauvais','Notion commune','Genres de connaissance','Troisième genre','Éternité','Béatitude','Pouvoir d’être affecté','Éthologie'];
  assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS_CONTEXTS[n]?.['Éthique — Spinoza']||!GLOSS_CONTEXTS[n]?.['Spinoza selon Deleuze']),localTerms),[]);
  for(const p of ['route-being-immanence','route-subject','route-difference','route-image-thought','route-time','route-law','interlude-emp-rat','interlude-prag','work-mp','work-ao','transversal-anti-judgment']){
    await page.evaluate(p=>go(p),p);
    const panel=page.locator('[data-a1-spinoza-cross-page="'+p+'"]');
    await panel.waitFor();
    assert.ok(await panel.getByRole('button',{name:'Spinoza · textes originaux'}).isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.evaluate(()=>go('author-spinoza'));
  await page.locator('[data-a1-spinoza-cross-panel]').waitFor();
  assert.equal(await page.locator('[data-a1-spinoza-cross-term]').count(),18);
  await page.evaluate(()=>go('glossary/'+encodeURIComponent('Conatus')));
  await page.locator('.glossary-item[data-name="conatus"]').waitFor();
  assert.match(await page.locator('.glossary-item[data-name="conatus"]').innerText(),/Éthique — Spinoza/);

  // V10.140: political cross-reading, distinct glossary regimes and reciprocal links.
  const politicalTerms=['Droit naturel','Droit civil','Multitude','Souveraineté','État','Institution','Concorde','Liberté','Puissance','Indignation','Affect','Patriciat'];
  const politicalPages=['route-law','route-being-immanence','route-subject','route-capital-control','route-history-becoming','interlude-emp-rat','interlude-prag','author-hume','work-es','author-foucault','work-foucault','work-ao','work-mp'];
  assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS[n]||!GLOSS_CONTEXTS[n]?.['Traité politique — Spinoza']||!AUTHOR_CONCEPTS['author-spinoza'].includes(n)),politicalTerms),[]);
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Droit naturel']?.['Léviathan — Hobbes']&&GLOSS_CONTEXTS['Institution']?.['Empirisme et subjectivité']&&GLOSS_CONTEXTS['Puissance']?.['Éthique — Spinoza']));
  for(const p of ['author-spinoza','work-spinoza']){
    await page.evaluate(p=>go(p),p);
    const panel=page.locator('[data-a1-tp-cross="'+p+'"]');
    await panel.waitFor();
    assert.equal(await panel.locator('[data-a1-tp-comparison]').count(),5);
    assert.equal(await panel.locator('[data-a1-tp-term]').count(),12);
    for(const target of politicalPages)assert.equal(await panel.locator('[data-a1-tp-target="'+target+'"]').count(),target==='route-law'?2:1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  for(const p of politicalPages){
    await page.evaluate(p=>go(p),p);
    const panel=page.locator('[data-a1-tp-cross="'+p+'"]');
    await panel.waitFor();
    assert.ok(await panel.getByRole('button',{name:'Spinoza · corpus original',exact:true}).isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.evaluate(()=>go('route-law'));
  await page.locator('[data-a1-tp-cross="route-law"] [data-a1-tp-comparison="0"] > summary').click();
  assert.match(await page.locator('[data-a1-tp-cross="route-law"] [data-a1-tp-comparison="0"] .bodytext').innerText(),/autorisation/);
  await page.locator('[data-a1-tp-cross="route-law"]').getByRole('button',{name:'Spinoza · corpus original',exact:true}).click();
  await page.locator('[data-a1-tp-cross="author-spinoza"]').waitFor();
  assert.equal(await page.locator('[data-a1-spinoza-tp-article]').count(),211);
  await page.evaluate(()=>go('glossary/'+encodeURIComponent('Droit naturel')));
  await page.locator('.glossary-item[data-name="droit naturel"]').waitFor();
  assert.match(await page.locator('.glossary-item[data-name="droit naturel"]').innerText(),/Traité politique — Spinoza/);
  assert.match(await page.locator('.glossary-item[data-name="droit naturel"]').innerText(),/Léviathan — Hobbes/);

  // V10.152 : couverture transversale, définitions et liens réciproques.
  const spinozaExtraTerms=['Substance','Attribut','Mode infini','Idée adéquate','Imagination','Nécessité','Liberté','Causalité immanente','Expression'];
  assert.deepEqual(await page.evaluate(names=>names.filter(n=>!GLOSS[n]||!GLOSS_CONTEXTS[n]?.['Éthique — Spinoza']||!AUTHOR_CONCEPTS['author-spinoza'].includes(n)),spinozaExtraTerms),[]);
  assert.match(await page.evaluate(()=>GLOSS_CONTEXTS['Conatus']['Éthique — Spinoza'].definition),/essence actuelle/);
  assert.match(await page.evaluate(()=>GLOSS_CONTEXTS['Éthologie']['Éthique — Spinoza'].definition),/reconstruction de Deleuze/);
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Liberté']?.['Traité politique — Spinoza']));
  const additionalSpinozaPages=['route-transc-genesis','route-sense-event','interlude-phenom','interlude-struct','interlude-psy','interlude-french-theory','interlude-analytic','work-dr','work-qlp','work-cc','author-descartes','author-leibniz','author-scot','author-nietzsche'];
  for(const p of ['author-spinoza','work-spinoza']){
    await page.evaluate(p=>go(p),p);
    const network=page.locator('[data-a1-spinoza-network="'+p+'"]');
    await network.waitFor();
    assert.equal(await network.locator('[data-a1-spinoza-network-group="route"] [data-a1-spinoza-network-entry]').count(),10);
    assert.equal(await network.locator('[data-a1-spinoza-network-group="interlude"] [data-a1-spinoza-network-entry]').count(),7);
    for(const target of additionalSpinozaPages)assert.equal(await network.locator('[data-a1-spinoza-network-entry="'+target+'"]').count(),1);
    const destinations=await network.locator('[data-a1-spinoza-network-entry]').evaluateAll(es=>es.map(e=>e.dataset.a1SpinozaNetworkEntry));
    assert.equal(new Set(destinations).size,destinations.length);
    assert.deepEqual(await page.evaluate(ps=>ps.filter(p=>typeof PAGE_HANDLERS[p]!=='function'),destinations),[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  for(const p of additionalSpinozaPages){
    await page.evaluate(p=>go(p),p);
    const panel=page.locator('[data-a1-spinoza-cross-page="'+p+'"]');
    await panel.waitFor();
    assert.ok(await panel.getByRole('button',{name:'Spinoza · textes originaux',exact:true}).isVisible());
    assert.ok(await panel.getByRole('button',{name:'Deleuze · deux commentaires',exact:true}).isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  await page.evaluate(()=>go('author-spinoza'));
  const network=page.locator('[data-a1-spinoza-network="author-spinoza"]');
  await network.locator('[data-a1-spinoza-network-group="work"] > summary').click();
  await network.locator('[data-a1-spinoza-network-entry="work-dr"] button').click();
  const drSpinoza=page.locator('[data-a1-spinoza-cross-page="work-dr"]');
  await drSpinoza.waitFor();
  await drSpinoza.getByRole('button',{name:'Spinoza · textes originaux',exact:true}).click();
  await page.locator('[data-a1-spinoza-network="author-spinoza"]').waitFor();


  // V10.238–241 — Proust : complément suivi sans remplacer les sections historiques.
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>go('work-proust'));
  const prAgenda=page.locator('[data-a1-proust-agenda]');
  await prAgenda.waitFor();
  assert.equal(await prAgenda.locator('[data-a1-proust-row]').count(),15);
  assert.equal(await page.locator('[data-a1-proust-depth]').count(),15);
  assert.equal(await page.locator('[data-a1-proust-unit]').count(),287);
  assert.equal(await page.locator('[data-a1-proust-lab]').count(),112);
  assert.equal(await page.locator('[data-a1-proust-depth] [data-a1-lds-depth-table]').count(),69);
  assert.equal(await page.locator('.a1matrix-card').count(),1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await prAgenda.locator('[data-a1-proust-row="I1"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I1');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I1');
  const prPanel=page.locator('#a1-proust-depth-I1');
  await prPanel.locator('[data-a1-proust-lab]').first().locator('summary').click();
  assert.ok(await prPanel.locator('[data-a1-proust-lab]').first().locator('p').last().isVisible());
  await prPanel.locator('[data-a1-proust-dest="author-bergson"]').click();
  const prBack=page.locator('#a1-proust-back-I1-author-bergson');
  await prBack.waitFor();
  assert.ok(await prBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).isVisible());
  await prBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.locator('#a1-proust-depth-I1').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I1');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I1');
  assert.equal(await page.evaluate(()=>A1_PROUST_LINKS.filter(([id,p])=>typeof PAGE_HANDLERS[p]!=='function').length),0);
  assert.equal(await page.evaluate(()=>A1_PROUST_GLOSS.filter(([name,id,ref,definition])=>!!GLOSS_CONTEXTS[name]?.['Proust et les signes']?.definition.includes(definition)).length),178);
  await page.locator('#a1-proust-depth-I2 [data-a1-proust-gloss="Rencontre"]').click();
  await page.locator('.glossary-item[data-name="rencontre"]').waitFor();
  assert.match(await page.locator('.glossary-item[data-name="rencontre"]').innerText(),/Proust et les signes/);


  // V10.239 : I.3–4, contextes séparés, pages de référence et navigation réciproque.
  await page.evaluate(()=>go('work-proust'));
  await page.locator('[data-a1-proust-row="I3"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I3');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I3');
  assert.equal(await page.locator('#a1-proust-depth-I3 [data-a1-proust-unit]').count(),18);
  assert.equal(await page.locator('#a1-proust-depth-I4 [data-a1-proust-unit]').count(),19);
  assert.equal(await page.locator('#a1-proust-depth-I3 [data-a1-proust-lab]').count(),6);
  assert.equal(await page.locator('#a1-proust-depth-I4 [data-a1-proust-lab]').count(),8);
  assert.equal(await page.locator('#a1-proust-depth-I4 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=26');
  assert.equal(await page.evaluate(()=>A1_PROUST_LINKS.length),240);
  await page.locator('[data-a1-proust-row="I4"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I4');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I4');
  await page.locator('#a1-proust-depth-I4 [data-a1-proust-dest="work-dr"]').click();
  const prDRBack=page.locator('#a1-proust-back-I4-work-dr');
  await prDRBack.waitFor();
  await prDRBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.locator('#a1-proust-depth-I4').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I4');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I4');
  await page.locator('#a1-proust-depth-I4 [data-a1-proust-gloss="Essence"]').click();
  const prEssence=page.locator('.glossary-item[data-name="essence"]');
  await prEssence.waitFor();
  assert.equal(await prEssence.locator('[data-a1-proust-gloss-context]').count(),9);
  assert.equal(await page.locator('[data-a1-proust-gloss-context]').count(),178);
  assert.match(await prEssence.locator('[data-a1-proust-gloss-context="I4"]').innerText(),/individualise/);
  await prEssence.locator('[data-a1-proust-gloss-context="I4"] button').click();
  await page.locator('#a1-proust-depth-I4').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I4');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I4');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.240 : I.5–6, deux types de séries, mémoire et navigation précise.
  await page.locator('[data-a1-proust-row="I5"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I5');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I5');
  assert.equal(await page.locator('#a1-proust-depth-I5 [data-a1-proust-unit]').count(),22);
  assert.equal(await page.locator('#a1-proust-depth-I6 [data-a1-proust-unit]').count(),24);
  assert.equal(await page.locator('#a1-proust-depth-I5 [data-a1-proust-lab]').count(),8);
  assert.equal(await page.locator('#a1-proust-depth-I6 [data-a1-proust-lab]').count(),10);
  assert.equal(await page.locator('#a1-proust-depth-I5 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=34');
  await page.locator('#a1-proust-depth-I5 [data-a1-proust-dest="work-bergson"]').click();
  const prBergsonBack=page.locator('#a1-proust-back-I5-work-bergson');
  await prBergsonBack.waitFor();
  await prBergsonBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.locator('#a1-proust-depth-I5').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I5');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I5');
  await page.locator('#a1-proust-depth-I5 [data-a1-proust-gloss="Mémoire involontaire"]').click();
  const prMemoire=page.locator('.glossary-item[data-name="memoire involontaire"]');
  await prMemoire.waitFor();
  assert.match(await prMemoire.locator('[data-a1-proust-gloss-context="I5"]').innerText(),/qualité actuelle/);
  await prMemoire.locator('[data-a1-proust-gloss-context="I5"] button').click();
  await page.locator('#a1-proust-depth-I5').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I5');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I5');
  await page.locator('[data-a1-proust-row="I6"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I6');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I6');
  await page.locator('#a1-proust-depth-I6 [data-a1-proust-dest="route-history-becoming"]').click();
  const prGroupBack=page.locator('#a1-proust-back-I6-route-history-becoming');
  await prGroupBack.waitFor();
  await prGroupBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.locator('#a1-proust-depth-I6').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I6');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I6');
  await page.locator('#a1-proust-depth-I6 [data-a1-proust-gloss="Groupe"]').click();
  const prGroupe=page.locator('.glossary-item[data-name="groupe"]');
  await prGroupe.waitFor();
  assert.match(await prGroupe.locator('[data-a1-proust-gloss-context="I6"]').innerText(),/caractères communs/);
  await prGroupe.locator('[data-a1-proust-gloss-context="I6"] button').click();
  await page.locator('#a1-proust-depth-I6').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I6');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I6');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.241 : première partie complète, sept critères et image de la pensée.
  assert.match(await page.locator('[data-a1-proust-progress]').innerText(),/Première partie : 8\/8/);
  assert.equal(await page.locator('#a1-proust-depth-I7 [data-a1-proust-unit]').count(),22);
  assert.equal(await page.locator('#a1-proust-depth-IC [data-a1-proust-unit]').count(),19);
  assert.equal(await page.locator('#a1-proust-depth-I7 [data-a1-proust-lab]').count(),9);
  assert.equal(await page.locator('#a1-proust-depth-IC [data-a1-proust-lab]').count(),10);
  await page.locator('[data-a1-proust-row="I7"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I7');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I7');
  const prMatrix=page.locator('#a1-proust-depth-I7 [data-a1-lds-depth-table]').first();
  assert.equal(await prMatrix.locator('tbody tr').count(),7);
  assert.equal(await prMatrix.locator('thead th').count(),5);
  assert.ok(await page.evaluate(()=>['I7','IC'].every(id=>{const panel=document.getElementById('a1-proust-depth-'+id);return !!(panel.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(panel.querySelector('[data-a1-proust-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)})));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a1-proust-depth-I7 [data-a1-proust-dest="route-time"]').click();
  const prTimeBack=page.locator('#a1-proust-back-I7-route-time');
  await prTimeBack.waitFor();
  await prTimeBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.locator('#a1-proust-depth-I7').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-I7');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-I7');
  await page.locator('[data-a1-proust-row="IC"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-IC');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-IC');
  assert.equal(await page.locator('#a1-proust-depth-IC [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=58');
  await page.locator('#a1-proust-depth-IC [data-a1-proust-dest="work-dr"]').click();
  const prThinkBack=page.locator('#a1-proust-back-IC-work-dr');
  await prThinkBack.waitFor();
  await prThinkBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.locator('#a1-proust-depth-IC').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-IC');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-IC');
  await page.locator('#a1-proust-depth-IC [data-a1-proust-gloss="Exercice transcendant"]').click();
  const prExercice=page.locator('.glossary-item[data-name="exercice transcendant"]');
  await prExercice.waitFor();
  assert.match(await prExercice.locator('[data-a1-proust-gloss-context="IC"]').innerText(),/limite propre/);
  await prExercice.locator('[data-a1-proust-gloss-context="IC"] button').click();
  await page.locator('#a1-proust-depth-IC').waitFor();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-IC');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-IC');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.242 : Antilogos et Les boîtes et les vases, deux tableaux directeurs, transversale.
  assert.match(await page.locator('[data-a1-proust-progress]').innerText(),/15\/15 unités approfondies/);
  for(const [id,rep,lab,rows] of [['II1',21,8,5],['II2',26,10,6]]){
    await page.locator('[data-a1-proust-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-'+id);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-'+id);
    const panel=page.locator('#a1-proust-depth-'+id);
    assert.equal(await panel.locator('[data-a1-proust-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-proust-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-proust-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('#a1-proust-depth-II1 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=64');
  assert.equal(await page.locator('#a1-proust-depth-II2 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=71');
  await page.locator('#a1-proust-depth-II2 [data-a1-proust-dest="work-mp"]').click();
  const prTransBack=page.locator('#a1-proust-back-II2-work-mp');
  await prTransBack.waitFor();
  await prTransBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-II2');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-II2');
  await page.locator('#a1-proust-depth-II2 [data-a1-proust-gloss="Transversale"]').click();
  const prTrans=page.locator('.glossary-item[data-name="transversale"]');
  await prTrans.waitFor();
  assert.match(await prTrans.locator('[data-a1-proust-gloss-context="II2"]').innerText(),/dimension supplémentaire/);
  await prTrans.locator('[data-a1-proust-gloss-context="II2"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-II2');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-II2');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.equal(await page.evaluate(()=>A1_PROUST_LINKS.length),240);


  // V10.243 : les trois niveaux et les trois machines, distinction de leurs axes.
  for(const [id,rep,lab,rows] of [['II3',20,8,3],['II4',25,10,3]]){
    await page.locator('[data-a1-proust-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-'+id);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-'+id);
    const panel=page.locator('#a1-proust-depth-'+id);
    assert.equal(await panel.locator('[data-a1-proust-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-proust-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-proust-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('#a1-proust-depth-II3 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=80');
  assert.equal(await page.locator('#a1-proust-depth-II4 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=88');
  await page.locator('#a1-proust-depth-II4 [data-a1-proust-dest="work-dr"]').click();
  const prMachineBack=page.locator('#a1-proust-back-II4-work-dr');
  await prMachineBack.waitFor();
  await prMachineBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-II4');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-II4');
  await page.locator('#a1-proust-depth-II4 [data-a1-proust-gloss="Mouvement forcé"]').click();
  const prMovement=page.locator('.glossary-item[data-name="mouvement force"]');
  await prMovement.waitFor();
  assert.match(await prMovement.locator('[data-a1-proust-gloss-context="II4"]').innerText(),/distance entre états temporels/);
  await prMovement.locator('[data-a1-proust-gloss-context="II4"] button').click();
  await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-II4');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-II4');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#a1-proust-depth-II4 [data-a1-proust-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-proust-depth-II4 [data-a1-proust-lab]').first().locator('p').last().isVisible());


  // V10.244 : le style et le narrateur-araignée, fin de la lecture suivie.
  assert.match(await page.locator('[data-a1-proust-progress]').innerText(),/deuxième partie : 6\/6/);
  for(const [id,rep,lab,rows] of [['II5',22,8,4],['IIC',24,9,4]]){
    await page.locator('[data-a1-proust-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-proust-depth-'+id);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-'+id);
    const panel=page.locator('#a1-proust-depth-'+id);
    assert.equal(await panel.locator('[data-a1-proust-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-proust-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-proust-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('#a1-proust-depth-II5 [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=97');
  assert.equal(await page.locator('#a1-proust-depth-IIC [data-a1-proust-unit]').first().locator('a').getAttribute('href'),'https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Proust-et-les-signes-PUF-1964.pdf#page=103');
  await page.locator('#a1-proust-depth-II5 [data-a1-proust-dest="author-leibniz"]').click();
  const prStyleBack=page.locator('#a1-proust-back-II5-author-leibniz');
  await prStyleBack.waitFor();
  await prStyleBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-depth-II5');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-II5');
  await page.locator('#a1-proust-depth-IIC [data-a1-proust-gloss="Corps sans organes"]').click();
  const prSpider=page.locator('.glossary-item[data-name="corps sans organes"]');
  await prSpider.waitFor();
  assert.match(await prSpider.locator('[data-a1-proust-gloss-context="IIC"]').innerText(),/non prescription corporelle/);
  await prSpider.locator('[data-a1-proust-gloss-context="IIC"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-depth-IIC');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'a1-proust-depth-IIC');
  await page.locator('#a1-proust-depth-IIC [data-a1-proust-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-proust-depth-IIC [data-a1-proust-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.245 : parcours d'entrée, rhizome qualifié et distinctions du glossaire.
  assert.equal(await page.locator('#a1-proust-themes [data-a1-proust-theme]').count(),6);
  assert.equal(await page.locator('#a1-proust-notions [data-a1-proust-index-term]').count(),93);
  assert.equal(await page.locator('#a1-proust-rhizome [data-a1-proust-network-dossier]').count(),46);
  assert.equal(await page.locator('#a1-proust-rhizome [data-a1-proust-network-reserve]').count(),4);
  assert.equal(await page.evaluate(()=>new Set(A1_PROUST_THEMES.flatMap(r=>r[3])).size),15);
  assert.equal(await page.evaluate(()=>A1_PROUST_TERRITORIES.filter(r=>r[0].startsWith('route-')).length),10);
  assert.equal(await page.evaluate(()=>A1_PROUST_TERRITORIES.filter(r=>r[0].startsWith('interlude-')).length),7);
  const prNetworkRoutes=page.locator('#a1-proust-rhizome [data-a1-proust-network-group="route-"]');
  await prNetworkRoutes.locator('summary').click();
  assert.equal(await prNetworkRoutes.locator('[data-a1-proust-network-dossier]').count(),8);
  await prNetworkRoutes.locator('[data-a1-proust-network-dossier="route-time"] button').click();
  const prRouteIndex=page.locator('[data-a1-proust-local-index="route-time"]');
  await prRouteIndex.waitFor();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-back-I2-route-time');
  assert.match(await page.locator('[data-a1-proust-territory="route-time"]').innerText(),/ne sont ni les trois synthèses/);
  await prRouteIndex.locator('summary').click();
  await prRouteIndex.locator('[data-a1-proust-focus="a1-proust-back-I5-route-time"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-back-I5-route-time');
  await page.locator('#a1-proust-back-I5-route-time').getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-depth-I5');
  await page.evaluate(()=>go('author-proust'));
  const prAuthorThemes=page.locator('[data-a1-proust-themes="author"]');
  await prAuthorThemes.waitFor();
  assert.equal(await prAuthorThemes.locator('[data-a1-proust-theme]').count(),6);
  await prAuthorThemes.locator('[data-a1-proust-theme="0"] [data-a1-proust-focus="a1-proust-depth-IC"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-depth-IC');
  await page.locator('#a1-proust-depth-IC [data-a1-proust-gloss="Recognition"]').click();
  const prRecogn=page.locator('.glossary-item[data-name="recognition"]');
  await prRecogn.waitFor();
  assert.equal(await prRecogn.count(),1);
  assert.match(await prRecogn.locator('button').first().innerText(),/Récognition/);
  assert.equal(await prRecogn.locator('[data-a1-dr-gloss-course="Récognition"]').count(),1);
  assert.equal(await prRecogn.locator('[data-a1-proust-gloss-context="IC"]').count(),1);
  assert.equal(await prRecogn.locator('.regime-heading').filter({hasText:'Différence et répétition'}).count(),1);
  assert.equal(await prRecogn.locator('.regime-heading').filter({hasText:'Proust et les signes'}).count(),1);
  assert.equal(await page.locator('[data-a1-proust-distinction]').count(),13);
  assert.match(await prRecogn.locator('[data-a1-proust-distinction]').innerText(),/libellé français/);
  await prRecogn.locator('[data-a1-proust-gloss-context="IC"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-proust-depth-IC');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.246 : ouverture de L'Anti-Œdipe, deux sections et architecture de 32 unités.
  await page.evaluate(()=>go('work-ao'));
  const aoAgenda=page.locator('[data-a1-ao-agenda]');
  await aoAgenda.waitFor();
  assert.equal(await aoAgenda.locator('[data-a1-ao-row]').count(),32);
  assert.equal(await aoAgenda.locator('[data-a1-ao-part]').count(),5);
  assert.deepEqual(await aoAgenda.locator('[data-a1-ao-part]').evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('[data-a1-ao-row]').length)),[6,9,11,5,1]);
  assert.match(await page.locator('[data-a1-ao-progress]').innerText(),/32\/32 unités approfondies/);
  assert.equal(await page.locator('[data-a1-ao-depth]').count(),32);
  assert.equal(await page.locator('[data-a1-ao-unit]').count(),1104);
  assert.equal(await page.locator('[data-a1-ao-lab]').count(),407);
  assert.equal(await page.locator('[data-a1-ao-depth] [data-a1-lds-depth-table]').count(),232);
  assert.equal(await page.locator('.a1matrix-card').count(),1);
  assert.equal(await page.evaluate(()=>A1_AO_LINKS.length),781);
  assert.equal(await page.evaluate(()=>A1_AO_LINKS.filter(([id,p])=>typeof PAGE_HANDLERS[p]!=='function').length),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.266: lecture compacte, distinctions réciproques et navigation transversale.
  const aoOverview266=page.locator('[data-a1-ao-overview]');
  assert.equal(await aoOverview266.count(),1);
  assert.equal(await page.locator('[data-a1-ao-panel-body]').count(),32);
  assert.equal(await page.locator('[data-a1-ao-panel-body][open]').count(),0);
  assert.equal(await aoOverview266.locator('[data-a1-ao-distinction]').count(),13);
  assert.equal(await aoAgenda.locator('[data-a1-ao-row="I1"] td a').count(),1);
  assert.match(await aoAgenda.locator('[data-a1-ao-row="I1"] td a').innerText(),/p\. 9–16/);
  await aoOverview266.locator('[data-a1-ao-read-all]').click();
  assert.equal(await page.locator('[data-a1-ao-panel-body][open]').count(),32);
  await aoOverview266.locator('[data-a1-ao-read-compact]').click();
  assert.equal(await page.locator('[data-a1-ao-panel-body][open]').count(),0);
  await aoOverview266.locator('[data-a1-ao-focus="a1-ao-chapter-II"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-chapter-II');
  const aoNetwork266=page.locator('[data-a1-ao-network-index]');
  assert.equal(await aoNetwork266.locator('[data-a1-ao-network-group] button').count(),86);
  assert.equal(await aoNetwork266.locator('[data-a1-ao-network-group="interlude-"] button').count(),7);
  assert.equal(await aoNetwork266.locator('[data-a1-ao-network-group="transversal-"] button').count(),6);
  await aoNetwork266.locator('[data-a1-ao-network-group="interlude-"] summary').click();
  await aoNetwork266.locator('[data-a1-ao-dest="interlude-analytic"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-network-interlude-analytic');
  const aoHub266=page.locator('#a1-ao-network-interlude-analytic');
  await aoHub266.locator('[data-a1-ao-back-part="II"] summary').click();
  await aoHub266.locator('#a1-ao-back-II4-interlude-analytic button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II4');
  assert.ok(await page.locator('#a1-ao-depth-II4 [data-a1-ao-panel-body]').evaluate(n=>n.open));
  await page.locator('#a1-ao-depth-II4 [data-a1-ao-dest="interlude-analytic"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-back-II4-interlude-analytic');
  assert.ok(await page.locator('#a1-ao-back-II4-interlude-analytic').isVisible());
  await page.locator('#a1-ao-back-II4-interlude-analytic button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II4');
  await page.locator('#a1-ao-depth-II4 [data-a1-ao-gloss="Synthèse disjonctive"]').click();
  const aoCompare266=page.locator('.glossary-item[data-name="synthese disjonctive"] [data-a1-ao-distinction]').filter({hasText:'Synthèse conjonctive'});
  await aoCompare266.waitFor();
  await aoCompare266.locator('[data-a1-ao-compare-term="Synthèse conjonctive"]').click();
  await page.locator('.glossary-item[data-name="synthese conjonctive"] [data-a1-ao-compare-term="Synthèse disjonctive"]').waitFor();
  await page.evaluate(()=>go('work-ao'));
  await aoAgenda.waitFor();
  for(const [id,rep,lab,rows,pg] of [['I1',23,8,3,9],['I2',25,9,4,16]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://excerpts.numilog.com/books/9782707300676.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  if(!await page.locator('#a1-ao-depth-I2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I2 [data-a1-ao-dest="author-marx"]').click();
  const aoMarxBack=page.locator('#a1-ao-back-I2-author-marx');
  await aoMarxBack.waitFor();
  await aoMarxBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I2');
  if(!await page.locator('#a1-ao-depth-I2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I2 [data-a1-ao-gloss="Corps sans organes"]').click();
  const aoCsO=page.locator('.glossary-item[data-name="corps sans organes"]');
  await aoCsO.waitFor();
  assert.equal(await page.locator('[data-a1-ao-gloss-context]').count(),846);
  assert.equal(await page.locator('[data-a1-proust-gloss-context]').count(),178);
  assert.match(await aoCsO.locator('[data-a1-ao-gloss-context="I2"]').innerText(),/Surface qui résiste/);
  assert.equal(await aoCsO.locator('[data-a1-proust-gloss-context="IIC"]').count(),1);
  await aoCsO.locator('[data-a1-ao-gloss-context="I2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I2');
  await page.locator('#a1-ao-depth-I2 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-I2 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.247 : sujet, psychiatrie matérialiste, distinction des paginations et des régimes.
  assert.match(await aoAgenda.innerText(),/Deux paginations sont distinguées/);
  assert.match(await aoAgenda.locator('[data-a1-ao-row="I3"]').innerText(),/24/);
  assert.match(await aoAgenda.locator('[data-a1-ao-row="I4"]').innerText(),/31/);
  for(const [id,rep,lab,rows,pg] of [['I3',25,10,3,22],['I4',33,12,4,29]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.match(await panel.locator('[data-a1-ao-unit]').first().locator('a').innerText(),/fac-similé/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  if(!await page.locator('#a1-ao-depth-I3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I3 [data-a1-ao-dest="author-klossowski"]').click();
  const aoKlossBack=page.locator('#a1-ao-back-I3-author-klossowski');
  await aoKlossBack.waitFor();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-back-I3-author-klossowski');
  await aoKlossBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I3');
  if(!await page.locator('#a1-ao-depth-I3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I3 [data-a1-ao-gloss="Synthèse conjonctive"]').click();
  const aoConj=page.locator('.glossary-item[data-name="synthese conjonctive"]');
  await aoConj.waitFor();
  assert.equal(await aoConj.count(),1);
  assert.equal(await aoConj.locator('.regime-heading').filter({hasText:'Logique du sens'}).count(),1);
  assert.equal(await aoConj.locator('.regime-heading').filter({hasText:'L’Anti-Œdipe'}).count(),1);
  assert.match(await aoConj.locator('[data-a1-ao-gloss-context="I3"]').innerText(),/attribution subjective/);
  await aoConj.locator('[data-a1-ao-gloss-context="I3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I3');
  if(!await page.locator('#a1-ao-depth-I4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I4 [data-a1-ao-dest="author-reich"]').click();
  const aoReichBack=page.locator('#a1-ao-back-I4-author-reich');
  await aoReichBack.waitFor();
  await aoReichBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I4');
  if(!await page.locator('#a1-ao-depth-I4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I4 [data-a1-ao-gloss="Manque"]').click();
  const aoManque=page.locator('.glossary-item[data-name="manque"]');
  await aoManque.waitFor();
  assert.equal(await aoManque.count(),1);
  assert.match(await aoManque.locator('[data-a1-ao-gloss-context="I4"]').innerText(),/absence réelle/);
  await aoManque.locator('[data-a1-ao-gloss-context="I4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I4');
  await page.locator('#a1-ao-depth-I4 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-I4 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.248 : chapitre I complet, carte directrice propre au chapitre et deux modes de composition.
  const aoChapter=page.locator('[data-a1-ao-chapter="I"]');
  assert.equal(await aoChapter.count(),1);
  assert.equal(await aoChapter.locator('[data-a1-ao-chapter-row]').count(),6);
  assert.equal(await aoChapter.locator('[data-a1-ao-chapter-table] thead th').count(),4);
  assert.match(await aoAgenda.locator('[data-a1-ao-part="I"] summary').innerText(),/6\/6/);
  assert.match(await aoChapter.innerText(),/Trois types de coupures/);
  await aoChapter.locator('[data-a1-ao-chapter-row="I5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I5');
  for(const [id,rep,lab,rows,pg] of [['I5',25,10,3,43],['I6',30,12,4,50]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),6);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  if(!await page.locator('#a1-ao-depth-I5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I5 [data-a1-ao-dest="author-lacan"]').click();
  const aoLacanBack=page.locator('#a1-ao-back-I5-author-lacan');
  await aoLacanBack.waitFor();
  await aoLacanBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I5');
  if(!await page.locator('#a1-ao-depth-I5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I5 [data-a1-ao-gloss="Signifiant"]').click();
  const aoSign=page.locator('.glossary-item[data-name="signifiant"]');
  await aoSign.waitFor();
  assert.equal(await aoSign.count(),1);
  assert.equal(await aoSign.locator('.regime-heading').filter({hasText:'Logique du sens'}).count(),1);
  assert.equal(await aoSign.locator('.regime-heading').filter({hasText:'L’Anti-Œdipe'}).count(),1);
  assert.match(await aoSign.locator('[data-a1-ao-gloss-context="I5"]').innerText(),/principe signifiant unique/);
  await aoSign.locator('[data-a1-ao-gloss-context="I5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I5');
  if(!await page.locator('#a1-ao-depth-I6 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I6 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I6 [data-a1-ao-dest="work-proust"]').click();
  const aoProustBack=page.locator('#a1-ao-back-I6-work-proust');
  await aoProustBack.waitFor();
  await aoProustBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I6');
  if(!await page.locator('#a1-ao-depth-I6 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-I6 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-I6 [data-a1-ao-gloss="Anœdipien"]').click();
  const aoAn=page.locator('.glossary-item[data-name="anœdipien"]');
  await aoAn.waitFor();
  assert.equal(await aoAn.count(),1);
  assert.match(await aoAn.locator('[data-a1-ao-gloss-context="I6"]').innerText(),/absence de famille/);
  await aoAn.locator('[data-a1-ao-gloss-context="I6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-I6');
  await page.locator('#a1-ao-depth-I6 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-I6 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.249 : ouverture du chapitre II, trois lectures de Freud, distinction des sources.
  assert.match(await aoAgenda.locator('[data-a1-ao-part="II"] summary').innerText(),/9\/9/);
  if(!await aoAgenda.locator('[data-a1-ao-part="II"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="II"] summary').click();
  for(const [id,rep,lab,tables,pg] of [['II1',20,8,5,60],['II2',35,12,7,66]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),3);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('[data-a1-ao-freud-source]').getAttribute('href'),'https://www.loc.gov/exhibits/freud/ex/58a.html');
  if(!await page.locator('#a1-ao-depth-II2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II2 [data-a1-ao-dest="author-freud"]').click();
  const aoFreudBack=page.locator('#a1-ao-back-II2-author-freud');
  await aoFreudBack.waitFor();
  await aoFreudBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II2');
  if(!await page.locator('#a1-ao-depth-II2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II2 [data-a1-ao-gloss="Groupe-sujet"]').click();
  const aoGroupeSujet=page.locator('.glossary-item[data-name="groupe-sujet"]');
  await aoGroupeSujet.waitFor();
  assert.equal(await aoGroupeSujet.count(),1);
  assert.match(await aoGroupeSujet.locator('[data-a1-ao-gloss-context="II2"]').innerText(),/rend discutables/);
  await aoGroupeSujet.locator('[data-a1-ao-gloss-context="II2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II2');
  await page.locator('#a1-ao-depth-II2 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-II2 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.250 : les deux usages des synthèses connective et disjonctive.
  if(!await aoAgenda.locator('[data-a1-ao-part="II"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="II"] summary').click();
  for(const [id,rep,lab,tables,pg] of [['II3',31,10,7,80],['II4',34,11,8,89]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),4);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('[data-a1-ao-kant-source]').getAttribute('href'),'https://web.stanford.edu/class/history34q/readings/Kant/CritiqueIdeals.html');
  assert.equal(await page.locator('[data-a1-ao-bateson-source]').getAttribute('href'),'https://onlinelibrary.wiley.com/doi/pdf/10.1002/bs.3830010402');
  if(!await page.locator('#a1-ao-depth-II3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II3 [data-a1-ao-dest="work-proust"]').click();
  const aoProustII3Back=page.locator('#a1-ao-back-II3-work-proust');
  await aoProustII3Back.waitFor();
  await aoProustII3Back.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II3');
  if(!await page.locator('#a1-ao-depth-II3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II3 [data-a1-ao-gloss="Paralogisme"]').click();
  const aoParal=page.locator('.glossary-item[data-name="paralogisme"]');
  await aoParal.waitFor();
  assert.equal(await aoParal.count(),1);
  assert.match(await aoParal.locator('[data-a1-ao-gloss-context="II3"]').innerText(),/Premier paralogisme/);
  assert.match(await aoParal.locator('[data-a1-ao-gloss-context="II4"]').innerText(),/Deuxième paralogisme/);
  await aoParal.locator('[data-a1-ao-gloss-context="II4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II4');
  if(!await page.locator('#a1-ao-depth-II4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II4 [data-a1-ao-dest="author-bateson"]').click();
  const aoBatesonBack=page.locator('#a1-ao-back-II4-author-bateson');
  await aoBatesonBack.waitFor();
  await aoBatesonBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II4');
  if(!await page.locator('#a1-ao-depth-II4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II4 [data-a1-ao-gloss="Double contrainte"]').click();
  const aoDouble=page.locator('.glossary-item[data-name="double contrainte"]');
  await aoDouble.waitFor();
  assert.equal(await aoDouble.count(),1);
  assert.match(await aoDouble.locator('[data-a1-ao-gloss-context="II4"]').innerText(),/choix imposé/);
  await aoDouble.locator('[data-a1-ao-gloss-context="II4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II4');
  await page.locator('#a1-ao-depth-II4 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-II4 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  // V10.251 : synthèse conjonctive, application et récapitulation des trois usages.
  if(!await aoAgenda.locator('[data-a1-ao-part="II"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="II"] summary').click();
  for(const [id,rep,lab,tables,rows,pg] of [['II5',54,15,9,5,100],['II6',23,10,5,3,126]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  const aoSynthTable=page.locator('#a1-ao-depth-II6 [data-a1-lds-depth-table]').first();
  assert.equal(await aoSynthTable.locator('thead th').count(),5);
  for(const term of ['Extrapolation','Double contrainte','Application'])assert.ok((await aoSynthTable.innerText()).includes(term));
  assert.equal(await page.locator('[data-a1-ao-bergson-source]').getAttribute('href'),'https://fr.wikisource.org/wiki/L%E2%80%99%C3%89volution_cr%C3%A9atrice/Chapitre_I');
  assert.equal(await page.locator('[data-a1-ao-fanon-source]').getAttribute('href'),'https://hurlus.fr/fanon1961_damnes/fanon1961_damnes.pdf#page=68');
  if(!await page.locator('#a1-ao-depth-II5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II5 [data-a1-ao-dest="author-fanon"]').click();
  const aoFanonBack=page.locator('#a1-ao-back-II5-author-fanon');
  await aoFanonBack.waitFor();
  await aoFanonBack.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II5');
  if(!await page.locator('#a1-ao-depth-II5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II5 [data-a1-ao-gloss="Application"]').click();
  const aoApp=page.locator('.glossary-item[data-name="application"]');
  await aoApp.waitFor();
  assert.equal(await aoApp.count(),1);
  assert.match(await aoApp.locator('[data-a1-ao-gloss-context="II5"]').innerText(),/équivalences familiales/);
  assert.match(await aoApp.locator('[data-a1-ao-gloss-context="II6"]').innerText(),/ensemble d’arrivée|ensemble d'arrivée/i);
  await aoApp.locator('[data-a1-ao-gloss-context="II6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II6');
  if(!await page.locator('#a1-ao-depth-II6 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II6 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II6 [data-a1-ao-gloss="Synthèse conjonctive"]').click();
  const aoConjRecap=page.locator('.glossary-item[data-name="synthese conjonctive"]');
  await aoConjRecap.waitFor();
  assert.equal(await aoConjRecap.count(),1);
  assert.equal(await aoConjRecap.locator('.regime-heading').filter({hasText:'Logique du sens'}).count(),1);
  assert.match(await aoConjRecap.locator('[data-a1-ao-gloss-context="II6"]').innerText(),/application/);
  await aoConjRecap.locator('[data-a1-ao-gloss-context="II6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II6');
  await page.locator('#a1-ao-depth-II6 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-II6 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.252 : chapitre II complet, carte directrice et cinq paralogismes.
  const aoChapterII=page.locator('[data-a1-ao-chapter="II"]');
  assert.equal(await aoChapterII.count(),1);
  assert.equal(await aoChapterII.locator('[data-a1-ao-chapter-row]').count(),9);
  assert.equal(await aoChapterII.locator('[data-a1-ao-chapter-table] thead th').count(),4);
  assert.equal(await aoChapterII.locator('[data-a1-ao-paralogisms] tbody tr').count(),5);
  for(const term of ['Extrapolation','Double contrainte','Application','Déplacement','Après-coup'])assert.ok((await aoChapterII.locator('[data-a1-ao-paralogisms]').innerText()).includes(term));
  await aoChapterII.locator('[data-a1-ao-chapter-row="II7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II7');
  if(!await aoAgenda.locator('[data-a1-ao-part="II"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="II"] summary').click();
  for(const [id,rep,lab,tables,rows,pg] of [['II7',30,10,6,5,134],['II8',29,11,6,5,145],['II9',24,9,5,5,155]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('[data-a1-ao-freud24-source]').getAttribute('href'),'https://lutecium.org/ftp/Freud/pdf/1924_neurosis_and_psychosis.pdf#page=1');
  assert.equal(await page.locator('[data-a1-ao-freud24-loss-source]').getAttribute('href'),'https://www.freudedition.net/en/werke/der-realitatsverlust-bei-neurose-und-psychose/druckschrift-0');
  assert.equal(await page.locator('[data-a1-ao-turner-source]').getAttribute('href'),'https://www.museunacional.cat/en/turner-light-colour');
  if(!await page.locator('#a1-ao-depth-II7 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II7 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II7 [data-a1-ao-dest="author-reich"]').click();
  const aoReichII7=page.locator('#a1-ao-back-II7-author-reich');
  await aoReichII7.waitFor();
  await aoReichII7.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II7');
  if(!await page.locator('#a1-ao-depth-II7 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II7 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II7 [data-a1-ao-gloss="Paralogisme"]').click();
  const aoParalII7=page.locator('.glossary-item[data-name="paralogisme"]');
  await aoParalII7.waitFor();
  assert.equal(await aoParalII7.count(),1);
  assert.match(await aoParalII7.locator('[data-a1-ao-gloss-context="II7"]').innerText(),/Quatrième paralogisme/);
  assert.match(await aoParalII7.locator('[data-a1-ao-gloss-context="II8"]').innerText(),/Cinquième paralogisme/);
  await aoParalII7.locator('[data-a1-ao-gloss-context="II8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II8');
  if(!await page.locator('#a1-ao-depth-II8 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-II8 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-II8 [data-a1-ao-gloss="Facteur actuel"]').click();
  const aoFacteur=page.locator('.glossary-item[data-name="facteur actuel"]');
  await aoFacteur.waitFor();
  assert.equal(await aoFacteur.count(),1);
  assert.match(await aoFacteur.locator('[data-a1-ao-gloss-context="II8"]').innerText(),/rapport effectif/);
  await aoFacteur.locator('[data-a1-ao-gloss-context="II8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-II8');
  await page.locator('#a1-ao-depth-II8 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-II8 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.253 : socius inscripteur, machine territoriale et distinction filiation/alliance.
  assert.match(await aoAgenda.locator('[data-a1-ao-part="III"] summary').innerText(),/11\/11/);
  if(!await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="III"] summary').click();
  for(const [id,rep,lab,tables,rows,pg] of [['III1',23,8,6,6,163],['III2',29,10,6,6,170]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.equal(await page.locator('[data-a1-ao-marx253-source]').getAttribute('href'),'https://www.persee.fr/doc/homso_0018-4306_1966_num_1_1_951');
  assert.equal(await page.locator('[data-a1-ao-nietzsche253-source]').getAttribute('href'),'https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Deuxi%C3%A8me_dissertation');
  assert.equal(await page.locator('[data-a1-ao-janvier253-source]').getAttribute('href'),'https://orbi.uliege.be/handle/2268/140986');
  if(!await page.locator('#a1-ao-depth-III1 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III1 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III1 [data-a1-ao-dest="author-marx"]').click();
  const aoMarxIII1=page.locator('#a1-ao-back-III1-author-marx');
  await aoMarxIII1.waitFor();
  await aoMarxIII1.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III1');
  if(!await page.locator('#a1-ao-depth-III1 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III1 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III1 [data-a1-ao-gloss="Socius"]').click();
  const aoSociusIII=page.locator('.glossary-item[data-name="socius"]');
  await aoSociusIII.waitFor();
  assert.equal(await aoSociusIII.count(),1);
  assert.match(await aoSociusIII.locator('[data-a1-ao-gloss-context="III1"]').innerText(),/Surface sociale/);
  await aoSociusIII.locator('[data-a1-ao-gloss-context="III2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III2');
  if(!await page.locator('#a1-ao-depth-III2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III2 [data-a1-ao-gloss="Dette"]').click();
  const aoDetteIII=page.locator('.glossary-item[data-name="dette"]');
  await aoDetteIII.waitFor();
  assert.equal(await aoDetteIII.count(),1);
  assert.match(await aoDetteIII.locator('[data-a1-ao-gloss-context="III2"]').innerText(),/Relation persistante/);
  assert.equal(await aoDetteIII.locator('.regime-heading').filter({hasText:'Nietzsche et la philosophie'}).count(),1);
  assert.equal(await aoDetteIII.locator('.regime-heading').filter({hasText:'Critique et clinique'}).count(),1);
  await aoDetteIII.locator('[data-a1-ao-gloss-context="III2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III2');
  if(!await page.locator('#a1-ao-depth-III2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III2 [data-a1-ao-dest="author-levi-strauss"]').click();
  const aoLeviIII2=page.locator('#a1-ao-back-III2-author-levi-strauss');
  await aoLeviIII2.waitFor();
  await aoLeviIII2.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III2');
  await page.locator('#a1-ao-depth-III2 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III2 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.254 : problème d'Œdipe, ethnologie et cinq sens de limite.
  if(!await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="III"] summary').click();
  for(const [id,rep,lab,tables,rows,pg] of [['III3',26,8,6,6,181],['III4',38,12,7,7,196]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  const aoFiveLimits=page.locator('#a1-ao-depth-III4 [data-a1-lds-depth-table]').nth(1);
  assert.equal(await aoFiveLimits.locator('tbody tr').count(),5);
  for(const term of ['Absolue','Relative','Réelle','Imaginaire','Déplacée'])assert.ok((await aoFiveLimits.innerText()).includes(term));
  const aoThreeInstances=page.locator('#a1-ao-depth-III3 [data-a1-lds-depth-table]').nth(2);
  assert.equal(await aoThreeInstances.locator('tbody tr').count(),3);
  assert.equal(await page.locator('[data-a1-ao-loeffler254-source]').getAttribute('href'),'https://www.persee.fr/doc/hom_0439-4216_1966_num_6_3_366819');
  assert.equal(await page.locator('[data-a1-ao-turner254-source]').getAttribute('href'),'https://cornellpress.cornell.edu/book/9780801491016/the-forest-of-symbols/');
  assert.equal(await page.locator('[data-a1-ao-limits254-source]').getAttribute('href'),'https://jugurtha.noblogs.org/files/2018/02/Deleuze_-Gilles-_Capitalisme-et-schizophrenie-1_-L%25E2%2580%2599Anti-%25C5%2592dipe.pdf#page=102');
  if(!await page.locator('#a1-ao-depth-III3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III3 [data-a1-ao-dest="author-levi-strauss"]').click();
  const aoLeviIII3=page.locator('#a1-ao-back-III3-author-levi-strauss');
  await aoLeviIII3.waitFor();
  await aoLeviIII3.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III3');
  if(!await page.locator('#a1-ao-depth-III3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III3 [data-a1-ao-gloss="Représenté déplacé"]').click();
  const aoRepDeplace=page.locator('.glossary-item[data-name="represente deplace"]');
  await aoRepDeplace.waitFor();
  assert.equal(await aoRepDeplace.count(),1);
  assert.match(await aoRepDeplace.locator('[data-a1-ao-gloss-context="III3"]').innerText(),/Image de la limite/);
  await aoRepDeplace.locator('[data-a1-ao-gloss-context="III4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III4');
  if(!await page.locator('#a1-ao-depth-III4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III4 [data-a1-ao-gloss="Limite déplacée"]').click();
  const aoLimitDeplace=page.locator('.glossary-item[data-name="limite deplacee"]');
  await aoLimitDeplace.waitFor();
  assert.equal(await aoLimitDeplace.count(),1);
  assert.match(await aoLimitDeplace.locator('[data-a1-ao-gloss-context="III4"]').innerText(),/Report de la limite/);
  await aoLimitDeplace.locator('[data-a1-ao-gloss-context="III4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III4');
  if(!await page.locator('#a1-ao-depth-III4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III4 [data-a1-ao-dest="author-fanon"]').click();
  const aoFanonIII4=page.locator('#a1-ao-back-III4-author-fanon');
  await aoFanonIII4.waitFor();
  await aoFanonIII4.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III4');
  await page.locator('#a1-ao-depth-III4 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III4 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.255 : représentation territoriale, cinq postulats et double inscription impériale.
  if(!await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="III"] summary').click();
  for(const [id,rep,lab,tables,rows,pg] of [['III5',26,10,6,7,218],['III6',26,10,6,7,228]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  const aoFivePostulates=page.locator('#a1-ao-depth-III5 [data-a1-lds-depth-table]').nth(1);
  assert.equal(await aoFivePostulates.locator('tbody tr').count(),5);
  for(const term of ['Alliance dérivée','Combinaison logique','équilibre de départ','statistiquement fermé','circulation'])assert.ok((await aoFivePostulates.innerText()).includes(term));
  const aoDoubleInscription=page.locator('#a1-ao-depth-III6 [data-a1-lds-depth-table]').nth(2);
  assert.equal(await aoDoubleInscription.locator('tbody tr').count(),3);
  assert.equal(await page.locator('[data-a1-ao-exchange255-source]').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=210');
  assert.equal(await page.locator('[data-a1-ao-state255-source]').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=215');
  if(!await page.locator('#a1-ao-depth-III5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III5 [data-a1-ao-dest="author-nietzsche"]').click();
  const aoNietzscheIII5=page.locator('#a1-ao-back-III5-author-nietzsche');
  await aoNietzscheIII5.waitFor();
  await aoNietzscheIII5.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III5');
  if(!await page.locator('#a1-ao-depth-III5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III5 [data-a1-ao-gloss="Dette"]').click();
  const aoDette255=page.locator('.glossary-item[data-name="dette"]');
  await aoDette255.waitFor();
  assert.equal(await aoDette255.count(),1);
  assert.match(await aoDette255.locator('[data-a1-ao-gloss-context="III5"]').innerText(),/Obligation inscrite/);
  assert.match(await aoDette255.locator('[data-a1-ao-gloss-context="III6"]').innerText(),/paiement particulier/);
  await aoDette255.locator('[data-a1-ao-gloss-context="III6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III6');
  if(!await page.locator('#a1-ao-depth-III6 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III6 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III6 [data-a1-ao-dest="author-marx"]').click();
  const aoMarxIII6=page.locator('#a1-ao-back-III6-author-marx');
  await aoMarxIII6.waitFor();
  await aoMarxIII6.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III6');
  if(!await page.locator('#a1-ao-depth-III6 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III6 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III6 [data-a1-ao-gloss="Surcodage"]').click();
  const aoSurcode255=page.locator('.glossary-item[data-name="surcodage"]');
  await aoSurcode255.waitFor();
  assert.equal(await aoSurcode255.count(),1);
  assert.match(await aoSurcode255.locator('[data-a1-ao-gloss-context="III6"]').innerText(),/codes locaux/);
  await aoSurcode255.locator('[data-a1-ao-gloss-context="III6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III6');
  await page.locator('#a1-ao-depth-III6 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III6 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.256 : représentation impériale, migration d'Œdipe et Urstaat.
  if(!await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="III"] summary').click();
  for(const [id,rep,lab,tables,rows,pg] of [['III7',38,14,9,7,237],['III8',22,9,6,7,257]]){
    await aoAgenda.locator('[data-a1-ao-row="'+id+'"] button').click();
    await page.waitForFunction(expected=>document.activeElement?.id===expected,'a1-ao-depth-'+id);
    const panel=page.locator('#a1-ao-depth-'+id);
    assert.equal(await panel.locator('[data-a1-ao-unit]').count(),rep);
    assert.equal(await panel.locator('[data-a1-ao-lab]').count(),lab);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),rows);
    assert.ok(await panel.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await panel.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page='+pg);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  const aoMigration256=page.locator('#a1-ao-depth-III7 [data-a1-lds-depth-table]').nth(2);
  assert.equal(await aoMigration256.locator('tbody tr').count(),3);
  assert.match(await aoMigration256.innerText(),/Représentation refoulante/);
  const aoFiveImperial256=page.locator('#a1-ao-depth-III7 [data-a1-lds-depth-table]').nth(6);
  assert.equal(await aoFiveImperial256.locator('tbody tr').count(),5);
  for(const term of ['Extrapolation','Double contrainte','Application','Déplacement','Après-coup'])assert.ok((await aoFiveImperial256.innerText()).includes(term));
  const aoOrigin256=page.locator('#a1-ao-depth-III8 [data-a1-lds-depth-table]').nth(1);
  assert.equal(await aoOrigin256.locator('tbody tr').count(),3);
  assert.match(await aoOrigin256.innerText(),/Commencement/);
  assert.equal(await page.locator('[data-a1-ao-imperial256-source]').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=223');
  assert.equal(await page.locator('[data-a1-ao-urstate256-source]').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=240');
  if(!await page.locator('#a1-ao-depth-III7 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III7 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III7 [data-a1-ao-dest="author-lacan"]').click();
  const aoLacanIII7=page.locator('#a1-ao-back-III7-author-lacan');
  await aoLacanIII7.waitFor();
  await aoLacanIII7.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III7');
  if(!await page.locator('#a1-ao-depth-III7 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III7 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III7 [data-a1-ao-gloss="Représentation refoulante"]').click();
  const aoRefoulante256=page.locator('.glossary-item[data-name="representation refoulante"]');
  await aoRefoulante256.waitFor();
  assert.equal(await aoRefoulante256.count(),1);
  assert.match(await aoRefoulante256.locator('[data-a1-ao-gloss-context="III7"]').innerText(),/dispositif impérial/);
  await aoRefoulante256.locator('[data-a1-ao-gloss-context="III7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III7');
  await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open|| (n.open=true));
  await aoAgenda.locator('[data-a1-ao-row="III8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III8');
  if(!await page.locator('#a1-ao-depth-III8 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III8 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III8 [data-a1-ao-dest="author-simondon"]').click();
  const aoSimonIII8=page.locator('#a1-ao-back-III8-author-simondon');
  await aoSimonIII8.waitFor();
  await aoSimonIII8.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III8');
  if(!await page.locator('#a1-ao-depth-III8 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III8 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III8 [data-a1-ao-gloss="Urstaat"]').click();
  const aoUrstaat256=page.locator('.glossary-item[data-name="urstaat"]');
  await aoUrstaat256.waitFor();
  assert.equal(await aoUrstaat256.count(),1);
  assert.match(await aoUrstaat256.locator('[data-a1-ao-gloss-context="III8"]').innerText(),/unité abstraite/);
  await aoUrstaat256.locator('[data-a1-ao-gloss-context="III8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III8');
  await page.locator('#a1-ao-depth-III8 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III8 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.257 : machine capitaliste, conjonction, monnaie et immanence.
  if(!await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="III"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="III9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III9');
  const aoCapital257=page.locator('#a1-ao-depth-III9');
  assert.equal(await aoCapital257.locator('[data-a1-ao-unit]').count(),66);
  assert.equal(await aoCapital257.locator('[data-a1-ao-lab]').count(),22);
  assert.equal(await aoCapital257.locator('[data-a1-lds-depth-table]').count(),13);
  assert.equal(await aoCapital257.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),8);
  assert.ok(await aoCapital257.evaluate(n=>!!(n.querySelector('[data-a1-lds-depth-table]').compareDocumentPosition(n.querySelector('[data-a1-ao-unit]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  assert.equal(await aoCapital257.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://arsmagica.fr/sites/default/files/Textes/Deleuze_Guattari_LAnti-Oedipe_1972.pdf#page=263');
  const aoConjunction257=aoCapital257.locator('[data-a1-lds-depth-table]').nth(1);
  assert.equal(await aoConjunction257.locator('tbody tr').count(),3);
  assert.match(await aoConjunction257.innerText(),/Capacité de financement/);
  const aoRates257=aoCapital257.locator('[data-a1-lds-depth-table]').nth(5);
  assert.equal(await aoRates257.locator('tbody tr').count(),4);
  assert.match(await aoRates257.innerText(),/100 % ; 10 %/);
  const aoMoney257=aoCapital257.locator('[data-a1-lds-depth-table]').nth(6);
  assert.equal(await aoMoney257.locator('tbody tr').count(),4);
  for(const term of ['Paiement','Financement','Pas deux devises séparées'])assert.ok((await aoMoney257.innerText()).includes(term));
  const aoImmanence257=aoCapital257.locator('[data-a1-lds-depth-table]').nth(10);
  assert.equal(await aoImmanence257.locator('tbody tr').count(),2);
  assert.match(await aoImmanence257.innerText(),/Anti-production intérieure/);
  assert.equal(await page.locator('[data-a1-ao-capital257-source]').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=245');
  assert.equal(await page.locator('[data-a1-ao-seminar257-source]').getAttribute('href'),'https://deleuze.cla.purdue.edu/lecture/lecture-07-9/');
  assert.equal(await page.locator('[data-a1-ao-marxform257-source]').getAttribute('href'),'https://fr.wikisource.org/wiki/Le_Capital/Livre_I/Section_2');
  await aoCapital257.locator('[data-a1-ao-dest="author-marx"]').click();
  const aoMarxIII9=page.locator('#a1-ao-back-III9-author-marx');
  await aoMarxIII9.waitFor();
  await aoMarxIII9.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III9');
  if(!await page.locator('#a1-ao-depth-III9 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III9 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III9 [data-a1-ao-gloss="Monnaie de financement"]').click();
  const aoMonnaieFin257=page.locator('.glossary-item[data-name="monnaie de financement"]');
  await aoMonnaieFin257.waitFor();
  assert.equal(await aoMonnaieFin257.count(),1);
  assert.match(await aoMonnaieFin257.locator('[data-a1-ao-gloss-context="III9"]').innerText(),/pas une devise séparée/);
  await aoMonnaieFin257.locator('[data-a1-ao-gloss-context="III9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III9');
  if(!await page.locator('#a1-ao-depth-III9 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III9 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III9 [data-a1-ao-gloss="Plus-value machinique"]').click();
  const aoPV257=page.locator('.glossary-item[data-name="plus-value machinique"]');
  await aoPV257.waitFor();
  assert.equal(await aoPV257.count(),1);
  assert.match(await aoPV257.locator('[data-a1-ao-gloss-context="III9"]').innerText(),/ne pas l.attribuer sans précaution à Marx/);
  await aoPV257.locator('[data-a1-ao-gloss-context="III9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III9');
  if(!await page.locator('#a1-ao-depth-III9 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III9 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III9 [data-a1-ao-dest="route-capital-control"]').click();
  const aoRoute257=page.locator('#a1-ao-back-III9-route-capital-control');
  await aoRoute257.waitFor();
  await aoRoute257.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III9');
  await page.locator('#a1-ao-depth-III9 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III9 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.258 : III.10, représentation capitaliste (repères vérifiés dans la traduction anglaise).
  if(!await aoAgenda.locator('[data-a1-ao-part="III"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="III"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="III10"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III10');
  const aoRepresentation258=page.locator('#a1-ao-depth-III10');
  assert.equal(await aoRepresentation258.locator('[data-a1-ao-unit]').count(),53);
  assert.equal(await aoRepresentation258.locator('[data-a1-ao-lab]').count(),19);
  assert.equal(await aoRepresentation258.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await aoRepresentation258.locator('[data-a1-ao-dest]').count(),31);
  assert.equal(await aoRepresentation258.locator('[data-a1-ao-gloss]').count(),50);
  assert.equal(await aoRepresentation258.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=263');
  assert.equal(await aoRepresentation258.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=285');
  assert.match(await aoRepresentation258.locator('[data-a1-ao-unit]').first().innerText(),/traduction anglaise/);
  assert.equal(await aoRepresentation258.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),8);
  const aoCode258=aoRepresentation258.locator('[data-a1-lds-depth-table]').nth(4);
  assert.equal(await aoCode258.locator('tbody tr').count(),6);
  assert.match(await aoCode258.innerText(),/Quantités abstraites en relation/);
  const aoTypes258=aoRepresentation258.locator('[data-a1-lds-depth-table]').nth(9);
  assert.equal(await aoTypes258.locator('tbody tr').count(),3);
  assert.match(await aoTypes258.innerText(),/Décodage, axiomatique, reterritorialisation/);
  assert.equal(await page.locator('[data-a1-ao-sommaire258-source]').getAttribute('href'),'https://excerpts.numilog.com/books/9782707300676.pdf#page=29');
  assert.equal(await page.locator('[data-a1-ao-marx258-source]').getAttribute('href'),'https://www.marxists.org/archive/marx/works/1857/grundrisse/ch01.htm');
  await aoRepresentation258.locator('[data-a1-ao-dest="author-hjelmslev"]').click();
  const aoHjelm258=page.locator('#a1-ao-back-III10-author-hjelmslev');
  await aoHjelm258.waitFor();
  await aoHjelm258.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III10');
  if(!await page.locator('#a1-ao-depth-III10 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III10 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III10 [data-a1-ao-gloss="Signe asignifiant"]').click();
  const aoSign258=page.locator('.glossary-item[data-name="signe asignifiant"]');
  await aoSign258.waitFor();
  assert.equal(await aoSign258.count(),1);
  assert.match(await aoSign258.locator('[data-a1-ao-gloss-context="III10"]').innerText(),/déclencher, interrompre ou redistribuer/);
  await aoSign258.locator('[data-a1-ao-gloss-context="III10"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III10');
  if(!await page.locator('#a1-ao-depth-III10 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III10 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III10 [data-a1-ao-gloss="Axiomatique capitaliste"]').click();
  const aoAxiom258=page.locator('.glossary-item[data-name="axiomatique capitaliste"]');
  await aoAxiom258.waitFor();
  assert.equal(await aoAxiom258.count(),1);
  assert.ok(await aoAxiom258.locator('[data-a1-ao-gloss-context]').count()>1);
  assert.match(await aoAxiom258.locator('[data-a1-ao-gloss-context="III10"]').innerText(),/déplacent les limites/);
  await aoAxiom258.locator('[data-a1-ao-gloss-context="III10"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III10');
  if(!await page.locator('#a1-ao-depth-III10 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III10 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III10 [data-a1-ao-dest="route-capital-control"]').click();
  const aoRoute258=page.locator('#a1-ao-back-III10-route-capital-control');
  await aoRoute258.waitFor();
  await aoRoute258.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III10');
  await page.locator('#a1-ao-depth-III10 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III10 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.259 : fermeture du chapitre III et carte directrice.
  const aoChapterIII=page.locator('[data-a1-ao-chapter="III"]');
  assert.equal(await aoChapterIII.locator('[data-a1-ao-chapter-row]').count(),11);
  assert.equal(await aoChapterIII.locator('[data-a1-ao-chapter-table] thead th').count(),4);
  assert.equal(await aoChapterIII.locator('[data-a1-ao-chapter-III-recap] tbody tr').count(),3);
  assert.match(await aoChapterIII.locator('[data-a1-ao-chapter-III-recap]').innerText(),/Limite vécue dans les images privées/);
  await aoChapterIII.locator('[data-a1-ao-chapter-row="III11"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III11');
  const aoOedipe259=page.locator('#a1-ao-depth-III11');
  assert.equal(await aoOedipe259.locator('[data-a1-ao-unit]').count(),38);
  assert.equal(await aoOedipe259.locator('[data-a1-ao-lab]').count(),14);
  assert.equal(await aoOedipe259.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await aoOedipe259.locator('[data-a1-ao-dest]').count(),28);
  assert.equal(await aoOedipe259.locator('[data-a1-ao-gloss]').count(),40);
  assert.equal(await aoOedipe259.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=285');
  assert.equal(await aoOedipe259.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=294');
  assert.equal(await aoOedipe259.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),6);
  assert.equal(await aoOedipe259.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody tr').count(),4);
  assert.match(await aoOedipe259.locator('[data-a1-lds-depth-table]').nth(4).innerText(),/Symboliquement occupée/);
  assert.equal(await page.locator('[data-a1-ao-marx259-source]').getAttribute('href'),'https://www.marxists.org/archive/marx/works/1844/manuscripts/third.htm');
  assert.equal(await page.locator('[data-a1-ao-freud259-source]').getAttribute('href'),'https://loc.gov/exhibits/freud/ex/79.html');
  await aoOedipe259.locator('[data-a1-ao-dest="author-freud"]').click();
  const aoFreud259=page.locator('#a1-ao-back-III11-author-freud');
  await aoFreud259.waitFor();
  await aoFreud259.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III11');
  if(!await page.locator('#a1-ao-depth-III11 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III11 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III11 [data-a1-ao-gloss="Image de second ordre"]').click();
  const aoImage259=page.locator('.glossary-item[data-name="image de second ordre"]');
  await aoImage259.waitFor();
  assert.equal(await aoImage259.count(),1);
  assert.match(await aoImage259.locator('[data-a1-ao-gloss-context="III11"]').innerText(),/Image privée dérivée des images sociales/);
  await aoImage259.locator('[data-a1-ao-gloss-context="III11"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III11');
  if(!await page.locator('#a1-ao-depth-III11 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III11 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III11 [data-a1-ao-gloss="Limite déplacée"]').click();
  const aoLimit259=page.locator('.glossary-item[data-name="limite deplacee"]');
  await aoLimit259.waitFor();
  assert.equal(await aoLimit259.count(),1);
  assert.match(await aoLimit259.locator('[data-a1-ao-gloss-context="III11"]').innerText(),/Réduction interne/);
  await aoLimit259.locator('[data-a1-ao-gloss-context="III11"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III11');
  if(!await page.locator('#a1-ao-depth-III11 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-III11 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-III11 [data-a1-ao-dest="route-capital-control"]').click();
  const aoCapital259=page.locator('#a1-ao-back-III11-route-capital-control');
  await aoCapital259.waitFor();
  await aoCapital259.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-III11');
  await page.locator('#a1-ao-depth-III11 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-III11 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.260 : IV.1 — champ social.
  assert.match(await aoAgenda.locator('[data-a1-ao-part="IV"] summary').innerText(),/5\/5/);
  if(!await aoAgenda.locator('[data-a1-ao-part="IV"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="IV"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="IV1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV1');
  const aoField260=page.locator('#a1-ao-depth-IV1');
  assert.equal(await aoField260.locator('[data-a1-ao-unit]').count(),37);
  assert.equal(await aoField260.locator('[data-a1-ao-lab]').count(),16);
  assert.equal(await aoField260.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await aoField260.locator('[data-a1-ao-dest]').count(),31);
  assert.equal(await aoField260.locator('[data-a1-ao-gloss]').count(),40);
  assert.equal(await aoField260.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=296');
  assert.equal(await aoField260.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=305');
  assert.equal(await aoField260.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),6);
  assert.equal(await aoField260.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody tr').count(),3);
  assert.equal(await aoField260.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody tr').count(),3);
  assert.equal(await aoField260.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody tr').count(),5);
  assert.match(await aoField260.locator('[data-a1-lds-depth-table]').nth(4).innerText(),/Pas nécessairement petit groupe/);
  assert.equal(await page.locator('[data-a1-ao-schema260-source]').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=305');
  await aoField260.locator('[data-a1-ao-dest="author-spinoza"]').click();
  const aoSpinoza260=page.locator('#a1-ao-back-IV1-author-spinoza');
  await aoSpinoza260.waitFor();
  await aoSpinoza260.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV1');
  if(!await page.locator('#a1-ao-depth-IV1 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV1 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV1 [data-a1-ao-gloss="Communication des inconscients"]').click();
  const aoCom260=page.locator('.glossary-item[data-name="communication des inconscients"]');
  await aoCom260.waitFor();
  assert.equal(await aoCom260.count(),1);
  assert.match(await aoCom260.locator('[data-a1-ao-gloss-context="IV1"]').innerText(),/télépathie/);
  await aoCom260.locator('[data-a1-ao-gloss-context="IV1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV1');
  if(!await page.locator('#a1-ao-depth-IV1 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV1 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV1 [data-a1-ao-gloss="Moléculaire / molaire"]').click();
  const aoMolar260=page.locator('.glossary-item[data-name="moleculaire / molaire"]');
  await aoMolar260.waitFor();
  assert.equal(await aoMolar260.count(),1);
  assert.match(await aoMolar260.locator('[data-a1-ao-gloss-context="IV1"]').innerText(),/Deux types de rapports collectifs/);
  await aoMolar260.locator('[data-a1-ao-gloss-context="IV1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV1');
  if(!await page.locator('#a1-ao-depth-IV1 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV1 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV1 [data-a1-ao-dest="route-subject"]').click();
  const aoRoute260=page.locator('#a1-ao-back-IV1-route-subject');
  await aoRoute260.waitFor();
  await aoRoute260.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV1');
  await page.locator('#a1-ao-depth-IV1 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-IV1 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.261 : IV.2 — inconscient moléculaire. Le retour depuis un dossier recrée le sommaire fermé.
  if(!await aoAgenda.locator('[data-a1-ao-part="IV"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="IV"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="IV2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV2');
  const aoMolecule261=page.locator('#a1-ao-depth-IV2');
  assert.equal(await aoMolecule261.locator('[data-a1-ao-unit]').count(),42);
  assert.equal(await aoMolecule261.locator('[data-a1-ao-lab]').count(),18);
  assert.equal(await aoMolecule261.locator('[data-a1-lds-depth-table]').count(),10);
  assert.equal(await aoMolecule261.locator('[data-a1-ao-dest]').count(),38);
  assert.equal(await aoMolecule261.locator('[data-a1-ao-gloss]').count(),46);
  assert.equal(await aoMolecule261.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=306');
  assert.equal(await aoMolecule261.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=319');
  assert.equal(await aoMolecule261.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),8);
  assert.equal(await aoMolecule261.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody tr').count(),5);
  assert.equal(await aoMolecule261.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody tr').count(),4);
  assert.match(await aoMolecule261.locator('[data-a1-lds-depth-table]').nth(8).innerText(),/Ni chiffre biologique/);
  assert.equal(await page.locator('[data-a1-ao-monod261-source]').getAttribute('href'),'https://www.nobelprize.org/uploads/2018/06/monod-lecture.pdf#page=17');
  await aoMolecule261.locator('[data-a1-ao-dest="author-simondon"]').click();
  const aoSimondon261=page.locator('#a1-ao-back-IV2-author-simondon');
  await aoSimondon261.waitFor();
  await aoSimondon261.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV2');
  if(!await page.locator('#a1-ao-depth-IV2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV2 [data-a1-ao-gloss="Allostérie"]').click();
  const aoAllostery261=page.locator('.glossary-item[data-name="allosterie"]');
  await aoAllostery261.waitFor();
  assert.equal(await aoAllostery261.count(),1);
  assert.match(await aoAllostery261.locator('[data-a1-ao-gloss-context="IV2"]').innerText(),/Ne prouve pas une théorie du psychisme/);
  await aoAllostery261.locator('[data-a1-ao-gloss-context="IV2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV2');
  if(!await page.locator('#a1-ao-depth-IV2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV2 [data-a1-ao-gloss="n sexes"]').click();
  const aoNSexes261=page.locator('.glossary-item[data-name="n sexes"]');
  await aoNSexes261.waitFor();
  assert.equal(await aoNSexes261.count(),1);
  assert.match(await aoNSexes261.locator('[data-a1-ao-gloss-context="IV2"]').innerText(),/non chiffre biologique/);
  await aoNSexes261.locator('[data-a1-ao-gloss-context="IV2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV2');
  if(!await page.locator('#a1-ao-depth-IV2 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV2 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV2 [data-a1-ao-dest="route-transc-genesis"]').click();
  const aoGenesis261=page.locator('#a1-ao-back-IV2-route-transc-genesis');
  await aoGenesis261.waitFor();
  await aoGenesis261.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV2');
  await page.locator('#a1-ao-depth-IV2 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-IV2 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.262 : IV.3 — Psychanalyse et capitalisme.
  if(!await aoAgenda.locator('[data-a1-ao-part="IV"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="IV"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="IV3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV3');
  const aoCapital262=page.locator('#a1-ao-depth-IV3');
  assert.equal(await aoCapital262.locator('[data-a1-ao-unit]').count(),51);
  assert.equal(await aoCapital262.locator('[data-a1-ao-lab]').count(),18);
  assert.equal(await aoCapital262.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await aoCapital262.locator('[data-a1-ao-dest]').count(),44);
  assert.equal(await aoCapital262.locator('[data-a1-ao-gloss]').count(),42);
  assert.equal(await aoCapital262.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=319');
  assert.equal(await aoCapital262.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=345');
  assert.equal(await aoCapital262.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),9);
  assert.equal(await aoCapital262.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody tr').count(),3);
  assert.equal(await aoCapital262.locator('[data-a1-lds-depth-table]').nth(8).locator('tbody tr').count(),4);
  assert.match(await aoCapital262.locator('[data-a1-lds-depth-table]').nth(4).innerText(),/Pas de protocole de mise en danger/);
  assert.equal(await page.locator('[data-a1-ao-chaplin262-source]').getAttribute('href'),'https://www.charliechaplin.com/en/films/6-modern-times');
  await aoCapital262.locator('[data-a1-ao-dest="author-lacan"]').click();
  const aoLacan262=page.locator('#a1-ao-back-IV3-author-lacan');
  await aoLacan262.waitFor();
  await aoLacan262.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV3');
  if(!await page.locator('#a1-ao-depth-IV3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV3 [data-a1-ao-gloss="Indice machinique"]').click();
  const aoIndice262=page.locator('.glossary-item[data-name="indice machinique"]');
  await aoIndice262.waitFor();
  assert.equal(await aoIndice262.count(),1);
  assert.match(await aoIndice262.locator('[data-a1-ao-gloss-context="IV3"]').innerText(),/pas une preuve clinique/);
  await aoIndice262.locator('[data-a1-ao-gloss-context="IV3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV3');
  if(!await page.locator('#a1-ao-depth-IV3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV3 [data-a1-ao-gloss="Aliénation sociale / mentale"]').click();
  const aoAlien262=page.locator('.glossary-item[data-name="alienation sociale / mentale"]');
  await aoAlien262.waitFor();
  assert.equal(await aoAlien262.count(),1);
  assert.match(await aoAlien262.locator('[data-a1-ao-gloss-context="IV3"]').innerText(),/ne pas les identifier/);
  await aoAlien262.locator('[data-a1-ao-gloss-context="IV3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV3');
  if(!await page.locator('#a1-ao-depth-IV3 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV3 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV3 [data-a1-ao-dest="work-proust"]').click();
  const aoProust262=page.locator('#a1-ao-back-IV3-work-proust');
  await aoProust262.waitFor();
  await aoProust262.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV3');
  await page.locator('#a1-ao-depth-IV3 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-IV3 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

  
  // V10.263 : IV.4 — Première tâche positive.
  if(!await aoAgenda.locator('[data-a1-ao-part="IV"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="IV"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="IV4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV4');
  const aoPositive263=page.locator('#a1-ao-depth-IV4');
  assert.equal(await aoPositive263.locator('[data-a1-ao-unit]').count(),50);
  assert.equal(await aoPositive263.locator('[data-a1-ao-lab]').count(),20);
  assert.equal(await aoPositive263.locator('[data-a1-lds-depth-table]').count(),10);
  assert.equal(await aoPositive263.locator('[data-a1-ao-dest]').count(),42);
  assert.equal(await aoPositive263.locator('[data-a1-ao-gloss]').count(),45);
  assert.equal(await aoPositive263.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=345');
  assert.equal(await aoPositive263.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=362');
  assert.equal(await aoPositive263.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),8);
  assert.equal(await aoPositive263.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody tr').count(),3);
  assert.match(await aoPositive263.locator('[data-a1-lds-depth-table]').nth(8).innerText(),/l’axiomatique|l'axiomatique/);
  assert.equal(await page.locator('[data-a1-ao-spinoza263-source]').getAttribute('href'),'https://spinozaatlas.com/en/text/ethics.I.P10');
  await aoPositive263.locator('[data-a1-ao-dest="author-spinoza"]').click();
  const aoSpinoza263=page.locator('#a1-ao-back-IV4-author-spinoza');
  await aoSpinoza263.waitFor();
  await aoSpinoza263.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV4');
  if(!await page.locator('#a1-ao-depth-IV4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV4 [data-a1-ao-gloss="Degré zéro"]').click();
  const aoDegre263=page.locator('.glossary-item[data-name="degre zero"]');
  await aoDegre263.waitFor();
  assert.equal(await aoDegre263.count(),1);
  assert.match(await aoDegre263.locator('[data-a1-ao-gloss-context="IV4"]').innerText(),/ni un objectif physiologique/);
  await aoDegre263.locator('[data-a1-ao-gloss-context="IV4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV4');
  if(!await page.locator('#a1-ao-depth-IV4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV4 [data-a1-ao-gloss="Identité de nature / différence de régime"]').click();
  const aoIdent263=page.locator('.glossary-item[data-name="identite de nature / difference de regime"]');
  await aoIdent263.waitFor();
  assert.equal(await aoIdent263.count(),1);
  assert.match(await aoIdent263.locator('[data-a1-ao-gloss-context="IV4"]').innerText(),/Deux axes distincts/);
  await aoIdent263.locator('[data-a1-ao-gloss-context="IV4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV4');
  if(!await page.locator('#a1-ao-depth-IV4 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV4 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV4 [data-a1-ao-dest="work-epuise"]').click();
  const aoEpuise263=page.locator('#a1-ao-back-IV4-work-epuise');
  await aoEpuise263.waitFor();
  await aoEpuise263.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV4');
  await page.locator('#a1-ao-depth-IV4 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-IV4 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.264 : IV.5 — Seconde tâche positive et carte directrice du chapitre IV.
  const aoChapterIV=page.locator('[data-a1-ao-chapter="IV"]');
  assert.equal(await aoChapterIV.count(),1);
  assert.equal(await aoChapterIV.locator('[data-a1-ao-chapter-row]').count(),5);
  assert.equal(await aoChapterIV.locator('[data-a1-ao-chapter-table] thead th').count(),4);
  assert.equal(await aoChapterIV.locator('[data-a1-ao-chapter-IV-theses] tbody tr').count(),4);
  assert.match(await aoAgenda.locator('[data-a1-ao-part="IV"] summary').innerText(),/5\/5/);
  await aoChapterIV.locator('[data-a1-ao-chapter-row="IV5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV5');
  const aoSecond264=page.locator('#a1-ao-depth-IV5');
  assert.equal(await aoSecond264.locator('[data-a1-ao-unit]').count(),56);
  assert.equal(await aoSecond264.locator('[data-a1-ao-lab]').count(),24);
  assert.equal(await aoSecond264.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await aoSecond264.locator('[data-a1-ao-dest]').count(),44);
  assert.equal(await aoSecond264.locator('[data-a1-ao-gloss]').count(),42);
  assert.equal(await aoSecond264.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=363');
  assert.equal(await aoSecond264.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),'https://files.libcom.org/files/Anti-Oedipus.pdf#page=405');
  assert.equal(await aoSecond264.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),8);
  assert.equal(await aoSecond264.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody tr').count(),4);
  assert.match(await aoSecond264.locator('[data-a1-lds-depth-table]').nth(8).innerText(),/Pas de programme politique uniforme/);
  assert.equal(await page.locator('[data-a1-ao-reich264-source]').getAttribute('href'),'https://wilhelmreichmuseum.org/product/the-mass-psychology-of-fascism/');
  await aoSecond264.locator('[data-a1-ao-dest="author-reich"]').click();
  const aoReich264=page.locator('#a1-ao-back-IV5-author-reich');
  await aoReich264.waitFor();
  await aoReich264.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV5');
  if(!await page.locator('#a1-ao-depth-IV5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV5 [data-a1-ao-gloss="Intérêt / désir"]').click();
  const aoInterest264=page.locator('.glossary-item[data-name="interet / desir"]');
  await aoInterest264.waitFor();
  assert.equal(await aoInterest264.count(),1);
  assert.match(await aoInterest264.locator('[data-a1-ao-gloss-context="IV5"]').innerText(),/Deux dimensions/);
  await aoInterest264.locator('[data-a1-ao-gloss-context="IV5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV5');
  if(!await page.locator('#a1-ao-depth-IV5 [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-IV5 [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-IV5 [data-a1-ao-gloss="Groupe-sujet"]').click();
  const aoGroup264=page.locator('.glossary-item[data-name="groupe-sujet"]');
  await aoGroup264.waitFor();
  assert.equal(await aoGroup264.count(),1);
  assert.match(await aoGroup264.locator('[data-a1-ao-gloss-context="IV5"]').innerText(),/Orientation d'un collectif/);
  await aoGroup264.locator('[data-a1-ao-gloss-context="IV5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-IV5');
  await page.locator('#a1-ao-depth-IV5 [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-IV5 [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.265 : appendice, source autonome, fin de la lecture suivie.
  assert.match(await aoAgenda.locator('[data-a1-ao-part="A"] summary').innerText(),/1\/1/);
  if(!await aoAgenda.locator('[data-a1-ao-part="A"]').evaluate(n=>n.open))await aoAgenda.locator('[data-a1-ao-part="A"] summary').click();
  await aoAgenda.locator('[data-a1-ao-row="A"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-A');
  const aoAppend265=page.locator('#a1-ao-depth-A');
  assert.equal(await aoAppend265.locator('[data-a1-ao-unit]').count(),42);
  assert.equal(await aoAppend265.locator('[data-a1-ao-lab]').count(),18);
  assert.equal(await aoAppend265.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await aoAppend265.locator('[data-a1-ao-dest]').count(),46);
  assert.equal(await aoAppend265.locator('[data-a1-ao-gloss]').count(),36);
  const appendLink265='https://www.azinelibrary.org/approved/anti-oedipus-psychoanalysis-schizopolitics-semiotext-e-volume-ii-number-2-1977-1.pdf#page=118';
  assert.equal(await aoAppend265.locator('[data-a1-ao-unit]').first().locator('a').getAttribute('href'),appendLink265);
  assert.equal(await aoAppend265.locator('[data-a1-ao-unit]').last().locator('a').getAttribute('href'),appendLink265);
  assert.match(await aoAppend265.locator('[data-a1-ao-unit]').first().locator('a').innerText(),/p\. 117/);
  assert.match(await aoAppend265.locator('[data-a1-ao-unit]').last().locator('a').innerText(),/p\. 135/);
  assert.equal(await aoAppend265.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),7);
  assert.equal(await aoAppend265.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody tr').count(),4);
  assert.equal(await aoAppend265.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody tr').count(),5);
  assert.equal(await page.locator('[data-a1-ao-tinguely265-source]').getAttribute('href'),'https://www.tinguely.ch/en/tinguely-collection-conservation/tinguely-biographie.html');
  await aoAppend265.locator('[data-a1-ao-dest="work-kafka"]').click();
  const aoKafka265=page.locator('#a1-ao-back-A-work-kafka');
  await aoKafka265.waitFor();
  await aoKafka265.getByRole('button',{name:'Revenir au passage commenté',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-A');
  if(!await page.locator('#a1-ao-depth-A [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-A [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-A [data-a1-ao-gloss="Phylum machinique"]').click();
  const aoPhylum265=page.locator('.glossary-item[data-name="phylum machinique"]');
  await aoPhylum265.waitFor();
  assert.equal(await aoPhylum265.count(),1);
  assert.match(await aoPhylum265.locator('[data-a1-ao-gloss-context="A"]').innerText(),/Lignée de relations/);
  await aoPhylum265.locator('[data-a1-ao-gloss-context="A"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-A');
  if(!await page.locator('#a1-ao-depth-A [data-a1-ao-panel-body]').evaluate(n=>n.open))await page.locator('#a1-ao-depth-A [data-a1-ao-panel-body] > summary').click();
  await page.locator('#a1-ao-depth-A [data-a1-ao-gloss="Récurrence machinique"]').click();
  const aoRecurrence265=page.locator('.glossary-item[data-name="recurrence machinique"]');
  await aoRecurrence265.waitFor();
  assert.equal(await aoRecurrence265.count(),1);
  assert.match(await aoRecurrence265.locator('[data-a1-ao-gloss-context="A"]').innerText(),/Reprise et transformation/);
  await aoRecurrence265.locator('[data-a1-ao-gloss-context="A"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-ao-depth-A');
  await page.locator('#a1-ao-depth-A [data-a1-ao-lab]').first().locator('summary').click();
  assert.ok(await page.locator('#a1-ao-depth-A [data-a1-ao-lab]').first().locator('p').last().isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));


  // V10.267 : conservation de la carte LOCK et correspondance des neuf chapitres.
  await page.evaluate(()=>go('work-kafka'));
  const kafkaLock267=page.locator('#a1-lock-work-kafka');
  await kafkaLock267.waitFor();
  assert.equal(await kafkaLock267.locator('tbody tr').count(),10);
  const kafkaAgenda267=page.locator('[data-a1-kafka-agenda]');
  await kafkaAgenda267.waitFor();
  assert.equal(await kafkaAgenda267.locator('[data-a1-kafka-row]').count(),9);
  assert.match(await kafkaAgenda267.locator('[data-a1-kafka-progress]').innerText(),/9\/9/);
  assert.deepEqual(await kafkaAgenda267.locator('[data-a1-kafka-row] > td:first-of-type').allTextContents(),['7','17','29','51','79','97','115','131','145']);
  assert.equal(await page.locator('[id^="a1-kafka-history-"]').count(),16);
  await kafkaAgenda267.locator('[data-a1-kafka-row="9"] [data-a1-kafka-focus="a1-kafka-history-13"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-history-13');
  await kafkaAgenda267.locator('[data-a1-kafka-row="1"] [data-a1-kafka-focus="a1-kafka-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-1');
  const kafkaChapter267=page.locator('#a1-kafka-depth-1');
  assert.ok(await kafkaChapter267.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter267.locator('[data-a1-kafka-unit]').count(),22);
  assert.equal(await kafkaChapter267.locator('[data-a1-kafka-lab]').count(),8);
  assert.equal(await kafkaChapter267.locator('[data-a1-lds-depth-table]').count(),4);
  assert.equal(await kafkaChapter267.locator('[data-a1-kafka-gloss]').count(),16);
  assert.equal(await kafkaChapter267.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),14);
  assert.equal(await kafkaChapter267.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),'https://excerpts.numilog.com/books/9782707300584.pdf#page=7');
  assert.equal(await kafkaChapter267.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),'https://excerpts.numilog.com/books/9782707300584.pdf#page=16');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await kafkaChapter267.locator('[data-a1-kafka-lab] summary').first().click();
  assert.ok(await kafkaChapter267.locator('[data-a1-kafka-lab]').first().locator('p').last().isVisible());
  await kafkaChapter267.locator('[data-a1-kafka-dest="interlude-struct"]').click();
  const kafkaBack267=page.locator('#a1-kafka-back-1-interlude-struct');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-1-interlude-struct');
  await kafkaBack267.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-1');
  await kafkaChapter267.locator('[data-a1-kafka-gloss="Déterritorialisation"]').click();
  const kafkaGloss267=page.locator('.glossary-item[data-name="deterritorialisation"]');
  await kafkaGloss267.waitFor();
  assert.equal(await page.locator('[data-a1-kafka-gloss-context]').count(),242);
  assert.equal(await kafkaGloss267.locator('[data-a1-kafka-gloss-base]').count(),1);
  assert.match(await kafkaGloss267.locator('[data-a1-kafka-gloss-context="1"]').innerText(),/coordonnées et de fonction/);
  await kafkaGloss267.locator('[data-a1-kafka-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-1');
  assert.ok(await kafkaChapter267.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre I '+width);
  }

  // V10.268 : double dépassement d’Œdipe, deux témoins et retours du glossaire.
  await kafkaAgenda267.locator('[data-a1-kafka-row="2"] [data-a1-kafka-focus="a1-kafka-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-2');
  const kafkaChapter268=page.locator('#a1-kafka-depth-2');
  assert.ok(await kafkaChapter268.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await page.locator('[data-a1-kafka-depth]').count(),9);
  assert.equal(await page.locator('[data-a1-kafka-unit]').count(),349);
  assert.equal(await kafkaChapter268.locator('[data-a1-kafka-unit]').count(),30);
  assert.equal(await kafkaChapter268.locator('[data-a1-kafka-lab]').count(),10);
  assert.equal(await kafkaChapter268.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await kafkaChapter268.locator('[data-a1-kafka-gloss]').count(),20);
  assert.equal(await kafkaChapter268.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),20);
  const witness268='https://www.tierslivre.net/ateliers-ressources/scans_indisponibles/Deleuze-Felix-Guattari-Kafka-Pour-une-litterature-mineure.pdf';
  assert.equal(await kafkaChapter268.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=8');
  assert.equal(await kafkaChapter268.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness268+'#page=14');
  assert.match(await kafkaChapter268.locator('[data-a1-kafka-unit] a').first().innerText(),/texte indexé/);
  assert.match(await kafkaChapter268.locator('[data-a1-kafka-unit]').last().innerText(),/charnière/);
  await kafkaChapter268.locator('[data-a1-kafka-lab] summary').last().click();
  assert.ok(await kafkaChapter268.locator('[data-a1-kafka-lab]').last().locator('p').last().isVisible());
  await kafkaChapter268.locator('[data-a1-kafka-dest="author-freud"]').click();
  const kafkaFreud268=page.locator('#a1-kafka-back-2-author-freud');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-2-author-freud');
  await kafkaFreud268.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-2');
  await kafkaChapter268.locator('[data-a1-kafka-gloss="Déterritorialisation"]').click();
  await kafkaGloss267.waitFor();
  assert.equal(await kafkaGloss267.locator('[data-a1-kafka-gloss-base]').count(),1);
  assert.equal(await kafkaGloss267.locator('[data-a1-kafka-gloss-context]').count(),9);
  assert.match(await kafkaGloss267.locator('[data-a1-kafka-gloss-context="2"]').innerText(),/déplacements historiques relatifs/);
  assert.equal(await kafkaGloss267.locator('[data-a1-kafka-gloss-context="2"] a').getAttribute('href'),witness268+'#page=11');
  await kafkaGloss267.locator('[data-a1-kafka-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre II '+width);
  }

  // V10.269 : les trois critères, les quatre fonctions et le retour contextuel.
  await kafkaAgenda267.locator('[data-a1-kafka-row="3"] [data-a1-kafka-focus="a1-kafka-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-3');
  const kafkaChapter269=page.locator('#a1-kafka-depth-3');
  assert.ok(await kafkaChapter269.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter269.locator('[data-a1-kafka-unit]').count(),48);
  assert.equal(await kafkaChapter269.locator('[data-a1-kafka-lab]').count(),13);
  assert.equal(await kafkaChapter269.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await kafkaChapter269.locator('[data-a1-kafka-gloss]').count(),30);
  assert.equal(await kafkaChapter269.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),29);
  assert.equal(await kafkaChapter269.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=14');
  assert.equal(await kafkaChapter269.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness268+'#page=25');
  assert.equal(await kafkaChapter269.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),3);
  assert.equal(await kafkaChapter269.locator('[data-a1-lds-depth-table]').filter({hasText:'Quatre fonctions de langue'}).locator('tbody tr').count(),4);
  await kafkaChapter269.locator('[data-a1-kafka-lab] summary').nth(8).click();
  assert.ok(await kafkaChapter269.locator('[data-a1-kafka-lab]').nth(8).locator('p').last().isVisible());
  await kafkaChapter269.locator('[data-a1-kafka-dest="transversal-people"]').click();
  const kafkaPeople269=page.locator('#a1-kafka-back-3-transversal-people');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-3-transversal-people');
  await kafkaPeople269.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-3');
  await kafkaChapter269.locator('[data-a1-kafka-gloss="Langue vernaculaire"]').click();
  const kafkaVern269=page.locator('.glossary-item[data-name="langue vernaculaire"]');
  await kafkaVern269.waitFor();
  assert.match(await kafkaVern269.locator('[data-a1-kafka-gloss-context="3"]').innerText(),/aucun idiome/);
  assert.equal(await kafkaVern269.locator('[data-a1-kafka-gloss-context="3"] a').getAttribute('href'),witness268+'#page=21');
  await kafkaVern269.locator('[data-a1-kafka-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-3');
  await kafkaChapter269.locator('[data-a1-kafka-gloss="Déterritorialisation"]').click();
  await kafkaGloss267.waitFor();
  assert.equal(await kafkaGloss267.locator('[data-a1-kafka-gloss-context]').count(),9);
  await kafkaGloss267.locator('[data-a1-kafka-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-3');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre III '+width);
  }

  // V10.270 : trois composantes, cinq cas locaux, deux témoins et liens réciproques.
  await kafkaAgenda267.locator('[data-a1-kafka-row="4"] [data-a1-kafka-focus="a1-kafka-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-4');
  const kafkaChapter270=page.locator('#a1-kafka-depth-4');
  assert.ok(await kafkaChapter270.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter270.locator('[data-a1-kafka-unit]').count(),38);
  assert.equal(await kafkaChapter270.locator('[data-a1-kafka-lab]').count(),12);
  assert.equal(await kafkaChapter270.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await kafkaChapter270.locator('[data-a1-kafka-gloss]').count(),25);
  assert.equal(await kafkaChapter270.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),25);
  const witness270='https://iberian-connections.yale.edu/wp-content/uploads/2020/02/Kafka-Toward-a-Minor-Literature-by-Gilles-Deleuze-Felix-Guattari-z-lib.org_.pdf';
  assert.equal(await kafkaChapter270.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=25');
  assert.equal(await kafkaChapter270.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness270+'#page=73');
  assert.match(await kafkaChapter270.locator('[data-a1-kafka-unit] a').last().innerText(),/Dana Polan/);
  assert.equal(await kafkaChapter270.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),3);
  assert.equal(await kafkaChapter270.locator('[data-a1-lds-depth-table]').filter({hasText:'Cinq configurations de rédaction'}).locator('tbody tr').count(),5);
  assert.match(await kafkaChapter270.locator('.transition').innerText(),/74–78/);
  await kafkaChapter270.locator('[data-a1-kafka-lab] summary').nth(7).click();
  assert.ok(await kafkaChapter270.locator('[data-a1-kafka-lab]').nth(7).locator('p').last().isVisible());
  await kafkaChapter270.locator('[data-a1-kafka-dest="author-simondon"]').click();
  const kafkaSimondon270=page.locator('#a1-kafka-back-4-author-simondon');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-4-author-simondon');
  await kafkaSimondon270.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-4');
  await kafkaChapter270.locator('[data-a1-kafka-gloss="Seuil intensif"]').click();
  const kafkaSeuil270=page.locator('.glossary-item[data-name="seuil intensif"]');
  await kafkaSeuil270.waitFor();
  assert.equal(await kafkaSeuil270.locator('[data-a1-kafka-gloss-context="4"] a').getAttribute('href'),witness270+'#page=72');
  await kafkaSeuil270.locator('[data-a1-kafka-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-4');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre IV '+width);
  }

  // V10.271 : immanence du désir, trois niveaux machiniques et temporalités.
  await kafkaAgenda267.locator('[data-a1-kafka-row="5"] [data-a1-kafka-focus="a1-kafka-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-5');
  const kafkaChapter271=page.locator('#a1-kafka-depth-5');
  assert.ok(await kafkaChapter271.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter271.locator('[data-a1-kafka-unit]').count(),38);
  assert.equal(await kafkaChapter271.locator('[data-a1-kafka-lab]').count(),13);
  assert.equal(await kafkaChapter271.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await kafkaChapter271.locator('[data-a1-kafka-gloss]').count(),28);
  assert.equal(await kafkaChapter271.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),29);
  assert.equal(await kafkaChapter271.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=39');
  assert.equal(await kafkaChapter271.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness270+'#page=83');
  assert.match(await kafkaChapter271.locator('[data-a1-kafka-unit] a').last().innerText(),/Dana Polan/);
  assert.equal(await kafkaChapter271.locator('[data-a1-lds-depth-table]').filter({hasText:'Trois niveaux de fonctionnement machinique'}).locator('tbody tr').count(),3);
  assert.equal(await kafkaChapter271.locator('[data-a1-lds-depth-table]').filter({hasText:'Les trois modalités du procès chez Titorelli'}).locator('tbody tr').count(),3);
  assert.match(await kafkaChapter271.locator('.transition').innerText(),/p\. 96 française/);
  await kafkaChapter271.locator('[data-a1-kafka-lab] summary').nth(6).click();
  assert.ok(await kafkaChapter271.locator('[data-a1-kafka-lab]').nth(6).locator('p').last().isVisible());
  await kafkaChapter271.locator('[data-a1-kafka-dest="author-kant"]').click();
  const kafkaKant271=page.locator('#a1-kafka-back-5-author-kant');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-5-author-kant');
  await kafkaKant271.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-5');
  await kafkaChapter271.locator('[data-a1-kafka-gloss="Atermoiement illimité"]').click();
  const kafkaDelay271=page.locator('.glossary-item[data-name="atermoiement illimite"]');
  await kafkaDelay271.waitFor();
  assert.equal(await kafkaDelay271.locator('[data-a1-kafka-gloss-context="5"] a').getAttribute('href'),witness268+'#page=47');
  await kafkaDelay271.locator('[data-a1-kafka-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-5');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre V '+width);
  }

  // V10.272 : séries, deux états du désir, contre-épreuves et témoin français retrouvé.
  assert.ok(await kafkaChapter271.locator('a[href="'+witness268+'#page=48"]').count()>0);
  await kafkaAgenda267.locator('[data-a1-kafka-row="6"] [data-a1-kafka-focus="a1-kafka-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-6');
  const kafkaChapter272=page.locator('#a1-kafka-depth-6');
  assert.ok(await kafkaChapter272.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter272.locator('[data-a1-kafka-unit]').count(),42);
  assert.equal(await kafkaChapter272.locator('[data-a1-kafka-lab]').count(),14);
  assert.equal(await kafkaChapter272.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await kafkaChapter272.locator('[data-a1-kafka-gloss]').count(),30);
  assert.equal(await kafkaChapter272.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),31);
  assert.equal(await kafkaChapter272.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=48');
  assert.equal(await kafkaChapter272.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness268+'#page=56');
  assert.equal(await kafkaChapter272.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),5);
  assert.equal(await kafkaChapter272.locator('[data-a1-lds-depth-table]').filter({hasText:'Les quatre déterminations de la prolifération'}).locator('tbody tr').count(),4);
  assert.equal(await kafkaChapter272.locator('[data-a1-lds-depth-table]').filter({hasText:'Deux mouvements coexistants du désir'}).locator('tbody tr').count(),4);
  await kafkaChapter272.locator('[data-a1-kafka-lab] summary').nth(5).click();
  assert.ok(await kafkaChapter272.locator('[data-a1-kafka-lab]').nth(5).locator('p').last().isVisible());
  await kafkaChapter272.locator('[data-a1-kafka-dest="author-foucault"]').click();
  const kafkaFoucault272=page.locator('#a1-kafka-back-6-author-foucault');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-6-author-foucault');
  await kafkaFoucault272.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-6');
  await kafkaChapter272.locator('[data-a1-kafka-gloss="Prolifération des séries"]').click();
  const kafkaSeries272=page.locator('.glossary-item[data-name="proliferation des series"]');
  await kafkaSeries272.waitFor();
  assert.equal(await kafkaSeries272.locator('[data-a1-kafka-gloss-context="6"] a').getAttribute('href'),witness268+'#page=48');
  await kafkaSeries272.locator('[data-a1-kafka-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-6');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre VI '+width);
  }

  // V10.273 : séries ordinaires, remarquables et singulières, anti-esthétisme et retours.
  await kafkaAgenda267.locator('[data-a1-kafka-row="7"] [data-a1-kafka-focus="a1-kafka-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-7');
  const kafkaChapter273=page.locator('#a1-kafka-depth-7');
  assert.ok(await kafkaChapter273.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter273.locator('[data-a1-kafka-unit]').count(),39);
  assert.equal(await kafkaChapter273.locator('[data-a1-kafka-lab]').count(),13);
  assert.equal(await kafkaChapter273.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await kafkaChapter273.locator('[data-a1-kafka-gloss]').count(),28);
  assert.equal(await kafkaChapter273.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),30);
  assert.equal(await kafkaChapter273.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=57');
  assert.equal(await kafkaChapter273.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness268+'#page=65');
  assert.equal(await kafkaChapter273.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),3);
  assert.equal(await kafkaChapter273.locator('[data-a1-lds-depth-table]').filter({hasText:'Connecteurs et segments dans les romans'}).locator('tbody tr').count(),6);
  assert.match(await kafkaChapter273.locator('.transition').innerText(),/historiquement situées/);
  await kafkaChapter273.locator('[data-a1-kafka-lab] summary').nth(4).click();
  assert.ok(await kafkaChapter273.locator('[data-a1-kafka-lab]').nth(4).locator('p').last().isVisible());
  await kafkaChapter273.locator('[data-a1-kafka-dest="work-masoch"]').click();
  const kafkaMasoch273=page.locator('#a1-kafka-back-7-work-masoch');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-7-work-masoch');
  await kafkaMasoch273.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-7');
  await kafkaChapter273.locator('[data-a1-kafka-gloss="Connecteur"]').click();
  const kafkaConnector273=page.locator('.glossary-item[data-name="connecteur"]');
  await kafkaConnector273.waitFor();
  assert.equal(await kafkaConnector273.locator('[data-a1-kafka-gloss-context]').count(),3);
  assert.equal(await kafkaConnector273.locator('[data-a1-kafka-gloss-context="7"] a').getAttribute('href'),witness268+'#page=57');
  await kafkaConnector273.locator('[data-a1-kafka-gloss-context="7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-7');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre VII '+width);
  }

  // V10.274 : cinq blocs, architectures coexistantes, seuils et transport temporel.
  await kafkaAgenda267.locator('[data-a1-kafka-row="8"] [data-a1-kafka-focus="a1-kafka-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-8');
  const kafkaChapter274=page.locator('#a1-kafka-depth-8');
  assert.ok(await kafkaChapter274.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter274.locator('[data-a1-kafka-unit]').count(),42);
  assert.equal(await kafkaChapter274.locator('[data-a1-kafka-lab]').count(),13);
  assert.equal(await kafkaChapter274.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await kafkaChapter274.locator('[data-a1-kafka-gloss]').count(),30);
  assert.equal(await kafkaChapter274.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),31);
  assert.equal(await kafkaChapter274.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=65');
  assert.equal(await kafkaChapter274.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness268+'#page=72');
  assert.equal(await kafkaChapter274.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),5);
  assert.equal(await kafkaChapter274.locator('[data-a1-lds-depth-table]').filter({hasText:'Quatre rapports spatiaux'}).locator('tbody tr').count(),4);
  assert.match(await kafkaChapter274.locator('.transition').innerText(),/contrôle visuel du fac-similé/);
  await kafkaChapter274.locator('[data-a1-kafka-lab] summary').nth(7).click();
  assert.ok(await kafkaChapter274.locator('[data-a1-kafka-lab]').nth(7).locator('p').last().isVisible());
  await kafkaChapter274.locator('[data-a1-kafka-dest="author-welles"]').click();
  const kafkaWelles274=page.locator('#a1-kafka-back-8-author-welles');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-8-author-welles');
  await kafkaWelles274.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-8');
  await kafkaChapter274.locator('[data-a1-kafka-gloss="Bloc-série"]').click();
  const kafkaBlock274=page.locator('.glossary-item[data-name="bloc-serie"]');
  await kafkaBlock274.waitFor();
  assert.equal(await kafkaBlock274.locator('[data-a1-kafka-gloss-context="8"] a').getAttribute('href'),witness268+'#page=70');
  await kafkaBlock274.locator('[data-a1-kafka-gloss-context="8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-8');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre VIII '+width);
  }

  // V10.275 : deux faces, deux tendances, machine abstraite, quatre critères et synthèse.
  await kafkaAgenda267.locator('[data-a1-kafka-row="9"] [data-a1-kafka-focus="a1-kafka-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-9');
  const kafkaChapter275=page.locator('#a1-kafka-depth-9');
  assert.ok(await kafkaChapter275.locator('[data-a1-kafka-panel-body]').evaluate(n=>n.open));
  assert.equal(await kafkaChapter275.locator('[data-a1-kafka-unit]').count(),50);
  assert.equal(await kafkaChapter275.locator('[data-a1-kafka-lab]').count(),16);
  assert.equal(await kafkaChapter275.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await kafkaChapter275.locator('[data-a1-kafka-gloss]').count(),35);
  assert.equal(await kafkaChapter275.locator('[data-a1-kafka-panel-body] [data-a1-kafka-dest]').count(),36);
  assert.equal(await kafkaChapter275.locator('[data-a1-kafka-unit] a').first().getAttribute('href'),witness268+'#page=72');
  assert.equal(await kafkaChapter275.locator('[data-a1-kafka-unit] a').last().getAttribute('href'),witness268+'#page=78');
  assert.equal(await kafkaChapter275.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),6);
  assert.equal(await kafkaChapter275.locator('[data-a1-lds-depth-table]').filter({hasText:'Les quatre critères de la conclusion'}).locator('tbody tr').count(),4);
  assert.equal(await kafkaChapter275.locator('[data-a1-lds-depth-table]').filter({hasText:'Retour aux neuf chapitres'}).locator('tbody tr').count(),9);
  assert.equal(await kafkaChapter275.locator('[data-a1-lds-depth-table]').filter({hasText:'Les deux sens de machine abstraite'}).locator('tbody tr').count(),2);
  assert.match(await kafkaChapter275.locator('.transition').innerText(),/p\. 158 n’a pas été inspectée/);
  assert.match(await kafkaChapter275.locator('h3 + p').innerText(),/145–157/);
  await kafkaChapter275.locator('[data-a1-kafka-lab] summary').nth(14).click();
  assert.ok(await kafkaChapter275.locator('[data-a1-kafka-lab]').nth(14).locator('p').last().isVisible());
  await kafkaChapter275.locator('[data-a1-kafka-dest="work-mp"]').click();
  const kafkaMp275=page.locator('#a1-kafka-back-9-work-mp');
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-9-work-mp');
  await kafkaMp275.locator('button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-9');
  await kafkaChapter275.locator('[data-a1-kafka-gloss="Fonction K"]').click();
  const kafkaFunction275=page.locator('.glossary-item[data-name="fonction k"]');
  await kafkaFunction275.waitFor();
  assert.equal(await kafkaFunction275.locator('[data-a1-kafka-gloss-context="9"] a').getAttribute('href'),witness268+'#page=75');
  await kafkaFunction275.locator('[data-a1-kafka-gloss-context="9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-9');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Kafka chapitre IX '+width);
  }

  // V10.276 : harmoni­sation des six dimensions, accès et retours du réseau.
  const kafkaStart276=page.locator('[data-a1-kafka-start]');
  await kafkaStart276.waitFor();
  assert.match(await kafkaStart276.innerText(),/349 repères argumentatifs/);
  const kafkaNetwork276=page.locator('[data-a1-kafka-network-index]');
  assert.equal(await kafkaNetwork276.locator('[data-a1-kafka-network-item]').count(),64);
  assert.equal(await kafkaNetwork276.locator('[data-a1-kafka-network-group]').count(),5);
  assert.equal(await kafkaNetwork276.locator('[data-a1-kafka-reserve]').count(),4);
  assert.match(await kafkaNetwork276.locator('p').first().innerText(),/245 raccords réciproques vers 64 dossiers/);
  await kafkaStart276.locator('[data-a1-kafka-focus="a1-kafka-paths"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-paths');
  const kafkaPaths276=page.locator('[data-a1-kafka-paths]');
  assert.equal(await kafkaPaths276.locator('[data-a1-kafka-path]').count(),6);
  await kafkaPaths276.locator('[data-a1-kafka-path="1"] summary').click();
  await kafkaPaths276.locator('[data-a1-kafka-path="1"] [data-a1-kafka-focus="a1-kafka-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-1');
  await kafkaStart276.locator('[data-a1-kafka-focus="a1-kafka-network-index"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-network-index');
  await kafkaNetwork276.locator('[data-a1-kafka-network-group="route-"] summary').click();
  assert.equal(await kafkaNetwork276.locator('[data-a1-kafka-network-group="route-"] [data-a1-kafka-network-item]').count(),10);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement réseau Kafka '+width);
  }
  await kafkaNetwork276.locator('[data-a1-kafka-network-item="route-law"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-network-route-law');
  assert.equal(await page.locator('[data-a1-kafka-territory="route-law"]').count(),1);
  const kafkaLawHub276=page.locator('#a1-kafka-network-route-law');
  assert.equal(await kafkaLawHub276.locator('[data-a1-kafka-back]').count(),7);
  await kafkaLawHub276.locator('[data-a1-kafka-focus="a1-kafka-back-5-route-law"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-back-5-route-law');
  assert.ok(await kafkaLawHub276.locator('[data-a1-kafka-local-details]').evaluate(n=>n.open));
  await page.locator('#a1-kafka-back-5-route-law button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-5');
  const kafkaGlossIndex276=page.locator('[data-a1-kafka-gloss-index]');
  assert.equal(await kafkaGlossIndex276.locator('[data-a1-kafka-gloss-index-item]').count(),116);
  await kafkaGlossIndex276.locator('summary').click();
  await kafkaGlossIndex276.locator('[data-a1-kafka-index-term="Machine abstraite"]').click();
  const kafkaAbstract276=page.locator('.glossary-item[data-name="machine abstraite"]');
  await kafkaAbstract276.waitFor();
  const kafkaCompare276=kafkaAbstract276.locator('[data-a1-kafka-gloss-comparison]');
  await kafkaCompare276.locator('summary').click();
  assert.match(await kafkaCompare276.innerText(),/deux acceptions/);
  await kafkaCompare276.locator('[data-a1-kafka-focus="a1-kafka-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-depth-9');
  assert.equal(await page.locator('[data-a1-kafka-distinction-index] [data-a1-kafka-distinction]').count(),14);
  await kafkaStart276.locator('[data-a1-kafka-focus="a1-kafka-author-orientation"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-author-orientation');
  const kafkaAuthor276=page.locator('[data-a1-kafka-author-orientation]');
  assert.match(await kafkaAuthor276.innerText(),/construction philosophique historiquement située/);
  await kafkaAuthor276.locator('[data-a1-kafka-focus="a1-kafka-brod-orientation"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-brod-orientation');
  assert.match(await page.locator('[data-a1-kafka-brod-orientation]').innerText(),/transmissions/);
  await page.locator('[data-a1-kafka-brod-orientation] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-author-orientation');
  await kafkaAuthor276.locator('[data-a1-kafka-focus="a1-kafka-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-agenda');
  await kafkaNetwork276.locator('[data-a1-kafka-reserves] summary').click();
  await kafkaNetwork276.locator('[data-a1-kafka-reserve="interlude-phenom"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-territory-interlude-phenom');
  assert.equal(await page.locator('[data-a1-kafka-network-hub]').count(),0);
  assert.match(await page.locator('[data-a1-kafka-territory="interlude-phenom"]').innerText(),/Réserve/);
  await page.locator('[data-a1-kafka-territory="interlude-phenom"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-kafka-network-index');

  // V10.277 : architecture originale et lecture approfondie de Rhizome.
  await page.evaluate(()=>go('work-mp'));
  const mpAgenda277=page.locator('[data-a1-mp-agenda]');
  await mpAgenda277.waitFor();
  assert.equal(await page.evaluate(()=>document.querySelector('.main .section-card')?.id),'a1-lock-work-mp');
  assert.equal(await mpAgenda277.locator('[data-a1-mp-row]').count(),16);
  assert.match(await mpAgenda277.locator('[data-a1-mp-progress]').innerText(),/15\/15/);
  assert.equal(await mpAgenda277.locator('[data-a1-mp-row="15"] td').first().innerText(),'626');
  assert.equal(await page.locator('[id^="a1-mp-history-"]').count(),11);
  await mpAgenda277.locator('[data-a1-mp-row="2"] [data-a1-mp-focus="a1-mp-history-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-history-1');
  await mpAgenda277.locator('[data-a1-mp-row="0"] [data-a1-mp-focus="a1-mp-depth-0"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-0');
  const mpOpening277=page.locator('#a1-mp-depth-0');
  assert.equal(await mpOpening277.locator('[data-a1-mp-unit]').count(),4);
  assert.ok(await mpOpening277.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  await mpOpening277.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-1');
  const mpRhizome277=page.locator('#a1-mp-depth-1');
  assert.equal(await mpRhizome277.locator('[data-a1-mp-unit]').count(),40);
  assert.equal(await mpRhizome277.locator('[data-a1-mp-lab]').count(),8);
  assert.equal(await mpRhizome277.locator('[data-a1-lds-depth-table]').count(),4);
  assert.equal(await mpRhizome277.locator('[data-a1-mp-gloss]').count(),10);
  assert.equal(await mpRhizome277.locator('[data-a1-mp-panel-body] .relation-card').count(),11);
  assert.match(await mpRhizome277.locator('.transition').innerText(),/22–23/);
  assert.equal(await mpRhizome277.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=5');
  await mpRhizome277.locator('[data-a1-mp-lab] summary').nth(3).click();
  assert.ok(await mpRhizome277.locator('[data-a1-mp-lab]').nth(3).locator('p').last().isVisible());
  await mpRhizome277.locator('[data-a1-mp-dest="author-bateson"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-1-author-bateson');
  await page.locator('#a1-mp-back-1-author-bateson button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-1');
  await mpRhizome277.locator('[data-a1-mp-gloss="Rhizome"]').click();
  const mpGloss277=page.locator('.glossary-item[data-name="rhizome"]');
  await mpGloss277.waitFor();
  assert.equal(await mpGloss277.locator('[data-a1-mp-gloss-context="1"] a').getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=25');
  assert.equal(await mpGloss277.locator('[data-a1-mp-gloss-base]').count(),1);
  await mpGloss277.locator('[data-a1-mp-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Rhizome '+width);
  }

  // V10.278 : passage manquant de Rhizome, plateau 2 et contextes multiples.
  assert.equal(await mpRhizome277.locator('[data-a1-mp-unit] a[href="https://www.academia.edu/1652129/A_thousand_plateaus_Capitalism_and_schizophrenia"]').count(),3);
  assert.match(await mpRhizome277.locator('.transition').innerText(),/transcription française secondaire/);
  await mpRhizome277.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-2');
  const mpWolves278=page.locator('#a1-mp-depth-2');
  assert.ok(await mpWolves278.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpWolves278.locator('[data-a1-mp-unit]').count(),39);
  assert.equal(await mpWolves278.locator('[data-a1-mp-lab]').count(),10);
  assert.equal(await mpWolves278.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await mpWolves278.locator('[data-a1-mp-gloss]').count(),18);
  assert.equal(await mpWolves278.locator('[data-a1-mp-panel-body] .relation-card').count(),14);
  assert.equal(await mpWolves278.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=32');
  assert.equal(await mpWolves278.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=46');
  assert.match(await mpWolves278.locator('.transition').innerText(),/p\. 38–52/);
  await mpWolves278.locator('[data-a1-mp-lab] summary').nth(3).click();
  assert.ok(await mpWolves278.locator('[data-a1-mp-lab]').nth(3).locator('p').last().isVisible());
  await mpWolves278.locator('[data-a1-mp-dest="author-riemann"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-2-author-riemann');
  await page.locator('#a1-mp-back-2-author-riemann button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-2');
  await mpWolves278.locator('[data-a1-mp-dest="work-kafka"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-2-work-kafka');
  assert.equal(await page.locator('#a1-mp-back-1-work-kafka').count(),1);
  await page.locator('#a1-mp-back-2-work-kafka button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-2');
  await mpWolves278.locator('[data-a1-mp-gloss="Multiplicité"]').click();
  const mpMulti278=page.locator('.glossary-item[data-name="multiplicite"]');
  await mpMulti278.waitFor();
  assert.equal(await mpMulti278.locator('[data-a1-mp-gloss-context="1"]').count(),1);
  assert.equal(await mpMulti278.locator('[data-a1-mp-gloss-context="2"]').count(),1);
  assert.equal(await mpMulti278.locator('[data-a1-mp-gloss-base]').count(),1);
  await mpMulti278.locator('[data-a1-mp-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 2 '+width);
  }
  // V10.279 : géologie de la morale, plans d’expression et de contenu.
  await mpWolves278.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-3');
  const mpStrata279=page.locator('#a1-mp-depth-3');
  assert.ok(await mpStrata279.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpStrata279.locator('[data-a1-mp-unit]').count(),62);
  assert.equal(await mpStrata279.locator('[data-a1-mp-lab]').count(),13);
  assert.equal(await mpStrata279.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await mpStrata279.locator('[data-a1-mp-gloss]').count(),23);
  assert.equal(await mpStrata279.locator('[data-a1-mp-panel-body] .relation-card').count(),17);
  assert.equal(await mpStrata279.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=47');
  assert.equal(await mpStrata279.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=88');
  assert.match(await mpStrata279.locator('.transition').innerText(),/p\. 53–94/);
  await mpStrata279.locator('[data-a1-mp-lab] summary').nth(8).click();
  assert.ok(await mpStrata279.locator('[data-a1-mp-lab]').nth(8).locator('p').last().isVisible());
  await mpStrata279.locator('[data-a1-mp-dest="author-hjelmslev"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-3-author-hjelmslev');
  await page.locator('#a1-mp-back-3-author-hjelmslev button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-3');
  await mpStrata279.locator('[data-a1-mp-gloss="Double articulation"]').click();
  const mpDouble279=page.locator('.glossary-item[data-name="double articulation"]');
  await mpDouble279.waitFor();
  assert.equal(await mpDouble279.locator('[data-a1-mp-gloss-context="3"] a').getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=49');
  await mpDouble279.locator('[data-a1-mp-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-3');
  await mpStrata279.locator('[data-a1-mp-gloss="Multiplicité"]').click();
  await mpMulti278.waitFor();
  assert.equal(await mpMulti278.locator('[data-a1-mp-gloss-context]').count(),7);
  assert.equal(await mpMulti278.locator('[data-a1-mp-gloss-base]').count(),1);
  await mpMulti278.locator('[data-a1-mp-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-3');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 3 '+width);
  }
  // V10.280 : postulat pragmatique, variation et traitements de la langue.
  await mpStrata279.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-4');
  const mpLing280=page.locator('#a1-mp-depth-4');
  assert.ok(await mpLing280.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpLing280.locator('[data-a1-mp-unit]').count(),66);
  assert.equal(await mpLing280.locator('[data-a1-mp-lab]').count(),14);
  assert.equal(await mpLing280.locator('[data-a1-lds-depth-table]').count(),8);
  assert.equal(await mpLing280.locator('[data-a1-mp-gloss]').count(),26);
  assert.equal(await mpLing280.locator('[data-a1-mp-panel-body] .relation-card').count(),21);
  assert.equal(await mpLing280.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=89');
  assert.equal(await mpLing280.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=133');
  assert.match(await mpLing280.locator('.transition').innerText(),/p\. 95–139/);
  assert.equal(await mpLing280.locator('[data-a1-lds-depth-table]').first().locator('tbody tr').count(),4);
  await mpLing280.locator('[data-a1-mp-lab] summary').nth(12).click();
  assert.ok(await mpLing280.locator('[data-a1-mp-lab]').nth(12).locator('p').last().isVisible());
  await mpLing280.locator('[data-a1-mp-dest="author-labov"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-4-author-labov');
  await page.locator('#a1-mp-back-4-author-labov button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-4');
  await mpLing280.locator('[data-a1-mp-gloss="Transformation incorporelle"]').click();
  const mpIncorp280=page.locator('.glossary-item[data-name="transformation incorporelle"]');
  await mpIncorp280.waitFor();
  assert.equal(await mpIncorp280.locator('[data-a1-mp-gloss-context="4"] a').getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=96');
  await mpIncorp280.locator('[data-a1-mp-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-4');
  await mpLing280.locator('[data-a1-mp-gloss="Déterritorialisation"]').click();
  const mpDeterr280=page.locator('.glossary-item[data-name="deterritorialisation"]');
  await mpDeterr280.waitFor();
  assert.equal(await mpDeterr280.locator('[data-a1-mp-gloss-context]').count(),15);
  assert.equal(await mpDeterr280.locator('[data-a1-mp-gloss-base]').count(),1);
  await mpDeterr280.locator('[data-a1-mp-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-4');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 4 '+width);
  }
  // V10.281 : quatre régimes et quatre composantes de la pragmatique.
  await mpLing280.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-5');
  const mpSemi281=page.locator('#a1-mp-depth-5');
  assert.ok(await mpSemi281.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpSemi281.locator('[data-a1-mp-unit]').count(),66);
  assert.equal(await mpSemi281.locator('[data-a1-mp-lab]').count(),15);
  assert.equal(await mpSemi281.locator('[data-a1-lds-depth-table]').count(),8);
  assert.equal(await mpSemi281.locator('[data-a1-mp-gloss]').count(),32);
  assert.equal(await mpSemi281.locator('[data-a1-mp-panel-body] .relation-card').count(),24);
  assert.equal(await mpSemi281.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=134');
  assert.equal(await mpSemi281.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=178');
  assert.match(await mpSemi281.locator('.transition').innerText(),/p\. 140–184/);
  assert.equal(await mpSemi281.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody tr').count(),4);
  assert.equal(await mpSemi281.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody tr').count(),4);
  await mpSemi281.locator('[data-a1-mp-lab] summary').nth(14).click();
  assert.ok(await mpSemi281.locator('[data-a1-mp-lab]').nth(14).locator('p').last().isVisible());
  await mpSemi281.locator('[data-a1-mp-dest="author-peirce"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-5-author-peirce');
  await page.locator('#a1-mp-back-5-author-peirce button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-5');
  await mpSemi281.locator('[data-a1-mp-gloss="Pragmatique machinique"]').click();
  const mpPrag281=page.locator('.glossary-item[data-name="pragmatique machinique"]');
  await mpPrag281.waitFor();
  assert.equal(await mpPrag281.locator('[data-a1-mp-gloss-context="5"] a').getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=176');
  await mpPrag281.locator('[data-a1-mp-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-5');
  await mpSemi281.locator('[data-a1-mp-gloss="Déterritorialisation"]').click();
  await mpDeterr280.waitFor();
  assert.equal(await mpDeterr280.locator('[data-a1-mp-gloss-context]').count(),15);
  assert.equal(await mpDeterr280.locator('[data-a1-mp-gloss-base]').count(),1);
  await mpDeterr280.locator('[data-a1-mp-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-5');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 5 '+width);
  }
  // V10.282 : Corps sans Organes, prudence et composition.
  await mpSemi281.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-6');
  const mpCso282=page.locator('#a1-mp-depth-6');
  assert.ok(await mpCso282.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpCso282.locator('[data-a1-mp-unit]').count(),49);
  assert.equal(await mpCso282.locator('[data-a1-mp-lab]').count(),12);
  assert.equal(await mpCso282.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await mpCso282.locator('[data-a1-mp-gloss]').count(),26);
  assert.equal(await mpCso282.locator('[data-a1-mp-panel-body] .relation-card').count(),21);
  assert.equal(await mpCso282.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=179');
  assert.equal(await mpCso282.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=198');
  assert.match(await mpCso282.locator('.transition').innerText(),/p\. 185–204/);
  await mpCso282.locator('[data-a1-mp-lab] summary').nth(11).click();
  assert.ok(await mpCso282.locator('[data-a1-mp-lab]').nth(11).locator('p').last().isVisible());
  await mpCso282.locator('[data-a1-mp-dest="author-artaud"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-6-author-artaud');
  await page.locator('#a1-mp-back-6-author-artaud button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-6');
  await mpCso282.locator('[data-a1-mp-gloss="Intensité zéro"]').click();
  const mpZero282=page.locator('.glossary-item[data-name="intensite zero"]');
  await mpZero282.waitFor();
  await mpZero282.locator('[data-a1-mp-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-6');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 6 '+width);
  }
  // V10.283 : visagéité, normes, figures-limites et recomposition.
  await mpCso282.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-7');
  const mpFace283=page.locator('#a1-mp-depth-7');
  assert.ok(await mpFace283.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpFace283.locator('[data-a1-mp-unit]').count(),44);
  assert.equal(await mpFace283.locator('[data-a1-mp-lab]').count(),12);
  assert.equal(await mpFace283.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await mpFace283.locator('[data-a1-mp-gloss]').count(),21);
  assert.equal(await mpFace283.locator('[data-a1-mp-panel-body] .relation-card').count(),15);
  assert.equal(await mpFace283.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=199');
  assert.equal(await mpFace283.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=228');
  assert.match(await mpFace283.locator('.transition').innerText(),/p\. 205–234/);
  await mpFace283.locator('[data-a1-mp-lab] summary').nth(8).click();
  assert.ok(await mpFace283.locator('[data-a1-mp-lab]').nth(8).locator('p').last().isVisible());
  await mpFace283.locator('[data-a1-mp-dest="work-proust"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-7-work-proust');
  await page.locator('#a1-mp-back-7-work-proust button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-7');
  await mpFace283.locator('[data-a1-mp-gloss="Dévisagéification"]').click();
  const mpDeface283=page.locator('.glossary-item[data-name="devisageification"]');
  await mpDeface283.waitFor();
  await mpDeface283.locator('[data-a1-mp-gloss-context="7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-7');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 7 '+width);
  }
  // V10.284 : trois nouvelles, trois lignes et cartographie.
  await mpFace283.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-8');
  const mpLines284=page.locator('#a1-mp-depth-8');
  assert.ok(await mpLines284.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpLines284.locator('[data-a1-mp-unit]').count(),33);
  assert.equal(await mpLines284.locator('[data-a1-mp-lab]').count(),8);
  assert.equal(await mpLines284.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await mpLines284.locator('[data-a1-mp-gloss]').count(),15);
  assert.equal(await mpLines284.locator('[data-a1-mp-panel-body] .relation-card').count(),12);
  assert.equal(await mpLines284.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=229');
  assert.equal(await mpLines284.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=246');
  assert.match(await mpLines284.locator('.transition').innerText(),/p\. 235–252/);
  await mpLines284.locator('[data-a1-mp-lab] summary').nth(4).click();
  assert.ok(await mpLines284.locator('[data-a1-mp-lab]').nth(4).locator('p').last().isVisible());
  await mpLines284.locator('[data-a1-mp-dest="route-time"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-8-route-time');
  await page.locator('#a1-mp-back-8-route-time button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-8');
  await mpLines284.locator('[data-a1-mp-gloss="Secret (forme)"]').click();
  const mpSecret284=page.locator('.glossary-item[data-name="secret (forme)"]');
  await mpSecret284.waitFor();
  await mpSecret284.locator('[data-a1-mp-gloss-context="8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-8');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 8 '+width);
  }
  // V10.285 : micropolitique, les centres de pouvoir et les quatre dangers.
  await mpLines284.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-9');
  const mpMicro285=page.locator('#a1-mp-depth-9');
  assert.ok(await mpMicro285.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpMicro285.locator('[data-a1-mp-unit]').count(),40);
  assert.equal(await mpMicro285.locator('[data-a1-mp-lab]').count(),8);
  assert.equal(await mpMicro285.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await mpMicro285.locator('[data-a1-mp-gloss]').count(),17);
  assert.equal(await mpMicro285.locator('[data-a1-mp-panel-body] .relation-card').count(),12);
  assert.equal(await mpMicro285.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=247');
  assert.equal(await mpMicro285.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=277');
  assert.match(await mpMicro285.locator('.transition').innerText(),/p\. 253–283/);
  await mpMicro285.locator('[data-a1-mp-lab] summary').nth(7).click();
  assert.ok(await mpMicro285.locator('[data-a1-mp-lab]').nth(7).locator('p').last().isVisible());
  await mpMicro285.locator('[data-a1-mp-dest="author-foucault"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-9-author-foucault');
  await page.locator('#a1-mp-back-9-author-foucault button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-9');
  await mpMicro285.locator('[data-a1-mp-gloss="Centre de pouvoir"]').click();
  const mpPower285=page.locator('.glossary-item[data-name="centre de pouvoir"]');
  await mpPower285.waitFor();
  await mpPower285.locator('[data-a1-mp-gloss-context="9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-9');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 9 '+width);
  }
  // V10.286 : devenir, éthologie, heccéités, art et bloc de composition.
  await mpMicro285.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-10');
  const mpBecome286=page.locator('#a1-mp-depth-10');
  assert.ok(await mpBecome286.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpBecome286.locator('[data-a1-mp-unit]').count(),97);
  assert.equal(await mpBecome286.locator('[data-a1-mp-lab]').count(),13);
  assert.equal(await mpBecome286.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await mpBecome286.locator('[data-a1-mp-gloss]').count(),31);
  assert.equal(await mpBecome286.locator('[data-a1-mp-panel-body] .relation-card').count(),20);
  assert.equal(await mpBecome286.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=278');
  assert.equal(await mpBecome286.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=374');
  assert.match(await mpBecome286.locator('.transition').innerText(),/p\. 284–380/);
  await mpBecome286.locator('[data-a1-mp-lab] summary').nth(12).click();
  assert.ok(await mpBecome286.locator('[data-a1-mp-lab]').nth(12).locator('p').last().isVisible());
  await mpBecome286.locator('[data-a1-mp-dest="author-spinoza"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-10-author-spinoza');
  await page.locator('#a1-mp-back-10-author-spinoza button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-10');
  await mpBecome286.locator('[data-a1-mp-gloss="Anomal"]').click();
  const mpAnomal286=page.locator('.glossary-item[data-name="anomal"]');
  await mpAnomal286.waitFor();
  await mpAnomal286.locator('[data-a1-mp-gloss-context="10"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-10');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 10 '+width);
  }
  // V10.287 : ritournelle, milieu, territoire, consistance et forces.
  await mpBecome286.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-11');
  const mpRit287=page.locator('#a1-mp-depth-11');
  assert.ok(await mpRit287.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpRit287.locator('[data-a1-mp-unit]').count(),53);
  assert.equal(await mpRit287.locator('[data-a1-mp-lab]').count(),11);
  assert.equal(await mpRit287.locator('[data-a1-lds-depth-table]').count(),8);
  assert.equal(await mpRit287.locator('[data-a1-mp-gloss]').count(),27);
  assert.equal(await mpRit287.locator('[data-a1-mp-panel-body] .relation-card').count(),18);
  assert.equal(await mpRit287.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=375');
  assert.equal(await mpRit287.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=427');
  assert.match(await mpRit287.locator('.transition').innerText(),/p\. 381–433/);
  await mpRit287.locator('[data-a1-mp-lab] summary').nth(10).click();
  assert.ok(await mpRit287.locator('[data-a1-mp-lab]').nth(10).locator('p').last().isVisible());
  await mpRit287.locator('[data-a1-mp-dest="author-messiaen"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-11-author-messiaen');
  await page.locator('#a1-mp-back-11-author-messiaen button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-11');
  await mpRit287.locator('[data-a1-mp-gloss="Natal"]').click();
  const mpNatal287=page.locator('.glossary-item[data-name="natal"]');
  await mpNatal287.waitFor();
  await mpNatal287.locator('[data-a1-mp-gloss-context="11"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-11');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 11 '+width);
  }
  // V10.288 : plateau 12, Traité de nomadologie.
  await mpRit287.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-12');
  const mpNom288=page.locator('#a1-mp-depth-12');
  assert.ok(await mpNom288.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpNom288.locator('[data-a1-mp-unit]').count(),94);
  assert.equal(await mpNom288.locator('[data-a1-mp-lab]').count(),12);
  assert.equal(await mpNom288.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await mpNom288.locator('[data-a1-mp-gloss]').count(),29);
  assert.equal(await mpNom288.locator('[data-a1-mp-panel-body] .relation-card').count(),22);
  assert.equal(await mpNom288.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=428');
  assert.equal(await mpNom288.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=521');
  assert.match(await mpNom288.locator('.transition').innerText(),/p\. 434–527/);
  await mpNom288.locator('[data-a1-mp-lab] summary').nth(11).click();
  assert.ok(await mpNom288.locator('[data-a1-mp-lab]').nth(11).locator('p').last().isVisible());
  await mpNom288.locator('[data-a1-mp-dest="author-simondon"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-12-author-simondon');
  await page.locator('#a1-mp-back-12-author-simondon button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-12');
  await mpNom288.locator('[data-a1-mp-gloss="Noologie"]').click();
  const mpGloss12=page.locator('.glossary-item[data-name="noologie"]');
  await mpGloss12.waitFor();
  await mpGloss12.locator('[data-a1-mp-gloss-context="12"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-12');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 12 '+width);
  }
  // V10.289 : plateau 13, Appareil de capture.
  await mpNom288.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-13"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-13');
  const mpCap289=page.locator('#a1-mp-depth-13');
  assert.ok(await mpCap289.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpCap289.locator('[data-a1-mp-unit]').count(),64);
  assert.equal(await mpCap289.locator('[data-a1-mp-lab]').count(),11);
  assert.equal(await mpCap289.locator('[data-a1-lds-depth-table]').count(),8);
  assert.equal(await mpCap289.locator('[data-a1-mp-gloss]').count(),31);
  assert.equal(await mpCap289.locator('[data-a1-mp-panel-body] .relation-card').count(),18);
  assert.equal(await mpCap289.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=522');
  assert.equal(await mpCap289.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=585');
  assert.match(await mpCap289.locator('.transition').innerText(),/p\. 528–591/);
  await mpCap289.locator('[data-a1-mp-lab] summary').nth(10).click();
  assert.ok(await mpCap289.locator('[data-a1-mp-lab]').nth(10).locator('p').last().isVisible());
  await mpCap289.locator('[data-a1-mp-dest="author-marx"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-13-author-marx');
  await page.locator('#a1-mp-back-13-author-marx button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-13');
  await mpCap289.locator('[data-a1-mp-gloss="Asservissement machinique"]').click();
  const mpGloss13=page.locator('.glossary-item[data-name="asservissement machinique"]');
  await mpGloss13.waitFor();
  await mpGloss13.locator('[data-a1-mp-gloss-context="13"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-13');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 13 '+width);
  }
  // V10.290 : plateau 14, Le lisse et le strié.
  await mpCap289.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-14"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-14');
  const mpSpace290=page.locator('#a1-mp-depth-14');
  assert.ok(await mpSpace290.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpSpace290.locator('[data-a1-mp-unit]').count(),34);
  assert.equal(await mpSpace290.locator('[data-a1-mp-lab]').count(),8);
  assert.equal(await mpSpace290.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await mpSpace290.locator('[data-a1-mp-gloss]').count(),18);
  assert.equal(await mpSpace290.locator('[data-a1-mp-panel-body] .relation-card').count(),15);
  assert.equal(await mpSpace290.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=586');
  assert.equal(await mpSpace290.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=619');
  assert.match(await mpSpace290.locator('.transition').innerText(),/p\. 592–625/);
  await mpSpace290.locator('[data-a1-mp-lab] summary').nth(7).click();
  assert.ok(await mpSpace290.locator('[data-a1-mp-lab]').nth(7).locator('p').last().isVisible());
  await mpSpace290.locator('[data-a1-mp-dest="author-bergson"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-14-author-bergson');
  await page.locator('#a1-mp-back-14-author-bergson button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-14');
  await mpSpace290.locator('[data-a1-mp-gloss="Patchwork"]').click();
  const mpGloss14=page.locator('.glossary-item[data-name="patchwork"]');
  await mpGloss14.waitFor();
  await mpGloss14.locator('[data-a1-mp-gloss-context="14"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-14');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 14 '+width);
  }
  // V10.291 : plateau 15, Règles concrètes et machines abstraites.
  await mpSpace290.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-depth-15"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-15');
  const mpConc291=page.locator('#a1-mp-depth-15');
  assert.ok(await mpConc291.locator('[data-a1-mp-panel-body]').evaluate(n=>n.open));
  assert.equal(await mpConc291.locator('[data-a1-mp-unit]').count(),21);
  assert.equal(await mpConc291.locator('[data-a1-mp-lab]').count(),8);
  assert.equal(await mpConc291.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await mpConc291.locator('[data-a1-mp-gloss]').count(),23);
  assert.equal(await mpConc291.locator('[data-a1-mp-panel-body] .relation-card').count(),20);
  assert.equal(await mpConc291.locator('[data-a1-mp-unit] a').first().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=620');
  assert.equal(await mpConc291.locator('[data-a1-mp-unit] a').last().getAttribute('href'),'https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf#page=635');
  assert.match(await mpConc291.locator('.transition').innerText(),/p\. 626–641/);
  await mpConc291.locator('[data-a1-mp-lab] summary').nth(7).click();
  assert.ok(await mpConc291.locator('[data-a1-mp-lab]').nth(7).locator('p').last().isVisible());
  await mpConc291.locator('[data-a1-mp-dest="author-spinoza"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-back-15-author-spinoza');
  await page.locator('#a1-mp-back-15-author-spinoza button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-15');
  await mpConc291.locator('[data-a1-mp-gloss="Machine abstraite (trois types)"]').click();
  const mpGloss15=page.locator('.glossary-item[data-name="machine abstraite (trois types)"]');
  await mpGloss15.waitFor();
  await mpGloss15.locator('[data-a1-mp-gloss-context="15"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-15');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plateau 15 '+width);
  }
  await mpConc291.locator('[data-a1-mp-panel-body] [data-a1-mp-focus="a1-mp-history-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-history-10');

  // V10.292 : parcours, index, collation iconographique et liens réciproques.
  const mpStart292=page.locator('[data-a1-mp-start]');
  const mpPaths292=page.locator('[data-a1-mp-paths]');
  const mpNetwork292=page.locator('[data-a1-mp-network-index]');
  const mpGloss292=page.locator('[data-a1-mp-gloss-index]');
  assert.equal(await mpStart292.count(),1);
  assert.equal(await mpPaths292.locator('[data-a1-mp-path]').count(),5);
  assert.equal(await mpNetwork292.locator('[data-a1-mp-network-item]').count(),85);
  assert.equal(await mpGloss292.locator('[data-a1-mp-gloss-group]').count(),15);
  assert.equal(await mpGloss292.locator('[data-a1-mp-gloss]').count(),347);
  assert.equal(await page.locator('[data-a1-mp-visual-note]').count(),21);
  assert.equal(await page.locator('[data-a1-mp-unit]').count(),806);
  assert.equal(await page.locator('[data-a1-mp-lab]').count(),163);
  await mpStart292.locator('[data-a1-mp-focus="a1-mp-paths"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-paths');
  await mpPaths292.locator('[data-a1-mp-path="1"] summary').click();
  await mpPaths292.locator('[data-a1-mp-path="1"] [data-a1-mp-focus="a1-mp-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-6');
  await page.locator('[data-a1-mp-visual="6"] summary').click();
  assert.ok(await page.locator('[data-a1-mp-visual="6"] [data-a1-mp-visual-note]').isVisible());
  await mpStart292.locator('[data-a1-mp-focus="a1-mp-network-index"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-network-index');
  await mpNetwork292.locator('[data-a1-mp-network-group="author-"] summary').click();
  await mpNetwork292.locator('[data-a1-mp-network-item="author-guattari"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-network-author-guattari');
  const mpGuattari292=page.locator('#a1-mp-network-author-guattari');
  assert.match(await mpGuattari292.innerText(),/coauteur/);
  await mpGuattari292.locator('summary').click();
  await mpGuattari292.locator('details button').first().click();
  await page.waitForFunction(()=>document.activeElement?.id.startsWith('a1-mp-back-'));
  await mpGuattari292.locator('[data-a1-mp-focus="a1-mp-network-index"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-network-index');
  await mpNetwork292.locator('[data-a1-mp-reserves] summary').click();
  await mpNetwork292.locator('[data-a1-mp-reserves] [data-a1-mp-dest="interlude-french-theory"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-reserve-interlude-french-theory');
  await page.locator('#a1-mp-reserve-interlude-french-theory [data-a1-mp-focus="a1-mp-network-index"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-network-index');
  await mpStart292.locator('[data-a1-mp-focus="a1-mp-gloss-index"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-gloss-index');
  await mpGloss292.locator('[data-a1-mp-gloss-group="6"] summary').click();
  await mpGloss292.locator('[data-a1-mp-gloss-group="6"] [data-a1-mp-gloss="Corps sans organes"]').click();
  await page.locator('.glossary-item[data-name="corps sans organes"]').waitFor();
  await page.locator('.glossary-item[data-name="corps sans organes"] [data-a1-mp-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mp-depth-6');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement accès Mille plateaux '+width);
  }


  // V10.294 : architecture complète et navigation de Logique de la sensation.
  await page.evaluate(()=>go('work-bacon'));
  const baconAgenda293=page.locator('[data-a1-bacon-agenda]');
  await baconAgenda293.waitFor();
  assert.equal(await baconAgenda293.locator('tbody tr').count(),17);
  assert.match(await baconAgenda293.locator('[data-a1-bacon-progress]').innerText(),/17\/17/);
  assert.equal(await page.locator('[data-a1-bacon-depth]').count(),17);
  assert.equal(await page.locator('[data-a1-bacon-unit]').count(),139);
  assert.equal(await page.locator('[data-a1-bacon-lab]').count(),44);
  await baconAgenda293.locator('[data-a1-bacon-focus="a1-bacon-history"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-history');
  await baconAgenda293.locator('[data-a1-bacon-focus="a1-bacon-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-1');
  const baconOne293=page.locator('#a1-bacon-depth-1');
  assert.equal(await baconOne293.locator('[data-a1-bacon-unit]').count(),7);
  await baconOne293.locator('[data-a1-bacon-lab] summary').first().click();
  assert.ok(await baconOne293.locator('[data-a1-bacon-lab]').first().locator('p').last().isVisible());
  await baconOne293.locator('[data-a1-bacon-dest="author-bacon"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-back-1-author-bacon');
  await page.locator('#a1-bacon-back-1-author-bacon button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-1');
  await baconAgenda293.locator('[data-a1-bacon-focus="a1-bacon-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-6');
  await page.locator('#a1-bacon-depth-6 [data-a1-bacon-term="Sensation"]').click();
  const baconGloss293=page.locator('.glossary-item[data-name="sensation"]');
  await baconGloss293.waitFor();
  assert.equal(await baconGloss293.locator('[data-a1-bacon-gloss-base]').count(),1);
  await baconGloss293.locator('[data-a1-bacon-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-6');
  await baconAgenda293.locator('[data-a1-bacon-focus="a1-bacon-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-12');
  const baconTwelve294=page.locator('#a1-bacon-depth-12');
  assert.equal(await baconTwelve294.locator('[data-a1-bacon-unit]').count(),9);
  assert.equal(await baconTwelve294.locator('tbody tr').count(),3);
  await baconTwelve294.locator('[data-a1-bacon-dest="author-pollock"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-back-12-author-pollock');
  await page.locator('#a1-bacon-back-12-author-pollock button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-12');
  await baconAgenda293.locator('[data-a1-bacon-focus="a1-bacon-depth-17"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-17');
  const baconLast294=page.locator('#a1-bacon-depth-17');
  assert.equal(await baconLast294.locator('[data-a1-bacon-unit]').count(),11);
  assert.equal(await baconLast294.locator('tbody tr').count(),4);
  assert.equal(await baconLast294.locator('[data-a1-bacon-art] a').getAttribute('href'),'https://www.moma.org/collection/works/79204');
  await baconLast294.locator('[data-a1-bacon-lab] summary').last().click();
  assert.ok(await baconLast294.locator('[data-a1-bacon-lab]').last().locator('p').last().isVisible());
  await baconLast294.locator('[data-a1-bacon-term="Haptique"]').click();
  const baconHaptique294=page.locator('.glossary-item[data-name="haptique"]');
  await baconHaptique294.waitFor();
  // Haptique possède une définition générale, pas de régime Bacon historique antérieur à V10.293.
  assert.match(await baconHaptique294.locator('.glossary-body > .gloss-definition').first().innerText(),/fonction|proximité|haptique/i);
  assert.equal(await baconHaptique294.locator('[data-a1-bacon-gloss-context]').count(),5);
  assert.equal(await baconHaptique294.locator('[data-a1-bacon-gloss-base]').count(),0);
  assert.equal(await baconHaptique294.locator('[data-a1-bacon-gloss-compare]').count(),1);
  await baconHaptique294.locator('[data-a1-bacon-gloss-compare] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-syn-couleur');
  const synColour295=page.locator('#a1-bacon-syn-couleur');
  assert.equal(await page.locator('[data-a1-bacon-syn-path]').count(),6);
  assert.equal(await page.locator('[data-a1-bacon-syn-lab]').count(),6);
  assert.equal(await synColour295.locator('[data-a1-bacon-syn-lab]').count(),1);
  await synColour295.locator('[data-a1-bacon-dest="author-riegl"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-x-author-riegl');
  const riegl295=page.locator('#a1-bacon-x-author-riegl');
  assert.match(await riegl295.innerText(),/Distinction à préserver/);
  await riegl295.locator('[data-a1-bacon-focus="a1-bacon-syn-couleur"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-syn-couleur');
  await synColour295.locator('[data-a1-bacon-focus="a1-bacon-depth-17"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-17');
  await page.locator('#a1-bacon-depth-17 [data-a1-bacon-term="Haptique"]').click();
  await baconHaptique294.waitFor();
  await baconHaptique294.locator('[data-a1-bacon-gloss-context="17"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-depth-17');
  const synEntry295=page.locator('[data-a1-bacon-synthesis]');
  await synEntry295.locator('[data-a1-bacon-focus="a1-bacon-docs"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-docs');
  assert.equal(await page.locator('[data-a1-bacon-docs] a').count(),7);
  await page.locator('#a1-bacon-docs [data-a1-bacon-focus="a1-bacon-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-bacon-synthesis');
  await synEntry295.locator('details > summary').click();
  assert.equal(await synEntry295.locator('tbody tr').count(),6);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Bacon '+width);
  }

  // V10.296 : diptyque Cinéma, 22 chapitres repérés, deux volumes achevés, 22 chapitres commentés.
  await page.evaluate(()=>go('work-cinema'));
  const cinemaAgenda296=page.locator('[data-a1-cinema-agenda]');
  await cinemaAgenda296.waitFor();
  assert.match(await cinemaAgenda296.locator('[data-a1-cinema-progress]').innerText(),/22\/22/);
  const c1v296=page.locator('[data-a1-cinema-volume="1"]');
  const c2v296=page.locator('[data-a1-cinema-volume="2"]');
  assert.equal(await c1v296.locator('tbody tr').count(),12);
  assert.equal(await c2v296.locator('tbody tr').count(),10);
  assert.equal(await page.locator('[data-a1-cinema-depth]').count(),22);
  assert.equal(await page.locator('[data-a1-cinema-unit]').count(),404);
  assert.equal(await page.locator('[data-a1-cinema-lab]').count(),101);
  await cinemaAgenda296.locator('[data-a1-cinema-focus="a1-cinema-history"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-history');
  await cinemaAgenda296.locator('[data-a1-cinema-focus="a1-cinema-volume-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-volume-2');
  await cinemaAgenda296.locator('[data-a1-cinema-focus="a1-cinema-volume-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-volume-1');
  await c1v296.locator('[data-a1-cinema-focus="a1-cinema-depth-1-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-2');
  const cinemaTwo296=page.locator('#a1-cinema-depth-1-2');
  assert.equal(await cinemaTwo296.locator('[data-a1-cinema-unit]').count(),12);
  assert.equal(await cinemaTwo296.locator('tbody tr').count(),5);
  await cinemaTwo296.locator('[data-a1-cinema-lab] summary').first().click();
  assert.ok(await cinemaTwo296.locator('[data-a1-cinema-lab]').first().locator('p').last().isVisible());
  await cinemaTwo296.locator('[data-a1-cinema-term="Hors-champ"]').click();
  const cinemaHors296=page.locator('.glossary-item[data-name="hors-champ"]');
  await cinemaHors296.waitFor();
  assert.match(await cinemaHors296.locator('.glossary-body > .gloss-definition').first().innerText(),/relatif/);
  assert.equal(await cinemaHors296.locator('[data-a1-cinema-gloss-context="1-2"]').count(),1);
  await cinemaHors296.locator('[data-a1-cinema-gloss-context="1-2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-2');
  await cinemaTwo296.locator('[data-a1-cinema-focus="a1-cinema-depth-1-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-3');
  await page.locator('#a1-cinema-depth-1-3 [data-a1-cinema-dest="author-vertov"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-1-3-author-vertov');
  await page.locator('#a1-cinema-back-1-3-author-vertov button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-3');
  await page.locator('#a1-cinema-depth-1-3 [data-a1-cinema-focus="a1-cinema-depth-1-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-4');
  await page.locator('#a1-cinema-depth-1-4 [data-a1-cinema-term="Image-mouvement"]').click();
  const cinemaImage296=page.locator('.glossary-item[data-name="image-mouvement"]');
  await cinemaImage296.waitFor();
  assert.equal(await cinemaImage296.locator('[data-a1-cinema-gloss-context^="1-"]').count(),3);
  assert.equal(await cinemaImage296.locator('[data-a1-cinema-gloss-context^="2-"]').count(),3);
  assert.ok(await cinemaImage296.locator('.regime-heading h4').filter({hasText:/^Cinéma$/}).count());
  await cinemaImage296.locator('[data-a1-cinema-gloss-context="1-4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-4');
  await page.locator('#a1-cinema-depth-1-4 [data-a1-cinema-focus="a1-cinema-depth-1-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-5');
  const cFive297=page.locator('#a1-cinema-depth-1-5');
  assert.equal(await cFive297.locator('[data-a1-cinema-unit]').count(),14);
  await cFive297.locator('[data-a1-cinema-term="Reume"]').click();
  const reume297=page.locator('.glossary-item[data-name="reume"]');
  await reume297.waitFor();
  assert.equal(await reume297.locator('[data-a1-cinema-gloss-context="1-5"]').count(),1);
  await reume297.locator('[data-a1-cinema-gloss-context="1-5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-5');
  await cFive297.locator('[data-a1-cinema-focus="a1-cinema-depth-1-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-6');
  await page.locator('#a1-cinema-depth-1-6 [data-a1-cinema-focus="a1-cinema-depth-1-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-7');
  const cSeven297=page.locator('#a1-cinema-depth-1-7');
  assert.equal(await cSeven297.locator('[data-a1-cinema-unit]').count(),15);
  await cSeven297.locator('[data-a1-cinema-dest="work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-1-7-work-lds');
  await page.locator('#a1-cinema-back-1-7-work-lds button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-7');
  await cSeven297.locator('[data-a1-cinema-focus="a1-cinema-depth-1-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-8');
  const cEight297=page.locator('#a1-cinema-depth-1-8');
  assert.equal(await cEight297.locator('[data-a1-cinema-unit]').count(),16);
  await cEight297.locator('[data-a1-cinema-lab] summary').first().click();
  assert.ok(await cEight297.locator('[data-a1-cinema-lab]').first().locator('p').last().isVisible());
  await cEight297.locator('[data-a1-cinema-term="Image-pulsion"]').click();
  const pulsion297=page.locator('.glossary-item[data-name="image-pulsion"]');
  await pulsion297.waitFor();
  await pulsion297.locator('[data-a1-cinema-gloss-context="1-8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-8');
  await cEight297.locator('[data-a1-cinema-focus="a1-cinema-depth-1-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-9');
  const cNine298=page.locator('#a1-cinema-depth-1-9');
  assert.equal(await cNine298.locator('[data-a1-cinema-unit]').count(),15);
  await cNine298.locator('[data-a1-cinema-term="Synsigne"]').click();
  const synsigne298=page.locator('.glossary-item[data-name="synsigne"]');
  await synsigne298.waitFor();
  await synsigne298.locator('[data-a1-cinema-gloss-context="1-9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-9');
  await cNine298.locator('[data-a1-cinema-focus="a1-cinema-depth-1-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-10');
  const cTen298=page.locator('#a1-cinema-depth-1-10');
  assert.equal(await cTen298.locator('[data-a1-cinema-unit]').count(),14);
  await cTen298.locator('[data-a1-cinema-focus="a1-cinema-depth-1-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-11');
  const cEleven298=page.locator('#a1-cinema-depth-1-11');
  assert.equal(await cEleven298.locator('[data-a1-cinema-unit]').count(),15);
  await cEleven298.locator('[data-a1-cinema-dest="work-bacon"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-1-11-work-bacon');
  await page.locator('#a1-cinema-back-1-11-work-bacon button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-11');
  await cEleven298.locator('[data-a1-cinema-focus="a1-cinema-depth-1-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-12');
  const cTwelve298=page.locator('#a1-cinema-depth-1-12');
  assert.equal(await cTwelve298.locator('[data-a1-cinema-unit]').count(),18);
  await cTwelve298.locator('[data-a1-cinema-lab] summary').last().click();
  assert.ok(await cTwelve298.locator('[data-a1-cinema-lab]').last().locator('p').last().isVisible());
  await cTwelve298.locator('[data-a1-cinema-term="Image-relation"]').click();
  const relation298=page.locator('.glossary-item[data-name="image-relation"]');
  await relation298.waitFor();
  await relation298.locator('[data-a1-cinema-gloss-context="1-12"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-12');
  await cTwelve298.locator('[data-a1-cinema-focus="a1-cinema-volume-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-volume-2');
  await c2v296.locator('[data-a1-cinema-focus="a1-cinema-depth-2-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-1');
  const c2One299=page.locator('#a1-cinema-depth-2-1');
  assert.equal(await c2One299.locator('[data-a1-cinema-unit]').count(),17);
  await c2One299.locator('[data-a1-cinema-term="Tactisigne"]').click();
  const tactile299=page.locator('.glossary-item[data-name="tactisigne"]');
  await tactile299.waitFor();
  assert.match(await tactile299.innerText(),/Cinéma 2/);
  await tactile299.locator('[data-a1-cinema-gloss-context="2-1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-1');
  await c2One299.locator('[data-a1-cinema-focus="a1-cinema-depth-2-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-2');
  const c2Two299=page.locator('#a1-cinema-depth-2-2');
  assert.equal(await c2Two299.locator('[data-a1-cinema-unit]').count(),19);
  await c2Two299.locator('[data-a1-cinema-dest="author-tarkovski"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-2-2-author-tarkovski');
  await page.locator('#a1-cinema-back-2-2-author-tarkovski button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-2');
  await c2Two299.locator('[data-a1-cinema-focus="a1-cinema-depth-2-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-3');
  const c2Three299=page.locator('#a1-cinema-depth-2-3');
  assert.equal(await c2Three299.locator('[data-a1-cinema-unit]').count(),19);
  await c2Three299.locator('[data-a1-cinema-lab] summary').last().click();
  assert.ok(await c2Three299.locator('[data-a1-cinema-lab]').last().locator('p').last().isVisible());
  await c2Three299.locator('[data-a1-cinema-term="Image-rêve"]').click();
  const reve299=page.locator('.glossary-item[data-name="image-reve"]');
  await reve299.waitFor();
  await reve299.locator('[data-a1-cinema-gloss-context="2-3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-3');
  await c2Three299.locator('[data-a1-cinema-focus="a1-cinema-depth-2-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-4');
  const c2Four300=page.locator('#a1-cinema-depth-2-4');
  assert.equal(await c2Four300.locator('[data-a1-cinema-unit]').count(),21);
  await c2Four300.locator('[data-a1-cinema-term="Scission du temps"]').click();
  const scission300=page.locator('.glossary-item[data-name="scission du temps"]');
  await scission300.waitFor();
  assert.match(await scission300.innerText(),/Cinéma 2/);
  await scission300.locator('[data-a1-cinema-gloss-context="2-4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-4');
  await c2Four300.locator('[data-a1-cinema-focus="a1-cinema-depth-2-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-5');
  const c2Five300=page.locator('#a1-cinema-depth-2-5');
  assert.equal(await c2Five300.locator('[data-a1-cinema-unit]').count(),21);
  await c2Five300.locator('[data-a1-cinema-dest="author-resnais"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-2-5-author-resnais');
  await page.locator('#a1-cinema-back-2-5-author-resnais button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-5');
  await c2Five300.locator('[data-a1-cinema-term="Nappes de passé"]').click();
  const nappes300=page.locator('.glossary-item[data-name="nappes de passe"]');
  await nappes300.waitFor();
  await nappes300.locator('[data-a1-cinema-gloss-context="2-5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-5');
  await c2Five300.locator('[data-a1-cinema-focus="a1-cinema-depth-2-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-6');
  const c2Six300=page.locator('#a1-cinema-depth-2-6');
  assert.equal(await c2Six300.locator('[data-a1-cinema-unit]').count(),22);
  await c2Six300.locator('[data-a1-cinema-lab] summary').last().click();
  assert.ok(await c2Six300.locator('[data-a1-cinema-lab]').last().locator('p').last().isVisible());
  await c2Six300.locator('[data-a1-cinema-term="Narration falsifiante"]').click();
  const narration300=page.locator('.glossary-item[data-name="narration falsifiante"]');
  await narration300.waitFor();
  await narration300.locator('[data-a1-cinema-gloss-context="2-6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-6');
  // V10.301 : pensée, cinéma des corps et du cerveau, politique.
  await c2Six300.locator('[data-a1-cinema-focus="a1-cinema-depth-2-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-7');
  const c2Seven301=page.locator('#a1-cinema-depth-2-7');
  assert.equal(await c2Seven301.locator('[data-a1-cinema-unit]').count(),25);
  assert.equal(await c2Seven301.locator('[data-a1-cinema-lab]').count(),6);
  await c2Seven301.locator('[data-a1-cinema-term="Impouvoir"]').click();
  const impouvoir301=page.locator('.glossary-item[data-name="impouvoir"]');
  await impouvoir301.waitFor();
  await impouvoir301.locator('[data-a1-cinema-gloss-context="2-7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-7');
  await c2Seven301.locator('[data-a1-cinema-dest="work-artaud-theatre"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-2-7-work-artaud-theatre');
  await page.locator('#a1-cinema-back-2-7-work-artaud-theatre button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-7');
  await c2Seven301.locator('[data-a1-cinema-focus="a1-cinema-depth-2-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-8');
  const c2Eight301=page.locator('#a1-cinema-depth-2-8');
  assert.equal(await c2Eight301.locator('[data-a1-cinema-unit]').count(),29);
  assert.equal(await c2Eight301.locator('[data-a1-cinema-lab]').count(),6);
  await c2Eight301.locator('[data-a1-cinema-term="Coupure irrationnelle"]').click();
  const coupure301=page.locator('.glossary-item[data-name="coupure irrationnelle"]');
  await coupure301.waitFor();
  await coupure301.locator('[data-a1-cinema-gloss-context="2-8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-8');
  await c2Eight301.locator('[data-a1-cinema-lab] summary').last().click();
  assert.ok(await c2Eight301.locator('[data-a1-cinema-lab]').last().locator('p').last().isVisible());
  // V10.302 : composantes audiovisuelles, conclusions et synthèse des deux volumes.
  await c2Eight301.locator('[data-a1-cinema-focus="a1-cinema-depth-2-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-9');
  const c2Nine302=page.locator('#a1-cinema-depth-2-9');
  assert.equal(await c2Nine302.locator('[data-a1-cinema-unit]').count(),32);
  assert.equal(await c2Nine302.locator('[data-a1-cinema-lab]').count(),6);
  await c2Nine302.locator('[data-a1-cinema-term="Image sonore"]').click();
  const sonore302=page.locator('.glossary-item[data-name="image sonore"]');
  await sonore302.waitFor();
  await sonore302.locator('[data-a1-cinema-gloss-context="2-9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-9');
  await c2Nine302.locator('[data-a1-cinema-dest="author-rossellini"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-2-9-author-rossellini');
  await page.locator('#a1-cinema-back-2-9-author-rossellini button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-9');
  await c2Nine302.locator('[data-a1-cinema-focus="a1-cinema-depth-2-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-10');
  const c2Ten302=page.locator('#a1-cinema-depth-2-10');
  assert.equal(await c2Ten302.locator('[data-a1-cinema-unit]').count(),28);
  assert.equal(await c2Ten302.locator('[data-a1-cinema-lab]').count(),6);
  await c2Ten302.locator('[data-a1-cinema-term="Génésigne"]').click();
  const genese302=page.locator('.glossary-item[data-name="genesigne"]');
  await genese302.waitFor();
  await genese302.locator('[data-a1-cinema-gloss-context="2-10"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-10');
  await c2Ten302.locator('[data-a1-cinema-lab] summary').last().click();
  assert.ok(await c2Ten302.locator('[data-a1-cinema-lab]').last().locator('p').last().isVisible());
  await c2Ten302.locator('[data-a1-cinema-focus="a1-cinema-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-synthesis');
  const synthesis302=page.locator('[data-a1-cinema-synthesis]');
  assert.equal(await synthesis302.locator('tbody tr').count(),8);
  assert.equal(await synthesis302.locator('.relation-card button').count(),16);
  await synthesis302.locator('[data-a1-cinema-focus="a1-cinema-depth-1-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-1-3');
  await cinemaAgenda296.locator('[data-a1-cinema-focus="a1-cinema-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-synthesis');
  // V10.303 : entrées pédagogiques, accès guidé et précision du lexique.
  assert.equal(await page.locator('[data-a1-cinema-entry]').count(),22);
  await cinemaAgenda296.locator('[data-a1-cinema-focus="a1-cinema-orientation"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-orientation');
  const orientation303=page.locator('[data-a1-cinema-orientation]');
  assert.equal(await orientation303.locator('.relation-card button').count(),6);
  assert.ok(await orientation303.locator('[data-a1-cinema-term="Mnémosigne"]').isVisible());
  await orientation303.locator('[data-a1-cinema-term="Mnémosigne"]').click();
  const mnemo303=page.locator('.glossary-item[data-name="mnemosigne"]');
  await mnemo303.waitFor();
  assert.equal(await mnemo303.locator('[data-a1-cinema-gloss-context="2-3"]').count(),1);
  assert.equal(await mnemo303.locator('[data-a1-cinema-gloss-context="2-10"]').count(),1);
  await mnemo303.locator('[data-a1-cinema-gloss-context="2-3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-3');
  const c2Three303=page.locator('#a1-cinema-depth-2-3');
  assert.ok(await c2Three303.locator('[data-a1-cinema-entry]').isVisible());
  await c2Three303.locator('[data-a1-cinema-term="Onirosigne"]').click();
  const oniro303=page.locator('.glossary-item[data-name="onirosigne"]');
  await oniro303.waitFor();
  await oniro303.locator('[data-a1-cinema-gloss-context="2-10"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-10');
  await c2Ten302.locator('[data-a1-cinema-dest="transversal-control"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-back-2-10-transversal-control');
  await page.locator('#a1-cinema-back-2-10-transversal-control button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-depth-2-10');
  await cinemaAgenda296.locator('[data-a1-cinema-focus="a1-cinema-orientation"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cinema-orientation');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Cinéma '+width);
  }

  // V10.304 — Foucault : ordre du livre, archive, trois espaces, raccords et glossaire.
  await page.setViewportSize({width:1280,height:900});
  await page.evaluate(()=>go('work-foucault'));
  const foucaultAgenda304=page.locator('[data-a1-foucault-agenda]');
  await foucaultAgenda304.waitFor();
  assert.equal(await foucaultAgenda304.locator('tbody tr').count(),6);
  assert.match(await foucaultAgenda304.locator('[data-a1-foucault-progress]').textContent(),/6\/6.*229 repères.*63 ateliers.*26 tableaux/);
  assert.equal(await page.locator('#a1-foucault-history').count(),1);
  await foucaultAgenda304.locator('[data-a1-foucault-focus="a1-foucault-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-1');
  const foucaultOne304=page.locator('#a1-foucault-depth-1');
  assert.equal(await foucaultOne304.locator('[data-a1-foucault-unit]').count(),30);
  assert.equal(await foucaultOne304.locator('[data-a1-foucault-lab]').count(),8);
  assert.equal(await foucaultOne304.locator('[data-a1-lds-depth-table]').count(),3);
  assert.equal(await foucaultOne304.locator('[data-a1-foucault-term]').count(),20);
  assert.equal(await foucaultOne304.locator('[data-a1-foucault-entry]').count(),1);
  await foucaultOne304.locator('[data-a1-foucault-lab] summary').last().click();
  assert.ok(await foucaultOne304.locator('[data-a1-foucault-lab]').last().locator('p').last().isVisible());
  await foucaultOne304.locator('[data-a1-foucault-dest="work-foucault-archeologie"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-back-1-work-foucault-archeologie');
  await page.locator('#a1-foucault-back-1-work-foucault-archeologie button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-1');
  await foucaultOne304.locator('[data-a1-foucault-term="Énoncé"]').click();
  const enonce304=page.locator('.glossary-item[data-name="enonce"]');
  await enonce304.waitFor();
  await enonce304.locator('[data-a1-foucault-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-1');
  await foucaultOne304.locator('[data-a1-foucault-term="Espace corrélatif"]').click();
  const correlatif304=page.locator('.glossary-item[data-name="espace correlatif"]');
  await correlatif304.waitFor();
  await correlatif304.locator('[data-a1-foucault-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Foucault '+width);
  }

  // V10.305 — cartographe : six postulats, formes et diagramme, topologie.
  await foucaultOne304.locator('[data-a1-foucault-focus="a1-foucault-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-2');
  const foucaultTwo305=page.locator('#a1-foucault-depth-2');
  assert.equal(await foucaultTwo305.locator('[data-a1-foucault-unit]').count(),38);
  assert.equal(await foucaultTwo305.locator('[data-a1-foucault-lab]').count(),10);
  assert.equal(await foucaultTwo305.locator('[data-a1-lds-depth-table]').count(),4);
  assert.equal(await foucaultTwo305.locator('[data-a1-foucault-term]').count(),30);
  assert.equal(await foucaultTwo305.locator('[data-a1-foucault-entry]').count(),1);
  await foucaultTwo305.locator('[data-a1-foucault-lab] summary').last().click();
  assert.ok(await foucaultTwo305.locator('[data-a1-foucault-lab]').last().locator('p').last().isVisible());
  await foucaultTwo305.locator('[data-a1-foucault-dest="author-tarde"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-back-2-author-tarde');
  await page.locator('#a1-foucault-back-2-author-tarde button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-2');
  await foucaultTwo305.locator('[data-a1-foucault-term="Diagramme"]').click();
  const diagramme305=page.locator('.glossary-item[data-name="diagramme"]');
  await diagramme305.waitFor();
  assert.ok(await diagramme305.locator('[data-a1-foucault-gloss-base]').isVisible());
  await diagramme305.locator('[data-a1-foucault-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-2');
  await foucaultTwo305.locator('[data-a1-foucault-term="Savoir (Foucault)"]').click();
  const savoir305=page.locator('.glossary-item[data-name="savoir (foucault)"]');
  await savoir305.waitFor();
  assert.equal(await savoir305.locator('[data-a1-foucault-gloss-context="1"]').count(),1);
  assert.equal(await savoir305.locator('[data-a1-foucault-gloss-context="2"]').count(),1);
  await savoir305.locator('[data-a1-foucault-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Cartographe '+width);
  }

  // V10.306 — Les strates : conditions historiques, Kant, visible / énonçable.
  await foucaultTwo305.locator('[data-a1-foucault-focus="a1-foucault-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-3');
  const foucaultThree306=page.locator('#a1-foucault-depth-3');
  assert.equal(await foucaultThree306.locator('[data-a1-foucault-unit]').count(),36);
  assert.equal(await foucaultThree306.locator('[data-a1-foucault-lab]').count(),10);
  assert.equal(await foucaultThree306.locator('[data-a1-lds-depth-table]').count(),4);
  assert.equal(await foucaultThree306.locator('[data-a1-foucault-term]').count(),30);
  assert.equal(await foucaultThree306.locator('[data-a1-foucault-entry]').count(),1);
  await foucaultThree306.locator('[data-a1-foucault-lab] summary').last().click();
  assert.ok(await foucaultThree306.locator('[data-a1-foucault-lab]').last().locator('p').last().isVisible());
  await foucaultThree306.locator('[data-a1-foucault-dest="work-kant"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-back-3-work-kant');
  await page.locator('#a1-foucault-back-3-work-kant button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-3');
  await foucaultThree306.locator('[data-a1-foucault-term="Être-lumière"]').click();
  const lumiere306=page.locator('.glossary-item[data-name="etre-lumiere"]');
  await lumiere306.waitFor();
  await lumiere306.locator('[data-a1-foucault-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-3');
  await foucaultThree306.locator('[data-a1-foucault-term="Savoir (Foucault)"]').click();
  const savoir306=page.locator('.glossary-item[data-name="savoir (foucault)"]');
  await savoir306.waitFor();
  // Les contextes s’accumulent au fil des chapitres ; vérifier les identifiants attendus sans interdire les suivants.
  for(const id of ['1','2','3','4']) assert.equal(await savoir306.locator('[data-a1-foucault-gloss-context="'+id+'"]').count(),1);
  assert.match(await savoir306.textContent(),/combinaison historique de visibilités et d’énoncés/i);
  await savoir306.locator('[data-a1-foucault-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-3');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Strates '+width);
  }

  // V10.307 — Les stratégies : non-stratifié, diagramme, biopouvoir et résistance.
  await foucaultThree306.locator('[data-a1-foucault-focus="a1-foucault-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-4');
  const foucaultFour307=page.locator('#a1-foucault-depth-4');
  assert.equal(await foucaultFour307.locator('[data-a1-foucault-unit]').count(),44);
  assert.equal(await foucaultFour307.locator('[data-a1-foucault-lab]').count(),12);
  assert.equal(await foucaultFour307.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await foucaultFour307.locator('[data-a1-foucault-term]').count(),39);
  assert.equal(await foucaultFour307.locator('[data-a1-foucault-entry]').count(),1);
  await foucaultFour307.locator('[data-a1-foucault-lab] summary').last().click();
  assert.ok(await foucaultFour307.locator('[data-a1-foucault-lab]').last().locator('p').last().isVisible());
  await foucaultFour307.locator('[data-a1-foucault-dest="author-lautman"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-back-4-author-lautman');
  await page.locator('#a1-foucault-back-4-author-lautman button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-4');
  await foucaultFour307.locator('[data-a1-foucault-term="Primat de la résistance"]').click();
  const resistance307=page.locator('.glossary-item[data-name="primat de la resistance"]');
  await resistance307.waitFor();
  await resistance307.locator('[data-a1-foucault-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-4');
  await foucaultFour307.locator('[data-a1-foucault-term="Diagramme"]').click();
  const diagramme307=page.locator('.glossary-item[data-name="diagramme"]');
  await diagramme307.waitFor();
  for(const id of ['2','3','4']) assert.equal(await diagramme307.locator('[data-a1-foucault-gloss-context="'+id+'"]').count(),1);
  assert.ok(await diagramme307.locator('[data-a1-foucault-gloss-base]').isVisible());
  await diagramme307.locator('[data-a1-foucault-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-4');
  await foucaultFour307.locator('[data-a1-foucault-term="Biopouvoir"]').click();
  const biopouvoir307=page.locator('.glossary-item[data-name="biopouvoir"]');
  await biopouvoir307.waitFor();
  await biopouvoir307.locator('[data-a1-foucault-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-4');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Stratégies '+width);
  }

  // V10.308 — Les plissements : quatre plis, rapport à soi et topologie.
  await foucaultFour307.locator('[data-a1-foucault-focus="a1-foucault-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-5');
  const foucaultFive308=page.locator('#a1-foucault-depth-5');
  assert.equal(await foucaultFive308.locator('[data-a1-foucault-unit]').count(),55);
  assert.equal(await foucaultFive308.locator('[data-a1-foucault-lab]').count(),15);
  assert.equal(await foucaultFive308.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await foucaultFive308.locator('[data-a1-foucault-term]').count(),50);
  assert.equal(await foucaultFive308.locator('[data-a1-foucault-entry]').count(),1);
  await foucaultFive308.locator('[data-a1-foucault-lab] summary').last().click();
  assert.ok(await foucaultFive308.locator('[data-a1-foucault-lab]').last().locator('p').last().isVisible());
  await foucaultFive308.locator('[data-a1-foucault-dest="work-pli"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-back-5-work-pli');
  await page.locator('#a1-foucault-back-5-work-pli button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-5');
  await foucaultFive308.locator('[data-a1-foucault-term="Quatre plis de la subjectivation"]').click();
  const plis308=page.locator('.glossary-item[data-name="quatre plis de la subjectivation"]');
  await plis308.waitFor();
  await plis308.locator('[data-a1-foucault-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-5');
  await foucaultFive308.locator('[data-a1-foucault-term="Diagramme"]').click();
  const diagramme308=page.locator('.glossary-item[data-name="diagramme"]');
  await diagramme308.waitFor();
  for(const id of ['2','3','4','5']) assert.equal(await diagramme308.locator('[data-a1-foucault-gloss-context="'+id+'"]').count(),1);
  assert.ok(await diagramme308.locator('[data-a1-foucault-gloss-base]').isVisible());
  await diagramme308.locator('[data-a1-foucault-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-5');
  await foucaultFive308.locator('[data-a1-foucault-term="Subjectivation"]').click();
  const subjectivation308=page.locator('.glossary-item[data-name="subjectivation"]');
  await subjectivation308.waitFor();
  await subjectivation308.locator('[data-a1-foucault-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-5');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Plissements '+width);
  }

  // V10.309 — Annexe et synthèse transversale.
  await foucaultFive308.locator('[data-a1-foucault-focus="a1-foucault-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-6');
  const foucaultSix309=page.locator('#a1-foucault-depth-6');
  assert.equal(await foucaultSix309.locator('[data-a1-foucault-unit]').count(),26);
  assert.equal(await foucaultSix309.locator('[data-a1-foucault-lab]').count(),8);
  assert.equal(await foucaultSix309.locator('[data-a1-lds-depth-table]').count(),4);
  assert.equal(await foucaultSix309.locator('[data-a1-foucault-term]').count(),25);
  await foucaultSix309.locator('[data-a1-foucault-lab] summary').last().click();
  assert.ok(await foucaultSix309.locator('[data-a1-foucault-lab]').last().locator('p').last().isVisible());
  await foucaultSix309.locator('[data-a1-foucault-dest="author-geoffroy"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-back-6-author-geoffroy');
  await page.locator('#a1-foucault-back-6-author-geoffroy button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-6');
  await foucaultSix309.locator('[data-a1-foucault-term="Forme-Homme"]').click();
  const homme309=page.locator('.glossary-item[data-name="forme-homme"]');
  await homme309.waitFor();
  await homme309.locator('[data-a1-foucault-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-6');
  await foucaultSix309.locator('[data-a1-foucault-term="Diagramme"]').click();
  const diagramme309=page.locator('.glossary-item[data-name="diagramme"]');
  await diagramme309.waitFor();
  for(const id of ['2','3','4','5','6']) assert.equal(await diagramme309.locator('[data-a1-foucault-gloss-context="'+id+'"]').count(),1);
  assert.ok(await diagramme309.locator('[data-a1-foucault-gloss-base]').isVisible());
  await diagramme309.locator('[data-a1-foucault-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-6');
  await foucaultSix309.locator('[data-a1-foucault-focus="a1-foucault-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-synthesis');
  const synth309=page.locator('[data-a1-foucault-synthesis]');
  assert.equal(await synth309.locator('[data-a1-lds-depth-table]').count(),2);
  assert.equal(await synth309.locator('[data-a1-foucault-term]').count(),6);
  assert.ok((await synth309.textContent()).includes('Appliquer les trois axes'));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement annexe et synthèse '+width);
  }
  await synth309.locator('[data-a1-foucault-focus="a1-foucault-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-1');
  await page.locator('#a1-foucault-depth-1 [data-a1-foucault-focus="a1-foucault-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-agenda');
  await foucaultAgenda304.locator('[data-a1-foucault-focus="a1-foucault-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-synthesis');

  // V10.310 — Le Pli : architecture originale et replis de la matière.
  await page.evaluate(()=>go('work-pli'));
  const pliAgenda310=page.locator('[data-a1-pli-agenda]');
  await pliAgenda310.waitFor();
  assert.match(await pliAgenda310.locator('[data-a1-pli-progress]').textContent(),/9\/9.*538 repères.*143 ateliers.*55 tableaux/);
  assert.equal(await pliAgenda310.locator('tbody tr').count(),9);
  await pliAgenda310.locator('[data-a1-pli-focus="a1-pli-history"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-history');
  await pliAgenda310.locator('[data-a1-pli-focus="a1-pli-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-1');
  const pliOne310=page.locator('#a1-pli-depth-1');
  assert.equal(await pliOne310.locator('[data-a1-pli-unit]').count(),35);
  assert.equal(await pliOne310.locator('[data-a1-pli-lab]').count(),10);
  assert.equal(await pliOne310.locator('[data-a1-lds-depth-table]').count(),4);
  assert.equal(await pliOne310.locator('[data-a1-pli-term]').count(),28);
  await pliOne310.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliOne310.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliOne310.locator('[data-a1-pli-dest="author-leibniz"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-1-author-leibniz');
  await page.locator('#a1-pli-back-1-author-leibniz button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-1');
  await pliOne310.locator('[data-a1-pli-term="Forces plastiques"]').click();
  const plastiques310=page.locator('.glossary-item[data-name="forces plastiques"]');
  await plastiques310.waitFor();
  await plastiques310.locator('[data-a1-pli-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-1');
  await pliOne310.locator('[data-a1-pli-term="Pli"]').click();
  const pliTerm310=page.locator('.glossary-item[data-name="pli"]');
  await pliTerm310.waitFor();
  assert.ok(await pliTerm310.locator('[data-a1-pli-gloss-base]').isVisible());
  assert.equal(await pliTerm310.locator('[data-a1-pli-gloss-context="1"]').count(),1);
  assert.equal(await pliTerm310.locator('[data-a1-foucault-gloss-context="5"]').count(),1);
  assert.equal(await pliTerm310.locator('[data-a1-foucault-gloss-context="6"]').count(),1);
  await pliTerm310.locator('[data-a1-pli-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Le Pli '+width);
  }

  // V10.311 — Les plis dans l’âme : inflexion, variation, inclusion.
  await pliOne310.locator('[data-a1-pli-focus="a1-pli-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-2');
  const pliTwo311=page.locator('#a1-pli-depth-2');
  assert.equal(await pliTwo311.locator('[data-a1-pli-unit]').count(),45);
  assert.equal(await pliTwo311.locator('[data-a1-pli-lab]').count(),13);
  assert.equal(await pliTwo311.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await pliTwo311.locator('[data-a1-pli-term]').count(),40);
  await pliTwo311.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliTwo311.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliTwo311.locator('[data-a1-pli-dest="author-whitehead"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-2-author-whitehead');
  await page.locator('#a1-pli-back-2-author-whitehead button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-2');
  await pliTwo311.locator('[data-a1-pli-term="Point-pli"]').click();
  const pointPli311=page.locator('.glossary-item[data-name="point-pli"]');
  await pointPli311.waitFor();
  await pointPli311.locator('[data-a1-pli-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-2');
  await pliTwo311.locator('[data-a1-pli-term="Point de vue"]').click();
  const perspective311=page.locator('.glossary-item[data-name="point de vue"]');
  await perspective311.waitFor();
  for(const id of ['1','2']) assert.equal(await perspective311.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await perspective311.locator('[data-a1-pli-gloss-base]').isVisible());
  await perspective311.locator('[data-a1-pli-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-2');
  await pliTwo311.locator('[data-a1-pli-term="Pli"]').click();
  const pli311=page.locator('.glossary-item[data-name="pli"]');
  await pli311.waitFor();
  for(const id of ['1','2']) assert.equal(await pli311.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  for(const id of ['5','6']) assert.equal(await pli311.locator('[data-a1-foucault-gloss-context="'+id+'"]').count(),1);
  await pli311.locator('[data-a1-pli-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement plis dans l’âme '+width);
  }

  // V10.312 — Qu’est-ce qui est baroque ? Les six opérations.
  await pliTwo311.locator('[data-a1-pli-focus="a1-pli-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-3');
  const pliThree312=page.locator('#a1-pli-depth-3');
  assert.equal(await pliThree312.locator('[data-a1-pli-unit]').count(),45);
  assert.equal(await pliThree312.locator('[data-a1-pli-lab]').count(),12);
  assert.equal(await pliThree312.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await pliThree312.locator('[data-a1-pli-term]').count(),35);
  const sixTraits312=pliThree312.locator('[data-a1-lds-depth-table]').first();
  assert.equal(await sixTraits312.locator('tbody tr').count(),6);
  assert.ok((await sixTraits312.textContent()).includes('Le paradigme'));
  await pliThree312.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliThree312.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliThree312.locator('[data-a1-pli-dest="author-mallarme"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-3-author-mallarme');
  await page.locator('#a1-pli-back-3-author-mallarme button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-3');
  await pliThree312.locator('[data-a1-pli-term="Texture (Le Pli)"]').click();
  const texture312=page.locator('.glossary-item[data-name="texture (le pli)"]');
  await texture312.waitFor();
  await texture312.locator('[data-a1-pli-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-3');
  await pliThree312.locator('[data-a1-pli-term="Pli"]').click();
  const pli312=page.locator('.glossary-item[data-name="pli"]');
  await pli312.waitFor();
  for(const id of ['1','2','3']) assert.equal(await pli312.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  for(const id of ['5','6']) assert.equal(await pli312.locator('[data-a1-foucault-gloss-context="'+id+'"]').count(),1);
  assert.ok(await pli312.locator('[data-a1-pli-gloss-base]').isVisible());
  await pli312.locator('[data-a1-pli-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-3');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Baroque '+width);
  }

  // V10.313 — Raison suffisante : quatre classes et quatre inclusions.
  await pliThree312.locator('[data-a1-pli-focus="a1-pli-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-4');
  const pliFour313=page.locator('#a1-pli-depth-4');
  assert.equal(await pliFour313.locator('[data-a1-pli-unit]').count(),60);
  assert.equal(await pliFour313.locator('[data-a1-pli-lab]').count(),17);
  assert.equal(await pliFour313.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await pliFour313.locator('[data-a1-pli-term]').count(),47);
  const classes313=pliFour313.locator('[data-a1-lds-depth-table]').first();
  assert.equal(await classes313.locator('tbody tr').count(),4);
  assert.ok((await classes313.textContent()).includes('Conditionnables'));
  assert.ok((await classes313.textContent()).includes('limite externe'));
  await pliFour313.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliFour313.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliFour313.locator('[data-a1-pli-dest="author-russell"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-4-author-russell');
  await page.locator('#a1-pli-back-4-author-russell button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-4');
  await pliFour313.locator('[data-a1-pli-term="Réquisit"]').click();
  const requisit313=page.locator('.glossary-item[data-name="requisit"]');
  await requisit313.waitFor();
  await requisit313.locator('[data-a1-pli-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-4');
  await pliFour313.locator('[data-a1-pli-term="Monade"]').click();
  const monade313=page.locator('.glossary-item[data-name="monade"]');
  await monade313.waitFor();
  for(const id of ['1','2','3','4']) assert.equal(await monade313.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await monade313.locator('[data-a1-pli-gloss-base]').isVisible());
  await monade313.locator('[data-a1-pli-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-4');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Raison suffisante '+width);
  }

  // V10.314 — Incompossibilité, individualité, liberté.
  await pliFour313.locator('[data-a1-pli-focus="a1-pli-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-5');
  const pliFive314=page.locator('#a1-pli-depth-5');
  assert.equal(await pliFive314.locator('[data-a1-pli-unit]').count(),62);
  assert.equal(await pliFive314.locator('[data-a1-pli-lab]').count(),16);
  assert.equal(await pliFive314.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await pliFive314.locator('[data-a1-pli-term]').count(),40);
  const worlds314=pliFive314.locator('[data-a1-lds-depth-table]').first();
  assert.equal(await worlds314.locator('tbody tr').count(),5);
  assert.ok((await worlds314.textContent()).includes('Incompossible'));
  await pliFive314.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliFive314.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliFive314.locator('[data-a1-pli-dest="author-bergson"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-5-author-bergson');
  await page.locator('#a1-pli-back-5-author-bergson button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-5');
  await pliFive314.locator('[data-a1-pli-term="Morale du progrès (Leibniz)"]').click();
  const morale314=page.locator('.glossary-item[data-name="morale du progres (leibniz)"]');
  await morale314.waitFor();
  await morale314.locator('[data-a1-pli-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-5');
  await pliFive314.locator('[data-a1-pli-term="Monade"]').click();
  const monade314=page.locator('.glossary-item[data-name="monade"]');
  await monade314.waitFor();
  for(const id of ['1','2','3','4','5']) assert.equal(await monade314.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await monade314.locator('[data-a1-pli-gloss-base]').isVisible());
  await monade314.locator('[data-a1-pli-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-5');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Incompossibilité et liberté '+width);
  }

  // V10.315 — Qu'est-ce qu'un événement ? Whitehead et Leibniz.
  await pliFive314.locator('[data-a1-pli-focus="a1-pli-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-6');
  const pliSix315=page.locator('#a1-pli-depth-6');
  assert.equal(await pliSix315.locator('[data-a1-pli-unit]').count(),52);
  assert.equal(await pliSix315.locator('[data-a1-pli-lab]').count(),14);
  assert.equal(await pliSix315.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await pliSix315.locator('[data-a1-pli-term]').count(),37);
  const event315=pliSix315.locator('[data-a1-lds-depth-table]').first();
  assert.equal(await event315.locator('tbody tr').count(),4);
  assert.ok((await event315.textContent()).includes('Préhension'));
  assert.ok((await event315.textContent()).includes('Objet éternel'));
  await pliSix315.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliSix315.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliSix315.locator('[data-a1-pli-dest="author-whitehead"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-6-author-whitehead');
  await page.locator('#a1-pli-back-6-author-whitehead button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-6');
  await pliSix315.locator('[data-a1-pli-term="Concrescence"]').click();
  const concrescence315=page.locator('.glossary-item[data-name="concrescence"]');
  await concrescence315.waitFor();
  await concrescence315.locator('[data-a1-pli-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-6');
  await pliSix315.locator('[data-a1-pli-term="Monade"]').click();
  const monade315=page.locator('.glossary-item[data-name="monade"]');
  await monade315.waitFor();
  for(const id of ['1','2','3','4','5','6']) assert.equal(await monade315.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await monade315.locator('[data-a1-pli-gloss-base]').isVisible());
  await monade315.locator('[data-a1-pli-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-6');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Événement '+width);
  }

  // V10.316 — La perception dans les plis.
  await pliSix315.locator('[data-a1-pli-focus="a1-pli-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-7');
  const pliSeven316=page.locator('#a1-pli-depth-7');
  assert.equal(await pliSeven316.locator('[data-a1-pli-unit]').count(),68);
  assert.equal(await pliSeven316.locator('[data-a1-pli-lab]').count(),18);
  assert.equal(await pliSeven316.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await pliSeven316.locator('[data-a1-pli-term]').count(),47);
  const body316=pliSeven316.locator('[data-a1-lds-depth-table]').first();
  assert.equal(await body316.locator('tbody tr').count(),3);
  assert.ok((await body316.textContent()).includes('Zone claire'));
  assert.ok((await pliSeven316.locator('[data-a1-lds-depth-table]').nth(5).textContent()).includes('Intrinsèque'));
  await pliSeven316.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliSeven316.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliSeven316.locator('[data-a1-pli-dest="author-maimon"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-7-author-maimon');
  await page.locator('#a1-pli-back-7-author-maimon button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-7');
  await pliSeven316.locator('[data-a1-pli-term="Différentielles de la conscience"]').click();
  const diff316=page.locator('.glossary-item[data-name="differentielles de la conscience"]');
  await diff316.waitFor();
  await diff316.locator('[data-a1-pli-gloss-context="7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-7');
  await pliSeven316.locator('[data-a1-pli-term="Monade"]').click();
  const monade316=page.locator('.glossary-item[data-name="monade"]');
  await monade316.waitFor();
  for(const id of ['1','2','3','4','5','6','7']) assert.equal(await monade316.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await monade316.locator('[data-a1-pli-gloss-base]').isVisible());
  await monade316.locator('[data-a1-pli-gloss-context="7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-7');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Perception dans les plis '+width);
  }

  // V10.317 — Les deux étages : union, vinculum et statuts.
  await pliSeven316.locator('[data-a1-pli-focus="a1-pli-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-8');
  const pliEight317=page.locator('#a1-pli-depth-8');
  assert.equal(await pliEight317.locator('[data-a1-pli-unit]').count(),90);
  assert.equal(await pliEight317.locator('[data-a1-pli-lab]').count(),22);
  assert.equal(await pliEight317.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await pliEight317.locator('[data-a1-pli-term]').count(),61);
  const cycle317=pliEight317.locator('[data-a1-lds-depth-table]').nth(5);
  assert.equal(await cycle317.locator('tbody tr').count(),6);
  assert.ok((await cycle317.textContent()).includes('Constante'));
  assert.ok((await cycle317.textContent()).includes('Variables'));
  const statuts317=pliEight317.locator('[data-a1-lds-depth-table]').nth(6);
  assert.equal(await statuts317.locator('tbody tr').count(),3);
  assert.ok((await statuts317.textContent()).includes('Dégénérée'));
  await pliEight317.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliEight317.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliEight317.locator('[data-a1-pli-dest="author-tarde"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-8-author-tarde');
  await page.locator('#a1-pli-back-8-author-tarde button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-8');
  await pliEight317.locator('[data-a1-pli-term="Entre-pli (Le Pli)"]').click();
  const entre317=page.locator('.glossary-item[data-name="entre-pli (le pli)"]');
  await entre317.waitFor();
  await entre317.locator('[data-a1-pli-gloss-context="8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-8');
  await pliEight317.locator('[data-a1-pli-term="Monade"]').click();
  const monade317=page.locator('.glossary-item[data-name="monade"]');
  await monade317.waitFor();
  for(const id of ['1','2','3','4','5','6','7','8']) assert.equal(await monade317.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await monade317.locator('[data-a1-pli-gloss-base]').isVisible());
  await monade317.locator('[data-a1-pli-gloss-context="8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-8');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Les deux étages '+width);
  }

  // V10.318 — La nouvelle harmonie et synthèse des neuf chapitres.
  await pliEight317.locator('[data-a1-pli-focus="a1-pli-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-9');
  const pliNine318=page.locator('#a1-pli-depth-9');
  assert.equal(await pliNine318.locator('[data-a1-pli-unit]').count(),81);
  assert.equal(await pliNine318.locator('[data-a1-pli-lab]').count(),21);
  assert.equal(await pliNine318.locator('[data-a1-lds-depth-table]').count(),8);
  assert.equal(await pliNine318.locator('[data-a1-pli-term]').count(),51);
  const selection318=pliNine318.locator('[data-a1-lds-depth-table]').nth(5);
  assert.equal(await selection318.locator('tbody tr').count(),5);
  assert.ok((await selection318.textContent()).includes('Convergence'));
  assert.ok((await selection318.textContent()).includes('Consonance'));
  const synthese318=pliNine318.locator('[data-a1-lds-depth-table]').nth(6);
  assert.equal(await synthese318.locator('tbody tr').count(),9);
  assert.ok((await pliNine318.textContent()).includes('Lecture suivie des neuf chapitres complète'));
  await pliNine318.locator('[data-a1-pli-lab] summary').last().click();
  assert.ok(await pliNine318.locator('[data-a1-pli-lab]').last().locator('p').last().isVisible());
  await pliNine318.locator('[data-a1-pli-dest="author-boulez"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-back-9-author-boulez');
  await page.locator('#a1-pli-back-9-author-boulez button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-9');
  await pliNine318.locator('[data-a1-pli-term="Diagonale (Le Pli)"]').click();
  const diagonale318=page.locator('.glossary-item[data-name="diagonale (le pli)"]');
  await diagonale318.waitFor();
  await diagonale318.locator('[data-a1-pli-gloss-context="9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-9');
  await pliNine318.locator('[data-a1-pli-term="Monade"]').click();
  const monade318=page.locator('.glossary-item[data-name="monade"]');
  await monade318.waitFor();
  for(const id of ['1','2','3','4','5','6','7','8','9']) assert.equal(await monade318.locator('[data-a1-pli-gloss-context="'+id+'"]').count(),1);
  assert.ok(await monade318.locator('[data-a1-pli-gloss-base]').isVisible());
  await monade318.locator('[data-a1-pli-gloss-context="9"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-9');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement La nouvelle harmonie '+width);
  }

  // V10.319 — synthèse transversale : les 9 chapitres, 6 parcours, 12 distinctions, 31 raccords.
  await pliNine318.locator('[data-a1-pli-focus="a1-pli-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-synthesis');
  const synthesis319=page.locator('#a1-pli-synthesis');
  assert.equal(await synthesis319.locator('[data-a1-lds-depth-table] tbody tr').count(),3);
  assert.equal(await page.locator('[data-a1-pli-path]').count(),6);
  assert.equal(await page.locator('[data-a1-pli-dist]').count(),12);
  assert.equal(await page.locator('[data-a1-pli-edge]').count(),31);
  assert.equal(await page.locator('[data-a1-pli-rhizome-group="interlude"] [data-a1-pli-edge]').count(),7);
  assert.equal(await page.locator('[data-a1-pli-rhizome-group="route"] [data-a1-pli-edge]').count(),10);
  const local319=page.locator('#a1-pli-path-corps');
  await local319.locator('[data-a1-pli-focus="a1-pli-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-depth-8');
  await pliEight317.locator('[data-a1-pli-term="Monade"]').click();
  await monade317.waitFor();
  assert.equal(await monade317.locator('[data-a1-pli-cross-gloss]').count(),1);
  assert.equal(await monade317.locator('[data-a1-pli-gloss-context]').count(),9);
  await monade317.locator('[data-a1-pli-cross-gloss] [data-a1-pli-focus="a1-pli-dist-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-dist-8');
  assert.ok(await page.locator('#a1-pli-dist-8 details').evaluate(el=>el.open));
  await page.locator('#a1-pli-dist-8 [data-a1-pli-dest="author-whitehead"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-cross-back-author-whitehead');
  await page.locator('#a1-pli-cross-back-author-whitehead [data-a1-pli-focus="a1-pli-edge-author-whitehead"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-edge-author-whitehead');
  assert.ok(await page.locator('[data-a1-pli-rhizome-group="auteur"]').evaluate(el=>el.open));
  const inter319=page.locator('[data-a1-pli-rhizome-group="interlude"]');
  await inter319.locator('summary').click();
  await page.locator('#a1-pli-edge-interlude-analytic [data-a1-pli-dest="interlude-analytic"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-cross-back-interlude-analytic');
  await page.locator('#a1-pli-cross-back-interlude-analytic [data-a1-pli-focus="a1-pli-edge-interlude-analytic"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-edge-interlude-analytic');
  const route319=page.locator('[data-a1-pli-rhizome-group="route"]');
  await route319.locator('summary').click();
  await page.locator('#a1-pli-edge-route-sense-event [data-a1-pli-dest="route-sense-event"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-cross-back-route-sense-event');
  await page.locator('#a1-pli-cross-back-route-sense-event [data-a1-pli-focus="a1-pli-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-synthesis');
  const author319=page.locator('[data-a1-pli-rhizome-group="auteur"]');
  await author319.locator('summary').click();
  await page.locator('#a1-pli-edge-author-leibniz [data-a1-pli-dest="author-leibniz"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-cross-back-author-leibniz');
  await page.locator('#a1-pli-cross-back-author-leibniz [data-a1-pli-focus="a1-pli-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-pli-synthesis');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement synthèse Le Pli '+width);
  }


  // V10.320 — ouverture QLP : carte-mère, source et introduction.
  await page.evaluate(()=>go('work-qlp'));
  const agenda320=page.locator('[data-a1-qlp-agenda]');
  await agenda320.waitFor();
  assert.match(await agenda320.locator('[data-a1-qlp-progress]').textContent(),/9\/9 ensembles approfondis · 7\/7 chapitres · 794 repères/);
  assert.equal(await agenda320.locator('tbody tr').count(),9);
  await agenda320.locator('[data-a1-qlp-focus="a1-qlp-history"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-history');
  await agenda320.locator('[data-a1-qlp-focus="a1-qlp-depth-0"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-0');
  const intro320=page.locator('#a1-qlp-depth-0');
  assert.equal(await intro320.locator('[data-a1-qlp-unit]').count(),45);
  assert.equal(await intro320.locator('[data-a1-qlp-lab]').count(),10);
  assert.equal(await intro320.locator('[data-a1-lds-depth-table]').count(),6);
  assert.equal(await intro320.locator('[data-a1-qlp-term]').count(),26);
  assert.equal(await intro320.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),24);
  await intro320.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await intro320.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  await intro320.locator('[data-a1-qlp-dest="author-blanchot"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-back-0-author-blanchot');
  await page.locator('#a1-qlp-back-0-author-blanchot button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-0');
  await intro320.locator('[data-a1-qlp-term="Pédagogie du concept (QLP)"]').click();
  const pedag320=page.locator('.glossary-item[data-name="pedagogie du concept (qlp)"]');
  await pedag320.waitFor();
  assert.equal(await pedag320.locator('[data-a1-qlp-gloss-context="0"]').count(),1);
  await pedag320.locator('[data-a1-qlp-gloss-context="0"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-0');
  await intro320.locator('[data-a1-qlp-term="Concept"]').click();
  const concept320=page.locator('.glossary-item[data-name="concept"]');
  await concept320.waitFor();
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="0"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-0');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement introduction QLP '+width);
  }


  // V10.321 — chapitre I : Autrui, cogito, Platon et Kant, 66 repères.
  await intro320.locator('[data-a1-qlp-focus="a1-qlp-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-1');
  const qlpOne321=page.locator('#a1-qlp-depth-1');
  assert.equal(await qlpOne321.locator('[data-a1-qlp-unit]').count(),66);
  assert.equal(await qlpOne321.locator('[data-a1-qlp-lab]').count(),13);
  assert.equal(await qlpOne321.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await qlpOne321.locator('[data-a1-qlp-term]').count(),47);
  assert.equal(await qlpOne321.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),28);
  assert.match(await qlpOne321.locator('[data-a1-lds-depth-table]').nth(6).innerText(),/Déterminabilité de l’existence/);
  await qlpOne321.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpOne321.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  await qlpOne321.locator('[data-a1-qlp-dest="author-descartes"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-back-1-author-descartes');
  await page.locator('#a1-qlp-back-1-author-descartes button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-1');
  await qlpOne321.locator('[data-a1-qlp-term="Endo-consistance (QLP)"]').click();
  const endo321=page.locator('.glossary-item[data-name="endo-consistance (qlp)"]');
  await endo321.waitFor();
  assert.ok(await endo321.locator('[data-a1-qlp-gloss-context="1"]').isVisible());
  await endo321.locator('[data-a1-qlp-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-1');
  await qlpOne321.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="0"]').count(),1);
  assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="1"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre I QLP '+width);
  }


  // V10.322 — chapitre II : plan, immanence, illusions, 90 repères.
  await qlpOne321.locator('[data-a1-qlp-focus="a1-qlp-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-2');
  const qlpTwo322=page.locator('#a1-qlp-depth-2');
  assert.equal(await qlpTwo322.locator('[data-a1-qlp-unit]').count(),90);
  assert.equal(await qlpTwo322.locator('[data-a1-qlp-lab]').count(),17);
  assert.equal(await qlpTwo322.locator('[data-a1-lds-depth-table]').count(),10);
  assert.equal(await qlpTwo322.locator('[data-a1-qlp-term]').count(),68);
  assert.equal(await qlpTwo322.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),42);
  const portrait322=qlpTwo322.locator('[data-a1-lds-depth-table]').nth(7);
  assert.equal(await portrait322.locator('tbody tr').count(),9);
  assert.match(await portrait322.innerText(),/Champ transcendantal/);
  const illusions322=qlpTwo322.locator('[data-a1-lds-depth-table]').nth(5);
  assert.equal(await illusions322.locator('tbody tr').count(),4);
  await qlpTwo322.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpTwo322.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  await qlpTwo322.locator('[data-a1-qlp-dest="author-spinoza"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-back-2-author-spinoza');
  await page.locator('#a1-qlp-back-2-author-spinoza button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-2');
  await qlpTwo322.locator('[data-a1-qlp-dest="author-artaud"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-back-2-author-artaud');
  await page.locator('#a1-qlp-back-2-author-artaud button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-2');
  await qlpTwo322.locator('[data-a1-qlp-term="Trait diagrammatique (QLP)"]').click();
  const trait322=page.locator('.glossary-item[data-name="trait diagrammatique (qlp)"]');
  await trait322.waitFor();
  assert.ok(await trait322.locator('[data-a1-qlp-gloss-context="2"]').isVisible());
  await trait322.locator('[data-a1-qlp-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-2');
  await qlpTwo322.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre II QLP '+width);
  }

  // V10.323 — personnages conceptuels, cinq traits et triple coadaptation.
  await qlpTwo322.locator('[data-a1-qlp-focus="a1-qlp-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-3');
  const qlpThree323=page.locator('#a1-qlp-depth-3');
  assert.equal(await qlpThree323.locator('[data-a1-qlp-unit]').count(),86);
  assert.equal(await qlpThree323.locator('[data-a1-qlp-lab]').count(),16);
  assert.equal(await qlpThree323.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await qlpThree323.locator('[data-a1-qlp-term]').count(),59);
  assert.equal(await qlpThree323.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),41);
  assert.equal(await qlpThree323.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody tr').count(),5);
  await qlpThree323.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpThree323.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-nietzsche','author-kierkegaard','work-mp']){
    await qlpThree323.locator('[data-a1-qlp-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-back-3-'+s,slug);
    await page.locator('#a1-qlp-back-3-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-3');
  }
  await qlpThree323.locator('[data-a1-qlp-term="Coadaptation (QLP)"]').click();
  const coadapt323=page.locator('.glossary-item[data-name="coadaptation (qlp)"]');
  await coadapt323.waitFor();
  assert.ok(await coadapt323.locator('[data-a1-qlp-gloss-context="3"]').isVisible());
  await coadapt323.locator('[data-a1-qlp-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-3');
  await qlpThree323.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2','3']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="3"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-3');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre III QLP '+width);
  }

  // V10.324 — Géophilosophie : conjonction contingente, trois reterritorialisations, événement.
  await qlpThree323.locator('[data-a1-qlp-focus="a1-qlp-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-4');
  const qlpFour324=page.locator('#a1-qlp-depth-4');
  assert.equal(await qlpFour324.locator('[data-a1-qlp-unit]').count(),112);
  assert.equal(await qlpFour324.locator('[data-a1-qlp-lab]').count(),21);
  assert.equal(await qlpFour324.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await qlpFour324.locator('[data-a1-qlp-term]').count(),72);
  assert.equal(await qlpFour324.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),51);
  assert.equal(await qlpFour324.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody tr').count(),3);
  assert.match(await qlpFour324.locator('[data-a1-lds-depth-table]').last().innerText(),/Internel/);
  await qlpFour324.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpFour324.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-foucault','author-marx','route-history-becoming']){
    await qlpFour324.locator('[data-a1-qlp-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-back-4-'+s,slug);
    await page.locator('#a1-qlp-back-4-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-4');
  }
  await qlpFour324.locator('[data-a1-qlp-term="Internel (QLP)"]').click();
  const internel324=page.locator('.glossary-item[data-name="internel (qlp)"]');
  await internel324.waitFor();
  assert.ok(await internel324.locator('[data-a1-qlp-gloss-context="4"]').isVisible());
  await internel324.locator('[data-a1-qlp-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-4');
  await qlpFour324.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2','3','4']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="4"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-4');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre IV QLP '+width);
  }

  // V10.325 — Fonctifs et concepts : deux coupes du chaos, vérifications scientifiques.
  await qlpFour324.locator('[data-a1-qlp-focus="a1-qlp-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-5');
  const qlpFive325=page.locator('#a1-qlp-depth-5');
  assert.equal(await qlpFive325.locator('[data-a1-qlp-unit]').count(),88);
  assert.equal(await qlpFive325.locator('[data-a1-qlp-lab]').count(),16);
  assert.equal(await qlpFive325.locator('[data-a1-lds-depth-table]').count(),10);
  assert.equal(await qlpFive325.locator('[data-a1-qlp-term]').count(),61);
  assert.equal(await qlpFive325.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),41);
  const scientific325=qlpFive325.locator('[data-a1-lds-depth-table]').nth(3);
  assert.equal(await scientific325.locator('tbody tr').count(),5);
  assert.match(await scientific325.innerText(),/299 792 458/);
  assert.match(await scientific325.innerText(),/indépendante de ZFC/);
  await qlpFive325.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpFive325.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-bergson','author-russell','work-lds']){
    await qlpFive325.locator('[data-a1-qlp-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-back-5-'+s,slug);
    await page.locator('#a1-qlp-back-5-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-5');
  }
  await qlpFive325.locator('[data-a1-qlp-term="Sensibilia (QLP)"]').click();
  const sensibilia325=page.locator('.glossary-item[data-name="sensibilia (qlp)"]');
  await sensibilia325.waitFor();
  assert.ok(await sensibilia325.locator('[data-a1-qlp-gloss-context="5"]').isVisible());
  await sensibilia325.locator('[data-a1-qlp-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-5');
  await qlpFive325.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2','3','4','5']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="5"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-5');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre V QLP '+width);
  }

  // V10.326 — Prospects et concepts.
  await qlpFive325.locator('[data-a1-qlp-focus="a1-qlp-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-6');
  const qlpSix326=page.locator('#a1-qlp-depth-6');
  assert.equal(await qlpSix326.locator('[data-a1-qlp-unit]').count(),115);
  assert.equal(await qlpSix326.locator('[data-a1-qlp-lab]').count(),21);
  assert.equal(await qlpSix326.locator('[data-a1-lds-depth-table]').count(),13);
  assert.equal(await qlpSix326.locator('[data-a1-qlp-term]').count(),77);
  assert.equal(await qlpSix326.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),54);
  const logic326=qlpSix326.locator('[data-a1-lds-depth-table]').nth(2);
  assert.equal(await logic326.locator('tbody tr').count(),6);
  assert.match(await logic326.innerText(),/Non-démontrabilité interne/);
  await qlpSix326.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpSix326.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-russell','author-bousquet','work-lds']){
    await qlpSix326.locator('[data-a1-qlp-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-back-6-'+s,slug);
    await page.locator('#a1-qlp-back-6-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-6');
  }
  await qlpSix326.locator('[data-a1-qlp-term="Entre-temps (QLP)"]').click();
  const entre326=page.locator('.glossary-item[data-name="entre-temps (qlp)"]');
  await entre326.waitFor();
  assert.ok(await entre326.locator('[data-a1-qlp-gloss-context="6"]').isVisible());
  await entre326.locator('[data-a1-qlp-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-6');
  await qlpSix326.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2','3','4','5','6']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="6"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-6');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre VI QLP '+width);
  }

  // V10.327 — Percept, affect et concept.
  await qlpSix326.locator('[data-a1-qlp-focus="a1-qlp-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-7');
  const qlpSeven327=page.locator('#a1-qlp-depth-7');
  assert.equal(await qlpSeven327.locator('[data-a1-qlp-unit]').count(),111);
  assert.equal(await qlpSeven327.locator('[data-a1-qlp-lab]').count(),24);
  assert.equal(await qlpSeven327.locator('[data-a1-lds-depth-table]').count(),14);
  assert.equal(await qlpSeven327.locator('[data-a1-qlp-term]').count(),84);
  assert.equal(await qlpSeven327.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),51);
  const threePens327=qlpSeven327.locator('[data-a1-lds-depth-table]').nth(11);
  assert.equal(await threePens327.locator('tbody tr').count(),3);
  assert.match(await threePens327.innerText(),/Créer du fini ouvrant à l’infini/);
  const atlas3Raccord327=qlpSeven327.locator('[data-a1-lds-depth-table]').nth(13);
  assert.equal(await atlas3Raccord327.locator('tbody tr').count(),5);
  assert.match(await atlas3Raccord327.innerText(),/Clinique \/ psychologie/);
  await qlpSeven327.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpSeven327.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-artaud','author-uexkull','work-bacon','work-mp']){
    await qlpSeven327.locator('[data-a1-qlp-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-back-7-'+s,slug);
    await page.locator('#a1-qlp-back-7-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-7');
  }
  await qlpSeven327.locator('[data-a1-qlp-term="Bloc de sensations (QLP)"]').click();
  const bloc327=page.locator('.glossary-item[data-name="bloc de sensations (qlp)"]');
  await bloc327.waitFor();
  assert.ok(await bloc327.locator('[data-a1-qlp-gloss-context="7"]').isVisible());
  await bloc327.locator('[data-a1-qlp-gloss-context="7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-7');
  await qlpSeven327.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2','3','4','5','6','7']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="7"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-7');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement chapitre VII QLP '+width);
  }

  // V10.328 — Conclusion : Du chaos au cerveau.
  await qlpSeven327.locator('[data-a1-qlp-focus="a1-qlp-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-8');
  const qlpEight328=page.locator('#a1-qlp-depth-8');
  assert.equal(await qlpEight328.locator('[data-a1-qlp-unit]').count(),81);
  assert.equal(await qlpEight328.locator('[data-a1-qlp-lab]').count(),24);
  assert.equal(await qlpEight328.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await qlpEight328.locator('[data-a1-qlp-term]').count(),86);
  assert.equal(await qlpEight328.locator('[data-a1-qlp-dest]:not([data-a1-qlp-dest="work-qlp"])').count(),53);
  const scientific328=qlpEight328.locator('[data-a1-lds-depth-table]').nth(3);
  assert.equal(await scientific328.locator('tbody tr').count(),6);
  assert.match(await scientific328.innerText(),/progéniteurs neuronaux proliférants/);
  const interference328=qlpEight328.locator('[data-a1-lds-depth-table]').nth(8);
  assert.equal(await interference328.locator('tbody tr').count(),3);
  assert.match(await interference328.innerText(),/Illocalisable/);
  assert.equal(await qlpEight328.locator('[data-a1-lds-depth-table]').nth(9).locator('tbody tr').count(),9);
  await qlpEight328.locator('[data-a1-qlp-lab] summary').last().click();
  assert.ok(await qlpEight328.locator('[data-a1-qlp-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-whitehead','work-es','work-mp']){
    await qlpEight328.locator('[data-a1-qlp-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-back-8-'+s,slug);
    await page.locator('#a1-qlp-back-8-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-8');
  }
  await qlpEight328.locator('[data-a1-qlp-term="Chaoïde (QLP)"]').click();
  const chaoide328=page.locator('.glossary-item[data-name="chaoide (qlp)"]');
  await chaoide328.waitFor();
  assert.ok(await chaoide328.locator('[data-a1-qlp-gloss-context="8"]').isVisible());
  await chaoide328.locator('[data-a1-qlp-gloss-context="8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-8');
  await qlpEight328.locator('[data-a1-qlp-term="Concept"]').click();
  await concept320.waitFor();
  for(const id of ['0','1','2','3','4','5','6','7','8']) assert.equal(await concept320.locator('[data-a1-qlp-gloss-context="'+id+'"]').count(),1);
  assert.ok(await concept320.locator('[data-a1-qlp-gloss-base]').isVisible());
  await concept320.locator('[data-a1-qlp-gloss-context="8"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-depth-8');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement conclusion QLP '+width);
  }
  assert.match(await qlpEight328.innerText(),/Lecture suivie des neuf ensembles complète/);


  // V10.329 — accès transversal, réciprocité et distinctions de régime.
  await page.evaluate(()=>ldsDepthFocus('work-qlp','a1-qlp-harmony'));
  await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-harmony');
  const harmony329=page.locator('#a1-qlp-harmony');
  assert.equal(await harmony329.locator('[data-a1-qlp-harm-category]').count(),5);
  assert.equal(await harmony329.locator('[data-a1-qlp-harm-node]').count(),105);
  for(const [category,slug] of [['author-','author-worringer'],['work-','work-kafka'],['route-','route-image-thought'],['interlude-','interlude-psy']]){
    const group=harmony329.locator('[data-a1-qlp-harm-category="'+category+'"]');
    if(!await group.evaluate(el=>el.open))await group.locator('summary').click();
    await group.locator('[data-a1-qlp-harm-node="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-qlp-harm-back-'+s,slug);
    const back=page.locator('#a1-qlp-harm-back-'+slug);
    assert.ok(await back.isVisible());
    await back.locator('[data-a1-qlp-harm-focus="a1-qlp-harmony"]').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-qlp-harmony');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement harmonisation QLP '+width);
  }
  for(const name of ['Affect','Non-philosophie','Chaïde']){
    await page.evaluate(n=>go('glossary/'+encodeURIComponent(n)),name);
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-qlp-harm-gloss]').isVisible());
    if(name==='Chaïde'){
      await item.locator('[data-a1-qlp-harm-gloss] [data-a1-qlp-term="Chaoïde (QLP)"]').click();
      const canonical=page.locator('.glossary-item[data-name="chaoide (qlp)"]');
      await canonical.waitFor();
      assert.ok(await canonical.locator('[data-a1-qlp-harm-gloss]').isVisible());
    }
  }


  // V10.330 — Critique et clinique : architecture, avant-propos et chapitre I.
  await page.evaluate(()=>ldsDepthFocus('work-cc','a1-cc-agenda'));
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-agenda');
  const cc330=page.locator('#a1-cc-agenda');
  assert.equal(await cc330.locator('tbody tr').count(),18);
  assert.match(await cc330.locator('[data-a1-cc-progress]').innerText(),/18\/18 ensembles.*17\/17 chapitres.*993 repères/);
  assert.ok(await page.locator('#a1-cc-history').isVisible());
  await cc330.locator('[data-a1-cc-focus="a1-cc-depth-0"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-0');
  const ccZero330=page.locator('#a1-cc-depth-0');
  assert.equal(await ccZero330.locator('[data-a1-cc-unit]').count(),10);
  assert.equal(await ccZero330.locator('[data-a1-cc-lab]').count(),4);
  assert.equal(await ccZero330.locator('[data-a1-lds-depth-table]').count(),2);
  await ccZero330.locator('[data-a1-cc-focus="a1-cc-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-1');
  const ccOne330=page.locator('#a1-cc-depth-1');
  assert.equal(await ccOne330.locator('[data-a1-cc-unit]').count(),38);
  assert.equal(await ccOne330.locator('[data-a1-cc-lab]').count(),12);
  assert.equal(await ccOne330.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await ccOne330.locator('[data-a1-cc-term]').count(),28);
  assert.equal(await ccOne330.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),26);
  await ccOne330.locator('[data-a1-cc-lab] summary').nth(7).click();
  assert.ok(await ccOne330.locator('[data-a1-cc-lab]').nth(7).locator('p').last().isVisible());
  for(const slug of ['author-artaud','work-qlp','interlude-psy']){
    await ccOne330.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-1-'+s,slug);
    await page.locator('#a1-cc-back-1-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-1');
  }
  await ccOne330.locator('[data-a1-cc-term="Petite santé (CC)"]').click();
  const ccHealth330=page.locator('.glossary-item[data-name="petite sante (cc)"]');
  await ccHealth330.waitFor();
  assert.equal(await ccHealth330.locator('[data-a1-cc-gloss-context]').count(),3);
  assert.ok(await ccHealth330.locator('[data-a1-cc-gloss-context="1"]').isVisible());
  await ccHealth330.locator('[data-a1-cc-gloss-context="1"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Critique et clinique '+width);
  }


  // V10.331 — Wolfson : procédés, écarts, quatre équations, vie/savoir.
  await ccOne330.locator('[data-a1-cc-focus="a1-cc-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-2');
  const ccTwo331=page.locator('#a1-cc-depth-2');
  assert.equal(await ccTwo331.locator('[data-a1-cc-unit]').count(),73);
  assert.equal(await ccTwo331.locator('[data-a1-cc-lab]').count(),20);
  assert.equal(await ccTwo331.locator('[data-a1-lds-depth-table]').count(),11);
  assert.equal(await ccTwo331.locator('[data-a1-cc-term]').count(),40);
  assert.equal(await ccTwo331.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),36);
  const equations331=ccTwo331.locator('[data-a1-lds-depth-table]').filter({has:page.getByRole('heading',{name:'Les quatre équations : reconstruction de leur fonction',exact:true})});
  assert.equal(await equations331.locator('tbody tr').count(),4);
  assert.deepEqual(await equations331.locator('tbody th').allTextContents(),['26','28','29','31']);
  await ccTwo331.locator('[data-a1-cc-lab] summary').nth(17).click();
  assert.ok(await ccTwo331.locator('[data-a1-cc-lab]').nth(17).locator('p').last().isVisible());
  for(const slug of ['author-wolfson','author-artaud','work-ao']){
    await ccTwo331.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-2-'+s,slug);
    await page.locator('#a1-cc-back-2-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-2');
  }
  await ccTwo331.locator('[data-a1-cc-term="Procédé linguistique (CC)"]').click();
  const ccProcedure331=page.locator('.glossary-item[data-name="procede linguistique (cc)"]');
  await ccProcedure331.waitFor();
  assert.ok(await ccProcedure331.locator('[data-a1-cc-gloss-context="2"]').isVisible());
  await ccProcedure331.locator('[data-a1-cc-gloss-context="2"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Wolfson '+width);
  }


  // V10.332 — Lewis Carroll et Film : régimes du non-sens et de la perception.
  await ccTwo331.locator('[data-a1-cc-focus="a1-cc-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-3');
  const ccThree332=page.locator('#a1-cc-depth-3');
  await ccThree332.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccThree332.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const [id,panel,units,labs,tables,terms,links,sources,slugs,term,normal] of [
    [3,ccThree332,22,8,5,16,18,1,['author-carroll','work-lds'],'Non-sens de surface (CC)','non-sens de surface (cc)'],
    [4,page.locator('#a1-cc-depth-4'),32,12,6,27,26,3,['author-beckett','work-cinema'],'Perception de soi par soi (CC)','perception de soi par soi (cc)']
  ]){
    if(id===4){
      await ccThree332.locator('[data-a1-cc-focus="a1-cc-depth-4"]').click();
      await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-4');
    }
    assert.equal(await panel.locator('[data-a1-cc-unit]').count(),units);
    assert.equal(await panel.locator('[data-a1-cc-lab]').count(),labs);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-cc-term]').count(),terms);
    assert.equal(await panel.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),links);
    assert.equal(await panel.locator('[data-a1-cc-source-check] a').count(),sources);
    const table=panel.locator('[data-a1-lds-depth-table]').nth(id===3?0:2);
    assert.deepEqual(await table.locator('tbody th').allTextContents(),id===3?['Profondeur','Surface','Volume / surface enroulée']:['Mur / escalier','Chambre','Berceuse / gros plan']);
    for(const slug of slugs){
      await panel.locator('[data-a1-cc-dest="'+slug+'"]').click();
      await page.waitForFunction(s=>document.activeElement?.id===s,'a1-cc-back-'+id+'-'+slug);
      await page.locator('#a1-cc-back-'+id+'-'+slug+' button').click();
      await page.waitForFunction(n=>document.activeElement?.id==='a1-cc-depth-'+n,id);
    }
    await panel.locator('[data-a1-cc-term="'+term+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+normal+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="'+id+'"]').isVisible());
    await item.locator('[data-a1-cc-gloss-context="'+id+'"] button').click();
    await page.waitForFunction(n=>document.activeElement?.id==='a1-cc-depth-'+n,id);
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre '+id+' / '+width);
    }
  }


  // V10.333 — les quatre formules kantiennes, distinction des régimes.
  await page.locator('#a1-cc-depth-4 [data-a1-cc-focus="a1-cc-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-5');
  const ccFive333=page.locator('#a1-cc-depth-5');
  assert.equal(await ccFive333.locator('[data-a1-cc-unit]').count(),56);
  assert.equal(await ccFive333.locator('[data-a1-cc-lab]').count(),16);
  assert.equal(await ccFive333.locator('[data-a1-lds-depth-table]').count(),8);
  assert.equal(await ccFive333.locator('[data-a1-cc-term]').count(),39);
  assert.equal(await ccFive333.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),40);
  assert.equal(await ccFive333.locator('[data-a1-cc-source-check] a').count(),3);
  assert.deepEqual(await ccFive333.locator('[data-a1-lds-depth-table]').first().locator('tbody th').allTextContents(),['Hamlet · Shakespeare','Rimbaud · Je et Moi','Kafka · La loi','Rimbaud · Les facultés']);
  assert.equal(await ccFive333.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody tr').count(),3);
  assert.equal(await ccFive333.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody tr').count(),4);
  await ccFive333.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccFive333.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-kant','work-kant','route-law','work-dr']){
    await ccFive333.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-5-'+s,slug);
    await page.locator('#a1-cc-back-5-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-5');
  }
  for(const name of ['Déterminabilité temporelle (CC)','Accord discordant']){
    await ccFive333.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="5"]').isVisible());
    await item.locator('[data-a1-cc-gloss-context="5"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-5');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre V / '+width);
  }


  // V10.334 — Nietzsche et Paul, D. H. Lawrence et Jean de Patmos.
  await ccFive333.locator('[data-a1-cc-focus="a1-cc-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-6');
  const ccSix334=page.locator('#a1-cc-depth-6');
  assert.equal(await ccSix334.locator('[data-a1-cc-unit]').count(),101);
  assert.equal(await ccSix334.locator('[data-a1-cc-lab]').count(),26);
  assert.equal(await ccSix334.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await ccSix334.locator('[data-a1-cc-term]').count(),53);
  assert.equal(await ccSix334.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),59);
  assert.equal(await ccSix334.locator('[data-a1-cc-source-check] a').count(),4);
  assert.deepEqual(await ccSix334.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody th').allTextContents(),['Contre-pouvoir','Dissémination','Ultimité']);
  assert.deepEqual(await ccSix334.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody th').allTextContents(),['1. Enfer','2. Cavaliers','3. Couleurs / dragon','4. Figure féminine','5. Jumeaux','6. Symbole / allégorie']);
  assert.equal(await ccSix334.locator('[data-a1-lds-depth-table]').last().locator('tbody tr').count(),4);
  await ccSix334.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccSix334.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-dhlawrence','author-telawrence','work-nietzsche','work-mp','transversal-anti-judgment']){
    await ccSix334.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-6-'+s,slug);
    await page.locator('#a1-cc-back-6-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-6');
  }
  for(const name of ['Symbole rotatif (CC)','Ressentiment','Accord discordant']){
    await ccSix334.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="6"]').isVisible());
    if(name==='Accord discordant')assert.equal(await item.locator('[data-a1-cc-gloss-context="5"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="6"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-6');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre VI / '+width);
  }


  // V10.335 — Masoch et Whitman : suspens, corps-langage, fragment et relations.
  await ccSix334.locator('[data-a1-cc-focus="a1-cc-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-7');
  const ccSeven335=page.locator('#a1-cc-depth-7');
  await ccSeven335.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccSeven335.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const [id,panel,units,labs,tables,terms,links,sources,slugs,glossNames] of [
    [7,ccSeven335,27,9,5,22,30,1,['author-masoch','work-masoch','work-kafka'],['Corps-langage (CC)','Suspens']],
    [8,page.locator('#a1-cc-depth-8'),45,14,8,33,44,3,['author-whitman','author-dhlawrence','work-es','transversal-world'],['Tout après les fragments (CC)','Relations extérieures','Physique des relations (CC)']]
  ]){
    if(id===8){
      await ccSeven335.locator('[data-a1-cc-focus="a1-cc-depth-8"]').click();
      await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-8');
    }
    assert.equal(await panel.locator('[data-a1-cc-unit]').count(),units);
    assert.equal(await panel.locator('[data-a1-cc-lab]').count(),labs);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-cc-term]').count(),terms);
    assert.equal(await panel.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),links);
    assert.equal(await panel.locator('[data-a1-cc-source-check] a').count(),sources);
    const table=panel.locator('[data-a1-lds-depth-table]').nth(id===7?2:1);
    assert.deepEqual(await table.locator('tbody th').allTextContents(),id===7?['Opérateur littéraire','Temporalité','Question commune','Distinction']:['Puzzle','Mur cimenté','Patchwork / pierres sèches','Tout après les fragments']);
    if(id===8)assert.equal(await panel.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody tr').count(),4);
    for(const slug of slugs){
      await panel.locator('[data-a1-cc-dest="'+slug+'"]').click();
      await page.waitForFunction(s=>document.activeElement?.id===s,'a1-cc-back-'+id+'-'+slug);
      await page.locator('#a1-cc-back-'+id+'-'+slug+' button').click();
      await page.waitForFunction(n=>document.activeElement?.id==='a1-cc-depth-'+n,id);
    }
    for(const name of glossNames){
      await panel.locator('[data-a1-cc-term="'+name+'"]').click();
      const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
      await item.waitFor();
      assert.ok(await item.locator('[data-a1-cc-gloss-context="'+id+'"]').isVisible());
      if(name==='Physique des relations (CC)')assert.equal(await item.locator('[data-a1-cc-gloss-context="6"]').count(),1);
      await item.locator('[data-a1-cc-gloss-context="'+id+'"] button').click();
      await page.waitForFunction(n=>document.activeElement?.id==='a1-cc-depth-'+n,id);
    }
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre '+id+' / '+width);
    }
  }


  // V10.336 — Ce que les enfants disent : cartes extensives, affects et devenirs.
  await page.locator('#a1-cc-depth-8 [data-a1-cc-focus="a1-cc-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-9');
  const ccNine336=page.locator('#a1-cc-depth-9');
  assert.equal(await ccNine336.locator('[data-a1-cc-unit]').count(),61);
  assert.equal(await ccNine336.locator('[data-a1-cc-lab]').count(),20);
  assert.equal(await ccNine336.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await ccNine336.locator('[data-a1-cc-term]').count(),44);
  assert.equal(await ccNine336.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),52);
  assert.equal(await ccNine336.locator('[data-a1-cc-source-check] a').count(),6);
  assert.deepEqual(await ccNine336.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody th').allTextContents(),['Carte extensive','Carte intensive','Rapport mutuel','Limite']);
  assert.equal(await ccNine336.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody tr').count(),5);
  await ccNine336.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccNine336.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-klein','author-guattari','author-boulez','work-mp','work-cinema']){
    await ccNine336.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-9-'+s,slug);
    await page.locator('#a1-cc-back-9-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-9');
  }
  for(const name of ['Cartographie extensive (CC)','Constellation affective (CC)','Cartographie intensive']){
    await ccNine336.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="9"]').isVisible());
    await item.locator('[data-a1-cc-gloss-context="9"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-9');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre IX / '+width);
  }


  // V10.337 — Bartleby : formule, originaux, archipel et confiance.
  await page.locator('#a1-cc-depth-9 [data-a1-cc-focus="a1-cc-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-10');
  const ccTen337=page.locator('#a1-cc-depth-10');
  assert.equal(await ccTen337.locator('[data-a1-cc-unit]').count(),92);
  assert.equal(await ccTen337.locator('[data-a1-cc-lab]').count(),28);
  assert.equal(await ccTen337.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await ccTen337.locator('[data-a1-cc-term]').count(),55);
  assert.equal(await ccTen337.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),63);
  assert.equal(await ccTen337.locator('[data-a1-cc-source-check] a').count(),6);
  assert.equal(await ccTen337.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody tr').count(),10);
  assert.deepEqual(await ccTen337.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),['Démon / monomaniaque (typologie littéraire)','Ange / innocent','Témoin / prophète','Cas limite']);
  assert.deepEqual(await ccTen337.locator('[data-a1-lds-depth-table]').nth(10).locator('tbody th').allTextContents(),['Puzzle','Mur non cimenté','Archipel',"Communauté d'explorateurs",'Limite']);
  await ccTen337.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccTen337.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-melville','author-hume','work-kafka','work-bacon','transversal-world','interlude-prag']){
    await ccTen337.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-10-'+s,slug);
    await page.locator('#a1-cc-back-10-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-10');
  }
  for(const name of ['Préférence négative (CC)','Bartleby / formule','Monde en archipel (CC)','Relations extérieures']){
    await ccTen337.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="10"]').isVisible());
    if(name==='Relations extérieures')assert.equal(await item.locator('[data-a1-cc-gloss-context="8"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="10"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-10');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre X / '+width);
  }


  // V10.338 — Jarry et Heidegger : phénomène, technique, temps et création de signes.
  await page.locator('#a1-cc-depth-10 [data-a1-cc-focus="a1-cc-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-11');
  const ccEleven338=page.locator('#a1-cc-depth-11');
  assert.equal(await ccEleven338.locator('[data-a1-cc-unit]').count(),50);
  assert.equal(await ccEleven338.locator('[data-a1-cc-lab]').count(),20);
  assert.equal(await ccEleven338.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await ccEleven338.locator('[data-a1-cc-term]').count(),39);
  assert.equal(await ccEleven338.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),51);
  assert.equal(await ccEleven338.locator('[data-a1-cc-source-check] a').count(),5);
  assert.deepEqual(await ccEleven338.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody th').allTextContents(),["Étant","Être","Retrait","Oubli de l'oubli"]);
  assert.deepEqual(await ccEleven338.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),["A · langue ancienne / étrangère","B · langue courante","C · langue à venir","Écarts"]);
  assert.deepEqual(await ccEleven338.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody th').allTextContents(),["Roussel","Brisset","Wolfson","Jarry et Heidegger (comparaison)"]);
  await ccEleven338.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccEleven338.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-heidegger','author-bergson','author-roussel','work-mp','work-qlp','interlude-phenom']){
    await ccEleven338.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-11-'+s,slug);
    await page.locator('#a1-cc-back-11-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-11');
  }
  for(const name of ['Pataphysique (CC)','Différence ontologique (CC)','Langue étrangère dans la langue','Durée']){
    await ccEleven338.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="11"]').isVisible());
    if(name==='Langue étrangère dans la langue')assert.equal(await item.locator('[data-a1-cc-gloss-context="10"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="11"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-11');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XI / '+width);
  }


  // V10.339 — Mystère d'Ariane : double affirmation, ritournelle et puissance du faux.
  await page.locator('#a1-cc-depth-11 [data-a1-cc-focus="a1-cc-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-12');
  const ccTwelve339=page.locator('#a1-cc-depth-12');
  assert.equal(await ccTwelve339.locator('[data-a1-cc-unit]').count(),48);
  assert.equal(await ccTwelve339.locator('[data-a1-cc-lab]').count(),19);
  assert.equal(await ccTwelve339.locator('[data-a1-lds-depth-table]').count(),9);
  assert.equal(await ccTwelve339.locator('[data-a1-cc-term]').count(),40);
  assert.equal(await ccTwelve339.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),50);
  assert.equal(await ccTwelve339.locator('[data-a1-cc-source-check] a').count(),9);
  assert.deepEqual(await ccTwelve339.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody th').allTextContents(),["Qualité de la force","Qualité de la volonté de puissance","Composition nihiliste","Transmutation"]);
  assert.deepEqual(await ccTwelve339.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody th').allTextContents(),["Négation → affirmation","Réaction → devenir-actif","Dionysos affirme","Ariane affirme l'affirmation"]);
  assert.deepEqual(await ccTwelve339.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody th').allTextContents(),["Fil","Labyrinthe","Oreille","Chanson / ritournelle"]);
  assert.deepEqual(await ccTwelve339.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody th').allTextContents(),["Deleuze","Zarathoustra : Le convalescent","D'autres lectures","Atlas"]);
  await ccTwelve339.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccTwelve339.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-nietzsche','author-melville','work-nietzsche','work-mp','work-cinema','route-time']){
    await ccTwelve339.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-12-'+s,slug);
    await page.locator('#a1-cc-back-12-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-12');
  }
  for(const name of ['Double affirmation (CC)','Éternel retour','Puissance du faux','Ritournelle']){
    await ccTwelve339.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="12"]').isVisible());
    await item.locator('[data-a1-cc-gloss-context="12"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-12');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XII / '+width);
  }


  // V10.340 — Bégaya-t-il… : affect de langue, usage mineur, syntaxe et limite.
  await page.locator('#a1-cc-depth-12 [data-a1-cc-focus="a1-cc-depth-13"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-13');
  const ccThirteen340=page.locator('#a1-cc-depth-13');
  assert.equal(await ccThirteen340.locator('[data-a1-cc-unit]').count(),62);
  assert.equal(await ccThirteen340.locator('[data-a1-cc-lab]').count(),26);
  assert.equal(await ccThirteen340.locator('[data-a1-lds-depth-table]').count(),11);
  assert.equal(await ccThirteen340.locator('[data-a1-cc-term]').count(),58);
  assert.equal(await ccThirteen340.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),64);
  assert.equal(await ccThirteen340.locator('[data-a1-cc-source-check] a').count(),5);
  assert.deepEqual(await ccThirteen340.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody th').allTextContents(),["Représenter","Indiquer","Produire"]);
  assert.deepEqual(await ccThirteen340.locator('[data-a1-lds-depth-table]').nth(3).locator('tbody th').allTextContents(),["Unité","Relation","Parole","Parole poétique"]);
  assert.deepEqual(await ccThirteen340.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody th').allTextContents(),["Disjonction","Connexion","Composition","Double bégaiement"]);
  assert.deepEqual(await ccThirteen340.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),["Luca","Beckett","Péguy","Roussel"]);
  assert.deepEqual(await ccThirteen340.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody th').allTextContents(),["Tenseur","Limite","Corrélation","Style / non-style"]);
  assert.deepEqual(await ccThirteen340.locator('[data-a1-lds-depth-table]').nth(9).locator('tbody th').allTextContents(),["Souvenir autobiographique","Biely","Lyotard","Atlas 3"]);
  await ccThirteen340.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccThirteen340.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-beckett','author-roussel','author-peguy','author-artaud','work-kafka','work-mp','transversal-language']){
    await ccThirteen340.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-13-'+s,slug);
    await page.locator('#a1-cc-back-13-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-13');
  }
  for(const name of ['Tenseur / limite (CC)','Bégaiement créateur','Langue étrangère dans la langue','Disjonction inclusive','Rhizome']){
    await ccThirteen340.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="13"]').isVisible());
    if(name==='Langue étrangère dans la langue')assert.equal(await item.locator('[data-a1-cc-gloss-context="11"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="13"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-13');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XIII / '+width);
  }


  // V10.341 — La honte et la gloire : Lawrence, vision, fabulation, character et affects.
  await page.locator('#a1-cc-depth-13 [data-a1-cc-focus="a1-cc-depth-14"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-14');
  const ccFourteen341=page.locator('#a1-cc-depth-14');
  assert.equal(await ccFourteen341.locator('[data-a1-cc-unit]').count(),78);
  assert.equal(await ccFourteen341.locator('[data-a1-cc-lab]').count(),32);
  assert.equal(await ccFourteen341.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await ccFourteen341.locator('[data-a1-cc-term]').count(),64);
  assert.equal(await ccFourteen341.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),73);
  assert.equal(await ccFourteen341.locator('[data-a1-cc-source-check] a').count(),8);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody th').allTextContents(),["Transparent","Brume / gris","Noir / blanc","Jaune / bleu","Pourpre / limite"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody th').allTextContents(),["Milieu objectif","Disposition subjective","Composition esthétique","Percept"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody th').allTextContents(),["Image reproduite","Image intensive","Projection collective","Affirmation historique"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody th').allTextContents(),["Images","Entités","Style","Character"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),["Politique","Commandement / dépendance","Corps","Composition"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody th').allTextContents(),["Les Sept piliers de la sagesse","La Matrice (The Mint)","Servitude volontaire","Limite"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(8).locator('tbody th').allTextContents(),["Perception","Modification corporelle","Émotion","Divergence"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(9).locator('tbody th').allTextContents(),["Corps","Esprit-témoin","Entités affectives","Gloire"]);
  assert.deepEqual(await ccFourteen341.locator('[data-a1-lds-depth-table]').nth(10).locator('tbody th').allTextContents(),["Cause collective","Honte","Image","Histoire"]);
  await ccFourteen341.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccFourteen341.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-telawrence','author-goethe','author-fanon','author-spinoza','work-bergson','work-qlp','transversal-people']){
    await ccFourteen341.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-14-'+s,slug);
    await page.locator('#a1-cc-back-14-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-14');
  }
  for(const name of ['Character (CC)','Honte / gloire (CC)','Fabulation','Entités critiques affectives (CC)','Langue étrangère dans la langue']){
    await ccFourteen341.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="14"]').isVisible());
    if(name==='Langue étrangère dans la langue')assert.equal(await item.locator('[data-a1-cc-gloss-context="13"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="14"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-14');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XIV / '+width);
  }


  // V10.342 — Pour en finir avec le jugement : dette, corps, combat, création.
  await page.locator('#a1-cc-depth-14 [data-a1-cc-focus="a1-cc-depth-15"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-15');
  const ccFifteen342=page.locator('#a1-cc-depth-15');
  assert.equal(await ccFifteen342.locator('[data-a1-cc-unit]').count(),78);
  assert.equal(await ccFifteen342.locator('[data-a1-cc-lab]').count(),33);
  assert.equal(await ccFifteen342.locator('[data-a1-lds-depth-table]').count(),12);
  assert.equal(await ccFifteen342.locator('[data-a1-cc-term]').count(),74);
  assert.equal(await ccFifteen342.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),80);
  assert.equal(await ccFifteen342.locator('[data-a1-cc-source-check] a').count(),7);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody th').allTextContents(),["Kant","Spinoza","Nietzsche","Deleuze"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody th').allTextContents(),["Rapport","Temporalité","Signes","Effet","Limite"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(3).locator('tbody th').allTextContents(),["Rapports finis","Dieux, lots et formes","Dette de l'existence entière","Limite"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody th').allTextContents(),["Acquittement réel","Acquittement apparent","Atermoiement illimité","Limite"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),["Principe","Kafka","Artaud","Prudence"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(7).locator('tbody th').allTextContents(),["Combat-contre","Combat-entre","Guerre","Volonté de puissance"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(9).locator('tbody th').allTextContents(),["Cruauté (rapports finis)","Sommeil / ivresse littéraires","Vitalité","Volonté de puissance","Combat"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(10).locator('tbody th').allTextContents(),["Critère","Nouveauté","Différence","Limite"]);
  assert.deepEqual(await ccFifteen342.locator('[data-a1-lds-depth-table]').nth(11).locator('tbody th').allTextContents(),["Nietzsche","D. H. Lawrence","Kafka","Artaud"]);
  await ccFifteen342.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccFifteen342.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-dhlawrence','author-telawrence','author-artaud','author-spinoza','work-ao','work-mp','transversal-anti-judgment','route-law']){
    await ccFifteen342.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-15-'+s,slug);
    await page.locator('#a1-cc-back-15-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-15');
  }
  for(const name of ['Doctrine du jugement (CC)','Faire exister (CC)','Corps sans organes','Combat / guerre (CC)','Volonté de puissance']){
    await ccFifteen342.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="15"]').isVisible());
    if(name==='Corps sans organes')assert.equal(await item.locator('[data-a1-cc-gloss-context="14"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="15"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-15');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XV / '+width);
  }

  // V10.343 — Platon, les Grecs : de la sélection des prétendants à celle des puissances.
  await page.locator('#a1-cc-depth-15 [data-a1-cc-focus="a1-cc-depth-16"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-16');
  const ccSixteen343=page.locator('#a1-cc-depth-16');
  assert.equal(await ccSixteen343.locator('[data-a1-cc-unit]').count(),32);
  assert.equal(await ccSixteen343.locator('[data-a1-cc-lab]').count(),15);
  assert.equal(await ccSixteen343.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await ccSixteen343.locator('[data-a1-cc-term]').count(),41);
  assert.equal(await ccSixteen343.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),46);
  assert.equal(await ccSixteen343.locator('[data-a1-cc-source-check] a').count(),8);
  assert.deepEqual(await ccSixteen343.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody th').allTextContents(),["Idée","Prétendant","Participant","Sophiste"]);
  assert.deepEqual(await ccSixteen343.locator('[data-a1-lds-depth-table]').nth(2).locator('tbody th').allTextContents(),["Autochtonie","Philia","Doxa","Agôn"]);
  assert.deepEqual(await ccSixteen343.locator('[data-a1-lds-depth-table]').nth(4).locator('tbody th').allTextContents(),["Théétète","Banquet","Timée","Limite"]);
  assert.deepEqual(await ccSixteen343.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody th').allTextContents(),["Critère","Ce qui est éprouvé","Différence","Limite"]);
  assert.deepEqual(await ccSixteen343.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),["Stoïciens","Spinoza","Nietzsche (lecture de Deleuze)","Deleuze"]);
  await ccSixteen343.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccSixteen343.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-platon','author-spinoza','author-nietzsche','work-qlp','work-lds','transversal-anti-judgment']){
    await ccSixteen343.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-16-'+s,slug);
    await page.locator('#a1-cc-back-16-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-16');
  }
  for(const name of ['Sélection des puissances (CC)','Prétendant (QLP)','Éternel retour','Doctrine du jugement (CC)']){
    await ccSixteen343.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="16"]').isVisible());
    if(name==='Doctrine du jugement (CC)')assert.equal(await item.locator('[data-a1-cc-gloss-context="15"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="16"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-16');
  }
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XVI / '+width);
  }

  // V10.344 — Spinoza et les trois Éthiques : signes, concepts, essences.
  await page.locator('#a1-cc-depth-16 [data-a1-cc-focus="a1-cc-depth-17"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-17');
  const ccSeventeen344=page.locator('#a1-cc-depth-17');
  assert.equal(await ccSeventeen344.locator('[data-a1-cc-unit]').count(),88);
  assert.equal(await ccSeventeen344.locator('[data-a1-cc-lab]').count(),34);
  assert.equal(await ccSeventeen344.locator('[data-a1-lds-depth-table]').count(),13);
  assert.equal(await ccSeventeen344.locator('[data-a1-cc-term]').count(),61);
  assert.equal(await ccSeventeen344.locator('[data-a1-cc-dest]:not([data-a1-cc-dest="work-cc"])').count(),51);
  assert.equal(await ccSeventeen344.locator('[data-a1-cc-source-check] a').count(),8);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(1).locator('tbody th').allTextContents(),["Signes","Concepts","Essences","Coexistence"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(3).locator('tbody th').allTextContents(),["Indicatifs","Abstractifs","Impératifs","Interprétatifs","Augmentatifs","Diminutifs","Fluctuants"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(5).locator('tbody th').allTextContents(),["Rencontre favorable","Notion commune restreinte","Extension raisonnée","Affect actif"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(6).locator('tbody th').allTextContents(),["Geste","Rythme","Nécessité","Lecture","Limite"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(8).locator('tbody th').allTextContents(),["Affections","Affects","Notions communes","Essences"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(9).locator('tbody th').allTextContents(),["Condition","Médiation 1","Médiation 2","Conséquence","Limite"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(10).locator('tbody th').allTextContents(),["V, 10","V, 14 et 22","V, 30"]);
  assert.deepEqual(await ccSeventeen344.locator('[data-a1-lds-depth-table]').nth(11).locator('tbody th').allTextContents(),["1","2","3","4","5","6","7","8","9","10"]);
  await ccSeventeen344.locator('[data-a1-cc-lab] summary').last().click();
  assert.ok(await ccSeventeen344.locator('[data-a1-cc-lab]').last().locator('p').last().isVisible());
  for(const slug of ['author-spinoza','work-spinoza','author-leibniz','work-pli','work-qlp','work-lds','transversal-anti-judgment','route-being-immanence']){
    await ccSeventeen344.locator('[data-a1-cc-dest="'+slug+'"]').click();
    await page.waitForFunction(s=>document.activeElement?.id==='a1-cc-back-17-'+s,slug);
    await page.locator('#a1-cc-back-17-'+slug+' button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-17');
  }
  for(const name of ['Trois Éthiques (CC)','Notion commune','Double intervalle de V, 10 (CC)','Sélection des puissances (CC)','Vitesse relative / absolue (CC)']){
    await ccSeventeen344.locator('[data-a1-cc-term="'+name+'"]').click();
    const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
    await item.waitFor();
    assert.ok(await item.locator('[data-a1-cc-gloss-context="17"]').isVisible());
    if(name==='Sélection des puissances (CC)')assert.equal(await item.locator('[data-a1-cc-gloss-context="16"]').count(),1);
    await item.locator('[data-a1-cc-gloss-context="17"] button').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-depth-17');
  }
  assert.equal(await page.locator('[data-a1-cc-depth]').count(),18);
  assert.equal(await page.locator('#a1-cc-agenda tbody tr').count(),18);
  assert.equal(await page.locator('#a1-cc-agenda tbody tr').filter({hasText:'Approfondi'}).count(),18);
  assert.equal(await page.locator('#a1-cc-history').count(),1);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement CC chapitre XVII / '+width);
  }

  // V10.345 — Audit de clôture : couverture, parcours et retours transversaux.
  assert.equal(await page.locator('#a1-cc-depth-6 .lds-depth-unit .source-note').filter({hasText:'Page PDF 76 ·'}).count(),3);
  assert.equal(await page.locator('#a1-cc-depth-9 .lds-depth-unit .source-note').filter({hasText:'Page PDF 97 ·'}).count(),3);
  assert.deepEqual(await page.evaluate(()=>{
    const seen=new Set(Object.values(A1_CC_DEPTH).flatMap(d=>d.u.map(u=>u[3])));
    return Array.from({length:207},(_,i)=>i+7).filter(i=>!seen.has(i));
  }),[]);
  await page.locator('#a1-cc-depth-17 [data-a1-cc-focus="a1-cc-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-synthesis');
  const synthesis345=page.locator('#a1-cc-synthesis');
  assert.equal(await synthesis345.locator('[data-a1-cc-cross-path]').count(),5);
  for(const [order,chapter] of [[0,1],[1,13],[2,14],[3,17],[4,16]]){
    const detail=synthesis345.locator('[data-a1-cc-cross-path="'+order+'"]');
    if(!await detail.evaluate(x=>x.open))await detail.locator('summary').click();
    await detail.locator('[data-a1-cc-focus="a1-cc-depth-'+chapter+'"]').click();
    await page.waitForFunction(i=>document.activeElement?.id==='a1-cc-depth-'+i,chapter);
    await page.locator('#a1-cc-depth-'+chapter+' [data-a1-cc-focus="a1-cc-synthesis"]').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-synthesis');
  }
  await synthesis345.locator('[data-a1-cc-cross-distinctions] summary').click();
  assert.equal(await synthesis345.locator('[data-a1-cc-cross-distinctions] tbody tr').count(),7);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement synthèse CC / '+width);
  }
  await synthesis345.locator('[data-a1-cc-focus="a1-cc-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-cc-agenda');

  // V10.346 — L’Épuisé : carte-mère, combinatoire des noms, flux de voix.
  await page.evaluate(()=>go('work-epuise'));
  const epuAgenda346=page.locator('#a1-epu-agenda');
  await epuAgenda346.waitFor();
  assert.match(await epuAgenda346.locator('[data-a1-epu-progress]').textContent(),/8\/8 ensembles.*211 repères.*97 ateliers.*44 tableaux/);
  assert.equal(await epuAgenda346.locator('tbody tr').count(),8);
  assert.equal((await epuAgenda346.locator('tbody tr td:last-child').allTextContents()).filter(x=>x==='Approfondi').length,8);
  assert.equal(await epuAgenda346.locator('[data-a1-epu-sources] a').count(),5);
  assert.equal(await page.locator('#a1-epu-history').count(),1);
  await epuAgenda346.locator('[data-a1-epu-focus="a1-epu-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-epu-depth-1');
  for(const [id,reps,labs,tables,terms,links,slugs,names] of [
    [1,25,12,5,17,21,['author-beckett','work-dr','work-cc'],['Fatigue / épuisement (Épuisé)','Épuisement','Possible']],
    [2,19,9,4,18,23,['author-beckett','work-cc','transversal-language'],['Langue II (Épuisé)','Silence','Autrui']],
    [3,31,13,6,26,26,['work-cinema','work-bacon','work-qlp','transversal-language'],['Image-processus (Épuisé)','Langue III','Espace quelconque','Possible']],
    [4,26,12,6,24,25,['author-beckett','work-cinema','work-mp','route-sense-event'],['Dépotentialisation (Épuisé)','Potentialité spatiale (Épuisé)','Épuisement','Espace quelconque']],
    [5,33,14,7,35,29,['work-cinema','work-cc','author-carroll','work-lds'],['Composition locale (Épuisé)','Scission audiovisuelle (Épuisé)','Possible','Image-processus (Épuisé)']],
    [6,29,13,6,32,29,['author-beckett','work-bacon','work-bergson','work-qlp'],['Chambre mentale (Épuisé)','Autodissipation (Épuisé)','Épuisement','Image-processus (Épuisé)']],
    [7,24,12,5,34,27,['work-kafka','work-cinema','author-blanchot','work-cc'],['Rêve fabriqué (Épuisé)','Relais audiovisuel (Épuisé)','Épuisement','Possible']],
    [8,24,12,5,37,29,['work-cc','work-mp','author-beckett','transversal-language'],['Perforation stylistique (Épuisé)','Prolifération interne (Épuisé)','Style','Possible']]
  ]){
    const panel=page.locator('#a1-epu-depth-'+id);
    assert.equal(await panel.locator('[data-a1-epu-unit]').count(),reps);
    assert.equal(await panel.locator('[data-a1-epu-lab]').count(),labs);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    assert.equal(await panel.locator('[data-a1-epu-term]').count(),terms);
    assert.equal(await panel.locator('[data-a1-epu-dest]:not([data-a1-epu-dest="work-epuise"])').count(),links);
    await panel.locator('[data-a1-epu-lab] summary').last().click();
    assert.ok(await panel.locator('[data-a1-epu-lab]').last().locator('p').last().isVisible());
    for(const slug of slugs){
      await panel.locator('[data-a1-epu-dest="'+slug+'"]').click();
      await page.waitForFunction(([i,s])=>document.activeElement?.id==='a1-epu-back-'+i+'-'+s,[id,slug]);
      await page.locator('#a1-epu-back-'+id+'-'+slug+' button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-epu-depth-'+i,id);
    }
    for(const name of names){
      await panel.locator('[data-a1-epu-term="'+name+'"]').click();
      const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
      await item.waitFor();
      assert.ok(await item.locator('[data-a1-epu-gloss-context="'+id+'"]').isVisible());
      if(name==='Épuisement'||name==='Possible'){
        assert.equal(await item.locator('[data-a1-epu-gloss-base]').count(),1);
        assert.equal(await item.locator('[data-a1-epu-gloss-context]').count(),name==='Possible'?8:7);
      }
      await item.locator('[data-a1-epu-gloss-context="'+id+'"] button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-epu-depth-'+i,id);
    }
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Épuisé / '+id+' / '+width);
    }
    if(id<8){
      await panel.locator('[data-a1-epu-focus="a1-epu-depth-'+(id+1)+'"]').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-epu-depth-'+i,id+1);
    }
  }
  await page.locator('#a1-epu-depth-8 [data-a1-epu-focus="a1-epu-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-epu-agenda');

  // V10.349 : couverture et navigation de synthèse.
  assert.deepEqual(await page.evaluate(()=>{
    const seen=new Set(Object.values(A1_EPU_DEPTH).flatMap(d=>d.u.map(u=>u[3])));
    return Array.from({length:21},(_,i)=>i+3).filter(i=>!seen.has(i));
  }),[]);
  await epuAgenda346.locator('[data-a1-epu-focus="a1-epu-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-epu-synthesis');
  const synthesis349=page.locator('#a1-epu-synthesis');
  assert.equal(await synthesis349.locator('[data-a1-epu-cross-path]').count(),4);
  for(const [order,id] of [[0,1],[1,2],[2,4],[3,7]]){
    const detail=synthesis349.locator('[data-a1-epu-cross-path="'+order+'"]');
    if(!await detail.evaluate(x=>x.open))await detail.locator('summary').click();
    await detail.locator('[data-a1-epu-focus="a1-epu-depth-'+id+'"]').click();
    await page.waitForFunction(i=>document.activeElement?.id==='a1-epu-depth-'+i,id);
    await page.locator('#a1-epu-depth-'+id+' [data-a1-epu-focus="a1-epu-synthesis"]').click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-epu-synthesis');
  }
  await synthesis349.locator('[data-a1-epu-cross-distinctions] summary').click();
  assert.equal(await synthesis349.locator('[data-a1-epu-cross-distinctions] tbody tr').count(),9);
  await synthesis349.locator('[data-a1-epu-note-audit] summary').click();
  assert.equal(await synthesis349.locator('[data-a1-epu-note-audit] tbody tr').count(),5);
  assert.match(await synthesis349.locator('[data-a1-epu-page-audit]').textContent(),/21 pages.*211 repères/);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement synthèse L’Épuisé / '+width);
  }
  await synthesis349.locator('[data-a1-epu-focus="a1-epu-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-epu-agenda');

  // V10.355 — Présentation de Sacher-Masoch, douze ensembles et synthèse.
  await page.evaluate(()=>go('work-masoch'));
  const masAgenda350=page.locator('#a1-mas-agenda');
  await masAgenda350.waitFor();
  assert.match(await masAgenda350.locator('[data-a1-mas-progress]').textContent(),/12\/12 ensembles.*350 repères.*135 ateliers.*59 tableaux/);
  assert.equal(await masAgenda350.locator('tbody tr').count(),12);
  assert.equal((await masAgenda350.locator('tbody tr td:last-child').allTextContents()).filter(x=>x==='Approfondi').length,12);
  assert.equal(await masAgenda350.locator('[data-a1-mas-sources] a').count(),3);
  assert.equal(await page.locator('#a1-mas-history').count(),1);
  await masAgenda350.locator('[data-a1-mas-focus="a1-mas-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mas-depth-1');
  for(const [id,reps,labs,tables,terms,links,slugs,names] of [
    [1,20,10,4,18,21,['author-masoch','work-cc','author-sade'],['Pseudo-unité (Masoch)','Symptomatologie','Critique / clinique']],
    [2,33,15,6,31,30,['author-sade','work-epuise','work-spinoza','transversal-language'],['Pornologie (Masoch)','Démonstration sadienne (Masoch)','Symptomatologie','Contrat masochiste']],
    [3,26,10,4,18,17,['author-klossowski','work-dr','route-image-thought','transversal-language'],['Négatif / négation pure (Masoch)','Dénégation (Masoch)','Répétition']],
    [4,27,10,4,19,18,['author-hume','work-es','route-difference','route-law'],['Umwelt (Masoch)','Sujet / élément (Masoch)','Analogie / genèse (Masoch)','Symptomatologie','Contrat masochiste']],
    [5,23,8,4,17,16,['author-masoch','work-mp','route-image-thought'],['Trois figures féminines (Masoch)','Mère orale (Masoch)','Froid masochiste','Symptomatologie']],
    [6,33,12,5,24,19,['author-freud','work-ao','work-lds','route-law'],['Ordre inter-maternel (Masoch)','Double dénégation (Masoch)','Tiers (Masoch)','Contrat masochiste']],
    [7,28,10,5,22,21,['author-hume','work-es','route-time','work-epuise'],['Attente pure (Masoch)','Formalisme (Masoch)','Institution / contrat (Masoch)','Contrat masochiste']],
    [8,28,12,5,24,23,['author-platon','work-kant','work-kafka','transversal-anti-judgment'],['Image classique / moderne de la loi (Masoch)','Ironie / humour (Masoch)','Condition / cause (Masoch)','Symptomatologie']],
    [9,28,11,5,23,20,['author-masoch','author-hume','work-es','route-law'],['Contrat / loi / rite (Masoch)','Seconde naissance (Masoch)','Forme / drame (Masoch)','Contrat masochiste']],
    [10,29,11,5,25,21,['author-freud','work-ao','work-dr','route-transc-genesis'],['Retournement / projection (Masoch)','Blanc structural (Masoch)','Condition structurale / événement vécu (Masoch)','Intrication / désintrication (Masoch)']],
    [11,34,12,6,28,24,['author-freud','author-hume','work-dr','route-time'],['Principe empirique / transcendantal (Masoch)','Répétition-lien / répétition-gomme (Masoch)','Répétition / plaisir (Masoch)','Éros / Thanatos (Masoch)']],
    [12,41,14,6,33,26,['author-masoch','author-sade','work-cc','route-subject'],['Scission structurale (Masoch)','Moi idéal / idéal du moi (Masoch)','Pseudo-sadisme / pseudo-masochisme (Masoch)','Symptomatologie','Contrat masochiste']]
  ]){
    const panel=page.locator('#a1-mas-depth-'+id);
    assert.equal(await panel.locator('[data-a1-mas-unit]').count(),reps);
    assert.equal(await panel.locator('[data-a1-mas-lab]').count(),labs);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),tables);
    if(id===12) assert.equal(await panel.locator('[data-a1-lds-depth-table]').filter({hasText:'Les onze différences finales'}).locator('tbody tr').count(),11);
    assert.equal(await panel.locator('[data-a1-mas-term]').count(),terms);
    assert.equal(await panel.locator('[data-a1-mas-dest]:not([data-a1-mas-dest="work-masoch"])').count(),links);
    await panel.locator('[data-a1-mas-lab] summary').last().click();
    assert.ok(await panel.locator('[data-a1-mas-lab]').last().locator('p').last().isVisible());
    for(const slug of slugs){
      await panel.locator('[data-a1-mas-dest="'+slug+'"]').click();
      await page.waitForFunction(([i,s])=>document.activeElement?.id==='a1-mas-back-'+i+'-'+s,[id,slug]);
      await page.locator('#a1-mas-back-'+id+'-'+slug+' button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-mas-depth-'+i,id);
    }
    for(const name of names){
      await panel.locator('[data-a1-mas-term="'+name+'"]').click();
      const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
      await item.waitFor();
      assert.ok(await item.locator('[data-a1-mas-gloss-context="'+id+'"]').isVisible());
      if(name==='Symptomatologie'||name==='Contrat masochiste'){
        assert.equal(await item.locator('[data-a1-mas-gloss-base]').count(),1);
        assert.equal(await item.locator('[data-a1-mas-gloss-context]').count(),name==='Symptomatologie'?7:8);
      }
      await item.locator('[data-a1-mas-gloss-context="'+id+'"] button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-mas-depth-'+i,id);
    }
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Masoch / '+id+' / '+width);
    }
    if(id<12){
      await panel.locator('[data-a1-mas-focus="a1-mas-depth-'+(id+1)+'"]').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-mas-depth-'+i,id+1);
    }
  }
  await page.locator('#a1-mas-depth-12 [data-a1-mas-focus="a1-mas-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mas-synthesis');
  const masSynth355=page.locator('#a1-mas-synthesis');
  assert.equal(await masSynth355.locator('[data-a1-mas-cross-path]').count(),5);
  await masSynth355.locator('[data-a1-mas-note-audit] summary').click();
  assert.match(await masSynth355.locator('[data-a1-mas-page-audit]').textContent(),/113\/113 pages.*350 repères/);
  await masSynth355.locator('[data-a1-mas-cross-distinctions] summary').click();
  assert.equal(await masSynth355.locator('[data-a1-mas-cross-distinctions] tbody tr').count(),8);
  await masSynth355.locator('[data-a1-mas-cross-distinctions] [data-a1-mas-focus="a1-mas-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mas-depth-12');
  await page.locator('#a1-mas-depth-12 [data-a1-mas-focus="a1-mas-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mas-agenda');
  await masAgenda350.locator('[data-a1-mas-focus="a1-mas-synthesis"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mas-synthesis');
  await masSynth355.locator('[data-a1-mas-focus="a1-mas-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-mas-agenda');


  // V10.366 — Royaumont, débat Beaufret et conclusions Deleuze.
  await page.evaluate(()=>go('work-royaumont'));
  const royAgenda356=page.locator('#a1-roy-agenda');
  await royAgenda356.waitFor();
  assert.match(await royAgenda356.locator('[data-a1-roy-progress]').textContent(),/24\/24 ensembles.*742 repères.*285 ateliers.*137 tableaux/);
  assert.equal(await royAgenda356.locator('tbody tr').count(),24);
  assert.equal((await royAgenda356.locator('tbody tr td:last-child').allTextContents()).filter(x=>x==='Approfondi').length,24);
  assert.equal(await page.locator('#a1-roy-history').count(),1);
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await royAgenda356.locator('h3').scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-royaumont-agenda-'+width+'.png'});
  }
  await royAgenda356.locator('[data-a1-roy-focus="a1-roy-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-roy-depth-1');
  for(const [id,reps,labs,tables,terms,links,slugs,names] of [
    [1,6,3,1,3,3,['author-nietzsche'],['Généalogie']],
    [2,8,4,2,5,4,['route-law'],['Affirmation / négation']],
    [3,24,8,3,13,8,['author-spinoza','author-bergson'],['Béatitude','Amor fati (Royaumont)']],
    [4,23,8,3,12,8,['author-hegel','interlude-psy'],['Affirmation / négation','Énantiodromie (Royaumont)']],
    [5,41,14,8,29,18,['author-heraclite','author-leibniz','route-time'],['Récupération du monde','Fatum / histoire (Royaumont)','Aeternitas / sempiternitas (Royaumont)']],
    [6,23,9,5,20,12,['author-kant','route-history-becoming'],['Innocence du devenir (Royaumont)','Volonté de puissance']],
    [7,31,12,6,20,14,['author-kierkegaard','route-difference'],['Ordre / désordre (Royaumont)','Unir sans concilier (Royaumont)']],
    [8,22,10,5,19,12,['work-kant','route-time'],['Même ontologique / identité pragmatique (Royaumont)','Nouveauté en soi / dans le cycle (Royaumont)','Retour à égalité (Royaumont)']],
    [9,30,11,6,22,14,['author-spinoza','route-being-immanence'],['Probité du vécu (Royaumont)','Cohérence / viabilité / exemplarité (Royaumont)']],
    [10,28,12,6,23,16,['author-descartes','route-transc-genesis'],['Schätzungen / Wertungen (Royaumont)','Appel / reprise (Royaumont)','Moi / homme / vie (Royaumont)']],
    [11,28,11,5,17,13,['author-nietzsche','work-nietzsche','route-time'],['Édition critique (Royaumont)','La Volonté de puissance (recueil posthume)','Fragment / projet / œuvre (Royaumont)']],
    [12,32,12,6,20,16,['author-artaud','route-history-becoming'],['Densité / intensité (Royaumont)','Influence réciproque (Royaumont)','Autorisation (Royaumont)']],
    [13,31,12,6,21,15,['work-masoch','route-being-immanence'],['Voix intérieure / vocation (Royaumont)','Amor fati / unio mystica (Royaumont)','Dédoublement romanesque (Royaumont)']],
    [14,28,12,6,21,18,['work-kafka','route-time'],['Convergence / filiation (Royaumont)','Personnage / auteur (Royaumont)','Culte commun / vérité (Royaumont)']],
    [15,24,10,5,17,14,['work-nietzsche','route-time'],['Art / esthéticisme (Royaumont)','Ontologie de l’art (Royaumont)','Système de l’irrationnel (Royaumont)']],
    [16,42,16,7,29,26,['author-marx','author-freud','author-foucault','interlude-struct'],['Double soupçon (Royaumont)','Profondeur / extériorité (Royaumont)','Interpretandum / interpretans (Royaumont)','Herméneutique / sémiologie (Royaumont)']],
    [17,26,12,5,19,20,['author-marx','work-foucault-archeologie'],['Archéologie / histoire philosophique (Royaumont)','Infrastructure / interprétation (Royaumont)','Signe / symbole (Royaumont)']],
    [18,43,16,8,30,26,['author-heidegger','route-being-immanence','work-nietzsche'],['Démythisation / création (Royaumont)','Exercice ontologique (Royaumont)','Fatum / création (Royaumont)']],
    [19,26,11,5,20,17,['author-heidegger','author-marx','route-time'],['Vérité-constance / vérité-fluidité (Royaumont)','Mythopoïèse / troisième étage (Royaumont)','Nature / être (Royaumont)']],
    [20,38,15,7,23,21,['author-klossowski','work-dr','route-subject'],['Oubli / anamnèse (Royaumont)','Stimmung / tonalité (Royaumont)','Code des signes quotidiens (Royaumont)','Circulus vitiosus deus (Royaumont)']],
    [21,32,14,6,23,19,['author-klossowski','work-nietzsche','route-time'],['Éternelle nouveauté (Royaumont)','Puissance / sentiment intensif (Royaumont)','Grande année / retour analogue (Royaumont)']],
    [22,55,17,8,31,27,['author-heidegger','author-descartes','work-kant','work-dr'],['Bien / valeur (Royaumont)','Jugement perceptif / électif (Royaumont)','Wertschätzung / appréciation (Royaumont)','Retournement / invariant (Royaumont)']],
    [23,33,13,6,24,22,['author-kant','author-heidegger','route-transc-genesis'],['Urteil / Urteilskraft (Royaumont)','Essentiel / ultime (Royaumont)','Fin / accomplissement (Royaumont)']],
    [24,68,23,12,49,33,['work-nietzsche','work-dr','route-difference','work-artaud-theatre'],['Retour qualitatif / extensif / intensif (Royaumont)','Double sélection (Royaumont)','Authentifier / identifier (Royaumont)','Création / recognition (Royaumont)']]
  ]){
    const panel=page.locator('#a1-roy-depth-'+id);
    const body=panel.locator('[data-a1-lds-panel-body]');
    if(!(await body.evaluate(el=>el.open))) await body.locator('summary').first().click();
    assert.equal(await panel.locator('[data-a1-roy-unit]').count(),reps);
    assert.equal(await panel.locator('[data-a1-roy-lab]').count(),labs);
    assert.equal(await panel.locator('table').count(),tables);
    assert.equal(await panel.locator('[data-a1-roy-term]').count(),terms);
    assert.equal(await panel.locator('[data-a1-roy-dest]:not([data-a1-roy-dest="work-royaumont"])').count(),links);
    await panel.locator('[data-a1-roy-lab] summary').last().click();
    assert.ok(await panel.locator('[data-a1-roy-lab]').last().locator('p').last().isVisible());
    for(const slug of slugs){
      await panel.locator('[data-a1-roy-dest="'+slug+'"]').click();
      await page.waitForFunction(([i,s])=>document.activeElement?.id==='a1-roy-back-'+i+'-'+s,[id,slug]);
      await page.locator('#a1-roy-back-'+id+'-'+slug+' button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-roy-depth-'+i,id);
    }
    for(const name of names){
      await panel.locator('[data-a1-roy-term="'+name+'"]').click();
      const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
      await item.waitFor();
      assert.ok(await item.locator('[data-a1-roy-gloss-context="'+id+'"]').isVisible());
      if(id===15 && name==='Ontologie de l’art (Royaumont)'){
        await item.locator('[data-a1-roy-gloss-context="'+id+'"]').scrollIntoViewIfNeeded();
        await page.screenshot({path:'nietzsche-royaumont-glossaire-apostrophe.png'});
      }
      await item.locator('[data-a1-roy-gloss-context="'+id+'"] button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-roy-depth-'+i,id);
    }
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Royaumont / '+id+' / '+width);
      if([15,23,24].includes(id) && [390,1280].includes(width)){
        await panel.locator('[data-a1-roy-unit]').first().scrollIntoViewIfNeeded();
        await page.screenshot({path:'nietzsche-royaumont-ensemble-'+id+'-'+width+'.png'});
        if(id===24){
          await panel.locator('table').last().scrollIntoViewIfNeeded();
          await page.screenshot({path:'nietzsche-royaumont-conclusions-tableau-'+width+'.png'});
        }
      }
    }
    if(id<24){
      await panel.locator('[data-a1-roy-focus="a1-roy-depth-'+(id+1)+'"]').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-roy-depth-'+i,id+1);
    }
  }
  assert.match(await page.locator('#a1-roy-depth-4').textContent(),/p\. 36/);
  assert.match(await page.locator('#a1-roy-depth-6').textContent(),/Boehm.*Taubes.*Heimsoeth/s);
  assert.match(await page.locator('#a1-roy-depth-8').textContent(),/Demonbynes.*Beaufret.*Gueroult/s);
  assert.match(await page.locator('#a1-roy-depth-8').textContent(),/intervenant X|intervenant anonyme/i);
  assert.match(await page.locator('#a1-roy-depth-10').textContent(),/Ross.*Löwith.*Birault.*Vattimo/s);
  assert.match(await royAgenda356.textContent(),/114–123 \(sommaire : 113\)/);
  assert.match(await royAgenda356.textContent(),/Contrôle visuel ciblé du PDF original/);
  assert.match(await page.locator('#a1-roy-depth-11').textContent(),/M III 1.*W II 1–4/s);
  assert.match(await page.locator('#a1-roy-depth-12').textContent(),/Valéry.*Gide.*Malraux.*Camus/s);
  assert.match(await page.locator('#a1-roy-depth-13').textContent(),/Camenzind.*Demian.*Haller.*Tegularius/s);
  assert.match(await page.locator('#a1-roy-depth-14').textContent(),/Karamazov.*Convergences sans priorité/s);
  assert.match(await page.locator('#a1-roy-depth-15').textContent(),/Le paradoxe ontologique.*L’éternel retour|Le paradoxe ontologique.*L'éternel retour/s);
  assert.match(await page.locator('#a1-roy-depth-16').textContent(),/Premier principe.*Deuxième principe.*Troisième principe.*Quatrième principe/s);
  assert.match(await page.locator('#a1-roy-depth-17').textContent(),/Boehm.*Taubes.*Vattimo.*Wahl.*Baroni.*Ramnoux.*Kelkel/s);
  assert.match(await royAgenda356.textContent(),/193–200 \(fin avant le séparateur\)/);
  assert.match(await page.locator('#a1-roy-depth-18').textContent(),/Le paradoxe de la critique radicale.*Deuxième conception.*Troisième conception/s);
  assert.match(await page.locator('#a1-roy-depth-19').textContent(),/Baroni.*Kelkel.*Wahl.*Gueroult.*Birault/s);
  assert.match(await page.locator('#a1-roy-depth-20').textContent(),/Oubli et révélation.*Répétition et signe.*Le code quotidien.*Circulus vitiosus deus/s);
  assert.match(await page.locator('#a1-roy-depth-21').textContent(),/Gueroult.*Ramnoux.*Deleuze.*Wahl.*Gandillac.*Taubes.*Vattimo/s);
  assert.match(await page.locator('#a1-roy-depth-22').textContent(),/Descartes.*Spinoza.*Leibniz.*Kant.*Lotze.*Schopenhauer.*Agathon.*Deux proximités/s);
  assert.match(await page.locator('#a1-roy-depth-23').textContent(),/Urteil.*Gandillac.*Birault.*Löwith.*Essentiel et ultime.*Fin : Vollendung/s);
  assert.match(await page.locator('#a1-roy-depth-24').textContent(),/Colli et Montinari.*Topologie et typologie.*Retour intensif.*Premier niveau de sélection.*Second niveau de sélection.*Théâtre dans la philosophie/s);
  assert.match(await royAgenda356.textContent(),/98 pages/);
  const royFinalReturns=page.locator('#a1-roy-depth-24 [data-a1-roy-focus="a1-roy-agenda"]');
  assert.equal(await royFinalReturns.count(),2,'Deux retours à la carte-mère, en tête et en fin de lecture');
  await royFinalReturns.first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-roy-agenda');


  // V10.369 — Introduction, régularités discursives, énoncé et archive (1969).
  await page.evaluate(()=>go('work-foucault-archeologie'));
  const archAgenda367=page.locator('#a1-arch-agenda');
  await archAgenda367.waitFor();
  assert.equal(await archAgenda367.locator('tbody tr').count(),20);
  assert.match(await archAgenda367.locator('[data-a1-arch-progress]').textContent(),/20\/20 ensembles approfondis · 368 repères argumentatifs · 136 ateliers corrigés · 74 tableaux pédagogiques/);
  assert.match(await archAgenda367.textContent(),/p\. 4–5 PDF.*p\. 10–11 imprimées/);
  assert.equal(await page.locator('#a1-arch-history').count(),1);
  assert.equal(await page.locator('#a1-lock-work-foucault-archeologie').count(),1,'Le LOCK historique demeure accessible après l’autolien des titres');
  assert.equal(await page.locator('[data-a1-arch-depth]').count(),20);
  for(const [id,reps,labs,tables,terms,links,slugs,names] of [["1",19,6,3,6,7,["author-foucault","work-foucault"],["Discontinuité (Archéologie)","Document / monument (Archéologie)"]],["2",15,6,3,7,7,["author-foucault","work-foucault"],["Unité discursive (Archéologie)","Événement discursif (Archéologie)"]],["3",15,6,3,8,6,["author-foucault","work-foucault"],["Formation discursive","Règles de formation (Archéologie)"]],["4",16,6,3,7,6,["author-foucault","work-foucault"],["Surface d’émergence (Archéologie)","Instance de délimitation (Archéologie)"]],["5",14,6,3,6,6,["author-foucault","work-foucault"],["Site institutionnel (Archéologie)","Position de sujet (Archéologie)"]],["6",18,7,4,8,6,["author-foucault","work-foucault"],["Champ de concomitance (Archéologie)","Domaine de mémoire (Archéologie)"]],["7",16,6,3,6,6,["author-foucault","work-foucault"],["Point de diffraction (Archéologie)","Constellation discursive (Archéologie)"]],["8",13,6,3,6,6,["author-foucault","work-foucault"],["Structure et devenir (Archéologie)","Prédiscursif (Archéologie)"]],["9",16,6,3,6,6,["author-foucault","work-foucault"],["Fonction énonciative (Archéologie)","Proposition / phrase / énoncé (Archéologie)"]],["10",28,8,5,10,8,["author-foucault","work-foucault"],["Fonction énonciative (Archéologie)","Référentiel (Archéologie)"]],["11",18,6,3,7,6,["author-foucault","work-foucault"],["Performance / formulation (Archéologie)","Pratique discursive (Archéologie)"]],["12",16,6,3,8,6,["author-foucault","work-foucault"],["Rareté énonciative (Archéologie)","Extériorité énonciative (Archéologie)"]],["13",17,7,4,8,7,["author-foucault","work-foucault"],["Positivité (Archéologie)","A priori historique (Archéologie)"]],["14",12,6,3,7,6,["author-foucault","work-foucault"],["Réécriture archéologique (Archéologie)","Document / monument (Archéologie)"]],["15",16,7,4,8,6,["author-foucault","work-foucault"],["Régularité énonciative (Archéologie)","Énoncé recteur (Archéologie)"]],["16",16,7,4,8,6,["author-foucault","work-foucault"],["Dissension (Archéologie)","Contradiction dérivée / extrinsèque / intrinsèque (Archéologie)"]],["17",17,7,4,9,7,["author-foucault","work-foucault"],["Interpositivité (Archéologie)","Articulation non discursive (Archéologie)"]],["18",24,8,5,10,8,["author-foucault","work-foucault"],["Embrayage événementiel (Archéologie)","Système de transformations (Archéologie)"]],["19",36,10,6,18,9,["author-foucault","work-foucault"],["Savoir (Archéologie)","Épistémé"]],["20",26,9,5,11,9,["author-foucault","work-foucault"],["Initiative située (Archéologie)","Analyses connexes et espaces corrélatifs (Archéologie)"]]]){
    await archAgenda367.locator('[data-a1-arch-focus="a1-arch-depth-'+id+'"]').click();
    await page.waitForFunction(i=>document.activeElement?.id==='a1-arch-depth-'+i,id);
    const panel=page.locator('#a1-arch-depth-'+id);
    assert.equal(await panel.locator('[data-a1-arch-unit]').count(),reps);
    assert.equal(await panel.locator('[data-a1-arch-lab]').count(),labs);
    assert.equal(await panel.locator('table').count(),tables);
    assert.equal(await panel.locator('[data-a1-arch-term]').count(),terms);
    assert.equal(await panel.locator('[data-a1-arch-dest]:not([data-a1-arch-dest="work-foucault-archeologie"])').count(),links);
    await panel.locator('[data-a1-arch-lab] summary').last().click();
    assert.ok(await panel.locator('[data-a1-arch-lab]').last().locator('p').last().isVisible());
    for(const slug of slugs){
      await panel.locator('[data-a1-arch-dest="'+slug+'"]').click();
      await page.waitForFunction(([i,s])=>document.activeElement?.id==='a1-arch-back-'+i+'-'+s,[id,slug]);
      await page.locator('#a1-arch-back-'+id+'-'+slug+' button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-arch-depth-'+i,id);
    }
    for(const name of names){
      await panel.locator('[data-a1-arch-term="'+name+'"]').click();
      const item=page.locator('.glossary-item[data-name="'+name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘`´]/g,"'").toLowerCase().trim()+'"]');
      await item.waitFor();
      assert.ok(await item.locator('[data-a1-arch-gloss-context="'+id+'"]').isVisible());
      await item.locator('[data-a1-arch-gloss-context="'+id+'"] button').click();
      await page.waitForFunction(i=>document.activeElement?.id==='a1-arch-depth-'+i,id);
    }
    for(const width of [320,390,844,1280]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Archéologie / '+id+' / '+width);
      if([390,1280].includes(width)){
        await panel.locator('[data-a1-arch-unit]').first().scrollIntoViewIfNeeded();
        await page.screenshot({path:'nietzsche-archeologie-ensemble-'+id+'-'+width+'.png'});
      }
    }
    const archReturn=panel.locator('[data-a1-arch-focus="a1-arch-agenda"]');
    assert.equal(await archReturn.count(),id==='20'?2:1,'Deux retours utiles dans la conclusion, un dans les autres ensembles');
    await archReturn.last().click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-arch-agenda');
  }
  assert.match(await page.locator('#a1-arch-depth-1').textContent(),/Premier rôle du discontinu.*Deuxième rôle.*Troisième rôle.*Histoire globale.*Histoire générale/s);
  assert.match(await page.locator('#a1-arch-depth-2').textContent(),/Tradition, influence.*Le livre et ses marges.*L’œuvre et le nom propre.*Événements discursifs|Tradition, influence.*Le livre et ses marges.*L’œuvre et le nom propre.*Les événements discursifs/s);
  assert.match(await page.locator('#a1-arch-depth-3').textContent(),/Première hypothèse.*Deuxième hypothèse.*Troisième hypothèse.*Quatrième hypothèse.*Règles de formation/s);
  assert.match(await page.locator('#a1-arch-depth-4').textContent(),/Surfaces d’émergence.*Instances de délimitation.*Grilles de spécification.*Relations primaires et secondaires.*relations proprement discursives/s);
  assert.match(await page.locator('#a1-arch-depth-5').textContent(),/Qui a qualité pour parler.*Le lieu hospitalier.*champ documentaire.*Dispersion des places de sujet/s);
  assert.match(await page.locator('#a1-arch-depth-6').textContent(),/Champ de présence.*Champ de concomitance.*Domaine de mémoire.*Le plan préconceptuel.*grammaire générale/s);
  assert.match(await page.locator('#a1-arch-depth-7').textContent(),/Points d’incompatibilité.*Points d’équivalence.*Points d’accrochage.*constellation discursive.*Appropriation/s);
  assert.match(await page.locator('#a1-arch-depth-8').textContent(),/Les quatre systèmes sont liés.*sens inverse des dépendances.*Régularité temporelle.*Prédiscursif/s);
  assert.match(await archAgenda367.textContent(),/P\. 102 imprimée blanche/);
  assert.match(await page.locator('#a1-arch-depth-9').textContent(),/Première épreuve : la proposition.*Deuxième épreuve : la phrase.*Troisième épreuve : l’acte illocutoire.*La fonction d’existence/s);
  assert.match(await page.locator('#a1-arch-depth-10').textContent(),/Le référentiel comme domaine de possibilité.*Une place déterminée et disponible.*Le domaine associé n’est pas le contexte ordinaire.*La répétabilité de l’énoncé/s);
  assert.match(await page.locator('#a1-arch-depth-11').textContent(),/Performance et formulation.*Ni caché ni immédiatement visible.*Correspondance avec les quatre systèmes.*Pratique discursive/s);
  assert.match(await page.locator('#a1-arch-depth-12').textContent(),/Premier trait : rareté.*Deuxième trait : extériorité.*Troisième trait : cumul.*Rémanence.*Additivité.*Récurrence/s);
  assert.match(await page.locator('#a1-arch-depth-13').textContent(),/La positivité comme a priori historique.*Historicité des règles elles-mêmes.*Archive : ni dépôt ni institution de conservation.*La bordure du présent/s);
  assert.match(await archAgenda367.textContent(),/p\. 174 imprimée blanche/);

  assert.match(await page.locator('#a1-arch-depth-14').textContent(),/Trois principes à déplacer.*Le discours comme objet de description.*Une spécificité différentielle.*Décentrer l’œuvre.*Une réécriture réglée/s);
  assert.match(await page.locator('#a1-arch-depth-15').textContent(),/Sortir du couple original et banal.*Homogénéités linguistiques.*Identité logique.*Les énoncés recteurs.*L’arbre de dérivation.*Pluralité des périodes/s);
  assert.match(await page.locator('#a1-arch-depth-16').textContent(),/Contradiction dérivée.*Contradiction extrinsèque.*Contradiction intrinsèque.*Le niveau des objets.*Modalités et concepts.*Le niveau stratégique.*Fonction additive ou réorganisatrice.*Fonction critique et dissension/s);
  assert.match(await page.locator('#a1-arch-depth-17').textContent(),/Isomorphisme archéologique.*Modèles et ordre des rapports.*Isotopies.*Décalages.*Corrélations.*Interpositivité et perméabilité.*Le rapport aux pratiques non discursives/s);
  assert.match(await archAgenda367.textContent(),/p\. 91 PDF est partiellement illisible.*p\. 99–100 PDF reproduisent les p\. 198–199 imprimées/s);

  assert.match(await page.locator('#a1-arch-depth-18').textContent(),/L’embrayage événementiel.*Dérivation temporellement neutre.*Dérivation orientée dans le temps.*Premier plan d’événements.*Deuxième plan : éléments.*Troisième plan : dérivation de règles.*Quatrième plan : positivité.*Le continu est produit.*L’époque comme résultat/s);
  assert.match(await page.locator('#a1-arch-depth-19').textContent(),/Premier axe du savoir : les objets.*Deuxième axe : les positions de sujet.*Troisième axe : les rapports entre énoncés.*Quatrième axe : usages et appropriations.*Seuil de positivité.*Seuil d’épistémologisation.*Seuil de scientificité.*Seuil de formalisation.*Épistémé : relations entre pratiques.*Une enquête sur la peinture.*Une enquête sur le savoir politique/s);
  assert.match(await page.locator('#a1-arch-depth-20').textContent(),/Une conclusion dialoguée.*Le sujet situé.*Sortir de la sujétion historico-transcendantale.*Le diagnostic plutôt que l’origine.*Refus d’annoncer une science future.*Conditions d’action et initiative.*La question politique reste ouverte.*Le temps du discours et celui d’une vie/s);
  assert.match(await archAgenda367.textContent(),/p\. 256 imprimée est blanche.*p\. 258 est blanche.*texte p\. 259–275.*Lecture suivie achevée/s);
  assert.equal(await archAgenda367.locator('tbody tr').filter({hasText:'Approfondi'}).count(),20);
  assert.equal(await archAgenda367.locator('tbody tr').filter({hasText:'À approfondir'}).count(),0);
  assert.match(await page.locator('#a1-arch-depth-20').textContent(),/imprimé p\. 257–275 · PDF p\. 129–138/);




  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await archAgenda367.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-archeologie-carte-'+width+'.png'});
  }


  // V10.372 — harmonisation transversale Foucault : accès, réciprocité et provenance.
  await page.evaluate(()=>go('author-foucault'));
  const fhAuthor=page.locator('#a1-fh-orientation');
  await fhAuthor.waitFor();
  assert.equal(await page.locator('[data-a1-fh-bridge]').count(),7);
  assert.equal(await page.locator('[data-a1-fh-territory]').count(),17);
  assert.equal(await page.locator('[data-a1-fh-network-dossier]').count(),68);
  assert.match(await page.locator('[data-a1-fh-network-count]').textContent(),/68 dossiers · 287 raccords/);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement dossier Foucault / '+width);
    if([390,1280].includes(width)){await fhAuthor.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-foucault-harm-auteur-'+width+'.png'});}
  }
  await fhAuthor.locator('[data-a1-fh-focus="a1-arch-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-arch-agenda');
  assert.equal(await page.locator('[data-a1-fh-work="A"]').count(),1);
  assert.equal(await page.locator('[data-a1-fh-chapter-bridge]').count(),20);
  await page.locator('#a1-arch-agenda [data-a1-arch-focus="a1-arch-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-arch-depth-10');
  const fhA10=page.locator('[data-a1-fh-chapter-bridge="A10"]');
  await fhA10.locator(':scope > summary').click();
  await fhA10.locator('[data-a1-fh-focus="a1-foucault-depth-1"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-foucault-depth-1');
  assert.equal(await page.locator('[data-a1-fh-chapter-bridge]').count(),6);
  const fhF1=page.locator('[data-a1-fh-chapter-bridge="F1"]');
  await fhF1.locator(':scope > summary').click();
  await fhF1.locator('[data-a1-fh-focus="a1-arch-depth-10"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-arch-depth-10');
  for(const route of ["route-transc-genesis","route-subject","route-difference","route-being-immanence","route-sense-event","route-image-thought","route-time","route-history-becoming","route-law","route-capital-control","interlude-emp-rat","interlude-phenom","interlude-struct","interlude-psy","interlude-prag","interlude-french-theory","interlude-analytic"]){
    await page.evaluate(r=>go(r),route);
    const local=page.locator('[data-a1-fh-local="'+route+'"]');
    await local.waitFor();
    assert.ok(await local.locator('[data-a1-fh-profile]').isVisible());
    assert.equal(await local.locator('[data-a1-fh-local-group]').count()===0,["interlude-emp-rat","interlude-french-theory"].includes(route));
  }
  await page.evaluate(()=>go('route-subject'));
  const fhRoute=page.locator('[data-a1-fh-local="route-subject"]');
  await fhRoute.waitFor();
  await fhRoute.locator('[data-a1-fh-local-group="A"] > summary').click();
  await fhRoute.locator('[data-a1-fh-focus="a1-arch-back-5-route-subject"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-arch-back-5-route-subject');
  await page.locator('#a1-arch-back-5-route-subject button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-arch-depth-5');
  await page.evaluate(()=>go('glossary/'+encodeURIComponent('Savoir (Archéologie)')));
  const fhGA=page.locator('[data-a1-fh-gloss="Savoir (Archéologie)"]');
  await fhGA.waitFor();
  await fhGA.locator('[data-a1-fh-term="Savoir (Foucault)"]').click();
  const fhGF=page.locator('[data-a1-fh-gloss="Savoir (Foucault)"]');
  await fhGF.waitFor();
  const fhItem=page.locator('.glossary-item[data-name="savoir (foucault)"]');
  assert.match(await fhItem.locator('.regime-heading').filter({hasText:'Foucault (1986)'}).textContent(),/Gilles Deleuze/);
  assert.match(await fhItem.locator('.regime-heading').filter({hasText:'L’Archéologie du savoir (1969)'}).textContent(),/Michel Foucault/);
  await fhGF.locator('[data-a1-fh-term="Savoir (Archéologie)"]').click();
  await fhGA.waitFor();


  // V10.373 — Simulacres et simulation : 18 chapitres, 26 ensembles, 6 lectures suivies.
  await page.evaluate(()=>go('author-baudrillard'));
  const bAuthor=page.locator('#a1-baud-author');
  await bAuthor.waitFor();
  await bAuthor.locator('[data-a1-baud-focus="a1-baud-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  const bAgenda=page.locator('#a1-baud-agenda');
  assert.match(await bAgenda.locator('[data-a1-baud-progress]').textContent(),/26\/26 ensembles approfondis · 555 repères argumentatifs · 228 ateliers corrigés · 116 tableaux pédagogiques/);
  assert.equal(await bAgenda.locator('tbody tr').count(),26);
  assert.equal(await page.locator('.baud-chapter-map .baud-chapter-jump').count(),18);
  assert.equal(await page.locator('[data-a1-baud-depth]').count(),26);
  assert.equal(await page.locator('[data-a1-baud-unit]').count(),555);
  assert.equal(await page.locator('[data-a1-baud-lab]').count(),228);
  assert.equal(await page.locator('[data-a1-baud-depth] [data-a1-lds-depth-table]').count(),116);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Baudrillard / '+width);
    if([390,1280].includes(width)){await bAgenda.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-baudrillard-agenda-'+width+'.png'});}
  }
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-1-a"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-a');
  const bPanel=page.locator('#a1-baud-depth-1-a');
  assert.ok(await bPanel.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.match(await bPanel.locator('[data-a1-lds-depth-table]').nth(1).textContent(),/Représentation déformante/);
  await bPanel.locator('[data-a1-baud-focus="a1-baud-back-1-a-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-1-a-work-lds');
  await page.locator('#a1-baud-back-1-a-work-lds button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-a');
  await bPanel.locator('[data-a1-baud-term="Quatre phases de l’image (Baudrillard)"]').click();
  const bGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="1-a"]');
  await bGloss.waitFor();
  await bGloss.locator('[data-a1-baud-focus="a1-baud-depth-1-a"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-a');
  await page.locator('#a1-baud-depth-1-a [data-a1-baud-focus="a1-baud-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');

  // V10.374 : les trois dernières sections du premier chapitre.
  for(const [id,count,pattern] of [['1-f',23,/Idéologie et simulation/],['1-g',20,/L’indistinction n’est pas la passivité/],['1-h',24,/Le paradoxe de la puissance et du contrôle/]]){
    await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-'+id+'"]').click();
    await page.waitForFunction(id=>document.activeElement?.id==='a1-baud-depth-'+id,id);
    const panel=page.locator('#a1-baud-depth-'+id);
    assert.ok(await panel.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
    assert.equal(await panel.locator('[data-a1-baud-unit]').count(),count);
    assert.match(await panel.textContent(),pattern);
    await panel.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  }
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-1-g"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-g');
  const bPan=page.locator('#a1-baud-depth-1-g');
  await bPan.locator('[data-a1-baud-focus="a1-baud-back-1-g-work-foucault"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-1-g-work-foucault');
  await page.locator('#a1-baud-back-1-g-work-foucault button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-g');
  await bPan.locator('[data-a1-baud-term="Fin du panoptique (Baudrillard)"]').click();
  const bPanGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="1-g"]');
  await bPanGloss.waitFor();
  await bPanGloss.locator('[data-a1-baud-focus="a1-baud-depth-1-g"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-g');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement panoptique / '+width);
    await bPan.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-panoptique-'+width+'.png'});
  }

  // V10.375 : histoire, mémoire et cinéma, textes 2 à 5.
  await bPan.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  for(const [id,count,pattern] of [['2',17,/La technique comme effet d’art ou de modèle/],['3',10,/La limite éthique de l’analogie/],['4',15,/Contagion et causalité/],['5',10,/L’écart critique contesté/]]){
    await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-'+id+'"]').click();
    await page.waitForFunction(id=>document.activeElement?.id==='a1-baud-depth-'+id,id);
    const panel=page.locator('#a1-baud-depth-'+id);
    assert.ok(await panel.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
    assert.equal(await panel.locator('[data-a1-baud-unit]').count(),count);
    assert.match(await panel.textContent(),pattern);
    await panel.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  }
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-2');
  const bHistory=page.locator('#a1-baud-depth-2');
  await bHistory.locator('[data-a1-baud-focus="a1-baud-back-2-work-cinema"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-2-work-cinema');
  await page.locator('#a1-baud-back-2-work-cinema button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-2');
  await bHistory.locator('[data-a1-baud-term="Rétro (Baudrillard)"]').click();
  const bHistoryGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="2"]');
  await bHistoryGloss.waitFor();
  await bHistoryGloss.locator('[data-a1-baud-focus="a1-baud-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-2');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement histoire rétro / '+width);
    await bHistory.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-histoire-'+width+'.png'});
  }

  // V10.376 : ordre physique des panneaux et trois essais sur les circuits.
  assert.deepEqual(await page.locator('[data-a1-baud-depth]').evaluateAll(nodes=>nodes.map(el=>el.dataset.a1BaudDepth)),['1-0','1-a','1-b','1-c','1-d','1-e','1-f','1-g','1-h','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18']);
  await bHistory.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  for(const [id,count,pattern] of [['6',43,/Bataille et la dernière mythologie du rayonnement/],['7',17,/Déterritorialisation des fonctions/],['8',30,/Troisième hypothèse : neutralisation/]]){
    await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-'+id+'"]').click();
    await page.waitForFunction(id=>document.activeElement?.id==='a1-baud-depth-'+id,id);
    const panel=page.locator('#a1-baud-depth-'+id);
    assert.ok(await panel.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
    assert.equal(await panel.locator('[data-a1-baud-unit]').count(),count);
    assert.match(await panel.textContent(),pattern);
    await panel.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  }
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-6');
  const bBeaubourg=page.locator('#a1-baud-depth-6');
  await bBeaubourg.locator('[data-a1-baud-focus="a1-baud-back-6-work-mp"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-6-work-mp');
  await page.locator('#a1-baud-back-6-work-mp button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-6');
  await bBeaubourg.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-8');
  const bMedia=page.locator('#a1-baud-depth-8');
  await bMedia.locator('[data-a1-baud-term="Information et sens (Baudrillard)"]').click();
  const bMediaGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="8"]');
  await bMediaGloss.waitFor();
  await bMediaGloss.locator('[data-a1-baud-focus="a1-baud-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-8');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement implosion du sens / '+width);
    await bMedia.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-medias-'+width+'.png'});
  }


  // V10.377 : la forme publicitaire, le double et la présence technique.
  await bMedia.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  for(const [id,count,pattern] of [['9',22,/Le paradoxe absolu\/zéro/],['10',23,/Le temps défait la coïncidence/],['11',21,/Vérité et hyperréalité/]]){
    await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-'+id+'"]').click();
    await page.waitForFunction(id=>document.activeElement?.id==='a1-baud-depth-'+id,id);
    const panel=page.locator('#a1-baud-depth-'+id);
    assert.ok(await panel.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
    assert.equal(await panel.locator('[data-a1-baud-unit]').count(),count);
    assert.equal(await panel.locator('[data-a1-lds-depth-table]').count(),5);
    assert.match(await panel.textContent(),pattern);
    await panel.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
    await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  }
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-10');
  const bClone=page.locator('#a1-baud-depth-10');
  await bClone.locator('[data-a1-baud-focus="a1-baud-back-10-author-lacan"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-10-author-lacan');
  await page.locator('#a1-baud-back-10-author-lacan button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-10');
  await bClone.locator('[data-a1-baud-term="Double (Baudrillard)"]').click();
  const bDoubleGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="10"]');
  await bDoubleGloss.waitFor();
  await bDoubleGloss.locator('[data-a1-baud-focus="a1-baud-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-10');
  await bClone.locator('[data-a1-baud-focus="a1-baud-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-11');
  const bHolo=page.locator('#a1-baud-depth-11');
  await bHolo.locator('[data-a1-baud-focus="a1-baud-back-11-work-cinema"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-11-work-cinema');
  await page.locator('#a1-baud-back-11-work-cinema button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-11');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Hologrammes / '+width);
    await bHolo.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-hologrammes-'+width+'.png'});
  }


  // V10.378 : Crash, désaccord sur le désir et trois ordres de simulacres.
  await bHolo.locator('[data-a1-baud-focus="a1-baud-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-12');
  const bCrash=page.locator('#a1-baud-depth-12');
  assert.ok(await bCrash.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bCrash.locator('[data-a1-baud-unit]').count(),31);
  assert.equal(await bCrash.locator('[data-a1-lds-depth-table]').count(),7);
  assert.match(await bCrash.textContent(),/Pas de principe latent/);
  await bCrash.locator('[data-a1-baud-focus="a1-baud-back-12-work-ao"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-12-work-ao');
  await page.locator('#a1-baud-back-12-work-ao button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-12');
  await bCrash.locator('[data-a1-baud-term="Corps sans organes"]').click();
  const bCrashGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="12"]');
  await bCrashGloss.waitFor();
  assert.match(await bCrashGloss.textContent(),/refus de libido, flux et désir/i);
  await bCrashGloss.locator('[data-a1-baud-focus="a1-baud-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-12');
  await bCrash.locator('[data-a1-baud-focus="a1-baud-depth-13"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-13');
  const bSF=page.locator('#a1-baud-depth-13');
  assert.ok(await bSF.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bSF.locator('[data-a1-baud-unit]').count(),31);
  assert.equal(await bSF.locator('[data-a1-lds-depth-table]').count(),7);
  assert.match(await bSF.textContent(),/Le réel comme utopie perdue/);
  await bSF.locator('[data-a1-baud-focus="a1-baud-back-13-work-qlp"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-13-work-qlp');
  await page.locator('#a1-baud-back-13-work-qlp button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-13');
  await bSF.locator('[data-a1-baud-term="Trois ordres de simulacres"]').click();
  const bSFGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="13"]');
  await bSFGloss.waitFor();
  await bSFGloss.locator('[data-a1-baud-focus="a1-baud-depth-13"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-13');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Science-fiction / '+width);
    await bSF.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-science-fiction-'+width+'.png'});
  }


  // V10.379 : territoire, devenir-animal, réversion du reste.
  await bSF.locator('[data-a1-baud-focus="a1-baud-depth-14"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-14');
  const bBetes=page.locator('#a1-baud-depth-14');
  assert.ok(await bBetes.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bBetes.locator('[data-a1-baud-unit]').count(),42);
  assert.equal(await bBetes.locator('[data-a1-lds-depth-table]').count(),8);
  assert.match(await bBetes.textContent(),/Premier appel à Deleuze/);
  assert.match(await bBetes.textContent(),/Deuxième moment : l.objection à Deleuze/);
  await bBetes.locator('[data-a1-baud-focus="a1-baud-back-14-work-mp"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-14-work-mp');
  await page.locator('#a1-baud-back-14-work-mp button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-14');
  await bBetes.locator('[data-a1-baud-term="Devenir-animal"]').click();
  const bBetesGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="14"]');
  await bBetesGloss.waitFor();
  assert.match(await bBetesGloss.textContent(),/p\. 194 est interrogative/);
  await bBetesGloss.locator('[data-a1-baud-focus="a1-baud-depth-14"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-14');
  await bBetes.locator('[data-a1-baud-focus="a1-baud-depth-15"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-15');
  const bReste=page.locator('#a1-baud-depth-15');
  assert.ok(await bReste.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bReste.locator('[data-a1-baud-unit]').count(),27);
  assert.equal(await bReste.locator('[data-a1-lds-depth-table]').count(),6);
  assert.match(await bReste.textContent(),/Tout est reste \/ plus de reste/);
  await bReste.locator('[data-a1-baud-focus="a1-baud-back-15-work-ao"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-15-work-ao');
  await page.locator('#a1-baud-back-15-work-ao button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-15');
  await bReste.locator('[data-a1-baud-term="Réversion du reste (Baudrillard)"]').click();
  const bResteGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="15"]');
  await bResteGloss.waitFor();
  await bResteGloss.locator('[data-a1-baud-focus="a1-baud-depth-15"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-15');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Le reste / '+width);
    await bReste.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-reste-'+width+'.png'});
  }

  // V10.380 : clôture de la lecture de Simulacres et simulation.
  await bReste.locator('[data-a1-baud-focus="a1-baud-depth-16"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-16');
  const bSpirale=page.locator('#a1-baud-depth-16');
  assert.ok(await bSpirale.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bSpirale.locator('[data-a1-baud-unit]').count(),21);
  assert.equal(await bSpirale.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await bSpirale.locator('[data-a1-baud-lab]').count(),9);
  assert.match(await bSpirale.textContent(),/Une critique qui rétablit son objet|La critique qui rétablit son objet/);
  await bSpirale.locator('[data-a1-baud-focus="a1-baud-depth-17"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-17');
  const bTango=page.locator('#a1-baud-depth-17');
  assert.ok(await bTango.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bTango.locator('[data-a1-baud-unit]').count(),16);
  assert.equal(await bTango.locator('[data-a1-lds-depth-table]').count(),5);
  assert.equal(await bTango.locator('[data-a1-baud-lab]').count(),8);
  assert.match(await bTango.textContent(),/Le scénario fantôme/);
  await bTango.locator('[data-a1-baud-focus="a1-baud-depth-18"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-18');
  const bNihil=page.locator('#a1-baud-depth-18');
  assert.ok(await bNihil.locator('details[data-a1-lds-panel-body]').evaluate(x=>x.open));
  assert.equal(await bNihil.locator('[data-a1-baud-unit]').count(),28);
  assert.equal(await bNihil.locator('[data-a1-lds-depth-table]').count(),7);
  assert.equal(await bNihil.locator('[data-a1-baud-lab]').count(),12);
  assert.match(await bNihil.textContent(),/Le sens n'est pas le dernier mot/);
  await bNihil.locator('[data-a1-baud-focus="a1-baud-back-18-work-nietzsche"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-18-work-nietzsche');
  await page.locator('#a1-baud-back-18-work-nietzsche button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-18');
  await bNihil.locator('[data-a1-baud-term="Hypertélie (Baudrillard)"]').click();
  const bNihilGloss=page.locator('.glossary-item.open [data-a1-baud-gloss-context="18"]');
  await bNihilGloss.waitFor();
  await bNihilGloss.locator('[data-a1-baud-focus="a1-baud-depth-18"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-18');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Sur le nihilisme / '+width);
    await bNihil.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-baudrillard-nihilisme-'+width+'.png'});
  }
  await bNihil.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  assert.match(await page.locator('[data-a1-baud-progress]').textContent(),/26\/26 ensembles approfondis/);

  // V10.381 : synthèse transversale et rhizome navigable.
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-pathways"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-pathways');
  const bPaths=page.locator('#a1-baud-pathways');
  assert.equal(await bPaths.locator('[data-a1-baud-path]').count(),6);
  await bPaths.locator('[data-a1-baud-path]').first().locator('summary').click();
  assert.ok(await bPaths.locator('[data-a1-baud-path]').first().evaluate(x=>x.open));
  await bPaths.locator('[data-a1-baud-focus="a1-baud-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-network');
  const bNetwork=page.locator('#a1-baud-network');
  assert.equal(await bNetwork.locator('[data-a1-baud-network-dossier]').count(),49);
  assert.equal(await bNetwork.locator('[data-a1-baud-network-group="author-"] [data-a1-baud-network-dossier]').count(),19);
  assert.equal(await bNetwork.locator('[data-a1-baud-network-group="work-"] [data-a1-baud-network-dossier]').count(),15);
  assert.equal(await bNetwork.locator('[data-a1-baud-network-group="route-"] [data-a1-baud-network-dossier]').count(),10);
  assert.equal(await bNetwork.locator('[data-a1-baud-network-group="interlude-"] [data-a1-baud-network-dossier]').count(),5);
  assert.equal(await bNetwork.locator('[data-a1-baud-network-reserve]').count(),2);
  assert.equal(await bNetwork.locator('[data-a1-baud-network-notions] [data-a1-baud-term]').count(),133);
  await bNetwork.locator('[data-a1-baud-network-group="work-"]').evaluate(el=>el.open=true);
  await bNetwork.locator('[data-a1-baud-network-dossier="work-nietzsche"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-locals-work-nietzsche');
  const bLocal=page.locator('#a1-baud-locals-work-nietzsche');
  assert.equal(await bLocal.locator('details button').count(),2);
  await bLocal.locator('details').evaluate(el=>el.open=true);
  await bLocal.locator('[data-a1-baud-focus="a1-baud-back-18-work-nietzsche"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-18-work-nietzsche');
  await page.locator('#a1-baud-back-18-work-nietzsche button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-18');
  await bNihil.locator('[data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-network');
  await bNetwork.locator('[data-a1-baud-network-group="route-"]').evaluate(el=>el.open=true);
  await bNetwork.locator('[data-a1-baud-network-dossier="route-transc-genesis"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-1-0-route-transc-genesis');
  await page.locator('#a1-baud-back-1-0-route-transc-genesis button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-0');
  await page.locator('#a1-baud-depth-1-0 [data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  await bAgenda.locator('[data-a1-baud-focus="a1-baud-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-network');
  await bNetwork.locator('[data-a1-baud-network-group="interlude-"]').evaluate(el=>el.open=true);
  await bNetwork.locator('[data-a1-baud-network-dossier="interlude-analytic"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-back-1-a-interlude-analytic');
  await page.locator('#a1-baud-back-1-a-interlude-analytic button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-depth-1-a');
  await page.locator('#a1-baud-depth-1-a [data-a1-baud-focus="a1-baud-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-baud-agenda');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await bPaths.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    await bNetwork.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement rhizome Baudrillard / '+width);
    if([390,1280].includes(width)){
      await bPaths.scrollIntoViewIfNeeded(); await page.screenshot({path:'nietzsche-baudrillard-parcours-'+width+'.png'});
      await bNetwork.scrollIntoViewIfNeeded(); await page.screenshot({path:'nietzsche-baudrillard-rhizome-'+width+'.png'});
    }
  }

  // V10.382 — Théâtre et son Double : carte-mère et trois premières lectures.
  await page.evaluate(()=>go('author-artaud'));
  const arAuthor=page.locator('#a1-art-author');
  await arAuthor.waitFor();
  await arAuthor.locator('[data-a1-art-focus="a1-art-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-agenda');
  const arAgenda=page.locator('#a1-art-agenda');
  assert.match(await arAgenda.locator('[data-a1-art-progress]').textContent(),/14\/14 ensembles approfondis · 385 repères argumentatifs · 147 ateliers corrigés · 71 tableaux pédagogiques/);
  assert.equal(await arAgenda.locator('details tbody tr').count(),14);
  assert.match(await arAgenda.textContent(),/publié en 1950/);
  assert.equal(await page.locator('[data-a1-art-depth]').count(),14);
  assert.equal(await page.locator('[data-a1-art-unit]').count(),385);
  assert.equal(await page.locator('[data-a1-art-lab]').count(),147);
  assert.equal(await page.locator('[data-a1-art-depth] [data-a1-lds-depth-table]').count(),71);
  assert.deepEqual(await page.locator('[data-a1-art-depth]').evaluateAll(nodes=>nodes.map(el=>el.dataset.a1ArtDepth)),['P','1','2','3','4','5','6','7','8','9','10','11','12','13']);
  assert.ok(await page.locator('h3').filter({hasText:'Machine générale — de la culture séparée à l’action scénique'}).count());
  await arAgenda.locator('[data-a1-art-focus="a1-art-depth-P"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-P');
  const arPref=page.locator('#a1-art-depth-P');
  assert.equal(await arPref.locator('[data-a1-art-unit]').count(),21);
  assert.match(await arPref.textContent(),/Culture en action/);
  assert.ok(await arPref.locator('[data-a1-lds-panel-body]').evaluate(el=>el.open));
  await arPref.locator('[data-a1-art-focus="a1-art-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-1');
  const arPeste=page.locator('#a1-art-depth-1');
  assert.equal(await arPeste.locator('[data-a1-art-unit]').count(),32);
  assert.match(await arPeste.textContent(),/La possibilité d’une révolte virtuelle/);
  await arPeste.locator('[data-a1-art-focus="a1-art-back-1-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-1-work-lds');
  await page.locator('#a1-art-back-1-work-lds button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-1');
  await arPeste.locator('[data-a1-art-term="Révolte virtuelle (Artaud)"]').click();
  const arGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="1"]');
  await arGloss.waitFor();
  await arGloss.locator('[data-a1-art-focus="a1-art-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-1');
  await arPeste.locator('[data-a1-art-focus="a1-art-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-2');
  const arMeta=page.locator('#a1-art-depth-2');
  assert.equal(await arMeta.locator('[data-a1-art-unit]').count(),34);
  assert.match(await arMeta.textContent(),/Métaphysique en action/);
  await arMeta.locator('[data-a1-art-term="Mise en scène"]').click();
  const arSceneGloss=page.locator('.glossary-item.open');
  await arSceneGloss.locator('[data-a1-art-gloss-context="2"]').waitFor();
  assert.ok(await arSceneGloss.locator('[data-a1-art-gloss-base]').count(),'Contexte historique Artaud conservé');
  await arSceneGloss.locator('[data-a1-art-gloss-context="2"] [data-a1-art-focus="a1-art-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-2');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-art-depth] > details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Artaud / '+width);
    if([390,1280].includes(width)){
      await arAgenda.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-agenda-'+width+'.png'});
      await arPeste.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-peste-'+width+'.png'});
      await arMeta.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-mise-en-scene-'+width+'.png'});
    }
  }

  await page.setViewportSize({width:1280,height:900});
  await arMeta.locator('[data-a1-art-focus="a1-art-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-3');
  const arAlch=page.locator('#a1-art-depth-3');
  assert.equal(await arAlch.locator('[data-a1-art-unit]').count(),18);
  assert.match(await arAlch.textContent(),/L’anarchie organisée/);
  await arAlch.locator('[data-a1-art-focus="a1-art-back-3-work-baudrillard"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-3-work-baudrillard');
  await page.locator('#a1-art-back-3-work-baudrillard button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-3');
  await arAlch.locator('[data-a1-art-focus="a1-art-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-4');
  const arBali=page.locator('#a1-art-depth-4');
  assert.equal(await arBali.locator('[data-a1-art-unit]').count(),38);
  assert.match(await arBali.textContent(),/regard situé/);
  await arBali.locator('[data-a1-art-term="Double-costume (Artaud)"]').click();
  const arBaliGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="4"]');
  await arBaliGloss.waitFor();
  await arBaliGloss.locator('[data-a1-art-focus="a1-art-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-4');
  await arBali.locator('[data-a1-art-focus="a1-art-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-5');
  const arOrient=page.locator('#a1-art-depth-5');
  assert.equal(await arOrient.locator('[data-a1-art-unit]').count(),21);
  assert.match(await arOrient.textContent(),/Ne pas supprimer les mots/);
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-art-depth] > details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Artaud III–V / '+width);
    for(const [name,loc] of [['alchimie',arAlch],['balinais',arBali],['langage',arOrient]]){
      await loc.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-'+name+'-'+width+'.png'});
    }
  }

  await page.setViewportSize({width:1280,height:900});
  await arOrient.locator('[data-a1-art-focus="a1-art-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-6');
  const arChef=page.locator('#a1-art-depth-6');
  assert.equal(await arChef.locator('[data-a1-art-unit]').count(),28);
  assert.match(await arChef.textContent(),/Le chef-d’œuvre et l'élite/);
  await arChef.locator('[data-a1-art-focus="a1-art-back-6-work-dr"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-6-work-dr');
  await page.locator('#a1-art-back-6-work-dr button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-6');
  await arChef.locator('[data-a1-art-focus="a1-art-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-7');
  const arCru=page.locator('#a1-art-depth-7');
  assert.equal(await arCru.locator('[data-a1-art-unit]').count(),17);
  assert.match(await arCru.textContent(),/La cruauté de ce qui agit/);
  await arCru.locator('[data-a1-art-term="Spectacle total (Artaud)"]').click();
  const arCruGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="7"]');
  await arCruGloss.waitFor();
  await arCruGloss.locator('[data-a1-art-focus="a1-art-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-7');
  await arCru.locator('[data-a1-art-focus="a1-art-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-8');
  const arManifest=page.locator('#a1-art-depth-8');
  assert.equal(await arManifest.locator('[data-a1-art-unit]').count(),42);
  assert.match(await arManifest.textContent(),/Le paradoxe de l'acteur/);
  await arManifest.locator('[data-a1-art-term="Acteur / instrument (Artaud)"]').click();
  const arActorGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="8"]');
  await arActorGloss.waitFor();
  await arActorGloss.locator('[data-a1-art-focus="a1-art-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-8');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-art-depth] > details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Artaud VI–VIII / '+width);
    for(const [name,loc] of [['chefs-oeuvre',arChef],['cruaute',arCru],['manifeste',arManifest]]){
      await loc.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-'+name+'-'+width+'.png'});
    }
  }

  await page.setViewportSize({width:1280,height:900});
  await arManifest.locator('[data-a1-art-focus="a1-art-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-9');
  const arLcru=page.locator('#a1-art-depth-9');
  assert.equal(await arLcru.locator('[data-a1-art-unit]').count(),13);
  assert.match(await arLcru.textContent(),/Lucidité et contrôle/);
  await arLcru.locator('[data-a1-art-focus="a1-art-back-9-author-spinoza"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-9-author-spinoza');
  await page.locator('#a1-art-back-9-author-spinoza button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-9');
  await arLcru.locator('[data-a1-art-focus="a1-art-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-10');
  const arLang=page.locator('#a1-art-depth-10');
  assert.equal(await arLang.locator('[data-a1-art-unit]').count(),45);
  assert.match(await arLang.textContent(),/L'autocritique du manifeste/);
  await arLang.locator('[data-a1-art-term="Action sans conséquence pratique (Artaud)"]').click();
  const arLangGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="10"]');
  await arLangGloss.waitFor();
  await arLangGloss.locator('[data-a1-art-focus="a1-art-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-10');
  await arLang.locator('[data-a1-art-focus="a1-art-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-11');
  const arSecond=page.locator('#a1-art-depth-11');
  assert.equal(await arSecond.locator('[data-a1-art-unit]').count(),26);
  assert.match(await arSecond.textContent(),/La question coloniale/);
  await arSecond.locator('[data-a1-art-term="Dissonance intersensorielle (Artaud)"]').click();
  const arSecondGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="11"]');
  await arSecondGloss.waitFor();
  await arSecondGloss.locator('[data-a1-art-focus="a1-art-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-11');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-art-depth] > details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Artaud IX–XI / '+width);
    for(const [name,loc] of [['lettres-cruaute',arLcru],['lettres-langage',arLang],['second-manifeste',arSecond]]){
      await loc.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-'+name+'-'+width+'.png'});
    }
  }

  await page.setViewportSize({width:1280,height:900});
  await arSecond.locator('[data-a1-art-focus="a1-art-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-12');
  const arAth=page.locator('#a1-art-depth-12');
  assert.equal(await arAth.locator('[data-a1-art-unit]').count(),30);
  assert.match(await arAth.textContent(),/Le tempo passionnel/);
  await arAth.locator('[data-a1-art-term="Tempo passionnel (Artaud)"]').click();
  const arAthGloss=page.locator('.glossary-item.open [data-a1-art-gloss-context="12"]');
  await arAthGloss.waitFor();
  await arAthGloss.locator('[data-a1-art-focus="a1-art-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-12');
  await arAth.locator('[data-a1-art-focus="a1-art-depth-13"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-13');
  const arNotes=page.locator('#a1-art-depth-13');
  assert.equal(await arNotes.locator('[data-a1-art-unit]').count(),20);
  assert.match(await arNotes.textContent(),/Le théâtre reconnu, le drame ultime en suspens/);
  await arNotes.locator('[data-a1-art-focus="a1-art-back-13-work-cinema"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-13-work-cinema');
  await page.locator('#a1-art-back-13-work-cinema button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-13');
  await arNotes.locator('[data-a1-art-focus="a1-art-agenda"]').first().click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-agenda');
  await arAgenda.locator('[data-a1-art-focus="a1-art-depth-S"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-S');
  const arSup=page.locator('[data-a1-art-supplement="S"]');
  assert.equal(await arSup.locator('[data-a1-art-supplement-unit]').count(),16);
  assert.equal(await arSup.locator('[data-a1-art-supplement-lab]').count(),7);
  assert.equal(await arSup.locator('[data-a1-lds-depth-table]').count(),3);
  assert.match(await arSup.textContent(),/La Conquête du Mexique · développement publié en 1950/);
  await arSup.locator('[data-a1-art-focus="a1-art-back-S-route-history-becoming"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-S-route-history-becoming');
  await page.locator('#a1-art-back-S-route-history-becoming button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-S');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-art-depth] > details,[data-a1-art-supplement] > details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Artaud XII–XIII et supplément / '+width);
    for(const [name,loc] of [['athletisme',arAth],['deux-notes',arNotes],['supplement-mexique',arSup]]){
      await loc.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-'+name+'-'+width+'.png'});
    }
  }

  // V10.387 — navigation transversale Artaud
  await page.evaluate(()=>ldsDepthFocus('work-artaud-theatre','a1-art-agenda'));
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-agenda');
  await arAgenda.locator('[data-a1-art-focus="a1-art-pathways"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-pathways');
  const arPaths=page.locator('#a1-art-pathways');
  assert.equal(await arPaths.locator('[data-a1-art-path]').count(),6);
  await arPaths.locator('[data-a1-art-focus="a1-art-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-network');
  const arNet=page.locator('#a1-art-network');
  assert.equal(await arNet.locator('[data-a1-art-network-dossier]').count(),38);
  assert.equal(await arNet.locator('[data-a1-art-network-group="route-"] [data-a1-art-network-dossier]').count(),10);
  assert.equal(await arNet.locator('[data-a1-art-network-group="interlude-"] [data-a1-art-network-dossier]').count(),5);
  assert.equal(await arNet.locator('[data-a1-art-network-reserve]').count(),2);
  assert.equal(await arNet.locator('[data-a1-art-network-notions] button').count(),80);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('#a1-art-pathways details,#a1-art-network details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement rhizome Artaud / '+width);
    if([390,1280].includes(width)){
      await arPaths.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-parcours-'+width+'.png'});
      await arNet.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-artaud-rhizome-'+width+'.png'});
    }
  }
  await arNet.locator('[data-a1-art-network-dossier="route-time"] button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-locals-route-time');
  const arTime=page.locator('#a1-art-locals-route-time');
  assert.equal(await arTime.locator('[data-a1-art-focus^="a1-art-back-"]').count(),3);
  await arTime.locator('details').evaluate(el=>el.open=true);
  await arTime.locator('[data-a1-art-focus="a1-art-back-12-route-time"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-back-12-route-time');
  await page.locator('#a1-art-back-12-route-time button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-12');
  await arAth.locator('[data-a1-art-term="Durée"]').click();
  const arDuration=page.locator('.glossary-item.open [data-a1-art-gloss-context="12"]');
  await arDuration.waitFor();
  await arDuration.locator('[data-a1-art-focus="a1-art-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-art-depth-12');

  // V10.388 — socle marxien distinct de la lecture deleuzo-guattarienne
  await page.waitForFunction(()=>window.ATLAS1_MARX_STATUS?.stages===12);
  await page.evaluate(()=>go('author-marx'));
  const mxAgenda=page.locator('#a1-marx-agenda');
  await mxAgenda.waitFor();
  assert.match(await mxAgenda.locator('[data-a1-marx-progress]').textContent(),/12\/12 étapes approfondies/);
  assert.equal(await page.locator('[data-a1-marx-depth]').count(),12);
  assert.equal(await page.locator('[data-a1-marx-unit]').count(),173);
  assert.equal(await page.locator('[data-a1-marx-lab]').count(),63);
  assert.equal(await page.locator('[data-a1-marx-depth] [data-a1-lds-depth-table]').count(),22);
  const mxFirst=page.locator([1,2,3,4,5,6].map(i=>'#a1-marx-depth-'+i).join(','));
  assert.equal(await mxFirst.locator('[data-a1-marx-unit]').count(),48);
  assert.equal(await mxFirst.locator('[data-a1-marx-lab]').count(),18);
  assert.equal(await mxFirst.locator('[data-a1-lds-depth-table]').count(),6);
  assert.ok(await page.getByRole('heading',{name:'Capital = corps plein et quasi-cause',exact:true}).isVisible());
  await mxAgenda.locator('[data-a1-marx-focus="a1-marx-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-6');
  const mxRate=page.locator('#a1-marx-depth-6');
  assert.match(await mxRate.textContent(),/50 %/);
  await mxRate.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await mxRate.locator('[data-a1-marx-focus="a1-marx-back-6-work-ao"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-back-6-work-ao');
  await page.locator('#a1-marx-back-6-work-ao button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-6');
  await mxRate.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await mxRate.locator('[data-a1-marx-term="Taux de plus-value"]').click();
  const mxGloss=page.locator('.glossary-item.open [data-a1-marx-gloss-context="6"]');
  await mxGloss.waitFor();
  await mxGloss.locator('[data-a1-marx-focus="a1-marx-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-6');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-marx-depth] details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Marx / '+width);
    if([390,1280].includes(width)){
      await mxAgenda.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-agenda-'+width+'.png'});
      await mxRate.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-taux-'+width+'.png'});
    }
  }

  // V10.389 — suite du Livre I : chapitres X à XXXIII
  await page.evaluate(()=>ldsDepthFocus('author-marx','a1-marx-depth-7'));
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-7');
  const mxDay=page.locator('#a1-marx-depth-7');
  assert.equal(await mxDay.locator('[data-a1-marx-unit]').count(),28);
  assert.match(await mxDay.textContent(),/Plus-value relative/);
  await mxDay.locator('[data-a1-marx-focus="a1-marx-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-8');
  const mxWage=page.locator('#a1-marx-depth-8');
  assert.equal(await mxWage.locator('[data-a1-marx-unit]').count(),15);
  await mxWage.locator('[data-a1-marx-focus="a1-marx-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-9');
  const mxAcc=page.locator('#a1-marx-depth-9');
  assert.equal(await mxAcc.locator('[data-a1-marx-unit]').count(),23);
  assert.match(await mxAcc.textContent(),/Concentration et centralisation/);
  await mxAcc.locator('[data-a1-marx-focus="a1-marx-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-10');
  const mxOrigin=page.locator('#a1-marx-depth-10');
  assert.equal(await mxOrigin.locator('[data-a1-marx-unit]').count(),18);
  assert.match(await mxOrigin.textContent(),/Séparation historique/);
  await mxOrigin.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await mxOrigin.locator('[data-a1-marx-focus="a1-marx-back-10-route-history-becoming"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-back-10-route-history-becoming');
  await page.locator('#a1-marx-back-10-route-history-becoming button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-10');
  await mxOrigin.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await mxOrigin.locator('[data-a1-marx-term="Accumulation primitive"]').click();
  const mxPrimitive=page.locator('.glossary-item.open [data-a1-marx-gloss-context="10"]');
  await mxPrimitive.waitFor();
  await mxPrimitive.locator('[data-a1-marx-focus="a1-marx-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-10');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-marx-depth] details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Marx X–XXXIII / '+width);
    await mxAcc.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-accumulation-'+width+'.png'});
    await mxOrigin.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-accumulation-primitive-'+width+'.png'});
  }


  // V10.390 — sélection Livres II–III, confrontation et harmonisation
  const mxTen=page.locator(Array.from({length:10},(_,i)=>'#a1-marx-depth-'+(i+1)).join(','));
  assert.equal(await mxTen.locator('[data-a1-marx-unit]').count(),132);
  assert.equal(await mxTen.locator('[data-a1-marx-lab]').count(),44);
  assert.equal(await mxTen.locator('[data-a1-lds-depth-table]').count(),16);
  await mxOrigin.locator('[data-a1-marx-focus="a1-marx-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-11');
  const mxCirculation=page.locator('#a1-marx-depth-11');
  assert.equal(await mxCirculation.locator('[data-a1-marx-unit]').count(),21);
  assert.equal(await mxCirculation.locator('[data-a1-marx-lab]').count(),9);
  assert.equal(await mxCirculation.locator('[data-a1-lds-depth-table]').count(),3);
  assert.match(await mxCirculation.textContent(),/I\(v\+p\)=IIc/);
  await mxCirculation.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await mxCirculation.locator('[data-a1-marx-term="Prix de production"]').click();
  const mxPrice=page.locator('.glossary-item.open [data-a1-marx-gloss-context="11"]');
  await mxPrice.waitFor();
  await mxPrice.locator('[data-a1-marx-focus="a1-marx-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-11');
  await mxCirculation.locator('[data-a1-marx-focus="a1-marx-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-12');
  const mxComparison=page.locator('#a1-marx-depth-12');
  assert.equal(await mxComparison.locator('[data-a1-marx-unit]').count(),20);
  assert.equal(await mxComparison.locator('[data-a1-marx-lab]').count(),10);
  assert.equal(await mxComparison.locator('[data-a1-lds-depth-table]').count(),3);
  assert.match(await mxComparison.textContent(),/Plus-value machinique/);
  await mxComparison.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await mxComparison.locator('[data-a1-marx-focus="a1-marx-back-12-work-ao"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-back-12-work-ao');
  const mxAoIndex=page.locator('#a1-marx-locals-work-ao');
  assert.ok(await mxAoIndex.locator('[data-a1-marx-focus^="a1-marx-back-"]').count()>1);
  await mxAoIndex.locator('details').evaluate(el=>el.open=true);
  await mxAoIndex.locator('[data-a1-marx-focus="a1-marx-back-11-work-ao"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-back-11-work-ao');
  await page.locator('#a1-marx-back-11-work-ao button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-depth-11');
  await mxAgenda.locator('[data-a1-marx-focus="a1-marx-paths"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-paths');
  assert.equal(await page.locator('[data-a1-marx-path]').count(),6);
  await mxAgenda.locator('[data-a1-marx-focus="a1-marx-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-marx-network');
  const mxNet=page.locator('#a1-marx-network');
  assert.equal(await mxNet.locator('[data-a1-marx-network-group]').count(),4);
  assert.equal(await mxNet.locator('[data-a1-marx-network-target]').count(),27);
  assert.equal(await mxNet.locator('[data-a1-marx-network-target^="route-"]').count(),10);
  assert.equal(await mxNet.locator('[data-a1-marx-reserve]').count(),4);
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-marx-depth] details, #a1-marx-network details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Marx / II–III et réseau / '+width);
    await mxCirculation.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-circulation-'+width+'.png'});
    await mxComparison.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-confrontation-'+width+'.png'});
    await mxNet.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-marx-reseau-'+width+'.png'});
  }


  // V10.391 — Stoïciens : lecture historique, logique et exprimables
  await page.waitForFunction(()=>window.ATLAS1_STOA_STATUS?.stages===9);
  await page.evaluate(()=>go('author-stoiciens'));
  const stAgenda=page.locator('#a1-stoa-agenda');
  await stAgenda.waitFor();
  assert.match(await stAgenda.locator('[data-a1-stoa-progress]').textContent(),/9\/9 étapes approfondies/);
  assert.equal(await page.locator('[data-a1-stoa-depth]').count(),9);
  assert.equal(await page.locator('[data-a1-stoa-unit]').count(),186);
  assert.equal(await page.locator('[data-a1-stoa-lab]').count(),80);
  assert.equal(await page.locator('[data-a1-stoa-depth] [data-a1-lds-depth-table]').count(),31);
  assert.match(await page.locator('main').textContent(),/Corps \/ incorporels/);
  await stAgenda.locator('[data-a1-stoa-focus="a1-stoa-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-1');
  const stFirst=page.locator('#a1-stoa-depth-1');
  assert.equal(await stFirst.locator('[data-a1-stoa-unit]').count(),14);
  await stFirst.locator('[data-a1-stoa-focus="a1-stoa-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-2');
  const stAssent=page.locator('#a1-stoa-depth-2');
  assert.equal(await stAssent.locator('[data-a1-stoa-unit]').count(),15);
  await stAssent.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stAssent.locator('[data-a1-stoa-term="Assentiment (Stoïciens)"]').click();
  const stGloss=page.locator('.glossary-item.open [data-a1-stoa-gloss-context="2"]');
  await stGloss.waitFor();
  await stGloss.locator('[data-a1-stoa-focus="a1-stoa-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-2');
  await stAssent.locator('[data-a1-stoa-focus="a1-stoa-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-3');
  const stLogic=page.locator('#a1-stoa-depth-3');
  assert.equal(await stLogic.locator('[data-a1-stoa-unit]').count(),20);
  assert.equal(await stLogic.locator('[data-a1-stoa-lab]').count(),10);
  assert.match(await stLogic.textContent(),/Cinq indémontrables/);
  await stLogic.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stLogic.locator('[data-a1-stoa-focus="a1-stoa-back-3-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-3-work-lds');
  const stLdsIndex=page.locator('#a1-stoa-locals-work-lds');
  await stLdsIndex.locator('details').evaluate(el=>el.open=true);
  await stLdsIndex.locator('[data-a1-stoa-focus="a1-stoa-back-1-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-1-work-lds');
  await page.locator('#a1-stoa-back-1-work-lds button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-stoa-depth] details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Stoïciens / '+width);
    if([390,1280].includes(width)){
      await stAgenda.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-agenda-'+width+'.png'});
      await stLogic.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-logique-'+width+'.png'});
    }
  }


  // V10.392 — corps/incorporels, causes, destin et temps.
  const stEarly=page.locator('#a1-stoa-depth-1,#a1-stoa-depth-2,#a1-stoa-depth-3');
  assert.equal(await stEarly.locator('[data-a1-stoa-unit]').count(),49);
  assert.equal(await stEarly.locator('[data-a1-stoa-lab]').count(),22);
  assert.equal(await stEarly.locator('[data-a1-lds-depth-table]').count(),8);
  await stLogic.locator('[data-a1-stoa-focus="a1-stoa-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-4');
  const stPhys=page.locator('#a1-stoa-depth-4');
  assert.equal(await stPhys.locator('[data-a1-stoa-unit]').count(),20);
  assert.match(await stPhys.textContent(),/Les quatre incorporels/);
  await stPhys.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stPhys.locator('[data-a1-stoa-term="Incorporel (Stoïciens)"]').click();
  const stInc=page.locator('.glossary-item.open [data-a1-stoa-gloss-context="4"]');
  await stInc.waitFor();
  await stInc.locator('[data-a1-stoa-focus="a1-stoa-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-4');
  await stPhys.locator('[data-a1-stoa-focus="a1-stoa-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-5');
  const stFate=page.locator('#a1-stoa-depth-5');
  assert.equal(await stFate.locator('[data-a1-stoa-unit]').count(),18);
  assert.match(await stFate.textContent(),/raisonnement paresseux/);
  await stFate.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stFate.locator('[data-a1-stoa-focus="a1-stoa-back-5-author-spinoza"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-5-author-spinoza');
  await page.locator('#a1-stoa-back-5-author-spinoza button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-5');
  await stFate.locator('[data-a1-stoa-focus="a1-stoa-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-6');
  const stTime=page.locator('#a1-stoa-depth-6');
  assert.equal(await stTime.locator('[data-a1-stoa-unit]').count(),16);
  assert.match(await stTime.textContent(),/Chronos et Aiôn/);
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Temps (Stoïciens)']['Stoïciens · physique, causalité et temps']&&GLOSS_CONTEXTS['Aiôn']['Stoïciens / Deleuze · confrontation Atlas']&&GLOSS_CONTEXTS['Lekton (exprimable)']['Stoïciens · lecture historique']));
  await stTime.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stTime.locator('[data-a1-stoa-focus="a1-stoa-back-6-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-6-work-lds');
  const stLdsNext=page.locator('#a1-stoa-locals-work-lds');
  assert.equal(await stLdsNext.locator('[data-a1-stoa-focus^="a1-stoa-back-"]').count(),8);
  await stLdsNext.locator('details').evaluate(el=>el.open=true);
  await stLdsNext.locator('[data-a1-stoa-focus="a1-stoa-back-4-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-4-work-lds');
  await page.locator('#a1-stoa-back-4-work-lds button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-4');
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-stoa-depth] details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Stoïciens / physique-temps / '+width);
    await stPhys.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-physique-'+width+'.png'});
    await stFate.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-destin-'+width+'.png'});
    await stTime.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-temps-'+width+'.png'});
  }


  // V10.393 — Éthique et lectures romaines : distinction des régimes.
  await page.evaluate(()=>ldsDepthFocus('author-stoiciens','a1-stoa-depth-6'));
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-6');
  await stTime.locator('[data-a1-stoa-focus="a1-stoa-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-7');
  const stEth=page.locator('#a1-stoa-depth-7');
  assert.equal(await stEth.locator('[data-a1-stoa-unit]').count(),25);
  assert.equal(await stEth.locator('[data-a1-stoa-lab]').count(),11);
  assert.equal(await stEth.locator('[data-a1-lds-depth-table]').count(),5);
  assert.match(await stEth.textContent(),/Les bons affects/);
  await stEth.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stEth.locator('[data-a1-stoa-term="Apatheia"]').click();
  const stApa=page.locator('.glossary-item.open [data-a1-stoa-gloss-context="7"]');
  await stApa.waitFor();
  await stApa.locator('[data-a1-stoa-focus="a1-stoa-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-7');
  await stEth.locator('[data-a1-stoa-focus="a1-stoa-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-8');
  const stRoman=page.locator('#a1-stoa-depth-8');
  assert.equal(await stRoman.locator('[data-a1-stoa-unit]').count(),28);
  assert.equal(await stRoman.locator('[data-a1-stoa-lab]').count(),11);
  assert.equal(await stRoman.locator('[data-a1-lds-depth-table]').count(),4);
  assert.match(await stRoman.textContent(),/Trois modes d’appropriation/);
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Apatheia']['Stoïciens · éthique et communauté']&&GLOSS_CONTEXTS['Apatheia']['Stoïciens · lectures romaines']&&GLOSS_CONTEXTS['Assentiment (Stoïciens)']['Stoïciens · lecture historique']));
  await stRoman.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stRoman.locator('[data-a1-stoa-focus="a1-stoa-back-8-author-foucault"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-8-author-foucault');
  await page.locator('#a1-stoa-back-8-author-foucault button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-8');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-stoa-depth] details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Stoïciens / éthique-romains / '+width);
    if([390,1280].includes(width)){
      await stEth.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-ethique-'+width+'.png'});
      await stRoman.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-romains-'+width+'.png'});
    }
  }


  // V10.394 : transformation deleuzienne, six dimensions et réseau.
  await page.evaluate(()=>ldsDepthFocus('author-stoiciens','a1-stoa-depth-8'));
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-8');
  await stRoman.locator('[data-a1-stoa-focus="a1-stoa-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-9');
  const stTransform=page.locator('#a1-stoa-depth-9');
  assert.equal(await stTransform.locator('[data-a1-stoa-unit]').count(),30);
  assert.equal(await stTransform.locator('[data-a1-stoa-lab]').count(),12);
  assert.equal(await stTransform.locator('[data-a1-lds-depth-table]').count(),5);
  assert.match(await stTransform.textContent(),/Conditions de l’événement/);
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Quasi-cause']['Stoïciens / Deleuze · confrontation Atlas']&&GLOSS_CONTEXTS['Quasi-cause']['Deleuze · transformations du stoïcisme']&&GLOSS_CONTEXTS['Apatheia']['Stoïciens · lectures romaines']));
  await stTransform.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stTransform.locator('[data-a1-stoa-term="Quasi-cause"]').click();
  const stQuasi=page.locator('.glossary-item.open [data-a1-stoa-gloss-context="9"]');
  await stQuasi.waitFor();
  await stQuasi.locator('[data-a1-stoa-focus="a1-stoa-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-9');
  await stTransform.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await stTransform.locator('[data-a1-stoa-focus="a1-stoa-back-9-work-pli"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-back-9-work-pli');
  await page.locator('#a1-stoa-back-9-work-pli button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-depth-9');
  await stTransform.locator('[data-a1-stoa-focus="a1-stoa-paths"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-paths');
  const stPaths=page.locator('#a1-stoa-paths');
  assert.equal(await stPaths.locator('[data-a1-stoa-path]').count(),6);
  await stPaths.locator('[data-a1-stoa-focus="a1-stoa-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-stoa-network');
  const stNetwork=page.locator('#a1-stoa-network');
  assert.equal(await stNetwork.locator('[data-a1-stoa-network-target]').count(),38);
  assert.equal(await stNetwork.locator('[data-a1-stoa-network-target^="route-"]').count(),10);
  assert.equal(await stNetwork.locator('[data-a1-stoa-network-target^="interlude-"]').count(),7);
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-stoa-depth] details,#a1-stoa-network details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Stoïciens / synthèse / '+width);
    if([390,1280].includes(width)){
      await stTransform.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-deleuze-'+width+'.png'});
      await stNetwork.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-stoa-reseau-'+width+'.png'});
    }
  }


  // V10.395 — Simondon : ontogenèse, métastabilité, transduction et information.
  await page.waitForFunction(()=>window.ATLAS1_SIM_STATUS?.stages===12);
  await page.evaluate(()=>go('author-simondon'));
  const simAgenda=page.locator('#a1-sim-agenda');
  await simAgenda.waitFor();
  assert.match(await simAgenda.locator('[data-a1-sim-progress]').textContent(),/12\/12 étapes travaillées/);
  assert.equal(await page.locator('[data-a1-sim-depth]').count(),12);
  assert.equal(await page.locator('[data-a1-sim-unit]').count(),346);
  assert.equal(await page.locator('[data-a1-sim-lab]').count(),144);
  assert.equal(await page.locator('[data-a1-sim-depth] [data-a1-lds-depth-table]').count(),60);
  assert.match(await page.locator('main').textContent(),/1\. Champ préindividuel et métastable/);
  await simAgenda.locator('[data-a1-sim-focus="a1-sim-depth-1"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-1');
  const simFirst=page.locator('#a1-sim-depth-1');
  assert.equal(await simFirst.locator('[data-a1-sim-unit]').count(),17);
  await simFirst.locator('[data-a1-sim-focus="a1-sim-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-2');
  const simTrans=page.locator('#a1-sim-depth-2');
  assert.equal(await simTrans.locator('[data-a1-sim-unit]').count(),24);
  assert.match(await simTrans.textContent(),/Le déphasage/);
  await simTrans.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simTrans.locator('[data-a1-sim-term="Information (Simondon)"]').click();
  const simGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="2"]');
  await simGloss.waitFor();
  await simGloss.locator('[data-a1-sim-focus="a1-sim-depth-2"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-2');
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Information (Simondon)']['Simondon · ontogenèse et individuation']&&GLOSS_CONTEXTS['Intensité']['Simondon / Deleuze · confrontation Atlas']));
  await simTrans.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simTrans.locator('[data-a1-sim-focus="a1-sim-back-2-work-dr"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-2-work-dr');
  const simIndex=page.locator('#a1-sim-locals-work-dr');
  await simIndex.locator('details').evaluate(el=>el.open=true);
  await simIndex.locator('[data-a1-sim-focus="a1-sim-back-1-work-dr"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-1-work-dr');
  await page.locator('#a1-sim-back-1-work-dr button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-1');
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('[data-a1-sim-depth] details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Simondon / '+width);
    if([390,1280].includes(width)){
      await simAgenda.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-sim-agenda-'+width+'.png'});
      await simTrans.scrollIntoViewIfNeeded();await page.screenshot({path:'nietzsche-sim-transduction-'+width+'.png'});
    }
  }

  // V10.396 : prise de forme et lecture préparatoire du chapitre II.
  await simAgenda.locator('[data-a1-sim-focus="a1-sim-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-3');
  const simMold=page.locator('#a1-sim-depth-3');
  assert.equal(await simMold.locator('[data-a1-sim-unit]').count(),26);
  assert.match(await simMold.locator('[data-a1-sim-coverage]').textContent(),/Section I approfondie/);
  await simMold.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simMold.locator('[data-a1-sim-term="Prise de forme (Simondon)"]').click();
  const physicalGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="3"]');
  await physicalGloss.waitFor();
  await physicalGloss.locator('[data-a1-sim-focus="a1-sim-depth-3"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-3');
  await simMold.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simMold.locator('[data-a1-sim-focus="a1-sim-back-3-work-cc"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-3-work-cc');
  await page.locator('#a1-sim-back-3-work-cc button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-3');
  await simMold.locator('[data-a1-sim-focus="a1-sim-depth-4"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-4');
  const simEnergy=page.locator('#a1-sim-depth-4');
  assert.equal(await simEnergy.locator('[data-a1-sim-unit]').count(),19);
  assert.match(await simEnergy.locator('[data-a1-sim-coverage]').textContent(),/Lecture préparatoire documentée/);
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Intensité']['Simondon / Deleuze · confrontation Atlas']&&GLOSS_CONTEXTS['Intensité']['Simondon / Deleuze · technique et énergie']&&GLOSS_CONTEXTS['Prise de forme (Simondon)']['Simondon · individuation physique']));
  for(const width of [390,1280]){
    await page.setViewportSize({width,height:900});
    await simEnergy.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Simondon / énergie / '+width);
    await simEnergy.scrollIntoViewIfNeeded();
    await page.screenshot({path:'nietzsche-sim-energy-'+width+'.png'});
  }

  // V10.397 : forme et substance, préparation du chapitre vital.
  await simEnergy.locator('[data-a1-sim-focus="a1-sim-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-5');
  const simSubstance=page.locator('#a1-sim-depth-5');
  assert.equal(await simSubstance.locator('[data-a1-sim-unit]').count(),26);
  assert.match(await simSubstance.locator('[data-a1-sim-coverage]').textContent(),/texte continu à collationner/);
  await simSubstance.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simSubstance.locator('[data-a1-sim-term="Réalisme de la relation (Simondon)"]').click();
  const relGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="5"]');
  await relGloss.waitFor();
  await relGloss.locator('[data-a1-sim-focus="a1-sim-depth-5"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-5');
  await simSubstance.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simSubstance.locator('[data-a1-sim-focus="a1-sim-back-5-author-kant"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-5-author-kant');
  await page.locator('#a1-sim-back-5-author-kant button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-5');
  await simSubstance.locator('[data-a1-sim-focus="a1-sim-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-6');
  const simVital=page.locator('#a1-sim-depth-6');
  assert.equal(await simVital.locator('[data-a1-sim-unit]').count(),32);
  assert.match(await simVital.locator('[data-a1-sim-coverage]').textContent(),/lecture préparatoire du chapitre vital/);
  await simVital.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simVital.locator('[data-a1-sim-term="Membrane polarisée (Simondon)"]').click();
  const vitalGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="6"]');
  await vitalGloss.waitFor();
  await vitalGloss.locator('[data-a1-sim-focus="a1-sim-depth-6"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-6');
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Relation constituante (Simondon)']['Simondon · ontogenèse et individuation']&&GLOSS_CONTEXTS['Relation constituante (Simondon)']['Simondon · individuation physique']&&GLOSS_CONTEXTS['Relation constituante (Simondon)']['Simondon · forme et substance']&&GLOSS_CONTEXTS['Membrane polarisée (Simondon)']['Simondon · individuation vitale']));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await simVital.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Simondon / vital / '+width);
    if([390,1280].includes(width)){
      await simSubstance.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-substance-'+width+'.png'});
      await simVital.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-vital-'+width+'.png'});
    }
  }

  // V10.398 : perception, affectivité et émotion.
  await simVital.locator('[data-a1-sim-focus="a1-sim-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-7');
  const simPerception=page.locator('#a1-sim-depth-7');
  assert.equal(await simPerception.locator('[data-a1-sim-unit]').count(),28);
  assert.match(await simPerception.locator('[data-a1-sim-coverage]').textContent(),/Lecture préparatoire des cinq sous-sections/);
  await simPerception.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simPerception.locator('[data-a1-sim-term="Information intensive (Simondon)"]').click();
  const informationGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="7"]');
  await informationGloss.waitFor();
  await informationGloss.locator('[data-a1-sim-focus="a1-sim-depth-7"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-7');
  await simPerception.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simPerception.locator('[data-a1-sim-focus="a1-sim-back-7-work-cinema"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-7-work-cinema');
  await page.locator('#a1-sim-back-7-work-cinema button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-7');
  await simPerception.locator('[data-a1-sim-focus="a1-sim-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-8');
  const simAffect=page.locator('#a1-sim-depth-8');
  assert.equal(await simAffect.locator('[data-a1-sim-unit]').count(),36);
  assert.match(await simAffect.locator('[data-a1-sim-coverage]').textContent(),/Extraits français des p\. 242 et 251 approfondis/);
  await simAffect.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simAffect.locator('[data-a1-sim-term="Subconscience affective (Simondon)"]').click();
  const subGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="8"]');
  await subGloss.waitFor();
  await subGloss.locator('[data-a1-sim-focus="a1-sim-depth-8"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-8');
  await simAffect.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simAffect.locator('[data-a1-sim-focus="a1-sim-back-8-author-freud"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-8-author-freud');
  await page.locator('#a1-sim-back-8-author-freud button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-8');
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Information (Simondon)']['Simondon · ontogenèse et individuation']&&GLOSS_CONTEXTS['Information (Simondon)']['Simondon · individuation perceptive']&&GLOSS_CONTEXTS['Subconscience affective (Simondon)']['Simondon · affectivité et psychisme']&&GLOSS_CONTEXTS['Fluctuatio animi']['Simondon · confrontations perception et affectivité']));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await simAffect.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Simondon / psychisme / '+width);
    if([390,1280].includes(width)){
      await simPerception.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-perception-'+width+'.png'});
      await simAffect.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-affect-'+width+'.png'});
    }
  }

  await simAffect.locator('[data-a1-sim-focus="a1-sim-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-9');
  const simCollective=page.locator('#a1-sim-depth-9');
  assert.equal(await simCollective.locator('[data-a1-sim-unit]').count(),32);
  assert.match(await simCollective.locator('[data-a1-sim-coverage]').textContent(),/Section I : passages sélectionnés/);
  await simCollective.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simCollective.locator('[data-a1-sim-term="Individuation collective (Simondon)"]').click();
  const collectiveGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="9"]');
  await collectiveGloss.waitFor();
  await collectiveGloss.locator('[data-a1-sim-focus="a1-sim-depth-9"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-9');
  await simCollective.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simCollective.locator('[data-a1-sim-focus="a1-sim-back-9-author-marx"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-9-author-marx');
  await page.locator('#a1-sim-back-9-author-marx button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-9');
  await simCollective.locator('[data-a1-sim-focus="a1-sim-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-10');
  const simEthics=page.locator('#a1-sim-depth-10');
  assert.equal(await simEthics.locator('[data-a1-sim-unit]').count(),27);
  assert.match(await simEthics.locator('[data-a1-sim-coverage]').textContent(),/lecture ciblée de la conclusion/);
  await simEthics.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simEthics.locator('[data-a1-sim-term="Allagmatique (Simondon)"]').click();
  const methodGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="10"]');
  await methodGloss.waitFor();
  await methodGloss.locator('[data-a1-sim-focus="a1-sim-depth-10"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-10');
  await simEthics.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simEthics.locator('[data-a1-sim-focus="a1-sim-back-10-author-kant"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-10-author-kant');
  await page.locator('#a1-sim-back-10-author-kant button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-10');
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Individuation collective (Simondon)']['Simondon · individuation collective']&&GLOSS_CONTEXTS['Norme (Simondon)']['Simondon · méthode et éthique']));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('#a1-sim-depth-9 details,#a1-sim-depth-10 details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Simondon / collectif et éthique / '+width);
    if([390,1280].includes(width)){
      await simCollective.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-collective-'+width+'.png'});
      await simEthics.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-ethics-'+width+'.png'});
    }
  }

  await simEthics.locator('[data-a1-sim-focus="a1-sim-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-11');
  const simTechnic=page.locator('#a1-sim-depth-11');
  assert.equal(await simTechnic.locator('[data-a1-sim-unit]').count(),39);
  assert.match(await simTechnic.locator('[data-a1-sim-coverage]').textContent(),/six passages français approfondis/);
  await simTechnic.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simTechnic.locator('[data-a1-sim-term="Concrétisation (Simondon)"]').click();
  const technicalGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="11"]');
  await technicalGloss.waitFor();
  await technicalGloss.locator('[data-a1-sim-focus="a1-sim-depth-11"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-11');
  await simTechnic.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simTechnic.locator('[data-a1-sim-focus="a1-sim-back-11-author-marx"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-11-author-marx');
  await page.locator('#a1-sim-back-11-author-marx button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-11');
  await simTechnic.locator('[data-a1-sim-focus="a1-sim-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-12');
  const simDeleuze=page.locator('#a1-sim-depth-12');
  assert.equal(await simDeleuze.locator('[data-a1-sim-unit]').count(),40);
  assert.match(await simDeleuze.locator('[data-a1-sim-coverage]').textContent(),/Compte rendu de 1966/);
  await simDeleuze.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simDeleuze.locator('[data-a1-sim-term="Problématique objective (Simondon / Deleuze)"]').click();
  const problemGloss=page.locator('.glossary-item.open [data-a1-sim-gloss-context="12"]');
  await problemGloss.waitFor();
  await problemGloss.locator('[data-a1-sim-focus="a1-sim-depth-12"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-12');
  await simDeleuze.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simDeleuze.locator('[data-a1-sim-focus="a1-sim-back-12-work-lds"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-12-work-lds');
  await page.locator('#a1-sim-back-12-work-lds button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-12');
  const simNetwork=page.locator('#a1-sim-network');
  assert.equal(await simNetwork.locator('.relation-card').count(),4);
  await simDeleuze.locator('[data-a1-sim-focus="a1-sim-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-network');
  await simNetwork.locator('[data-a1-sim-focus="a1-sim-agenda"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-agenda');
  await simAgenda.locator('[data-a1-sim-focus="a1-sim-network"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-network');
  await simNetwork.locator('details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
  await simNetwork.locator('[data-a1-sim-focus="a1-sim-back-12-work-bacon"]').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-back-12-work-bacon');
  await page.locator('#a1-sim-back-12-work-bacon button').click();
  await page.waitForFunction(()=>document.activeElement?.id==='a1-sim-depth-12');
  assert.ok(await page.evaluate(()=>GLOSS_CONTEXTS['Milieu associé (Simondon)']['Simondon · objets et culture techniques']&&GLOSS_CONTEXTS['Problématique objective (Simondon / Deleuze)']['Simondon / Deleuze · transformations et écarts']));
  for(const width of [320,390,844,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator('#a1-sim-depth-11 details,#a1-sim-depth-12 details,#a1-sim-network details').evaluateAll(nodes=>nodes.forEach(el=>el.open=true));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Débordement Simondon / technique et synthèse / '+width);
    const simTableAudit=await page.evaluate(()=>{
      const tbl=document.querySelector('#a1-sim-agenda .a1sim-responsive');
      const wrap=tbl.querySelector('.lds-depth-table-scroll');
      const cell=tbl.querySelector('tbody tr td:last-child');
      const label=cell.querySelector('.a1sim-cell-label');
      const row=cell.closest('tr');
      const bounds=cell.getBoundingClientRect(),rowBounds=row.getBoundingClientRect();
      return {display:getComputedStyle(label).display,scroll:wrap.scrollWidth,client:wrap.clientWidth,within:bounds.left>=rowBounds.left-1&&bounds.right<=rowBounds.right+1,visible:label.textContent==='État'};
    });
    if(width<=640){assert.equal(simTableAudit.display,'block');assert.ok(simTableAudit.scroll<=simTableAudit.client+2&&simTableAudit.within&&simTableAudit.visible,JSON.stringify(simTableAudit));}
    else assert.equal(simTableAudit.display,'none');
    if([390,1280].includes(width)){
      await simAgenda.locator('.a1sim-responsive').scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-table-'+width+'.png'});
      await simTechnic.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-technic-'+width+'.png'});
      await simDeleuze.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-deleuze-'+width+'.png'});
      await simNetwork.scrollIntoViewIfNeeded();
      await page.screenshot({path:'nietzsche-sim-network-'+width+'.png'});
    }
  }

  await page.setViewportSize({width:1280,height:900});
  await page.evaluate(()=>go('atlas3'));
  await page.locator('.a3r-wrap h1').first().waitFor();
  assert.equal(await page.locator('.a1matrix-card').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Atlas 1 : 23 cartes-mères, 4 largeurs, 10 développements Nietzsche, 9 routes, 8 raccords auteurs, 3 interludes, régimes du glossaire et navigation Atlas 3 OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
