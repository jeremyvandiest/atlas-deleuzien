/* ATLAS V10.17 — lecteur éditorial Atlas 3 et passerelle pilote.
 * Greffe après atlas-hub.js : aucune mutation des corpus Atlas 1/2.
 */
(function () {
  'use strict';
  const data = window.ATLAS3_PUBLICATION;
  const salonEdition=window.ATLAS3_SALON_V2||{scenes:[]};
  const sourceAudit=window.ATLAS3_SOURCE_AUDIT_V14||{chapters:{}};
  if (!data || !Array.isArray(data.chapters) || typeof PAGE_HANDLERS === "undefined") {
    console.error('Atlas 3 : prépublication ou navigation indisponible.');
    return;
  }
  const chapterMap = Object.fromEntries(data.chapters.map(c => [c.id, c]));
  const guide = window.ATLAS3_GUIDE_V12 || {chapters:{},routes:[],thesis:'',limitations:'',difference:''};
  const critical=window.ATLAS3_CRITICAL_V13||{chapters:{}};
  const doorMap = Object.fromEntries(data.salon.doors.map(d => [d.id, d]));
  const e = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const chapterPath = id => 'atlas3/' + id;
  const doorPath = id => 'atlas3/salon/' + id;
  const parcoursPath = id => 'atlas3/parcours/' + id;
  const section = (title, body, cls='') => `<section class="a3r-block ${cls}"><h2>${e(title)}</h2>${body}</section>`;
  const btn = (path, label, cls='') => `<button type="button" class="a3r-link ${cls}" onclick="go('${path}')">${e(label)}</button>`;
  const crumb = (extra='') => `<nav class="a3r-crumb" aria-label="Navigation Atlas 3">${btn('atlas3','Accueil d’Atlas 3')}${extra ? `<span>${e(extra)}</span>` : ''}</nav>`;
  const note = ''; // Les numéros de version et mentions internes restent hors du lecteur.
  const C = name => data.chapters.find(c => c.id === name);

  // Les noms de notes internes dans les bibliographies ne sont pas des URL publiques.
  // Corriger les anciens faux liens sans toucher au texte ni à la provenance.
  function verifiedAtlas3Sources(input){
    return String(input||'').replace(/<a\b[^>]*href=["']http:\/\/Atlas3_([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,(_,filename,label)=>{
      const chapter=filename.match(/^Chapitre_(\d\d)_/i);
      if(chapter){
        const id='chapitre-'+chapter[1];
        if(chapterMap[id])return `<button type="button" class="a3r-source-internal" onclick="go('atlas3/${id}')">${e(label)} · lire dans Atlas 3</button>`;
      }
      if(/^Le_Salon_des_possibles_/i.test(filename))return `<button type="button" class="a3r-source-internal" onclick="go('atlas3/salon')">${e(label)} · ouvrir le Salon</button>`;
      return `<span class="a3r-source-unpublished" title="Document de travail cité, non publié dans l'application">${e(label)} <small>— archive de travail non accessible ici</small></span>`;
    });
  }


  /* V1.5 : supplément de situations et de formes ; aucun changement au corpus source. */
  function edition15(){return window.ATLAS3_V15||null;}

  /* Exercices originaux : expérience située, regard critique et transposition dans la vie ordinaire.
     Aucun exercice ne constitue une méthode clinique ni une consigne de performance. */
  const lifePractices={
  "chapitre-01": {
    "title": "Distinguer une sensation d'une interprétation",
    "essai": "En arrivant dans un lieu familier ou nouveau, prenez quelques instants pour relever trois faits perceptibles : une lumière, un bruit, un appui, une température. Formulez séparément l'impression générale qui vous vient. Si c'est possible, modifiez un seul élément matériel, par exemple votre place.",
    "observer": "Qu'avez-vous réellement perçu ? Qu'aviez-vous déjà supposé ? L'impression a-t-elle changé après ce petit déplacement ?",
    "transposer": "Utile lorsque vous prenez rapidement un endroit, une ambiance ou une personne pour « accueillant » ou « hostile ». Il ne s'agit pas de mépriser une intuition, mais d'en distinguer les indices."
  },
  "chapitre-02": {
    "title": "Varier un geste, puis revenir à l'action",
    "essai": "Choisissez un geste ordinaire sans enjeu de sécurité, par exemple déplacer un livre léger sur une table. Faites-le comme d'habitude. Essayez ensuite un petit changement : regarder l'objet avant ou après le début du mouvement, ou introduire une pause. Revenez à votre manière habituelle. Arrêtez si cela devient inconfortable. Dans un échange ordinaire, laissez ensuite l'attention revenir aux paroles de l'autre, sans surveiller votre corps.",
    "observer": "Avez-vous découvert une autre manière de faire ? Le geste habituel vous paraît-il différent ? Rien n'a besoin de changer. Dans la conversation, qu'est-ce que votre interlocuteur vous a réellement appris ?",
    "transposer": "Préparer et varier un geste n'est pas la même chose que l'accomplir lorsqu'une situation le demande. Cette exploration originale permet de distinguer les deux."
  },
  "chapitre-03": {
    "title": "Recevoir une impression, puis choisir d'en parler ou non",
    "essai": "Écoutez un court passage musical ou remarquez un détail de votre environnement, sans rechercher une expérience particulière. Reprenez votre activité. Si vous souhaitez y revenir, situez un instant précis et notez ce que vous aviez remarqué. Une seconde écoute est une nouvelle expérience, pas une preuve de la première.",
    "observer": "Qu'est-ce qui appartient à votre observation, à votre souvenir et à votre interprétation actuelle ? Une seule phrase peut suffire ; vous pouvez aussi ne rien écrire.",
    "transposer": "Pour un carnet de lecture, une répétition ou une conversation : une description située est différente d'un jugement général. Il ne s'agit pas d'un entretien d'explicitation professionnel."
  },
  "chapitre-04": {
    "title": "Observer ses rôles sans chercher un « vrai moi »",
    "essai": "Choisissez une information banale que vous pourriez communiquer à un ami, à un collègue ou à un inconnu. Imaginez ou formulez deux manières de la dire selon le destinataire, sans changer les faits.",
    "observer": "Quels mots, gestes ou niveaux de précision se déplacent avec la relation ? Qu'est-ce qui reste constant ?",
    "transposer": "Dans la vie quotidienne, changer de registre ne signifie pas forcément se trahir. La question est plutôt de comprendre ce que chaque situation demande et ce qu'elle vous permet."
  },
  "chapitre-05": {
    "title": "Rendre visible un automatisme",
    "essai": "Choisissez une habitude sans conséquence importante — votre place à table, l'ordre d'une petite tâche, votre chemin dans une pièce — et faites-la autrement une seule fois. Ne cherchez pas à transformer toute votre routine.",
    "observer": "À quel moment êtes-vous revenu spontanément vers l'ancienne façon de faire ? Était-ce une commodité, une contrainte réelle ou une préférence ?",
    "transposer": "Quand une réaction paraît « être vous », observer ses circonstances permet parfois de distinguer une habitude utile d'une possibilité de choix."
  },
  "chapitre-06": {
    "title": "Choisir lorsque le temps est limité",
    "essai": "Devant un créneau réellement court et trois tâches possibles, décidez laquelle mérite ce temps et lesquelles peuvent attendre. Prenez votre décision sans chercher ensuite à justifier chacune des options écartées.",
    "observer": "Qu'est-ce que la limite a rendu plus clair ? A-t-elle changé l'importance de la tâche ou seulement l'urgence ressentie ?",
    "transposer": "La conscience d'une limite peut éclairer des priorités personnelles ; elle ne commande pas d'optimiser chaque minute."
  },
  "chapitre-07": {
    "title": "Accueillir un souvenir qui vient de lui-même",
    "essai": "Si une odeur, une musique ou un lieu fait surgir spontanément un souvenir ordinaire, remarquez quel détail du présent l'a appelé. Vous pouvez le noter en quelques mots, puis revenir à ce que vous faisiez. Inutile de chercher volontairement un souvenir.",
    "observer": "Qu'est-ce qui appartient à la sensation présente, et qu'est-ce que la mémoire ajoute ? Le souvenir s'est-il imposé ou n'est-il pas venu ?",
    "transposer": "Permet d'observer les liens entre expérience et mémoire sans faire de la reviviscence émotionnelle un exercice ni une obligation."
  },
  "chapitre-08": {
    "title": "Distinguer les faits du récit que l'on en fait",
    "essai": "Reprenez un événement mineur de la journée : une attente, un objet égaré, un retard. Écrivez une phrase décrivant ce qui s'est passé, puis une phrase décrivant ce que cela a signifié pour vous. Imaginez enfin ce qu'un autre participant aurait pu remarquer.",
    "observer": "Quels éléments sont communs aux versions, et quels éléments dépendent du point de vue ? Avez-vous confondu une hypothèse sur l'autre avec son expérience réelle ?",
    "transposer": "À utiliser pour relire un malentendu léger sans prétendre connaître à l'avance les intentions d'autrui."
  },
  "chapitre-09": {
    "title": "Donner une forme concrète à l'imaginaire",
    "essai": "Prenez un objet ordinaire et imaginez, le temps d'un geste, qu'il est particulièrement fragile ou lourd, sans modifier l'objet lui-même. Portez-le de deux manières et observez les choix de mouvement, de rythme et de distance.",
    "observer": "Qu'est-ce qui a changé dans l'action grâce à cette hypothèse ? Qu'est-ce qui n'a pas changé dans la réalité de l'objet ?",
    "transposer": "L'imagination peut élargir les manières d'agir ou de créer sans que l'on doive attribuer un sens psychologique caché à chaque geste."
  },
  "chapitre-10": {
    "title": "Partir d'une action plutôt que fabriquer un état",
    "essai": "Dans une situation simple, formulez ce que vous voulez faire concrètement : demander une précision, transmettre une information, proposer un horaire. Distinguez cette action d'un état que vous aimeriez ressentir, comme « être à l'aise » ou « avoir confiance ».",
    "observer": "Que s'est-il passé lorsque vous avez agi ? La réponse de l'autre a-t-elle déplacé votre objectif ? L'émotion a-t-elle changé ou non ?",
    "transposer": "Dans les interactions, comme sur scène, les actes peuvent être travaillés directement ; le sentiment qui les accompagne ne se commande pas."
  },
  "chapitre-11": {
    "title": "Entendre ce que la formulation transforme",
    "essai": "Prononcez à voix basse « On a encore le temps » en marquant d'abord une pause après « encore », puis en laissant la phrase couler. Imaginez dans quel contexte l'une ou l'autre version pourrait retenir, rassurer ou reporter une décision.",
    "observer": "Qu'est-ce qui change avec l'accent, la durée et l'adresse ? Quels effets restent seulement supposés tant qu'un autre n'a pas répondu ?",
    "transposer": "Avant une conversation délicate, explorer plusieurs formulations peut aider à choisir une parole plus juste sans prétendre contrôler son effet."
  },
  "chapitre-12": {
    "title": "Inventer à partir d'une contrainte réelle",
    "essai": "Choisissez un petit problème quotidien qui admet plusieurs solutions : une activité à organiser avec peu de temps ou un espace limité. Fixez les contraintes effectives, puis imaginez deux façons de procéder sans supprimer ces contraintes.",
    "observer": "Quelle possibilité n'apparaissait pas tant que vous cherchiez une solution idéale ? Quel obstacle reste réel ?",
    "transposer": "L'improvisation ne signifie pas agir au hasard : elle consiste à répondre avec les moyens et les partenaires présents."
  },
  "chapitre-13": {
    "title": "Faire place à une réponse inattendue",
    "essai": "Dans une conversation ordinaire, posez une question ouverte dont vous n'avez pas décidé la réponse à l'avance. Écoutez sans ramener immédiatement ce qui est dit à votre propre exemple ; laissez à l'autre le choix de ne pas développer.",
    "observer": "Qu'avez-vous appris que vous ne pouviez pas prévoir ? À quel moment vouliez-vous reprendre la direction de l'échange ?",
    "transposer": "La rencontre suppose une différence irréductible entre deux personnes ; elle n'exige ni dévoilement intime ni accord."
  },
  "chapitre-14": {
    "title": "Écouter et poser une limite",
    "essai": "Représentez-vous une demande quotidienne à laquelle vous ne pouvez pas répondre favorablement. Formulez un refus bref et courtois, puis une alternative éventuelle si vous souhaitez réellement en proposer une. Il peut s'agir d'une répétition solitaire.",
    "observer": "Le refus devient-il moins clair lorsque vous cherchez à vous justifier longuement ? Qui supporte le coût du refus dans la situation envisagée ?",
    "transposer": "Comprendre une demande ne crée pas l'obligation d'y consentir. Le rapport d'autorité et les conséquences concrètes comptent dans la manière de répondre."
  },
  "chapitre-15": {
    "title": "Construire quelque chose sans effacer l'autre",
    "essai": "Dans une petite décision partagée — organiser un repas, une sortie ou une activité — partez d'une proposition d'autrui et ajoutez une contribution qui la transforme sans l'annuler. Si l'idée ne vous convient pas, dites clairement où se situe le désaccord.",
    "observer": "Qu'est-ce qui a véritablement été inventé ensemble ? Quels choix appartiennent encore à chacun ?",
    "transposer": "Créer à plusieurs n'oblige pas à fusionner les intentions. Un accord vivant peut aussi conserver des écarts."
  }
};
  function lifePracticeForChapter(id){
    const x=lifePractices[id];if(!x)return '';
    return '<section class="a3r-v16-practice" aria-label="Expérimenter dans la vie quotidienne">'+
      '<div class="a3r-eyebrow">4 · ESSAYER DANS SA VIE</div><h3>'+e(x.title)+'</h3>'+
      '<p class="a3r-v16-practice-step"><strong>Une expérience possible</strong>'+e(x.essai)+'</p>'+
      '<p class="a3r-v16-practice-step"><strong>À observer</strong>'+e(x.observer)+'</p>'+
      '<p class="a3r-v16-practice-step"><strong>Ce que cela peut éclairer</strong>'+e(x.transposer)+'</p>'+
      '<p class="a3r-v16-practice-foot">Proposition facultative : observer ce qui arrive suffit ; aucun résultat n’est attendu.</p>'+
      '</section>';
  }


  // V10.62 : pratique située dans les territoires IV et V.
  function practiceCompass(id){
    const x=edition15()?.chapters?.[id]?.practice;
    if(!x)return '';
    const rows=x.rows.map(([problem,resource,sectionId,formId])=>
      '<li><p><strong>'+e(problem)+'</strong><br>'+e(resource)+'</p><div class="a3r-mini-links"><button type="button" class="a3r-link" onclick="Atlas3Reader.jumpToSection(\''+e(sectionId)+'\')">Essayer cette piste</button>'+(formId?btn(formId.startsWith('approche/')?'atlas3/'+formId:'atlas3/forme/'+formId,'Approfondir'):'')+'</div></li>'
    ).join('');
    return '<section class="a3r-v15-field" aria-label="Atelier pratique"><div class="a3r-eyebrow">PASSER À LA PRATIQUE</div><h2>'+e(x.title)+'</h2><p><strong>'+e(x.scene)+'</strong> · '+e(x.duration)+' · seul par écrit ou à plusieurs</p>'+
      '<button type="button" class="a3r-link a3r-action" onclick="Atlas3Reader.jumpToSection(\''+e(x.section)+'\')">Ouvrir la scène</button><ol>'+x.steps.map(step=>'<li>'+e(step)+'</li>').join('')+'</ol>'+
      '<details class="a3r-v15-depth"><summary>Choisir une piste selon la difficulté rencontrée</summary><p>Une seule variation par essai ; aucune piste n’est obligatoire.</p><ul>'+rows+'</ul></details><p>'+e(x.retour)+'</p></section>';
  }
  function chapterSupplement(id){
    const ed=edition15(),x=ed&&ed.chapters&&ed.chapters[id];if(!x)return '';
    const sources=(x.sources||[]).map(id=>ed.bibliography.find(b=>b.id===id)).filter(Boolean).map(s=>
      '<li><a href="'+e(s.url)+'" target="_blank" rel="noopener noreferrer">'+e(s.title)+'</a><p>'+e(s.detail)+'</p><small>'+e(s.status)+'</small></li>'
    ).join('');
    return '<section class="a3r-v15-field a3r-levels" aria-label="Entrer progressivement dans ce chapitre"><div class="a3r-eyebrow">REPÈRES POUR LA LECTURE</div>'+
      '<h2>'+e(x.title)+'</h2>'+
      '<div class="a3r-v15-step a3r-discovery"><h3>1 · Découvrir : une situation concrète</h3><p>'+e(x.situation)+'</p><p class="a3r-v15-watch"><strong>La question :</strong> '+e(x.question)+'</p></div>'+
      '<details class="a3r-v15-depth" open><summary>2 · Comprendre ce qui change</summary><p>'+e(x.variation)+'</p><p><strong>Revenir à la scène :</strong> '+e(x.retour)+'</p></details>'+
      '<details class="a3r-v15-depth"><summary>3 · Approfondir la forme et les limites</summary><p>'+e(x.forme)+'</p><p><strong>Contre-épreuve :</strong> '+e(x.contrepreuve)+'</p>'+
      '<div class="a3r-v15-sources"><strong>Repères documentaires (statuts distincts)</strong><ul>'+sources+'</ul></div></details>'+
      lifePracticeForChapter(id)+formsForChapter(id)+approachesForChapter(id)+'</section>';
  }
  function doorSupplement(id){
    const ed=edition15(),x=ed&&ed.scenes&&ed.scenes[id];if(!x)return '';
    const acts=x.partitions.map((p,i)=>
      '<details class="a3r-v15-partition"'+(i===0?' open':'')+'><summary><span class="a3r-section-count">'+String(i+1).padStart(2,'0')+'</span>'+e(p.title)+'</summary>'+
      '<p>'+e(p.instruction)+'</p><p class="a3r-v15-watch"><strong>À regarder :</strong> '+e(p.regarder)+'</p></details>'
    ).join('');
    return '<section class="a3r-v15-field a3r-v15-salon" aria-label="Partitions facultatives"><div class="a3r-eyebrow">TROIS VARIATIONS DE JEU</div>'+
      '<h2>Agir, réagir, composer</h2><p class="a3r-v15-lead">'+e(x.question)+'</p>'+acts+
      '<p class="a3r-v15-guard"><strong>Limite :</strong> '+e(x.guard)+'</p><p class="a3r-v15-lead">Ces trois partitions sont des créations pédagogiques d’Atlas 3. Elles offrent plusieurs façons de lire, d’observer ou de jouer cette scène.</p>'+(id==='salon-01'&&gendlinApproach()?.partitions?.length?'<div class="a3r-mini-links">'+btn('atlas3/approche/gendlin','Prolongement · La lettre et les trois genèses')+'</div>':'')+'</section>';
  }
  function enquiriesIndex(){
    const ed=edition15();if(!ed)return '';
    const parcours=guide.routes.map(r=>'<li>'+btn(parcoursPath(r.id),r.title)+'</li>').join('');
    const enquete=ed.enquiries.map(x=>'<li>'+btn('atlas3/enquete/'+x.id,x.title)+'</li>').join('');
    return '<details class="a3r-v15-library a3r-pathways"><summary>Explorer par une question · parcours et enquêtes</summary>'+
      '<p>Les parcours relient une scène à plusieurs chapitres. Les enquêtes interrogent des problèmes de jeu et la circulation entre expérience vécue et création, sans fusionner les traditions.</p>'+
      '<div class="a3r-pathway-groups"><section><h3>Quatre parcours de situations</h3><ul>'+parcours+'</ul></section>'+
      '<section><h3>'+ed.enquiries.length+' enquêtes pour approfondir</h3><ul>'+enquete+'</ul></section></div></details>';
  }

  function approachesForChapter(id){
    const ed=edition15();if(!ed?.approaches)return '';
    const relevant=ed.approaches.filter(x=>(x.related||[]).includes(id));
    if(!relevant.length)return '';
    return '<nav class="a3r-v15-form-links" aria-label="Approches sensibles, philosophiques et cliniques"><strong>Approches complémentaires</strong><div>'+
      relevant.map(x=>btn('atlas3/approche/'+x.id,x.title)).join('')+'</div></nav>';
  }
  const foundationIds=["ansa","gendlin","winnicott","jung","jodorowsky"];
  function approachesIndex(){
    const ed=edition15();if(!ed?.approaches)return '';
    const card=x=>'<button type="button" class="a3r-approach-choice" onclick="go(\'atlas3/approche/'+x.id+'\')"><strong>'+e(x.title)+'</strong><small>'+e(x.domain)+'</small><span>'+e(x.question)+'</span></button>';
    const core=foundationIds.map(id=>ed.approaches.find(x=>x.id===id)).filter(Boolean);
    const others=ed.approaches.filter(x=>!foundationIds.includes(x.id));
    return '<section class="a3r-approaches-index"><h2>Cinq fondations du sentir</h2><p>Accueillir ce qui advient, préciser une expérience, devenir capable de jouer, élaborer des images et inventer des actes. Cinq recherches distinctes, sans méthode unique.</p><div class="a3r-v15-form-grid">'+core.map(card).join('')+'</div><details class="a3r-v15-library"><summary>Autres approches · '+others.length+' dossiers</summary><p>Dialogue, apprentissage somatique et modèles cliniques : des éclairages complémentaires, non des étapes à suivre.</p><div class="a3r-v15-form-grid">'+others.map(card).join('')+'</div></details></section>';
  }

  function approachPage(id){
    const ed=edition15(),x=ed?.approaches?.find(z=>z.id===id);if(!x)return missing();
    const termCard=t=>'<details class="a3r-v15-term"><summary>'+e(t.term)+'</summary><p>'+e(t.definition)+'</p></details>';
    const categories=[...new Set((x.terms||[]).map(t=>t.category).filter(Boolean))];
    const terms=categories.length?categories.map(category=>'<section><h4>'+e(category)+'</h4>'+(x.terms||[]).filter(t=>t.category===category).map(termCard).join('')+'</section>').join('')+(x.terms||[]).filter(t=>!t.category).map(termCard).join(''):(x.terms||[]).map(termCard).join('');
    const sources=(x.links||[]).map(t=>'<li><a href="'+e(t.url)+'" target="_blank" rel="noopener noreferrer">'+e(t.label)+'</a><small>'+e(t.kind)+'</small></li>').join('');
    const passages=(x.related||[]).map(id=>ed.chapters[id]?
      btn('atlas3/'+id,'Chapitre '+id.slice(-2)+' · '+ed.chapters[id].title):'').join('');
    const scenes=(x.scenes||[]).map(id=>doorMap[id]?btn('atlas3/salon/'+id,doorMap[id].title):'').join('');
    const content='<div class="a3r-wrap">'+crumb('Approche du sentir')+
      '<header class="a3r-hero"><div class="a3r-eyebrow">APPROCHES DU SENTIR</div><h1>'+e(x.title)+'</h1><p>'+e(x.domain)+'</p></header>'+
      '<article class="a3r-v15-field a3r-levels"><div class="a3r-v15-step a3r-discovery"><h3>1 · Découvrir</h3><p>'+e(x.intro)+'</p><p><strong>Question :</strong> '+e(x.question)+'</p></div>'+
      '<details class="a3r-v15-depth" open><summary>2 · Comprendre l’apport de cette approche</summary><p>'+e(x.principle)+'</p><h3>Une situation pour en éprouver la portée</h3><p>'+e(x.example)+'</p></details>'+
      '<details class="a3r-v15-depth"><summary>3 · Approfondir : concepts, contradictions et limites</summary><p>'+e(x.counter)+'</p><p><strong>Limite :</strong> '+e(x.boundary)+'</p>'+
      (terms&&!window.ATLAS3_FONDATIONS?.docs?.[id]?'<h3>Notions à déplier</h3><div class="a3r-v15-term-list">'+terms+'</div>':'')+
      '<div class="a3r-v15-sources"><h3>Sources et statuts</h3><p>'+e(x.source)+'</p><ul>'+sources+'</ul></div></details></article>'+
      editorialExpansion(id)+
      (['ansa','gendlin','winnicott','jung','jodorowsky'].includes(id)?'<section class="a3r-v15-related"><h2>De l’image à l’œuvre</h2>'+btn(eidPath,'Explorer l’eidogonie')+'</section>':'')+
      '<section class="a3r-v15-related"><h2>Revenir à des situations, pas à des étiquettes</h2><div class="a3r-mini-links">'+passages+scenes+(['gendlin','winnicott','ansa','feldenkrais'].includes(id)?btn('atlas3/enquete/e01','Enquête E01 · Sentir, jouer, créer'):'')+'</div></section>'+
      btn('atlas3','Revenir au Théâtre du sentir')+'</div>';
    return shell(content,{title:'Atlas 3 · '+x.title,sub:'Dossier critique'});
  }

  const theatreCore=["stanislavski","mchekhov","meisner","lecoq"];
  const theatreExtra=["brook","strasberg","brecht","spolin","johnstone","viewpoints","grotowski","boal"];
  const theatreWriters=["moliere","racine","shakespeare","tchekhov","koltes","beckett"];
  function formsIndex(){
    const ed=edition15();if(!ed||!Array.isArray(ed.forms))return '';
    const cards=ids=>ids.map(id=>ed.forms.find(x=>x.id===id)).filter(Boolean).map(x=>'<div class="a3r-v15-form-card"><strong>'+e(x.title)+'</strong><p>'+e(x.problem)+'</p>'+btn('atlas3/forme/'+x.id,'Lire ce dossier')+'</div>').join('');
    return '<section class="a3r-approaches-index"><h2>Les moyens du jeu et de la composition</h2><p>Quatre écoles constituent le noyau : action, imagination, écoute et mouvement.</p>'+btn('atlas3/ecoles','Comparer les quatre écoles','a3r-action')+'<div class="a3r-v15-form-grid">'+cards(theatreCore)+'</div><details class="a3r-v15-library"><summary>Approches complémentaires · '+theatreExtra.length+' dossiers</summary><p>Espace, mémoire affective, improvisation, rapport au public et conditions sociales de l’action.</p><div class="a3r-v15-form-grid">'+cards(theatreExtra)+'</div></details><details class="a3r-v15-library"><summary>Dramaturgies et écritures · '+theatreWriters.length+' dossiers</summary><p>Le texte, la prosodie, le silence, le comique et la durée possèdent leurs propres contraintes de composition.</p><div class="a3r-v15-form-grid">'+cards(theatreWriters)+'</div></details></section>';
  }

  function formsForChapter(id){
    const ed=edition15();if(!ed||!ed.forms)return '';
    const forms=ed.forms.filter(x=>x.related.includes(id));if(!forms.length)return '';
    return '<nav class="a3r-v15-form-links" aria-label="Formes associées à cette question"><strong>Formes pour approfondir</strong><div>'+
      forms.map(x=>btn('atlas3/forme/'+x.id,x.title)).join('')+'</div></nav>';
  }

  // Atlas 3 · Jung : les cartes visuelles sont dérivées des deux dossiers Markdown.
  // Les libellés renvoient au lexique unique ; aucun contenu de définition dupliqué.
  const JUNG_VISUAL_CARDS=[{"n":1,"title":"Architecture de la psyché","nodes":{"P":"Psyché : champ total des processus","C":"Conscience","I":"Inconscient","M":"Moi : centre de la conscience","IP":"Inconscient personnel","IC":"Inconscient collectif : hypothèse jungienne","S":"Soi : totalité et principe d'organisation"},"edges":[{"a":"P","b":"C","kind":"line","dash":false,"label":""},{"a":"P","b":"I","kind":"line","dash":false,"label":""},{"a":"C","b":"M","kind":"line","dash":false,"label":""},{"a":"I","b":"IP","kind":"line","dash":false,"label":""},{"a":"I","b":"IC","kind":"line","dash":false,"label":""},{"a":"S","b":"M","kind":"arrow","dash":true,"label":"englobe, excède le moi"},{"a":"S","b":"P","kind":"arrow","dash":true,"label":"désigne la totalité"},{"a":"C","b":"I","kind":"both","dash":false,"label":""}],"levels":[["S"],["P"],["C","I"],["M","IP","IC"]],"note":"Le moi n'est pas le Soi ; le Soi n'est pas un compartiment supplémentaire de l'inconscient. La liaison conscience/inconscient représente leur rapport dynamique, non un accès complet et volontaire. Les deux distinctions de l'inconscient ne sont pas des frontières étanches.","source":"dossier 01, III et IX ; Aïon, chap. I–II [J2]. Notices : moi, conscience, inconscient personnel, inconscient collectif, Soi. La persona et l'ombre font l'objet d'une carte distincte plutôt que d'être assignées à un emplacement anatomique.","terms":["Psyché","Conscience","Moi","Inconscient personnel","Inconscient collectif","Soi"]},{"n":2,"title":"Individuation : deux identifications à distinguer","nodes":{"A":"Persona : adaptation sociale","B":"Moi conscient","C":"Figures et contenus intérieurs","D":"Différenciation","E":"Rapport plus conscient aux rôles et aux contenus","F":"Singularité dans la vie concrète et collective"},"edges":[{"a":"A","b":"B","kind":"arrow","dash":false,"label":"risque : se réduire à son rôle"},{"a":"C","b":"B","kind":"arrow","dash":false,"label":"risque : se prendre pour une figure"},{"a":"B","b":"D","kind":"arrow","dash":false,"label":""},{"a":"D","b":"E","kind":"arrow","dash":false,"label":""},{"a":"E","b":"F","kind":"arrow","dash":false,"label":""},{"a":"F","b":"D","kind":"arrow","dash":true,"label":"processus ouvert, non acquis définitif"}],"levels":[["A","C"],["B"],["D"],["E"],["F"]],"note":"Une persona est aussi une fonction utile. Reconnaître un contenu intérieur ne signifie ni lui obéir ni devoir le jouer. L'individuation ne se confond pas avec l'individualisme. Le schéma synthétise deux risques, non des étapes obligatoires ou une promesse de transformation.","source":"dossier 01, V–VI, VIII–XI ; CW 7 §§ 245–247, 266–267, 296–406 [J1/J1s], Aïon [J2]. Exemple Atlas : une régisseuse peut conserver sa compétence professionnelle sans être tenue de jouer le même rôle dans toutes ses relations.","terms":["Persona","Identification","Individuation","Différenciation","Personnalité mana"]},{"n":3,"title":"Types psychologiques : fonctions et attitudes","nodes":{"F":"Quatre fonctions","J":"Jugement : dites rationnelles","P":"Perception : dites irrationnelles","PE":"Pensée : articuler des concepts","SE":"Sentiment : apprécier une valeur","SA":"Sensation : percevoir le présent","IN":"Intuition : appréhender des possibilités","A":"Deux attitudes","IO":"Introversion : orientation vers le sujet","EX":"Extraversion : orientation vers l'objet","X":"Croisement : huit portraits théoriques"},"edges":[{"a":"F","b":"J","kind":"line","dash":false,"label":""},{"a":"F","b":"P","kind":"line","dash":false,"label":""},{"a":"J","b":"PE","kind":"line","dash":false,"label":""},{"a":"J","b":"SE","kind":"line","dash":false,"label":""},{"a":"P","b":"SA","kind":"line","dash":false,"label":""},{"a":"P","b":"IN","kind":"line","dash":false,"label":""},{"a":"A","b":"IO","kind":"line","dash":false,"label":""},{"a":"A","b":"EX","kind":"line","dash":false,"label":""},{"a":"F","b":"X","kind":"arrow","dash":false,"label":""},{"a":"A","b":"X","kind":"arrow","dash":false,"label":""}],"levels":[["F","A"],["J","P","IO","EX"],["PE","SE","SA","IN"],["X"]],"note":"Sentiment ne veut pas dire émotion intense ; irrationnel ne veut pas dire absurde. Introversion et extraversion ne sont pas des mesures de sociabilité. Les huit portraits ne constituent pas huit catégories exhaustives ; ce schéma n'est pas un test MBTI. La fonction auxiliaire et la fonction inférieure feront l'objet d'une carte secondaire, sans imposer une pile de fonctions moderne.","source":"dossier 02, XV–XVI ; Types psychologiques, chap. X et section 11 [J10–J11]. Atelier existant : une situation, quatre opérations. Correspondance : distinguer le sentiment jungien, le sentir d'Ansa et le felt sense de Gendlin.","terms":["Introversion","Extraversion","Pensée","Sentiment","Sensation","Intuition","Fonction inférieure","Fonction dominante","Fonction auxiliaire"]},{"n":4,"title":"Signe, symbole et travail de l'image","nodes":{"I":"Image, objet ou expression","S":"Signe : renvoi à un contenu déterminé","Y":"Symbole vivant : portée encore ouverte","C":"Contexte et associations singulières","A":"Amplification : rapprochements culturels","H":"Hypothèses interprétatives révisables","O":"L'image conserve une part d'indétermination"},"edges":[{"a":"I","b":"S","kind":"arrow","dash":false,"label":""},{"a":"I","b":"Y","kind":"arrow","dash":false,"label":""},{"a":"Y","b":"C","kind":"arrow","dash":false,"label":""},{"a":"Y","b":"A","kind":"arrow","dash":false,"label":""},{"a":"C","b":"H","kind":"arrow","dash":false,"label":""},{"a":"A","b":"H","kind":"arrow","dash":false,"label":""},{"a":"H","b":"O","kind":"arrow","dash":false,"label":""}],"levels":[["I"],["S","Y"],["C","A"],["H"],["O"]],"note":"Il ne s'agit pas de classer définitivement les objets en signes ou symboles : le rapport du sujet à l'expression importe. L'amplification n'est pas un dictionnaire universel des images et la similarité ne prouve pas une origine commune. Une interprétation n'est pas un fait sur autrui.","source":"dossier 02, XVII–XIX ; Types psychologiques, chap. XI, entrée Symbol [J12] ; CW 7 §§ 121–122 [J1/J9]. Exemple : une assiette supplémentaire peut être un indice déterminé dans un récit ou un motif dont les résonances restent ouvertes. Atlas 4 pourra développer les corpus iconographiques, sans dupliquer cette explication psychologique.","terms":["Symbole vivant","Signe","Amplification","Association"]},{"n":5,"title":"Imagination active et fonction transcendante : deux notions distinctes","nodes":{"I":"Matériau imaginaire","D":"Direction entièrement imposée","P":"Fascination passive","A":"Imagination active : participation consciente","R":"Dialogue / confrontation, maintien d'une position distincte","T":"Fonction transcendante : transformation possible d'une attitude","N":"Nouvelle possibilité de rapport à la situation","V":"Retour aux tâches et relations concrètes"},"edges":[{"a":"I","b":"D","kind":"line","dash":false,"label":""},{"a":"I","b":"P","kind":"line","dash":false,"label":""},{"a":"I","b":"A","kind":"line","dash":false,"label":""},{"a":"A","b":"R","kind":"arrow","dash":false,"label":""},{"a":"R","b":"T","kind":"arrow","dash":true,"label":"peut favoriser"},{"a":"T","b":"N","kind":"arrow","dash":true,"label":"issue non garantie"},{"a":"R","b":"V","kind":"arrow","dash":false,"label":""}],"levels":[["I"],["D","P","A"],["R"],["T","V"],["N"]],"note":"Les trois positions constituent une distinction pédagogique Atlas, pas une classification canonique de Jung. Ce dessin n'est pas un protocole à suivre seul. L'imagination active ne se confond ni avec l'écriture de fiction, ni avec la fonction transcendante. Une image n'établit pas un fait extérieur. La fonction transcendante n'implique pas une synthèse obligatoire.","source":"dossier 03, XXI–XXIX ; CW 7 §§ 341–373 et CW 8 §§ 168–189 [J14–J16]. Pratique Atlas déjà disponible : « laisser la fiction répondre », explicitement distincte de la démarche clinique. Correspondances : Chekhov, Winnicott, IFS — ne pas assimiler leurs méthodes.","terms":["Imagination active","Fonction transcendante","Différenciation","Réalité psychique","Opposés psychiques"]},{"n":6,"title":"Constellation d’un complexe","nodes":{"S":"Situation présente","H":"Résonance possible avec une organisation affective","C":"Constellation : affects, souvenirs, représentations","R":"Modification possible de l'attention et de la conduite","O":"Conditions actuelles et relation réelle"},"edges":[{"a":"S","b":"H","kind":"arrow","dash":false,"label":""},{"a":"H","b":"C","kind":"arrow","dash":false,"label":""},{"a":"C","b":"R","kind":"arrow","dash":false,"label":""},{"a":"S","b":"O","kind":"arrow","dash":false,"label":""},{"a":"O","b":"R","kind":"arrow","dash":false,"label":""}],"levels":[["S"],["H","O"],["C"],["R"]],"note":"Une constellation est une hypothèse sur l’organisation de l’expérience, non un diagnostic déduit d’un comportement. L'autonomie du complexe est relative.","source":"Dossier 01, IV ; CW 8 §§ 194–205 [J6].","terms":["Complexe","Constellation","Libido"]},{"n":7,"title":"Ombre et reconnaissance","nodes":{"I":"Image consciente de soi","E":"Aspects compatibles et reconnus","N":"Aspects écartés, méconnus ou refusés","H":"Ombre : notion jungienne","R":"Reconnaître une possibilité","D":"Discerner : représenter, refuser ou choisir une action"},"edges":[{"a":"I","b":"E","kind":"line","dash":false,"label":""},{"a":"I","b":"N","kind":"line","dash":true,"label":"tension"},{"a":"N","b":"H","kind":"arrow","dash":false,"label":""},{"a":"H","b":"R","kind":"arrow","dash":false,"label":""},{"a":"R","b":"D","kind":"arrow","dash":false,"label":""}],"levels":[["I"],["E","N"],["H"],["R"],["D"]],"note":"L’ombre n’est pas uniquement négative. Reconnaître une disposition ne commande pas de la réaliser. Une conduite théâtrale n’est pas la preuve d’une ombre personnelle.","source":"Dossier 01, VI ; Aïon, chapitre II [J2].","terms":["Ombre","Intégration","Persona"]},{"n":8,"title":"Projection : trois plans à ne pas confondre","nodes":{"A":"Comportement observable d'autrui","J":"Jugement ou interprétation","B":"Affects, attentes et représentations du sujet","V":"Confronter aux faits, au contexte et à la parole de l'autre","P":"Hypothèse de projection"},"edges":[{"a":"A","b":"J","kind":"arrow","dash":false,"label":""},{"a":"B","b":"J","kind":"arrow","dash":false,"label":""},{"a":"J","b":"V","kind":"arrow","dash":false,"label":""},{"a":"B","b":"P","kind":"arrow","dash":true,"label":"attribution subjective méconnue possible"},{"a":"V","b":"P","kind":"arrow","dash":true,"label":"ne suffit pas à la prouver"}],"levels":[["A","B"],["J"],["V"],["P"]],"note":"Un jugement peut être fondé. La projection n’est ni une explication universelle des désaccords ni une permission d’interpréter autrui contre sa parole.","source":"Dossier 01, VI et VIII ; Aïon [J2].","terms":["Projection","Ombre","Réalité psychique"]},{"n":9,"title":"Archétype et image archétypique","nodes":{"A":"Disposition formelle postulée par Jung","I":"Image concrète : rêve, mythe ou création","H":"Histoire personnelle et associations","C":"Transmission culturelle et contexte historique","F":"Forme, matériau et choix artistiques","L":"Lectures possibles, à confronter au contexte"},"edges":[{"a":"A","b":"I","kind":"arrow","dash":true,"label":"peut contribuer"},{"a":"H","b":"I","kind":"arrow","dash":false,"label":""},{"a":"C","b":"I","kind":"arrow","dash":false,"label":""},{"a":"F","b":"I","kind":"arrow","dash":false,"label":""},{"a":"I","b":"L","kind":"arrow","dash":false,"label":""}],"levels":[["A","H","C","F"],["I"],["L"]],"note":"L’archétype n’est pas une image héritée toute faite. Le dessin distingue les niveaux d’analyse et ne postule pas une causalité démontrée. Une similitude entre images ne prouve pas l’existence d’une disposition héréditaire.","source":"Dossier 01, VII ; dossier 04, XXXI–XXXII ; CW 9/I §§ 87–110, 148–155 [J3, J20].","terms":["Archétype","Image archétypique","Inconscient collectif"]},{"n":10,"title":"Le rêve et son contexte","nodes":{"D":"Image ou scène rêvée","A":"Associations singulières","E":"Situation et attitude de la vie éveillée","H":"Hypothèses sur le rapport entre rêve et conscience","C":"Compensation possible","O":"Autres lectures ou indétermination"},"edges":[{"a":"D","b":"A","kind":"arrow","dash":false,"label":""},{"a":"E","b":"H","kind":"arrow","dash":false,"label":""},{"a":"A","b":"H","kind":"arrow","dash":false,"label":""},{"a":"D","b":"H","kind":"arrow","dash":false,"label":""},{"a":"H","b":"C","kind":"arrow","dash":false,"label":""},{"a":"H","b":"O","kind":"arrow","dash":false,"label":""}],"levels":[["D","E"],["A"],["H"],["C","O"]],"note":"Le schéma illustre un mode d’enquête, pas un décodage. Deux rêves présentant le même motif peuvent recevoir des lectures différentes. Le rêve n’est pas une preuve sur le monde extérieur.","source":"Dossier 02, XVIII–XIX ; CW 8 §§ 539–546 [J13].","terms":["Rêve","Association","Amplification"]},{"n":11,"title":"Compensation : plusieurs rapports possibles","nodes":{"A":"Attitude consciente","R":"Rapport possible au matériau onirique","D":"Rêve et associations","O":"Opposition ou contrepoint","V":"Variation ou complément","S":"Confirmation ou renforcement"},"edges":[{"a":"A","b":"R","kind":"arrow","dash":false,"label":""},{"a":"D","b":"R","kind":"arrow","dash":false,"label":""},{"a":"R","b":"O","kind":"arrow","dash":false,"label":""},{"a":"R","b":"V","kind":"arrow","dash":false,"label":""},{"a":"R","b":"S","kind":"arrow","dash":false,"label":""}],"levels":[["A","D"],["R"],["O","V","S"]],"note":"La compensation ne signifie pas systématiquement l’inverse de la vie consciente. Les branches sont une reformulation pédagogique de rapports possibles, non une grille exhaustive ni une loi du rêve.","source":"Dossier 02, XVIII ; On the Nature of Dreams, CW 8 §§ 539–546 [J13]. Voir aussi CW 7 §§ 274–275.","terms":["Compensation","Rêve","Autorégulation","Énantiodromie","Unilatéralité"]},{"n":12,"title":"Mandala et quaternité : totalité et composition","nodes":{"M":"Configuration centrée, parfois quadripartite","J":"Lecture jungienne : représentation possible du Soi","T":"Sens religieux ou artistique propre à sa tradition","C":"Composition : centre, périphérie, relations et symétrie","P":"Atelier Atlas 3 : varier les places autour d'un objet"},"edges":[{"a":"M","b":"J","kind":"arrow","dash":false,"label":""},{"a":"M","b":"T","kind":"arrow","dash":false,"label":""},{"a":"M","b":"C","kind":"arrow","dash":false,"label":""},{"a":"C","b":"P","kind":"arrow","dash":false,"label":""}],"levels":[["M"],["J","T","C"],["P"]],"note":"Ces lectures ne sont pas équivalentes. Le mandala rituel conserve son contexte propre. Une figure circulaire ne prouve pas une individuation. Les corpus iconographiques seront étudiés dans Atlas 4.","source":"Dossier 04, XXXIV–XXXV ; Aïon § 117 [J22] ; Concerning Mandala Symbolism [J23, repérage secondaire].","terms":["Mandala","Quaternité","Soi"]},{"n":13,"title":"Alchimie : distinguer l’histoire et la lecture psychologique","nodes":{"H":"Textes, images et opérations alchimiques historiques","M":"Histoire matérielle, savante et religieuse","J":"Interprétation psychologique proposée par Jung","S":"Projections, transformation, opposés, totalité","F":"Transposition artistique Atlas 3 : transformer un matériau","A":"Corpus symbolique : Atlas 4"},"edges":[{"a":"H","b":"M","kind":"arrow","dash":false,"label":""},{"a":"H","b":"J","kind":"arrow","dash":false,"label":""},{"a":"J","b":"S","kind":"arrow","dash":false,"label":""},{"a":"H","b":"F","kind":"arrow","dash":false,"label":""},{"a":"M","b":"A","kind":"arrow","dash":false,"label":""}],"levels":[["H"],["M","J","F"],["A","S"]],"note":"Les termes nigredo, albedo, rubedo et parfois citrinitas ne forment pas une progression obligatoire de la psyché. Ce dessin situe les lectures, sans faire de l’alchimie historique une psychologie déguisée.","source":"Dossier 04, XXXVI ; CW 12 [J24, passages introductifs] ; CW 14 [J25, repérage].","terms":["Alchimie psychologique","Conjonction des opposés (coniunctio)","Prima materia","Opus alchimique"]},{"n":14,"title":"Synchronicité : événement, sens et hypothèse","nodes":{"E":"Deux événements rapportés","S":"Relation signifiante éprouvée par une personne","H":"Hypothèse jungienne d'une connexion acausale","X":"Autres explications à examiner : hasard, causalité, contexte","V":"Expérience subjective de sens"},"edges":[{"a":"E","b":"S","kind":"arrow","dash":false,"label":""},{"a":"S","b":"H","kind":"arrow","dash":true,"label":"ne démontre pas"},{"a":"E","b":"X","kind":"arrow","dash":false,"label":""},{"a":"S","b":"V","kind":"arrow","dash":false,"label":""}],"levels":[["E"],["S","X"],["H","V"]],"note":"Il ne s’agit pas d’une chaîne de preuves. La signification vécue ne prouve ni une connexion acausale ni une destinée. La mécanique quantique ne valide pas cette hypothèse.","source":"Dossier 04, XXXVII ; CW 8 §§ 827–828, 849 [J26].","terms":["Synchronicité","Réalité psychique"]},{"n":15,"title":"Cause et finalité : deux questions sur une conduite","nodes":{"S":"Conduite observée","P":"Conditions antérieures","F":"Fonction ou orientation possible","I":"Interprétation à mettre à l'épreuve"},"levels":[["S"],["P","F"],["I"]],"edges":[{"a":"S","b":"P","kind":"arrow","dash":false,"label":""},{"a":"S","b":"F","kind":"arrow","dash":false,"label":""},{"a":"P","b":"I","kind":"arrow","dash":true,"label":"hypothèse"},{"a":"F","b":"I","kind":"arrow","dash":true,"label":"hypothèse"}],"note":"La lecture prospective ne réfute pas la causalité et ne suppose pas de destin prédéfini. Les deux hypothèses peuvent rester ouvertes.","source":"CW 7 §§ 44–70, 121–132, 290–292. Reconstruction pédagogique Atlas.","terms":["Méthode réductrice","Méthode constructive","Finalité psychique","Éros","Volonté de puissance"]},{"n":16,"title":"Du vécu à la vérification","nodes":{"V":"Expérience vécue","R":"Récit et mémoire","I":"Interprétation","F":"Vérification des faits"},"levels":[["V"],["R","I"],["F"]],"edges":[{"a":"V","b":"R","kind":"arrow","dash":false,"label":""},{"a":"R","b":"I","kind":"arrow","dash":false,"label":""},{"a":"I","b":"F","kind":"arrow","dash":true,"label":"question distincte"}],"note":"Un vécu sincère et intense ne garantit pas l'exactitude de son interprétation. La vérification peut rester impossible ; suspendre le jugement est une réponse légitime.","source":"CW 18 §§ 697–789 ; CW 7 §§ 351–359. Reconstruction Atlas.","terms":["Réalité psychique","Numineux","Suggestion","Personnification"]},{"n":17,"title":"Une forme commune, trois cadres distincts","nodes":{"S":"Geste, image ou parole","A":"Création artistique","C":"Soin clinique","P":"Accompagnement spirituel"},"levels":[["S"],["A","C","P"]],"edges":[{"a":"S","b":"A","kind":"arrow","dash":false,"label":""},{"a":"S","b":"C","kind":"arrow","dash":false,"label":""},{"a":"S","b":"P","kind":"arrow","dash":false,"label":""}],"note":"Les trois cadres ne poursuivent pas les mêmes finalités et n'impliquent pas les mêmes responsabilités. Une pratique artistique ne devient pas une thérapie par son intensité.","source":"CW 11 §§ 539–552 ; distinction des cadres : proposition originale Atlas.","terms":["Renaissance","Transformation psychique","Adaptation"]}];
  function jungWrapWords(value,limit){
    const lines=[];let line='';
    for(const word of value.split(/\s+/)){
      if(line && (line+' '+word).length>limit){lines.push(line);line=word;}
      else line+=(line?' ':'')+word;
    }
    if(line)lines.push(line);return lines;
  }
  function jungVisualSvg(card){
    const maxCols=Math.max(...card.levels.map(l=>l.length)),nw=172,gap=34,pad=28,nh=100,vg=76;
    const width=maxCols*nw+(maxCols-1)*gap+2*pad, height=card.levels.length*nh+(card.levels.length-1)*vg+2*pad;
    const pos={};
    card.levels.forEach((row,r)=>row.forEach((id,i)=>{pos[id]={x:(width-(row.length*nw+(row.length-1)*gap))/2+i*(nw+gap),y:pad+r*(nh+vg),r};}));
    const arrow='a3jung-arrow-'+card.n;
    const edges=card.edges.map((edge,i)=>{
      const a=pos[edge.a],b=pos[edge.b];let x1,y1,x2,y2,path;
      if(b.r===a.r+1){x1=a.x+nw/2;y1=a.y+nh;x2=b.x+nw/2;y2=b.y;const mid=(y1+y2)/2;path='M'+x1+' '+y1+' C'+x1+' '+mid+' '+x2+' '+mid+' '+x2+' '+y2;}
      else if(b.r===a.r && Math.abs(a.x-b.x)<=nw+gap+1){const right=b.x>a.x;x1=a.x+(right?nw:0);x2=b.x+(right?0:nw);y1=a.y+nh/2;y2=b.y+nh/2;path='M'+x1+' '+y1+' L'+x2+' '+y2;}
      else if(b.r===a.r){x1=a.x+nw/2;x2=b.x+nw/2;y1=a.y+nh;y2=b.y+nh;const lane=y1+13+(i%3)*5;path='M'+x1+' '+y1+' V'+lane+' H'+x2+' V'+y2;}
      else{const down=b.r>a.r;const side=(a.x+b.x+nw)>width;const lane=side?width-10-(i%3)*5:10+(i%3)*5;x1=a.x+nw/2;x2=b.x+nw/2;y1=a.y+(down?nh:0);y2=b.y+(down?0:nh);const l1=y1+(down?15:-15),l2=y2+(down?-15:15);path='M'+x1+' '+y1+' V'+l1+' H'+lane+' V'+l2+' H'+x2+' V'+y2;}
      const dash=edge.dash?' stroke-dasharray="6 5"':'';
      return '<path d="'+path+'" fill="none" stroke="currentColor" stroke-opacity=".65" stroke-width="1.6"'+dash+(edge.kind!=='line'?' marker-end="url(#'+arrow+')"':'')+(edge.kind==='both'?' marker-start="url(#'+arrow+')"':'')+'/>';
    }).join('');
    const boxes=Object.entries(card.nodes).map(([id,label])=>{
      const p=pos[id],lines=jungWrapWords(label,23);
      return '<g><rect x="'+p.x+'" y="'+p.y+'" width="'+nw+'" height="'+nh+'" rx="9" fill="var(--a3jung-node,#252e38)" stroke="var(--a3jung-border,#8293a6)" stroke-width="1.2"/><text x="'+(p.x+nw/2)+'" y="'+(p.y+nh/2-(lines.length-1)*8+4)+'" text-anchor="middle" font-size="12.5" font-weight="500" fill="var(--a3jung-text,#f3f5f7)">'+lines.map((l,i)=>'<tspan x="'+(p.x+nw/2)+'" dy="'+(i?16:0)+'">'+e(l)+'</tspan>').join('')+'</text></g>';
    }).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+e(card.title)+' : voir la lecture des liens sous le schéma" viewBox="0 0 '+width+' '+height+'" style="display:block;width:100%;min-width:'+Math.max(300,width*.88)+'px;height:auto;color:var(--a3jung-arrow,#aab8c8)"><defs><marker id="'+arrow+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/></marker></defs>'+edges+boxes+'</svg>';
  }
  function jungVisualCards(d){
    const entries=(d.terms||[]);
    if(!entries.length)return '';
    const groups=[['Architecture et différenciation',15,1,2,3,6,7,8],['Images, rêves et création',4,5,9,10,11],['Totalité et pensée tardive',12,13,14,16,17]];
    const byId=new Map(JUNG_VISUAL_CARDS.map(c=>[c.n,c]));
    function cardHtml(card){
      const buttons=card.terms.map(term=>{
        const index=entries.findIndex(t=>t.term===term);
        return index<0?'':'<button type="button" class="a3r-link" onclick="Atlas3Reader.openEditorialTerm(\'jung\','+index+')">'+e(term)+'</button>';
      }).join('');
      const links=card.edges.map(edge=>'<li><strong>'+e(card.nodes[edge.a])+'</strong> '+(edge.kind==='both'?'↔':edge.kind==='arrow'?'→':'—')+' '+e(card.nodes[edge.b])+(edge.label?' : '+e(edge.label):'')+'</li>').join('');
      return '<details id="a3jung-card-'+card.n+'" class="a3r-v15-depth" style="margin:.65rem 0;scroll-margin-top:5rem"><summary>'+String(card.n).padStart(2,'0')+' · '+e(card.title)+'</summary><div style="--a3jung-node:#253342;--a3jung-border:#91a5ba;--a3jung-text:#f5f7fa;--a3jung-arrow:#9eafc2;background:#17232f;border-radius:12px;padding:.5rem;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain" role="region" tabindex="0" aria-label="Schéma défilable horizontalement">'+jungVisualSvg(card)+'</div><p><strong>À retenir :</strong> '+e(card.note)+'</p><details'+(card.edges.some(edge=>edge.label)?' open':'')+'><summary>Lecture détaillée des liens</summary><ul>'+links+'</ul><p>Trait discontinu : relation théorique, hypothèse ou réserve selon le libellé.</p></details><h4>Notions à explorer</h4><div class="a3r-mini-links">'+buttons+'</div><p class="a3r-quiet">'+e(card.source)+'</p></details>';
    }
    return '<section class="a3r-editorial-terms" aria-label="Cartes conceptuelles de Jung"><h2>Comprendre Jung en images · '+JUNG_VISUAL_CARDS.length+' schémas</h2><p>Des cartes de lecture complémentaires au dossier intégral. Ouvre un schéma puis explore les notions associées. Sur un écran étroit, fais défiler le dessin horizontalement si nécessaire.</p>'+groups.map(g=>'<section><h3>'+e(g[0])+'</h3>'+g.slice(1).map(n=>cardHtml(byId.get(n))).join('')+'</section>').join('')+'</section>';
  }

  // Dossiers longs et notions cliquables : greffe documentaire sans nouveau menu.
  // Parcours de compréhension : la lecture courte précède le dossier long, sans le remplacer.
  const JUNG_READING_LINKS={"genese":{"cards":[15,3],"sections":[{"n":2,"title":"Psychologie de l'inconscient : pourquoi Jung cherche une méthode constructive"},{"n":12,"title":"Pourquoi une théorie des types ? La psychologie de celui qui observe"}]},"architecture":{"cards":[1,6],"sections":[{"n":3,"title":"Moi, conscience, inconscient personnel, inconscient collectif et Soi"},{"n":4,"title":"Complexe, constellation et autonomie relative"},{"n":35,"title":"Le centre n'est pas le moi"}]},"attitudes":{"cards":[3,11],"sections":[{"n":13,"title":"Deux attitudes et quatre fonctions : deux axes, pas deux catégories de personnes"},{"n":15,"title":"Fonction dominante, auxiliaire, inférieure : le coût de la spécialisation"},{"n":18,"title":"Rêve, contexte et compensation : trois erreurs à éviter"}]},"relations":{"cards":[2,7,8],"sections":[{"n":5,"title":"Persona — Une fonction sociale et une tentation d'identité"},{"n":6,"title":"Ombre et projection — Reconnaître une possibilité sans la transformer en verdict"},{"n":8,"title":"Anima, animus et syzygie — La relation à l'inconscient n'est pas une typologie des sexes"},{"n":10,"title":"La personnalité mana — La découverte qui devient prétention à un pouvoir"}]},"symboles":{"cards":[4,9,10,12,13],"sections":[{"n":7,"title":"Archétype et image archétypique : pourquoi il n'existe pas de catalogue universel de personnages"},{"n":17,"title":"Le symbole vivant : pourquoi l'image n'est pas une énigme dont on possède déjà la solution"},{"n":19,"title":"Association et amplification : rester près de l'image avant d'élargir son horizon"},{"n":34,"title":"Mandala et quaternité : un centre peut organiser une diversité"},{"n":36,"title":"Alchimie : une opération matérielle et une lecture symbolique"},{"n":29,"title":"Figures et situations : la méthode de comparaison"},{"n":30,"title":"L'enfant, la mère, le vieux sage, la jeune fille et le trickster"},{"n":31,"title":"Koré : une figure n'a pas un sens fixe"},{"n":40,"title":"Psychologie de l'art : le processus n'épuise pas l'œuvre"},{"n":41,"title":"Deux modes de création : psychologique et visionnaire"}]},"transformation":{"cards":[5,11],"sections":[{"n":11,"title":"Fonction transcendante — L'expression et la compréhension ont besoin l'une de l'autre"},{"n":21,"title":"La position active et la prise en compte de l'inattendu"},{"n":24,"title":"Le corps et la forme : ce que l'imagination peut devenir"},{"n":25,"title":"Une troisième possibilité n'est pas une synthèse obligatoire"}]},"individuation":{"cards":[2,12],"sections":[{"n":9,"title":"Individuation — Ni retrait social ni possession de l'inconscient"},{"n":10,"title":"La personnalité mana — La découverte qui devient prétention à un pouvoir"},{"n":32,"title":"Renaissance et transformation"},{"n":35,"title":"Le centre n'est pas le moi"},{"n":42,"title":"L'unité et les limites de l'héritage"}]},"limites":{"cards":[14,16,17],"sections":[{"n":22,"title":"La réalité psychique : une image agit sans être un fait"},{"n":28,"title":"Limite structurante : le retour à la vie concrète"},{"n":38,"title":"Synchronicité : trois niveaux à distinguer"},{"n":39,"title":"Numineux : l'intensité d'une expérience ne garantit pas sa vérité"},{"n":42,"title":"L'unité et les limites de l'héritage"}]}};
  function jungJumpButton(id,label){
    return '<button type="button" class="a3r-link" onclick="Atlas3Reader.jungJump(\''+e(id)+'\')">'+e(label)+'</button>';
  }
  function jungJump(id){
    if(!/^a3jung-(?:module-[a-z]+|card-\d+|text-\d+)$/.test(id))return;
    const target=document.getElementById(id);if(!target)return;
    if(!document.getElementById('a3r-notion-modal')?.hidden)closeNotion();
    for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    const focus=target.tagName==='DETAILS'?target.querySelector('summary'):target;
    if(focus){if(focus.tagName!=='SUMMARY')focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
    target.scrollIntoView({block:'start',behavior:'auto'});
  }
  function jungTextAnchors(html){
    let n=0;return html.replace(/<h4>/g,()=>'<h4 id="a3jung-text-'+(++n)+'" style="scroll-margin-top:5rem">');
  }
  function jungContents(html){
    const heads=Array.from(html.matchAll(/<h4>(.*?)<\/h4>/g),m=>m[1].replace(/&#39;/g,"'").replace(/&amp;/g,"&"));
    return '<details class="a3r-v15-depth"><summary>Sommaire du dossier intégral · '+heads.length+' sections</summary><ol>'+heads.map((title,i)=>'<li>'+jungJumpButton('a3jung-text-'+(i+1),title)+'</li>').join('')+'</ol></details>';
  }
  function jungModuleLinks(m){
    const p=JUNG_READING_LINKS[m.id];if(!p)return '';
    const cards=p.cards.map(n=>JUNG_VISUAL_CARDS.find(c=>c.n===n)).filter(Boolean);
    return '<h4>Voir les schémas associés</h4><div class="a3r-mini-links">'+cards.map(c=>jungJumpButton('a3jung-card-'+c.n,c.title)).join('')+'</div><h4>Approfondir dans le dossier intégral</h4><div class="a3r-mini-links">'+p.sections.map(v=>jungJumpButton('a3jung-text-'+v.n,v.title)).join('')+'</div>';
  }
  function jungTermLinks(term){
    const modules=edition15()?.approaches?.find(a=>a.id==='jung')?.modules||[];
    const paths=modules.filter(m=>m.terms.includes(term)||(m.extraTerms||[]).includes(term));
    const cards=JUNG_VISUAL_CARDS.filter(c=>c.terms.includes(term));
    if(!paths.length&&!cards.length)return '';
    return (paths.length?'<h3>Replacer dans la pensée de Jung</h3><div class="a3r-mini-links">'+paths.map(m=>jungJumpButton('a3jung-module-'+m.id,m.title)).join('')+'</div>':'')+(cards.length?'<h3>Voir les relations en images</h3><div class="a3r-mini-links">'+cards.map(c=>jungJumpButton('a3jung-card-'+c.n,c.title)).join('')+'</div>':'');
  }
  function jungCaseStudy(c){
    if(!c)return '';
    const steps=c.steps.map(v=>'<section><h4>'+e(v.title)+'</h4><p>'+e(v.text)+'</p>'+(/^https:\/\//.test(v.url)?'<p><a class="a3r-link" href="'+e(v.url)+'" target="_blank" rel="noopener noreferrer">Consulter les planches (PDF)</a></p>':'')+'</section>').join('');
    return '<details class="a3r-v15-depth"><summary>'+e(c.title)+'</summary><p>'+e(c.intro)+'</p>'+steps+'<p>'+e(c.end)+'</p><p class="a3r-quiet">'+e(c.source)+'</p></details>';
  }
  function jungReadingPath(d){
    const x=edition15()?.approaches?.find(a=>a.id==='jung'), modules=x?.modules||[], terms=d.terms||[];
    if(!modules.length)return '';
    const content=modules.map((m,i)=>{
      const termLinks=list=>list.map(t=>{const n=terms.findIndex(v=>v.term===t);return n<0?'':'<button type="button" class="a3r-link" onclick="Atlas3Reader.openEditorialTerm(\'jung\','+n+')">'+e(t)+'</button>';}).join('');
      const links=termLinks(m.terms), extra=termLinks(m.extraTerms||[]);
      return '<details id="a3jung-module-'+e(m.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+String(i+1).padStart(2,'0')+' · '+e(m.title)+'</summary><h3>'+e(m.question)+'</h3><p>'+e(m.argument)+'</p><h4>Une situation concrète</h4><p>'+e(m.example)+'</p><p><strong>Distinction :</strong> '+e(m.distinction)+'</p><h4>Application artistique proposée</h4><p>'+e(m.practice)+'</p>'+jungCaseStudy(m.caseStudy)+'<h4>Notions associées</h4><div class="a3r-mini-links">'+links+'</div>'+(extra?'<h4>Notions complémentaires</h4><p>Approfondissements issus de lectures ciblées ; consulte les références de chaque notice. La lecture intégrale des ouvrages complémentaires reste ouverte.</p><div class="a3r-mini-links">'+extra+'</div>':'')+'<p class="a3r-quiet">Repères de lecture : '+e(m.refs.join(' ; '))+'</p>'+jungModuleLinks(m)+'</details>';
    }).join('');
    return '<section class="a3r-editorial-terms" aria-label="Parcours de compréhension de Jung"><h2>Comprendre Jung · huit problèmes</h2><p>Un parcours de lecture avant le dossier intégral. Les situations et applications de fiction sont des propositions originales Atlas, non des exercices cliniques de Jung.</p>'+content+'</section>';
  }

  // Parcours Jodorowsky/Costa, indépendant des cartes et du parcours de Jung.
  function jcApproach(){return edition15()?.approaches?.find(a=>a.id==='jodorowsky');}
  function jcTermButtons(ids){
    const terms=jcApproach()?.terms||[];
    return ids.map(id=>{const i=terms.findIndex(t=>t.id===id);return i<0?'':'<button type="button" class="a3r-link" onclick="Atlas3Reader.jcOpenTerm('+i+')">'+e(terms[i].term)+'</button>';}).join('');
  }
  function jcOpenTerm(index){
    const modal=document.getElementById('a3r-notion-modal');
    const origin=termFocus;
    const already=modal&&!modal.hidden;
    openEditorialTerm('jodorowsky',index);
    if(already&&origin?.isConnected)termFocus=origin;
  }
  function jcJump(id){
    if(!/^a3jc-(?:text-(?:[1-9]|10)|map-JCM(?:0[1-9]|10)|part-JCP0[1-4])$/.test(id))return;
    const target=document.getElementById(id);if(!target)return;
    if(!document.getElementById('a3r-notion-modal')?.hidden)closeNotion();
    for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    const focus=target.tagName==='DETAILS'?target.querySelector('summary'):target;
    if(focus){if(focus.tagName!=='SUMMARY')focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
    target.scrollIntoView({block:'start',behavior:'auto'});
  }
  function jcJumpButton(id,label){return '<button type="button" class="a3r-link" onclick="Atlas3Reader.jcJump(\''+e(id)+'\')">'+e(label)+'</button>';}
  function jcContents(){
    const a=jcApproach();if(!a?.modules?.length)return '';
    return '<section class="a3r-editorial-terms"><h2>Parcours de compréhension · '+a.modules.length+' chapitres</h2><p>Chaque chapitre développe un problème et ses notions. Les exemples et les partitions sont des créations d’Atlas.</p><ol>'+a.modules.map((m,i)=>'<li>'+jcJumpButton('a3jc-text-'+(i+1),m.title)+'</li>').join('')+'</ol></section>';
  }
  function jcTermLinks(t){
    const a=jcApproach();if(!a)return '';
    const chapters=(t.chapters||[]).map(n=>a.modules[n-1]?jcJumpButton('a3jc-text-'+n,a.modules[n-1].title):'').join('');
    const maps=(a.maps||[]).filter(m=>m.terms.includes(t.id)).map(m=>jcJumpButton('a3jc-map-'+m.id,m.title)).join('');
    const parts=(a.partitions||[]).filter(p=>p.terms.includes(t.id)).map(p=>jcJumpButton('a3jc-part-'+p.id,p.title)).join('');
    const rel=jcTermButtons(t.relatedIds||[]);
    const group=(title,html)=>html?'<h3>'+e(title)+'</h3><div class="a3r-mini-links">'+html+'</div>':'';
    return (t.example?'<h3>Exemple concret</h3><p>'+e(t.example)+'</p>':'')+(t.distinction?'<h3>Distinction</h3><p>'+e(t.distinction)+'</p>':'')+(t.status==='P'?'<p>Définition provisoire : corpus à compléter.</p>':t.status==='X'?'<p>Outil de lecture ou de pratique propre à Atlas.</p>':'')+group('Notions associées',rel)+group('Dans le dossier',chapters)+group('Schémas',maps)+group('Partitions',parts);
  }
  const JC_LEVELS={JCM01:[[0,1],[2,3],[4]],JCM02:[[0,1],[2],[3],[4]],JCM03:[[0,2,4],[1,3]],JCM04:[[0],[1],[2],[3],[4],[5]],JCM05:[[0],[1,2],[3,4,5]],JCM06:[[0,1],[2,3],[4]],JCM07:[[0,1],[2,3,4]],JCM08:[[0,1],[2,3],[4]],JCM10:[[0,1],[2,3],[4]]};
  function jcVisualSvg(m){
    if(m.id==='JCM09'){
      const colors=['#8496ad','#9da981','#bfa36d','#ae8aa4'];
      const radii=[143,111,79,42], ys=[24,59,94,156];
      const labels=[m.nodes[3],m.nodes[2],m.nodes[1],m.nodes[0]];
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 312" role="img" aria-label="'+e(m.title)+'" style="display:block;width:100%;max-width:440px;margin:auto;height:auto">'+radii.map((r,i)=>'<circle cx="160" cy="156" r="'+r+'" fill="'+colors[i]+'" fill-opacity=".13" stroke="'+colors[i]+'" stroke-width="1.4"/>').join('')+labels.map((label,i)=>'<text x="160" y="'+ys[i]+'" font-size="'+(i===0?10:12)+'" fill="#f3f5f7" text-anchor="middle">'+e(i===0?'Conscience universelle':label)+'</text>').join('')+'</svg>';
    }
    const levels=JC_LEVELS[m.id];if(!levels)return '';
    const nodes=Object.fromEntries(m.nodes.map((n,i)=>['n'+i,n]));
    const edges=m.relations.map(([a,b,label])=>({a:'n'+m.nodes.indexOf(a),b:'n'+m.nodes.indexOf(b),label,kind:'arrow',dash:/ne (?:suffit|prouvent)/.test(label)}));
    return jungVisualSvg({n:'jc-'+m.id,title:m.title,nodes,edges,levels:levels.map(row=>row.map(i=>'n'+i))});
  }
  function jcCards(){
    const a=jcApproach();if(!a?.maps?.length)return '';
    return '<section class="a3r-editorial-terms"><h2>Comprendre en images · '+a.maps.length+' schémas</h2><p>Sur un écran étroit, le dessin est défilable horizontalement. Les relations détaillées restent lisibles sous chaque carte.</p>'+a.maps.map(m=>'<details id="a3jc-map-'+e(m.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+e(m.title)+'</summary><div role="region" tabindex="0" aria-label="Schéma défilable horizontalement" style="--a3jung-node:#253342;--a3jung-border:#91a5ba;--a3jung-text:#f5f7fa;--a3jung-arrow:#9eafc2;background:#17232f;border-radius:12px;padding:.5rem;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain">'+jcVisualSvg(m)+'</div><p>'+e(m.note)+'</p><details><summary>Lire les relations</summary><ul>'+m.relations.map(([a,b,l])=>'<li>'+e(a)+' — '+e(l)+' — '+e(b)+'</li>').join('')+'</ul></details><div class="a3r-mini-links">'+jcTermButtons(m.terms)+'</div><p class="a3r-quiet">'+e(m.refs)+'</p></details>').join('')+'</section>';
  }
  function jcPartitions(){
    const a=jcApproach();if(!a?.partitions?.length)return '';
    const list=(xs,tag)=>'<'+tag+'>'+xs.map(x=>'<li>'+e(x)+'</li>').join('')+'</'+tag+'>';
    return '<section class="a3r-editorial-terms"><h2>Mettre en pratique · '+a.partitions.length+' partitions</h2><p>Propositions artistiques originales, à expérimenter en atelier ; aucune prescription psychomagique.</p>'+a.partitions.map(p=>'<details id="a3jc-part-'+e(p.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+e(p.title)+' · '+e(p.duration)+'</summary><p>'+e(p.goal)+'</p><p><strong>Participants :</strong> '+e(p.participants)+' · <strong>Matériel :</strong> '+e(p.material)+'</p><h3>Déroulement</h3>'+list(p.steps,'ol')+'<h3>Variantes</h3>'+list(p.variants,'ul')+'<h3>Si le jeu se bloque</h3><p>'+e(p.failure)+'</p><h3>Retour d’expérience</h3>'+list(p.debrief,'ul')+'<p>'+e(p.boundary)+'</p><div class="a3r-mini-links">'+jcTermButtons(p.terms)+'</div><p class="a3r-quiet">'+e(p.refs)+'</p></details>').join('')+'</section>';
  }


  // Ansa V2 : parcours situé, lexique à trois niveaux et pratiques artistiques.
  function ansaApproach(){return edition15()?.approaches?.find(a=>a.id==='ansa');}
  function ansaOpenTerm(index){
    const modal=document.getElementById('a3r-notion-modal'),origin=termFocus,already=modal&&!modal.hidden;
    openEditorialTerm('ansa',index);
    if(already&&origin?.isConnected)termFocus=origin;
  }
  function ansaTermButtons(ids){
    const terms=ansaApproach()?.terms||[];
    return ids.map(id=>{const i=terms.findIndex(t=>t.id===id);return i<0?'':'<button type="button" class="a3r-link" onclick="Atlas3Reader.ansaOpenTerm('+i+')">'+e(terms[i].term)+'</button>';}).join('');
  }
  function ansaJump(id){
    if(!/^a3ansa-(?:text-[1-9]|map-ANM0[1-8]|part-ANP0[1-5])$/.test(id))return;
    const target=document.getElementById(id);if(!target)return;
    if(!document.getElementById('a3r-notion-modal')?.hidden)closeNotion();
    for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    const focus=target.tagName==='DETAILS'?target.querySelector('summary'):target;
    if(focus){if(focus.tagName!=='SUMMARY')focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
    target.scrollIntoView({block:'start',behavior:'auto'});
  }
  function ansaJumpButton(id,label){return '<button type="button" class="a3r-link" onclick="Atlas3Reader.ansaJump(\''+e(id)+'\')">'+e(label)+'</button>';}
  function ansaTermLinks(t){
    const a=ansaApproach();if(!a)return '';
    const group=(title,html)=>html?'<h3>'+e(title)+'</h3><div class="a3r-mini-links">'+html+'</div>':'';
    const chapters=(t.chapters||[]).map(n=>a.modules[n-1]?ansaJumpButton('a3ansa-text-'+n,a.modules[n-1].title):'').join('');
    const maps=a.maps.filter(m=>m.terms.includes(t.id)).map(m=>ansaJumpButton('a3ansa-map-'+m.id,m.title)).join('');
    const parts=a.partitions.filter(p=>p.terms.includes(t.id)).map(p=>ansaJumpButton('a3ansa-part-'+p.id,p.title)).join('');
    return '<h3>Exemple Atlas</h3><p>'+e(t.example)+'</p><h3>Distinction</h3><p>'+e(t.distinction)+'</p>'+group('Notions associées',ansaTermButtons(t.relatedIds||[]))+group('Dans le dossier',chapters)+group('Schémas',maps)+group('Partitions et variations',parts);
  }
  const ANSA_LEVELS={ANM01:[[0],[1],[2,3],[4]],ANM02:[[0,1,2],[3],[4],[5]],ANM03:[[0],[1],[2,5],[3],[4]],ANM04:[[0,1],[2],[3,4],[5]],ANM05:[[0],[1],[2,3,4]],ANM06:[[0],[1,2],[3],[4],[5]],ANM07:[[0,1,2],[4],[3]],ANM08:[[0,5],[1],[2,3],[4]]};
  function ansaVisual(m){
    const levels=ANSA_LEVELS[m.id];if(!levels)return '';
    const nodes=Object.fromEntries(m.nodes.map((n,i)=>['n'+i,n]));
    const edges=m.relations.map(([a,b,label])=>({a:'n'+m.nodes.indexOf(a),b:'n'+m.nodes.indexOf(b),label,kind:'arrow',dash:false}));
    return jungVisualSvg({n:'ansa-'+m.id,title:m.title,nodes,edges,levels:levels.map(row=>row.map(i=>'n'+i))});
  }
  function ansaCards(a){
    return '<section class="a3r-editorial-terms"><h2>Comprendre en images · '+a.maps.length+' cartes</h2><p>Des cartes de lecture : les relations sont également explicitées en texte. Le dessin peut défiler sur un écran étroit.</p>'+a.maps.map(m=>'<details id="a3ansa-map-'+e(m.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+e(m.title)+'</summary><div role="region" tabindex="0" aria-label="Schéma défilable horizontalement" style="--a3jung-node:#253342;--a3jung-border:#91a5ba;--a3jung-text:#f5f7fa;--a3jung-arrow:#9eafc2;background:#17232f;border-radius:12px;padding:.5rem;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain">'+ansaVisual(m)+'</div><p>'+e(m.note)+'</p><details><summary>Lire les relations</summary><ul>'+m.relations.map(([x,y,l])=>'<li>'+e(x)+' — '+e(l)+' — '+e(y)+'</li>').join('')+'</ul></details><div class="a3r-mini-links">'+ansaTermButtons(m.terms)+'</div><p class="a3r-quiet">'+e(m.refs)+'</p></details>').join('')+'</section>';
  }
  function ansaPartitions(a){
    const list=(xs,tag)=>'<'+tag+'>'+xs.map(x=>'<li>'+e(x)+'</li>').join('')+'</'+tag+'>';
    const main=a.partitions.filter(p=>p.role==='partition principale'),variations=a.partitions.filter(p=>p.role!=='partition principale');
    const practiceLinks=p=>(p.relatedPractice||[]).map(label=>{
      const salon=label.match(/^(salon-\d+) \/ /);
      if(salon)return btn('atlas3/salon/'+salon[1],label);
      if(/^JCP\d+/.test(label))return btn('atlas3/approche/jodorowsky',label);
      return '<p>'+e(label)+'</p>';
    }).join('');
    const card=p=>'<details id="a3ansa-part-'+e(p.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+e(p.title)+' · '+e(p.duration)+'</summary><p>'+e(p.goal)+'</p><p><strong>Participants :</strong> '+e(p.participants)+' · <strong>Matériel :</strong> '+e(p.material)+'</p><h3>Déroulement</h3>'+list(p.steps,'ol')+'<h3>Variantes</h3>'+list(p.variants,'ul')+'<h3>Si le jeu se bloque</h3><p>'+e(p.failure)+'</p><h3>Retour d’expérience</h3>'+list(p.debrief,'ul')+'<p>'+e(p.boundary)+'</p><div class="a3r-mini-links">'+ansaTermButtons(p.terms)+'</div><h3>Situations déjà présentes dans Atlas</h3><div class="a3r-mini-links">'+practiceLinks(p)+'</div><p class="a3r-quiet">'+e(p.refs)+'</p></details>';
    return '<section class="a3r-editorial-terms"><h2>Mettre en pratique · '+main.length+' partitions</h2><p>Propositions de création propres à Atlas, à expérimenter en atelier ; elles ne reproduisent pas les pratiques personnelles de la Voie du sentir.</p>'+main.map(card).join('')+'<details class="a3r-v15-depth"><summary>'+variations.length+' variations complémentaires</summary>'+variations.map(card).join('')+'</details></section>';
  }
  function ansaExpansion(d,a){
    const groups=[['E','L’essentiel'],['A','Approfondissement'],['L','Exploration libre']];
    const group=([level,title],i)=>{
      const ids=a.terms.filter(t=>t.level===level).map(t=>t.id);
      const body='<div class="a3r-mini-links">'+ansaTermButtons(ids)+'</div>';
      return i===0?'<h3>'+e(title)+' · '+ids.length+'</h3>'+body:'<details class="a3r-v15-depth"><summary>'+e(title)+' · '+ids.length+'</summary>'+body+'</details>';
    };
    return '<section class="a3r-editorial-full" aria-label="Dossier fondateur Ansa"><h2>Parcours de compréhension</h2><p>Huit chapitres pour comprendre l’apport d’Ansa ; un neuvième pour explorer librement la doctrine. Les notions s’ouvrent dans le texte.</p><ol>'+a.modules.map((m,i)=>'<li>'+ansaJumpButton('a3ansa-text-'+(i+1),m.title+(m.optional?' — facultatif':''))+'</li>').join('')+'</ol><div class="a3r-prose a3r-editorial-prose">'+editorialNotions(d.html.replace('id="a3ansa-text-1"','id="a3ansa-text-1" open'), 'ansa')+'</div><div class="a3r-editorial-terms"><h2>Notions à explorer · '+a.terms.length+'</h2>'+groups.map(group).join('')+'</div>'+ansaCards(a)+ansaPartitions(a)+'<details class="a3r-v15-depth"><summary>Sources et état du dossier</summary><p>'+e(d.edition)+' · '+e(d.source)+'</p><p>Les cartes sont des reconstructions de lecture ; les partitions n’ont pas été testées en atelier. Les deux corpus complémentaires restent à étudier.</p></details><div id="a3r-notion-modal" class="a3r-modal" hidden onclick="if(event.target===this)Atlas3Reader.closeNotion()"></div></section>';
  }

  // Gendlin V2 : parcours situé, lexique à trois niveaux et pratiques artistiques.
  function gendlinApproach(){return edition15()?.approaches?.find(a=>a.id==='gendlin');}
  function gendlinOpenTerm(index){
    const modal=document.getElementById('a3r-notion-modal'),origin=termFocus,already=modal&&!modal.hidden;
    openEditorialTerm('gendlin',index);
    if(already&&origin?.isConnected)termFocus=origin;
  }
  function gendlinTermButtons(ids){
    const terms=gendlinApproach()?.terms||[];
    return ids.map(id=>{const i=terms.findIndex(t=>t.id===id);return i<0?'':'<button type="button" class="a3r-link" onclick="Atlas3Reader.gendlinOpenTerm('+i+')">'+e(terms[i].term)+'</button>';}).join('');
  }
  function gendlinJump(id){
    if(!/^a3gendlin-(?:text-[1-8]|map-GDM0[1-8]|part-GDP01)$/.test(id))return;
    const target=document.getElementById(id);if(!target)return;
    if(!document.getElementById('a3r-notion-modal')?.hidden)closeNotion();
    for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    const focus=target.tagName==='DETAILS'?target.querySelector('summary'):target;
    if(focus){if(focus.tagName!=='SUMMARY')focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
    target.scrollIntoView({block:'start',behavior:'auto'});
  }
  function gendlinJumpButton(id,label){return '<button type="button" class="a3r-link" onclick="Atlas3Reader.gendlinJump(\''+e(id)+'\')">'+e(label)+'</button>';}
  function gendlinTermLinks(t){
    const a=gendlinApproach();if(!a)return '';
    const group=(title,html)=>html?'<h3>'+e(title)+'</h3><div class="a3r-mini-links">'+html+'</div>':'';
    const chapters=(t.chapters||[]).map(n=>a.modules[n-1]?gendlinJumpButton('a3gendlin-text-'+n,a.modules[n-1].title):'').join('');
    const maps=a.maps.filter(m=>m.terms.includes(t.id)).map(m=>gendlinJumpButton('a3gendlin-map-'+m.id,m.title)).join('');
    const parts=a.partitions.filter(p=>p.terms.includes(t.id)).map(p=>gendlinJumpButton('a3gendlin-part-'+p.id,p.title)).join('');
    return (t.status==='P'?'<p><strong>Notice provisoire :</strong> la section originale complète reste à étudier.</p>':'')+'<h3>Exemple Atlas</h3><p>'+e(t.example)+'</p><h3>Distinction</h3><p>'+e(t.distinction)+'</p>'+group('Notions associées',gendlinTermButtons(t.relatedIds||[]))+group('Dans le dossier',chapters)+group('Schémas',maps)+group('Partitions et variations',parts);
  }
  function gendlinVisual(m){
    const levels=m.levels;if(!levels)return '';
    const nodes=Object.fromEntries(m.nodes.map((n,i)=>['n'+i,n]));
    const edges=m.relations.map(([a,b,label])=>({a:'n'+m.nodes.indexOf(a),b:'n'+m.nodes.indexOf(b),label,kind:'arrow',dash:false}));
    return jungVisualSvg({n:'gendlin-'+m.id,title:m.title,nodes,edges,levels:levels.map(row=>row.map(i=>'n'+i))});
  }
  function gendlinCards(a){
    return '<section class="a3r-editorial-terms"><h2>Comprendre en images · '+a.maps.length+' cartes</h2><p>Des cartes de lecture : les relations sont également explicitées en texte. Le dessin peut défiler sur un écran étroit.</p>'+a.maps.map(m=>'<details id="a3gendlin-map-'+e(m.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+e(m.title)+'</summary><div role="region" tabindex="0" aria-label="Schéma défilable horizontalement" style="--a3jung-node:#253342;--a3jung-border:#91a5ba;--a3jung-text:#f5f7fa;--a3jung-arrow:#9eafc2;background:#17232f;border-radius:12px;padding:.5rem;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain">'+gendlinVisual(m)+'</div><p>'+e(m.note)+'</p><details><summary>Lire les relations</summary><ul>'+m.relations.map(([x,y,l])=>'<li>'+e(x)+' — '+e(l)+' — '+e(y)+'</li>').join('')+'</ul></details><div class="a3r-mini-links">'+gendlinTermButtons(m.terms)+'</div><p class="a3r-quiet">'+e(m.refs)+'</p></details>').join('')+'</section>';
  }
  function gendlinPartitions(a){
    const list=(xs,tag)=>'<'+tag+'>'+xs.map(x=>'<li>'+e(x)+'</li>').join('')+'</'+tag+'>';
    
    const practiceLinks=p=>(p.relatedPractice||[]).map(label=>{
      const salon=label.match(/^(salon-\d+) \/ /);
      if(salon)return btn('atlas3/salon/'+salon[1],label);
      if(/^JCP\d+/.test(label))return btn('atlas3/approche/jodorowsky',label);
      if(/^ANP\d+/.test(label))return btn('atlas3/approche/ansa',label);
      return '<p>'+e(label)+'</p>';
    }).join('');
    const card=p=>'<details id="a3gendlin-part-'+e(p.id)+'" class="a3r-v15-depth" style="scroll-margin-top:5rem"><summary>'+e(p.title)+' · '+e(p.duration)+'</summary><p>'+e(p.goal)+'</p><p><strong>Participants :</strong> '+e(p.participants)+' · <strong>Matériel :</strong> '+e(p.material)+'</p><h3>Déroulement</h3>'+list(p.steps,'ol')+'<h3>Variantes</h3>'+list(p.variants,'ul')+'<h3>Si le jeu se bloque</h3><p>'+e(p.failure)+'</p><h3>Retour d’expérience</h3>'+list(p.debrief,'ul')+'<p>'+e(p.boundary)+'</p><div class="a3r-mini-links">'+gendlinTermButtons(p.terms)+'</div><h3>Situations déjà présentes dans Atlas</h3><div class="a3r-mini-links">'+practiceLinks(p)+'</div><p class="a3r-quiet">'+e(p.refs)+'</p></details>';
    return '<section class="a3r-editorial-terms"><h2>Mettre en pratique · prolongement du Salon 01</h2><p>La lettre reprend le problème de l’objet refusé pour distinguer trois genèses : expérience, relation et composition. Proposition à expérimenter, non séance de Focusing.</p>'+a.partitions.map(card).join('')+'</section>';
  }
  function gendlinExpansion(d,a){
    const groups=[['E','L’essentiel'],['A','Approfondissement'],['L','Exploration libre']];
    const group=([level,title],i)=>{
      const ids=a.terms.filter(t=>t.level===level).map(t=>t.id);
      const body='<div class="a3r-mini-links">'+gendlinTermButtons(ids)+'</div>';
      return i===0?'<h3>'+e(title)+' · '+ids.length+'</h3>'+body:'<details class="a3r-v15-depth"><summary>'+e(title)+' · '+ids.length+'</summary>'+body+'</details>';
    };
    return '<section class="a3r-editorial-full" aria-label="Dossier fondateur Gendlin"><h2>Parcours de compréhension</h2><p>Huit chapitres pour comprendre comment une expérience engendre de nouvelles déterminations. Le dernier confronte cette recherche à la genèse artistique des formes. Les notions s’ouvrent dans le texte.</p><ol>'+a.modules.map((m,i)=>'<li>'+gendlinJumpButton('a3gendlin-text-'+(i+1),m.title+(m.optional?' — facultatif':''))+'</li>').join('')+'</ol><div class="a3r-prose a3r-editorial-prose">'+editorialNotions(d.html.replace('id="a3gendlin-text-1"','id="a3gendlin-text-1" open'), 'gendlin')+'</div><div class="a3r-editorial-terms"><h2>Notions à explorer · '+a.terms.length+'</h2>'+groups.map(group).join('')+'</div>'+gendlinCards(a)+gendlinPartitions(a)+'<details class="a3r-v15-depth"><summary>Sources et état du dossier</summary><p>'+e(d.edition)+' · '+e(d.source)+'</p><p>Les trois notices provisoires sont signalées dans l’exploration libre. Les livres principaux restent à collationner intégralement ; le prolongement du Salon n’a pas été testé en atelier.</p></details><div id="a3r-notion-modal" class="a3r-modal" hidden onclick="if(event.target===this)Atlas3Reader.closeNotion()"></div></section>';
  }

  function editorialExpansion(id){
    const d=window.ATLAS3_FONDATIONS?.docs?.[id];if(!d)return '';
    if(id==='ansa'&&ansaApproach()?.modules?.length)return ansaExpansion(d,ansaApproach());
    if(id==='gendlin'&&gendlinApproach()?.modules?.length)return gendlinExpansion(d,gendlinApproach());
    const entries=(d.terms||[]).map((t,i)=>({t,i})).filter(({t})=>id!=='winnicott'||!t.alias);
    const termButton=({t,i})=>'<button type="button" class="a3r-link" onclick="Atlas3Reader.openEditorialTerm(\''+id+'\','+i+')">'+e(t.term)+'</button>';
    const categories=[...new Set(entries.map(({t})=>t.category).filter(Boolean))];
    const terms=categories.length?categories.map(category=>'<section><h3>'+e(category)+'</h3><div class="a3r-mini-links">'+entries.filter(({t})=>t.category===category).map(termButton).join('')+'</div></section>').join('')+(entries.some(({t})=>!t.category)?'<div class="a3r-mini-links">'+entries.filter(({t})=>!t.category).map(termButton).join('')+'</div>':''):entries.map(termButton).join('');
    return (id==='jung'?jungReadingPath(d)+jungContents(d.html):id==='jodorowsky'?jcContents():'')+'<section class="a3r-editorial-full" aria-label="Dossier complet"><details class="a3r-section a3r-editorial-details"><summary>'+(d.edition.startsWith('Dossier de lecture')||id==='ansa'?'Lire le dossier de lecture approfondi':'Lire le dossier fondateur')+'</summary>'+
      '<div class="a3r-prose a3r-editorial-prose">'+editorialNotions(id==='jung'?jungTextAnchors(d.html):d.html,id)+'</div></details>'+
      (id==='jung'?jungVisualCards(d):id==='jodorowsky'?jcCards()+jcPartitions():'')+
      '<div class="a3r-editorial-terms"><h2>Notions à explorer'+(categories.length?' · '+entries.length+' concepts':'')+'</h2>'+(categories.length?terms:'<div class="a3r-mini-links">'+terms+'</div>')+'</div>'+
      '<p class="a3r-quiet">'+e(d.edition)+' · '+e(d.source)+'</p>'+
      '<div id="a3r-notion-modal" class="a3r-modal" hidden onclick="if(event.target===this)Atlas3Reader.closeNotion()"></div></section>';
  }
  function editorialSegments(raw,terms,counts){
    const lower=raw.toLocaleLowerCase('fr'),out=[];let cursor=0;
    const wordChar=c=>!!c&&/[\p{L}\p{N}]/u.test(c);
    while(cursor<raw.length){
      let best=null;
      for(const t of terms){
        if((counts[t.i]||0)>=2||!t.word)continue;
        let at=lower.indexOf(t.word,cursor);
        while(at>=0&&(wordChar(raw[at-1])||wordChar(raw[at+t.word.length])))at=lower.indexOf(t.word,at+1);
        if(at>=0&&(!best||at<best.at||(at===best.at&&t.word.length>best.t.word.length)))best={t,at};
      }
      if(!best){out.push({text:raw.slice(cursor)});break;}
      if(best.at>cursor)out.push({text:raw.slice(cursor,best.at)});
      const stop=best.at+best.t.word.length;
      out.push({text:raw.slice(best.at,stop),i:best.t.i});
      counts[best.t.i]=(counts[best.t.i]||0)+1;cursor=stop;
    }
    return out;
  }
  function editorialNotions(html,id){
    const d=window.ATLAS3_FONDATIONS?.docs?.[id],doc=typeof document==='object'?document:null;
    if(!doc?.createTreeWalker||!d?.terms?.length||typeof NodeFilter==='undefined')return html;
    const tpl=doc.createElement('template');tpl.innerHTML=String(html||'');
    const terms=d.terms.flatMap((t,i)=>[t.term,...(id==='gendlin'?(t.aliases||[]):[])].map(word=>({i,word:word.toLocaleLowerCase('fr')}))).sort((a,b)=>b.word.length-a.word.length);
    const counts={},nodes=[],walk=doc.createTreeWalker(tpl.content,NodeFilter.SHOW_TEXT);
    while(walk.nextNode()){
      const node=walk.currentNode,parent=node.parentElement;
      if(parent&&node.nodeValue.trim()&&!parent.closest('button,a,h1,h2,h3,h4,summary,code,pre,script,style,table'))nodes.push(node);
    }
    for(const node of nodes){
      const parts=editorialSegments(node.nodeValue,terms,counts);
      if(!parts.some(p=>p.i!==undefined))continue;
      const f=doc.createDocumentFragment();
      for(const p of parts){
        if(p.i===undefined){f.appendChild(doc.createTextNode(p.text));continue;}
        const btn=doc.createElement('button');btn.type='button';btn.className='a3r-inline-notion';
        btn.textContent=p.text;
        btn.setAttribute('onclick',"Atlas3Reader.openEditorialTerm('"+id+"',"+p.i+")");
        btn.setAttribute('aria-label','Comprendre : '+d.terms[p.i].term);
        f.appendChild(btn);
      }
      node.replaceWith(f);
    }
    return tpl.innerHTML;
  }

  function formPage(id){
    const ed=edition15(),x=ed?.forms?.find(z=>z.id===id);if(!x)return missing();
    const ref=ed.bibliography.find(z=>z.id===x.source);
    const related=x.related.map(id=>ed.chapters[id]?btn('atlas3/'+id,'Chapitre '+id.slice(-2)+' · '+ed.chapters[id].title):'').join('');
    const scenes=x.salon.map(id=>doorMap[id]?btn('atlas3/salon/'+id,doorMap[id].title):'').join('');
    const reference=ref?'<div class="a3r-v15-sources"><h3>Document et statut de vérification</h3><a href="'+e(ref.url)+'" target="_blank" rel="noopener noreferrer">'+e(ref.title)+'</a>'+
      '<p>'+e(ref.detail)+'</p><small>'+e(ref.status)+'</small></div>':'';
    const body='<div class="a3r-wrap">'+crumb('Forme théâtrale')+
      '<header class="a3r-hero"><div class="a3r-eyebrow">ÉCOLES ET FORMES DE THÉÂTRE</div><h1>'+e(x.title)+'</h1><p>'+e(x.work)+'</p></header>'+
      '<article class="a3r-v15-field a3r-levels">'+
      '<div class="a3r-v15-step a3r-discovery"><h3>1 · Découvrir : quel problème cette tradition rencontre-t-elle ?</h3><p>'+e(x.problem)+'</p></div>'+
      '<details class="a3r-v15-depth" open><summary>2 · Comprendre ce que cette école fait travailler</summary><p>'+e(x.operation)+'</p><h3>Une situation de découverte</h3><p>'+e(x.scene)+'</p></details>'+
      '<details class="a3r-v15-depth"><summary>3 · Approfondir : singularité, contrepoint et limite</summary><p>'+e(x.contrast)+'</p><p><strong>Ce qu’il ne faut pas conclure :</strong> '+e(x.limit)+'</p>'+reference+'</details></article>'+editorialExpansion(id)+(id==='mchekhov'?section('Prolonger · L’atmosphère rencontrée et imaginée',schLink()):'')+
      (theatreCore.includes(id)?'<section class="a3r-v15-related"><h2>Choisir un moyen de jeu</h2>'+btn('atlas3/ecoles','Comparer les quatre écoles')+'</section>':'')+
      '<section class="a3r-v15-related"><h2>Revenir à l’expérience</h2><p>La situation présentée est une création pédagogique d’Atlas 3. Les textes de chaque école permettent d’en approfondir les méthodes historiques.</p><div class="a3r-mini-links">'+related+scenes+'</div></section>'+
      btn('atlas3','Revenir au Théâtre du sentir')+'</div>';
    return shell(body,{title:'Atlas 3 · '+x.title,sub:'Bibliothèque des formes'});
  }

  function enquiry(id){
    const ed=edition15(),route=ed&&ed.enquiries.find(x=>x.id===id);if(!route)return missing();
    const rows=route.steps.map((step,i)=>
      '<li class="a3r-course-step"><div class="a3r-course-step-index">'+String(i+1).padStart(2,'0')+'</div><div><h3>'+e(step[1])+'</h3><p>'+e(step[2])+'</p>'+btn(step[0],'Ouvrir cette étape','a3r-action')+'</div></li>'
    ).join('');
    const kind=id==='e01'?'ENQUÊTE · SENTIR ET JOUER':'ENQUÊTE SUR LES FORMES';
    const body='<div class="a3r-wrap">'+crumb(id==='e01'?'Enquête transversale':'Enquête sur les formes')+'<header class="a3r-hero"><div class="a3r-eyebrow">'+kind+'</div>'+
      '<h1>'+e(route.title)+'</h1><p>'+e(route.question)+'</p></header><p class="a3r-v15-lead">'+e(route.intro)+'</p>'+
      '<ol class="a3r-course-steps">'+rows+'</ol>'+editorialExpansion(id)+'<p class="a3r-v15-guard"><strong>Pour préciser :</strong> '+e(route.limit)+'</p>'+
      btn('atlas3','Revenir à Atlas 3')+'</div>';
    return shell(body,{title:'Atlas 3 · '+route.title,sub:'Enquête sur les formes'});
  }


  // Eidogonie V5 : parcours transversal autonome, sans modification des dossiers fondateurs.
  const eidogonie = {"authors":{"ansa":["Luis Ansa","approche/ansa"],"gendlin":["Eugene Gendlin","approche/gendlin"],"winnicott":["Winnicott","approche/winnicott"],"jung":["Jung","approche/jung"],"jodorowsky":["Jodorowsky / Costa","approche/jodorowsky"],"mchekhov":["Michael Chekhov","forme/mchekhov"],"lecoq":["Jacques Lecoq","forme/lecoq"]},"notices":[{"id":"EID01","title":"Image de travail","definition":"Une forme imaginaire, verbale, spatiale ou motrice engage une recherche sans devoir apparaître dans la représentation.","example":"Entrer comme si le sol penchait ; conserver seulement le changement d'appui.","source":"Chekhov, The Theatre of the Future ; Gendlin, dossier V5 ch. 5.","authors":["mchekhov","gendlin"],"related":["EID04","BAC03"]},{"id":"EID02","title":"Anticipation","definition":"Une orientation de l'activité vers une situation qui n'est pas encore entièrement rencontrée. Elle ne suppose pas une visualisation consciente.","example":"Préparer un déplacement avant de découvrir la largeur du seuil.","source":"Simondon, Imagination et invention, cours 1965–1966.","authors":["gendlin","mchekhov"],"related":["EID03","BAC03"]},{"id":"EID03","title":"Médiation inventive","definition":"Une nouvelle organisation des moyens transforme un rapport problématique.","example":"Changer la position du partenaire plutôt que forcer un mouvement impossible.","source":"Simondon, Bulletin de psychologie 19-250, 1966, p. 1184.","authors":["gendlin","winnicott"],"related":["EID02","EID05"]},{"id":"EID04","title":"Incorporation","definition":"L'image modifie les moyens expressifs de l'interprète ; elle ne doit pas rester constamment représentée à l'esprit.","example":"Une cape imaginaire transforme la voix et l'attitude, sans cape visible.","source":"Chekhov, The Theatre of the Future, deuxième et troisième périodes.","authors":["mchekhov","lecoq"],"related":["EID01","BAC02"]},{"id":"EID05","title":"Objet créé","definition":"Une organisation inventée peut à son tour servir de médiation dans d'autres situations. Le rapprochement avec une partition théâtrale est une transposition Atlas.","example":"Une partition de gestes permet à une autre équipe d'explorer le même problème.","source":"Simondon, Imagination et invention, conclusion, transcription partielle.","authors":["winnicott","jodorowsky"],"related":["EID03","EID06"]},{"id":"EID06","title":"Consistance esthétique","definition":"La composition des éléments sensibles fait tenir une œuvre au-delà des perceptions et sentiments personnels du créateur.","example":"Un bruit, un espace vide et une durée composent une attente.","source":"Deleuze et Guattari, Qu'est-ce que la philosophie ?, ch. 7.","authors":["mchekhov","jodorowsky"],"related":["BAC04","EID05"]},{"id":"GUA01","title":"Production de subjectivité","definition":"Des composantes sociales, matérielles, techniques et sensibles participent à la constitution des modes d'existence.","example":"Une règle de parole change les possibilités d'initiative dans un groupe.","source":"Guattari, Chaosmose, ch. 1.","authors":["ansa","winnicott"],"related":["GUA02","GUA06"]},{"id":"GUA02","title":"Agencement de subjectivation","definition":"Les composantes d'une situation agissent par leurs rapports et leurs fonctions, pas par leur seule présence.","example":"Un microphone redistribue qui peut être entendu et quand.","source":"Guattari, Chaosmose, ch. 1.","authors":["gendlin","winnicott"],"related":["GUA01","GUA03"]},{"id":"GUA03","title":"Énonciation collective","definition":"L'expression implique plusieurs instances et dispositifs ; elle ne signifie pas unanimité ni disparition de la responsabilité personnelle.","example":"Le texte, les partenaires et le cadre de répétition orientent ensemble une prise de parole.","source":"Guattari, De la production de subjectivité, 1987.","authors":["ansa","gendlin"],"related":["GUA02","GUA07"]},{"id":"GUA04","title":"Ritournelle","definition":"Une configuration expressive peut orienter au milieu de l'indéterminé, constituer un territoire ou l'ouvrir. Une répétition quelconque n'est pas nécessairement une ritournelle.","example":"Un geste collectif prépare l'entrée dans l'espace de jeu.","source":"Deleuze et Guattari, Mille plateaux, plateau 11 ; Guattari, Chaosmose, ch. 1.","authors":["winnicott","mchekhov"],"related":["GUA05","GUA06"]},{"id":"GUA05","title":"Territoire existentiel","definition":"Un ensemble de repères donne consistance à une manière d'habiter une situation ; il ne se réduit pas à un lieu physique.","example":"Le retour régulier d'une manière de commencer une répétition rend la situation familière.","source":"Guattari, Chaosmose, ch. 1.","authors":["winnicott","ansa"],"related":["GUA04","GUA02"]},{"id":"GUA06","title":"Singularisation","definition":"Production de modes d'existence qui ne se réduisent pas aux modèles disponibles, sans impératif permanent de nouveauté.","example":"Un participant invente une manière de contribuer qui ne reproduit pas le rôle attendu.","source":"Guattari, Chaosmose, ch. 1 et 6.","authors":["jung","jodorowsky"],"related":["GUA01","GUA08"]},{"id":"GUA07","title":"Transversalité","definition":"Ouverture de rapports et d'échanges au-delà des segmentations institutionnelles habituelles, sans effacer les responsabilités.","example":"Un problème de mise en scène est discuté avec les interprètes et les techniciens.","source":"Guattari, Chaosmose, ch. 3 ; cadre institutionnel.","authors":["winnicott","ansa"],"related":["GUA03","GUA08"]},{"id":"GUA08","title":"Paradigme éthico-esthétique","definition":"Une pensée de la création de modes d'existence et de la responsabilité envers ce qu'elle fait exister, au-delà du seul art.","example":"Repenser une règle de répétition pour rendre possible une participation qui était empêchée.","source":"Guattari, Chaosmose, ch. 6.","authors":["jodorowsky","winnicott"],"related":["GUA06","EID06"]},{"id":"BAC01","title":"Imagination formelle","definition":"L'imagination travaille les figures, contours et apparences ; elle n'est pas une simple copie de la perception.","example":"Déformer la silhouette d'un arbre en une figure scénique.","source":"Bachelard, L'Eau et les Rêves, introduction.","authors":["lecoq","mchekhov"],"related":["BAC02","BAC03"]},{"id":"BAC02","title":"Imagination matérielle","definition":"Une activité imaginative orientée vers les substances et qualités de la matière, y compris en leur absence physique.","example":"Imaginer la souplesse du bois sans représenter un arbre.","source":"Bachelard, L'Eau et les Rêves, introduction.","authors":["lecoq","mchekhov"],"related":["BAC01","EID04"]},{"id":"BAC03","title":"Mobilité imaginative","definition":"La puissance de transformer les images et de passer d'une expression à une autre.","example":"Une phrase sur le silence suscite une autre organisation de l'espace.","source":"Bachelard, L'Air et les Songes, introduction.","authors":["jung","jodorowsky"],"related":["BAC04","EID01"]},{"id":"BAC04","title":"Image poétique","definition":"Une apparition expressive singulière dont la puissance ne s'épuise pas dans l'explication de ses origines.","example":"Une fenêtre qui attend le matin fait surgir une nouvelle manière de dire l'attente.","source":"Bachelard, La Poétique de l'espace, introduction.","authors":["jung","gendlin"],"related":["BAC05","BAC06","EID06"]},{"id":"BAC05","title":"Résonances","definition":"Les échos multiples que la rencontre d'une image suscite dans l'expérience du lecteur.","example":"Une phrase fait revenir le souvenir d'une chambre.","source":"Bachelard, La Poétique de l'espace, introduction III.","authors":["jung","gendlin"],"related":["BAC06","BAC04"]},{"id":"BAC06","title":"Retentissement","definition":"La reprise profonde de la puissance expressive d'une image dans la rencontre avec un lecteur, au-delà de ses associations.","example":"Une phrase fait naître une autre manière de s'exprimer ; cette réponse ne prouve pas à elle seule le retentissement.","source":"Bachelard, La Poétique de l'espace, introduction III ; référence à Minkowski.","authors":["jung","gendlin"],"related":["BAC05","BAC08"]},{"id":"BAC07","title":"Rêverie poétique","definition":"Une activité imaginative de veille susceptible d'ouvrir une expérience du monde, distincte du rêve nocturne dans le modèle de Bachelard.","example":"Laisser une phrase se transformer sans viser immédiatement une scène achevée.","source":"Bachelard, La Poétique de la rêverie, introduction.","authors":["ansa","winnicott"],"related":["BAC03","BAC04"]},{"id":"BAC08","title":"Ontologie directe de l'image","definition":"L'exigence de prendre au sérieux l'actualité et l'être propre de l'image poétique, sans en faire une ontologie générale du réel.","example":"Étudier ce qu'un vers fait apparaître avant d'en expliquer l'origine.","source":"Bachelard, La Poétique de l'espace, introduction.","authors":["jung","gendlin"],"related":["BAC04","BAC06"]}],"chapters":[{"id":"rencontre","title":"Accueillir une situation","question":"Qu'est-ce qui change quand nous cessons de tout prévoir ?","example":"Deux personnages se retrouvent. L'un tient un manteau mouillé. La distance, le poids du tissu et le silence modifient les possibilités du geste.","body":["Une rencontre n'est pas réductible à l'émotion que l'on en éprouve. L'affect au sens deleuzien concerne une variation de puissance ; le sentir désigne ici une manière de devenir sensible à une situation. Ce deuxième terme est une question propre à Atlas, non une catégorie de Deleuze.","Ansa invite à la disponibilité ; Gendlin examine l'implicite et son prolongement ; Winnicott pose les conditions relationnelles de l'initiative. Les trois démarches ne supposent ni une expérience intérieure pure ni une étape nécessaire de toute création."],"terms":["EID02","GUA01","BAC07"],"authors":["ansa","gendlin","winnicott"],"practice":{"title":"Une scène devient autre","steps":["Deux interprètes jouent la même rencontre avec une seule réplique.","Modifier une circonstance matérielle ; observer ce qui change avant de l'interpréter.","Essayer une formulation ou un geste nouveau ; conserver seulement ce qui transforme la relation fictive."],"review":"Comparer le fait observable, l'expérience rapportée si souhaitée et la décision de composition."}},{"id":"image","title":"Faire émerger une image","question":"Comment une image peut-elle ouvrir un geste sans le commander ?","example":"Un acteur imagine une pièce qui penche ; sa manière d'entrer change alors même que le décor reste horizontal.","body":["Chekhov étudie l'incorporation des images ; Bachelard leur mobilité et les qualités imaginées de la matière. Une image de travail est une ressource, pas un résultat à montrer.","Jung explore l'élaboration symbolique et la différenciation du moi ; Jodorowsky et Costa travaillent les transformations des formes et des actes. Notre fiction n'a pas besoin de supposer une origine archétypique ni un effet thérapeutique."],"terms":["EID01","EID04","BAC01","BAC02","BAC03","BAC04"],"authors":["mchekhov","lecoq","jung","jodorowsky"],"practice":{"title":"Le tissu, le mot et le plan","steps":["Choisir deux qualités imaginaires d'un tissu et explorer deux gestes.","Écrire deux phrases nées des essais ; un partenaire peut en transformer une.","Rejouer sans montrer le tissu ou sans dire la phrase qui a guidé la recherche."],"review":"Quelle relation sensible subsiste dans la forme, même lorsque le moyen de recherche disparaît ?"}},{"id":"invention","title":"Inventer avec la matière","question":"Comment le réel transforme-t-il le problème que nous cherchions à résoudre ?","example":"Une actrice découvre que la porte est trop étroite pour son déplacement prévu. Elle peut changer le geste, déplacer le décor ou composer à partir de cet obstacle.","body":["Le cycle de l'image de Simondon distingue anticipation, rencontre perceptive, organisation affectivo-émotive et invention. L'invention peut modifier les rapports entre les moyens ; l'image ne se projette pas simplement sur une matière passive.","Gendlin étudie une expression qui prolonge et transforme une expérience ; Winnicott distingue notamment la résistance de l'objet et l'empiètement. Une solution inventive n'a pas besoin d'être spectaculaire."],"terms":["EID02","EID03","EID05","BAC02"],"authors":["gendlin","winnicott","lecoq"],"practice":{"title":"Le seuil","steps":["Choisir le point d'arrivée d'une entrée avant d'essayer le mouvement.","Modifier le seuil ou la position d'un partenaire et rejouer.","Choisir un détail, essayer deux solutions et retenir celle qui sert le problème dramatique."],"review":"A-t-on résolu un problème d'exécution, transformé une contrainte en matériau ou inventé un autre problème ?"}},{"id":"milieu","title":"Transformer le milieu collectif","question":"Quelles conditions rendent possible une initiative ?","example":"Dans un groupe, seuls deux interprètes proposent des variations. Changer la disposition des chaises et l'ordre de parole ouvre d'autres possibilités.","body":["Guattari pense une production de subjectivité hétérogène. Les dispositifs, espaces et rapports sociaux participent à ce qui peut s'exprimer. Cette perspective ne réduit pas un problème à la psychologie d'une personne.","La ritournelle, chez Deleuze et Guattari, peut orienter, territorialiser ou ouvrir. Les repères fiables de Winnicott et les territoires existentiels ne sont pas synonymes. Une règle stable peut soutenir le jeu ; son changement n'est pas toujours nécessaire."],"terms":["GUA01","GUA02","GUA03","GUA04","GUA05","GUA06","GUA07","GUA08"],"authors":["winnicott","ansa","gendlin"],"practice":{"title":"Un espace qui change de fonction","steps":["Deux personnes attendent quelqu'un ; décider ensemble d'un signal d'entrée.","Changer une relation spatiale ou une règle de parole et rejouer.","Retenir ou écarter la variation ; répéter la version choisie."],"review":"Distinguer le fonctionnement du groupe, l'expérience personnelle et la qualité de la scène."}},{"id":"oeuvre","title":"Composer une œuvre","question":"Que fait exister la forme au-delà de notre expérience personnelle ?","example":"Une personne revient dans une maison méconnaissable. Au montage, la clé reste hors champ ; son bruit et une durée composent l'attente.","body":["Bachelard suspend l'explication causale pour étudier l'événement de l'image poétique et son retentissement. Une image peut transformer notre rapport au passé au lieu d'être entièrement expliquée par celui-ci.","Deleuze et Guattari distinguent les percepts et affects des perceptions et affections personnelles. La consistance d'une œuvre, sa réception et la genèse de ses moyens sont trois problèmes qui peuvent se rencontrer sans se confondre."],"terms":["EID05","EID06","BAC04","BAC05","BAC06","BAC08"],"authors":["mchekhov","jung","jodorowsky"],"practice":{"title":"La clé","steps":["Créer une version de la scène à partir d'une image de travail.","Créer une seconde version à partir d'une circonstance matérielle.","Comparer les formes, puis essayer au cinéma de faire entendre la clé avant ou après le plan."],"review":"La forme rend-elle perceptible un rapport, même sans reproduire l'émotion de l'interprète ?"}}],"sources":[["Simondon","Imagination et invention, cours 1965–1966, ouverture de la quatrième partie","https://www.persee.fr/doc/bupsy_0007-4403_1966_num_19_250_7705"],["Chekhov","The Theatre of the Future, tapuscrit","https://collections.uwindsor.ca/files/original/aaf14603c5c621a5d40a63735d020981cc99921c.pdf"],["Guattari","Chaosmosis, traduction anglaise 1995, ch. 1, 3, 6","https://postcolonial.net/wp-content/uploads/2019/05/Guattari_Felix_Chaosmosis_An_Ethico-Aesthetic_Paradigm.pdf"],["Deleuze et Guattari","Mille plateaux, plateau 11","https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_and_Guattari_Mille_Plateaux.pdf"],["Deleuze et Guattari","Qu'est-ce que la philosophie ?, ch. 7","https://web.english.upenn.edu/~cavitch/pdf-library/Deleuze_Qu_est_Ce_Que_La_Philosophie.pdf"],["Bachelard","L'Eau et les Rêves, introduction","https://classiques.uqam.ca/classiques/bachelard_gaston/eau_et_les_reves/eau_et_les_reves_intro.html"],["Bachelard","L'Air et les Songes, introduction","https://www.classiques.uqam.ca/classiques/bachelard_gaston/air_et_les_songes/air_et_les_songes_intro.html"],["Bachelard","La Poétique de l'espace, introduction","https://classiques.uqam.ca/classiques/bachelard_gaston/poetique_de_espace_3e_edition/poetique_de_espace_intro.html"],["Bachelard","La Poétique de la rêverie, introduction","https://classiques.uqam.ca/classiques/bachelard_gaston/poetique_de_la_reverie/poetique_de_la_reverie_intro.html"]]};
  const eidPath='atlas3/eidogonie';
  function eidAuthors(keys){return keys.map(k=>{const a=eidogonie.authors[k];return a?btn('atlas3/'+a[1],a[0]):'';}).join('');}
  function eidTerms(ids){return ids.map(id=>{const t=eidogonie.notices.find(x=>x.id===id);return t?btn(eidPath+'/notion/'+t.id,t.title):'';}).join('');}
  function eidPortal(){return section('Eidogonie — de l’image à l’œuvre','<p>Comment les images et les formes naissent-elles, transforment-elles une situation et deviennent-elles créatrices ? Cinq problèmes, cinq partitions et vingt-deux notions pour relier les approches du sentir aux formes artistiques.</p>'+btn(eidPath,'Explorer l’eidogonie','a3r-action'));}
  function eidPage(tail=''){
    const back=btn(eidPath,'Revenir à l’eidogonie');
    if(tail.startsWith('notion/')){
      const t=eidogonie.notices.find(x=>x.id===tail.slice(7));if(!t)return missing();
      const chapters=eidogonie.chapters.filter(c=>c.terms.includes(t.id)).map(c=>btn(eidPath+'/'+c.id,c.title)).join('');
      const body='<div class="a3r-wrap">'+crumb('Eidogonie · Notion')+'<header class="a3r-hero"><h1>'+e(t.title)+'</h1><p>'+e(t.definition)+'</p></header>'+section('Un exemple', '<p>'+e(t.example)+'</p>')+section('Notions associées','<div class="a3r-mini-links">'+eidTerms(t.related)+'</div>')+section('Approfondir dans Atlas 3','<div class="a3r-mini-links">'+eidAuthors(t.authors)+chapters+'</div>')+'<details class="a3r-section"><summary>Repère documentaire</summary><p>'+e(t.source)+'</p></details>'+back+'</div>';
      return shell(body,{title:'Eidogonie · '+t.title});
    }
    if(tail){
      const c=eidogonie.chapters.find(x=>x.id===tail);if(!c)return missing();
      const p=c.practice;
      const body='<div class="a3r-wrap">'+crumb('Eidogonie')+'<header class="a3r-hero"><h1>'+e(c.title)+'</h1><p>'+e(c.question)+'</p></header>'+section('Découvrir','<p>'+e(c.example)+'</p>')+section('Comprendre',c.body.map(x=>'<p>'+e(x)+'</p>').join(''))+section('Éprouver · '+p.title,'<ol>'+p.steps.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol><p><strong>Retour :</strong> '+e(p.review)+'</p>')+section('Notions à explorer','<div class="a3r-mini-links">'+eidTerms(c.terms)+'</div>')+section('Approfondir','<div class="a3r-mini-links">'+eidAuthors(c.authors)+'</div>')+back+'</div>';
      return shell(body,{title:'Eidogonie · '+c.title});
    }
    const cards=eidogonie.chapters.map(c=>'<section class="a3r-part"><h3>'+e(c.title)+'</h3><p>'+e(c.question)+'</p>'+btn(eidPath+'/'+c.id,'Explorer')+'</section>').join('');
    const groups=[['Image et invention','EID'],['Subjectivation et milieu','GUA'],['Imagination et poésie','BAC']].map(([title,prefix])=>'<h3>'+e(title)+'</h3><div class="a3r-mini-links">'+eidTerms(eidogonie.notices.filter(t=>t.id.startsWith(prefix)).map(t=>t.id))+'</div>').join('');
    const sources=eidogonie.sources.map(([a,t,url])=>'<li><a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+e(a+' — '+t)+'</a></li>').join('');
    const body='<div class="a3r-wrap">'+crumb('Eidogonie')+'<header class="a3r-hero"><h1>Eidogonie — de l’image à l’œuvre</h1><p>Une enquête sur la naissance, les transformations et la puissance des images et des formes. Les cinq problèmes se croisent : aucun ordre de lecture n’est imposé.</p></header>'+section('Explorer les cinq problèmes','<div class="a3r-part-grid">'+cards+'</div>')+section('Les 22 notions transversales',groups)+section('Les dossiers fondateurs','<div class="a3r-mini-links">'+eidAuthors(['ansa','gendlin','winnicott','jung','jodorowsky','mchekhov','lecoq'])+'</div>')+'<details class="a3r-section"><summary>Textes et chemins de lecture</summary><p>Les sources ont été travaillées par passages ciblés. Les introductions et ouvrages ne sont pas tous collationnés intégralement ; les partitions sont des créations pédagogiques d’Atlas.</p><ul>'+sources+'</ul></details>'+btn('atlas3','Revenir au Théâtre du sentir')+'</div>';
    return shell(body,{title:'Atlas 3 · Eidogonie'});
  }

  function orientationPage(){
    const blocks=[
      ['Rencontre et affect','Une scène change quand le partenaire retarde sa réponse. Le changement concerne ce que les personnages peuvent faire ensemble ; il ne se réduit pas à une émotion nommée.','Ansa interroge la disponibilité ; Gendlin, la manière dont une situation se précise dans l’expérience.','approche/ansa','approche/gendlin'],
      ['Différence et devenir','Un même rôle joué dans deux circonstances fait apparaître deux conduites. La variation n’est pas nécessairement la révélation d’une identité déjà donnée.','Jung explore le rapport du moi aux figures psychiques ; Jodorowsky et Costa, l’invention de formes et d’actes. Leur horizon de totalité ou d’essence ne devient pas un présupposé Atlas.','approche/jung','approche/jodorowsky'],
      ['Individuation et milieu','Un cadre de répétition redistribue les possibilités d’initiative. Les capacités ne sont pas seulement des propriétés déjà détenues par chacun.','Winnicott interroge les conditions développementales du jeu ; Simondon la genèse de l’individu et du milieu ; Guattari la subjectivation. Les trois problèmes restent distincts.','approche/winnicott','eidogonie/milieu'],
      ['Virtuel et actualisation','Une situation dramatique peut prendre plusieurs formes. Le virtuel deleuzien n’est cependant ni un catalogue de versions possibles ni un ressenti non formulé.','L’eidogonie étudie comment une forme apparaît et devient opérante ; cette enquête ne constitue pas une définition du virtuel.','eidogonie/invention','eidogonie'],
      ['Composition et percepts','Le bruit d’une clé hors champ peut construire une attente. L’œuvre ne se réduit pas aux perceptions et émotions personnelles de l’artiste.','Bachelard étudie la rencontre de l’image poétique ; Chekhov le travail de l’image dans le jeu. La consistance esthétique reste un autre problème.','eidogonie/oeuvre','forme/mchekhov']
    ];
    return shell('<div class="a3r-wrap">'+crumb('Orientation philosophique')+'<header class="a3r-hero"><h1>Une recherche sur le sentir</h1><p>Deleuze constitue notre horizon ontologique, non une grille qui oblige toutes les autres pensées à dire la même chose.</p></header>'+blocks.map(([title,example,argument,p1,p2])=>section(title,'<p>'+e(example)+'</p><p>'+e(argument)+'</p><div class="a3r-mini-links">'+btn('atlas3/'+p1,'Première piste')+btn('atlas3/'+p2,'Autre piste')+'</div>')).join('')+section('Approfondir dans les autres Atlas','<p>Ces rapprochements sont des propositions de lecture, pas de nouvelles définitions canoniques.</p><div class="a3r-mini-links">'+btn('atlas1','Atlas 1 · Deleuze')+btn('atlas2','Atlas 2 · Les œuvres')+'</div>')+btn('atlas3','Revenir au Théâtre du sentir')+'</div>',{title:'Atlas 3 · Orientation philosophique'});
  }
  function theatreComparison(){
    const rows=[
      ['stanislavski','Que cherche à accomplir le personnage ?','Fixer une action concrète et un obstacle ; jouer la même réplique avec deux tâches distinctes.','Examiner si les conduites et les adaptations changent, pas si une émotion a été produite.'],
      ['mchekhov','Comment une image transforme-t-elle l’interprétation ?','Essayer deux qualités imaginaires du même espace, sans les illustrer ni modifier le texte.','Observer ce qui se transforme dans l’allure, la voix, la relation et la composition.'],
      ['meisner','Comment la réponse du partenaire modifie-t-elle une action ?','Préparer une tâche fictive ; laisser le partenaire changer une circonstance convenue.','Comparer la réponse effective et celle anticipée. L’écoute ne supprime ni texte ni préparation.'],
      ['lecoq','Comment le mouvement devient-il forme théâtrale ?','Partir d’une qualité de matière ou de mouvement, puis la transposer dans une entrée.','Vérifier ce que la transposition rend perceptible plutôt que sa ressemblance littérale.']
    ];
    const ed=edition15();if(!ed)return missing();
    return shell('<div class="a3r-wrap">'+crumb('Comparer les écoles')+'<header class="a3r-hero"><h1>Quatre écoles, quatre problèmes</h1><p>Une scène simple : deux personnes attendent une réponse derrière une porte. Aucun souvenir personnel n’est exigé. Choisir une piste selon le problème ; il ne s’agit pas d’un cursus ni d’exercices historiques.</p></header>'+rows.map(([id,question,practice,review])=>section(ed.forms.find(f=>f.id===id).title,'<p><strong>'+e(question)+'</strong></p><p>'+e(practice)+'</p><p>'+e(review)+'</p>'+btn('atlas3/forme/'+id,'Approfondir le dossier'))).join('')+section('Comparer les résultats','<p>Conserver les circonstances de départ et comparer une variation à la fois. Distinguer ce que l’interprète rapporte, ce que le partenaire observe et ce que la forme rend perceptible. Une piste peut ne rien changer ou faire surgir un autre problème.</p>'+btn('atlas3/salon','Choisir une scène originale')+btn('atlas3/eidogonie','De l’image à l’œuvre'))+btn('atlas3','Revenir au Théâtre du sentir')+'</div>',{title:'Atlas 3 · Comparer les écoles'});
  }


  /* T01 — generated snapshot of recherche/atlas3/schmitz-v4-candidat.json. */
  const schmitz={"version":"V4-candidat","status":"Rédaction unifiée sur corpus accessible ; non intégré ; monographies non obtenues","author":"Hermann Schmitz","id":"schmitz","chapters":[{"id":"sch-01","title":"Avant de s'observer : retrouver l'expérience","example":"Un acteur entre dans une salle et se met à parler moins fort. Il peut s'être ajusté avant d'avoir isolé une raison. Que perdons-nous si nous expliquons immédiatement cette modification par son seul tempérament ?","development":"La Nouvelle Phénoménologie déplace la description de l'intériorité vers ce qui advient dans la rencontre. La critique de l'introjection est une thèse historique de Schmitz, non une histoire de toute la philosophie grecque validée ici. La méthode demande de prendre au sérieux les phénomènes tels qu'ils se présentent, sans transformer leur description en causalité universelle. Le fait subjectif est irréductible à un inventaire de propriétés observables ; il demeure néanmoins possible de discuter une interprétation. Pour Atlas, les rapports au monde et à autrui précèdent l'assignation d'une identité psychologique.","sources":"S1 ; S2 p.51 ; S3a début ; S9 §1","terms":["SCH01","SCH02","SCH14","SCH15"]},{"id":"sch-02","title":"Le corps senti et l'espace","example":"Un acteur décrit le passage d'un lieu étroit à un lieu ouvert. Le plan indique les distances ; sa description concerne la manière dont l'espace est éprouvé. Les deux documents n'ont pas le même objet.","development":"Leib et Körper ne sont pas deux substances. Il faut distinguer les régions éprouvées, l'image perceptive du corps et les repérages mesurables. Le resserrement et l'amplitude sont des tendances dynamiques, non une morale du corps. Schmitz défend la priorité de l'espace sans surface et avance un argument sur la dépendance du repérage géométrique à une expérience de l'immobilité ; cette priorité logique est une thèse à examiner, pas une donnée des mathématiques. En atelier, on peut donc faire varier la distance ou le regard puis distinguer la description des trajectoires et les éprouvés facultativement rapportés.","sources":"S1 ; S9 §§2–4,11–13","terms":["SCH03","SCH04","SCH05","SCH06","SCH07","SCH31"]},{"id":"sch-03","title":"Rencontrer un partenaire sans d'abord le représenter","example":"Deux personnes qui se croisent dans une salle réorganisent leur trajectoire sans négociation verbale. Cette capacité peut être explorée par une consigne de jeu qui conserve leur tâche plutôt que de prescrire un sentiment.","development":"L'Einleibung distingue une communication orientée vers autrui et une participation solidaire à un rythme ou à une dynamique. Les suggestions de mouvement et les caractères synesthésiques expliquent comment une figure rencontrée peut entrer dans cette communication sans qu'on doive lui attribuer une conscience. Il ne suffit pas d'observer une synchronisation pour connaître le vécu de l'autre. Une situation est porteuse de significations encore non segmentées ; nommer et distinguer celles-ci est une autre opération. Chez Meisner, le jeu sollicite la réponse au partenaire ; chez Schmitz, il s'agit d'une philosophie de la communication, pas d'une technique d'acteur.","sources":"S1 p.251–252 ; S9 §5 ; S7 registre V2","terms":["SCH08","SCH09","SCH10","SCH19","SCH20","SCH21"]},{"id":"sch-04","title":"L'atmosphère, un milieu qui ne dicte pas un sentiment","example":"Une même salle peut être vécue comme fatigante par un interprète, grave par un autre, et seulement silencieuse par un observateur. Le jeu peut rester cohérent sans que ces descriptions coïncident.","development":"Schmitz distingue plusieurs registres atmosphériques : les tonalités du corps, celles des sentiments et celles qui n'ont pas toujours un caractère émotionnel. Il distingue aussi plusieurs formes de l'espace affectif, de l'humeur non dirigée aux sentiments centrés sur un thème. L'intérêt pour Atlas est de ne pas précipiter la nomination d'une émotion : quelle qualité s'éprouve ? Existe-t-il une direction ? Un thème est-il effectivement reconnaissable ? La thèse des demi-choses ne peut être convertie en hypothèse de champs physiques. Une atmosphère perçue peut ne pas devenir le sentiment de celui qui la perçoit.","sources":"S1 ; S9 §§6–10 ; S2 p.51","terms":["SCH11","SCH12","SCH13","SCH27","SCH28","SCH29","SCH30"]},{"id":"sch-05","title":"Genèse de la personne et liberté de répondre","example":"Une réplique interrompue peut être suivie d'une reprise, d'un arrêt ou d'un changement d'adresse. Le fait de pouvoir nommer l'éprouvé et la capacité effective d'y répondre sont deux questions.","development":"La présence primitive, sa différenciation, l'auto-attribution et la situation personnelle constituent une architecture de la personne qui n'enferme pas l'ensemble du vécu dans un dedans privé. Émancipation et régression personnelles ne forment pas une hiérarchie de personnes. Elles articulent la prise de distance et l'implication. La liberté est ici abordée par la distinction entre saisie affective et prise de position ; le livre Freiheit n'a pas été lu. Il serait excessif d'en déduire une théorie complète du libre arbitre. Une répétition doit permettre la suspension ou le refus d'une variation, et ne pas évaluer l'autonomie d'un acteur d'après ses réactions corporelles.","sources":"S1 p.247–254 ; S3a sommaire ; S8 notice seulement","terms":["SCH14","SCH15","SCH16","SCH17","SCH18","SCH23","SCH24","SCH25","SCH26"]},{"id":"sch-06","title":"Les formes sensibles et l'habiter","example":"Deux salles possèdent le même mobilier. Dans l'une, les chaises sont orientées les unes vers les autres ; dans l'autre, elles sont tournées vers un mur. Ce changement crée une hypothèse de composition, non une émotion garantie.","development":"L'espace directionnel et les qualités-passerelles fournissent des distinctions pour analyser les rapports entre forme, mouvement et perception. Le dernier développement d'Atmospheric Spaces concerne l'habiter : une personne peut disposer des conditions sensibles de son espace. L'Atlas transpose cette question au décor, au rythme sonore et au cadre cinématographique. Une forme n'est pas un code émotionnel universel : comparer des variantes, y compris celles où la modification paraît sans effet. L'autonomie de la composition artistique n'est pas la propriété d'un décor supposé manipuler les sentiments.","sources":"S9 §§11–15 ; S7 registre V2 ; eidogonie V5","terms":["SCH19","SCH20","SCH21","SCH22","SCH31","SCH32"]},{"id":"sch-07","title":"Chekhov, Deleuze et les limites d'une synthèse","example":"Deux acteurs jouent un départ. L'un accueille l'atmosphère de séparation, l'autre cherche à relancer l'activité. Une même composition peut faire vivre leur écart.","development":"La classe de Chekhov du 1er décembre 1941 distingue expressément l'atmosphère de la scène et la réaction du personnage. L'atmosphère imaginée soutient l'action sans solliciter directement l'émotion personnelle. Cette proposition est une méthode de création, alors que Schmitz défend une philosophie du vécu. Il ne faut pas assimiler leurs deux usages de l'objectivité. L'eidogonie ajoute une troisième question : comment une œuvre acquiert-elle une consistance propre ? Chez Deleuze, le rapport, l'affect et la puissance relèvent d'une ontologie différente ; la primauté de la différence ne se déduit pas de l'identité absolue de Schmitz. Voir le cours Spinoza déjà repéré en V3 ; confrontation complète à Différence et répétition non revendiquée. Ansa et Gendlin permettent d'interroger disponibilité et élaboration, non de rebaptiser Leib ou Einleibung. Ces distinctions gouvernent la pratique ci-dessous.","sources":"C1 cours du 1/12/1941 ; S1 ; dossier Chekhov existant ; D1 registre V3","terms":["SCH09","SCH11","SCH12","SCH18","SCH21","SCH23","SCH24","SCH32"]}],"terms":[{"id":"SCH01","term":"Expérience vécue involontaire","definition":"Ce qui survient dans l'expérience sans avoir été projeté par la volonté.","example":"Une arrivée imprévue change l'attention portée à une porte.","distinction":"Ne pas confondre involontaire et irrationnel.","source":"S2 p.51","related":["SCH02","SCH11","SCH14"],"aliases":[]},{"id":"SCH02","term":"Introjection","definition":"Répartition des phénomènes vécus dans un intérieur psychique séparé du monde.","example":"Expliquer toute tension d'une salle exclusivement par les états privés de ses occupants.","distinction":"La critique historique de Schmitz n'est pas une réfutation de toute psychologie.","source":"S1 introduction et texte ; S9 §1","related":["SCH01","SCH03","SCH12"],"aliases":[]},{"id":"SCH03","term":"Corps senti (Leib)","definition":"Le corps dans la manifestation de ses éprouvés, distinct de sa perception externe et de sa mesure.","example":"Un espace semble se resserrer alors que les murs restent fixes.","distinction":"Ni second organisme ni champ énergétique.","source":"S1 p.253 ; S9 §4","related":["SCH04","SCH05","SCH06","SCH07"],"aliases":[]},{"id":"SCH04","term":"Corps matériel (Körper)","definition":"Le corps considéré selon ses propriétés et relations perceptibles et mesurables.","example":"On relève la distance entre deux acteurs.","distinction":"La distinction ne dispense pas de l'anatomie ou des sciences.","source":"S9 §4","related":["SCH03","SCH05","SCH31"],"aliases":[]},{"id":"SCH05","term":"Espace sans surface","definition":"Spatialité éprouvée qui n'est pas premièrement organisée en positions métriques.","example":"Une résonance semble emplir la salle.","distinction":"Ce n'est pas une dimension physique supplémentaire.","source":"S9 §§2–4","related":["SCH03","SCH04","SCH12","SCH31"],"aliases":[]},{"id":"SCH06","term":"Resserrement et amplitude","definition":"Tendances opposées de la dynamique corporelle, souvent conjointes.","example":"Une attente est éprouvée comme serrée, puis plus ouverte.","distinction":"Aucune équivalence automatique avec tristesse et joie.","source":"S1 ; S9 §4","related":["SCH03","SCH07","SCH08"],"aliases":["Contraction et expansion"]},{"id":"SCH07","term":"Dynamique vitale","definition":"Organisation mouvante des tendances au resserrement et à l'amplitude.","example":"Une même action est vécue différemment au fil de ses moments.","distinction":"Notion phénoménologique, pas énergie quantifiée.","source":"S1 ; S9 §§4–5","related":["SCH06","SCH08","SCH09"],"aliases":[]},{"id":"SCH08","term":"Communication corporelle","definition":"Rapport sensible dans lequel l'orientation corporelle se règle aussi sur ce qui survient autour de soi.","example":"Deux personnes s'évitent dans un couloir.","distinction":"L'ajustement visible ne prouve pas une expérience identique.","source":"S1 p.251 ; S9 §5","related":["SCH07","SCH09","SCH19","SCH21"],"aliases":[]},{"id":"SCH09","term":"Einleibung","definition":"Communication par couplage de dynamiques corporelles ; modes antagoniste et solidaire.","example":"S'ajuster à un regard ou jouer un rythme ensemble.","distinction":"Antagoniste n'implique pas hostilité ; solidaire n'implique pas vertu. Ne pas confondre avec incorporation imaginaire.","source":"S1 p.251 ; S9 §5","related":["SCH08","SCH10","SCH19","SCH31"],"aliases":[]},{"id":"SCH10","term":"Situation et signifiance diffuse","definition":"Ensemble cohérent de significations qui ne sont pas encore toutes isolées.","example":"On comprend qu'une réunion s'achève avant de recenser chaque signe.","distinction":"Ni vague intuition infaillible ni simple ambiguïté.","source":"S1 p.251–252","related":["SCH09","SCH14","SCH22","SCH24","SCH25"],"aliases":[]},{"id":"SCH11","term":"Implication affective","definition":"Le fait d'être personnellement concerné dans et par un éprouvé.","example":"Une remarque modifie immédiatement la manière de poursuivre une conversation.","distinction":"Être concerné ne dit pas encore pourquoi ni comment agir.","source":"S1 p.254","related":["SCH01","SCH12","SCH14","SCH23"],"aliases":[]},{"id":"SCH12","term":"Atmosphère","definition":"Qualité occupant de manière étendue l'espace éprouvé de la présence.","example":"Une salle silencieuse paraît recueillie.","distinction":"Ne pas assimiler toutes les atmosphères aux émotions ni aux décors.","source":"S9 §§6–10 ; S2 p.51","related":["SCH05","SCH11","SCH13","SCH21","SCH27"],"aliases":[]},{"id":"SCH13","term":"Demi-chose (Halbding)","definition":"Phénomène qui ne se rapporte pas à la permanence et à la causalité comme une chose matérielle ordinaire.","example":"Le vent s'interrompt puis revient.","distinction":"Ne pas substituer cette description à une explication physique.","source":"S1 p.255–256 ; S7, registre V2","related":["SCH05","SCH12","SCH31"],"aliases":["Demi-entité"]},{"id":"SCH14","term":"Fait subjectif","definition":"Fait dont la dimension d'être personnellement concerné est constitutive.","example":"La gêne que j'éprouve n'est pas le seul constat d'une posture.","distinction":"Subjectif ne signifie pas arbitraire et ne prouve pas le vécu d'autrui.","source":"S1 p.248–249 ; S3a début","related":["SCH11","SCH15","SCH17"],"aliases":[]},{"id":"SCH15","term":"Conscience de soi sans identification","definition":"Rapport immédiat à soi qui ne dépend pas de l'attribution préalable d'une propriété.","example":"Être surpris avant de se décrire comme surpris.","distinction":"Pas de découverte d'une essence personnelle cachée.","source":"S1 p.247–250","related":["SCH14","SCH16","SCH17","SCH26"],"aliases":[]},{"id":"SCH16","term":"Présent primitif","definition":"Configuration dans laquelle ici, maintenant, être, ceci et moi ne sont pas encore différenciés.","example":"Une interruption fait éprouver une présence impérieuse ; simple analogie.","distinction":"Ce n'est ni une pratique méditative ni un état à provoquer.","source":"S1 p.249–252","related":["SCH15","SCH24","SCH26"],"aliases":[]},{"id":"SCH17","term":"Auto-attribution","definition":"Opération par laquelle une détermination est reconnue comme sienne.","example":"Dire que j'ai accepté une tâche.","distinction":"L'acte de se reconnaître ne crée pas nécessairement l'éprouvé.","source":"S1 p.248–249,253","related":["SCH14","SCH15","SCH18","SCH25"],"aliases":[]},{"id":"SCH18","term":"Émancipation et régression personnelles","definition":"Articulation entre neutralisation de significations et réengagement personnel dans le vécu.","example":"Décrire une scène puis la rejouer.","distinction":"Ce ne sont ni des grades de développement ni une prescription de régression.","source":"S1 p.253","related":["SCH17","SCH23","SCH25","SCH26"],"aliases":[]},{"id":"SCH19","term":"Suggestion de mouvement","definition":"Dynamique discernable dans une forme rencontrée, même immobile.","example":"Une diagonale dans un décor paraît entraîner le regard.","distinction":"Une forme ne prescrit pas une réaction universelle.","source":"S9 §§3,5,11 ; S7 registre V2","related":["SCH08","SCH20","SCH21","SCH31"],"aliases":[]},{"id":"SCH20","term":"Caractère synesthésique","definition":"Qualité perceptible à travers des modalités sensibles différentes.","example":"Une voix et un tissu peuvent être qualifiés de doux.","distinction":"Distinct de la synesthésie neurologique.","source":"S9 §5","related":["SCH19","SCH21","SCH27"],"aliases":[]},{"id":"SCH21","term":"Qualité-passerelle","definition":"Propriété accessible dans le corps senti comme dans ce qui est rencontré, médiatrice de la communication corporelle.","example":"Une cadence entendue infléchit une marche.","distinction":"Médiation proposée, pas transfert mécanique d'émotion.","source":"S9 §§5,14","related":["SCH08","SCH09","SCH19","SCH20","SCH32"],"aliases":[]},{"id":"SCH22","term":"Situation permanente","definition":"Configuration de significations qui perdure au-delà de l'événement instantané.","example":"Une salle de répétition porte des usages récurrents.","distinction":"Sa permanence n'impose pas un ressenti collectif homogène.","source":"S7 registre V2","related":["SCH10","SCH25","SCH32"],"aliases":[]},{"id":"SCH23","term":"Prise de position envers le sentiment","definition":"Rapport personnel à l'orientation déjà engagée dans l'implication.","example":"Un acteur reprend ou suspend une action après une interruption.","distinction":"Ne garantit pas le libre arbitre et ne rend pas coupable de l'éprouvé.","source":"S1 p.254 ; S9 §10","related":["SCH11","SCH18","SCH25"],"aliases":[]},{"id":"SCH24","term":"Singularisation","definition":"Dégagement d'un élément déterminable comme exemplaire d'un genre.","example":"Nommer une interruption distincte au sein d'une situation.","distinction":"Diffère de la singularité deleuzienne ; pas d'équivalence ontologique.","source":"S1 p.250–252","related":["SCH10","SCH16","SCH26"],"aliases":[]},{"id":"SCH25","term":"Situation personnelle","definition":"Configuration de significations par laquelle la personne se rapporte à ce qui lui est propre et étranger.","example":"Réinterroger une manière habituelle d'aborder un rôle.","distinction":"Ne contient pas toute l'expérience.","source":"S1 p.252–253","related":["SCH10","SCH17","SCH18","SCH22","SCH23"],"aliases":[]},{"id":"SCH26","term":"Déploiement du présent primitif","definition":"Différenciation des dimensions d'une présence en repères distincts.","example":"Distinguer ce qui est arrivé, ce qui est attendu, ce qui arrive.","distinction":"Ne pas traiter cette genèse philosophique comme protocole de présence.","source":"S1 p.250–252 ; S3a sommaire","related":["SCH15","SCH16","SCH18","SCH24"],"aliases":[]},{"id":"SCH27","term":"Types d'atmosphères","definition":"Distinction entre tonalités corporelles, émotionnelles et non émotionnelles.","example":"Distinguer fatigue, tristesse et silence dans une même salle.","distinction":"Une seule situation peut articuler plusieurs registres.","source":"S9 §§6–10","related":["SCH03","SCH12","SCH28","SCH29","SCH30"],"aliases":[]},{"id":"SCH28","term":"Humeurs pures","definition":"Registre affectif sans direction thématique déterminée, selon la stratification de Schmitz.","example":"Un espace paraît accueillant sans objet précis de satisfaction.","distinction":"Classification philosophique, pas diagnostic d'humeur.","source":"S9 §9","related":["SCH27","SCH29","SCH30"],"aliases":[]},{"id":"SCH29","term":"Stimulations affectives non centrées","definition":"Directions affectives encore dépourvues de thème défini.","example":"Une attente diffuse se fait sentir avant que son objet soit identifié.","distinction":"Ce n'est pas une prédiction ni un pressentiment fiable.","source":"S9 §9","related":["SCH27","SCH28","SCH30","SCH31"],"aliases":[]},{"id":"SCH30","term":"Sentiments centrés thématiquement","definition":"Sentiment orienté vers un thème ; distinguer ce où il se condense et ce à propos de quoi il s'éprouve.","example":"Une joie se déploie dans un jardin, mais peut tenir à une nouvelle reçue.","distinction":"Le thème ne constitue pas à lui seul une explication causale.","source":"S9 §9","related":["SCH27","SCH28","SCH29","SCH23"],"aliases":[]},{"id":"SCH31","term":"Espace directionnel","definition":"Spatialité orientée distincte du repérage réversible par positions et distances.","example":"Saisir le mouvement d'un partenaire sans calculer ses coordonnées.","distinction":"Le modèle phénoménologique n'abolit pas la mécanique.","source":"S9 §§11–13","related":["SCH04","SCH05","SCH09","SCH19","SCH21"],"aliases":[]},{"id":"SCH32","term":"Habiter et cultiver des atmosphères","definition":"Aménager les conditions sensibles d'un lieu de vie par des formes et usages.","example":"Déplacer une chaise ou changer une qualité lumineuse.","distinction":"Composer les conditions ne garantit aucun sentiment précis.","source":"S9 §§14–15","related":["SCH12","SCH19","SCH20","SCH21","SCH22","SCH27"],"aliases":[]}],"maps":[{"id":"SCH-M01","title":"Deux descriptions d'un lieu","terms":["SCH03","SCH04","SCH05"],"spec":"Deux colonnes : plan mesurable / lieu éprouvé ; situation commune au centre, aucun lien causal."},{"id":"SCH-M02","title":"Dynamique du corps senti","terms":["SCH06","SCH07","SCH08"],"spec":"Deux pôles resserrement/amplitude avec relation dynamique ; exemple d'action, sans échelle de bien-être."},{"id":"SCH-M03","title":"Communication corporelle","terms":["SCH08","SCH09","SCH21"],"spec":"Deux personnes orientées l'une vers l'autre ; puis deux personnes orientées vers un rythme commun."},{"id":"SCH-M04","title":"Les registres atmosphériques","terms":["SCH12","SCH27","SCH28","SCH29","SCH30"],"spec":"Trois branches : corps, sentiment, non-émotionnel ; détail du sentiment en trois registres sans ordre de progrès."},{"id":"SCH-M05","title":"La forme et la perception","terms":["SCH19","SCH20","SCH21","SCH31","SCH32"],"spec":"Forme immobile, qualité ou mouvement suggéré, rapports possibles ; variantes multiples et absence possible d'effet."},{"id":"SCH-M06","title":"Être affecté, prendre position","terms":["SCH11","SCH23","SCH25"],"spec":"Saisie et orientation initiale ; plusieurs réponses possibles, y compris suspendre."},{"id":"SCH-M07","title":"Constitution de la personne","terms":["SCH14","SCH15","SCH16","SCH17","SCH18","SCH24","SCH25","SCH26"],"spec":"Présence primitive, différenciation, situation personnelle et réengagement ; non chronologie obligatoire."},{"id":"SCH-M08","title":"Trois plans du travail artistique","terms":["SCH12","SCH21","SCH23","SCH32"],"spec":"Phénoménologie de l'éprouvé (Schmitz) / recherche du jeu (Chekhov) / consistance de la composition (Atlas, horizon DG)."}],"partition":{"id":"SCH-P01","title":"Une porte, deux attentes","setup":"Deux acteurs, un observateur facultatif, une porte ouverte ou fictive, deux chaises. A doit récupérer un objet, B termine une tâche. Réplique : « Tu as entendu ? ».","passes":["Jouer une première fois sans consigne affective.","Conserver les tâches et le texte, changer seulement l'orientation des chaises ou la distance convenue.","Revenir à la disposition initiale et choisir un délai de réponse différent, convenu à l'avance.","Facultatif : essayer une atmosphère imaginative commune inspirée du travail de Chekhov, tout en autorisant des réactions différentes des personnages."],"review":"Distinguer ce qui a changé visiblement (orientation, délai, action, adresse), ce qui a éventuellement été éprouvé et ce que le spectateur a perçu dans la composition. Retenir aussi les absences de différence. Choisir la version qui sert la scène, non celle qui suscite le sentiment le plus fort.","limits":"Partition Atlas originale, non exercice historique, non test de la théorie. Pas de contact imposé, de récit intime ou de recherche d'état extrême. Chacun peut interrompre ou refuser."},"sources":[{"id":"S1","title":"Schmitz, Emotions outside the box (2011)","url":"https://link.springer.com/article/10.1007/s11097-011-9195-1","status":"Couverture cumulée du texte primaire selon V1–V3 ; dans V4 réouverture HTML l.151–155,181–184,217–231, introduction l.67–102. Collation de pages choisies rapportée en V3, pas fac-similé intégral."},{"id":"S2","title":"Les sentiments comme atmosphères (2018)","url":"https://www.persee.fr/doc/comm_0588-8018_2018_num_102_1_2889","status":"p.51 seule selon registre ; reste inaccessible dans les tentatives antérieures."},{"id":"S3","title":"Brève introduction à la nouvelle phénoménologie","url":"https://www.vrin.fr/livre/9782917957318/breve-introduction-a-la-nouvelle-phenomenologie","status":"Notice seulement ; extrait allemand S3a sommaire et premières pages selon V3, non livre complet."},{"id":"S4","title":"Atmosphères","url":"https://www.vrin.fr/livre/9782711631391/atmospheres","status":"Notice seulement ; S2 et S7 sont des chapitres traduits, non totalité du livre."},{"id":"S7","title":"L'atmosphère d'une ville (2019)","url":"https://journals.openedition.org/cps/3354","status":"Passages consignés en V2 ; accès HTML de V4 bloqué par Anubis. Ne pas déclarer une relecture."},{"id":"S8","title":"Freiheit (2007)","url":"https://philpapers.org/rec/SCHF-6","status":"Repérage, pas lecture."},{"id":"S9","title":"Atmospheric Spaces (2016), trad. Margret Vince, original allemand 2012, DOI 10.4000/ambiances.711","url":"https://journals.openedition.org/ambiances/pdf/711","status":"NOUVEAU. PDF accessible, métadonnées l.0–33 ; texte des §§1–15 consulté en fenêtres l.35–478 ; toutes les sections rencontrées, pas collation page par page. Capture indice 6 (page imprimée 6, §9) réussie, indice 7 bloquée. HTML antibot. Les traductions françaises des termes proposées ici restent de travail."},{"id":"C1","title":"Michael Chekhov, classe du 1 décembre 1941, notes Deirdre Hurst du Prey, Windsor","url":"https://collections.uwindsor.ca/files/original/9581e17a7a3a183d104d790c4db9c387d28fe2a8.pdf","status":"V4 : l.87–165,167–213 consultées ; capture indice 6 vérifiée. Pas lecture exhaustive de toutes les notes ni des éditions du livre."},{"id":"D1","title":"Deleuze, cours sur Spinoza du 3 février 1981","url":"https://deleuze.cla.purdue.edu/lecture/lecture-09-0/","status":"Repère V3, pas nouvelle lecture V4."}]};
  const schMapLayout=[{"h":230,"n":[[170,38,"Même lieu","Une salle de répétition"],[84,130,"Plan mesurable","Distances · surfaces"],[256,130,"Lieu éprouvé","Directions · qualités"]],"l":[[0,1],[0,2]],"c":"Deux descriptions d’une situation, non deux substances ni une causalité."},{"h":230,"n":[[84,52,"Resserrement","Concentration · tension"],[256,52,"Amplitude","Expansion · ouverture"],[170,159,"Corps senti","Tendances en rapport"]],"l":[[0,1],[0,2],[1,2]],"c":"Les tendances coexistent ou varient ; l’amplitude n’est pas un score de bien-être."},{"h":270,"n":[[84,44,"Personne A","Orientation"],[256,44,"Personne B","Orientation"],[84,147,"Personne A","Participation"],[256,147,"Personne B","Participation"],[170,220,"Rythme commun","Coordination possible"]],"l":[[0,1],[2,4],[3,4]],"c":"Deux configurations : communication tournée vers l’autre, ou participation à une dynamique commune."},{"h":325,"n":[[170,32,"Atmosphères","Qualités éprouvées"],[58,112,"Corporelles","Lassitude"],[170,112,"Émotionnelles","Chagrin"],[282,112,"Non émotionnelles","Silence"],[58,249,"Humeurs","Sans direction"],[170,249,"Stimulations","Direction diffuse"],[282,249,"Sentiments centrés","Thème"]],"l":[[0,1],[0,2],[0,3],[2,4],[2,5],[2,6]],"c":"Trois types ; au sein du sentiment, trois registres, sans parcours obligatoire."},{"h":280,"n":[[170,35,"Forme rencontrée","Objet · espace"],[84,120,"Qualité sensible","Caractère synesthésique"],[256,120,"Mouvement suggéré","Direction · élan"],[84,220,"Rapport possible","Participation"],[256,220,"Autre rapport","Ou aucun effet"]],"l":[[0,1],[0,2],[1,3],[2,3],[1,4],[2,4]],"c":"La composition propose des rapports ; elle ne détermine pas un vécu."},{"h":260,"n":[[170,35,"Saisie affective","Ce qui advient"],[170,115,"Prise de position","Rapport au sentiment"],[58,211,"Répondre","Agir"],[170,211,"Modifier","Réorienter"],[282,211,"Suspendre","Ne pas agir"]],"l":[[0,1],[1,2],[1,3],[1,4]],"c":"Possibilités de réponse, non protocole de contrôle ni théorie exhaustive du libre arbitre."},{"h":300,"n":[[170,37,"Présent primitif","Ici · maintenant"],[84,136,"Différenciation","Auto-attribution"],[256,136,"Situation personnelle","Singularisation"],[170,235,"Réengagement","Prise de distance / saisie"]],"l":[[0,1],[0,2],[1,2],[1,3],[2,3]],"c":"Rapports conceptuels dans la genèse de la personne ; pas d’étapes chronologiques universelles."},{"h":285,"n":[[170,33,"Une scène","Situation commune"],[170,110,"Schmitz","Décrire l’éprouvé"],[170,180,"Chekhov","Faire travailler le jeu"],[170,250,"Atlas / Deleuze","Composer des rapports"]],"l":[],"c":"Trois plans d’analyse distincts, non des degrés d’une même méthode."}];
  const schChapterMaps=[[],[0,1],[2],[3],[5,6],[4],[7]];
  const schRelated=[["chapitre-01","chapitre-02"],["chapitre-01","chapitre-02"],["chapitre-03","chapitre-13","forme/meisner"],["chapitre-01","chapitre-10","forme/mchekhov"],["chapitre-03","chapitre-13","approche/winnicott"],["chapitre-02","chapitre-10","eidogonie"],["forme/mchekhov","approche/gendlin","orientation"]];
  const schLabels={"chapitre-01":"Ce qui se donne avant les mots","chapitre-02":"Chapitre 2","chapitre-03":"Chapitre 3","chapitre-10":"Chapitre 10","chapitre-13":"Chapitre 13","forme/meisner":"Meisner","forme/mchekhov":"Michael Chekhov","approche/winnicott":"Winnicott","approche/gendlin":"Gendlin","eidogonie":"Eidogonie","orientation":"Orientation deleuzienne"};
  const schTerms=Object.fromEntries(schmitz.terms.map(t=>[t.id,t]));
  const schPath='atlas3/recherche/schmitz';
  const schLink=(label='Hermann Schmitz · Le corps senti et les atmosphères')=>btn(schPath,label);
  const schTermLinks=ids=>'<div class="a3r-mini-links">'+ids.map(id=>schTerms[id]?'<button type="button" class="a3r-link" onclick="Atlas3Reader.openSchmitzTerm(\''+id+'\')">'+e(schTerms[id].term)+'</button>':'').join('')+'</div>';
  let schTrail=[];
  function openSchmitzTerm(id,back=false){
    const t=schTerms[id],modal=document.getElementById('a3r-notion-modal');
    if(!t||!modal)return;
    if(modal.hidden||!modal.contains(document.activeElement)){termFocus=document.activeElement;schTrail=[];}
    if(back){schTrail.pop();}else if(schTrail.at(-1)!==id){schTrail.push(id);}
    const prev=schTrail.length>1?schTrail[schTrail.length-2]:null;
    termSource=null;
    modal.innerHTML='<div class="a3r-notion-dialog" role="dialog" aria-modal="true" aria-labelledby="a3r-notion-title"><button class="a3r-notion-close" type="button" onclick="Atlas3Reader.closeNotion()" aria-label="Fermer la notion">✕</button><div class="a3r-eyebrow">Hermann Schmitz</div><h2 id="a3r-notion-title">'+e(t.term)+'</h2>'+
      (prev?'<button class="a3r-link" type="button" onclick="Atlas3Reader.openSchmitzTerm(\''+prev+'\',true)">← '+e(schTerms[prev].term)+'</button>':'')+
      '<h3>Comprendre</h3><p>'+e(t.definition)+'</p><h3>Un exemple</h3><p>'+e(t.example)+'</p><h3>Distinguer</h3><p>'+e(t.distinction)+'</p><h3>Notions associées</h3>'+schTermLinks(t.related)+'<p class="a3r-quiet">Repères : '+e(t.source)+'</p><button type="button" class="a3r-link" onclick="Atlas3Reader.closeNotion()">Revenir à la lecture</button></div>';
    modal.hidden=false;modal.querySelector('.a3r-notion-close')?.focus();
  }
  function schWrap(value,max){
    const rows=[];let line='';
    for(const word of String(value).split(/\s+/)){if(line && (line+' '+word).length>max){rows.push(line);line=word;}else line+=(line?' ':'')+word;}
    if(line)rows.push(line);return rows;
  }
  function schMapSvg(i,mobile){
    const g=schMapLayout[i],small=i===3||i===5;
    const custom=i===3?[[130,37],[65,118],[130,198],[195,118],[65,280],[130,362],[195,280]]:i===5?[[130,37],[130,115],[65,200],[130,282],[195,200]]:null;
    const width=mobile?260:340,height=mobile?(i===3?408:i===5?328:g.h+18):g.h;
    const coords=g.n.map(([x,y])=>[mobile?(x===170?130:x<170?65:195):x,mobile?y+8:y]);
    const pos=mobile&&custom?custom:coords;
    const lines=g.l.map(([a,b])=>{const x=pos[a],y=pos[b];return '<line x1="'+x[0]+'" y1="'+x[1]+'" x2="'+y[0]+'" y2="'+y[1]+'" stroke="#927b60" stroke-width="1.5"/>';}).join('');
    const nodes=g.n.map(([, ,t,u],k)=>{
      const [x,y]=pos[k],narrow=mobile?x!==130:small&&k!==0&&!(i===5&&k===1),w=mobile?(narrow?122:194):(narrow?104:158),h=mobile?66:60;
      const fs=mobile?13:narrow?11:12,ss=mobile?11.5:narrow?10:11;
      const title=schWrap(t,mobile?(narrow?15:23):(narrow?13:20)),sub=schWrap(u,mobile?(narrow?17:26):(narrow?15:23));
      const total=title.length*(fs+1)+sub.length*(ss+1)+3;let at=y-total/2;
      const text=(rows,size,color,bold)=>rows.map(row=>{at+=size+1;return '<text x="'+x+'" y="'+at+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'"'+(bold?' font-weight="600"':'')+'>'+e(row)+'</text>';}).join('');
      const a=text(title,fs,'#253b40',true);at+=3;const b=text(sub,ss,'#445b60',false);
      return '<g><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="8" fill="'+(k===0?'#e3ece8':'#faf6ee')+'" stroke="#ab9a80"/>'+a+b+'</g>';
    }).join('');
    return '<svg class="'+(mobile?'a3r-sch-mobile':'a3r-sch-wide')+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+e(g.c)+'">'+lines+nodes+'</svg>';
  }
  function schMap(i){
    const m=schmitz.maps[i],g=schMapLayout[i];
    return '<figure class="a3r-sch-map"><h3>'+e(m.title)+'</h3>'+schMapSvg(i,false)+schMapSvg(i,true)+'<figcaption>'+e(g.c)+'</figcaption>'+schTermLinks(m.terms)+'</figure>';
  }
  const schInline=[
    [['introjection','SCH02'],['fait subjectif','SCH14']],
    [['Leib','SCH03'],['Körper','SCH04'],['resserrement et l’amplitude','SCH06'],['espace sans surface','SCH05']],
    [['Einleibung','SCH09'],['suggestions de mouvement','SCH19'],['caractères synesthésiques','SCH20']],
    [['registres atmosphériques','SCH27'],['humeur non dirigée','SCH28'],['sentiments centrés sur un thème','SCH30'],['demi-choses','SCH13']],
    [['présence primitive','SCH16'],['auto-attribution','SCH17'],['situation personnelle','SCH25'],['Émancipation et régression personnelles','SCH18'],['prise de position','SCH23']],
    [['espace directionnel','SCH31'],['qualités-passerelles','SCH21'],['habiter','SCH32']],
    [['atmosphère de la scène','SCH12'],['Leib','SCH03'],['Einleibung','SCH09']]
  ];
  function schInlineText(c,i){
    const raw=c.development,spans=[];
    for(const [word,id] of schInline[i]){
      const needle=word.replace(/’/g,"'"),start=raw.indexOf(needle);
      if(start>=0&&schTerms[id])spans.push({start,end:start+needle.length,id});
    }
    spans.sort((a,b)=>a.start-b.start);
    let html='',last=0;
    for(const x of spans){if(x.start<last)continue;html+=e(raw.slice(last,x.start))+'<button class="a3r-sch-inline" type="button" onclick="Atlas3Reader.openSchmitzTerm(\''+x.id+'\')">'+e(raw.slice(x.start,x.end))+'</button>';last=x.end;}
    return html+e(raw.slice(last));
  }
  function schResearchPortal(){
    return '<section class="a3r-transversal-after"><h2>Approfondir une question</h2><p>Corps, espace et relation : pourquoi un même lieu n’est-il pas éprouvé de la même manière ?</p>'+schLink()+'</section>';
  }
  function schPage(){
    const chapters=schmitz.chapters.map((c,i)=>'<details class="a3r-section" id="'+e(c.id)+'"'+(i===0?' open':'')+'><summary><span class="a3r-section-count">'+String(i+1).padStart(2,'0')+'</span>'+e(c.title)+'</summary><div class="a3r-prose"><h3>Découvrir</h3><p>'+e(c.example)+'</p><h3>Comprendre</h3><p>'+schInlineText(c,i)+'</p>'+schTermLinks(c.terms)+schChapterMaps[i].map(schMap).join('')+'<h3>Prolonger la question</h3><div class="a3r-mini-links">'+schRelated[i].map(p=>btn('atlas3/'+p,schLabels[p])).join('')+'</div><p class="a3r-quiet">Repères : '+e(c.sources)+'</p></div></details>').join('');
    const p=schmitz.partition;
    const sources=schmitz.sources.map(s=>'<li><strong>'+e(s.id)+'</strong> · <a href="'+e(s.url)+'" target="_blank" rel="noopener noreferrer">'+e(s.title)+'</a><p>'+e(s.status)+'</p></li>').join('');
    const body='<div class="a3r-wrap">'+crumb('Corps, espace et relation')+'<header class="a3r-hero"><h1>Hermann Schmitz — Le corps senti et les atmosphères</h1><p>Deux personnes entrent dans la même pièce sans l’éprouver de la même manière. Comment une situation nous affecte-t-elle avant que nous la nommions ?</p></header>'+section('Explorer les sept problèmes','<div class="a3r-reader-controls"><button type="button" onclick="Atlas3Reader.toggleSections(true)">Tout ouvrir</button><button type="button" onclick="Atlas3Reader.toggleSections(false)">Tout refermer</button></div><div class="a3r-sections">'+chapters+'</div>')+
      section('Éprouver · '+p.title,'<p>'+e(p.setup)+'</p><ol>'+p.passes.map(s=>'<li>'+e(s)+'</li>').join('')+'</ol><p><strong>Retour :</strong> '+e(p.review)+'</p><p class="a3r-quiet">'+e(p.limits)+'</p>')+
      '<details class="a3r-section"><summary>Lexique · 32 notions</summary><div class="a3r-prose">'+schTermLinks(schmitz.terms.map(t=>t.id))+'</div></details>'+
      '<details class="a3r-section"><summary>Textes et état documentaire</summary><div class="a3r-prose"><p>Reconstruction sur le corpus accessible ; monographies principales non obtenues intégralement. Formulations françaises de travail.</p><ul>'+sources+'</ul></div></details>'+btn('atlas3','Revenir au Théâtre du sentir')+'</div>';
    return shell(body,{title:'Atlas 3 · Hermann Schmitz',sub:'Corps, espace et relation'});
  }

  function index(){
    const parts=data.parts.map(part=>{
      const links=part.chapters.map(id=>{const c=chapterMap[id];return '<li>'+btn(chapterPath(id),String(c.number).padStart(2,'0')+' · '+c.title,'a3r-chapter-link')+'</li>';}).join('');
      return '<section class="a3r-part"><div class="a3r-eyebrow">Partie '+e(part.id)+'</div><h3>'+e(part.title)+'</h3><p>'+e(part.introduction)+'</p><ul>'+links+'</ul></section>';
    }).join('');
    const body=`<div class="a3r-wrap"><header class="a3r-hero"><h1>Le Théâtre du sentir</h1><p>Une recherche philosophique, existentielle et artistique sur le sentir. Comment les rencontres, le corps, les images et les relations ouvrent-ils des manières d’exister et de créer ?</p></header>
      <section class="a3r-salon-portal"><h2>Commencer par une expérience</h2><p>Sept scènes originales à lire, observer ou interpréter. Les personnages, les gestes et les variations de jeu deviennent la matière d’une exploration sensible.</p>${btn('atlas3/salon','Explorer les sept scènes','a3r-action')}${btn('atlas3/chapitre-01','Partir du quotidien')}${btn('atlas3/ecoles','Choisir un moyen de jeu')}</section>
      <section class="a3r-theory-after" aria-labelledby="a3r-theory-heading"><h2 id="a3r-theory-heading">Explorer sa propre expérience</h2><p class="a3r-entry-intro">Quinze chapitres répartis en cinq parties : partir d’une situation concrète, comprendre ce qu’elle révèle, approfondir les idées, puis essayer une variation dans sa vie quotidienne. Aucun ordre n’est imposé.</p><div class="a3r-part-grid">${parts}</div></section>
      ${formsIndex()}
      ${approachesIndex()}
      ${schResearchPortal()}
      ${eidPortal()}
      <section class="a3r-transversal-after"><h2>Le sol philosophique</h2><p>Immanence, différence, devenir, affect et individuation : l’orientation deleuzienne et ses confrontations avec nos cinq fondations.</p>${btn('atlas3/orientation','Comprendre notre orientation')}</section>
      ${enquiriesIndex()}
      <section class="a3r-transversal-after"><h2>Passerelles entre les trois Atlas</h2><p>Aborder une question du sentir par la création de concepts dans Atlas 1 ou par la construction des œuvres dans Atlas 2.</p><div class="a3r-mini-links">${data.passerelles.map(p=>btn('atlas3/passerelle/'+p.id,p.title)).join('')}</div></section>
    </div>`;
    return shell(body,{title:'Atlas 3 · Théâtre du sentir',sub:'Se connaître · S’exprimer · Rencontrer'});
  }

  // V1.6.2 : notions dans le texte, pas seulement dans la boussole.
  // Conserver la structure HTML : pas de remplacements dans les balises ou les liens.
  const situatedAliases={
    'chapitre-01':[['sensation','représentation'],['impression']],
    'chapitre-02':[['attention divisée','division de l’attention'],['surveillance de soi']],
    'chapitre-03':[['réception'],['transformation vécue']],
    'chapitre-04':[['moi sociaux','moi social'],['présentation de soi']],
    'chapitre-05':[['habitude'],['parties','personnages']],
    'chapitre-06':[['finitude'],['responsabilité']],
    'chapitre-07':[['mémoire involontaire'],['mémoire-habitude','souvenir-habitude']],
    'chapitre-08':[['reconstruction narrative'],['témoignage','fiction']],
    'chapitre-09':[['monde possible','faire comme si'],['empathie','appropriation']],
    'chapitre-10':[['action dramatique'],['si imaginaire']],
    'chapitre-11':[['acte de parole','actes de parole'],['silence']],
    'chapitre-12':[['proposition de jeu','offre'],['partition ouverte']],
    'chapitre-13':[['considération intérieure'],['Je–Tu','Je–Cela']],
    'chapitre-14':[['écoute'],['refus']],
    'chapitre-15':[['invention commune'],['désaccord']]
  };
  function linkSituatedNotions(fragment,chapterId,sharedCounts){
    const g=guide.chapters[chapterId],doc=typeof document==='object'?document:null;
    if(!g?.terms?.length||!doc?.createElement||!doc?.createTreeWalker||typeof NodeFilter==='undefined')return fragment;
    const tpl=doc.createElement('template');
    tpl.innerHTML=String(fragment||'');
    const terms=g.terms.flatMap((t,i)=>{
      const choices=[t.title,...(situatedAliases[chapterId]?.[i]||[])];
      return [...new Set(choices)].filter(s=>s.length>=4).map(s=>({i,needle:s.toLocaleLowerCase('fr')}));
    }).sort((a,b)=>b.needle.length-a.needle.length);
    const counts=sharedCounts||Array(g.terms.length).fill(0),textNodes=[];
    const walker=doc.createTreeWalker(tpl.content,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode,parent=node.parentElement;
      if(!parent||!node.nodeValue.trim()||parent.closest('button,a,h1,h2,h3,summary,code,pre,script,style'))continue;
      textNodes.push(node);
    }
    for(const node of textNodes){
      const raw=node.nodeValue,lower=raw.toLocaleLowerCase('fr');
      let best=null;
      for(const term of terms){
        if(counts[term.i]>=3)continue;
        const pos=lower.indexOf(term.needle);
        if(pos<0)continue;
        const a=pos===0?'':raw[pos-1],b=raw[pos+term.needle.length]||'';
        if((a&&/[\p{L}\p{N}]/u.test(a))||(b&&/[\p{L}\p{N}]/u.test(b)))continue;
        if(!best||pos<best.pos||(pos===best.pos&&term.needle.length>best.term.needle.length))best={pos,term};
      }
      if(!best)continue;
      const frag=doc.createDocumentFragment();
      const label=raw.slice(best.pos,best.pos+best.term.needle.length);
      frag.appendChild(doc.createTextNode(raw.slice(0,best.pos)));
      const button=doc.createElement('button');
      button.type='button';
      button.className='a3r-inline-notion';
      button.textContent=label;
      button.setAttribute('onclick',"Atlas3Reader.openNotion('"+chapterId+"',"+best.term.i+")");
      button.setAttribute('aria-label','Comprendre la notion : '+g.terms[best.term.i].title);
      frag.appendChild(button);
      frag.appendChild(doc.createTextNode(raw.slice(best.pos+best.term.needle.length)));
      node.replaceWith(frag);counts[best.term.i]++;
    }
    return tpl.innerHTML;
  }

  function chapter(id){
    const c=chapterMap[id];if(!c)return missing();
    const evidence=sourceAudit.chapters[id];
    const part=data.parts.find(p=>p.id===c.part_id);
    const g=guide.chapters[id];
    const k=critical.chapters[id];
    const pos=data.chapters.findIndex(x=>x.id===id);
    const prev=data.chapters[pos-1], next=data.chapters[pos+1];
    const notionCounts=Array(g?.terms?.length||0).fill(0);
    const sections=c.sections.map((s,i)=>`<details class="a3r-section" id="${e(s.id)}"${i===0?' open':''}><summary><span class="a3r-section-count">${String(i+1).padStart(2,'0')}</span><span>${e(s.title)}</span></summary><div class="a3r-prose">${linkSituatedNotions(s.html,id,notionCounts)}</div></details>`).join('');
    const terms=g?.terms?.map((t,i)=>`<button type="button" class="a3r-term-chip" onclick="Atlas3Reader.openNotion('${e(c.id)}',${i})">${e(t.title)}</button>`).join('')||'';
    const readingCompass=g?`<aside class="a3r-compass" aria-label="Boussole du chapitre"><div class="a3r-eyebrow">REPÈRES DE LECTURE · SITUATION VÉCUE</div><p class="a3r-compass-scene">${e(g.scene)}</p><h2>${e(g.question)}</h2><p><strong>Attention :</strong> ${e(g.limit)}</p><details class="a3r-term-collection"><summary>Notions à approfondir dans ce chapitre</summary><div class="a3r-term-list">${terms}</div></details></aside>`:'';
    const courses=guide.routes.filter(r=>r.stops.some(s=>s.path===chapterPath(id))).map(r=>btn(parcoursPath(r.id),r.title)).join('');
    const criticalBlock=k?`<aside class="a3r-critical"><div class="a3r-eyebrow">ÉPROUVER LA QUESTION</div><h2>${e(k.title)}</h2><p class="a3r-critical-intro">Une seconde situation permet de distinguer ce que l’on observe, ce que l’on interprète et les conséquences que l’on en tire.</p>${k.paragraphs.map(p=>`<p>${e(p)}</p>`).join('')}<p class="a3r-critical-limit"><strong>À distinguer :</strong> ${e(k.limit)}</p><button type="button" class="a3r-link" onclick="Atlas3Reader.jumpToSection('${e(k.source)}')">Revenir au passage source</button></aside>`:'';
    const relatedCourses=courses?`<aside class="a3r-course-rel"><div class="a3r-eyebrow">CHEMINS DE LECTURE · FACULTATIFS</div><p>Cette question traverse également un parcours de situations. Vous pouvez y entrer ou poursuivre ce chapitre seul.</p><div class="a3r-mini-links">${courses}</div></aside>`:'';
    const doors=(c.salon_portes||[]).map(d=>doorMap[d]?btn(doorPath(d),doorMap[d].title):'').join('');
    const evidenceHtml=evidence?`<div class="a3r-evidence"><h3>Vérification documentaire ciblée · ${e(evidence.degree)}</h3><p><b>Énoncé :</b> ${e(evidence.claim)}</p><p>${e(evidence.evidence)}</p><p><b>Réserve :</b> ${e(evidence.limit)}</p>${evidence.url?`<p><a href="${e(evidence.url)}" target="_blank" rel="noopener noreferrer">Consulter la source contrôlée</a></p>`:''}<small>Ce contrôle ne certifie pas l'ensemble du chapitre ni des pratiques décrites.</small></div>`:'';
    const bridge=data.passerelles.filter(p=>p.chapter_id===c.id).map(p=>`<aside class="a3r-bridge-card"><div class="a3r-eyebrow">CHEMIN TRANSVERSAL · FACULTATIF</div><h2>${e(p.title)}</h2><p>Un détour vers un autre Atlas pour transformer une question de ce chapitre sans en remplacer la lecture.</p>${btn('atlas3/passerelle/'+p.id,'Emprunter la passerelle','a3r-action')}</aside>`).join('');
    const footerLinks=[prev?btn(chapterPath(prev.id),'Chapitre '+String(prev.number).padStart(2,'0')+' · '+prev.title):'',next?btn(chapterPath(next.id),'Chapitre '+String(next.number).padStart(2,'0')+' · '+next.title):''].filter(Boolean).join('');
    const body=`<div class="a3r-wrap">${crumb('Chapitre '+String(c.number).padStart(2,'0'))}<header class="a3r-hero"><div class="a3r-eyebrow">PARTIE ${e(c.part_id)} · ${e(part?.title || '')} · CHAPITRE ${String(c.number).padStart(2,'0')}</div><h1>${e(c.title)}</h1><div class="a3r-prose a3r-intro">${c.introduction_html}</div></header>${note}${practiceCompass(id)}${['chapitre-01','chapitre-02','chapitre-03','chapitre-10','chapitre-13'].includes(id)?section('Prolonger · Corps, espace et relation',schLink()):''}${readingCompass}${chapterSupplement(id)}${bridge}<div class="a3r-reader-controls"><span>${c.sections.length} sections · lecture libre</span><button type="button" onclick="window.Atlas3Reader.toggleSections(true)">Tout ouvrir</button><button type="button" onclick="window.Atlas3Reader.toggleSections(false)">Tout refermer</button></div><div class="a3r-sections">${sections}</div>${c.pour_poursuivre_html?section('Poursuivre la lecture',`<div class="a3r-prose">${c.pour_poursuivre_html}</div>`):''}${doors?section('Explorer les scènes associées',`<div class="a3r-mini-links">${doors}</div>`):''}${criticalBlock}${relatedCourses}<details class="a3r-sources"><summary>Sources, lectures et limites</summary><div class="a3r-prose">${evidenceHtml}${verifiedAtlas3Sources(c.sources_html)}</div></details><div class="a3r-prevnext">${footerLinks}</div>${btn('atlas3','Revenir aux quinze chapitres')}<div id="a3r-notion-modal" class="a3r-modal" hidden onclick="if(event.target===this)Atlas3Reader.closeNotion()"></div></div>`;
    return shell(body,{title:'Atlas 3 · '+c.title,sub:'Partie '+c.part_id});
  }
  function parcours(id){
    const r=guide.routes.find(x=>x.id===id);
    if(!r)return missing();
    const steps=r.stops.map((s,i)=>`<li class="a3r-course-step"><div class="a3r-course-step-index">${String(i+1).padStart(2,'0')}</div><div><h3>${e(s.label)}</h3><p>${e(s.note)}</p>${btn(s.path,'Entrer dans cette étape','a3r-action')}</div></li>`).join('');
    const body=`<div class="a3r-wrap">${crumb('Parcours facultatif')}<header class="a3r-hero"><div class="a3r-eyebrow">PARCOURS D'EXPÉRIENCE · ${r.stops.length} ÉTAPES</div><h1>${e(r.title)}</h1><p>${e(r.question)}</p></header><div class="a3r-course-intro"><p>${e(r.introduction)}</p><p>Aucune étape n'est obligatoire. Il ne s'agit ni d'un test ni d'un programme de transformation.</p></div><ol class="a3r-course-steps">${steps}</ol>${btn('atlas3','Revenir au Théâtre du sentir')}</div>`;
    return shell(body,{title:'Atlas 3 · '+r.title,sub:'Parcours libre'});
  }
  function salon(){
    const cards=data.salon.doors.map(d=>`<article class="a3r-door"><div class="a3r-eyebrow">PORTE ${String(d.number).padStart(2,'0')}</div><h2>${e(d.title)}</h2>${btn(doorPath(d.id),'Entrer dans cette scène','a3r-action')}</article>`).join('');
    return shell(`<div class="a3r-wrap">${crumb()}<header class="a3r-hero"><div class="a3r-eyebrow">ATLAS 3 · ESPACE DE SCÈNES</div><h1>Le Salon des possibles</h1><p>Sept petites pièces autonomes à lire ou jouer, chacune construite autour d'une situation et d'un événement. Les propositions de jeu initiales restent accessibles.</p></header><div class="a3r-door-grid">${cards}</div>${btn('atlas3','Revenir au sommaire')}</div>`,{title:'Atlas 3 · Salon',sub:'Sept portes'});
  }
  function door(id){
    const d=doorMap[id];if(!d)return missing();
    const newScene=salonEdition.scenes.find(s=>s.id===id);
    const stage=newScene?`<article class="a3r-scene" aria-label="Nouvelle pièce originale"><div class="a3r-eyebrow">SALON V2 · ${e(newScene.form)}</div><h2>${e(newScene.title)}</h2><p class="a3r-scene-cast">${e(newScene.cast)}</p>${newScene.parts.map((text,i)=>`<div class="a3r-scene-part"><p>${e(text)}</p></div>`).join('')}<details class="a3r-scene-interpretation"><summary>Comprendre ce qui se joue</summary><p>${e(newScene.reading)}</p><p><strong>Limite de lecture :</strong> ${e(newScene.limit)}</p></details></article>`:'';
    const oldScene=newScene?`<details class="a3r-original-scene"><summary>Explorer librement : proposition initiale</summary><div class="a3r-prose">${d.html}</div></details>`:`<article class="a3r-prose a3r-door-text">${d.html}</article>`;
    const related=data.relations.filter(r=>r.salon_door_id===id).map(r=>chapterMap[r.chapter_id]).filter(Boolean);
    const links=related.map(c=>btn(chapterPath(c.id),'Chapitre '+String(c.number).padStart(2,'0')+' · '+c.title)).join('');
    const body=`<div class="a3r-wrap">${crumb('Porte '+String(d.number).padStart(2,'0'))}<header class="a3r-hero"><div class="a3r-eyebrow">SALON DES POSSIBLES · PORTE ${String(d.number).padStart(2,'0')}</div><h1>${e(d.title)}</h1><p>Une petite pièce originale à lire, puis éventuellement à jouer ; l’exploration initiale reste facultative.</p></header>${stage}${doorSupplement(id)}${oldScene}${related.length?section('Retrouver la question dans les chapitres',`<div class="a3r-mini-links">${links}</div>`):''}${btn('atlas3/salon','Revenir aux sept portes')}</div>`;
    return shell(body,{title:'Salon · '+d.title,sub:'Atlas 3'});
  }
  function passerelle(id){
    const p=data.passerelles.find(x=>x.id===id);if(!p)return missing();
    const c=chapterMap[p.chapter_id];if(!c)return missing();
    const target=p.atlas2_target?{path:'atlas2-work/'+p.atlas2_target,label:'Lire Jeanne Dielman dans Atlas 2',sub:'Atlas 2 ↔ Atlas 3'}:
      p.atlas1_target?{path:p.atlas1_target,label:'Lire Hume dans Atlas 1',sub:'Atlas 1 ↔ Atlas 3'}:null;
    const jump=target?btn(target.path,target.label,'a3r-action'):'';
    const back=btn(chapterPath(c.id),'Revenir au chapitre '+String(c.number).padStart(2,'0'));
    const bridgeText=p.html.replace(/^<h1>[\s\S]*?<\/h1>\s*/,'');
    const body=`<div class="a3r-wrap a3r-bridge">${crumb('Passerelle')}<header class="a3r-hero"><div class="a3r-eyebrow">CHEMIN TRANSVERSAL · PROPOSITION ÉDITORIALE</div><h1>${e(p.title)}</h1><p>Un détour facultatif depuis le chapitre ${String(c.number).padStart(2,'0')}. La question change ; aucun Atlas n'est réduit à l'autre.</p></header><div class="a3r-bridge-actions">${back}${jump}</div><article class="a3r-prose a3r-bridge-text">${bridgeText}</article><div class="a3r-bridge-actions">${back}${jump}</div><p class="a3r-quiet">Passerelle facultative et réversible. Le statut de consultation des sources et les lectures originales demeurent distincts.</p></div>`;
    return shell(body,{title:'Passerelle · '+p.title,sub:target?.sub||'Atlas 3'});
  }
  function missing(){return shell(`<div class="a3r-wrap"><h1>Page introuvable</h1>${btn('atlas3','Revenir à Atlas 3')}</div>`,{title:'Atlas 3'});}
  function renderAtlas3(){
    const path=typeof current==='function'?current(): 'atlas3';
    const tail=String(path).replace(/^atlas3\/?/,'');
    if(!tail)return index();
    if(tail==='recherche/schmitz')return schPage();
    if(tail==='orientation')return orientationPage();
    if(tail==='ecoles')return theatreComparison();
    if(tail==='eidogonie')return eidPage();
    if(tail.startsWith('eidogonie/'))return eidPage(tail.slice(10));
    if(tail.startsWith('parcours/'))return parcours(tail.slice(9));
    if(tail.startsWith('enquete/'))return enquiry(tail.slice(8));
    if(tail.startsWith('forme/'))return formPage(tail.slice(6));
    if(tail.startsWith('approche/'))return approachPage(tail.slice(9));
    if(tail==='salon')return salon();
    if(tail.startsWith('salon/'))return door(tail.slice(6));
    if(tail.startsWith('passerelle/'))return passerelle(tail.slice(11));
    if(tail.startsWith('chapitre-'))return chapter(tail);
    return missing();
  }
  let termSource=null,termFocus=null;
  let winnicottTrail=[];
  function closeNotion(){
    const modal=document.getElementById('a3r-notion-modal');if(!modal)return;
    modal.hidden=true;modal.innerHTML='';winnicottTrail=[];schTrail=[];
    const origin=termFocus;termFocus=null;termSource=null;
    if(origin?.isConnected)origin.focus({preventScroll:true});
  }

  function openEditorialTerm(id,index,back=false){
    const d=window.ATLAS3_FONDATIONS?.docs?.[id],t=d?.terms?.[index],modal=document.getElementById('a3r-notion-modal');
    if(!modal||!t)return;
    if(id==='winnicott'&&t.id){
      if(t.alias){const canonical=d.terms.findIndex(x=>x.id===t.id&&!x.alias);if(canonical>=0)openEditorialTerm(id,canonical,back);return;}
      termSource=null;
      if(modal.hidden||!modal.contains(document.activeElement)){termFocus=document.activeElement;winnicottTrail=[];}
      if(!back&&winnicottTrail.at(-1)!==index)winnicottTrail.push(index);
      const previous=winnicottTrail.length>1?winnicottTrail[winnicottTrail.length-2]:null;
      const returnLink=previous===null?'':'<button type="button" class="a3r-link" onclick="Atlas3Reader.openEditorialTerm(\'winnicott\','+previous+',true)">← '+e(d.terms[previous].term)+'</button>';
      if(back&&winnicottTrail.at(-1)!==index)winnicottTrail.pop();
      const showBack=back?(winnicottTrail.length>1?'<button type="button" class="a3r-link" onclick="Atlas3Reader.openEditorialTerm(\'winnicott\','+winnicottTrail[winnicottTrail.length-2]+',true)">← '+e(d.terms[winnicottTrail[winnicottTrail.length-2]].term)+'</button>':''):returnLink;
      const related=(t.related||[]).filter(i=>Number.isInteger(i)&&d.terms[i]&&!d.terms[i].alias).map(i=>'<button type="button" class="a3r-link" onclick="Atlas3Reader.openEditorialTerm(\'winnicott\','+i+')">'+e(d.terms[i].term)+'</button>').join('');
      const section=(label,value)=>value?'<h3>'+e(label)+'</h3><p>'+e(value)+'</p>':'';
      modal.innerHTML='<div class="a3r-notion-dialog" role="dialog" aria-modal="true" aria-labelledby="a3r-notion-title">'+
        '<button class="a3r-notion-close" type="button" onclick="Atlas3Reader.closeNotion()" aria-label="Fermer la notion">✕</button>'+
        '<div class="a3r-eyebrow">WINNICOTT · NOTION '+e(t.id.toUpperCase())+'</div><h2 id="a3r-notion-title">'+e(t.term)+'</h2>'+
        showBack+section('Le problème',t.problem)+section('Comprendre',t.definition)+section('Éprouver / transposer',t.example)+
        (t.depth?'<details><summary>Approfondir</summary><p>'+e(t.depth)+'</p></details>':'')+
        (related?'<h3>Notions liées</h3><div class="a3r-mini-links">'+related+'</div>':'')+
        (t.source?'<p class="a3r-quiet">Références du dossier : '+e(t.source)+'</p>':'')+
        '<button class="a3r-link" type="button" onclick="Atlas3Reader.closeNotion()">Revenir à la lecture</button></div>';
      modal.hidden=false;modal.querySelector('.a3r-notion-close')?.focus();return;
    }
    termSource=null;
    if(modal.hidden||!modal.contains(document.activeElement))termFocus=document.activeElement;
    modal.innerHTML='<div class="a3r-notion-dialog" role="dialog" aria-modal="true" aria-labelledby="a3r-notion-title">'+
      '<button class="a3r-notion-close" type="button" onclick="Atlas3Reader.closeNotion()" aria-label="Fermer la notion">✕</button>'+
      '<div class="a3r-eyebrow">NOTION SITUÉE</div><h2 id="a3r-notion-title">'+e(t.term)+'</h2><p>'+e(t.definition)+'</p>'+
      (t.source?'<p class="a3r-quiet">'+e(t.source)+'</p>':'')+(id==='jung'&&t.sourceUrl&&/^https:\/\//.test(t.sourceUrl)?'<p><a class="a3r-link" href="'+e(t.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Consulter le texte de Jung</a></p><p class="a3r-quiet">'+e(t.sourceStatus||'')+'</p>':'')+(id==='jung'?jungTermLinks(t.term):id==='jodorowsky'?jcTermLinks(t):id==='ansa'&&ansaApproach()?.modules?.length?ansaTermLinks(t):id==='gendlin'&&gendlinApproach()?.modules?.length?gendlinTermLinks(t):'')+'<button class="a3r-link" type="button" onclick="Atlas3Reader.closeNotion()">Revenir à la lecture</button></div>';
    modal.hidden=false;modal.querySelector('.a3r-notion-close')?.focus();
  }

  function openNotion(chapterId,index){
    const g=guide.chapters[chapterId],t=g?.terms?.[index];
    const routes=guide.routes.filter(r=>r.stops.some(s=>s.path===chapterPath(chapterId))).slice(0,2);
    const modal=document.getElementById('a3r-notion-modal');
    if(!modal||!t)return;
    termSource=t.section_id;
    termFocus=document.activeElement;
    modal.innerHTML=`<div class="a3r-notion-dialog" role="dialog" aria-modal="true" aria-labelledby="a3r-notion-title"><button class="a3r-notion-close" type="button" onclick="Atlas3Reader.closeNotion()" aria-label="Fermer la notion">✕</button><div class="a3r-eyebrow">NOTION SITUÉE · ${e(g.title)}</div><h2 id="a3r-notion-title">${e(t.title)}</h2><p>${e(t.text)}</p><button class="a3r-link" type="button" onclick="Atlas3Reader.goToNotionSource()">Lire le passage dans le chapitre</button>${routes.length?`<div class="a3r-notion-related"><strong>Chemins pour prolonger :</strong>${routes.map(r=>btn(parcoursPath(r.id),r.title)).join("")}</div>`:""}</div>`;
    modal.hidden=false;modal.querySelector('.a3r-notion-close')?.focus();
  }
  function goToNotionSource(){
    const id=termSource;closeNotion();
    const d=document.getElementById(id);
    if(d)jumpToSection(id);
  }
  window.addEventListener('keydown',event=>{
    const modal=document.getElementById('a3r-notion-modal');
    if(!modal||modal.hidden)return;
    if(event.key==='Escape'){event.preventDefault();closeNotion();return;}
    if(event.key!=='Tab')return;
    const controls=[...modal.querySelectorAll('button:not([disabled]),a[href]')].filter(el=>el.getClientRects().length>0);
    if(!controls.length)return;
    const first=controls[0],last=controls[controls.length-1];
    if(!modal.contains(document.activeElement)){event.preventDefault();(event.shiftKey?last:first).focus();}
    else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  function jumpToSection(id){
    const x=document.getElementById(id);if(!x)return;
    for(let el=x;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    const focus=x.tagName==='DETAILS'?x.querySelector('summary'):(x.tagName==='SPAN'&&/^H[1-6]$/.test(x.nextElementSibling?.tagName||'')?x.nextElementSibling:x);
    if(focus){if(focus.tagName!=='SUMMARY')focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
    x.scrollIntoView({behavior:'auto',block:'start'});
  }
  window.Atlas3Reader={
    closeNotion,openNotion,openEditorialTerm,openSchmitzTerm,goToNotionSource,jumpToSection,jungJump,jcJump,jcOpenTerm,ansaJump,ansaOpenTerm,gendlinJump,gendlinOpenTerm,
    toggleSections(open){
      if(!document || !document.querySelectorAll)return;
      document.querySelectorAll('.a3r-sections .a3r-section').forEach(x => {x.open=!!open;});
    },
    render:renderAtlas3
  };
  PAGE_HANDLERS.atlas3=renderAtlas3;

  // Lecture complète : les fiches existantes restent utilisables hors connexion.
  if(typeof document!=='undefined'&&!window.ATLAS3_FONDATIONS){
    const fullScript=document.createElement('script');
    fullScript.src='./atlas3-fondations.js';fullScript.async=true;
    fullScript.onload=()=>{
      if(typeof current==='function'&&current().split('/')[0]==='atlas3'&&typeof render==='function')render();
    };
    fullScript.onerror=()=>console.warn('Atlas 3 : dossiers intégraux indisponibles ; fiches courtes conservées.');
    document.head.appendChild(fullScript);
  }

  // Charger la nouvelle édition indépendamment du grand index historique.
  // Le premier affichage reste possible si le fichier n'est pas disponible.
  if(!edition15() && typeof document!=='undefined' && document.head){
    const editionScript=document.createElement('script');
    editionScript.src='./atlas3-v15.js';
    editionScript.async=true;
    editionScript.onload=()=>{
      if(!edition15())return;
      data.status='Édition '+edition15().version+' — expériences, formes, approches et sources critiques';
      if(typeof current==='function' && String(current()).split('/')[0]==='atlas3' && typeof render==='function')render();
    };
    editionScript.onerror=()=>console.warn('Atlas 3 V1.6 : supplément indisponible, édition V1.4.1 maintenue.');
    document.head.appendChild(editionScript);
  }else if(edition15()){
    data.status='Édition '+edition15().version+' — expériences, formes, approches et sources critiques';
  }
  // atlas-hub.js a déjà fait son premier rendu : actualiser uniquement si Atlas 3 est affiché.
  if(typeof current==='function' && current().split('/')[0]==='atlas3' && typeof render==='function')render();
})();
