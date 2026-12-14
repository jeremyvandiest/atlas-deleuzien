/* ATLAS 1 — progression pédagogique V3 : rédaction et lecture extractive. */
(function(){
  'use strict';
  if(typeof PAGE_HANDLERS==='undefined'||typeof AUTHORS==='undefined'||typeof WORKS==='undefined')return;
  const guides=window.ATLAS1_PEDAGOGY_GUIDES||{};
  const safe=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const strip=s=>String(s||'').replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&[a-zA-Z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
  const all=[...AUTHORS.map(x=>({...x,type:'author'})),...WORKS.map(x=>({...x,type:'work'})),...(typeof ROUTES!=='undefined'?ROUTES:[]).map(x=>({...x,type:'route'})),...(typeof INTERLUDES!=='undefined'?INTERLUDES:[]).map(x=>({...x,type:'interlude'}))];
  const pageSet=new Set(all.map(x=>x.page));
  const buttons=(links=[])=>links.filter(p=>pageSet.has(p)||typeof PAGE_HANDLERS[p]==='function').map(p=>{
    const ref=all.find(x=>x.page===p);
    const title=(ref?.name||ref?.title||p);
    return '<button type="button" class="a1ped-link" onclick="go(\''+safe(p)+'\')">'+safe(title)+'</button>';
  }).join('');
  const intro=(label,txt)=>'<div class="a1ped-level"><div class="a1ped-level-title">'+label+'</div><p>'+safe(txt)+'</p></div>';

  // Nietzsche : restaurer la matrice LOCK à la première place, sans réécrire le corpus.
  // Les cellules proviennent de la carte historique ; le tableau HTML conserve leurs liens.
  function restoreNietzsche(html, headings, supplement){
    const sections=[...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)];
    const section=sections.find(m=>/class="nietzsche-matrix"/.test(m[0]));
    if(!section)return null;
    const matrix=section[0].match(/<div class="nietzsche-matrix">[\s\S]*?(?=<div class="callout atlas-internal-note">)/);
    if(!matrix)return null;
    const cells=[...matrix[0].matchAll(/<div class="nm-row">([\s\S]*?<div class="nm-quality">[\s\S]*?<\/div>)<\/div>/g)].map(m=>[...m[1].matchAll(/<div(?: class="nm-quality")?><span class="nm-label">[\s\S]*?<\/span>([\s\S]*?)<\/div>/g)].map(x=>x[1]));
    if(cells.length!==7||cells.some(row=>row.length!==6))return null;
    const heads=[...matrix[0].matchAll(/<div class="nm-type-head">([\s\S]*?)<\/div>/g)].map(x=>x[1]);
    if(heads.length!==2)return null;
    const at=n=>headings.find(h=>h.title.startsWith(n+'. '))?.id;
    const jump=(n,label)=>at(n)?'<button type="button" class="a1matrix-jump" data-a1-anchor="'+safe(at(n))+'" onclick="document.getElementById(this.dataset.a1Anchor)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">'+safe(label)+'</button>':'';
    // Les 28 cellules centrales proviennent exactement du Guide LOCK FINAL, page 1.
    const lockRows=[["ART","Rêve et ivresse","Apollon / Dionysos","L'artiste : création, métamorphose, affirmation"],["CONSCIENCE","Excitation présente non envahie par les traces","Faculté d'oubli","Le noble : peut en finir, agir de nouveau"],["CULTURE","Dressage / sélection → responsabilité","Mémoire de la parole donnée","L'individu souverain : capable de promettre"],["RESSENTIMENT","Les traces envahissent la conscience ; la réaction vise l'ancien","Déplacement des forces réactives","L'homme qui n'en finit avec rien"],["RENVERSEMENT","Une force est fictivement séparée de ce qu'elle peut","Fiction morale / accusation","L'accusateur : « tu es méchant, donc je suis bon »"],["MAUVAISE CONSCIENCE","La force empêchée se retourne contre elle-même","Intériorisation / culpabilité","L'homme qui multiplie sa douleur"],["IDÉAL ASCÉTIQUE","La souffrance reçoit un sens contre la vie","Volonté de néant","Le nihilisme comme organisation de la négation"]];
    const rowTargets=[7,7,9,8,8,8,10];
    const group=(start,end,k)=>{
      const quality=cells[start][5];
      return '<tbody class="a1matrix-'+k+'">'+cells.slice(start,end).map((row,i)=>{
        const type=i===0?'<th scope="rowgroup" rowspan="'+(end-start)+'" class="a1matrix-type">'+heads[k==='active'?0:1].split(' · ')[0]+'</th>':'';
        const q=i===0?'<td rowspan="'+(end-start)+'" class="a1matrix-quality">'+quality+'</td>':'';
        const exact=lockRows[start+i];
        return '<tr>'+type+'<th scope="row"><span data-a1-lock-cell="'+(start+i)+'-0">'+safe(exact[0])+'</span>'+jump(rowTargets[start+i],'Lire')+'</th>'+exact.slice(1).map((v,j)=>'<td data-nietzsche-label="'+['Mécanisme','Opérateur','Type / produit'][j]+'" data-a1-lock-cell="'+(start+i)+'-'+(j+1)+'">'+safe(v)+'</td>').join('')+q+'</tr>';
      }).join('')+'</tbody>';
    };
    const outline=[[4,'Sens, valeur et généalogie'],[5,'Corps et forces'],[6,'Volonté de puissance'],[7,'Type actif'],[8,'Ressentiment et retournement'],[9,'Culture et dette'],[10,'Nihilisme'],[11,'Mort de Dieu'],[12,'Critique de la dialectique'],[13,'Transmutation'],[14,'Les métamorphoses'],[15,'Tragique et hasard'],[16,'Éternel retour'],[17,'Surhomme'],[18,'Vérité et pensée']];
    const chapterOrder=[[4,"I · Le tragique","D’où viennent nos valeurs ? Interpréter les forces, évaluer leur mode d’existence et affirmer le devenir."],[5,"II · Actif et réactif","Comment les forces se déterminent-elles ? Comprendre leurs rapports et la volonté de puissance."],[18,"III · La critique","Pourquoi pensons-nous ainsi ? Examiner les forces qui déterminent une pensée et la valeur du vrai."],[8,"IV · Ressentiment et mauvaise conscience","Comment la réaction, la dette et la douleur deviennent-elles des mécanismes de culpabilité ?"],[13,"V · Le surhomme","Comment l’alliance du réactif et de la négation peut-elle se défaire ? Penser la transmutation et l’affirmation."]];
    const table='<p class="a1matrix-help">Choisis le tableau comparatif ou la lecture verticale. Les boutons Lire ouvrent les explications correspondantes.</p><div class="a1nietzsche-view" role="group" aria-label="Affichage du tableau de Nietzsche"><button type="button" class="a1nietzsche-view-btn" data-nietzsche-view="table" aria-pressed="true" onclick="const c=this.closest(\'.a1matrix-card\');c.dataset.a1NietzscheView=this.dataset.nietzscheView;for(const b of c.querySelectorAll(\'[data-nietzsche-view]\'))b.setAttribute(\'aria-pressed\',String(b===this));">Tableau comparatif</button><button type="button" class="a1nietzsche-view-btn" data-nietzsche-view="rows" aria-pressed="false" onclick="const c=this.closest(\'.a1matrix-card\');c.dataset.a1NietzscheView=this.dataset.nietzscheView;for(const b of c.querySelectorAll(\'[data-nietzsche-view]\'))b.setAttribute(\'aria-pressed\',String(b===this));">Lecture verticale</button></div><div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Tableau comparatif actif et réactif"><table class="a1matrix-table"><caption>Carte-mère LOCK FINAL — quatre colonnes centrales originales, deux colonnes de lecture ajoutées</caption><thead><tr>'+['Type','Zone','Mécanisme','Opérateur','Type / produit','Qualité de la volonté de puissance'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead>'+group(0,3,'active')+group(3,7,'reactive')+'</table></div><div class="a1matrix-outline"><h4>La machine du livre en cinq mouvements</h4><p>Le tableau présente les types ; le livre explique leur genèse, leurs transformations et la sortie du nihilisme. Voici son ordre réel, distinct de l’ordre pédagogique du guide.</p><div data-a1-nietzsche-chapters="true">'+chapterOrder.map(x=>'<p class="bodytext">'+jump(x[0],x[1])+' '+safe(x[2])+'</p>').join('')+'</div><h4>Déplier les mécanismes du tableau</h4><p>Comprendre d’abord sens, valeur et forces ; suivre ensuite les deux types, puis la transformation du négatif en affirmation créatrice.</p><div class="a1matrix-links">'+outline.map(x=>jump(x[0],x[1])).join('')+'</div></div>';
    const moved=section[0].replace(matrix[0],table).replace('3. Carte-mère','Carte-mère (section 3)').replace('<section class="section-card">','<section class="section-card a1matrix-card" id="a1-nietzsche-matrix">');
    const rest=html.slice(0,section.index)+html.slice(section.index+section[0].length);
    const start=rest.indexOf('<section',rest.indexOf('<main class="main">'));
    if(start<0)return null;
    // Un retour direct à la carte-mère dans les sections reliées, sans modifier leurs paragraphes.
    const linked=rest.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi,(whole,attrs,inner)=>{
      const match=headings.find(h=>attrs.includes('id="'+h.id+'"'));
      if(!match||!outline.some(x=>match.title.startsWith(x[0]+'. ')))return whole;
      return whole+'<button type="button" class="a1matrix-back" onclick="document.getElementById(\'a1-nietzsche-matrix\')?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">Retour à la carte-mère</button>';
    });
    return linked.slice(0,start)+moved+supplement+linked.slice(start);
  }


  // Matrices historiques LOCK, sans modification du corpus détaillé.
  const lockedMaps={
  "work-proust": {
    "source": "Proust et les signes · matrice intégrée LOCK, §0",
    "lead": "L’apprentissage des signes et la production littéraire sont les deux versants de la recherche.",
    "tables": [
      {
        "caption": "Le livre en une machine",
        "cols": [
          "Mouvement",
          "Question",
          "Réponse"
        ],
        "rows": [
          [
            [
              "Apprentissage",
              "Qu’est-ce que chercher la vérité ?",
              "Être contraint par des signes ; la Recherche est une formation, non une célébration de la mémoire."
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Typologie",
              "Tous les signes se valent-ils ?",
              "Non : mondains, amoureux, sensibles, artistiques. Chaque régime a matière, effet, sens, faculté, temps et degré d’essence propres."
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Pensée",
              "Pourquoi pense-t-on ?",
              "Pas par bonne volonté : hasard de la rencontre + contrainte du signe."
            ],
            [
              "3.",
              "4.",
              "5."
            ]
          ],
          [
            [
              "Essence",
              "Qu’est-ce que l’art révèle ?",
              "Une différence ultime / point de vue qui individualise le monde et le sujet qui l’exprime."
            ],
            [
              "8."
            ]
          ],
          [
            [
              "Temps",
              "Que signifie « temps retrouvé » ?",
              "Quatre lignes du temps interfèrent ; l’art les comprend et leur donne leur vérité."
            ],
            [
              "9."
            ]
          ],
          [
            [
              "Machine littéraire",
              "Que fait l’œuvre ?",
              "Elle produit objets partiels, résonances et mouvements forcés."
            ],
            [
              "10.",
              "11.",
              "12.",
              "13."
            ]
          ],
          [
            [
              "Unité",
              "Comment des fragments communiquent-ils ?",
              "Par transversalité : unité produite sans totalité préalable."
            ],
            [
              "14."
            ]
          ],
          [
            [
              "Narrateur",
              "Qui parle ?",
              "Moins un sujet souverain qu’une Araignée-Corps sans organes sensible aux vibrations des signes."
            ],
            [
              "15."
            ]
          ]
        ]
      }
    ],
    "chain": "Rencontre → signe → affect / contrainte → faculté involontaire → interprétation / explication → loi ou essence → temps → production artistique."
  },
  "work-mp": {
    "source": "Mille Plateaux · matrice intégrée V6 LOCK DR/LDS, §0",
    "lead": "Deux cartes simultanées : les quinze plateaux et les machines transversales. Aucun ordre unique ni synthèse finale.",
    "tables": [
      {
        "caption": "Les dix machines transversales",
        "cols": [
          "Nœud",
          "Fonction",
          "Passages"
        ],
        "rows": [
          [
            [
              "Multiplicité / rhizome",
              "Penser sans unité transcendante ni centre fixe.",
              "Connexion, hétérogénéité, rupture, cartographie."
            ],
            [
              "I."
            ]
          ],
          [
            [
              "Strates",
              "Capturer, organiser, coder, territorialiser.",
              "Forme/substance ; contenu/expression ; organisme/signifiance/subjectivation."
            ],
            [
              "II.",
              "IV."
            ]
          ],
          [
            [
              "Agencement",
              "Faire fonctionner ensemble des éléments hétérogènes.",
              "Machinique + énonciation ; territorialité + déterritorialisation."
            ],
            [
              "III.",
              "X."
            ]
          ],
          [
            [
              "Lignes",
              "Composer vies, groupes et sociétés.",
              "Molaire / moléculaire / fuite."
            ],
            [
              "V."
            ]
          ],
          [
            [
              "CsO / plan de consistance",
              "Champ d’immanence où circulent intensités, devenirs, heccéités.",
              "Déstratification prudente ; sélection des compositions."
            ],
            [
              "IV.",
              "V."
            ]
          ],
          [
            [
              "Ritournelle / territoire",
              "Produire un chez-soi puis l’ouvrir.",
              "Chaos → milieu → rythme → territoire → Cosmos."
            ],
            [
              "VI."
            ]
          ],
          [
            [
              "Machine abstraite",
              "Diagramme Fonction-Matière qui construit du réel.",
              "Consistance / stratification / surcodage-axiomatique."
            ],
            [
              "X."
            ]
          ],
          [
            [
              "État / capture",
              "Surcoder, comparer, approprier, strier.",
              "Rente / profit / impôt ; assujettissement / asservissement."
            ],
            [
              "VIII."
            ]
          ],
          [
            [
              "Nomadologie",
              "Composer l’espace lisse et les lignes de mobilité.",
              "Machine de guerre, science mineure, phylum machinique."
            ],
            [
              "VII.",
              "IX."
            ]
          ],
          [
            [
              "Mécanosphère",
              "Nom du réel comme réseau d’agencements et de machines.",
              "Politique, art, science, économie, écologie, affects."
            ],
            [
              "X."
            ]
          ]
        ]
      },
      {
        "caption": "Les quinze plateaux — entrées par groupes du guide",
        "cols": [
          "Plateaux",
          "Problème"
        ],
        "rows": [
          [
            [
              "1–2",
              "Fabriquer le multiple"
            ],
            [
              "I."
            ]
          ],
          [
            [
              "3",
              "Comment quelque chose se stratifie"
            ],
            [
              "II."
            ]
          ],
          [
            [
              "4–5",
              "Langage et pragmatique"
            ],
            [
              "III."
            ]
          ],
          [
            [
              "6–7",
              "Déstratifier sans se détruire"
            ],
            [
              "IV."
            ]
          ],
          [
            [
              "8–10",
              "Trois lignes, micropolitique, devenirs"
            ],
            [
              "V."
            ]
          ],
          [
            [
              "11",
              "Ritournelle, territoire, Cosmos"
            ],
            [
              "VI."
            ]
          ],
          [
            [
              "12",
              "Machine de guerre"
            ],
            [
              "VII."
            ]
          ],
          [
            [
              "13",
              "Capture"
            ],
            [
              "VIII."
            ]
          ],
          [
            [
              "14",
              "Lisse et strié"
            ],
            [
              "IX."
            ]
          ],
          [
            [
              "15",
              "Agencement et recomposition"
            ],
            [
              "X."
            ]
          ]
        ]
      }
    ],
    "chain": "Multiplicités → stratification → agencements → territoires → lignes de fuite / devenirs → machine abstraite → plan de consistance, avec partout des reterritorialisations, re-stratifications et fermetures possibles. Ce fil ne constitue pas un ordre de lecture."
  },
  "work-cinema": {
    "source": "Cinéma · matrice unifiée V4 LOCK DR/LDS, I ; Cinéma 1 V4 et Cinéma 2 V6, §0",
    "lead": "Une sémiotique en deux volumes. La coupure décisive n’est pas muet/parlant mais image-mouvement/image-temps.",
    "tables": [
      {
        "caption": "Le grand basculement",
        "cols": [
          "Cinéma 1 — image-mouvement",
          "Charnière",
          "Cinéma 2 — image-temps"
        ],
        "rows": [
          [
            [
              "Perception → affection → action",
              "Crise du schème sensori-moteur",
              "Situation optique et sonore pure"
            ],
            [
              "1.",
              "5.",
              "6."
            ]
          ],
          [
            [
              "Personnage-agent",
              "Hitchcock : spectateur inclus, impuissance motrice en germe",
              "Personnage-voyant"
            ],
            [
              "4.",
              "6."
            ]
          ],
          [
            [
              "Coupures rationnelles subordonnées à l’enchaînement",
              "La coupure commence à valoir pour elle-même",
              "Coupures irrationnelles ; interstices ; ré-enchaînements"
            ],
            [
              "5.",
              "10."
            ]
          ],
          [
            [
              "Rapports commensurables entre images",
              "Relations devenues autonomes",
              "Rapports incommensurables"
            ],
            [
              "4.",
              "10."
            ]
          ],
          [
            [
              "Mouvement organise les images",
              "Mouvement aberrant",
              "Temps organise / dérègle les mouvements"
            ],
            [
              "7.",
              "8."
            ]
          ],
          [
            [
              "Temps indirect produit par montage",
              "Crise de la représentation organique",
              "Temps direct présenté dans l’image"
            ],
            [
              "3.",
              "8.",
              "9."
            ]
          ],
          [
            [
              "Monde utilisable / action possible",
              "Le lien homme-monde se défait",
              "Croire de nouveau au monde"
            ],
            [
              "13.",
              "14."
            ]
          ]
        ]
      },
      {
        "caption": "Cinéma 1 — architecture du volume",
        "cols": [
          "Bloc",
          "Chapitres",
          "Question"
        ],
        "rows": [
          [
            [
              "Ontologie et cinéma",
              "1–4",
              "Comment le mouvement, la durée, le cadre, le plan et le montage rendent possible l’image-mouvement ?"
            ],
            [
              "1.",
              "3."
            ]
          ],
          [
            [
              "Premières espèces d’images",
              "5–8",
              "Comment perception, affection et pulsion se différencient-elles et quels signes les caractérisent ?"
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Cinéma d’action",
              "9–11",
              "Comment l’action s’organise-t-elle en grande forme, petite forme et figures de transformation ?"
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Tiercéité et crise",
              "12",
              "Comment la relation devient-elle image mentale, puis comment le schème sensori-moteur entre-t-il en crise ?"
            ],
            [
              "4.",
              "5."
            ]
          ]
        ]
      },
      {
        "caption": "Cinéma 2 — architecture du volume",
        "cols": [
          "Bloc",
          "Chapitres",
          "Question"
        ],
        "rows": [
          [
            [
              "Rupture du sensori-moteur",
              "1–2",
              "Que devient l’image lorsque perception et action ne s’enchaînent plus ?"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "Virtuel et cristal",
              "3–4",
              "Comment l’actuel entre-t-il en circuit avec souvenir, rêve et virtuel jusqu’à l’image-cristal ?"
            ],
            [
              "7."
            ]
          ],
          [
            [
              "Formes directes du temps",
              "5–6",
              "Comment le temps se présente-t-il comme nappes, pointes, séries et puissances du faux ?"
            ],
            [
              "8.",
              "9."
            ]
          ],
          [
            [
              "Pensée, corps, cerveau",
              "7–8",
              "Comment l’image moderne force-t-elle à penser, à croire au monde, à faire passer le temps dans les corps et le cerveau ?"
            ],
            [
              "10.",
              "11.",
              "14."
            ]
          ],
          [
            [
              "Composantes de l’image",
              "9",
              "Comment le visuel, le sonore, la parole, la lecture et leurs rapports deviennent-ils autonomes ?"
            ],
            [
              "12.",
              "13."
            ]
          ],
          [
            [
              "Conclusions",
              "10",
              "Comment la sémiotique se récapitule-t-elle jusqu’aux automates et aux images électroniques / informationnelles ?"
            ],
            [
              "15."
            ]
          ]
        ]
      }
    ],
    "chain": "Les espèces d’images de Cinéma 1 et les familles de signes de Cinéma 2 ne se correspondent pas terme à terme : classification des espèces et genèse du temps direct."
  },
  "work-qlp": {
    "source": "Qu’est-ce que la philosophie ? · matrice intégrée V6 LOCK DR/LDS, §0",
    "lead": "Trois créations affrontent le chaos sur des plans irréductibles ; le cerveau est leur jonction, non leur unité.",
    "tables": [
      {
        "caption": "Architecture du livre",
        "cols": [
          "Partie",
          "Chapitre",
          "Noyau"
        ],
        "rows": [
          [
            [
              "I. Philosophie",
              "1. Qu’est-ce qu’un concept ?",
              "Concept = multiplicité de composantes inséparables relative à un problème"
            ],
            [
              "2.",
              "3."
            ]
          ],
          [
            [
              "I. Philosophie",
              "2. Le plan d’immanence",
              "Image de la pensée, mouvements infinis, compréhension préphilosophique"
            ],
            [
              "4.",
              "5."
            ]
          ],
          [
            [
              "I. Philosophie",
              "3. Les personnages conceptuels",
              "Agents internes de pensée ; traits pathiques, relationnels, dynamiques, juridiques, existentiels"
            ],
            [
              "6."
            ]
          ],
          [
            [
              "I. Philosophie",
              "4. Géophilosophie",
              "Terre/territoire ; déterritorialisation relative/absolue ; Grèce ; capitalisme ; peuple à venir"
            ],
            [
              "7.",
              "16."
            ]
          ],
          [
            [
              "II. Philosophie, science, logique et art",
              "5. Fonctifs et concepts",
              "Science : limites, variables, fonctions, référence, observateurs partiels"
            ],
            [
              "8."
            ]
          ],
          [
            [
              "II. Philosophie, science, logique et art",
              "6. Prospects et concepts",
              "Critique de la réduction logique/propositionnelle et de l’opinion"
            ],
            [
              "9."
            ]
          ],
          [
            [
              "II. Philosophie, science, logique et art",
              "7. Percept, affect et concept",
              "Art : percepts, affects, blocs de sensations, maison, cosmos, plan de composition"
            ],
            [
              "10.",
              "11.",
              "12."
            ]
          ],
          [
            [
              "Conclusion",
              "Du chaos au cerveau",
              "Chaïdes, cerveau-sujet, trois interférences, non-philosophie/non-science/non-art"
            ],
            [
              "13.",
              "14.",
              "15."
            ]
          ]
        ]
      }
    ],
    "chain": "Problème → chaos → plan → agent interne → création → rapport au virtuel/actuel → interférences → cerveau → non-X. Ce fil permet de comparer sans fabriquer de fausse symétrie."
  },
  "work-epuise": {
    "source": "L’Épuisé · matrice intégrée V1 LOCK DR/LDS, §VI–VII",
    "lead": "Il ne s’agit pas de manquer de force, mais d’épuiser le possible comme système de choix et de préférences.",
    "tables": [
      {
        "caption": "Les quatre façons d’épuiser",
        "cols": [
          "Opération",
          "Ce qui est épuisé",
          "Forme"
        ],
        "rows": [
          [
            [
              "Former des séries exhaustives",
              "Les choses / termes du possible",
              "Combinatoire"
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Tarir les flux de voix",
              "La parole qui rouvre récits et mondes",
              "Voix → silence"
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Exténuer les potentialités de l’espace",
              "Les parcours et actions possibles",
              "Trajets / permutations"
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Dissiper la puissance de l’image",
              "L’image comme nouvelle réserve de monde",
              "Intensité → disparition"
            ],
            [
              "4."
            ]
          ]
        ]
      }
    ],
    "chain": "Choses → voix → espace → image → dissipation. Épuiser le possible ne revient pas à épuiser le virtuel.",
    "extra": [
      [
        "0.",
        "Fatigue ≠ épuisement"
      ],
      [
        "6.",
        "Possible ≠ virtuel"
      ]
    ]
  }
};

  Object.assign(lockedMaps,{
  "work-kant": {
  "source": "Deleuze - Kant Guide · §§2–7, p. 3–8 du guide ; repères internes à l’édition PUF.",
  "lead": "Une même série de dix questions permet de comparer les trois Critiques. Commencer par les lignes « faculté », « législation » et « produit », puis revenir aux rôles de chaque faculté.",
  "tables": [
    {
      "caption": "Tableau central original — comparaison des trois Critiques",
      "cols": [
        "Aspect",
        "Critique de la Raison pure",
        "Critique de la Raison pratique",
        "Critique du Jugement"
      ],
      "rows": [
        [
          [
            "Faculté (1er sens) rendue supérieure",
            "Faculté de connaître (p. 9).",
            "Faculté de désirer (p. 11).",
            "Sentiment de plaisir et de peine — dont Kant s'était longtemps demandé s'il avait une forme supérieure (p. 8, 67)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Intérêt de la raison",
            "Intérêt spéculatif : porte sur les phénomènes, jamais sur les choses en soi (p. 11).",
            "Intérêt pratique : « la Raison pratique est profondément intéressée » (p. 12).",
            "Aucun intérêt déterminant propre : le jugement esthétique est désintéressé (p. 68-69). Mais tout le chapitre III prépare et médiatise le passage entre intérêt spéculatif et intérêt pratique, via l'esthétique puis la téléologie (p. 94-96)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Instance de détermination / législation",
            "L'entendement. « La raison pure abandonne tout à l'entendement » (p. 16, 27).",
            "La raison elle-même — « raison pure pratique » (p. 43).",
            "Jugement réfléchissant : héautonomie — aucune législation sur l'objet, seulement sur sa propre manière de réfléchir (p. 70)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Domaine soumis (objet)",
            "Les phénomènes uniquement — jamais les choses en soi, sous peine d'usage transcendant (p. 11, 37).",
            "Les êtres libres comme choses en soi (causalité nouménale, « monde suprasensible ») (p. 45-47).",
            "Aucun objet propre : un accord purement subjectif des facultés (p. 71)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Rôle de l'imagination",
            "Synthétise (appréhension, reproduction) et schématise, sous la présidence de l'entendement : le schème est une détermination spatio-temporelle de la catégorie (p. 24-29).",
            "Aucun rôle direct : remplacée par le « type », forme de la loi naturelle utilisée par analogie, sans matière sensible (p. 49-50).",
            "Rôle central. Beau : réfléchit librement la forme d'un objet, sans concept déterminé. Sublime : se heurte à sa propre limite devant l'immense/le puissant (p. 68-74)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Rôle de l'entendement",
            "Légifère : il juge, dispose des catégories a priori ; usage légitime = « expérimental », exclusivement sur les phénomènes (p. 26-27, 37).",
            "Ne légifère plus, mais « reçoit en retour » un rôle : il juge/raisonne par comparaison, symbolise la loi morale à l'aide d'un type tiré de la nature sensible (p. 49-51).",
            "Esthétique : s'accorde librement, sans concept déterminé, avec l'imagination libre (goût, p. 70-71). Téléologique : « acquiert » des concepts conformes aux Idées de la raison, sans légiférer sur la matière (p. 90)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Rôle de la raison",
            "Raisonne : forme des Idées régulatrices (Âme, Monde, Dieu) par analogie/symbolisation, pour donner à l'entendement un maximum d'unité systématique (p. 29-32).",
            "Légifère par elle-même : la loi morale est la simple forme d'une législation universelle (p. 42-43).",
            "Sublime : met l'imagination en présence de sa propre limite — rapport direct, d'abord discordant (p. 73-74). Téléologique : fournit le concept de fin naturelle (p. 90-91)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Produit / résultat",
            "La connaissance : une « Nature sensible en général », c'est-à-dire l'expérience possible (p. 27).",
            "L'action morale ; réalité objective (pratique) de la liberté ; le Bien moral (p. 59).",
            "Esthétique : le jugement « c'est beau », le sentiment du sublime. Téléologique : le jugement « fin naturelle » (p. 68, 73, 91)."
          ],
          [
            "3.",
            "5."
          ]
        ],
        [
          [
            "Sens commun engendré",
            "Sens commun logique : accord entendement/imagination/raison sous la présidence de l'entendement — seulement présumé (p. 33-34).",
            "Sens commun moral : accord entendement/raison sous la présidence de la raison — également présumé (p. 52).",
            "Sens commun esthétique (le goût) : le seul dont la genèse soit expliquée. Il révèle et engendre, à un niveau originaire, la possibilité de l'accord libre dont les sens communs logique et moral sont des déterminations (p. 71-75)."
          ],
          [
            "4.",
            "5."
          ]
        ],
        [
          [
            "Illusion / usage illégitime dénoncé",
            "Usage transcendantal de l'entendement (connaître un « objet en général ») + usage transcendant de la raison (prétendre connaître les choses en soi) → faux problèmes de l'Âme, du Monde, de Dieu (p. 38-40).",
            "Confondre le contentement intellectuel négatif avec un plaisir sensible positif (vitium subreptionis) → antinomie du bonheur et de la vertu (p. 54-55).",
            "Faire dépendre le jugement esthétique d'un concept déterminé : il cesse alors d'être pur et libre (p. 70)."
          ],
          [
            "6."
          ]
        ]
      ]
    },
    {
      "caption": "§2 — Les deux sens du mot faculté",
      "cols": [
        "Sens",
        "Définition",
        "Ce qu'il distingue",
        "Fonction dans la méthode"
      ],
      "rows": [
        [
          [
            "1er sens (rapport de la représentation)",
            "Rapport de la représentation à quelque chose d'autre : à l'objet (accord/conformité), à l'objet par causalité, ou au sujet (effet sur sa force vitale).",
            "Faculté de connaître · Faculté de désirer · Sentiment de plaisir et de peine (p. 8-9).",
            "Chaque faculté a une forme inférieure (empirique, a posteriori) et une forme supérieure (a priori, autonome). C'est à la forme supérieure que correspond un intérêt de la raison."
          ],
          [
            "2."
          ]
        ],
        [
          [
            "2e sens (source de représentations)",
            "Instance qui produit elle-même des représentations, réceptive ou active.",
            "Sensibilité (réceptive) · Imagination, Entendement, Raison (actives) (p. 13-15).",
            "Pour chaque intérêt découvert au 1er sens, il faut chercher laquelle de ces sources légifère réellement — « rien ne nous garantit que la raison se charge elle-même de réaliser son propre intérêt » (p. 16)."
          ],
          [
            "2."
          ]
        ],
        [
          [
            "Rapport entre les deux sens",
            "Le rapport varie selon l'intérêt considéré : ce n'est jamais automatiquement la même faculté qui légifère.",
            "CRP : l'entendement légifère · CRPr : la raison légifère elle-même · CJ : le jugement légifère sur soi (héautonome).",
            "« Suivant chaque Critique, l'entendement, la raison, l'imagination entreront dans des rapports divers, sous la présidence d'une de ces facultés » — d'où la doctrine des facultés comme un réseau (p. 17)."
          ],
          [
            "2."
          ]
        ]
      ]
    },
    {
      "caption": "§4 — Le beau et le sublime",
      "cols": [
        "Aspect",
        "Le Beau (p. 68-72, 78-83)",
        "Le Sublime (p. 72-76)"
      ],
      "rows": [
        [
          [
            "Finalité en jeu",
            "Finalité subjective, formelle, sans fin — liée à une forme objective de l'objet (dessin, composition) (p. 69, 92).",
            "Présentation directe mais négative de l'infini, par projection sur la nature (p. 74, 83)."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Rapport des facultés",
            "Accord LIBRE entre imagination et entendement : l'imagination réfléchit librement la forme, sans concept déterminé (p. 70-71).",
            "Rapport DIRECT et d'abord DISCORDANT entre imagination et raison : l'imagination est mise en présence de sa propre limite (p. 73-74)."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Occasion dans la nature",
            "Une forme (le dessin, la composition — la couleur et le son ne sont que des « adjuvants ») (p. 69).",
            "L'informe ou le difforme ; l'immense (sublime mathématique) ou le puissant (sublime dynamique) (p. 73, 75)."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Mouvement affectif",
            "Plaisir, contentement immédiat (p. 68).",
            "D'abord une peine (l'imagination perd sa liberté), puis un plaisir par le fond d'accord retrouvé : le sentiment « élargit l'âme » (p. 74)."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Genèse du sens commun",
            "Plus difficile : réclame un principe objectif — l'intérêt (rationnel) du beau et le symbolisme dans la Nature (p. 76-79).",
            "Engendrée directement DANS le désaccord lui-même, par une « culture » (p. 75)."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Ce que cela révèle",
            "Le beau est « symbole du bien » : disposition (non perception confuse) à la moralité (p. 80).",
            "La destination suprasensible de nos facultés = la pré-destinée d'un être moral (p. 75)."
          ],
          [
            "5."
          ]
        ]
      ]
    },
    {
      "caption": "§5 — Les quatre modes de présentation de l’Idée",
      "cols": [
        "Mode de présentation",
        "Rapport de facultés en jeu",
        "Où dans le livre",
        "Exemple"
      ],
      "rows": [
        [
          [
            "1. Directe mais négative (par projection)",
            "Imagination / Raison, rapport d'abord discordant.",
            "Le Sublime (p. 73-75).",
            "L'immensité de l'océan « présente » négativement l'infini rationnel."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "2. Positive mais indirecte (par réflexion / analogie)",
            "Entendement élargi / Imagination libérée.",
            "Le symbolisme naturel, l'intérêt du beau (p. 78-79).",
            "Le lis blanc n'est pas simplement « blanc » et « fleur » : il éveille par analogie l'Idée de pure innocence."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "3. Positive mais seconde (par création d'une autre nature)",
            "Génie : disposition innée qui donne à l'art une matière (Idées esthétiques).",
            "Le symbolisme dans l'art (p. 81-83).",
            "Une œuvre d'art invente des « événements spirituels » qui expriment l'inexprimable d'une Idée rationnelle."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "4. La plus parfaite : par système de fins",
            "Jugement téléologique + théorie pratique des fins.",
            "Annoncé p. 83, développé en Conclusion (p. 97-107).",
            "L'homme comme « but final » de la création ; l'Histoire comme réalisation."
          ],
          [
            "5."
          ]
        ]
      ]
    },
    {
      "caption": "§6 — Usage légitime et usage illégitime",
      "cols": [
        "Faculté",
        "Usage légitime (immanent)",
        "Usage illégitime (transcendant / transcendantal)"
      ],
      "rows": [
        [
          [
            "Entendement (CRP)",
            "Usage « expérimental » : s'applique exclusivement aux phénomènes soumis (p. 37).",
            "Usage « transcendantal » : prétend connaître un « objet en général » indépendamment de la sensibilité → illusion d'une connaissance des noumènes (p. 38-39)."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Raison (CRP)",
            "Usage « immanent ou régulateur » : les Idées organisent les concepts de l'entendement sans prétendre les connaître (p. 30, 38).",
            "Usage « transcendant ou constitutif » : prétend connaître un objet déterminé correspondant à l'Idée (p. 38-39)."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Entendement (CRPr)",
            "« Symbolise » : extrait de la loi naturelle un type pour la loi morale, par simple analogie (p. 49-50).",
            "« Schématiser » la loi morale : lui chercher un schème qui la rapporte à une intuition, comme si elle était une loi de la nature (p. 53)."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Raison (CRPr)",
            "Légifère par elle-même, dans son propre intérêt (p. 53).",
            "Accommoder le devoir à nos désirs empiriques au lieu de commander sans condition → « dialectique naturelle » (p. 53)."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Jugement (CJ)",
            "Reste réfléchissant, sans concept déterminé : pur et libre (p. 70-71).",
            "Se laisser déterminer par un concept (espèce biologique, figure géométrique) : le jugement esthétique cesse alors d'être pur (p. 70)."
          ],
          [
            "6."
          ]
        ]
      ]
    },
    {
      "caption": "§7 — Les trois Idées et le Souverain Bien",
      "cols": [
        "Idée",
        "Statut spéculatif (CRP)",
        "Détermination pratique (CRPr)",
        "Rôle dans le Souverain Bien"
      ],
      "rows": [
        [
          [
            "Liberté",
            "Idée cosmologique : un aspect de l'antinomie du Monde (causalité). Purement problématique (p. 44-45).",
            "Immédiatement déterminée par la loi morale : ce n'est pas un postulat mais une « matière de fait » — la seule Idée dont on soit sûr (p. 62).",
            "Condition de possibilité du Souverain Bien lui-même ; réalité objective donnée directement."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Âme (immortalité)",
            "Idée psychologique : le sujet absolu, purement problématique (p. 30).",
            "Postulat : condition nécessaire pour qu'un progrès à l'infini vers la sainteté soit possible (p. 61).",
            "Assure, dans la durée, la connexion possible entre vertu et bonheur."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Dieu",
            "Idée théologique : ens realissimum, connu seulement par analogie — une opinion, non une croyance (p. 102).",
            "Postulat : cause morale du monde, garantissant l'accord entre bonheur et vertu (p. 61).",
            "Garantit la réalisation du Souverain Bien dans la nature sensible."
          ],
          [
            "5."
          ]
        ]
      ]
    }
  ],
  "chain": "Connaître, agir et juger ne sont pas trois étapes chronologiques : les deux premières Critiques présupposent un accord dont la troisième interroge la genèse."
},
  "work-bergson": {
  "source": "Le Bergsonisme · Tableaux et guide de lecture, §§2–9",
  "lead": "Cinq chapitres par approfondissement : chaque acquis fait naître la difficulté qui rend le chapitre suivant nécessaire.",
  "tables": [
    {
      "caption": "Tableau synoptique des cinq chapitres",
      "cols": [
        "Chapitre",
        "Problème",
        "Opération",
        "Distinctions",
        "Acquis",
        "Pourquoi le suivant ?"
      ],
      "rows": [
        [
          [
            "I — L’intuition comme méthode",
            "Comment faire de l’intuition une méthode précise ?",
            "Poser les vrais problèmes ; diviser les mixtes ; recouper les lignes ; penser en durée.",
            "Vrai/faux problème ; différences de nature/degré ; durée/espace.",
            "Une méthode : problématisante, différenciante, temporalisante.",
            "Il faut maintenant déterminer ce qu’est positivement la durée que la méthode suppose."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "II — La durée comme donnée immédiate",
            "Quel type de multiplicité est la durée ?",
            "Distinguer multiplicité numérique et multiplicité qualitative ; reprendre mouvement et division.",
            "Actuel/virtuel ; quantitatif/qualitatif ; espace/durée.",
            "La durée = multiplicité virtuelle qui se divise en changeant de nature.",
            "Si la durée n’est pas seulement psychologique, il faut montrer son extension ontologique : la mémoire."
          ],
          [
            "5."
          ]
        ],
        [
          [
            "III — La mémoire comme coexistence virtuelle",
            "Comment la durée devient-elle mémoire en fait ? Où est le passé ?",
            "Distinguer passé et présent en nature ; installer le passé en soi ; décrire l’actualisation du souvenir.",
            "Passé-présent ; souvenir pur/image-souvenir ; mémoire-souvenir/mémoire-contraction.",
            "Le passé est ontologique et virtuel ; tous ses niveaux coexistent.",
            "Si les niveaux de contraction coexistent, faut-il plusieurs durées ou un seul Temps ?"
          ],
          [
            "6."
          ]
        ],
        [
          [
            "IV — Une ou plusieurs durées ?",
            "Comment concilier pluralité des rythmes et unité du Temps ?",
            "Étendre la coexistence virtuelle à l’univers ; distinguer flux réels et temps symboliques ; reconstruire le monisme.",
            "Pluralisme/monisme ; actuel/virtuel ; simultanéité symbolique/simultanéité des flux.",
            "Tous les degrés de détente-contraction coexistent virtuellement dans un Temps unique.",
            "Il faut encore expliquer comment, à partir de ce monisme virtuel, réapparaissent des différences actuelles de nature."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "V — L’élan vital comme mouvement de la différenciation",
            "Comment le virtuel devient-il des formes actuelles hétérogènes ?",
            "Retrouver le dualisme comme produit de l’actualisation ; penser l’évolution comme divergence créatrice.",
            "Possible/virtuel ; réalisation/actualisation ; identité/divergence.",
            "La vie = virtualité qui s’actualise en se différenciant ; l’actualisation est création.",
            "Aboutissement : l’homme peut, dans certaines conditions, devenir adéquat au mouvement créateur lui-même."
          ],
          [
            "7."
          ]
        ]
      ]
    },
    {
      "caption": "Les cinq règles de l’intuition",
      "cols": [
        "Moment",
        "Formule",
        "Geste",
        "Résultat"
      ],
      "rows": [
        [
          [
            "Règle 1",
            "Porter l’épreuve du vrai et du faux dans les problèmes eux-mêmes.",
            "Un problème mal posé impose déjà une fausse découpe du réel.",
            "Création des vrais problèmes."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "Complément 1",
            "Distinguer problèmes inexistants et problèmes mal posés.",
            "Non-être, désordre, possible : confusion du plus et du moins ; intensité/liberté : mixtes mal analysés.",
            "Critique du négatif et du « mouvement rétrograde du vrai »."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "Règle 2",
            "Retrouver les vraies différences de nature, les articulations du réel.",
            "Diviser le mixte en tendances pures, au-delà de l’expérience ordinaire.",
            "Dualismes méthodiques : durée/espace, mémoire/matière, etc."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "Complément 2",
            "Après divergence, faire se recouper les lignes en un point virtuel.",
            "Le dualisme n’est qu’un moment : les lignes séparées doivent rendre raison du mixte concret.",
            "Tournant + retournement ; re-formation d’un monisme."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "Règle 3",
            "Poser et résoudre les problèmes en fonction du temps plutôt que de l’espace.",
            "La durée est le milieu des différences de nature ; l’espace celui des différences de degré.",
            "Sens fondamental de l’intuition : penser en termes de durée."
          ],
          [
            "4."
          ]
        ]
      ]
    },
    {
      "caption": "Les deux multiplicités",
      "cols": [
        "Aspect",
        "Côté espace / actuel",
        "Côté durée / virtuel"
      ],
      "rows": [
        [
          [
            "Structure",
            "Extériorité, juxtaposition, simultanéité",
            "Intériorité, succession, fusion, organisation"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Différence",
            "Différences de degré",
            "Différences de nature"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Division",
            "Se divise sans changer de nature",
            "Se divise en changeant de nature"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Statut des parties",
            "Actuelles ou actuellement perceptibles",
            "Virtuelles avant leur actualisation"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Régime",
            "Quantitatif, discontinu",
            "Qualitatif, continu, hétérogène"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Modèle",
            "Nombre, espace, matière comme surface",
            "Durée, subjectivité, mémoire"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Erreur typique",
            "Prendre la durée pour un temps homogène",
            "Réduire le virtuel à l’indivisible ou au possible"
          ],
          [
            "5."
          ]
        ],
        [
          [
            "Formule",
            "Tout est actuel",
            "Le virtuel est réel et s’actualise par différenciation"
          ],
          [
            "5."
          ]
        ]
      ]
    },
    {
      "caption": "La mémoire : de l’ontologie du passé à l’image-souvenir",
      "cols": [
        "Moment",
        "Ce qui se passe",
        "Statut"
      ],
      "rows": [
        [
          [
            "Présent",
            "Agit, se consomme, devient ; registre de l’utile.",
            "Ce n’est pas l’être stable mais le point d’action."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Passé en soi",
            "A cessé d’agir mais n’a pas cessé d’être.",
            "Être en soi du passé ; souvenir pur virtuel."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Saut dans le passé",
            "On ne reconstruit pas le passé avec des présents.",
            "On s’installe d’emblée dans le passé en général, puis dans une région."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Niveaux du cône",
            "Chaque niveau contient tout le passé, plus ou moins contracté.",
            "Coexistence virtuelle des niveaux ; contraction ontologique."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Translation / contraction",
            "Un niveau du passé se porte vers la situation présente.",
            "Premier mouvement psychique d’actualisation."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Rotation",
            "Le souvenir présente sa « face utile » à la situation.",
            "Orientation vers ce qui peut s’insérer dans la perception."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Schéma dynamique / expansion",
            "La représentation indivise se développe en images distinctes.",
            "Passage du souvenir virtuel à l’image-souvenir."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Mouvement corporel",
            "Attitude dynamique puis schème moteur.",
            "Achève l’actualisation en fonction de l’action présente."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Sens général",
            "On va du passé au présent, non du présent au passé.",
            "Le psychologique est l’actualisation d’un ontologique."
          ],
          [
            "6."
          ]
        ]
      ]
    },
    {
      "caption": "Du dualisme au monisme — puis au dualisme engendré",
      "cols": [
        "Moment",
        "Opération",
        "Exemples",
        "Fonction"
      ],
      "rows": [
        [
          [
            "1. Dualisme méthodique",
            "Séparer les tendances qui diffèrent en nature.",
            "Durée / espace ; mémoire / matière ; passé / présent.",
            "Retrouver les articulations réelles cachées dans les mixtes."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "2. Élargissement ontologique",
            "Pousser chaque ligne au-delà du tournant de l’expérience.",
            "Perception pure = matière ; mémoire pure = totalité du passé.",
            "Les conditions sont celles de l’expérience réelle, pas de toute expérience possible."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "3. Monisme virtuel",
            "Faire coexister les degrés de détente et de contraction.",
            "Un Temps unique ; totalité virtuelle ; Nature naturante/naturée.",
            "Les degrés coexistent sans supprimer les différences de nature."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "4. Dualisme retrouvé / engendré",
            "Expliquer comment le virtuel se divise en lignes actuelles divergentes.",
            "Vie/matière ; plante/animal ; instinct/intelligence.",
            "Le dualisme n’est plus premier : il est produit par l’actualisation."
          ],
          [
            "7."
          ]
        ]
      ]
    },
    {
      "caption": "Virtuel / possible — actualisation / réalisation",
      "cols": [
        "Aspect",
        "Possible / réalisation",
        "Virtuel / actualisation"
      ],
      "rows": [
        [
          [
            "Statut de départ",
            "Le possible est pensé à l’image du réel déjà fait.",
            "Le virtuel est réel sans être actuel."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Rapport au résultat",
            "Le réel est censé ressembler au possible.",
            "L’actuel ne ressemble pas au virtuel qu’il incarne."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Mouvement",
            "Réalisation : limitation / sélection d’un modèle préformé.",
            "Actualisation : différenciation, invention, divergence."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Temporalité",
            "Le possible est rétrojeté après coup dans le passé.",
            "Le virtuel comporte ses propres tendances et problèmes."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Différence",
            "La nouveauté devient inexplicable.",
            "La différence est produite positivement."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Évolution",
            "Suite d’actuels ou réalisation de possibilités.",
            "Du virtuel à des termes hétérogènes le long de séries ramifiées."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Formule",
            "Possible → réel.",
            "Virtuel → actualisation → différenciation → création."
          ],
          [
            "7."
          ]
        ]
      ]
    },
    {
      "caption": "L’élan vital : carte de la différenciation",
      "cols": [
        "Ligne / moment",
        "Mouvement",
        "Sens"
      ],
      "rows": [
        [
          [
            "Durée → matière / vie",
            "Premier grand partage d’actualisation.",
            "Des degrés virtuels deviennent des directions actuelles."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Vie → plante / animal",
            "Dissociation d’une tendance vitale.",
            "Chaque ligne actualise le tout sous un aspect exclusif."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Animal → instinct / intelligence",
            "Deux solutions divergentes, non deux degrés d’une même solution.",
            "Chaque ligne récupère partiellement les avantages de l’autre."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Intelligence → technique / écart cérébral",
            "La matière devient instrument d’action et d’indétermination.",
            "Chez l’homme, l’écart permet une mémoire plus ample et une liberté effective."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Société close",
            "Obligation + fonction fabulatrice comme équivalents d’instinct.",
            "La sociabilité humaine est immanente à l’intelligence sans dériver de la raison."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Ouverture",
            "L’émotion créatrice rompt le cercle de la société close.",
            "La mémoire cosmique peut s’incarner et faire de l’homme un créateur."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Formule générale",
            "La vie procède par dissociation, dédoublement, dichotomie.",
            "La divergence est créatrice : pas de but préformé, mais des directions inventées."
          ],
          [
            "7."
          ]
        ]
      ]
    }
  ],
  "chain": "Intuition → durée → mémoire → coexistence virtuelle → monisme du Temps → actualisation / différenciation → création."
},
  "work-dr": {
    "source": "Différence et répétition · V6.1 Matrice intégrale différentielle, §0",
    "lead": "Neuf moments de la machine génétique. Distinguer renversement, genèse et généalogie ; une flèche n’est pas un faux duel.",
    "tables": [
      {
        "caption": "La machine en une page",
        "cols": [
          "Moment",
          "Question",
          "Transformation"
        ],
        "rows": [
          [
            [
              "Répétition",
              "Qu’est-ce qui se répète si ce n’est pas le Même ?",
              "Généralité → singularité → répétition comme différence en acte."
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Différence",
              "Comment penser la différence sans identité préalable ?",
              "Représentation → univocité → affirmation → simulacre."
            ],
            [
              "2.",
              "3.",
              "5."
            ]
          ],
          [
            [
              "Temps",
              "Comment la répétition constitue-t-elle le temps et le sujet ?",
              "Habitus → Mnémosyne → forme vide du temps / avenir."
            ],
            [
              "6."
            ]
          ],
          [
            [
              "Inconscient",
              "Comment la répétition agit-elle psychiquement ?",
              "Liaison → objet virtuel → Éros → déplacement/déguisement → Thanatos."
            ],
            [
              "7."
            ]
          ],
          [
            [
              "Pensée",
              "Pourquoi pense-t-on ?",
              "Récognition → rencontre → signe → discordance des facultés → problème."
            ],
            [
              "9.",
              "10."
            ]
          ],
          [
            [
              "Idée",
              "Qu’est-ce qu’un problème réel ?",
              "dx/dy → rapports → singularités → multiplicité virtuelle."
            ],
            [
              "11."
            ]
          ],
          [
            [
              "Actualisation",
              "Comment le virtuel devient-il actuel ?",
              "Différentiation → intensité → individuation → dramatisation → différenciation."
            ],
            [
              "12.",
              "14.",
              "15."
            ]
          ],
          [
            [
              "Sensible",
              "Qu’est-ce qui produit qualités et étendues ?",
              "Intensité impliquée → explication extensive → illusion d’annulation."
            ],
            [
              "13."
            ]
          ],
          [
            [
              "Ontologie",
              "Qu’est-ce qui revient ?",
              "Simulacre → troisième répétition → éternel retour → être univoque du devenir."
            ],
            [
              "16."
            ]
          ]
        ]
      }
    ],
    "chain": "La différence produit les identités ; la répétition n’est pas retour de l’identique. Les flèches de ce repère condensé ne désignent pas toutes un même rapport causal."
  },
  "work-masoch": {
    "source": "Présentation de Sacher-Masoch · Matrice intégrée V3 LOCK, §0",
    "lead": "Deux structures irréductibles : des effets matériellement semblables ne prouvent pas une genèse commune.",
    "tables": [
      {
        "caption": "Le livre en une machine",
        "cols": [
          "Mouvement",
          "Question",
          "Réponse"
        ],
        "rows": [
          [
            [
              "Clinique / littérature",
              "Pourquoi repartir de Sade et Masoch ?",
              "La littérature isole des signes et construit des tableaux symptomatologiques avant toute étiologie."
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Langage",
              "Comment chaque monde parle-t-il ?",
              "Sade : démonstration impersonnelle. Masoch : persuasion, dialectique, éducation du bourreau."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Négatif",
              "Quelle opération porte le désir ?",
              "Sade : négation. Masoch : dénégation et suspens."
            ],
            [
              "4.",
              "10."
            ]
          ],
          [
            [
              "Temps / répétition",
              "Comment répètent-ils ?",
              "Sade : accélération quantitative. Masoch : attente et suspension qualitative."
            ],
            [
              "5."
            ]
          ],
          [
            [
              "Esthétique",
              "Quel milieu sensible ?",
              "Sade : apathie anti-sentimentale. Masoch : froid qui spiritualise la sentimentalité."
            ],
            [
              "6."
            ]
          ],
          [
            [
              "Juridique",
              "Quel rapport à la loi ?",
              "Sade : institution et ironie. Masoch : contrat et humour."
            ],
            [
              "11.",
              "12."
            ]
          ],
          [
            [
              "Famille / symbolique",
              "Quelle figure domine ?",
              "Sade : inflation du père, négation de la mère. Masoch : mère orale, père symboliquement annulé."
            ],
            [
              "8.",
              "19."
            ]
          ],
          [
            [
              "Mythe / rite",
              "Que vise le masochisme ?",
              "Seconde naissance parthénogénétique : abolir la ressemblance du père."
            ],
            [
              "13.",
              "14.",
              "15."
            ]
          ],
          [
            [
              "Freud",
              "Pourquoi l’unité sado-masochiste échoue-t-elle ?",
              "Les transformations supposées exigent des coupures, désexualisations et resexualisations différentes."
            ],
            [
              "16."
            ]
          ],
          [
            [
              "Pulsion de mort",
              "Qu’est-ce qui fonde la répétition ?",
              "Éros fonde le principe de plaisir par liaison ; Thanatos reste sans-fond, pensé chez Sade, imaginé chez Masoch."
            ],
            [
              "17.",
              "18.",
              "20."
            ]
          ],
          [
            [
              "Conclusion",
              "Sont-ils convertibles ?",
              "Non : structures incompossibles. Les ressemblances sont des syndromes grossiers, non des mécanismes communs."
            ],
            [
              "21."
            ]
          ]
        ]
      }
    ],
    "chain": "Symptômes / signes d’abord → mécanismes ensuite → étiologie seulement après. Le tableau différentiel des onze différences se retrouve dans la section 21.",
    "extra": [
      [
        "21.",
        "Matrice canonique — les onze différences"
      ]
    ]
  }
});
  Object.assign(lockedMaps,{
  "work-kafka": {
    "source": "Kafka. Pour une littérature mineure · Matrice intégrée V3 LOCK, §0",
    "lead": "Ne pas demander ce que Kafka signifie, mais comment son écriture fonctionne.",
    "tables": [
      {
        "caption": "Le livre en une machine",
        "cols": [
          "Mouvement",
          "Question",
          "Réponse"
        ],
        "rows": [
          [
            [
              "Anti-interprétation",
              "Kafka cache-t-il un sens ?",
              "Non : ni symbole, ni allégorie, ni métaphore maîtresse. Suivre fonctionnements, intensités, connexions."
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Contenu / expression",
              "L’expression traduit-elle un contenu déjà fait ?",
              "Non : elle déforme et entraîne le contenu, ouvre la ligne de fuite."
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Œdipe",
              "Le père explique-t-il Kafka ?",
              "Œdipe est grossi jusqu’à se brancher sur les triangles sociaux, politiques et bureaucratiques."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Littérature mineure",
              "Qu’est-ce qui est mineur ?",
              "Usage minoritaire d’une langue majeure : déterritorialisation, politique immédiate, énonciation collective."
            ],
            [
              "4."
            ]
          ],
          [
            [
              "Langue",
              "Que fait Kafka à l’allemand ?",
              "Sobriété, dessèchement, syntaxe intensive, neutralisation du sens, intensités sonores."
            ],
            [
              "5."
            ]
          ],
          [
            [
              "Écriture",
              "Pourquoi lettres, nouvelles et romans diffèrent-ils ?",
              "Lettres = pacte/flux ; nouvelles = devenir-animal ; romans = agencements machiniques sociaux."
            ],
            [
              "6.",
              "7."
            ]
          ],
          [
            [
              "Loi / désir",
              "La loi domine-t-elle le désir ?",
              "La transcendance de la loi est une représentation ; l’agencement réel est immanent et désirant."
            ],
            [
              "8."
            ]
          ],
          [
            [
              "Pouvoir",
              "Le pouvoir réprime-t-il un désir extérieur ?",
              "Non : pouvoir et désir appartiennent au même agencement."
            ],
            [
              "9."
            ]
          ],
          [
            [
              "Topologie",
              "Comment les machines se composent-elles ?",
              "Segments, séries, connecteurs, blocs-arcs, blocs-segments, blocs-séries."
            ],
            [
              "10.",
              "11."
            ]
          ],
          [
            [
              "Agencement",
              "Quel est le concept final ?",
              "Deux faces inséparables : agencement machinique de désir + agencement collectif d’énonciation."
            ],
            [
              "13."
            ]
          ]
        ]
      }
    ],
    "chain": "Déterritorialiser la langue → libérer des intensités → défaire la représentation → connecter des séries → produire des agencements → faire filer le désir."
  },
  "work-lds": {
    "source": "Logique du sens · V5 Matrice différentielle, §0 (34 séries et cinq annexes)",
    "lead": "Deux genèses se croisent : la genèse statique, du problème et de l’événement vers l’individu et la proposition ; la genèse dynamique, des profondeurs du corps vers la surface métaphysique et le langage. Les blocs sont un repère de notre guide, non des parties écrites par Deleuze.",
    "tables": [
      {
        "caption": "Les huit blocs de la matrice — vue synoptique",
        "cols": [
          "Séries",
          "Problème",
          "Mouvement"
        ],
        "rows": [
          [
            [
              "A · 1–6 : Fondations du sens et de la surface",
              "Où se loge le sens ?",
              "Pur devenir ; corps et effets incorporels ; proposition ; dualités ; neutralité du sens ; mise en séries."
            ],
            [
              "1.",
              "4.",
              "5."
            ]
          ],
          [
            [
              "B · 7–10 : Structure, problème, jeu",
              "Comment les séries et singularités se distribuent-elles ?",
              "Mots-valises, synthèses, structure, problématique, jeu idéal."
            ],
            [
              "1.",
              "5.",
              "6."
            ]
          ],
          [
            [
              "C · 11–14 : Non-sens, paradoxe, schizophrénie",
              "Comment le non-sens produit-il le sens ?",
              "Non-sens ; bon sens/sens commun ; Artaud/Carroll ; double causalité."
            ],
            [
              "1.",
              "4.",
              "8."
            ]
          ],
          [
            [
              "D · 15–17 : Genèse statique et champ transcendantal",
              "Comment l’individu et la proposition se constituent-ils ?",
              "Singularités impersonnelles ; genèse ontologique ; genèse logique."
            ],
            [
              "1.",
              "3."
            ]
          ],
          [
            [
              "E · 18–21 : Éthique stoïcienne et événement",
              "Comment vouloir l’événement ?",
              "Trois images de philosophes ; humour ; problème moral ; effectuation et contre-effectuation."
            ],
            [
              "1.",
              "7."
            ]
          ],
          [
            [
              "F · 22–25 : Temps, Aiôn, éternel retour, univocité",
              "Comment communiquent les événements divergents ?",
              "Fêlure ; Chronos/Aiôn ; synthèse disjonctive ; univocité."
            ],
            [
              "1.",
              "2.",
              "6."
            ]
          ],
          [
            [
              "G · 26–34 : Langage et genèse dynamique du corps",
              "Comment une surface métaphysique devient-elle possible ?",
              "Langage, oralité, sexualité, castration, phantasme, pensée, séries, Alice, organisation secondaire."
            ],
            [
              "1.",
              "3.",
              "8."
            ]
          ],
          [
            [
              "H · Les cinq annexes",
              "Comment éprouver les opérations sur d’autres œuvres ?",
              "Platon, Lucrèce, Klossowski, Tournier, Zola."
            ],
            [
              "9."
            ]
          ]
        ]
      }
    ],
    "chain": "Le sens est l’effet incorporel à la surface, là où des séries hétérogènes communiquent. La carte détaillée des 34 séries reste dans le guide, avec les cinq annexes.",
    "extra": [
      [
        "1.",
        "Accéder aux 34 séries"
      ],
      [
        "3.",
        "Les deux genèses"
      ],
      [
        "9.",
        "Accéder aux cinq annexes"
      ]
    ]
  }
});
  Object.assign(lockedMaps,{
  "work-es": {
    "source": "Empirisme et subjectivité · Tableau génétique et guide de lecture, version finale, §2–3, p. 2–4 (84 cellules restituées ; numéro intégré à la cellule Moment, césures normalisées ; pages et citations de l’édition de travail du guide, non recollationnées au texte imprimé).",
    "lead": "Comment un esprit sans sujet unifié devient-il capable d’anticiper et d’inventer ? Lire une ligne de gauche à droite : le moment situe le problème, le mécanisme explique l’opération, le principe indique ce qui la rend possible, l’exemple l’éclaire, le produit et la qualité distinguent le résultat de la transformation du sujet. Les quatorze moments suivent une argumentation en spirale, pas une chronologie psychologique. Les exemples de préjugés du moment 8 sont critiqués, non affirmés.",
    "tables": [
      {
        "caption": "Les quatorze moments de la constitution — tableau génétique",
        "cols": [
          "Moment",
          "Mécanisme",
          "Principe",
          "Exemple du texte",
          "Produit",
          "Qualité du sujet"
        ],
        "rows": [
          [
            [
              "1 · L'esprit avant toute nature (ch. I)",
              "Flux libre des perceptions, sans lien nécessaire",
              "Atomisme — « tout ce qui est séparable est discernable, tout ce qui est discernable est différent »",
              "« Collection sans album, pièce sans théâtre » (p. 3)",
              "Collection d'idées séparées",
              "Indifférence, fantaisie"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "2 · L'entendement (association) (ch. I)",
              "Certaines idées en entraînent régulièrement d'autres",
              "Contiguïté, ressemblance, causalité — extérieures aux idées qu'elles lient",
              "La transition facile de l'esprit d'une idée à une autre (p. 6)",
              "Idées générales, substance/mode, relations",
              "Régularité"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "3 · La croyance causale (ch. I)",
              "Transfert de vivacité de l'impression à l'idée par habitude",
              "L'habitude, « autre principe » que l'expérience",
              "Je crois : César est mort, Rome a existé (p. 10)",
              "Attente, inférence",
              "Dépassement du donné — mais passivement subi"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "4 · La sympathie et sa partialité (ch. II) †",
              "Communication d'affections, limitée aux circonstances vives",
              "Sympathie naturelle et partiale",
              "« L'homme est beaucoup moins égoïste qu'il n'est partial » (p. 24)",
              "Générosité limitée aux proches",
              "Partialité — la société est impossible en l'état"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "5 · La justice comme schème (ch. II) †",
              "Intégration artificielle des intérêts qui s'excluent",
              "Utilité, invention (non contrat)",
              "Suffit-il de planter son javelot sur la porte d'une cité abandonnée ? (p. 38)",
              "Propriété, convention",
              "Invention — « la justice est un schème » (p. 22)"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "6 · Les règles générales (ch. II) †",
              "Extension, puis réflexion correctrice",
              "Utilité (contenu) + imagination (circonstances)",
              "Le tableau de Deleuze lui-même : justice / gouvernement / commerce (p. 46)",
              "Stabilité de la possession, loyalisme, prospérité",
              "Généralité corrigée pour ne pas devenir excès"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "7 · Le pouvoir de l'imagination (ch. III)",
              "La passion s'imagine, l'imagination se passionne",
              "« La règle est possible »",
              "Un bel homme en prison perpétuelle reste objet de jugement esthétique (p. 50)",
              "Goût, jugement esthétique et moral",
              "Plaisir du jeu infini de l'imagination — mais aussi préjugé"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "8 · Les limites de la croyance (ch. III)",
              "Probabilité philosophique vs non-philosophique",
              "Conformité maintenue à l'expérience",
              "« Un Irlandais ne peut avoir d'esprit, un Français ne peut avoir de solidité » (p. 7, 67)",
              "Dissipation des préjugés — fiction corrigible",
              "Prudence ; ou autodestruction si l'entendement agit seul"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "9 · Dieu et le monde (ch. IV)",
              "Réflexion des passions et de la causalité dans la fantaisie pure",
              "Superstition (polythéisme) / finalité pensée, non connue (théisme)",
              "L'idolâtre cherche « un service immédiat de l'Être Suprême » (p. 73)",
              "L'idole / Dieu comme cause pensée",
              "Débordement — connaissance et passion s'y rejoignent"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "10 · Le Monde comme fiction devenue principe (ch. IV)",
              "La fiction s'oppose elle-même comme principe aux principes d'association",
              "Existence continue et distincte des corps",
              "Un fantôme d'objet uni comble les intervalles de perception (p. 82)",
              "Le Monde comme Idée — fiction non corrigible, devenue principe",
              "Démence — « le fruit monstrueux de deux principes contraires que l'esprit embrasse tous les deux à la fois » (p. 86)"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "11 · Le sujet comme synthèse (ch. V)",
              "Double opération : croire (inférer) et inventer (artifice)",
              "Principes d'association + principes de la passion, conjugués",
              "« Croire et inventer, voilà ce que fait le sujet comme sujet » (p. 91)",
              "Sujet empirique / nature humaine",
              "Synthèse passive et pratique"
            ],
            [
              "4.",
              "5.",
              "6."
            ]
          ],
          [
            [
              "12 · Le sujet temporel (ch. V) ‡",
              "L'habitude synthétise le passé dans le présent et ouvre une attente vers l'avenir",
              "Accoutumance",
              "« L'accoutumance est le grand guide de la vie humaine » (p. 103)",
              "Synthèse pratique du temps",
              "Attente — le sujet comme durée, non comme instant"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "13 · Les principes eux-mêmes et la circonstance (ch. V–VI)",
              "Passions directes et indirectes ; rôle sélectif et constituant des principes",
              "Impressions de réflexion procédant de sensations choisies",
              "Agrippine est la mère de Néron : tout était connu d'avance, mais la vengeance l'emporte (p. 147)",
              "Une science du particulier, non du général",
              "Individuation du sujet par la circonstance"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "14 · La finalité (conclusion)",
              "Concordance contingente entre les principes qui constituent le sujet et les pouvoirs du donné",
              "Accord pensé, jamais connu, de la nature humaine avec la Nature",
              "La philosophie comme théorie de ce que nous faisons, non de ce qui est (p. 152)",
              "Possibilité de croire et d'agir dans une Nature",
              "Accord sans nécessité"
            ],
            [
              "5.",
              "6."
            ]
          ]
        ]
      },
      {
        "caption": "Les deux branches de la constitution du sujet",
        "cols": [
          "Branche",
          "Opérations"
        ],
        "rows": [
          [
            [
              "Entendement",
              "Donné → association → habitude → croyance."
            ],
            [
              "4."
            ]
          ],
          [
            [
              "Passions",
              "Donné → passion → sympathie → partialité → artifice → institution."
            ],
            [
              "4."
            ]
          ]
        ]
      }
    ],
    "chain": "Croire + inventer = être sujet. † Moments 4–6 : la justice, la propriété et les règles générales présupposent le pouvoir de l’imagination, explicité seulement au moment 7. ‡ Moment 12 : radicalisation du moment 3 ; l’habitude n’est plus seulement rapportée à la croyance en un objet particulier, mais à la constitution temporelle du sujet comme durée."
  },
  "work-foucault": {
    "source": "Foucault · Matrice intégrée V3 LOCK, §0",
    "lead": "Savoir, pouvoir et subjectivation sont trois axes irréductibles reliés par le dehors ; le sujet ne préexiste pas aux formes, forces et plis.",
    "tables": [
      {
        "caption": "Architecture générale",
        "cols": [
          "Bloc",
          "Concepts",
          "Question"
        ],
        "rows": [
          [
            [
              "I · Archiviste",
              "Énoncé, rareté, régularité, archive, formation discursive.",
              "Que peut-on dire dans une époque et selon quelles règles ?"
            ],
            [
              "1."
            ]
          ],
          [
            [
              "II · Strates / savoir",
              "Visible, énonçable, lumière, langage.",
              "Comment une formation historique distribue-t-elle voir et parler ?"
            ],
            [
              "2."
            ]
          ],
          [
            [
              "III · Cartographe / pouvoir",
              "Forces, diagramme, stratégie, intégration.",
              "Qu’est-ce qu’un pouvoir irréductible à l’État, à la loi et à la répression ?"
            ],
            [
              "3."
            ]
          ],
          [
            [
              "IV · Dehors / résistance",
              "Ligne du dehors, singularités, vie.",
              "Comment les forces excèdent-elles toujours les formes constituées ?"
            ],
            [
              "4."
            ]
          ],
          [
            [
              "V · Subjectivation",
              "Pli, rapport à soi, quatre plis.",
              "Comment un dedans peut-il se former sans sujet préalable ?"
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "VI · Coda historique",
              "Forme-Dieu, forme-Homme, forme-Surhomme ?",
              "Comment les compositions de forces produisent-elles des formes historiques ?"
            ],
            [
              "7."
            ]
          ]
        ]
      }
    ],
    "chain": "Ligne du dehors → forces / singularités → diagramme / pouvoir → actualisation dans les strates (visible et énonçable) ; simultanément, le dehors peut se plier en rapport à soi (subjectivation)."
  },
  "work-artaud-theatre": {
    "source": "Guide Atlas existant, §1–13",
    "lead": "La trajectoire du guide : rendre au théâtre une efficacité réelle sur la vie et la sensibilité.",
    "tables": [
      {
        "caption": "Carte d’orientation — trajectoire déjà présente dans le guide",
        "cols": [
          "Moment",
          "Opération"
        ],
        "rows": [
          [
            [
              "Culture séparée",
              "Retrouver la fonction vivante du théâtre."
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Crise / peste",
              "Révéler les forces latentes ; modèle poétique, non théorie médicale."
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Langage de scène",
              "Mise en scène, hiéroglyphe, vibration : les signes agissent."
            ],
            [
              "3.",
              "4.",
              "10."
            ]
          ],
          [
            [
              "Double",
              "Dépasser la copie et la représentation."
            ],
            [
              "5."
            ]
          ],
          [
            [
              "Chefs-d’œuvre",
              "Défixer les formes."
            ],
            [
              "6."
            ]
          ],
          [
            [
              "Cruauté",
              "Rigueur consciente, non sadisme."
            ],
            [
              "7."
            ]
          ],
          [
            [
              "Programme technique",
              "Transformer le dispositif et matérialiser la pensée."
            ],
            [
              "8.",
              "9."
            ]
          ],
          [
            [
              "Mythe / homme total",
              "Composer forces et événements."
            ],
            [
              "11."
            ]
          ],
          [
            [
              "Athlétisme affectif",
              "Travailler le souffle et l’affect ; retrouver les limites."
            ],
            [
              "12.",
              "13."
            ]
          ]
        ]
      }
    ],
    "chain": "Culture séparée → crise → langage de scène → double → défixation → cruauté → programme technique → mythe → athlétisme affectif."
  },
  "work-royaumont": {
    "source": "Guide Atlas existant, Architecture du volume",
    "lead": "Un champ de confrontations, non une doctrine commune. Les contradictions entre lectures font partie de la machine.",
    "tables": [
      {
        "caption": "Architecture agonistique du volume",
        "cols": [
          "Partie",
          "Problèmes"
        ],
        "rows": [
          [
            [
              "Ouverture",
              "Trois métamorphoses : détruire les valeurs puis créer de nouvelles évaluations."
            ],
            [
              "Ouverture — Martial Gueroult : les Trois Métamorphoses"
            ]
          ],
          [
            [
              "I · L’homme et le monde",
              "Béatitude, monde, ordre/désordre, nihilisme."
            ],
            [
              "L’homme et le monde selon Nietzsche"
            ]
          ],
          [
            [
              "II · Confrontations",
              "Textes, littérature, Dostoïevski, art, interprétation."
            ],
            [
              "Confrontations"
            ]
          ],
          [
            [
              "III · Expériences et concepts",
              "Vérité, valeur, intensité, éternel retour."
            ],
            [
              "Expériences et concepts"
            ]
          ],
          [
            [
              "Conclusion Deleuze",
              "Sélection et redistribution des acquis du colloque."
            ],
            [
              "Ce que Deleuze extrait du colloque"
            ]
          ]
        ]
      }
    ],
    "chain": "Interventions, discussions, confrontations et sélection deleuzienne : garder les régimes locaux distincts. Les discussions non publiées ne sont pas reconstituées."
  },
  "work-spinoza": {
  "source": "Guide Atlas existant, §3 (deux tableaux de synthèse) ; Deleuze - Spinoza Philosophie Pratique Guide, pp. 1–4 (onze tableaux distincts).",
  "lead": "Deux mouvements inverses et complémentaires sur un même plan d’immanence.",
  "tables": [
    {
      "caption": "Mouvement I · Expression",
      "cols": [
        "Niveau",
        "Fonction"
      ],
      "rows": [
        [
          [
            "Nature",
            "Une substance absolument infinie."
          ],
          [
            "4."
          ]
        ],
        [
          [
            "Attributs",
            "Différences qualitatives réellement distinctes."
          ],
          [
            "4.",
            "5."
          ]
        ],
        [
          [
            "Modes",
            "Production immanente des modifications."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Individus",
            "Essence intensive + rapport + parties extensives."
          ],
          [
            "6."
          ]
        ],
        [
          [
            "Rencontres",
            "Effectuation variable du pouvoir d’être affecté."
          ],
          [
            "7.",
            "8."
          ]
        ],
        [
          [
            "Affects",
            "Variation vécue de la puissance."
          ],
          [
            "8."
          ]
        ]
      ]
    },
    {
      "caption": "Mouvement II · Activation",
      "cols": [
        "Niveau",
        "Fonction"
      ],
      "rows": [
        [
          [
            "Joies passives",
            "Sélectionner des rencontres qui composent."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "Notions communes",
            "Comprendre les lois réelles de composition."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "Affects actifs",
            "Devenir davantage cause adéquate."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "Idée de Dieu",
            "Porter la raison jusqu’à sa limite propre."
          ],
          [
            "11."
          ]
        ],
        [
          [
            "Essences singulières",
            "Troisième genre et connaissance intuitive."
          ],
          [
            "11."
          ]
        ],
        [
          [
            "Béatitude",
            "La puissance devient expression active de l’essence."
          ],
          [
            "11."
          ]
        ]
      ]
    },
    {
      "caption": "Les six chapitres de Philosophie pratique",
      "cols": [
        "Chapitre",
        "Fonction"
      ],
      "rows": [
        [
          [
            "I — Vie de Spinoza",
            "La vie philosophique comme manière d’être et puissance, non comme biographie décorative."
          ],
          [
            "1."
          ]
        ],
        [
          [
            "II — Différence de l’Éthique avec une morale",
            "Remplacer valeurs transcendantes et jugement par puissance, affects et expérimentation."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "III — Les lettres du mal",
            "Éprouver la théorie sur les cas de décomposition, crime, tristesse et mort."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "IV — Index des concepts",
            "Boîte à outils de l’Éthique."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "V — L’évolution de Spinoza",
            "Rôle décisif des notions communes et remaniement du projet de connaissance."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "VI — Spinoza et nous",
            "Plan d’immanence, éthologie, vitesses/lenteurs, affects : actualité pratique de Spinoza."
          ],
          [
            "13."
          ]
        ]
      ]
    },
    {
      "caption": "Morale / Éthique",
      "cols": [
        "Morale",
        "Éthique"
      ],
      "rows": [
        [
          [
            "Bien / Mal",
            "Bon / mauvais"
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Jugement",
            "Évaluation immanente"
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Devoir / commandement",
            "Puissance / capacité"
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Faute / culpabilité",
            "Cause / effet / rencontre"
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Essence définie par une norme",
            "Essence comme degré de puissance"
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Corps défini par forme et fonction",
            "Corps défini par rapports et affects"
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Question : « que dois-je faire ? »",
            "Question : « de quoi suis-je capable dans cette rencontre ? »"
          ],
          [
            "9."
          ]
        ]
      ]
    },
    {
      "caption": "Le modèle de l’empoisonnement",
      "cols": [
        "Situation",
        "Lecture morale",
        "Lecture éthique"
      ],
      "rows": [
        [
          [
            "Aliment compatible",
            "Bien",
            "Composition avec mon rapport : augmentation ou maintien de puissance."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Poison",
            "Mal",
            "Décomposition de mon rapport caractéristique."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Mauvaise rencontre",
            "Faute / malheur",
            "Rapports qui ne se composent pas ; tristesse et diminution de puissance."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Action nuisible",
            "Vice d’une volonté mauvaise",
            "Acte positif en lui-même, mais associé à une décomposition de rapports."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Mort",
            "Négation / châtiment",
            "Parties extensives déterminées du dehors à entrer sous d’autres rapports."
          ],
          [
            "9."
          ]
        ]
      ]
    },
    {
      "caption": "Joie, tristesse, puissance",
      "cols": [
        "État",
        "Mouvement",
        "Connaissance",
        "Conséquence"
      ],
      "rows": [
        [
          [
            "Tristesse",
            "Diminution de puissance",
            "Idées inadéquates, dépendance",
            "Enchaînement à des causes extérieures."
          ],
          [
            "8."
          ]
        ],
        [
          [
            "Joie passive",
            "Augmentation de puissance causée par une rencontre",
            "Encore partiellement inadéquate",
            "Occasion de former une notion commune."
          ],
          [
            "8."
          ]
        ],
        [
          [
            "Joie active",
            "Puissance comprise par une idée adéquate",
            "Second genre",
            "Nous devenons cause adéquate de nos affects."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "Béatitude",
            "Affection de l’essence elle-même",
            "Troisième genre",
            "Vie sous l’espèce de l’éternité."
          ],
          [
            "11."
          ]
        ]
      ]
    },
    {
      "caption": "Qu’est-ce que peut un corps ?",
      "cols": [
        "Axe",
        "Définition",
        "Question"
      ],
      "rows": [
        [
          [
            "Cinétique",
            "Rapports de mouvement et de repos, vitesses et lenteurs entre parties.",
            "Quels rythmes composent cet individu ?"
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Dynamique",
            "Pouvoir d’affecter et d’être affecté, avec seuils et variations.",
            "Quels affects peut-il recevoir et produire ?"
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Éthologique",
            "Liste pratique des affects et des rapports possibles.",
            "Dans quelles rencontres augmente-t-il ou diminue-t-il ?"
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Expérimental",
            "On ne connaît pas d’avance les capacités d’un corps.",
            "Quels agencements faut-il essayer, sélectionner, éviter ?"
          ],
          [
            "7."
          ]
        ]
      ]
    },
    {
      "caption": "Notions communes : la machine pratique",
      "cols": [
        "Étape",
        "Ce qui arrive"
      ],
      "rows": [
        [
          [
            "1. Rencontre joyeuse",
            "Un corps convient avec le nôtre et augmente notre puissance."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "2. Sélection des joies",
            "Nous apprenons à multiplier les rencontres qui composent avec nous."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "3. Notion commune",
            "Nous saisissons ce qu’il y a de commun entre les rapports des corps."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "4. Idée adéquate",
            "Nous comprenons la loi de composition au lieu de subir seulement l’effet."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "5. Affect actif",
            "La joie dépend davantage de notre puissance propre."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "6. Élargissement",
            "Des notions moins universelles, liées aux rencontres, vers des notions plus universelles."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "7. Troisième genre",
            "L’idée de Dieu et les notions communes ouvrent sur la connaissance des essences."
          ],
          [
            "11."
          ]
        ]
      ]
    },
    {
      "caption": "Éthologie",
      "cols": [
        "Question éthologique",
        "Ce qu’on cherche"
      ],
      "rows": [
        [
          [
            "À quoi cet être est-il indifférent ?",
            "Ce qui n’entre pas dans son monde effectif."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Qu’est-ce qui le nourrit ?",
            "Les rapports qui se composent avec lui."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Quels sont ses poisons ?",
            "Les rencontres qui décomposent son rapport."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Quels sont ses seuils ?",
            "Minimum et maximum de son pouvoir d’être affecté."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Quels affects partage-t-il avec d’autres ?",
            "Des communautés pratiques parfois plus pertinentes que les espèces."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Comment élargir son monde ?",
            "Composer davantage de rapports et augmenter la puissance."
          ],
          [
            "7."
          ]
        ]
      ]
    },
    {
      "caption": "Plan d’immanence / plan de transcendance",
      "cols": [
        "Plan d’immanence",
        "Plan de transcendance"
      ],
      "rows": [
        [
          [
            "Composition saisie à travers ce qu’elle donne",
            "Organisation imposée d’en haut"
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Vitesses, lenteurs, affects",
            "Formes, sujets, fonctions"
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Pas de dimension supplémentaire",
            "Dimension cachée qui dirige"
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Nature comme processus de composition",
            "Nature comme développement orienté"
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Individus et agencements",
            "Sujets et formes"
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Expérimentation",
            "Interprétation selon un modèle préalable"
          ],
          [
            "13."
          ]
        ]
      ]
    },
    {
      "caption": "Longitude / latitude d’un corps",
      "cols": [
        "Coordonnée",
        "Contenu"
      ],
      "rows": [
        [
          [
            "Longitude",
            "Rapports de vitesse et de lenteur, mouvement et repos entre particules non formées."
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Latitude",
            "Ensemble des affects intensifs dont un corps est capable à chaque moment."
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Carte éthique",
            "Longitude + latitude = cartographie d’un individu sur le plan d’immanence."
          ],
          [
            "13."
          ]
        ],
        [
          [
            "Conséquence",
            "Un homme, un animal, un groupe ou même un corps social se définissent par cette carte plutôt que par une essence générique."
          ],
          [
            "13."
          ]
        ]
      ]
    },
    {
      "caption": "Le livre comme trajectoire",
      "cols": [
        "Départ",
        "Transformation",
        "Arrivée"
      ],
      "rows": [
        [
          [
            "Vie de Spinoza",
            "Une philosophie devient une manière de vivre.",
            "La pensée comme puissance vitale."
          ],
          [
            "1."
          ]
        ],
        [
          [
            "Morale",
            "Critique du jugement et des valeurs transcendantes.",
            "Éthique des puissances."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Mal",
            "Analyse des décompositions de rapports.",
            "Bon/mauvais comme critères immanents."
          ],
          [
            "9."
          ]
        ],
        [
          [
            "Affects",
            "Joies et tristesses passives.",
            "Sélection des joies et affects actifs."
          ],
          [
            "8."
          ]
        ],
        [
          [
            "Connaissance",
            "Expérience des effets.",
            "Notions communes puis connaissance des essences."
          ],
          [
            "10."
          ]
        ],
        [
          [
            "Individu",
            "Forme / espèce / sujet.",
            "Rapports, vitesses, lenteurs, affects."
          ],
          [
            "7."
          ]
        ],
        [
          [
            "Nature",
            "Ordre extérieur ou finalisé.",
            "Plan commun d’immanence et de composition."
          ],
          [
            "13."
          ]
        ]
      ]
    },
    {
      "caption": "Glossaire pratique",
      "cols": [
        "Concept",
        "Sens opératoire"
      ],
      "rows": [
        [
          [
            "Conatus",
            "Effort par lequel chaque chose persévère dans son être ; expression de sa puissance."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Affectio / affection",
            "État d’un corps résultant d’une rencontre ; ce qui arrive à un mode."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Affect",
            "Passage ou variation de puissance : augmentation ou diminution."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Joie",
            "Passage à une plus grande puissance d’agir."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Tristesse",
            "Passage à une moindre puissance d’agir."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Bon",
            "Ce qui compose son rapport avec le mien et augmente ma puissance."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Mauvais",
            "Ce qui décompose mon rapport ou diminue ma puissance."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Rapport",
            "Proportion caractéristique de mouvement et de repos définissant un individu existant."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Notion commune",
            "Idée adéquate de ce qui est commun à plusieurs corps dans leurs rapports."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Éthologie",
            "Étude des capacités d’affecter et d’être affecté, des vitesses, lenteurs et compositions."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Plan d’immanence",
            "Plan commun de la Nature où individus et affects se composent sans principe transcendant."
          ],
          [
            "16."
          ]
        ],
        [
          [
            "Longitude / latitude",
            "Carte cinétique et dynamique d’un corps : rapports + affects."
          ],
          [
            "16."
          ]
        ]
      ]
    }
  ],
  "chain": "L’ontologie descend jusqu’aux rencontres ; l’éthique remonte des rencontres vers l’adéquation. Deux directions d’un seul plan d’immanence."
},
  "work-foucault-archeologie": {
    "source": "Guide Atlas existant, §0–8",
    "lead": "Décrire les règles historiques des pratiques discursives sans présupposer une origine cachée.",
    "tables": [
      {
        "caption": "Chaîne de nécessité — carte du guide",
        "cols": [
          "Moment",
          "Opération"
        ],
        "rows": [
          [
            [
              "Unités reçues",
              "Suspendre les unités dont la formation doit être expliquée."
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Formation discursive",
              "Dégager une régularité de dispersion : objets, modalités énonciatives, concepts, stratégies."
            ],
            [
              "2."
            ]
          ],
          [
            [
              "Énoncé",
              "Décrire une fonction, non une phrase minimale."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Rareté, extériorité, cumul",
              "Corriger le modèle de l’interprétation."
            ],
            [
              "4."
            ]
          ],
          [
            [
              "Archive",
              "Positivité, a priori historique, règles de distribution et transformation."
            ],
            [
              "5."
            ]
          ],
          [
            [
              "Description archéologique",
              "Ne pas revenir à une origine supposée."
            ],
            [
              "6."
            ]
          ],
          [
            [
              "Changement",
              "Décrire les transformations sans continuité totale ni rupture magique."
            ],
            [
              "7."
            ]
          ],
          [
            [
              "Science et savoir",
              "Situer les seuils de scientificité dans un champ plus vaste."
            ],
            [
              "8."
            ]
          ]
        ]
      }
    ],
    "chain": "Suspendre les unités → décrire les dispersions → règles de formation → énoncé → archive et transformations → savoir et seuils de scientificité."
  },
  "work-ao": {
    "source": "Guide Atlas existant, §0 La machine entière",
    "lead": "Six problèmes articulés, non une simple chaîne de mots.",
    "tables": [
      {
        "caption": "Les six problèmes de la machine",
        "cols": [
          "Mouvement",
          "Question",
          "Opération"
        ],
        "rows": [
          [
            [
              "Production désirante",
              "Comment le désir produit-il ?",
              "Flux, coupures, objets partiels ; le sujet apparaît comme résidu des intensités."
            ],
            [
              "1.",
              "2."
            ]
          ],
          [
            [
              "Anti-production",
              "Pourquoi la production semble-t-elle venir d’une surface improductive ?",
              "CsO : répulsion, attraction, enregistrement ; appropriation."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Œdipe",
              "Comment une production multiple devient-elle papa-maman-moi ?",
              "Usages transcendants des synthèses ; rabattement sur la famille."
            ],
            [
              "4.",
              "5."
            ]
          ],
          [
            [
              "Socius",
              "Pourquoi cette déformation a-t-elle une histoire ?",
              "Terre : codage ; Despote : surcodage ; Capital : décodage et axiomatique."
            ],
            [
              "7.",
              "8."
            ]
          ],
          [
            [
              "Capitalisme",
              "Pourquoi libérer les flux oblige-t-il à les retenir ?",
              "Reterritorialisations, famille privée ; limite de la déterritorialisation."
            ],
            [
              "9.",
              "10."
            ]
          ],
          [
            [
              "Schizoanalyse",
              "Comment analyser sans nouvelle transcendance ?",
              "Désœdipianiser, retrouver les machines, cartographier les investissements sociaux."
            ],
            [
              "11.",
              "12.",
              "13."
            ]
          ]
        ]
      }
    ],
    "chain": "Production sociale et désirante : une même production saisie sous deux régimes."
  },
  "work-bacon": {
    "source": "Guide Atlas existant, §0 Une machine picturale",
    "lead": "Sortir de la narration sans couper la peinture de la sensation.",
    "tables": [
      {
        "caption": "Neuf opérations de la machine picturale",
        "cols": [
          "Moment",
          "Question",
          "Opération"
        ],
        "rows": [
          [
            [
              "Figure",
              "Comment rompre avec la narration ?",
              "Isoler la Figure par le rond, la piste, le cube ou le rail."
            ],
            [
              "1."
            ]
          ],
          [
            [
              "Sensation",
              "Que peint la Figure ?",
              "Corps de sensation : sentant et senti, pluralité de niveaux."
            ],
            [
              "2."
            ]
          ],
          [
            [
              "CsO",
              "Quel corps porte ces niveaux ?",
              "Onde, seuils, gradients, organes transitoires."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Forces",
              "Pourquoi la Figure se déforme-t-elle ?",
              "Rendre visibles les forces invisibles qui agissent sur le corps."
            ],
            [
              "4."
            ]
          ],
          [
            [
              "Rythme",
              "Qu’est-ce qui compose les niveaux ?",
              "Vibration, résonance, amplitude dans le triptyque."
            ],
            [
              "5."
            ]
          ],
          [
            [
              "Diagramme",
              "Comment peindre sur une toile déjà pleine de clichés ?",
              "Hasard manipulé, marques asignifiantes, possibilités de fait."
            ],
            [
              "6."
            ]
          ],
          [
            [
              "Modulation",
              "Comment la ressemblance revient-elle sans copie ?",
              "Ressemblance produite par des moyens non ressemblants ; variation continue."
            ],
            [
              "7."
            ]
          ],
          [
            [
              "Couleur",
              "Comment se compose l’espace ?",
              "Aplat, Figure, contour ; rapports différentiels, chaud/froid."
            ],
            [
              "9."
            ]
          ],
          [
            [
              "Haptique",
              "Que devient le rapport œil/main ?",
              "La puissance manuelle est reprise dans une vision rapprochée."
            ],
            [
              "8.",
              "9."
            ]
          ]
        ]
      }
    ],
    "chain": "Figure → sensation → corps intensif → forces → rythme → diagramme → modulation → couleur → haptique. Le diagramme ne constitue pas le tableau entier."
  },
  "work-baudrillard": {
    "source": "Guide Atlas existant, Les circuits formels et carte des 18 chapitres",
    "lead": "Les essais communiquent par reprises, variations et passages à la limite, non par déduction linéaire.",
    "tables": [
      {
        "caption": "Sept circuits formels",
        "cols": [
          "Circuit",
          "Opération",
          "Réapparitions"
        ],
        "rows": [
          [
            [
              "Mort du référent / résurrection simulée",
              "Conserver ou surproduire le référent comme signe de réalité.",
              "Tasaday/Ramsès, Disneyland, histoire rétro, Beaubourg."
            ],
            [
              "La précession des simulacres",
              "L’histoire : un scénario rétro"
            ]
          ],
          [
            [
              "Surenchère / saturation / réversion",
              "Au-delà d’un seuil, le plus détruit la différence qui le rend possible.",
              "Hyperréel, information, publicité, hologramme, valeur."
            ],
            [
              "L’implosion du sens dans les media",
              "Publicité absolue, publicité zéro"
            ]
          ],
          [
            [
              "Distance / transparence / implosion",
              "Le code réduit l’écart jusqu’à l’absorption des pôles.",
              "Médium/message, clone/double, hologramme, nihilisme."
            ],
            [
              "Clone story",
              "Hologrammes"
            ]
          ],
          [
            [
              "Explosion / implosion / dissuasion",
              "Sécurité, programmation et saturation neutralisent l’explosion.",
              "Nucléaire, Beaubourg, media, hypermarché."
            ],
            [
              "China Syndrome",
              "L’effet Beaubourg. Implosion et dissuasion"
            ]
          ],
          [
            [
              "Sens / information / opérationnalité",
              "Circulation, réponse, test et fonctionnement prévalent.",
              "Media, hypermarché, publicité, clonage."
            ],
            [
              "L’implosion du sens dans les media",
              "Hypermarché et hypermarchandise"
            ]
          ],
          [
            [
              "Altérité / intégration / indifférence",
              "Absorber et recycler les marges jusqu’à rendre le système résiduel.",
              "Bêtes, reste, social, valeur, nihilisme."
            ],
            [
              "Les bêtes. Territoire et métamorphoses",
              "Le reste"
            ]
          ],
          [
            [
              "Défi / réversion / séduction",
              "Pousser le système à répondre à sa logique ; possibilité de neutralisation.",
              "Bêtes, reste, cadavre, nihilisme."
            ],
            [
              "Le cadavre en spirale",
              "Sur le nihilisme"
            ]
          ]
        ]
      }
    ],
    "chain": "Les circuits se croisent et se renversent ; les dix-huit essais restent autonomes.",
    "extra": [
      [
        "Carte intégrale des 18 chapitres",
        "Accéder aux 18 chapitres"
      ]
    ]
  },
  "work-pli": {
    "source": "Guide Atlas existant, §2–3",
    "lead": "Une opération, le pli, change de régime dans la matière, l’âme, l’événement, la perception et l’harmonie.",
    "tables": [
      {
        "caption": "Chaîne directrice — neuf opérations",
        "cols": [
          "Opération",
          "Concepts"
        ],
        "rows": [
          [
            [
              "Plier",
              "Matière, ressort, organisme, texture."
            ],
            [
              "3.",
              "4."
            ]
          ],
          [
            [
              "Infléchir",
              "Singularité, variation, courbure."
            ],
            [
              "5."
            ]
          ],
          [
            [
              "Exprimer",
              "Objectile, point de vue, superjet, monade."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "Inclure",
              "Monde entier, département clair, fond obscur."
            ],
            [
              "6."
            ]
          ],
          [
            [
              "Événementialiser",
              "Prédicat, raison suffisante, séries, compossibilité."
            ],
            [
              "8.",
              "10."
            ]
          ],
          [
            [
              "Individuer",
              "Singularités pré-individuelles, convergence, indiscernables."
            ],
            [
              "9."
            ]
          ],
          [
            [
              "Percevoir",
              "Petites perceptions, rapports différentiels, clair."
            ],
            [
              "11."
            ]
          ],
          [
            [
              "Incarner",
              "Corps, organes, appartenances, vinculum."
            ],
            [
              "12."
            ]
          ],
          [
            [
              "Harmoniser",
              "Spontanéité, concertation, musique, Néo-baroque."
            ],
            [
              "13.",
              "14."
            ]
          ]
        ]
      }
    ],
    "chain": "Pli → inflexion → variation → objectile → point de vue → superjet → monade → inclusion → monde → événement → perception → corps → harmonie → Néo-baroque."
  },
  "work-cc": {
    "source": "Guide Atlas existant, Carte des 17 chapitres",
    "lead": "L’écriture travaille la vie, la langue et la pensée. Les ensembles fonctionnels ne sont pas des parties écrites par Deleuze.",
    "tables": [
      {
        "caption": "Quatre ensembles couvrant les dix-sept chapitres",
        "cols": [
          "Chapitres",
          "Trajectoire",
          "Opérations"
        ],
        "rows": [
          [
            [
              "I–IV · Processus",
              "Vie → procédé → langage → imperceptible",
              "I Littérature et vie ; II Wolfson ; III Carroll ; IV Film."
            ],
            [
              "1.",
              "2.",
              "3."
            ]
          ],
          [
            [
              "V–VIII · Évaluer",
              "Kant → typologie → Masoch → Whitman",
              "V Kant ; VI Nietzsche/Saint Paul/Lawrence ; VII Masoch ; VIII Whitman."
            ],
            [
              "7.",
              "6.",
              "11."
            ]
          ],
          [
            [
              "IX–XII · Cartographier / formuler",
              "Trajets → Bartleby → langue → Nietzsche",
              "IX Ce que les enfants disent ; X Bartleby ; XI Jarry/Heidegger ; XII Ariane."
            ],
            [
              "4.",
              "5.",
              "3."
            ]
          ],
          [
            [
              "XIII–XVII · Limites / éthique",
              "Bégaiement → affects → anti-jugement → immanence",
              "XIII Bégaya-t-il ; XIV Lawrence ; XV En finir avec le jugement ; XVI Platon ; XVII Spinoza."
            ],
            [
              "3.",
              "8.",
              "9.",
              "10.",
              "11."
            ]
          ]
        ]
      }
    ],
    "chain": "Détecter les symptômes, faire passer dans des devenirs, mettre la langue en variation, atteindre son dehors, produire visions et auditions, fabuler."
  }
});
  function restoreLockedMap(page,html,headings,supplement){
    const map=lockedMaps[page];if(!map)return null;
    const id='a1-lock-'+page;
    // Les liens automatiques du glossaire peuvent insérer des espaces dans les titres.
    const normalize=s=>String(s).normalize('NFC').replace(/[’‘ʼ]/g,"'").replace(/\s+/g,'').toLocaleLowerCase('fr');
    const at=prefix=>headings.find(h=>h.title===prefix||h.title.startsWith(prefix+' '))||headings.find(h=>normalize(h.title)===normalize(prefix));
    if(page==='work-es'){
      const momentPattern=/<article class="moment"><div class="moment-head"><div class="moment-no">(\d+)<\/div>/g;
      const numbers=[...html.matchAll(momentPattern)].map(m=>Number(m[1]));
      if(numbers.length===14&&new Set(numbers).size===14&&numbers.every(n=>n>=1&&n<=14)){
        html=html.replace(momentPattern,(m,n)=>m.replace('<article class="moment">','<article class="moment" id="a1-es-moment-'+n+'">'));
        for(const n of numbers)headings.push({title:'Moment '+n,id:'a1-es-moment-'+n});
        html=html.replace(/(<article class="moment" id="a1-es-moment-\d+">)/g,'$1<button type="button" class="a1matrix-back" data-a1-anchor="'+id+'" onclick="document.getElementById(this.dataset.a1Anchor)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">Retour à la carte-mère</button>');
      }
    }
    const jump=(h,label)=>'<button type="button" class="a1matrix-jump" data-a1-anchor="'+safe(h.id)+'" aria-label="'+safe(h.title)+'" onclick="document.getElementById(this.dataset.a1Anchor)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">'+safe(label||h.title)+'</button>';
    const prefixes=map.tables.flatMap(t=>t.rows.flatMap(row=>row[1])).concat((map.extra||[]).map(x=>x[0]));
    if(prefixes.some(x=>!at(x)))return null;
    const targets=new Set(prefixes.map(x=>at(x).id));
    const table=t=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(t.caption)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+t.cols.length+'"><caption>'+safe(t.caption)+'</caption><thead><tr>'+t.cols.map(c=>'<th scope="col">'+safe(c)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(([cells,refs])=>'<tr><th scope="row">'+safe(cells[0])+'<div class="a1matrix-rowlinks">'+((page==='work-es'&&/^\d+ ·/.test(cells[0])&&at('Moment '+parseInt(cells[0],10)))?jump(at('Moment '+parseInt(cells[0],10)),'Lire le moment'): '')+refs.map(p=>jump(at(p),/^\d+\.$|^[IVX]+\.$/.test(p)?'§ '+p.replace(/\.$/,''):'Lire')).join('')+'</div></th>'+cells.slice(1).map((c,k)=>'<td'+(page==='work-es'&&t.cols.length===6?' data-hume-label="'+safe(t.cols[k+1])+'"':(page==='work-kant'||page==='work-bergson'||page==='work-spinoza')?' data-kant-label="'+safe(t.cols[k+1])+'"':'')+'>'+safe(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const viewSwitch=page==='work-es'?'<div class="a1hume-view" role="group" aria-label="Affichage du tableau génétique">'+['table','moments'].map((view,i)=>'<button type="button" class="a1hume-view-btn" data-hume-view-choice="'+view+'" aria-pressed="'+(i===0?'true':'false')+'" onclick="const c=this.closest(\'.a1matrix-card\');c.dataset.a1HumeView=this.dataset.humeViewChoice;for(const b of c.querySelectorAll(\'[data-hume-view-choice]\'))b.setAttribute(\'aria-pressed\',String(b===this));">'+(i===0?'Tableau comparatif':'Lecture par moment')+'</button>').join('')+'</div>':'';
    const card='<section class="section-card a1matrix-card" id="'+id+'"><h3>Carte-mère — la machine de l’œuvre</h3><p class="a1matrix-help">'+safe(map.lead)+' Les renvois § mènent aux sections du guide. '+(page==='work-es'?'Choisis le tableau comparatif ou la lecture par moment, plus confortable sur téléphone. Les 84 cellules et les renvois sont identiques.':page==='work-kant'?'Choisis le tableau comparatif ou la lecture verticale. Les cinq tableaux complémentaires s’ouvrent à la demande.':page==='work-bergson'?'Le tableau des cinq chapitres guide le parcours. Les six tableaux spécialisés s’ouvrent à la demande ; le mode vertical conserve les mêmes cellules.':'Sur petit écran, le tableau se parcourt horizontalement.')+'</p>'+(page==='work-kant'?"<div class=\"a1kant-primer\"><h4>Trois questions pour entrer dans le livre</h4><div class=\"a1kant-primer-grid\"><div><b>Connaître · Que puis-je savoir ?</b><p>Observer les vagues et rechercher leurs lois. L’entendement donne les règles de la connaissance des phénomènes.</p></div><div><b>Agir · Que dois-je faire ?</b><p>Réfléchir à mon devoir envers quelqu’un qui a besoin d’aide. La raison détermine la volonté par la loi morale, non par l’avantage attendu.</p></div><div><b>Juger · Comment mes facultés s’accordent-elles librement ?</b><p>Contempler une forme ou éprouver l’immensité de l’océan. Le jugement esthétique n’applique pas une loi à l’objet.</p></div></div><p><b>Mode d’emploi.</b> Lire les trois premières lignes, puis les rôles des facultés. Le tableau original est conservé ; les cinq tableaux qui le détaillent s’ouvrent à la demande.</p></div>":'')+(page==='work-es'?'<div class="a1kant-primer" data-a1-hume-primer><h4>Les deux puissances du sujet</h4><div class="a1kant-primer-grid">'+a1HumePrimer.map(([h,p])=>'<div><b>'+safe(h)+'</b><p>'+safe(p)+'</p></div>').join('')+'</div></div>':'')+viewSwitch+((page==='work-kant'||page==='work-bergson'||page==='work-spinoza')?'<div class="a1kant-view" role="group" aria-label="Affichage des tableaux de '+(page==='work-kant'?'Kant':'Bergson')+'"><button type="button" class="a1kant-view-btn" data-kant-view="table" aria-pressed="true" onclick="const c=this.closest(\'.a1matrix-card\');c.dataset.a1KantView=this.dataset.kantView;for(const b of c.querySelectorAll(\'[data-kant-view]\'))b.setAttribute(\'aria-pressed\',String(b===this));">Tableau comparatif</button><button type="button" class="a1kant-view-btn" data-kant-view="rows" aria-pressed="false" onclick="const c=this.closest(\'.a1matrix-card\');c.dataset.a1KantView=this.dataset.kantView;for(const b of c.querySelectorAll(\'[data-kant-view]\'))b.setAttribute(\'aria-pressed\',String(b===this));">Lecture verticale</button></div>':'')+map.tables.map((t,i)=>((page==='work-kant'||page==='work-bergson')&&i>0||page==='work-spinoza'&&i>2)?'<details class="a1kant-extra"><summary>'+safe(t.caption)+'</summary>'+table(t)+'</details>':(page==='work-spinoza'&&i===2?'<div class="bodytext" data-a1-spinoza-practical><h4>Spinoza — Philosophie pratique : les six chapitres et leurs outils</h4><p>Les deux tableaux précédents synthétisent les deux ouvrages. Les onze tableaux qui suivent proviennent de notre guide de Philosophie pratique ; les liens § renvoient aux sections du dossier Atlas, et non aux numéros de chapitres du livre. Les dix tableaux spécialisés se déplient à la demande.</p></div>':'')+table(t)).join('')+(page==='work-kant'?"<div class=\"bodytext\" data-a1-kant-guardrails><h4>Précisions pour lire le tableau sans contresens</h4><p><b>La troisième colonne ne décrit pas un troisième législateur.</b> Dans le jugement esthétique, aucune faculté-source ne légifère sur l’objet ; le jugement réfléchissant se règle lui-même. Le jugement téléologique réfléchit néanmoins des objets de la nature, notamment les organismes, comme fins naturelles. L’expression « aucun objet propre » concerne l’absence de législation objective dans le goût, et non l’absence de choses jugées.</p><p><b>Le goût pur est désintéressé, mais il existe bien un troisième intérêt de la raison, portant sur l’accord contingent des productions de la nature avec le libre jeu de nos facultés (p. 78). Le libre accord ne signifie pas un consensus social.</b> Le sens commun est la condition subjective de communicabilité. Le sublime pose une genèse dans le désaccord ; pour le beau, Deleuze distingue le plaisir pur de l’intérêt rationnel qui peut s’y joindre.</p><p><b>La pratique n’étend pas la connaissance théorique.</b> Les repères sur la liberté et les postulats concernent une détermination pratique ; ils ne prouvent pas spéculativement l’immortalité de l’âme ou l’existence de Dieu. Ces précisions accompagnent le guide historique sans modifier ses cellules.</p></div>":'')+'<p class="a1matrix-chain">'+safe(map.chain)+'</p>'+((map.extra||[]).length?'<div class="a1matrix-links">'+map.extra.map(([p,label])=>jump(at(p),label)).join('')+'</div>':'')+'<div class="source-note"><b>Repères</b> · '+safe(map.source)+'</div></section>';
    let linked=html.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi,(whole,attrs)=>{
      const h=headings.find(h=>attrs.includes('id="'+h.id+'"'));
      if(!h||!targets.has(h.id))return whole;
      return whole+'<button type="button" class="a1matrix-back" data-a1-anchor="'+id+'" onclick="document.getElementById(this.dataset.a1Anchor)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">Retour à la carte-mère</button>';
    });
    const main=linked.indexOf('<main class="main">'),start=linked.slice(main).search(/<section\b[^>]*class="section-card/);
    if(start<0)return null;
    return linked.slice(0,main+start)+card+supplement+linked.slice(main+start);
  }


  // Relecture éditoriale du texte courant, Nietzsche, guide LOCK §§II–V.
  const nietzscheRevisions={
  "4": [
    "Un même geste peut changer de sens. Donner de l’argent peut être une manière d’aider, d’acheter une obéissance ou de faire sentir une dette. Ce qui compte ici n’est pas le geste isolé, mais les forces qui lui donnent sa fonction. Deleuze appelle sens ce rapport du phénomène à la force qui s’en empare. L’histoire d’une chose devient alors l’histoire des appropriations successives ou simultanées dont elle fait l’objet. Interpréter, c’est déterminer ces forces, non découvrir une signification éternelle cachée derrière le geste.",
    "Une autre question apparaît : pourquoi considérons-nous tel geste comme bon ou mauvais ? Une valeur est ce que nous tenons pour souhaitable, condamnable ou important ; une évaluation est l’activité qui produit cette distinction. Nietzsche demande quelle manière d’exister se manifeste dans cette évaluation. C’est la généalogie : remonter des valeurs à la manière de vivre qui les produit, puis aux rapports de forces qui composent cette manière de vivre. Elle examine à la fois l’origine des valeurs et la valeur de cette origine.",
    "La critique ne consiste donc pas simplement à opposer une valeur à une autre. Elle cherche à atteindre les conditions qui produisent les évaluations, afin de rendre possible une création de valeurs. L’exemple du don illustre la diversité des sens ; il ne suffit pas à identifier à lui seul un type de force."
  ],
  "5": [
    "Quand nous disons « je décide de bouger », nous ne connaissons pas pour autant l’ensemble des opérations qui rendent ce mouvement possible. Un corps, chez le Nietzsche de Deleuze, n’est pas d’abord une unité commandée par un moi : c’est une composition de forces qui agissent les unes sur les autres. La conscience n’en exprime qu’une partie, principalement certaines forces réactives qui dépendent d’activités qu’elles ne maîtrisent pas. Deleuze retrouve ici une question proche de celle de Spinoza : que peut un corps, indépendamment de ce que la conscience croit savoir de lui ?",
    "Il faut distinguer trois questions. La différence quantitative des forces ne se mesure pas simplement au résultat de leur affrontement : il faut distinguer leur rang dans le rapport et leur victoire de fait. Le rapport actif/réactif concerne ce qu’elles font : une force active va jusqu’à ce qu’elle peut ; une force réactive limite, adapte ou règle une activité. Affirmation/négation désigne, en revanche, les qualités de la volonté de puissance qui orientent les rapports. Ces trois distinctions sont liées, mais ne se recouvrent pas.",
    "Les forces réactives ont des fonctions indispensables de régulation et d’adaptation. Leur triomphe n’est pas la simple victoire d’une force plus grande : elles peuvent l’emporter en séparant une force active de ce qu’elle peut. C’est pourquoi actif ne signifie pas gagnant, et réactif ne signifie pas perdant."
  ],
  "6": [
    "La volonté de puissance n’est pas la volonté d’obtenir du pouvoir. Cette expression ne désigne pas non plus une énergie cachée qu’une personne posséderait. Il faut partir du rapport : une force n’existe comme telle qu’en relation avec d’autres forces. Comment se déterminent alors leur différence quantitative et leur manière d’agir, active ou réactive ? La volonté de puissance est le nom que Deleuze donne à l’élément qui engendre ces différences et ces qualités. En ce sens, elle est différentielle (elle détermine des différences) et génétique (elle rend compte de leur production).",
    "Cet élément ne commande pas les forces depuis l’extérieur. Deleuze le dit plastique : il se détermine avec le rapport qu’il détermine. La qualité des forces — actif ou réactif — se distingue ainsi de la qualité de la volonté de puissance — affirmation ou négation. Il ne faut ni séparer ces deux plans ni les identifier.",
    "Comment cette volonté se manifeste-t-elle ? Par le pouvoir d’être affecté d’une force, c’est-à-dire la manière dont elle est sensible aux autres forces et se modifie dans ses rapports avec elles. C’est en ce sens que Deleuze parle d’un pathos : non une émotion personnelle, mais cette sensibilité différentielle. Le rapport de forces est donc déjà un rapport d’affection et de transformation."
  ],
  "7": [
    "Rêve et ivresse. Dans La Naissance de la tragédie, Nietzsche pense la composition de deux puissances artistiques : Apollon, associé au rêve, à la forme et à l’individuation ; Dionysos, associé à l’ivresse et à la dissolution des limites individuelles. Deleuze ne reprend pas toute la métaphysique schopenhauerienne du jeune Nietzsche : il privilégie progressivement Dionysos comme affirmation de la multiplicité et du devenir. Cela ne transforme pas Apollon en force réactive ni Dionysos en chaos sans forme.",
    "Conscience et oubli. Une expérience passée laisse une trace. Mais si chaque situation nouvelle était constamment envahie par les anciennes traces, la possibilité de répondre à ce qui arrive maintenant serait réduite. L’oubli n’est donc pas ici une incapacité de se souvenir : c’est une faculté positive qui maintient les traces à distance et laisse une réaction s’achever. Le type noble peut ainsi retrouver sa disponibilité pour agir.",
    "Culture et promesse. Il faut cependant pouvoir conserver un engagement : tenir demain une parole donnée aujourd’hui. Nietzsche distingue cette mémoire de la volonté de la mémoire envahissante des traces. Deleuze reconstruit la culture comme activité générique de dressage et de sélection qui fabrique cette capacité à promettre. La responsabilité est un moyen, non la fin : le produit est l’individu souverain, capable de maintenir une promesse sans être éternellement soumis au moyen qui l’a formé."
  ],
  "8": [
    "Le ressentiment n’est pas simplement la rancune. Imaginons une réaction à une offense passée qui continue d’occuper le présent alors même qu’aucune offense nouvelle ne survient. Ce qui importe ici est le déplacement de la réaction : elle vise la trace plutôt que l’excitation présente. Deleuze décrit ainsi un changement de place des forces dans l’appareil réactif, une topologie. La trace envahit la conscience ; la réaction ne parvient plus à s’achever. L’exemple aide à comprendre ce déplacement, mais ne permet pas de diagnostiquer une personne.",
    "Un deuxième aspect concerne les valeurs. Le type noble commence par affirmer sa propre manière d’exister ; le vil est nommé ensuite, par contraste. Le renversement réactif commence au contraire par accuser l’autre : tu es méchant, donc je suis bon. Cette accusation repose sur une fiction : une force pourrait être détachée de ce qu’elle peut et choisir librement de ne pas exercer sa puissance. Elle peut alors être déclarée coupable de l’exercer. Le couple noble/vil est remplacé par Bien/Mal.",
    "La mauvaise conscience introduit encore un autre mouvement. La force active empêchée de se déployer vers l’extérieur se retourne contre elle-même. La douleur se multiplie dans cette intériorisation. Le passage de « c’est ta faute » à « c’est ma faute » désigne le changement de direction de l’accusation. La dette devient culpabilité et tend à ne plus pouvoir être acquittée."
  ],
  "9": [
    "Pourquoi une activité qui devait rendre capable de promettre peut-elle produire une culpabilité sans fin ? Deleuze distingue trois régimes de la culture. Le régime préhistorique ou générique désigne le dressage, la sélection et la formation d’une mémoire de la parole donnée ; la responsabilité y est un moyen. Le régime post-historique désigne le produit de cette activité : l’individu souverain, chez qui le moyen doit disparaître. Il ne s’agit pas de trois dates historiques à faire se succéder mécaniquement.",
    "Le régime historique désigne au contraire le détournement de cette activité : les institutions, notamment l’État, l’Église et la morale, capturent les procédés de la culture au bénéfice des forces réactives. Le moyen subsiste, se renforce et cesse de viser son produit souverain.",
    "Une dette peut être acquittée : elle a alors un terme. C’est le sens de la responsabilité-dette dans l’activité générique. Mais si l’existence elle-même est interprétée comme fautive, la dette devient responsabilité-culpabilité, intériorisée et indéfinie. Deleuze distingue également deux fonctions du prêtre : organiser le renversement des valeurs dans le ressentiment, puis changer la direction de l’accusation vers le péché et la culpabilité."
  ],
  "10": [
    "Une souffrance ne dit pas, par elle-même, ce qu’elle signifie. L’idéal ascétique lui donne une interprétation qui dévalorise la vie : vivre, désirer ou devenir est traité comme ce qu’il faudrait dépasser ou justifier au nom de valeurs supérieures. La volonté conserve pourtant une orientation : elle préfère vouloir le néant plutôt que ne plus vouloir du tout. C’est pourquoi cette négation n’est pas une simple absence d’énergie ; elle organise des évaluations.",
    "Cette opération peut survivre au changement de ses supports. La religion, puis la morale, puis une certaine volonté de vérité peuvent successivement reprendre la même fonction : juger la vie au nom d’une valeur supposée supérieure à elle. Deleuze ne dit pas que toute recherche de vérité est nihiliste ; il demande quelle volonté s’exprime dans la recherche du vrai.",
    "On comprend alors les trois formes du nihilisme. Le nihilisme négatif dévalue la vie au nom de valeurs supérieures. Le nihilisme réactif remplace Dieu par l’Homme et les valeurs humaines sans changer nécessairement la structure du jugement. Le nihilisme passif est l’épuisement de ces valeurs et du vouloir lui-même, la grande lassitude. La disparition d’une croyance ne suffit donc pas à transformer la manière d’évaluer."
  ]
};

  Object.assign(nietzscheRevisions,{
  "11": [
    "Dire que Dieu est mort ne revient pas simplement à dire que Dieu n’existe pas. Pour Deleuze, la formule annonce la perte d’un garant des valeurs et du sens. Mais cette perte ne détermine pas encore ce qui viendra après elle. Si l’on place l’Homme, le progrès, la morale ou la vérité absolue à la place de Dieu, on peut conserver le même principe : juger la vie au nom d’une valeur qui lui serait supérieure.",
    "La question devient donc : qui parle quand il annonce la mort de Dieu ? Quelles forces s’expriment dans cette annonce ? Elle peut relever du ressentiment, de la révolte contre Dieu, de l’humanisme qui lui substitue l’Homme, ou de la lassitude qui ne croit plus en rien. C’est une application de la méthode pluraliste exposée au début du livre : une même formule change de sens selon les forces qui s’en emparent.",
    "Dans la lecture de Deleuze, la pitié joue un rôle particulier : l’homme réactif ne supporte plus le témoin divin qui le plaint. Il supprime ce témoin, puis peut perdre jusqu’aux valeurs humaines qui justifiaient cette substitution. Le nihilisme réactif devient alors nihilisme passif. Ce passage n’est pas encore la transmutation : changer de juge ou renoncer à juger par lassitude ne revient pas à créer un autre mode d’évaluation."
  ],
  "12": [
    "Deleuze oppose à Nietzsche une certaine lecture de la dialectique hégélienne : une chose se détermine par son opposition à une autre, et la contradiction fait travailler le négatif jusqu’à son dépassement. Dans cette perspective, la négation possède une fonction productrice. Nietzsche, tel que Deleuze le lit, prend un autre point de départ : la différence affirmative des forces, non leur contradiction. La question « qui ? » ne réclame donc pas le nom d’un individu, mais le type de forces et la manière d’exister qui s’expriment dans un jugement.",
    "Par exemple, deux personnes peuvent refuser la même règle. L’une refuse à partir d’un projet qu’elle veut réaliser ; l’autre n’a d’autre projet que de contester celui de son adversaire. Le refus observable est semblable, mais le rapport à ce que l’on nie est différent. Cet exemple ne résume pas Hegel : il aide à comprendre pourquoi Deleuze refuse de définir toute création par opposition à ce qu’elle détruit.",
    "Stirner sert à pousser le problème jusqu’à son extrême. Après Dieu et l’Homme, le Moi unique récupère ce dont il s’estime dépossédé. Deleuze voit dans cette réappropriation la persistance d’un modèle fondé sur la propriété, l’aliénation (ce qui est devenu étranger à soi) et la récupération de ce qui a été perdu. Même une critique radicale des valeurs supérieures peut donc rester dépendante du négatif."
  ],
  "13": [
    "Jusqu’ici, les forces réactives et la volonté de néant ont fait alliance : la négation donne une orientation à des forces qui séparent l’activité de ce qu’elle peut. C’est sous cette forme que l’homme devenu réactif rencontre d’abord la volonté de puissance. Deleuze appelle le nihilisme sa ratio cognoscendi, sa raison de connaître : la forme sous laquelle elle nous apparaît, non ce qui la constitue au plus profond.",
    "Le point focal survient lorsque la volonté de néant se retourne contre les forces réactives elles-mêmes et rompt cette alliance. La destruction devient active : elle cesse d’entretenir ce dont elle se nourrissait. La transmutation désigne ce changement de principe évaluateur. Il ne suffit donc pas d’inverser une liste de valeurs bonnes et mauvaises.",
    "L’affirmation devient alors visible comme ratio essendi, raison d’être de la volonté de puissance. Le négatif perd son autonomie : une destruction peut encore être nécessaire, mais elle devient un moyen au service d’une création affirmative. Dans la lecture de Deleuze, ce n’est pas une réconciliation dialectique de l’affirmation et de la négation. Le changement porte sur leur rapport et sur ce qui a désormais la priorité."
  ],
  "14": [
    "Les trois métamorphoses de Zarathoustra donnent une figure à cette transformation. Le chameau est capable de porter le poids des valeurs reçues. Le lion s’oppose à leur autorité et conquiert la liberté de créer. Mais il ne peut pas encore produire les valeurs nouvelles : sa force s’exerce d’abord contre ce qui lui commandait.",
    "L’enfant introduit un autre rapport à la création. Le jeu, l’oubli et l’innocence désignent la capacité de commencer sans devoir justifier chaque geste devant les anciennes valeurs. Il ne s’agit pas de redevenir littéralement enfant. Ces trois figures font comprendre pourquoi la liberté de dire non ne suffit pas : la création exige un oui qui ne soit pas une simple réponse à une interdiction."
  ],
  "15": [
    "Une pensée est tragique, au sens que Deleuze donne à Nietzsche, lorsqu’elle affirme l’existence sans exiger qu’un tribunal extérieur vienne la justifier. L’existence n’a pas à être déclarée coupable pour recevoir ensuite le pardon. Le conflit Dionysos / le Crucifié désigne alors deux évaluations de la souffrance : dans la première, elle peut être un moment de l’affirmation du devenir ; dans la seconde, elle est interprétée comme accusation, dette et exigence de justification. Cette opposition appartient à la lecture philosophique de Deleuze et ne décrit pas toutes les expériences religieuses.",
    "L’innocence du devenir signifie que les transformations de l’existence n’ont pas à être mesurées à un état idéal qui aurait dû se réaliser. La figure du coup de dés permet de préciser cette idée. Le joueur qui veut maîtriser le hasard par le calcul espère obtenir un résultat particulier. Le coup de dés nietzschéen, tel que le lit Deleuze, affirme le hasard dans son ensemble : la nécessité désigne ce qui résulte de ce hasard affirmé, plutôt qu’une loi qui l’aurait éliminé d’avance.",
    "Il ne s’agit donc ni d’une théorie mathématique des probabilités ni d’une invitation à prendre des risques. Le coup de dés est une figure du rapport entre multiplicité, hasard et nécessité. Deleuze rapproche cette figure de Mallarmé tout en maintenant une divergence sur la manière dont le hasard est affirmé."
  ],
  "16": [
    "Dans Le Gai savoir (§341), Nietzsche imagine que la vie entière reviendrait, avec toutes ses joies et ses douleurs dans le même ordre. Deleuze distingue deux opérations dans cette pensée. La première est une épreuve du vouloir : peux-tu vouloir ce que tu veux de telle sorte que tu veuilles aussi son retour ? Elle vise les volontés qui ne s’engagent qu’à moitié. C’est une reconstruction du livre de 1962, non une instruction pratique de reproduire chaque événement de sa vie.",
    "La seconde opération est ontologique : elle porte sur l’être de ce qui revient, et non seulement sur une décision humaine. Dans l’interprétation de Deleuze, le retour est sélectif. Il n’est pas la reproduction d’identités fixes ni le retour du devenir-réactif : il est l’être du devenir, le retour de la différence et de l’affirmation. La seconde sélection suppose la conversion par laquelle la négation cesse de commander.",
    "Enfin, il faut distinguer affirmer et porter. L’âne dit oui à ce qui est donné, même aux produits de la négation : il assume un poids. Dionysos désigne au contraire l’affirmation du devenir ; Ariane, l’affirmation de cette affirmation elle-même. La double affirmation ne signifie donc pas répéter deux fois un assentiment : elle donne au devenir affirmé son être dans l’éternel retour. C’est une interprétation spécifiquement deleuzienne, et non la seule lecture possible du retour chez Nietzsche."
  ],
  "17": [
    "L’homme supérieur, chez Deleuze, veut dépasser l’homme tel qu’il existe. Son projet a deux faces : il représente à la fois les forces réactives qui se donnent une supériorité et une activité de culture qui voudrait les transformer. Dans le quatrième livre de Zarathoustra, le devin, l’enchanteur et le dernier pape permettent notamment de suivre la lassitude, la mauvaise conscience et la perte d’un maître. Le problème n’est pas que ces figures échouent à atteindre leur but : elles peuvent l’atteindre sans que leur principe d’évaluation change. Une activité qui s’appuie encore sur la négation ne suffit pas à produire un devenir-actif. (Deleuze, V, §§7–8.)",
    "Le Surhomme, dans la lecture de Deleuze, désigne une différence de nature, non une augmentation des qualités de l’homme existant. Il nomme le type produit par la transmutation : une autre composition des forces et une autre manière de sentir, de penser et d’évaluer. Il ne s’agit ni d’une hiérarchie biologique entre humains ni d’un programme de performance individuelle."
  ],
  "18": [
    "On suppose souvent que penser consiste naturellement à chercher le vrai. Deleuze lit chez Nietzsche une critique de cette supposition : avant même de demander si une proposition est vraie, il faut pouvoir demander ce que signifie la volonté de vérité qui la soutient, quel mode d’existence elle exprime et quelle valeur elle accorde à la vérité. Cela ne revient pas à abolir la différence entre le vrai et le faux ; c’est soumettre la volonté du vrai à l’évaluation.",
    "Une vie active rend possible une pensée active. Mais penser n’est pas seulement reconnaître une chose à l’aide de connaissances déjà disponibles : une rencontre peut nous obliger à remettre en question ces connaissances et à produire une pensée nouvelle. Deleuze parle de forces qui contraignent la pensée à sortir de son exercice habituel. Dans l’art, une apparence créée n’est pas nécessairement un mensonge qui détourne du réel : elle peut manifester des possibilités que l’on n’apercevait pas. C’est en ce sens que l’art porte le faux à une puissance affirmative.",
    "Deleuze attribue à Nietzsche une autre ambition pour les sciences de l’homme : au lieu de prendre les phénomènes pour de simples faits à classer, les traiter aussi comme symptômes des forces qui s’y expriment. La symptomatologie identifie les forces à partir de leurs effets ; la typologie distingue leur manière d’agir ; la généalogie interroge la volonté de puissance et les évaluations qui les orientent. La linguistique constitue pour lui une piste, parce qu’elle peut étudier les rapports qui produisent du sens. Il ne s’agit pas de remplacer toutes les sciences empiriques par cette méthode.",
    "Le philosophe devient médecin lorsqu’il identifie les symptômes et les types de forces ; artiste lorsqu’il invente de nouvelles possibilités de vie ; législateur lorsqu’il crée des valeurs plutôt que de recevoir leurs lois. Il est intempestif lorsqu’il met en question les valeurs de son époque au lieu d’en être le fonctionnaire."
  ],
  "19": [
    "Un aphorisme est une formulation brève qui ne livre pas à elle seule toutes les conditions de son interprétation. Il propose un sens, mais il faut encore demander quelles forces parlent à travers lui. Le poème, quant à lui, exprime des valeurs : il appelle à son tour une évaluation. Pour Deleuze, ces formes ne sont donc pas de simples ornements d’une doctrine déjà constituée.",
    "La rumination désigne cette lecture qui revient sur une formulation, la confronte à d’autres passages et fait varier le point de vue. On ne cherche pas un message caché unique, ni un prétexte pour lui faire dire n’importe quoi. On suit le rapport entre le texte, les forces qui s’y expriment et les évaluations qu’il rend possibles. Les raccords avec les signes de Proust et le style dans Critique et clinique appartiennent à la couche relationnelle d’Atlas."
  ],
  "20": [
    "Pierre Klossowski est ici un intercesseur : un penseur dont Deleuze reprend et transforme certains problèmes. Il déplace l’éternel retour vers la question de l’identité personnelle. Si ce que nous appelons « moi » dépend de fluctuations et d’intensités qui changent, que devient cette identité lorsque le retour remet en question toute permanence ?",
    "Dans la reconstruction consignée par notre guide, une fluctuation intensive peut laisser une trace ; lorsqu’une intensité nouvelle réactive cette trace, celle-ci fonctionne comme signe et acquiert un sens. Le langage fixe provisoirement ces variations et permet de communiquer, mais cette stabilité ne doit pas être confondue avec une identité première et immuable. Les masques et les rôles mettent en évidence cette pluralité. Le simulacre ne désigne plus seulement une mauvaise copie : il peut produire des effets de pensée sans dépendre d’un modèle identitaire originaire.",
    "Les Cahiers de Royaumont confrontent des lectures divergentes de Nietzsche. Deleuze y sélectionne certains problèmes, notamment autour des forces, de l’intensité, de l’identité et du retour ; il les transformera dans Différence et répétition et Logique du sens. Ces développements de Klossowski et ces transformations deleuziennes éclairent la machine de Nietzsche, mais ne doivent pas être attribués directement à Nietzsche."
  ]
});
  function reviseNietzscheBody(html){
    return html.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g,section=>{
      const heading=section.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/);
      const n=heading&&Number(strip(heading[1]).match(/^(\d+)\./)?.[1]);
      if(!nietzscheRevisions[n])return section;
      // Remplacer uniquement le premier développement ; préserver transitions, sources et compléments.
      const body='<div class="bodytext" data-a1-revision="nietzsche-'+n+'">'+nietzscheRevisions[n].map(p=>'<p>'+safe(p)+'</p>').join('')+'</div>';
      const enriched=typeof autoLinkPageTerms==='function'?autoLinkPageTerms(body,'work-nietzsche'):body;
      return section.replace(/<div class="bodytext">[\s\S]*?<\/div>/,enriched);
    });
  }

  // Les raccords restent une couche distincte de la doctrine : expliquer leur opération en phrases.
  const nietzscheRelations={
    21:[
      "Kant demande à quelles conditions une connaissance ou un jugement peut être légitime. Nietzsche, selon Deleuze, déplace cette critique : il demande quelle manière d’exister produit les valeurs qui servent à juger. La question des conditions devient celle de leur genèse et de leur valeur.",
      "Hume et Nietzsche permettent tous deux de partir de relations plutôt que d’une essence fixe. Mais Hume explique la formation du sujet par les habitudes et les passions ; Nietzsche explique le sens et l’évaluation par des rapports de forces. Leur pluralisme n’est pas une doctrine identique.",
      "Spinoza évalue les rencontres à partir de ce qu’elles font à la puissance d’un corps. Nietzsche demande quelles forces et quel type de volonté s’expriment dans une évaluation. Tous deux déplacent le jugement moral vers les modes d’existence, mais le conatus de Spinoza n’est pas la volonté de puissance.",
      "Bergson pense une différenciation qui produit du nouveau au lieu de réaliser des possibilités déjà définies. Nietzsche permet de penser une différence affirmative qui n’a pas besoin de la négation pour exister. Ces deux voies seront transformées dans Différence et répétition.",
      "Chez Nietzsche, interpréter demande quelles forces donnent un sens à un phénomène. Chez Proust, la rencontre d’un signe oblige la pensée à chercher son sens au-delà de la reconnaissance habituelle. Deleuze rapproche ces deux voies vers une pensée qui doit être suscitée, sans identifier forces et signes.",
      "Dans Nietzsche, Deleuze distingue les phénomènes selon les forces qui les produisent. Dans Sacher-Masoch, il distingue les mécanismes du sadisme et du masochisme au lieu de supposer leur unité. Le raccord porte sur la méthode : une ressemblance observable ne prouve pas une genèse commune.",
      "Leibniz pense un monde exprimé sous une multiplicité de points de vue qui appartiennent à un même monde compossible. Nietzsche permet de penser la pluralité des perspectives et des évaluations sans garant supérieur. Le rapprochement ne supprime pas cette divergence sur l’harmonie.",
      "Dans la lecture de Hegel que Deleuze oppose à Nietzsche, la contradiction et le travail du négatif contribuent à produire la différence. Nietzsche lui permet de penser une différence qui s’affirme d’abord, et dont l’opposition n’est qu’une conséquence. C’est une confrontation de lectures, pas un résumé exhaustif de Hegel.",
      "Schopenhauer pose le problème de la valeur de l’existence à partir du vouloir et de la souffrance. Deleuze lit chez Nietzsche un déplacement de cette question : ne plus chercher la délivrance dans la négation du vouloir, mais penser l’affirmation du devenir. La question est reprise, la réponse est transformée.",
      "Heidegger et Deleuze proposent des lectures concurrentes de Nietzsche. Le premier l’inscrit dans l’histoire de la métaphysique et la question de l’être ; le second privilégie les forces, la valeur et l’intensité. Il faut conserver cette divergence plutôt que fabriquer un Nietzsche commun.",
      "Klossowski interroge la stabilité du moi à partir des fluctuations d’intensité, des signes et des masques. Deleuze transforme ces problèmes dans sa pensée du retour et des identités produites. Il ne faut pas attribuer directement cette transformation à Nietzsche.",
      "Nietzsche permet de penser les forces qui mettent la pensée en mouvement ; chez Proust, un signe impose une recherche ; chez Artaud, la pensée rencontre sa propre difficulté à penser. Deleuze transforme ces problèmes dans Différence et répétition en une question génétique : comment l’acte de penser devient-il possible ?",
      "Nietzsche interroge ce qui arrive lorsqu’une force est séparée de ce qu’elle peut. Artaud conteste une organisation du corps qui fixe ses possibilités. Le rapprochement prépare une lecture des expérimentations du corps sans organes dans Mille Plateaux ; ce ne sont pas trois formulations d’une même notion.",
      "Nietzsche montre comment la dette peut devenir culpabilité et jugement de l’existence. Artaud met en cause le jugement de Dieu et l’organisation corporelle. Deleuze les fait résonner dans sa critique tardive du jugement, mais leurs objets et leurs démarches restent distincts.",
      "L’affirmation nietzschéenne n’exige pas un retour à une existence originairement pure. Certains gestes d’Artaud prennent au contraire la forme d’une lutte pour en finir avec ce qui double ou organise la vie. Ce contraste aide à comprendre pourquoi la transmutation ne se réduit pas à une purification."
    ],
    22:[
      "La volonté de puissance permet à Deleuze de penser des différences qui produisent les qualités des forces. Dans Différence et répétition, le problème s’étend à la genèse des identités et des formes elles-mêmes. L’éternel retour devient une manière de penser la répétition du différent, non la simple répétition d’un contenu nietzschéen.",
      "L’affirmation du devenir ouvre chez Deleuze une question nouvelle : comment des séries divergentes peuvent-elles communiquer sans être ramenées à une identité ? Logique du sens transforme ainsi le problème du retour et du simulacre dans une théorie de l’événement.",
      "La dette, le retournement des forces et la critique du manque constituent des ressources pour L’Anti-Œdipe. Avec Guattari, Deleuze les transforme en problèmes d’inscription sociale et de production du désir. La généalogie morale n’est pas identique à cette analyse des machines sociales.",
      "Mille Plateaux ne se contente pas de reconduire la typologie actif/réactif. Les rapports de forces sont redistribués dans une pensée des agencements, des affects, des lignes et des devenirs. L’alliance avec Spinoza devient alors particulièrement importante.",
      "Nietzsche invite à interpréter un phénomène à partir des forces qui s’y expriment. Dans son livre sur Bacon, Deleuze demande comment la peinture peut rendre sensibles des forces qui ne sont pas directement visibles. Le passage est esthétique : interpréter et peindre ne sont pas la même opération.",
      "Le raccord avec le cinéma est particulièrement fort dans L’Image-temps. La critique de la volonté de vérité y devient une interrogation sur les puissances du faux et la création cinématographique. La rupture du lien au monde appelle aussi une pensée de la croyance au monde. Ces transformations ne font pas de tout cinéma une illustration de Nietzsche.",
      "Chez Foucault, Deleuze reprend la question des rapports de forces dans une lecture du pouvoir et de son diagramme. Les modes d’existence sont également déplacés vers les formes historiques du rapport à soi. La généalogie nietzschéenne nourrit ce déplacement, mais ne résume pas le travail de Foucault.",
      "Critique et clinique reprend l’exigence d’évaluer des modes d’existence sans les condamner au nom d’un tribunal supérieur. Les œuvres littéraires permettent alors de discerner des processus, leurs blocages et les possibilités de vie qu’ils ouvrent.",
      "La figure nietzschéenne du philosophe créateur nourrit la conception tardive de la philosophie comme création de concepts. Dans Qu’est-ce que la philosophie ?, les personnages conceptuels, tels que Zarathoustra ou Dionysos, mettent en mouvement des manières de penser. Le concept et la valeur ne sont pas pour autant synonymes."
    ]
  };
  function finishNietzscheReading(html){
    return html.replace(/<section\b[^>]*>[\s\S]*?<\/section>/g,section=>{
      const h=section.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/),n=h&&Number(strip(h[1]).match(/^(\d+)\./)?.[1]);
      const link=x=>typeof autoLinkPageTerms==='function'?autoLinkPageTerms(x,'work-nietzsche'):x;
      const body=ps=>link('<div class="bodytext">'+ps.map(p=>'<p>'+safe(p)+'</p>').join('')+'</div>');
      if(n===1){
        const lead="Nous utilisons constamment des valeurs pour juger ce que nous faisons : juste, injuste, vrai, faux, admirable ou méprisable. Mais comment interroger ces valeurs elles-mêmes, sans les juger à partir d’une autre valeur supposée indiscutable ? C’est le problème qui commande la lecture deleuzienne de Nietzsche.";
        return section.replace(/<div class="leadtext">[\s\S]*?<\/div>/,link('<div class="leadtext">'+safe(lead)+'</div>')).replace(/<div class="bodytext">[\s\S]*?<\/div>/,body(["Le premier chapitre met en rapport les phénomènes, les forces qui leur donnent sens et les valeurs. Le deuxième explique comment les forces se composent et ce que Deleuze appelle volonté de puissance. Le troisième applique cette critique à la vérité et à l’acte de penser. Le quatrième examine la formation du ressentiment, de la culpabilité et des procédés de culture. Le cinquième demande comment la dévalorisation de la vie, ou nihilisme, peut se convertir en affirmation créatrice.","Le guide suit ces problèmes dans un ordre pédagogique qui n’est pas toujours celui du livre. Les flèches ne signifient pas toutes une succession chronologique : certaines indiquent une condition, d’autres un mécanisme de production ou une transformation."]));
      }
      if(n===2)return section.replace(/<div class="callout">[\s\S]*?<\/div><\/div>/,link('<div class="callout"><b>Question centrale</b><div class="bodytext">Comment comprendre d’où viennent nos valeurs et ce qu’elles font à notre manière de vivre, au lieu de simplement décider quelles valeurs sont bonnes ?</div></div>'));
      if(n===3)return section.replace(/<div class="bodytext">[\s\S]*?<\/div>/,body(["Ce tableau compare des manières dont les forces fonctionnent, non des catégories de personnes. Lis une ligne de gauche à droite : le type indique l’organisation d’ensemble des forces ; la variété désigne une situation ou une forme de cette organisation ; le mécanisme explique ce qui se passe ; le principe rend compte de cette opération ; le produit indique ce qu’elle fait apparaître.","Actif et réactif qualifient les forces. Affirmation et négation qualifient la volonté de puissance qui oriente leurs rapports. Une force réactive peut l’emporter sans devenir active. Commence par comparer les lignes, puis ouvre leurs développements : le tableau décrit principalement la typologie, tandis que le guide explique aussi ses conditions et la possibilité de la transmutation."]));
      if(n===21||n===22){
        let i=0;const result=section.replace(/(<div class="relation-card">[\s\S]*?<p>)[\s\S]*?(<\/p>)/g,(m,a,b)=>i<nietzscheRelations[n].length?a+link(safe(nietzscheRelations[n][i++]))+b:m);
        return i===nietzscheRelations[n].length?result:section;
      }
      if(n===23){
        const extra=[
          ["Nihilisme et pessimisme","Le nihilisme désigne la dévalorisation de la vie et ses transformations. Il peut persister sous des valeurs humaines enthousiastes ; il ne se confond donc pas avec une humeur triste."],
          ["Perspectivisme et arbitraire","La pluralité des sens dépend de rapports de forces à interpréter. Elle ne signifie pas que chacun pourrait décider librement du sens d’une chose."],
          ["Simulacre et copie","Dans les prolongements de Klossowski et Deleuze, le simulacre produit des effets sans devoir ressembler à un modèle originaire. Il n’est pas seulement une copie ratée."],
          ["Grande santé et normalité","Dans les textes de Nietzsche repris par le guide, la santé n’est pas une norme unique. La grande santé concerne la capacité de traverser des transformations et de retrouver de nouvelles forces ; ce n’est pas une prescription médicale."]
        ];
        return section.replace(/<\/section>$/,link(extra.map(([t,p])=>'<div class="confusion"><b>'+safe(t)+'</b><div>'+safe(p)+'</div></div>').join(''))+'</section>');
      }
      if(n===25){
        const extra=body(["Pour les textes de Nietzsche lui-même, La Naissance de la tragédie éclaire Apollon, Dionysos et le tragique ; Ainsi parlait Zarathoustra éclaire les métamorphoses, le dernier homme, le Surhomme et le retour ; Le Gai savoir éclaire la mort de Dieu, la convalescence et la pluralité des santés. La lecture proposée par Deleuze sélectionne et transforme ces problèmes.","Les fragments posthumes doivent être identifiés comme tels : La Volonté de puissance n’est pas un livre achevé par Nietzsche. Les développements de Klossowski relèvent de Nietzsche et le cercle vicieux et des confrontations de Royaumont. Ces repères bibliographiques proviennent de notre guide historique ; ils ne constituent pas une nouvelle collation de ces éditions."]);
        return section.replace(/<div class="source-note">/,extra+'<div class="source-note">');
      }
      return section;
    });
  }


  // V10.89 — Révision transversale Nietzsche ; corpus historique conservé.
  const nt={"author":[["Une même pratique, comme offrir un cadeau, peut exprimer de la générosité, une obligation ou une manière de rendre quelqu’un redevable. Le geste observable ne suffit donc pas à établir son sens. Dans la lecture de Deleuze, interpréter consiste à chercher quelles forces s’expriment dans un phénomène ; évaluer, à chercher quelle manière de vivre produit la valeur qui lui est attribuée.","La généalogie étudie la formation des valeurs et les différences qualitatives qui les rendent possibles. Nietzsche ouvre la critique des valeurs dans La Généalogie de la morale ; Deleuze systématise ce problème en distinguant sens, valeur et leurs conditions de production."],["Un corps est, pour Deleuze lisant Nietzsche, une composition de forces : chacune existe par ses rapports avec d’autres, qui la soutiennent, la modifient ou la limitent. La conscience n’en exprime qu’une partie ; elle n’en est pas le chef souverain.","Deux questions doivent rester séparées : quelles forces l’emportent de fait et quelles qualités ont-elles dans leur rapport ? Des forces réactives peuvent triompher en séparant une force active de ce qu’elle peut, sans devenir actives. Deleuze distingue ainsi le rang généalogique des forces et l’ordre de fait établi par leur victoire (Nietzsche et la philosophie, II, §§9–10)."],["La volonté de puissance n’est pas un désir de commander. Dans la lecture de Deleuze, elle rend compte de la différence de quantité entre les forces et de la qualité qu’elles prennent dans leur rapport. Elle est plastique : elle se détermine avec les rapports qu’elle détermine, sans les commander de l’extérieur.","Une force est aussi définie par son pouvoir d’être affecté : sa capacité de rencontrer d’autres forces et d’en éprouver les effets. Cela rend possible le rapprochement avec Spinoza, dont le conatus désigne l’effort d’un être pour persévérer. Mais les deux concepts ne sont pas interchangeables."],["Actif et réactif qualifient les forces, non les personnes. Une force active tend à développer ce qu’elle peut : transformer, créer, s’approprier. Une force réactive répond à d’autres forces, adapte, conserve ou limite. Ces fonctions réactives peuvent être nécessaires à une composition ; elles ne sont pas mauvaises par définition.","Le devenir-réactif apparaît notamment lorsqu’une force est séparée de ce qu’elle peut. Affirmation et négation qualifient la volonté de puissance. Enfin, dominant et dominé indiquent une position dans un rapport. Aucun de ces trois couples ne se déduit automatiquement des deux autres."],["Dans la première dissertation de La Généalogie de la morale (§10), Nietzsche étudie le ressentiment lorsqu’il devient producteur de valeurs : une réaction empêchée se déplace vers une vengeance imaginaire. Deleuze en propose une reconstruction à partir de la mémoire, des traces et de l’oubli actif. Dans la deuxième dissertation (§16), Nietzsche décrit un autre mécanisme : des instincts empêchés de se déployer au-dehors se retournent vers l’intérieur. C’est une condition de la mauvaise conscience, qui sera ensuite interprétée en termes de faute et de dette.","L’idéal ascétique donne un sens à la souffrance en la rapportant à des valeurs qui déprécient l’existence. Ces mécanismes sont reliés mais ne sont pas trois diagnostics psychologiques de personnes. La généalogie étudie comment se forment des types d’évaluation ; elle n’oppose pas simplement une nouvelle morale à l’ancienne."],["La mort de Dieu ne suffit pas à supprimer le tribunal des valeurs supérieures. L’Homme, la morale ou une vérité érigée en absolu peuvent prendre la même place. Dans la lecture deleuzienne, le nihilisme change alors de régime : négatif quand la vie est dépréciée au nom d’un au-delà, réactif quand les valeurs humaines le remplacent, passif quand même ces valeurs s’épuisent.","La transmutation touche la manière de produire les valeurs, non seulement la liste de ce que l’on admire ou condamne. Chez Deleuze, la négation perd son autonomie et devient une conséquence au service de l’affirmation. Il ne s’agit pas de dire oui à toute situation ni de refuser toute critique."],["Dans Le Gai savoir (§341), Nietzsche imagine le retour de la vie entière, avec ses joies et ses douleurs dans le même ordre. La pensée est présentée comme une épreuve qui pourrait transformer ou accabler celui qui l’accueille. Deleuze distingue ensuite une pensée sélective du vouloir et une sélection ontologique : il lit le retour comme affirmation du devenir et du différent. Ces deux niveaux de lecture ne doivent pas être confondus.","Dionysos affirme le devenir ; Ariane affirme cette affirmation. Dans le récit des métamorphoses de Zarathoustra, le lion conquiert la liberté de créer, mais l’enfant figure la création elle-même. Le Surhomme désigne, pour Deleuze, une autre composition des forces et des évaluations, non une amélioration biologique ou une supériorité sociale."],["Pourquoi voulons-nous la vérité ? Nietzsche ne demande pas seulement si une proposition est vraie ; il interroge la valeur accordée au vrai et les formes de vie qui lui donnent ce privilège. Ce déplacement n’autorise pas à traiter les faits comme des opinions interchangeables.","Deleuze en tire un problème pour l’image de la pensée : reconnaître ce que nous savons déjà n’est pas encore produire une pensée nouvelle. La pensée forcée prend des formes distinctes : chez Nietzsche, des forces mettent la pensée en mouvement ; chez Proust, un signe impose une recherche ; chez Artaud, la pensée éprouve son impuissance à penser. Différence et répétition transforme ces problèmes en une théorie de la genèse de l’acte de penser. L’art peut ainsi donner au faux une puissance affirmative : non falsifier des faits, mais inventer des formes et des possibilités de vie."],["Le philosophe médecin cherche les symptômes d’un mode d’existence ; le philosophe artiste invente des formes et des possibilités ; le législateur crée des valeurs plutôt que de recevoir une loi supérieure. Le philosophe intempestif met son époque à l’épreuve de ce qu’elle empêche ou rend possible.","Dans Nietzsche (1965), Deleuze rapproche l’aphorisme et le poème de l’interprétation et de l’évaluation : ces formes exigent une activité du lecteur. L’intempestif ne signifie pas que l’histoire serait inutile. Il désigne la possibilité d’agir sur un présent dont on ne partage pas toutes les évidences."],["Dans Différence et répétition, le principe différentiel des forces et l’éternel retour deviennent des ressources pour penser la formation des identités et la répétition du différent. Dans Logique du sens, l’affirmation du devenir se transforme en affirmation de séries divergentes : les événements peuvent communiquer sans modèle unique.","Dans L’Anti-Œdipe et Mille Plateaux, la dette, l’inscription sociale et les forces sont redistribuées dans une pensée de la production du désir, des agencements et des devenirs. Dans Foucault, les rapports de forces deviennent un problème historique de pouvoir et de subjectivation. Dans Critique et clinique, l’évaluation des modes d’existence devient une clinique littéraire des processus et de leurs blocages. La grande santé nietzschéenne résonne avec cette question des possibilités de vie, sans se confondre avec une norme médicale."]],"routes":[["route-difference","Représentation → différence","Nietzsche / Bergson","Chez Nietzsche, une différence entre forces produit un sens et une valeur ; chez Bergson, une différence de nature distingue des modes de durée et d’organisation du réel.",["Une même conduite peut changer de sens selon les forces qui l’animent : par exemple donner par générosité ou pour rendre quelqu’un redevable. Nietzsche, selon Deleuze, permet d’expliquer cette différence sans faire de l’opposition à une identité son origine. Bergson pose un autre problème : distinguer des processus qui diffèrent par leur nature, comme la durée vécue et le temps mesuré.","La différence possède donc déjà une puissance de détermination chez Nietzsche et Bergson. Le premier explique le sens et l’évaluation par des relations de forces ; le second explique la différenciation qualitative et l’actualisation. Il ne s’agit ni de deux formulations du même mécanisme ni d’une simple étape préparatoire.","Dans Différence et répétition, Deleuze construit un système propre : rapports et singularités des problèmes virtuels, différences intensives et individuation expliquent ensemble comment des formes déterminées se produisent."]],["route-being-immanence","Être → univocité → immanence","Nietzsche","L’éternel retour permet à Deleuze de penser un être qui se dit du devenir, sans modèle immobile.",["L’éternel retour reçoit dans Nietzsche et la philosophie deux fonctions : une épreuve du vouloir et une sélection du devenir. Deleuze ne comprend pas ce retour comme une répétition mécanique des mêmes choses. Le devenir n’a pas à être justifié par un être immobile qui lui serait supérieur.","Cette lecture prépare une nouvelle formulation de l’univocité : l’être se dit dans un même sens des différences, sans que les êtres deviennent identiques. Nietzsche lui-même ne formule pas cette doctrine de l’univocité comme Duns Scot ou comme Deleuze.","Différence et répétition articule explicitement retour, différence et être univoque. Le plan d’immanence ultérieur déplacera encore ce problème."]],["route-image-thought","Image de la pensée","Nietzsche / Proust / Artaud","Trois problèmes distincts : forces qui donnent à penser, signe rencontré, difficulté interne à penser.",["Nietzsche interroge le vouloir-vrai et les forces qui rendent une pensée possible. Proust montre comment un signe rencontré oblige à chercher son sens au-delà de la reconnaissance habituelle. Artaud éprouve dans son écriture l’impossibilité de disposer naturellement de sa pensée.","Ces trois expériences contestent le présupposé selon lequel il suffirait de vouloir penser pour penser correctement. Mais forces, signes et impouvoir ne sont pas synonymes : chacun définit une contrainte différente.","Différence et répétition transforme cette convergence en un problème de genèse de l’acte de penser, avec une rencontre qui déplace les usages habituels des facultés."]],["route-time","Temps","Nietzsche","Deleuze lit l’éternel retour comme une sélection du vouloir et du devenir, non comme retour mécanique des mêmes choses.",["Le Gai savoir (§341) met en scène l’épreuve du retour de toute la vie. Dans Nietzsche et la philosophie, Deleuze distingue d’abord l’aspect cosmologique et spéculatif (le devenir et le passage du temps) de l’aspect éthique. Ce dernier comporte deux opérations sélectives. Cette construction ne doit pas être confondue avec toutes les interprétations de l’éternel retour chez Nietzsche.","Dans Différence et répétition, la troisième synthèse du temps met en question l’identité de l’agent et du produit : l’avenir n’est plus le simple prolongement d’un passé qui servirait de modèle. Ce second déplacement appartient à la construction propre de Deleuze.","Les trois synthèses du temps articulent des problèmes différents : constitution du présent, passé pur et répétition liée à l’avenir. L’éternel retour n’est pas un quatrième temps."]],["route-history-becoming","Histoire → devenir / intempestif / actualité","Nietzsche","La généalogie examine la formation et la transformation des valeurs ; l’intempestif interroge les évidences du présent.",["La généalogie demande comment une pratique ou une valeur s’est constituée, et comment elle a changé de sens selon les forces qui s’en sont emparées. Elle ne cherche pas un premier état pur qui expliquerait tout. La question de la valeur de cette origine ne se réduit pas à sa datation.","L’intempestif travaille contre certaines évidences du présent pour ouvrir une possibilité à venir. Il ne nie pas les conditions historiques ; il refuse que l’histoire devienne un destin nécessaire.","Foucault reprend et transforme la généalogie en étudiant des pratiques, des dispositifs et des formes historiques déterminées. La typologie deleuzienne des forces n’est pas son programme entier."]],["route-subject","Sujet → impersonnel / préindividuel","Foucault",null,["Dans Foucault, Deleuze appelle subjectivation le processus par lequel un rapport de force devient aussi un rapport à soi. Des exercices, des règles et des pratiques historiques peuvent produire des manières de se conduire, sans supposer un moi substantiel déjà constitué.","La généalogie nietzschéenne éclaire le refus d’une identité originaire. Mais Foucault étudie les pratiques historiques du rapport à soi ; cette analyse ne se déduit pas de la volonté de puissance ni de la seule individuation préindividuelle.","Le sujet peut donc être étudié comme le produit de processus préindividuels et de pratiques historiques, à condition de distinguer ces deux problèmes."]],["route-sense-event","Sens / proposition → événement","Logique du sens",null,["Dans Logique du sens, le sens n’est pas une chose matérielle ni seulement la signification d’un mot. Il est l’événement incorporel exprimé par la proposition : par exemple le fait de grandir, distinct du corps qui grandit.","Dans Nietzsche et la philosophie, le sens d’un phénomène dépend des forces qui s’en emparent. Dans Logique du sens, la question est celle de l’expression de l’événement et de son rapport aux propositions et aux corps. L’affirmation nietzschéenne intervient autrement, dans la communication de séries divergentes.","L’étape Leibniz pose la question de la distribution des événements en séries et de leur compossibilité ; Deleuze transforme ensuite la divergence en une relation affirmative."]],["route-law","Loi → institution → jurisprudence / dispositif","Foucault",null,["Le pouvoir ne se réduit pas à une loi ou à une chose possédée par l’État. Il s’exerce dans des rapports où des actions modifient les actions possibles d’autres personnes. Les institutions organisent et stabilisent ces rapports sans en être l’unique origine.","La référence nietzschéenne aide à ne pas supposer une essence du pouvoir. Mais Foucault étudie des dispositifs historiques précis, non une simple classification des forces en actives et réactives. La prison, l’école ou l’hôpital intègrent des fonctions différentes.","La question du droit peut dès lors être reprise depuis les cas singuliers et les pratiques, sans réduire la loi à l’ensemble du pouvoir."]],["route-capital-control","Capital → axiomatique → contrôle","L’Anti-Œdipe",null,["Le capitalisme se distingue parce qu’il rencontre des flux décodés — argent, travail, propriété — et remplace les codes sociaux par une axiomatique capable d’ajouter ou retirer des axiomes selon ses besoins.","Cette flexibilité ne signifie pas libération pure. Le capitalisme déterritorialise et reterritorialise simultanément. En amont, la généalogie nietzschéenne de la dette et de la mémoire aide Deleuze et Guattari à penser l’inscription sociale. Elle ne remplace ni l’analyse marxienne du capital ni la spécificité de l’axiomatique.","Mille Plateaux élargit cette logique à la capture, aux États et à l’asservissement machinique."]]],"gloss":{"Sens":["Ce qu’un phénomène signifie dépend, dans cette lecture, des forces qui lui donnent une fonction.","Un don peut prendre un sens différent selon qu’il exprime de la générosité ou crée une obligation : interpréter revient à identifier ces rapports, non à inventer librement un sens."],"Valeur":["Interroger la valeur d’une norme, c’est demander quelle manière de vivre la produit et ce qu’elle favorise.","Une valeur comme l’obéissance ne vaut pas de la même façon selon les pratiques et les rapports qui la soutiennent. La généalogie interroge l’évaluation elle-même."],"Généalogie":["Étudier comment des valeurs se forment et changent de sens, et évaluer ce qui les produit.","Il ne s’agit pas de chercher une origine pure. Deleuze rapporte les valeurs aux modes d’existence et aux forces ; Foucault développera une autre enquête sur des pratiques historiques."],"Force":["Une force ne se définit que par ce qu’elle peut dans ses rapports avec d’autres forces.","La différence quantitative et la qualité se déterminent dans le rapport. Le rang généalogique et la victoire de fait doivent rester distincts : des forces réactives peuvent triompher sans devenir actives."],"Volonté de puissance":["Dans la lecture de Deleuze, principe interne qui rend compte des différences entre forces et de leurs qualités.","Ce n’est ni le désir de commander ni une quantité supplémentaire de force. Elle se détermine avec les rapports qu’elle détermine."],"Pouvoir d’être affecté":["Capacité d’une force à éprouver les effets d’autres forces dans un rapport donné.","Être affecté ne signifie pas nécessairement subir passivement. Le rapprochement avec Spinoza concerne cette sensibilité déterminée, sans identifier conatus et volonté de puissance."],"Actif / réactif":["Deux qualités de forces : développer une puissance ou répondre, adapter et éventuellement limiter celle d’une autre force.","Une réaction peut être nécessaire au fonctionnement d’un corps. Le devenir-réactif implique notamment une séparation de la force active d’avec ce qu’elle peut. Ce couple diffère d’affirmation/négation et de dominant/dominé."],"Ressentiment":["Régime où la réaction s’attache aux traces du passé et devient accusatrice.","Dans la reconstruction de Deleuze, l’oubli actif ne maintient plus les traces à distance de la conscience. L’accusation d’autrui prend le relais de la réaction présente ; ce n’est pas une simple rancune."],"Mauvaise conscience":["Retournement contre soi d’une force empêchée, puis interprétation de la souffrance en culpabilité.","La dette change de sens : d’une obligation finie elle devient intérieure et potentiellement interminable. Ce mécanisme ne se réduit pas au remords ordinaire."],"Individu souverain":["Figure de celui qui peut répondre de sa parole et promettre, au-delà de la simple obéissance.","La mémoire de la promesse est un produit de la culture active selon Deleuze. Le dressage est un moyen qui doit s’effacer dans son produit, non un idéal de soumission."],"Idéal ascétique":["Donner un sens à la souffrance en dépréciant la vie au nom d’une valeur supérieure.","Cette opération peut survivre au changement de croyance : une morale ou une volonté de vérité absolutisée peut prendre la place de l’arrière-monde religieux."],"Volonté de vérité":["Interroger le privilège accordé au vrai, et la forme de vie qui en fait une valeur suprême.","La critique porte sur la valeur du vouloir-vrai et non sur la permission de mentir ou de négliger les faits."],"Nihilisme":["Dévalorisation de la vie, qui peut survivre à la disparition des valeurs religieuses.","Deleuze distingue trois régimes : négatif, réactif, passif. Ce ne sont pas trois humeurs individuelles ; ils caractérisent des manières d’évaluer."],"Mort de Dieu":["Perte de la garantie divine des valeurs, dont les conséquences restent ouvertes.","L’Homme ou la morale peuvent reprendre la fonction de tribunal supérieur. Cette annonce ne suffit donc pas à accomplir la transmutation."],"Transmutation":["Transformer la manière de produire les valeurs, au lieu de changer seulement leur contenu.","La négation cesse de commander l’évaluation et devient une conséquence de l’affirmation. Cela n’implique ni approbation de tout ni abolition de la critique."],"Éternel retour":["Chez Deleuze, épreuve sélective du vouloir et affirmation du devenir plutôt que retour mécanique des mêmes identités.","Le Gai savoir (§341) met en scène l’épreuve de revivre cette vie. Deleuze construit une lecture sélective et ontologique qui ne résume pas toutes les interprétations de Nietzsche."],"Surhomme":["Figure d’une autre composition des forces et des évaluations, non d’un humain biologiquement supérieur.","L’homme supérieur tente de transformer son existence mais demeure pris dans une activité qui ne s’élève pas jusqu’à l’affirmation. La transmutation désigne une autre instance de production des valeurs, et non le succès final du même projet (Deleuze, V, §§7–8)."],"Grande santé":["Capacité de traverser des transformations et de faire l’expérience de plusieurs formes de santé.","Ce thème nietzschéen concerne les perspectives et possibilités d’existence. Il ne constitue pas un critère médical ni une obligation de transformer la maladie en création."],"Pensée forcée":["Une pensée nouvelle se produit quand les habitudes de reconnaissance ne suffisent plus.","Nietzsche interroge les forces de la pensée ; Proust les signes ; Artaud l’impouvoir. Deleuze transforme ces problèmes en genèse de l’acte de penser."],"Aphorisme / poème":["Deux formes qui demandent un travail d’interprétation et d’évaluation au lecteur.","Dans Nietzsche (1965), Deleuze rapproche l’aphorisme de l’interprétation et le poème de l’évaluation. Ce ne sont pas des ornements d’une doctrine déjà constituée."]},"reciprocal":{"author-kant":["Critique et généalogie","Kant examine les conditions et la légitimité des jugements ; Nietzsche, dans la lecture de Deleuze, soumet les valeurs qui commandent les jugements à la critique. Le déplacement ne supprime pas le problème transcendantal."],"author-bergson":["Deux différences positives","Les différences de nature et de durée chez Bergson ne sont pas les différences de forces et de valeurs chez Nietzsche. Deleuze les transforme conjointement dans Différence et répétition."],"author-leibniz":["Pluralité et divergence","Leibniz distribue les perspectives dans un monde compossible ; Nietzsche permet à Deleuze de penser des évaluations plurielles sans garant supérieur. La divergence est aussi importante que l’alliance."],"author-hegel":["Confrontation des lectures","Deleuze oppose à la production dialectique de la différence une lecture affirmative de Nietzsche. Cette opposition ne vaut pas comme résumé exhaustif de Hegel."],"author-schopenhauer":["Généalogie et rupture","Nietzsche reprend le problème de la valeur de l’existence et de la souffrance, mais récuse la délivrance par négation du vouloir dans la lecture deleuzienne."],"author-klossowski":["Retour et intensités","Klossowski transforme le problème nietzschéen du retour à partir des intensités, des signes et de l’instabilité du moi. Deleuze reprend ces transformations dans Différence et répétition et Logique du sens."],"author-spinoza":["Puissance et évaluation","Spinoza évalue les rencontres à partir de la composition des rapports ; Nietzsche, selon Deleuze, interroge les forces et la qualité de la volonté de puissance qui produisent les valeurs. Conatus et volonté de puissance ne sont pas synonymes."],"author-foucault":["Généalogie et pouvoir","Foucault transforme l’héritage nietzschéen par des enquêtes sur les pratiques, le pouvoir et la subjectivation. L’analyse historique ne se réduit pas à la typologie actif/réactif."],"author-hume":["Deux genèses, deux pluralismes","Hume étudie la formation du sujet à partir des relations, des habitudes et des passions ; Nietzsche, dans la lecture de Deleuze, rapporte le sens et la valeur aux forces et aux évaluations. C'est une alliance problématique contre les essences fixes, non une même théorie de la genèse."],"author-proust":["Forces et signes","Chez Nietzsche, Deleuze demande quelles forces donnent un sens à un phénomène et déterminent la pensée. Chez Proust, c'est la rencontre d'un signe qui contraint à chercher son sens. Les deux voies critiquent la reconnaissance spontanée comme modèle de la pensée, sans identifier signe et force."],"author-masoch":["Symptomatologie et clinique","Deleuze cherche chez Nietzsche les types et les forces à partir des symptômes ; la lecture de Masoch distingue les mécanismes du masochisme et du sadisme au lieu de les réunir sous une même étiquette. Le rapprochement est méthodologique : il ne fait pas du masochisme une variété de ressentiment."],"author-heidegger":["Lectures concurrentes","Heidegger situe Nietzsche dans l'histoire de la métaphysique occidentale et l'interprète à partir du rapport entre être, volonté de puissance et retour. Deleuze privilégie la généalogie, les rapports différentiels et l'affirmation. Comparer les deux constructions ne dispense pas de lire chacune pour elle-même."],"author-lucrece":["Innocence et pluralité","Chez Lucrèce, la pluralité des causes naturelles permet de dissiper la crainte des dieux et les interprétations finalistes. Chez Nietzsche, Deleuze cherche à défaire le jugement qui dévalorise le devenir. Cette alliance porte sur une pensée affirmative, non sur une identité entre atomisme et volonté de puissance."],"author-artaud":["Pensée, corps et jugement","Nietzsche est une ressource pour les problèmes des forces qui déterminent la pensée, de l'évaluation et du corps. Artaud rencontre autrement l'impossibilité de penser, le jugement de Dieu et l'organisation du corps. Le passage par Différence et répétition et Critique et clinique est une transformation ; la création nietzschéenne n'est pas le retour à une vie pure."],"author-heraclite":["Devenir et innocence","Dans le chapitre I de Nietzsche et la philosophie, Deleuze lit Héraclite comme une ressource pour penser le devenir sans faute ni terme extérieur qui le justifie. C'est le Héraclite reconstruit par Nietzsche et Deleuze, non une attribution de l'éternel retour deleuzien aux fragments antiques."],"author-mallarme":["Deux usages du coup de dés","Dans le chapitre I, Deleuze rapproche Mallarmé et Nietzsche par le rapport du hasard et de la nécessité, puis distingue leurs constructions. L'affirmation nietzschéenne du hasard ne se réduit ni au poème de Mallarmé ni à une théorie statistique des probabilités."]},"interludes":{"interlude-french-theory":"Nietzsche constitue un héritage commun mais non uniforme : Deleuze systématise les rapports de forces, la valeur et l’affirmation dans Nietzsche et la philosophie (1962) ; Foucault transforme la généalogie dans des enquêtes historiques sur les pratiques et le pouvoir. Leurs démarches ne deviennent pas identiques par leur réception sous une même étiquette.","interlude-psy":"Le rapport de Deleuze à Freud passe aussi par Nietzsche : dans Nietzsche et la philosophie, le ressentiment est expliqué par les rapports entre traces, conscience et oubli actif. Dans L’Anti-Œdipe, avec Guattari, dette et inscription sont déplacées vers les machines sociales. Ces rapprochements ne font ni de Nietzsche un psychanalyste ni de la schizoanalyse un simple prolongement de sa typologie.","interlude-struct":"Un autre fil, issu de Nietzsche et de la lecture de Klossowski, devient décisif dans Logique du sens : l’affirmation de séries divergentes. Le rapport entre séries ne se réduit donc ni à une structure fixe ni à la typologie des forces ; Deleuze transforme plusieurs problèmes à la fois."}};

  const ntWork='Nietzsche et la philosophie';
  const ntLink=(p,label)=>'<button type="button" class="term-link" onclick="go(\''+safe(p)+'\')">'+safe(label)+'</button>';
  const ntBody=(ps,page)=>{const h=ps.map(p=>'<p>'+safe(p)+'</p>').join('');return typeof autoLinkPageTerms==='function'?autoLinkPageTerms(h,page==='author-nietzsche'?'work-nietzsche':page):h;};
  function ntBeforePager(html,section){const at=html.indexOf('<nav class="entity-pager"');return at<0?html.replace('</main>',section+'</main>'):html.slice(0,at)+section+html.slice(at);}
  function reviseNietzscheTerritory(page,html){
    if(page==='author-nietzsche'){
      let count=0;
      const revised=html.replace(/(<h3\b[^>]*>)(\d+)\.[\s\S]*?(<div class="bodytext">)([\s\S]*?)(<\/div>)/g,(m,h,n,b,old,end)=>{
        const ps=nt.author[Number(n)-1];if(!ps)return m;
        count++;return m.slice(0,m.indexOf(b)+b.length).replace(b,'<div class="bodytext" data-a1-nietzsche-author="'+n+'">')+ntBody(ps,page)+end;
      });
      if(count!==10)return html;
      html=revised.replace('<h4>Schopenhauer</h4>','<h4>'+ntLink('author-schopenhauer','Schopenhauer')+'</h4>').replace('<h4>Klossowski</h4>','<h4>'+ntLink('author-klossowski','Klossowski')+'</h4>');
      html=html.replace('>Spinoza</button></h4>','>Spinoza</button> · '+ntLink('author-spinoza','Dossier auteur')+'</h4>').replace('>Dans <i>Foucault</i></button></h4>','>Dans <i>Foucault</i></button> · '+ntLink('author-foucault','Dossier auteur')+'</h4>');
      html=html.replace('Cette carte ne cherche pas à résumer Nietzsche historiquement. Elle reconstruit ce que Nietzsche devient dans la lecture de Deleuze : une machine de critique généalogique, de typologie des forces, de transformation de l’image de la pensée et d’affirmation du devenir.','Nietzsche interroge la formation et la valeur de nos valeurs. Ce dossier présente sa pensée telle que Deleuze la reconstruit, puis les transformations qu’elle reçoit dans les autres œuvres de Deleuze. Ces trois niveaux ne sont pas identiques.');
    }
    if(page==='author-nietzsche'||page==='work-nietzsche'){
      const section='<section class="section-card"><h3>Prolonger la lecture dans les routes</h3><div class="bodytext"><p>Les routes suivent les transformations des problèmes : elles ne constituent pas une chaîne d’influences.</p></div><div class="a1matrix-links">'+nt.routes.map(r=>ntLink(r[0],r[1])).join('')+'</div><h4>Milieux intellectuels</h4><div class="a1matrix-links">'+Object.keys(nt.interludes).map((p,i)=>ntLink(p,['French Theory','Psychanalyse','Structuralisme'][i])).join('')+'</div></section>';
      html=ntBeforePager(html,section);
    }
    if(nt.reciprocal[page]){
      const [h,p]=nt.reciprocal[page];
      const section='<section class="section-card" data-a1-nietzsche-reciprocal="'+safe(page)+'"><h3>Nietzsche — '+safe(h)+'</h3><div class="bodytext">'+ntBody([p],page)+'</div>'+ntLink('author-nietzsche','Friedrich Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</section>';
      html=ntBeforePager(html,section);
    }
    if(nt.interludes[page]){
      const section='<div class="bodytext">'+ntBody([nt.interludes[page]],page)+'<p>'+ntLink('author-nietzsche','Friedrich Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</p></div>';
      html=html.replace(/(<h3>Où il déplace le problème<\/h3>[\s\S]*?)(<\/section>)/,(m,a,b)=>a+section+b);
    }
    return html;
  }
  for(const [page,title,stage,short,rich] of nt.routes){
    if(typeof ROUTE_EXPANSIONS!=='undefined'&&ROUTE_EXPANSIONS[title]?.[stage])ROUTE_EXPANSIONS[title][stage]=rich;
  }
  function reviseNietzscheRouteShort(page,html){
    const r=nt.routes.find(x=>x[0]===page);if(!r)return html;
    return html.replace(/(<article class="route-stage">[\s\S]*?<h3>)([\s\S]*?)(<\/h3><div class="route-short">)([\s\S]*?)(<\/div>)/g,(m,a,h,b,old,c)=>strip(h)===r[2]&&r[3]?a+h+b+'<p>'+safe(r[3])+'</p>'+c:m)
      .replace('</main>','<section class="section-card"><h3>Approfondir le raccord nietzschéen</h3>'+ntLink('author-nietzsche','Friedrich Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</section></main>');
  }
  if(typeof GLOSS_CONTEXTS!=='undefined'&&typeof GLOSS!=='undefined'){
    for(const [name,[hook,lead]] of Object.entries(nt.gloss)){
      const ctx=GLOSS_CONTEXTS[name]?.[ntWork];if(!ctx)continue;
      const old=ctx.definition||'', oldHook=ctx.hook;
      ctx.hook=hook;ctx.definition=lead+' '+old;
      const g=GLOSS[name];if(g&&Object.keys(GLOSS_CONTEXTS[name]).length===1){if(g.hook===oldHook)g.hook=hook;if(g.definition===old)g.definition=ctx.definition;}
    }
    if(GLOSS.Force){
      GLOSS.Force.hook='Le mot force change de fonction selon le problème philosophique ou artistique.';
      GLOSS.Force.definition='Dans Nietzsche et la philosophie, le rapport de forces rend compte du sens, de la valeur et des qualités actives ou réactives. Dans Foucault, il caractérise le pouvoir comme action sur des actions possibles. Dans le livre sur Bacon, la peinture rend sensibles des forces qui ne sont pas directement visibles. Ces trois opérations ne sont pas équivalentes.';
      GLOSS.Force.connections=[...(GLOSS.Force.connections||[]),['Avec Bacon','Rendre une force sensible en peinture ne revient pas à interpréter une valeur ni à cartographier un pouvoir.']];
    }
    if(!GLOSS_CONTEXTS.Force?.['Francis Bacon. Logique de la sensation'])addGlossContext('Force','Francis Bacon. Logique de la sensation',{hook:'La peinture peut rendre sensibles des forces qui ne sont pas directement visibles.',definition:'Une déformation du corps, une tension de la figure ou un rythme de couleurs peuvent rendre sensibles des forces. Ce problème esthétique diffère de la typologie nietzschéenne et de la cartographie foucaldienne du pouvoir.',sources:'Francis Bacon. Logique de la sensation, chap. VIII, Peindre les forces.'});
    if(!GLOSS_CONTEXTS['Affirmation / négation']?.[ntWork])addGlossContext('Affirmation / négation',ntWork,{hook:'Affirmation et négation qualifient la volonté de puissance ; actif et réactif qualifient les forces.',definition:'L’affirmation ne signifie pas consentir à tout. Dans la transmutation, la négation cesse d’être le principe de l’évaluation et devient une conséquence au service de l’affirmation. Ce changement ne se réduit ni à une inversion de valeurs ni à une synthèse dialectique.',sources:'Nietzsche et la philosophie, chap. II et V.'});
  }


  const ntGeneral={"Sens":["Le sens change de statut selon le problème étudié.","Dans Nietzsche et la philosophie, interpréter demande quelles forces donnent un sens à un phénomène. Dans Logique du sens, le sens désigne l’événement incorporel exprimé par la proposition. Au colloque de Royaumont, l’interprétation devient un terrain de confrontation.","Nietzsche et la philosophie"],"Valeur":["La valeur peut être une norme évaluée ou un rapport de valeur, selon l’œuvre.","Nietzsche interroge la manière de vivre qui produit une valeur. Le colloque de Royaumont confronte plusieurs lectures de cette question. Chez Baudrillard, la circulation des signes et la crise des équivalences constituent un problème différent : ne pas confondre critique des valeurs et loi de la valeur.","Nietzsche et la philosophie"],"Généalogie":["Enquête sur les conditions de formation et de transformation de ce qui paraît aller de soi.","Nietzsche interroge la production des valeurs et leur valeur. Foucault étudie la formation historique contingente de pratiques et de rapports de pouvoir. Les deux refusent l’origine pure, mais la typologie deleuzienne des forces n’est pas le programme entier de Foucault.","Nietzsche et la philosophie"],"Éternel retour":["Un problème de répétition et d’affirmation dont les interprétations divergent.","Le Gai savoir (§341) met en scène l’épreuve de revivre cette vie. Deleuze distingue une pensée et une sélection du devenir dans Nietzsche et la philosophie. Différence et répétition lie le retour à la différence et à la troisième synthèse du temps ; Logique du sens le rapproche de la communication des séries divergentes. Royaumont témoigne de lectures concurrentes.","Nietzsche et la philosophie"],"Pouvoir d’être affecté":["Capacité déterminée d’éprouver des effets dans une relation, qui ne se réduit pas à la passivité.","Dans la lecture de Nietzsche, cette capacité manifeste la volonté de puissance dans un rapport de forces. Dans la lecture de Spinoza, elle désigne les affections dont un mode est capable selon sa composition et sa puissance. Ce rapprochement ne rend pas les deux doctrines interchangeables.","Nietzsche et la philosophie"],"Pensée forcée":["Une pensée nouvelle n’est pas assurée par la seule décision de penser.","Nietzsche conduit Deleuze à interroger les forces qui donnent à penser ; Proust, la contrainte du signe rencontré ; Différence et répétition, la genèse de l’acte de penser à travers la rencontre et l’exercice discordant des facultés. Ces problèmes convergent sans se confondre.","Nietzsche et la philosophie"],"Affirmation / négation":["Affirmer n’est pas simplement accepter et nier n’est pas simplement refuser.","Dans Nietzsche et la philosophie, affirmation et négation qualifient la volonté de puissance ; actif et réactif qualifient les forces. Le colloque de Royaumont confronte plusieurs lectures du Oui et du Non. Dans la transmutation, la négation perd son autonomie au profit de l’affirmation créatrice.","Cahiers de Royaumont — Nietzsche"]};

  if(typeof GLOSS_CONTEXTS!=='undefined'&&typeof GLOSS!=='undefined'){
    if(!GLOSS_CONTEXTS['Généalogie']?.Foucault)addGlossContext('Généalogie','Foucault',{hook:'Enquête historique sur la formation contingente des pratiques et des rapports de pouvoir.',definition:'Foucault transforme l’héritage nietzschéen en méthode qui étudie les émergences, les luttes et les transformations historiques, plutôt que de rechercher une origine pure ou un sujet fondateur. Ce travail ne se réduit pas à la distinction actif/réactif.',sources:'Michel Foucault, Nietzsche, la généalogie, l’histoire (1971) ; Gilles Deleuze, Foucault (1986).'});
    if(!GLOSS_CONTEXTS['Pensée forcée']?.['Différence et répétition'])addGlossContext('Pensée forcée','Différence et répétition',{hook:'La rencontre oblige les facultés à sortir de leur fonctionnement ordinaire.',definition:'La genèse de l’acte de penser passe par ce qui ne peut être reconnu et par un exercice discordant des facultés. Ce déplacement n’est ni une simple reprise du signe proustien ni une contrainte exercée par une autorité extérieure.',sources:'Différence et répétition, chap. III.'});
    for(const [name,[hook,definition,local]] of Object.entries(ntGeneral)){
      const g=GLOSS[name];if(!g)continue;
      g.hook=hook;g.definition=definition;
      if(Array.isArray(g.steps))g.steps=g.steps.map(st=>[local+' · '+st[0],st[1]]);
    }
    if(Array.isArray(GLOSS.Force?.steps))GLOSS.Force.steps=GLOSS.Force.steps.map(st=>['Nietzsche et la philosophie · '+st[0],st[1]]);
  }


  // V10.90 — prolongements dans les œuvres, sans déplacement des cartes-mères.
  const ntWorkPass=[["work-dr","3. Univocité — Duns Scot, Spinoza, Nietzsche","Du rapport de forces à l’être du devenir","Dans Nietzsche et la philosophie, la différence détermine déjà les qualités des forces et les valeurs qu’elles produisent. Différence et répétition pose un autre problème : comment une différence peut-elle être à l’origine d’une réalité individuée ? Le retour n’est plus seulement une épreuve du vouloir ; il devient un principe ontologique, le revenir du différent. L’identité d’un individu est alors un résultat, non la condition de ce qui revient.","Différence et répétition, chap. I–II ; Nietzsche et la philosophie, chap. II et V."],["work-dr","13. Chapitre V — l’intensité produit le sensible","Différence de forces et différence individuante","Une différence de température peut provoquer un mouvement dans un milieu : cette image physique aide à comprendre qu’un écart peut produire un processus au lieu de simplement comparer deux états. Deleuze cherche à articuler les rapports différentiels virtuels et les différences intensives qui les actualisent en individus. La typologie active/réactive de Nietzsche ne suffit pas à définir cette opération ; Bergson et Simondon deviennent aussi déterminants.","Différence et répétition, chap. IV–V ; Stanford Encyclopedia of Philosophy, Gilles Deleuze, section sur l’individuation."],["work-lds","6. Synthèse disjonctive — affirmer la divergence","L’affirmation change d’objet","La question n’est plus d’abord de distinguer les types de forces qui évaluent. Elle porte sur des séries qui divergent : comment peuvent-elles communiquer sans être ramenées à une identité commune ? Dans le modèle leibnizien, la divergence entre séries incompossibles conduit à leur répartition entre mondes possibles ; Deleuze, avec Nietzsche et Klossowski, pense au contraire une disjonction positive. Leur distance même devient une relation. Cela n’implique pas que deux faits contradictoires puissent être déclarés vrais simultanément.","Logique du sens, 24e série, annexes Platon et Klossowski."],["work-ao","8. Dette, mémoire, signifiant : pourquoi Nietzsche et le structuralisme interviennent","De la dette à l’organisation sociale","La deuxième dissertation de la Généalogie de la morale distingue notamment la fabrication d’une mémoire de la promesse, la dette et la culpabilité. Deleuze et Guattari déplacent le problème : comment un groupe distribue-t-il ses obligations, ses alliances et ses flux ? Une marque ou une obligation ne se réduit plus au sentiment intérieur d’être coupable ; elle participe à une inscription sociale. Il s’agit d’une construction philosophique sur le socius, non d’une histoire anthropologique universelle établie.","L’Anti-Œdipe, chap. III ; Généalogie de la morale, II."],["work-mp","V. Plateaux 8–10 — trois lignes, micropolitique, devenirs","Des forces aux agencements","Le rapprochement avec Nietzsche porte sur l’idée qu’une capacité dépend de rapports plutôt que d’une essence immobile. Ici, Deleuze et Guattari étudient des agencements : corps, objets, règles, signes et territoires qui composent ensemble des capacités d’agir. Un devenir ne se laisse donc pas classer à partir de la seule distinction actif/réactif. Les lignes de fuite peuvent produire des possibilités mais aussi des blocages ou des destructions ; il faut examiner leurs effets concrets.","Mille Plateaux, plateaux 8–10 ; rapprochement éditorial Atlas, non équivalence doctrinale."],["work-bacon","4. Peindre les forces — déformation plutôt que transformation","Interpréter une force et la rendre sensible","Dans le livre sur Nietzsche, Deleuze cherche quelles forces donnent sens à un phénomène. Dans celui sur Bacon, la question est picturale : comment faire sentir ce qui agit sur un corps sans avoir à représenter sa cause ? Une figure déformée peut faire sentir une pression sans montrer l’objet qui l’exerce. La couleur, le rythme et la déformation font alors partie de la réponse. Cette proximité du vocabulaire des forces ne permet pas de classer les tableaux en forces actives ou réactives.","Francis Bacon. Logique de la sensation, chap. VIII ; comparaison Atlas."],["work-cinema","9. Puissance du faux — quand le temps brise le modèle du vrai","Le faux comme puissance de métamorphose","Dans une narration véridique, les versions doivent idéalement pouvoir être rapportées à un état des choses ou à une identité stable. Chez certains cinéastes, notamment Welles, les récits et les figures se transforment de sorte que ce modèle devient insuffisant. La question héritée de Nietzsche devient alors : quelles puissances de vie et de création ces transformations font-elles apparaître ? Il ne s’agit pas de célébrer toutes les falsifications : Deleuze distingue les formes de fausseté qui épuisent la vie et celles qui ouvrent des métamorphoses.","Cinéma 2, chap. VI ; cours de Deleuze du 12 juin 1984, The Deleuze Seminars (Purdue University)."],["work-foucault","3. Le cartographe — force, pouvoir, diagramme","La force prend un statut historique","Dans Nietzsche et la philosophie, les rapports de forces rendent compte de types et d’évaluations. Dans Foucault, Deleuze examine des actions sur des actions possibles : surveiller, répartir, inciter, limiter ou orienter des conduites. Le diagramme est une carte de ces rapports mobiles ; les institutions les actualisent en formes concrètes. Ce déplacement ne consiste pas à appeler toute institution réactive. Il exige d’étudier les relations historiques qui la rendent possible.","Foucault, partie Le cartographe ; Michel Foucault, Nietzsche, la généalogie, l’histoire (1971)."],["work-cc","8. Pour en finir avec le jugement","Évaluer sans tribunal supérieur","La dette devenue infinie donne au jugement une prise sans terme sur l’existence. Deleuze reprend ce motif de Nietzsche mais le fait travailler avec Spinoza, Lawrence et Artaud : il demande ce qu’une manière de vivre ou une œuvre rend possible, et ce qui l’empêche de se composer autrement. Renoncer au tribunal transcendant ne signifie donc ni renoncer à toute distinction ni accepter les dommages. L’évaluation porte sur les effets et les possibilités de la composition.","Critique et clinique, chap. VI et XV."],["work-qlp","6. Personnages conceptuels et goût","Créer des valeurs et créer des concepts","Le philosophe créateur de Nietzsche est une ressource pour Deleuze et Guattari. Mais créer des valeurs et créer des concepts ne désignent pas la même opération : un concept organise des composantes pour répondre à un problème philosophique sur un plan d’immanence. Un personnage conceptuel, comme Zarathoustra dans la lecture de Nietzsche, donne une figure aux mouvements de pensée ; il ne se confond ni avec la biographie du philosophe ni avec un personnage de fiction ordinaire.","Qu’est-ce que la philosophie ?, chap. 1–3 ; Nietzsche et la philosophie, chap. III."],["work-royaumont","Ce que Deleuze extrait du colloque","Une lecture parmi des lectures concurrentes","Le livre de 1962 présente déjà une construction sélective de Nietzsche. Au colloque de 1964, publié en 1967, les interprétations du retour, de la valeur et de la volonté de puissance se confrontent. Les conclusions de Deleuze réorganisent ces débats à partir de ses propres problèmes ; elles ne rendent pas les autres interventions caduques. La discussion éditoriale de Colli et Montinari importe aussi : il faut distinguer les œuvres publiées par Nietzsche de ses fragments posthumes, et ne pas traiter La Volonté de puissance comme un livre qu’il aurait achevé.","Cahiers de Royaumont — Nietzsche, interventions Colli/Montinari et Conclusions de Deleuze."]];

  // Raccords du glossaire : distinguer les opérations, sans écraser les régimes déjà présents.
  const ntWorkGloss={
    'Intensité':['Comparer Royaumont, Différence et répétition et Mille Plateaux','À Royaumont, le retour est discuté en relation avec l’intensité et la dissolution du moi. Dans Différence et répétition, l’écart intensif intervient dans la genèse des individus. Dans Mille Plateaux, les seuils, vitesses et affects caractérisent des multiplicités intensives. Ces trois fonctions ne se ramènent pas à la seule quantité de force.'],
    'Synthèse disjonctive':['Avec Nietzsche et Klossowski','L’affirmation du devenir est transformée en problème de communication des séries divergentes. La disjonction positive ne désigne pas le simple choix entre deux valeurs ou l’acceptation de deux faits contradictoires.'],
    'Puissance du faux':['Avec Volonté de vérité','Le problème généalogique de la valeur du vrai se déplace vers un problème d’image et de narration : les puissances du faux ne se réduisent pas à une opinion fausse ou à une tromperie.'],
    'Anti-jugement':['Avec Dette et Valeur','La généalogie de la dette devenue infinie éclaire la formation du tribunal. L’évaluation immanente porte sur la composition et les effets des rapports ; elle ne supprime pas les critères ni la responsabilité.'],
    'Agencement':['Avec Force et Affect','Les rapports qui composent une capacité d’agir prennent ici une forme hétérogène : corps, objets, règles, signes et territoires. On ne déduit pas la nature d’un agencement de la typologie actif/réactif.'],
    'Personnage conceptuel':['Avec la création de valeurs','Zarathoustra donne une figure aux mouvements de pensée. Mais la création de concepts, dans Qu’est-ce que la philosophie ?, implique un plan et un problème propres ; elle ne se réduit pas à créer des valeurs.']
  };
  if(typeof GLOSS!=='undefined'&&typeof GLOSS_CONTEXTS!=='undefined'){
    for(const [name,connection] of Object.entries(ntWorkGloss)){
      const g=GLOSS[name];if(g)g.connections=[...(g.connections||[]),connection];
    }
    if(GLOSS.Intensité){
      GLOSS.Intensité.hook='Un écart ou une variation qui agit sur la composition et la transformation d’une réalité, selon le problème étudié.';
      GLOSS.Intensité.definition=ntWorkGloss.Intensité[1];
      if(Array.isArray(GLOSS.Intensité.steps))GLOSS.Intensité.steps=GLOSS.Intensité.steps.map(st=>['Différence et répétition · '+st[0],st[1]]);
    }
    if(!GLOSS.Dette)GLOSS.Dette={hook:'Une obligation qui peut changer de fonction selon les rapports qui l’organisent.',definition:'Chez Nietzsche, la relation débiteur-créancier et la mémoire de la promesse éclairent la formation de la culpabilité. Deleuze et Guattari transforment ces problèmes en analyse des inscriptions sociales. Dans Critique et clinique, la dette devenue infinie éclaire la formation du jugement. Une dette économique concrète n’est donc pas nécessairement une culpabilité.',steps:[],connections:[['Avec Mauvaise conscience','Le passage de l’obligation finie à la culpabilité sans terme change la fonction de la dette.'],['Avec Anti-jugement','L’évaluation des compositions ne repose pas sur un tribunal infini.']],sources:'Généalogie de la morale, II ; Nietzsche et la philosophie, IV–V ; L’Anti-Œdipe, III ; Critique et clinique, XV.'};
    for(const [work,hook,definition,sources] of [
      ['Nietzsche et la philosophie','Dette et culpabilité ne sont pas identiques.','La culture fabrique une mémoire de la promesse et la capacité de répondre d’une obligation. La mauvaise conscience et l’idéal ascétique déplacent la dette vers une culpabilité qui tend à devenir interminable.','Nietzsche et la philosophie, chap. IV–V.'],
      ['L’Anti-Œdipe','La dette participe à l’inscription sociale.','Les relations d’obligation et de dette interviennent dans la distribution des alliances et des flux. Ce déplacement ne réduit pas l’économie à un sentiment individuel de culpabilité.','L’Anti-Œdipe, chap. III.'],
      ['Critique et clinique','La dette devenue infinie soutient le tribunal.','L’existence demeure soumise à un jugement sans terme lorsqu’elle doit répondre devant une valeur supérieure. L’anti-jugement pose la question des compositions et possibilités de vie.','Critique et clinique, chap. XV.']
    ])if(!GLOSS_CONTEXTS.Dette?.[work])addGlossContext('Dette',work,{hook,definition,sources});
  }

  function reviseNietzscheWorks(page,html){
    const targets=ntWorkPass.filter(x=>x[0]===page);
    if(targets.length){
      html=html.replace(/(<h3\b[^>]*>)([\s\S]*?)(<\/h3>)/g,(m,a,h,b)=>{
        const title=h.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/\s+/g,' ').trim();
        const item=targets.find(x=>x[1]===title);
        if(!item)return m;
        return m+'<div class="bodytext" data-a1-nietzsche-raccord="'+safe(page)+'"><p><b>'+safe(item[2])+'.</b> '+ntBody([item[3]],page).replace(/^<p>|<\/p>$/g,'')+'</p><p>'+ntLink('author-nietzsche','Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</p><div class="source-note"><b>Repères</b> · '+safe(item[4])+'</div></div>';
      });
    }
    if(page==='author-nietzsche'||page==='work-nietzsche'){
      const links=[['work-dr','Différence et répétition'],['work-lds','Logique du sens'],['work-ao','L’Anti-Œdipe'],['work-mp','Mille Plateaux'],['work-bacon','Francis Bacon'],['work-cinema','Cinéma'],['work-foucault','Foucault'],['work-cc','Critique et clinique'],['work-qlp','Qu’est-ce que la philosophie ?'],['work-royaumont','Cahiers de Royaumont']];
      html=ntBeforePager(html,'<section class="section-card"><h3>Les transformations dans les œuvres</h3><div class="bodytext"><p>Suivre les passages où chaque livre reprend ou déplace un problème nietzschéen.</p></div><div class="a1matrix-links">'+links.map(([p,t])=>ntLink(p,t)).join('')+'</div></section>');
    }
    return html;
  }


  // V10.91 — ancrer les distinctions dans les textes primaires consultés.
  const ntPrimary=[{"work":4,"author":1,"label":"La Généalogie de la morale · Avant-propos, §6","url":"https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Avant-propos","text":"Nietzsche demande d’étudier les conditions de formation et de transformation des valeurs morales, et de mettre leur valeur en question. Deleuze reconstruit cette critique comme une enquête sur le mode d’existence et le rapport de forces qui produisent une évaluation."},{"work":4,"author":1,"label":"La Généalogie de la morale · II, §12","url":"https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Deuxi%C3%A8me_dissertation","text":"L’usage actuel d’une pratique, par exemple punir pour dissuader, ne permet pas de déduire pourquoi elle est née. Ses fonctions se transforment au gré des appropriations. Ce passage éclaire la distinction deleuzienne entre chose, sens et force."},{"work":8,"author":5,"label":"La Généalogie de la morale · I, §10","url":"https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Premi%C3%A8re_dissertation","text":"Nietzsche décrit la production de valeurs par un ressentiment qui ne peut se décharger dans l’action. La construction deleuzienne en termes de traces et de topologie de la conscience constitue un développement interprétatif, pas une simple transcription."},{"work":9,"author":5,"label":"La Généalogie de la morale · II, §§1–4, 16, 21","url":"https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Deuxi%C3%A8me_dissertation","text":"La capacité d’oublier, la mémoire du vouloir, la dette et le retournement des instincts vers l’intérieur sont des problèmes distincts. La dette ne signifie pas déjà culpabilité infinie ; Nietzsche en retrace les déplacements, et Deleuze organise ces distinctions dans sa typologie."},{"work":10,"author":6,"label":"La Généalogie de la morale · III, §§1, 23–28","url":"https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Troisi%C3%A8me_dissertation","text":"Nietzsche distingue plusieurs fonctions de l’idéal ascétique, puis interroge la manière dont la souffrance reçoit un sens et dont la volonté de vérité peut prolonger cet idéal. La tripartition du nihilisme et la transmutation sont des opérations de la reconstruction de Deleuze."},{"work":14,"author":7,"label":"Ainsi parlait Zarathoustra · Les trois métamorphoses","url":"https://fr.wikisource.org/wiki/Ainsi_parlait_Zarathoustra/Premi%C3%A8re_partie/Les_trois_m%C3%A9tamorphoses","text":"Le chameau accepte l’épreuve du poids, le lion conquiert une liberté à l’égard des commandements reçus, et l’enfant figure l’invention. La liberté obtenue par le refus ne suffit pas à créer : cette différence est décisive dans la lecture de Deleuze."},{"work":16,"author":7,"label":"Le Gai savoir · §341","url":"https://fr.wikisource.org/wiki/Le_Gai_Savoir/Livre_quatri%C3%A8me","text":"Le retour est introduit par une expérience de pensée portant sur la répétition de toute la vie. La sélection ontologique du devenir-actif est la construction propre de Deleuze. Lire le passage de Nietzsche permet de mesurer le déplacement plutôt que de l’effacer."},{"work":18,"author":8,"label":"La Généalogie de la morale · III, §§24–25 ; Le Gai savoir, §344","url":"https://fr.wikisource.org/wiki/La_G%C3%A9n%C3%A9alogie_de_la_morale/Troisi%C3%A8me_dissertation","text":"Nietzsche soumet la valeur de la volonté de vérité à la critique, y compris dans la science. Le problème est celui de la justification du privilège accordé au vrai, non une permission d’inventer les faits. Deleuze en fait une ressource pour sa critique de l’image de la pensée."},{"work":23,"author":9,"label":"Le Gai savoir · §382","url":"https://fr.wikisource.org/wiki/Le_Gai_Savoir/Livre_cinqui%C3%A8me","text":"La grande santé est une capacité de traverser des expériences et de renouveler sa manière de vivre, non une santé moyenne acquise définitivement. Ce motif philosophique ne doit pas servir de prescription médicale."}];
  const ntInterPass={"interlude-emp-rat":["La critique des valeurs et le problème des conditions","Kant demande à quelles conditions nos prétentions à connaître ou à juger sont légitimes. Nietzsche, selon Deleuze, déplace ce geste vers la genèse et la valeur de ces prétentions elles-mêmes. Ce déplacement nourrit l’exigence d’une critique immanente. Il ne fait pas de Nietzsche un empiriste au sens de Hume, ni du livre de 1962 une théorie achevée de l’individuation."],"interlude-phenom":["Deux manières de déplacer le sujet","Nietzsche, dans la lecture de Deleuze, rapporte le sens aux forces et aux évaluations plutôt qu’à une conscience souveraine. La phénoménologie examine autrement les conditions de l’apparaître et du sens. Dans Logique du sens, le projet de penser les singularités avant le sujet ne se déduit donc pas de la seule typologie des forces. Ce rapprochement porte sur un problème, non sur une identité de méthode."],"interlude-analytic":["La valeur du vrai et les conditions du vrai","La critique nietzschéenne demande pourquoi nous accordons une valeur privilégiée à la vérité. La logique peut demander à quelles conditions une proposition est vraie. Les deux questions peuvent être distinguées sans opposer Nietzsche à tout travail logique. Deleuze les redistribue dans une philosophie qui distingue le sens d’une proposition et la création d’un concept."]};
  function ntSourceCard(item){
    return '<div class="bodytext" data-a1-nietzsche-source="'+item.work+'"><p>'+ntBody([item.text],'work-nietzsche').replace(/^<p>|<\/p>$/g,'')+'</p><div class="source-note"><b>Lire le texte de Nietzsche</b> · <a href="'+safe(item.url)+'" target="_blank" rel="noopener noreferrer">'+safe(item.label)+'</a></div></div>';
  }
  function reviseNietzscheSources(page,html){
    if(page==='work-nietzsche'){
      html=html.replace(/(<h3\b[^>]*>)([\s\S]*?)(<\/h3>)/g,(m,a,h,b)=>{
        const n=Number(strip(h).match(/^(\d+)\./)?.[1]);
        const hits=ntPrimary.filter(x=>x.work===n);
        return hits.length?m+hits.map(ntSourceCard).join(''):m;
      });
    }
    if(page==='author-nietzsche'){
      html=html.replace(/(<h3\b[^>]*>)([\s\S]*?)(<\/h3>)/g,(m,a,h,b)=>{
        const n=Number(strip(h).match(/^(\d+)\./)?.[1]);
        const hits=ntPrimary.filter(x=>x.author===n);
        if(!hits.length)return m;
        return m+'<div class="source-note" data-a1-nietzsche-primary="'+n+'"><b>Textes de Nietzsche</b> · '+hits.map(item=>'<a href="'+safe(item.url)+'" target="_blank" rel="noopener noreferrer">'+safe(item.label)+'</a>').join(' · ')+'</div>';
      });
    }
    if(page==='route-transc-genesis'){
      html=ntBeforePager(html,'<section class="section-card" data-a1-nietzsche-transc="true"><h3>Deux problèmes de genèse</h3><div class="bodytext"><p>Genèse des valeurs dans Nietzsche et la philosophie ; genèse des individus dans Différence et répétition.</p></div><p>'+ntLink('author-nietzsche','Friedrich Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</p></section>');
    }
    const p=ntInterPass[page];
    if(p){
      html=html.replace(/(<h3>Où il déplace le problème<\/h3>[\s\S]*?)(<\/section>)/,(m,a,b)=>a+'<div class="bodytext" data-a1-nietzsche-interlude="'+safe(page)+'"><p><b>'+safe(p[0])+'.</b> '+ntBody([p[1]],page).replace(/^<p>|<\/p>$/g,'')+'</p><p>'+ntLink('author-nietzsche','Friedrich Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</p></div>'+b);
    }
    if(page==='author-nietzsche'||page==='work-nietzsche'){
      html=ntBeforePager(html,'<section class="section-card" data-a1-nietzsche-lock-peers="true"><h3>Relations latérales du LOCK</h3><div class="bodytext"><p>Ces rapprochements éclairent des problèmes distincts : ils ne constituent pas tous des filiations historiques.</p></div><div class="a1matrix-links">'+[["author-hume","Hume"],["author-proust","Proust"],["author-masoch","Masoch"],["author-heidegger","Heidegger"],["author-lucrece","Lucrèce"],["author-artaud","Artaud"],["author-heraclite","Héraclite"],["author-mallarme","Mallarmé"]].map(([p,t])=>ntLink(p,t)).join('')+'</div></section>');
    }
    if(page==='author-nietzsche'||page==='work-nietzsche'){
      html=ntBeforePager(html,'<section class="section-card"><h3>Autres confrontations philosophiques</h3><div class="a1matrix-links">'+[['interlude-emp-rat','Empirisme et rationalisme'],['interlude-phenom','Phénoménologie'],['interlude-analytic','Philosophie analytique'],['route-transc-genesis','Condition transcendantale et genèse']].map(([p,t])=>ntLink(p,t)).join('')+'</div></section>');
    }
    return html;
  }
  if(typeof ROUTE_EXPANSIONS!=='undefined'){
    const r=ROUTE_EXPANSIONS['Condition transcendantale → genèse']?.['Différence et répétition'];
    if(r?.length===3)ROUTE_EXPANSIONS['Condition transcendantale → genèse']['Différence et répétition']=[r[0],r[1]+' La généalogie de Nietzsche, reconstruite par Deleuze, fournit une autre exigence de genèse : les valeurs elles-mêmes ont des conditions de formation. Il faut distinguer cette genèse de l’évaluation de celle des individus par les rapports différentiels et les intensités.',r[2]];
  }
  if(typeof GLOSS_CONTEXTS!=='undefined'&&typeof GLOSS!=='undefined'){
    for(const [name,work,hook,definition,sources] of [
      ['Généalogie','Nietzsche — La Généalogie de la morale','Interroger la formation et la valeur des évaluations morales.','L’Avant-propos (§6) pose la critique des valeurs ; II, §12 distingue l’origine d’une pratique et les fonctions qu’elle reçoit ensuite. La reconstruction par les types de forces appartient à Deleuze.','Nietzsche, La Généalogie de la morale, Avant-propos §6 ; II §12.'],
      ['Ressentiment','Nietzsche — La Généalogie de la morale','Le ressentiment peut devenir producteur de valeurs.','Nietzsche examine la vengeance imaginaire lorsque l’action est empêchée. Les rapports entre traces et conscience développés dans Nietzsche et la philosophie constituent une reconstruction de ce motif.','Nietzsche, La Généalogie de la morale, I §10.'],
      ['Éternel retour','Nietzsche — Le Gai savoir','L’épreuve de la répétition de la vie entière.','Le §341 imagine le retour de tous les événements de la vie dans le même ordre et interroge l’effet de cette pensée. La sélection ontologique du différent appartient à la lecture deleuzienne, non à cette seule formulation.','Nietzsche, Le Gai savoir, §341.'],
      ['Grande santé','Nietzsche — Le Gai savoir','Une santé à reconquérir à travers les transformations.','Le §382 présente une santé permettant d’explorer des idéaux et de traverser des expériences nouvelles ; elle se gagne et se renouvelle.','Nietzsche, Le Gai savoir, §382.']
    ])if(!GLOSS_CONTEXTS[name]?.[work]){
      addGlossContext(name,work,{hook,definition,sources});
      if(typeof GLOSS_CONTEXT_AUTHORS!=='undefined')GLOSS_CONTEXT_AUTHORS[work]='Nietzsche';
    }
  }


  if(typeof GLOSS_CONTEXTS!=='undefined'){
    const c=GLOSS_CONTEXTS['Éternel retour']?.['Nietzsche et la philosophie'];
    if(c)c.definition+=' Deleuze distingue deux aspects du retour (cosmologique et spéculatif ; éthique), puis deux sélections dans le développement de l’aspect éthique. Le raisonnement cosmologique ne constitue pas une preuve scientifique de la répétition de l’univers.';
    const m=GLOSS_CONTEXTS['Mauvaise conscience']?.['Nietzsche et la philosophie'];
    if(m)m.definition+=' Le retournement de la force produit la douleur ; l’interprétation de cette douleur comme conséquence d’une faute produit la culpabilité. Ces deux moments sont distincts et leur articulation fait intervenir le prêtre.';
  }

  // V10.92 — collation ciblée du texte de Deleuze avec le guide LOCK.
  const ntBookAudit=[[5,"Quantité et qualité ne sont pas indépendantes","Deleuze ne propose pas de renoncer à la quantité au profit d'une qualité mystérieuse. La qualité d'une force se détermine dans une différence quantitative avec d'autres forces. Mais il est impossible de calculer la qualité en isolant abstraitement les forces de leur rapport. Son objection aux sciences de son époque vise la tendance à réduire ces écarts à une égalité ou à un équilibre. Deleuze distingue ensuite deux sens de la hiérarchie : le rang généalogique des forces et l’ordre de fait qui peut consacrer le triomphe des forces réactives. Prendre le succès pour la mesure de la valeur revient à confondre ces deux plans. Ce n’est ni un classement des personnes ni une réfutation établie de la physique contemporaine.","II, §§3–4 et 9–10 ; PDF pp. 54–59 et 72–76."],[6,"La puissance n'est ni un objet, ni une récompense, ni un trophée","Deleuze distingue la force, qui agit sur d'autres forces, et la volonté de puissance, qui détermine leurs rapports. Le chapitre III critique trois manières d'en faire un objet : imaginer un pouvoir à posséder ou à représenter ; mesurer ce pouvoir par les valeurs déjà en vigueur ; en faire l'enjeu d'une compétition. Le vouloir créateur ne se définit pas par l'acquisition d'un prestige reconnu d'avance.","II, §6 ; III, §§4–6 ; PDF pp. 62–65, 98–106."],[8,"Deux moments distincts de la mauvaise conscience","Le premier retournement concerne la force : ne pouvant se déployer au-dehors, elle produit et accroît la douleur au-dedans. Le deuxième concerne le sens de cette douleur : celle-ci est interprétée comme le résultat d'une faute et comme le moyen d'un salut. Le passage de l'un à l'autre n'est pas automatique ; Deleuze fait intervenir le prêtre dans cette transformation. Ainsi, intériorisation et culpabilité ne sont pas deux mots pour la même opération.","IV, §§8–10 ; PDF pp. 154–160."],[10,"Trois fictions, trois opérations","Le tableau imprimé de Deleuze distingue trois fictions réactives : le renversement du rapport de forces dans le ressentiment ; la transformation de la dette en culpabilité dans la mauvaise conscience ; enfin la position d'un monde supérieur qui permet de juger la vie dans l'idéal ascétique. Ces opérations s'articulent : l'idéal ascétique n'arrive pas simplement après les deux autres, il les soutient et les organise. La typologie est philosophique, sociale et historique, pas seulement psychologique.","IV, §§15–16 ; tableau imprimé p. 166, page 175 du PDF."],[12,"La méthode de dramatisation","Pour comprendre une croyance, Deleuze ne demande pas uniquement ce qu'elle signifie en général. Il demande quel type de volonté pourrait la produire, dans quelles conditions et avec quels rapports de forces. Par exemple, deux refus identiques peuvent exprimer des modes d'évaluation différents. La méthode cherche leur différence concrète ; elle ne prétend pas lire les intentions secrètes des personnes.","III, §§2–3 ; PDF pp. 93–98."],[15,"La pierre de touche du tragique","La souffrance ne suffit pas à définir le tragique. Deleuze distingue une pensée qui doit encore justifier l'existence devant une instance supérieure et une pensée pour laquelle le devenir peut être affirmé sans cette justification. C'est pourquoi il rapproche puis oppose Nietzsche à Pascal, Kierkegaard et Chestov : la proximité de leurs problèmes ne garantit pas une même manière de penser.","I, §§15–16 ; PDF pp. 44–49."],[16,"Deux aspects du retour, puis deux sélections","Le chapitre II traite d'abord du retour comme problème cosmologique et spéculatif : sous l'hypothèse d'un passé infini, un état final d'équilibre aurait déjà été atteint s'il était possible. Deleuze part de cet argument pour penser le devenir sans terme fixe, puis le passage du présent et la synthèse du temps. Cela ne démontre pas scientifiquement que l'univers se répète. Ensuite vient l'aspect éthique : la pensée du retour sélectionne le vouloir, mais cette première sélection n'élimine pas toutes les forces réactives. La seconde porte sur la transformation du négatif et le devenir-actif. Il faut donc distinguer les deux aspects du retour et les deux opérations sélectives.","II, §§5, 14–15 ; PDF pp. 59–62, 84–89."],[18,"Pourquoi Deleuze associe la pensée à l'art","Le chapitre III oppose à une pensée censée aimer spontanément le vrai une pensée dont il faut examiner les conditions et les forces. L'erreur n'est plus son seul problème : une pensée peut être correcte et néanmoins demeurer pauvre, enfermée dans les valeurs admises. L'art stimule une vie active et invente des possibilités au lieu de reproduire un modèle donné. Le faux créateur n'est donc pas une excuse pour falsifier les faits. Ce déplacement annonce un problème que Deleuze retravaillera dans Cinéma 2.","III, §§13–15 ; PDF pp. 122–134."],[7,"Oublier n’est pas effacer","Deleuze reprend une distinction entre l’appareil qui conserve les traces et celui qui répond aux excitations présentes. L’oubli est une force active qui maintient ces deux fonctions distinctes ; il permet à une réaction actuelle de s’accomplir, sans que toute l’activité soit absorbée par le passé. Ce fonctionnement ne doit pas être confondu avec la mémoire de la promesse, que la culture cherche précisément à former. Le rapprochement avec Freud est ici explicite, mais reste une construction philosophique, non une description clinique validée.","IV, §§1–3 et 11–12 ; PDF pp. 135–141, 161–166."],[11,"Une proposition, plusieurs interprétations","Dans V, §3, Deleuze distingue cinq sens de la mort de Dieu : séparation du Fils et du Père, naissance d’un Dieu d’amour, interprétation paulinienne de la mort comme paiement de la dette, substitution de l’Homme à Dieu, et extinction du vouloir. Il distribue ces interprétations entre les régimes qu’il appelle judaïque, chrétien, européen et bouddhique. Il s’agit des constructions polémiques de Nietzsche et Deleuze, non d’une description fiable de ces religions ou de leurs fidèles. La transmutation est un problème ultérieur : transformer le principe de l’évaluation.","V, §§2–3 ; PDF pp. 180–188."]];
  function reviseNietzscheBookAudit(page,html){
    if(page!=='work-nietzsche')return html;
    return html.replace(/(<h3\b[^>]*>)([\s\S]*?)(<\/h3>)/g,(m,a,h,b)=>{
      const n=Number(strip(h).match(/^(\d+)\./)?.[1]);
      const row=ntBookAudit.find(x=>x[0]===n);
      if(!row)return m;
      return m+'<div class="bodytext" data-a1-nietzsche-book="'+n+'"><p><b>'+safe(row[1])+'.</b> '+ntBody([row[2]],page).replace(/^<p>|<\/p>$/g,'')+'</p><div class="source-note"><b>Deleuze, Nietzsche et la philosophie</b> · '+safe(row[3])+'</div></div>';
    });
  }


  // Hume V10.94 : relecture transversale à partir du guide de lecture final (7 pages).
  // Les exemples sont des illustrations Atlas ; les repères primaires sont distingués du commentaire de 1953.
  const humeEditorial={
  "author": [
    [
      "Une scène pour comprendre le problème",
      "Au réveil, une lumière, un bruit, une sensation de froid et le souvenir d’un rendez-vous se présentent. Nous sommes habitués à dire que c’est le même moi qui reçoit tout cela. Le déplacement consiste à chercher comment ces perceptions acquièrent une continuité et orientent une conduite, plutôt qu’à supposer cette continuité dès le départ. Ce scénario illustre la reconstruction de Deleuze ; il ne décrit pas une étape réelle de la vie d’un nourrisson. Les situations concrètes de ce dossier sont des illustrations éditoriales et non des citations du philosophe.",
      "T 1.4.6",
      "https://davidhume.org/texts/t/1/4/6"
    ],
    [
      "Une collection n’est pas encore un sujet",
      "Une impression est une perception vive (une douleur, une couleur perçue) ; une idée est une perception généralement moins vive (le souvenir ou l’image de cette douleur). On peut distinguer ces perceptions sans retrouver une impression supplémentaire qui serait le Moi permanent. Le problème n’est pas de nier l’existence des personnes, mais de refuser de faire d’une identité substantielle l’explication de leur unité.",
      "T 1.4.6.1–4",
      "https://davidhume.org/texts/t/1/4/6"
    ],
    [
      "Le rapport n’est pas caché dans les choses",
      "Un portrait peut évoquer un ami, une maison évoquer sa voisine, et de la fumée évoquer un feu. La ressemblance, la proximité et la causalité rendent ces passages familiers ; une image n’est pas pourtant une essence contenant à elle seule toutes les pensées qui pourront lui être associées. Il faut distinguer l’opération qui relie des termes et les termes qu’elle relie. L’extériorité est la formulation philosophique que Deleuze dégage de Hume.",
      "T 1.1.4",
      "https://davidhume.org/texts/t/1/1/4"
    ],
    [
      "Pourquoi le passé devient une attente",
      "Après plusieurs expériences de la chaleur d’une flamme, sa vue fait anticiper la chaleur avant qu’elle ne soit ressentie. Le passé fournit des conjonctions observées ; l’habitude rend la transition vers l’absent spontanée ; la croyance est la manière plus vive dont cette idée est éprouvée. Il ne faut ni réduire la croyance à un calcul statistique ni conclure que les causes physiques n’existent pas.",
      "T 1.3.6",
      "https://davidhume.org/texts/t/1/3/6"
    ],
    [
      "Un moyen n’est pas une fin",
      "Un calcul permet de choisir le trajet le moins long vers un lieu ; il ne fournit pas, à lui seul, le désir d’y aller. Une information peut changer notre action si elle révèle que le moyen ne mène pas à la fin désirée. L’opposition de Hume à une raison souveraine ne signifie donc pas que nous devrions suivre toutes nos impulsions : elle distingue ce qui informe une action et ce qui la motive.",
      "T 2.3.3",
      "https://davidhume.org/texts/t/2/3/3"
    ],
    [
      "Pourquoi la générosité ne suffit pas",
      "Deux familles peuvent chacune être très solidaires et pourtant vouloir réserver la même ressource à leurs membres. La sympathie explique que les affects circulent, mais aussi que leur circulation soit favorisée par proximité, ressemblance et familiarité. Le problème social est celui de la composition de solidarités partielles, et non celui d’un égoïsme absolu à supprimer.",
      "T 2.1.11",
      "https://davidhume.org/texts/t/2/1/11"
    ],
    [
      "Une institution est une solution inventée",
      "Deux voisins utilisent régulièrement un chemin commun. Une convention de passage peut stabiliser leurs attentes sans contrat fondateur ni transformation miraculeuse de leurs sentiments. L’utilité explique le besoin d’un arrangement ; elle ne détermine pas à elle seule lequel. Les règles peuvent aussi être injustes et demander correction : institution ne signifie ni loi naturelle ni approbation automatique.",
      "T 3.2.2",
      "https://davidhume.org/texts/t/3/2/2"
    ],
    [
      "Deux manières de dépasser les cas observés",
      "Une habitude permet d’attendre raisonnablement un bus ; un stéréotype peut également se former à partir de quelques rencontres et être entretenu par des récits. Le mécanisme de généralisation n’assure pas la vérité de ce qu’il produit. Il faut distinguer l’extension rectifiable de l’habitude et le problème beaucoup plus radical de l’existence continue des objets non perçus.",
      "T 1.4.2 (second problème)",
      "https://davidhume.org/texts/t/1/4/2"
    ],
    [
      "Une activité dont nous ne sommes pas l’origine absolue",
      "Attendre la chaleur du feu n’est pas décider de se créer une habitude ; inventer une manière de partager une ressource n’est pas abolir les tendances dont on hérite. Le sujet est constitué passivement quant aux principes et devient actif dans l’usage des relations et des moyens. Croire et inventer désignent ce double dépassement dans la lecture de Deleuze.",
      "Empirisme et subjectivité, V",
      ""
    ],
    [
      "Le présent est plus qu’un instant",
      "Entendre les premières notes d’une mélodie familière peut rendre présente l’attente de la suivante. Se rappeler un concert est autre chose : c’est retrouver un événement passé. Dans le premier cas, le passé modifie la manière de vivre le présent. Deleuze transformera cette distinction dans Différence et répétition ; elle n’équivaut pas encore à la théorie bergsonienne du passé pur.",
      "Empirisme et subjectivité, V ; Différence et répétition, II",
      ""
    ],
    [
      "L’accord pratique ne devient pas une garantie",
      "Nous réglons nos conduites sur les régularités que nous rencontrons, sans pouvoir déduire que toute expérience future sera conforme au passé. Deleuze appelle finalité le problème de la concordance entre les principes humains et la Nature. Ce n’est ni le projet conscient d’un individu, ni la preuve d’une Providence, ni déjà la réponse transcendantale de Kant.",
      "Empirisme et subjectivité, VI et conclusion",
      ""
    ],
    [
      "Trois transformations à ne pas confondre",
      "Dans Différence et répétition, l’habitude devient une synthèse passive du temps ; dans Critique et clinique, le patchwork permet de penser des relations qui ne présupposent pas un Tout organique ; dans Mille Plateaux, l’agencement articule des composantes hétérogènes. Ces rapprochements ont une fonction de lecture : ils ne font pas de Hume l’auteur anticipé de tous ces concepts.",
      "Raccords éditoriaux : DR II ; Critique et clinique, Whitman ; Mille Plateaux, conclusion",
      ""
    ]
  ],
  "moments": [
    [
      "Ce qui reste si l’on ne présuppose pas de Moi",
      "Une couleur, un son, une faim ou un souvenir sont distinguables. Leur simple présence ne démontre ni l’existence d’un centre permanent ni le principe de leur liaison. Le premier moment isole donc le problème à expliquer ; il ne prétend pas que nous vivons effectivement dans une confusion totale."
    ],
    [
      "Passage régulier, non implication logique",
      "Un portrait conduit à penser à son modèle ; deux lieux proches peuvent s’évoquer l’un l’autre. L’association fixe des passages privilégiés dans une imagination qui reste capable d’autres combinaisons. La possibilité d’un rapport ne dit pas encore pourquoi nous croyons à l’existence de ce que nous imaginons."
    ],
    [
      "Le nouveau produit : une attente",
      "Une flamme est présente ; la chaleur peut ne pas l’être encore. Après des expériences répétées, l’idée de chaleur est éprouvée avec une vivacité particulière. Le passage au futur n’est pas contenu dans les cas passés et ne résulte pas d’une démonstration ; c’est l’habitude qui explique la transition."
    ],
    [
      "Les sentiments d’autrui nous affectent inégalement",
      "Une inquiétude vue chez un proche peut nous toucher davantage que celle d’un inconnu. Même une forte bienveillance locale laisse ouverte la question de la coexistence des groupes. La sympathie n’est donc ni l’impartialité ni la justice ; le moment suivant traite précisément de cette insuffisance."
    ],
    [
      "Inventer une médiation",
      "Si deux groupes revendiquent la même ressource, on peut établir des conventions de partage, de propriété ou de priorité. La justice comme schème désigne la forme inventée qui rend possible la composition de ces intérêts. Elle ne s’obtient pas en augmentant simplement la sympathie ; elle ne présuppose pas non plus un contrat originaire."
    ],
    [
      "Une règle doit pouvoir être corrigée",
      "L’instauration d’une règle donne de la stabilité ; sa détermination précise à quels cas elle s’applique ; sa correction évite qu’une extension mécanique produise des effets contraires à son utilité. Cette triple dimension concerne les règles de justice, de gouvernement et de commerce. Le chapitre III explique ce qui rend possible cette généralisation."
    ],
    [
      "La passion devient réfléchie",
      "Un personnage de fiction peut nous émouvoir alors même que nous savons que sa situation n’est pas actuelle. L’imagination peut rendre une tendance présente hors de son exercice immédiat ; elle change ainsi la manière dont nous jugeons et sentons. Ce n’est pas simplement une faculté de produire des images : elle intervient dans le goût, la morale et la formation des règles."
    ],
    [
      "L’habitude peut feindre une expérience",
      "Entendre sans cesse une rumeur ne revient pas à observer plusieurs fois le fait qu’elle décrit. Le langage et l’éducation peuvent cependant donner une force à l’idée répétée. La probabilité philosophique corrige ce débordement en revenant aux conditions effectives de l’expérience. Le préjugé cité dans le tableau est un objet de critique."
    ],
    [
      "La rencontre de la croyance et du désir",
      "Le besoin d’être protégé et l’inférence à une cause peuvent se renforcer mutuellement dans des représentations religieuses. Deleuze y examine le croisement des passions et des opérations de l’entendement. Il ne s’agit pas d’une psychologie exhaustive de toutes les religions ni d’une preuve pour ou contre une croyance particulière."
    ],
    [
      "Pourquoi la difficulté change de niveau",
      "Nous quittons une pièce et supposons que les objets y continuent d’exister. Hume demande ce qui produit cette conviction, non si nous devrions cesser de croire aux objets. Pour Deleuze, la difficulté ne se résout pas comme une erreur factuelle ordinaire : l’imagination soutient une continuité qui excède les perceptions discontinues. Le terme démence appartient ici à l’argument philosophique, non à un diagnostic."
    ],
    [
      "Le résultat de deux constructions",
      "Croire permet d’anticiper ce qui n’est pas présent ; inventer permet de construire les moyens de rendre compatibles des tendances partielles. Le sujet est la puissance acquise de dépasser le donné dans ces deux sens. La formule synthétise des opérations déjà construites : elle n’ajoute pas un Moi qui serait leur cause."
    ],
    [
      "Du cas particulier à la structure du temps",
      "Les premières notes d’une mélodie connue portent l’attente des suivantes. La mémoire d’une audition antérieure peut intervenir, mais le mécanisme de l’habitude consiste à faire agir le passé dans le présent. Cette ligne approfondit le moment 3 : le sujet devient durée et attente plutôt qu’une suite d’instants isolés."
    ],
    [
      "Une situation donne du poids à un rapport",
      "Une personne peut connaître plusieurs voies vers une décision sans qu’aucune soit également désirable. L’association rend les rapports disponibles ; une passion et les circonstances font que l’un d’eux compte effectivement. Les principes sélectionnent certaines impressions et produisent aussi des impressions de réflexion. Il faut distinguer une relation possible et son effectivité singulière."
    ],
    [
      "Pourquoi la pratique fonctionne-t-elle ?",
      "La constitution des habitudes et des institutions n’explique pas encore pourquoi elles rencontrent une Nature dans laquelle nous pouvons agir. L’accord est une question terminale, non une nécessité prouvée : la philosophie peut rendre compte de nos opérations sans démontrer que l’univers a été fait pour elles."
    ]
  ],
  "chapters": [
    [
      "I",
      "À l’entrée : comment passe-t-on de perceptions distinctes à une attente ? Le chapitre construit la croyance, puis rencontre une limite : savoir ou prévoir ne donne pas encore un motif pour agir. Le problème moral impose la deuxième branche.",
      "Moments 1–3"
    ],
    [
      "II",
      "À l’entrée : pourquoi des solidarités locales ne forment-elles pas spontanément une société ? Justice et règles constituent des artifices de composition. Reste à expliquer le pouvoir de l’imagination qu’ils présupposent.",
      "Moments 4–6"
    ],
    [
      "III",
      "À l’entrée : comment une tendance devient-elle une règle applicable à des cas absents ? La réflexion dans l’imagination rend possibles jugement, généralisation et correction, mais aussi les préjugés. Cette ambivalence conduit au cas-limite du chapitre IV.",
      "Moments 7–8"
    ],
    [
      "IV",
      "À l’entrée : existe-t-il un dépassement que la correction ordinaire ne suffit pas à résoudre ? Religion puis croyance à la continuité des objets mettent à l’épreuve les deux systèmes. La pratique continue malgré la difficulté sceptique.",
      "Moments 9–10"
    ],
    [
      "V",
      "À l’entrée : qu’est-ce que les deux branches ont finalement produit ? Croire et inventer définissent le sujet ; l’habitude constitue aussi sa temporalité. Les circonstances préparent l’analyse des principes eux-mêmes.",
      "Moments 11–13"
    ],
    [
      "VI",
      "À l’entrée : que font exactement les principes et pourquoi ne sont-ils pas les conditions a priori de Kant ? Sélection et constitution des impressions expliquent le caractère singulier du sujet. L’accord avec la Nature reste à penser.",
      "Moment 13"
    ],
    [
      "Conclusion",
      "À l’entrée : pourquoi les rapports possibles deviennent-ils des conduites orientées ? La passion rend l’action dissymétrique, et le double schématisme conduit à la finalité. La concordance pratique n’est pas démontrée comme nécessité.",
      "Moment 14"
    ]
  ],
  "workSections": {
    "1": "Lis le livre comme une enquête sur la production de capacités. Une perception actuelle ne contient pas l’événement futur ; une affection pour un proche ne contient pas une règle de coexistence avec tous. La croyance et l’institution sont deux réponses distinctes à ces deux insuffisances. Les scènes proposées dans les quatorze moments sont des illustrations Atlas distinctes des exemples du texte indiqués dans la carte-mère.",
    "2": "La question centrale n’est pas « qui suis-je ? » au sens biographique. Elle porte sur les opérations qui permettent de dire et de faire quelque chose au-delà des perceptions présentes. Chaque question secondaire désigne une difficulté produite par une réponse précédente.",
    "3": "Les trois axiomes ont des fonctions différentes : le sujet produit pose le problème ; l’extériorité des relations interdit de présupposer sa solution ; l’imagination désigne le milieu dans lequel les principes opèrent. Ne les lis pas comme trois doctrines indépendantes.",
    "4": "Les deux branches ne sont ni deux facultés déjà formées ni deux étapes chronologiques. L’entendement explique les passages et anticipations ; la passion et les circonstances expliquent leur orientation pratique. Le chapitre III revient sur leur mécanisme commun.",
    "7": "Les subtilités ne remplacent pas la lecture du tableau : elles distinguent une cause inconnue d’un effet étudiable, un sujet constitué de son activité, et une régularité pratique d’une harmonie nécessaire.",
    "8": "Le glossaire doit conserver les usages propres au livre. Quand une notion réapparaît chez Kant, Bergson ou dans Différence et répétition, compare d’abord sa fonction plutôt que de présumer une définition identique.",
    "9": "Les raccords sont qualifiés : une reprise explicite n’a pas le même statut qu’une comparaison construite par l’Atlas. La contraction dans Différence et répétition est une transformation ; le patchwork et l’agencement sont des rapprochements à examiner sans les rabattre sur la seule association.",
    "10": "Les pages de Deleuze données dans ce dossier proviennent du guide historique. Les références à Hume qui suivent sont des repères primaires distincts ; elles ne certifient pas la pagination ni chaque citation du texte de Deleuze."
  },
  "routes": {
    "route-subject": [
      "Hume / Kant",
      "Deux problèmes de constitution",
      "Chez Hume, les principes d’association et de passion produisent les capacités du sujet dans le donné : l’habitude transforme une succession de cas en attente, les conventions rendent les tendances composables. Kant interroge plutôt les conditions a priori auxquelles les objets d’expérience doivent satisfaire. Deleuze reprendra l’exigence de genèse sans identifier l’empirisme humien, le transcendantal kantien et les singularités préindividuelles de ses œuvres ultérieures."
    ],
    "route-time": [
      "Hume",
      "Le passé agit dans le présent",
      "La répétition de cas ne contient pas en elle-même le cas suivant. L’habitude produit une attente : le sujet est temporel parce que le passé modifie sa manière de vivre le présent. Dans Différence et répétition, Deleuze généralise la contraction en synthèse passive du présent vivant ; le passé pur de Bergson et la troisième synthèse ne sont pas d’autres noms de cette même opération."
    ],
    "route-law": [
      "Hume",
      "De la partialité à l’invention de moyens",
      "La sympathie n’est pas naturellement impartiale. La justice institue des règles permettant à des intérêts partiels de coexister, sans contrat fondateur. L’utilité explique pourquoi des moyens sont nécessaires, pas à elle seule la forme qu’ils prennent. Cette conception éclaire le droit créateur et la jurisprudence chez Deleuze ; un dispositif de pouvoir chez Foucault relève toutefois d’une autre problématique."
    ],
    "route-transc-genesis": [
      "Kant",
      "Pourquoi commencer aussi par Hume ?",
      "Hume demande comment se constitue un sujet qui dépasse l’expérience présente ; Kant demande ce qui légitime le rapport des connaissances aux objets possibles. La genèse réelle recherchée ensuite par Deleuze ne se confond avec aucune des deux solutions. Ce raccord comparatif complète l’étape Kant sans ajouter une fausse filiation Hume–Maïmon."
    ],
    "route-image-thought": [
      "Kant",
      "Un modèle distinct de la raison",
      "Hume met en question la raison comme source autonome des motifs et explique certaines transitions de l’esprit par l’habitude. La critique ultérieure de l’image dogmatique de la pensée chez Deleuze ne se réduit pas à ce naturalisme : elle interroge aussi les rencontres qui forcent à penser. Le rapprochement porte sur le refus d’une pensée souveraine, non sur l’identité des méthodes."
    ]
  },
  "interludes": {
    "interlude-emp-rat": [
      "L’empirisme ne s’oppose pas simplement à la raison",
      "Hume ne renonce pas à raisonner : il explique pourquoi certaines inférences deviennent naturelles, sans les déduire de l’essence des choses. Kant transforme l’accord contingent en question de droit transcendantal. Leibniz pose un autre problème, celui de la raison suffisante et de la compossibilité. Chez Deleuze ces trois machines de pensée restent distinguées."
    ],
    "interlude-prag": [
      "Une communauté à construire",
      "L’artifice humien compose des tendances partielles au moyen d’institutions ; la ligne américaine chez Deleuze explore les rapports extérieurs, les fragments et les communautés à inventer. Le point commun est la production de relations plutôt que leur subordination à un Tout préalable. Hume n’est pas pour autant un pragmatiste historique, et James ou Whitman ne répètent pas sa théorie de la justice."
    ],
    "interlude-french-theory": [
      "Ne pas confondre réception et genèse philosophique",
      "La réception américaine des auteurs français ne doit pas masquer la lecture de Hume par Deleuze dès 1953. Les rapprochements ultérieurs avec le pluralisme américain passent par d’autres textes, notamment ceux sur Whitman et Melville. Une antériorité et une alliance philosophique ne constituent pas une chaîne causale unique."
    ],
    "interlude-phenom": [
      "Deux manières de déplacer la question du sujet",
      "La constitution humienne part de perceptions et de principes qui les affectent. La phénoménologie examine autrement les structures de l’apparaître et de l’intentionnalité. La comparaison éclaire la recherche ultérieure d’un champ transcendantal non personnel chez Deleuze, mais il ne faut pas transformer Hume en phénoménologue avant la lettre."
    ],
    "interlude-analytic": [
      "Une proximité de problème, non d’école",
      "L’analyse humienne de l’inférence causale distingue ce qui est observé de ce qui est attendu. Certains problèmes de l’analyse philosophique ultérieure concernent également les relations et la justification des inférences. Cela ne suffit pas à faire de Deleuze un philosophe analytique ni à réduire le sens et l’événement à cette seule question."
    ]
  },
  "works": {
    "work-dr": [
      "6.",
      "Habitude : une transformation précise",
      "Chez Hume, des cas répétés modifient l’esprit qui les contemple, de sorte qu’il attend le cas suivant. Dans le chapitre II de Différence et répétition, cette contraction est généralisée : le présent vivant et les moi passifs se constituent par synthèse. Ne pas attribuer à Hume les trois synthèses deleuziennes ni confondre Habitus et le passé pur de Bergson."
    ],
    "work-kant": [
      "1.",
      "Hume et Kant : deux statuts de l’accord",
      "Hume explique le dépassement du donné par des principes de la nature humaine, dont l’accord avec la Nature demeure contingent. Kant transforme cette difficulté : les objets d’expérience sont soumis aux conditions a priori de la connaissance. La différence ne tient pas à une préférence pour l’expérience ou la raison, mais au statut de l’accord et au problème de sa légitimité."
    ],
    "work-cc": [
      "6.",
      "Du rapport extérieur au patchwork",
      "Dans le livre sur Hume, les relations ne sont pas déduites des termes ; des principes rendent certaines transitions effectives. Dans l’essai sur Whitman, les fragments se composent sans être les morceaux d’un Tout perdu. Ce rapprochement explicite la construction de rapports et la pluralité sans réduire l’écriture de Whitman à une psychologie associationniste."
    ],
    "work-mp": [
      "X.",
      "Relations et agencements : une comparaison qualifiée",
      "L’extériorité humienne invite à penser la production d’une relation au lieu de la déduire de l’essence de ses termes. Un agencement, chez Deleuze et Guattari, articule des composantes matérielles, expressives, territoriales et des transformations. La comparaison éclaire la composition hétérogène ; elle ne constitue pas une origine historique démontrée de la théorie des agencements."
    ],
    "work-qlp": [
      "10.",
      "Contraction et sensation : deux niveaux",
      "L’habitude humienne explique l’attente en contractant des cas dans le présent ; Différence et répétition étend le problème de la contraction. Dans Qu’est-ce que la philosophie ?, le percept et l’affect artistiques sont des êtres de sensation qui ne se réduisent pas aux perceptions et affections d’un sujet. La continuité du problème ne supprime pas la différence entre ces fonctions."
    ],
    "work-lds": [
      "3.",
      "Genèse humienne et genèses du sens",
      "La genèse humienne vise la constitution du sujet à partir de perceptions et de principes. Les genèses statique et dynamique dans Logique du sens concernent notamment la production du sens, des individus et des personnes, ou le passage des profondeurs à la surface. La comparaison porte sur la priorité de processus constituants, pas sur l’équivalence de leurs mécanismes."
    ]
  },
  "peers": {
    "author-kant": [
      "Contraste sur la constitution",
      "Hume explique comment des principes affectent le donné et constituent un sujet empirique ; Kant détermine les conditions a priori de l’expérience possible. Les deux questions ne sont ni une opposition entre sensations et raison, ni deux formulations du même transcendantal."
    ],
    "author-bergson": [
      "Deux problèmes temporels",
      "Hume rapporte l’attente à l’habitude ; Bergson pense la durée et la conservation du passé en lui-même. Deleuze les transforme dans deux synthèses distinctes de Différence et répétition. La contraction du présent ne suffit pas à rendre compte du passé pur."
    ],
    "author-whitman": [
      "Pluralité et production des rapports",
      "La thèse humienne des relations extérieures à leurs termes éclaire la lecture deleuzienne des fragments et des connexions de Whitman. Ce dernier travaille une poétique et une politique de la camaraderie ; il ne reprend pas simplement les principes d’association de Hume."
    ],
    "author-nietzsche": [
      "Deux genèses non superposables",
      "Hume reconstruit la constitution des capacités du sujet par des principes ; Nietzsche examine les forces et les évaluations qui produisent des types et des valeurs. Le rapprochement est génétique et anti-substantialiste, mais la croyance causale n’est pas la volonté de puissance."
    ]
  },
  "gloss": {
    "Esprit": [
      "Le donné considéré comme collection de perceptions.",
      "Chez Hume lu par Deleuze, l’esprit n’est pas un récipient contenant des impressions : il est cette collection elle-même avant sa qualification par les principes.",
      "I, V"
    ],
    "Sujet": [
      "Le résultat de la constitution, non sa cause.",
      "Le sujet est ce qui devient capable d’inférer et d’inventer. Sa passivité concerne l’action des principes ; son activité concerne le dépassement du donné. Ne pas confondre cette genèse avec le sujet transcendantal kantien.",
      "V"
    ],
    "Principe": [
      "Ce qui affecte le donné et rend certaines opérations possibles.",
      "Un principe sélectionne des impressions et peut en constituer de nouvelles, dites de réflexion. L’empirisme étudie ses effets sans prétendre en connaître la cause ultime.",
      "VI"
    ],
    "Relations extérieures": [
      "Le rapport n’est pas déduit de l’essence des termes.",
      "Deux perceptions distinctes peuvent être reliées sans contenir leur relation comme une nécessité interne. La lecture deleuzienne fait de la production des rapports un problème central ; relation extérieure ne signifie pas arbitraire.",
      "V–VI"
    ],
    "Association": [
      "Régularité des passages d’une idée à l’autre.",
      "Ressemblance, contiguïté et causalité fixent des transitions de l’imagination. Les relations naturelles expliquent des passages spontanés ; les relations philosophiques rendent possibles des comparaisons. Ne pas confondre association, habitude et croyance.",
      "I, V"
    ],
    "Passion": [
      "Ce qui oriente effectivement une conduite.",
      "Les passions directes (désir, aversion, joie, tristesse, par exemple) et indirectes (orgueil, humilité, amour, haine) ne relèvent pas des mêmes rapports. La raison peut informer la conduite, mais ne produit pas seule son motif.",
      "II, VI"
    ],
    "Croyance": [
      "Une idée absente acquiert une vivacité pratique.",
      "Voir un feu après des expériences répétées peut faire attendre sa chaleur. La croyance causale n’est ni une démonstration nécessaire ni le simple acte volontaire d’accepter une proposition.",
      "I, III"
    ],
    "Habitude": [
      "Le passé modifie l’attente dans le présent.",
      "Il ne s’agit pas seulement d’une conduite répétée ni d’un souvenir : les cas observés affectent le sujet qui les contracte. La croyance présuppose cette opération. Dans Différence et répétition, la contraction change de statut.",
      "I, V"
    ],
    "Sympathie": [
      "Transmission des affections, pas impartialité.",
      "Les sentiments d’autrui peuvent devenir vifs pour nous ; proximité, ressemblance et circonstances modulent leur communication. Cette partialité rend nécessaire l’invention de moyens sociaux.",
      "II"
    ],
    "Artifice": [
      "Détour inventé pour composer les tendances.",
      "L’artifice n’est pas un mensonge ni l’opposé absolu de la nature. Il transforme la manière dont des tendances trouvent satisfaction et peut stabiliser une convention.",
      "II–III"
    ],
    "Institution": [
      "Système social de moyens et d’attentes stabilisés.",
      "Une règle de partage rend compatibles des intérêts sans présupposer que tous éprouvent les mêmes sentiments. L’utilité ne suffit pas à déduire sa forme particulière. Ne pas confondre cette genèse avec une analyse foucaldienne des dispositifs.",
      "II"
    ],
    "Règle générale": [
      "Extension et correction des rapports.",
      "Une règle se stabilise, se détermine selon les cas et peut être corrigée. L’imagination étend des rapports au-delà du cas présent ; le risque est qu’une généralisation excède ses conditions effectives.",
      "II–III"
    ],
    "Fiction": [
      "Deux régimes de débordement à distinguer.",
      "Un préjugé peut être rectifié en revenant à l’expérience ; la fiction du Monde comme existence continue et distincte des objets présente un problème plus radical, car elle devient elle-même principe chez Deleuze. Cette analyse ne nie pas l’existence des objets.",
      "III–IV"
    ],
    "Nature humaine": [
      "L’esprit qualifié par les principes.",
      "Elle n’est pas une essence personnelle déjà donnée : association et passion rendent l’esprit relativement constant et capable de conduite. Sa concordance avec la Nature reste une question.",
      "I, VI et conclusion"
    ],
    "Finalité": [
      "La concordance pratique pensée, non démontrée.",
      "Le problème est celui de l’accord contingent entre les principes de la nature humaine et les pouvoirs du donné. Il ne s’agit ni de la finalité spinoziste critiquée comme illusion ni du statut kantien du jugement réfléchissant.",
      "Conclusion"
    ],
    "Schématisme": [
      "La mise en œuvre de rapports selon deux régimes.",
      "L’extension concerne les cas de connaissance ; l’intensité concerne la direction pratique dans une totalité de circonstances. Ce schématisme n’est pas l’application de catégories kantiennes a priori.",
      "Conclusion"
    ],
    "Imagination": [
      "Le milieu où les tendances se réfléchissent.",
      "D’abord collection libre, l’imagination se fixe et produit des passages ; elle rend possible la généralisation et peut aussi déborder ses conditions. Le concept est ici distinct de l’imagination transcendantale kantienne.",
      "I–IV"
    ],
    "Causalité": [
      "L’inférence dépasse les conjonctions observées.",
      "La répétition ne fait pas percevoir une nécessité logique dans les objets. Elle produit une attente par habitude ; cela n’implique pas que les relations physiques soient inexistantes.",
      "I"
    ],
    "Partialité": [
      "La sympathie varie avec les relations et les circonstances.",
      "L’amour de ses proches n’entraîne pas naturellement une égale considération pour tous. L’institution compose ces orientations au lieu de supposer leur effacement.",
      "II"
    ],
    "Circonstance": [
      "Ce qui fait qu’un rapport possible devient effectif ici.",
      "Les principes rendent des rapports disponibles ; les circonstances et passions sélectionnent ceux qui déterminent une conduite singulière. D’où l’importance d’une science du particulier.",
      "V–VI"
    ],
    "Vivacité": [
      "L’intensité vécue d’une idée, pas un contenu supplémentaire.",
      "La même idée peut être librement imaginée ou crue. Dans l’inférence causale, une impression présente communique une force particulière à l’idée absente via une relation stabilisée par l’habitude. Une forte vivacité n’est pas à elle seule une preuve de vérité.",
      "I, III"
    ],
    "Justice": [
      "Une composition artificielle de sympathies partielles.",
      "La justice stabilise des rapports de possession, de transfert et de promesse. Son caractère artificiel ne signifie pas qu’elle est mensongère ou inutile : elle répond à des problèmes auxquels la sympathie naturelle ne suffit pas.",
      "II"
    ],
    "Utilité": [
      "Ce qui motive l’invention d’un moyen, sans en déterminer toute la forme.",
      "Un besoin commun peut être satisfait par plusieurs arrangements. Les circonstances, la coutume et l’imagination expliquent pourquoi une règle particulière s’institue. Ne pas réduire l’utilité à l’intérêt immédiat d’un individu.",
      "II, conclusion"
    ],
    "Droit": [
      "Des règles instituées et des cas à déterminer.",
      "L’application d’une règle de propriété, de transfert ou de prescription exige de déterminer les rapports qui comptent dans le cas. La règle peut être révisée ; le droit n’est pas déduit d’une loi naturelle première. Le raccord à la jurisprudence deleuzienne est une transformation.",
      "II–III"
    ],
    "Réflexion": [
      "Le retour d’une tendance ou d’une règle sur ses conditions.",
      "Une passion réfléchie dans l’imagination peut dépasser sa situation immédiate ; une règle corrective examine à quelles circonstances une généralisation peut valablement s’appliquer. Cette opération n’exige pas un Moi souverain situé hors de l’imagination.",
      "III"
    ],
    "Raison": [
      "Une activité réglée, non une source autonome des fins.",
      "Raisonner peut établir des rapports, orienter les moyens et corriger une croyance ; cela ne suffit pas à produire le désir d’agir. Ce statut humien ne se confond pas avec la législation des facultés de Kant.",
      "I, III, conclusion"
    ],
    "Probabilité philosophique": [
      "Correction des inférences à partir des cas effectivement observés.",
      "Une répétition verbale peut produire une conviction sans expérience correspondante. La probabilité philosophique examine la diversité et la constance des observations et rectifie les extensions abusives ; elle présuppose déjà le fonctionnement de l’habitude.",
      "III"
    ],
    "Religion": [
      "Un lieu où les deux branches de l’imagination se croisent.",
      "La lecture de Deleuze distingue l’extension des passions et celle de l’inférence causale dans les représentations religieuses. Il s’agit d’une analyse philosophique située des mécanismes de croyance, non d’une description exhaustive des traditions ou des croyants.",
      "IV"
    ],
    "Monde": [
      "Le problème de l’existence continue et distincte des objets.",
      "Même lorsqu’un objet n’est plus perçu, nous supposons qu’il continue d’exister. Hume recherche les causes de cette croyance ; Deleuze analyse le statut singulier d’une fiction devenue principe. Il ne faut pas transformer cette enquête en affirmation que les objets n’existent pas.",
      "IV"
    ],
    "Scepticisme": [
      "La reconnaissance des limites de la justification théorique.",
      "L’examen des croyances peut dévoiler une difficulté que la raison ne résout pas intégralement. La vie ordinaire et les dispositions naturelles continuent cependant à orienter les conduites. Le scepticisme humien n’est donc pas une suspension définitive de toute action.",
      "IV"
    ],
    "Démence": [
      "Un terme philosophique pour la contradiction de principes.",
      "Dans la lecture de Deleuze, la croyance au Monde soutient la continuité des objets alors que l’analyse de la perception ne donne pas cette continuité comme impression. Le conflit ne se résout pas comme une erreur ordinaire. Ne jamais utiliser ce concept comme diagnostic clinique.",
      "IV"
    ],
    "Atomisme": [
      "La séparabilité des perceptions et la structure du donné.",
      "L’analyse distingue des perceptions et des minima sensibles, sans présupposer une substance qui les porterait. Il ne s’agit pas d’une théorie physique de particules ni d’une négation de toute structure : les perceptions ont aussi des distributions spatio-temporelles.",
      "I, V"
    ],
    "Relation naturelle": [
      "Un passage spontané d’une idée à une autre.",
      "La vue d’un portrait peut évoquer le modèle. Ressemblance, contiguïté et causalité expliquent la facilité de certains passages ; la relation ne se réduit pas à une comparaison volontaire de deux idées.",
      "I, V"
    ],
    "Relation philosophique": [
      "Un rapport dans lequel des termes sont comparés.",
      "Comparer deux longueurs, deux dates ou deux qualités ne revient pas nécessairement à suivre un passage spontané de l’imagination. Certaines relations, notamment la ressemblance et la causalité, peuvent être envisagées dans les deux sens : naturel et philosophique.",
      "V"
    ]
  },
  "timeGloss": [
    "Temps / mémoire / attente",
    "Le souvenir conserve un ancien présent ; l’habitude contracte le passé dans le présent vécu et ouvre une attente. L’exemple d’une mélodie familière distingue se souvenir de l’audition et attendre la note suivante. Dans Différence et répétition, cette opération devient première synthèse passive du temps ; le passé pur de Bergson relève d’un problème différent.",
    "V ; moment 12"
  ]
};
  const humeWork='Empirisme et subjectivité';
  const humeLink=(p,label)=>'<button type="button" class="term-link" onclick="go(\''+safe(p)+'\')">'+safe(label)+'</button>';
  const humeLinks=()=>humeLink('author-hume','David Hume')+' · '+humeLink('work-es',humeWork);
  const humeParagraph=(type,key,title,body,ref='',url='')=>'<div class="bodytext" data-a1-hume-'+type+'="'+safe(key)+'"><p><b>'+safe(title)+'.</b> '+safe(body)+'</p>'+(ref?'<div class="source-note"><b>Repère</b> · '+(url?'<a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">Hume, '+safe(ref)+'</a>':safe(ref))+'</div>':'')+'</div>';
  function humeAtHeading(html,matcher,make){
    let changed=false;
    return html.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g,(m,h)=>{
      if(changed||!matcher(strip(h)))return m;changed=true;return m+make();
    });
  }
  function humeAtNumber(html,kind,items){
    return html.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g,(m,h)=>{
      const n=Number(strip(h).match(/^(\d+)\./)?.[1]);const row=items[n-1];if(!row)return m;
      return m+humeParagraph(kind,n,...row);
    });
  }
  function humeReciprocals(page){
    const pairs=[['work-dr','Différence et répétition'],['work-kant','La philosophie critique de Kant'],['work-cc','Critique et clinique'],['work-mp','Mille Plateaux'],['work-qlp','Qu’est-ce que la philosophie ?'],['work-lds','Logique du sens']];
    const peers=[['author-kant','Kant'],['author-bergson','Bergson'],['author-whitman','Whitman'],['author-nietzsche','Nietzsche']];
    const routes=[['route-subject','Sujet'],['route-time','Temps'],['route-law','Loi et institution'],['route-transc-genesis','Condition et genèse'],['route-image-thought','Image de la pensée']];
    const interludes=[['interlude-emp-rat','Empirisme / rationalisme'],['interlude-prag','Pragmatisme américain'],['interlude-french-theory','French Theory'],['interlude-phenom','Phénoménologie'],['interlude-analytic','Philosophie analytique']];
    const group=(title,rows)=>'<h4>'+title+'</h4><div class="a1matrix-links">'+rows.filter(([p])=>typeof PAGE_HANDLERS[p]==='function').map(([p,label])=>humeLink(p,label)).join('')+'</div>';
    return '<section class="section-card" data-a1-hume-rhizome="'+safe(page)+'"><h3>Prolonger Hume dans l’Atlas</h3><div class="bodytext"><p>Les liens distinguent reprises explicites, transformations et comparaisons éditoriales. Ils ne constituent pas une chaîne d’influences. Les dossiers de destination expliquent le rapport en retour.</p></div>'+group('Œuvres et transformations',pairs)+group('Confrontations et alliances',peers)+group('Routes',routes)+group('Milieux intellectuels',interludes)+'</section>';
  }
  function reviseHumeTerritory(page,html){
    if(page==='author-hume'){
      html=humeAtNumber(html,'author',humeEditorial.author);
      html=html.replace('</main>',humeReciprocals(page)+'</main>');
    }
    if(page==='work-es'){
      html=html.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g,(m,h)=>{
        const n=Number(strip(h).match(/^(\d+)\./)?.[1]);const txt=humeEditorial.workSections[n];
        return txt?m+humeParagraph('section',n,'Fil de lecture',txt)+(n===8?'<p class="bodytext"><button type="button" class="term-link" onclick="openTerm(\'Temps / mémoire / attente\')">Temps / mémoire / attente</button> — le moment 12 radicalise le moment 3.</p>':''):m;
      });
      // Ajouter le mode d'emploi dans les articles, sans modifier l'amorce reconnue par la carte-mère.
      html=html.replace(/(<article class="moment"><div class="moment-head"><div class="moment-no">(\d+)<\/div>[\s\S]*?<\/div><\/div><\/div>)(<div class="explain">)/g,(m,a,n,b)=>{
        const row=humeEditorial.moments[Number(n)-1];return row?a+humeParagraph('moment',n,...row)+b:m;
      });
      html=html.replace(/(<div class="chapter"><h4>)([\s\S]*?)(<\/h4>)/g,(m,a,h,b)=>{
        const t=strip(h);const row=humeEditorial.chapters.find(r=>r[0]==='Conclusion'?t.startsWith('Conclusion'):t.startsWith('Chapitre '+r[0]+' '));
        return row?m+humeParagraph('chapter',row[0],'Avant de lire · '+row[2],row[1]):m;
      });
      html=html.replace('</main>',humeReciprocals(page)+'</main>');
      html=humeAtHeading(html,h=>h.startsWith('10.'),()=>'<div class="bodytext" data-a1-hume-sources><h4>Textes de Hume à confronter à la lecture de Deleuze</h4><p>Le Traité de la nature humaine (1739–1740) et l’Enquête sur l’entendement humain (1748) ne sont pas le livre de Deleuze (1953). Les liens ci-dessous sont des repères ciblés, non une concordance exhaustive des citations.</p><ul>'+humeEditorial.author.filter(r=>r[3]).map(r=>'<li><a href="'+safe(r[3])+'" target="_blank" rel="noopener noreferrer">'+safe(r[2])+'</a> — '+safe(r[0])+'</li>').join('')+'</ul><p><a href="https://davidhume.org/texts/e/5" target="_blank" rel="noopener noreferrer">Enquête, V — solution sceptique</a>.</p></div>');
    }
    const route=humeEditorial.routes[page];
    if(route){
      html=humeAtHeading(html,h=>h===route[0],()=>humeParagraph('route',page,route[1],route[2])+'<p class="stage-ref">'+humeLinks()+'</p>');
    }
    const inter=humeEditorial.interludes[page];
    if(inter){
      html=humeAtHeading(html,h=>h==='Où il déplace le problème',()=>humeParagraph('interlude',page,...inter)+'<p class="bodytext">'+humeLinks()+'</p>');
    }
    const work=humeEditorial.works[page];
    if(work){
      html=humeAtHeading(html,h=>h.startsWith(work[0]+' '),()=>humeParagraph('work',page,work[1],work[2])+'<p class="bodytext">'+humeLinks()+'</p>');
    }
    const peer=humeEditorial.peers[page];
    if(peer){
      html=html.replace('</main>','<section class="section-card"><h3>Hume — '+safe(peer[0])+'</h3>'+humeParagraph('peer',page,'Raccord qualifié',peer[1])+'<p class="bodytext">'+humeLinks()+'</p></section></main>');
    }
    return html;
  }
  if(typeof GLOSS_CONTEXTS!=='undefined'&&typeof GLOSS!=='undefined'){
    for(const [name,[hook,lead,chapter]] of Object.entries(humeEditorial.gloss)){
      const g=GLOSS[name];if(!g)continue;
      const previous=GLOSS_CONTEXTS[name]?.[humeWork];
      const definition=lead+(previous?.definition?' '+previous.definition:'');
      addGlossContext(name,humeWork,{...previous,hook,definition,sources:'Empirisme et subjectivité, '+chapter+' (guide Atlas ; pagination non recollationnée).'});
    }
    // Le guide réunit temps, mémoire et attente dans une même entrée ; conserver ce rapport sans écraser d'autres régimes.
    const [name,definition,chapter]=humeEditorial.timeGloss;
    if(!GLOSS[name])GLOSS[name]={hook:'Le passé peut être remémoré ou agir dans le présent comme attente.',definition,steps:[['Mémoire','Conserve un ancien présent.'],['Habitude','Contracte le passé dans le présent.'],['Attente','Ouvre le présent vers l’avenir.']],connections:[['Avec Habitude','La synthèse temporelle radicalise la croyance causale.']],guardrail:'Ne pas identifier cette contraction avec le passé pur bergsonien.',sources:'Empirisme et subjectivité, '+chapter};
    addGlossContext(name,humeWork,{hook:GLOSS[name].hook,definition,sources:'Empirisme et subjectivité, '+chapter});
  }


  // Kant V10.95 — passages de lecture, raccords qualifiés et régimes locaux.
  const kantEditorial={
  "author": [
    [
      "Changer de question",
      "Au lieu de demander directement si le monde est tel que nous le pensons, Kant demande à quelles conditions quelque chose peut être connu comme objet. La critique examine les droits de nos prétentions, et non seulement leurs résultats."
    ],
    [
      "Un tribunal sans juge extérieur",
      "Une théorie peut produire elle-même les raisons de ses erreurs. La raison doit donc examiner ses propres intérêts, ses pouvoirs et ses limites ; ni l’expérience seule ni une autorité transcendante ne décide à sa place."
    ],
    [
      "La finitude comme condition",
      "Nous ne créons pas ce que nous percevons : il nous faut recevoir un donné. L’espace et le temps sont les formes de cette réception. C’est parce que notre connaissance est finie que le problème de la liaison entre ce qui est reçu et ce qui est pensé se pose."
    ],
    [
      "Deux sens de faculté",
      "Connaître, désirer et sentir désignent trois relations de la représentation. Sensibilité, imagination, entendement et raison désignent des sources ou pouvoirs distincts. Deleuze croise ces deux listes plutôt que de les superposer."
    ],
    [
      "Relier puis unifier",
      "En regardant une maison, tu parcours successivement ses parties et les retiens ensemble. L’imagination opère cette liaison ; l’entendement donne les règles selon lesquelles le divers appartient à un objet. L’unité de la synthèse n’est pas sa simple exécution."
    ],
    [
      "Penser sans connaître",
      "Chercher l’ensemble des causes est légitime comme orientation de la recherche. Prétendre connaître la totalité du monde comme un objet donné dépasse ce qui peut être rencontré dans l’expérience. Une Idée régulatrice n’est pas une invention arbitraire."
    ],
    [
      "La liberté n’est pas un trou dans la causalité",
      "Un acte peut être considéré comme événement soumis aux lois naturelles et comme action dont un agent rationnel répond. La loi morale donne à la liberté une réalité pratique, non une connaissance théorique de la chose en soi."
    ],
    [
      "L’accord caché",
      "Connaître suppose que des facultés différentes coopèrent. Mais comment leur coopération est-elle possible ? La troisième Critique fait du libre accord, plutôt que de la domination d’une faculté, le problème à expliquer."
    ],
    [
      "Un échec qui révèle une puissance",
      "Devant l’immensité, l’imagination peut poursuivre son appréhension mais échoue à tout rassembler simultanément. La raison fait surgir l’exigence d’une totalité que l’imagination ne peut présenter adéquatement. Le sublime n’est pas un synonyme de grandiose."
    ],
    [
      "La forme donne à penser",
      "Une œuvre peut susciter plus de pensée que ce qu’une formule conceptuelle arrive à épuiser. Kant distingue le jugement de goût, le symbole et les Idées esthétiques du génie : l’art ne se réduit ni à la transmission d’un message ni à une agréable stimulation."
    ],
    [
      "Penser un organisme sans inventer un créateur",
      "Dans un organisme, les parties se rendent mutuellement possibles. Nous le réfléchissons comme une fin naturelle, mais cela ne démontre ni l’existence d’un dessein divin ni un mécanisme causal supplémentaire."
    ],
    [
      "La nature et les conditions de la liberté",
      "Des rivalités peuvent conduire les êtres humains à former des institutions. Cette histoire des conditions de la liberté ne signifie pas que les conflits sont moralement bons ni que la nature garantit la vertu."
    ],
    [
      "Distinguer reprise et renversement",
      "Deleuze reprend la question des conditions, mais veut expliquer la production de l’expérience réelle plutôt que seulement les conditions de sa possibilité. Le sublime annonce une discordance que Différence et répétition déplace ; Kant n’est pas déjà deleuzien."
    ]
  ],
  "work": [
    [
      "Lire une seule machine",
      "Imagine l’océan : tu peux en étudier les vagues, réfléchir à ton devoir envers une personne en difficulté, ou éprouver son immensité. Le même monde donne lieu à des régimes distincts ; ce ne sont pas trois étapes de développement."
    ],
    [
      "La question qui commande tout",
      "Pour chaque Critique, distinguer la faculté au premier sens, l’intérêt de la raison, la faculté qui légifère et les rôles des autres. Une faculté supérieure trouve sa loi en elle-même : cela ne la rend pas infinie."
    ],
    [
      "Comparer, pas mémoriser",
      "Dans la connaissance, l’entendement domine ; dans la pratique, la raison domine ; dans le jugement esthétique, aucune faculté-source ne légifère sur l’objet. La comparaison révèle pourquoi il ne suffit pas d’apprendre une définition isolée de l’imagination."
    ],
    [
      "Deux passages, pas deux fusions",
      "L’accord déterminé suppose un libre accord ; la réalisation de la liberté exige de penser une nature qui puisse en recevoir les effets. Ces deux problèmes expliquent pourquoi la troisième Critique est à la fois génétique et médiatrice."
    ],
    [
      "Une lecture en cinq mouvements",
      "Lis l’introduction, puis les trois chapitres parallèles et la conclusion. À chaque étape, retrouve le problème qui reste ouvert et rend la suivante nécessaire ; le tableau central sert de boussole."
    ],
    [
      "Les distinctions à ne pas perdre",
      "Phénomène n’est pas illusion ; liberté pratique n’est pas connaissance nouménale ; désintéressement n’est pas indifférence ; finalité réfléchie n’est pas preuve d’une intention divine. Le langage technique permet ici de séparer des problèmes différents."
    ],
    [
      "Assimiler les notions en situation",
      "Pour chaque concept, invente un exemple et un contre-exemple. Si tu peux expliquer pourquoi une image d’un triangle n’est pas le schème du triangle, ou pourquoi la beauté n’est pas l’utilité, tu comprends une opération plutôt qu’un mot."
    ],
    [
      "Deux philosophies, plusieurs transformations",
      "Hume explique la constitution du sujet dans le donné ; Kant demande les conditions nécessaires de l’expérience ; Deleuze cherche ensuite des conditions génétiques de l’expérience réelle. Ne pas transformer ces différences en une simple succession de progrès."
    ],
    [
      "Lire les textes à deux voix",
      "Les repères paginés concernent le livre de Deleuze. Ses thèses interprétatives ne doivent pas être attribuées indistinctement à Kant. Les citations des trois Critiques dans le livre permettent de revenir aux textes kantiens."
    ]
  ],
  "chapters": [
    [
      "La méthode transcendantale",
      "Pourquoi la raison doit-elle juger elle-même de ses fins ?",
      "Deux sens de faculté → autonomie → problème de la législation. Repères : p. 5–17."
    ],
    [
      "Rapport des facultés dans la Critique de la raison pure",
      "Comment une expérience peut-elle valoir comme connaissance d’un objet ?",
      "A priori → droit → synthèse → schème → Idées → sens commun → illusion. Repères : p. 19–41."
    ],
    [
      "Rapport des facultés dans la Critique de la raison pratique",
      "Comment une action peut-elle être déterminée par une loi sans intérêt empirique ?",
      "Loi morale → liberté → type → sens commun moral → réalisation → postulats. Repères : p. 42–66."
    ],
    [
      "Rapport des facultés dans la Critique du Jugement",
      "Comment un sentiment singulier peut-il prétendre être communicable sans concept ?",
      "Beau → sublime → genèse → symbole → génie → jugement réfléchissant → téléologie. Repères : p. 67–96."
    ],
    [
      "Les fins de la raison",
      "Comment une liberté non soumise au mécanisme peut-elle se réaliser dans la nature ?",
      "Doctrine des facultés → trois fins → histoire et conditions institutionnelles. Repères : p. 97–108."
    ]
  ],
  "links": {
    "author-hume": [
      "Hume et Kant",
      "La répétition des cas explique la croyance causale chez Hume ; chez Kant, la catégorie de causalité conditionne l’expérience objective d’une succession. Le problème de droit n’est pas une régularité psychologique."
    ],
    "author-maimon": [
      "Maïmon et la genèse",
      "Maïmon interroge le rapport entre le donné sensible et les règles qui le déterminent. Cette exigence génétique transforme le problème kantien sans simplement l’annuler."
    ],
    "author-nietzsche": [
      "Nietzsche et la critique",
      "La critique kantienne examine les droits de la raison ; dans Nietzsche et la philosophie, III, §§8–10, Deleuze reconnaît l’invention kantienne de la critique immanente et de la philosophie législatrice, mais lui reproche de présupposer les facultés et les valeurs qu’elle devrait engendrer. La généalogie interroge la valeur des évaluations et les forces qui les produisent ; elle ne se réduit pas à une critique extérieure par les passions."
    ],
    "author-bergson": [
      "Bergson et le temps",
      "La forme a priori du temps chez Kant n’est pas la durée qualitative de Bergson. Leur confrontation oblige à distinguer condition de l’expérience et nature du temps vécu."
    ],
    "work-nietzsche": ["Critique immanente et genèse interne","Dans le chapitre III, §§8–10, Deleuze reconnaît deux inventions de Kant : la critique intérieure à la raison et la philosophie législatrice. Il reproche toutefois au kantisme de limiter les prétentions sans mettre en question la valeur de la connaissance, de la morale et de la religion elles-mêmes. La volonté de puissance devient, dans sa lecture de Nietzsche, un principe génétique interne plutôt qu’une condition transcendantale. Cela ne signifie ni que toute connaissance soit arbitraire, ni que penser exige de renoncer à la pensée rationnelle. Repère : Nietzsche et la philosophie, III, §§8–10."],
    "work-es": [
      "Du fait au droit",
      "Hume explique comment le sujet dépasse le donné ; Kant demande pourquoi le donné de l’expérience doit être soumis à des formes a priori."
    ],
    "work-dr": [
      "De l’accord à la discordance",
      "Le sublime kantien donne à voir un accord dans le désaccord. Deleuze radicalise ce motif : une rencontre force les facultés à un exercice propre, sans sens commun directeur."
    ],
    "work-lds": [
      "Disjonction et pensée",
      "Le syllogisme disjonctif kantien totalise des déterminations possibles ; Deleuze déplace le problème vers une synthèse disjonctive affirmative qui ne se réduit pas à l’exclusion logique."
    ],
    "work-ao": [
      "Critique des synthèses",
      "Deleuze et Guattari transposent l’examen critique des usages légitimes et illégitimes aux synthèses de l’inconscient. Ce n’est pas une application de la morale kantienne."
    ],
    "work-cc": [
      "Kant et les quatre formules",
      "Le temps, le moi, la loi et le dérèglement des facultés sont repris comme lignes de transformation littéraire et philosophique, non comme résumé des trois Critiques."
    ],
    "work-foucault": [
      "Conditions et histoire",
      "Les conditions historiques de visibilité et d’énonciation chez Foucault ne sont pas des formes a priori universelles du sujet kantien."
    ],
    "route-transc-genesis": [
      "Condition ou genèse ?",
      "Kant fonde le droit d’appliquer les formes a priori à l’expérience ; Maïmon et Deleuze interrogent la genèse de ce qui est donné et pensé."
    ],
    "route-subject": [
      "Le sujet et le Je pense",
      "L’unité transcendantale de l’aperception n’est ni le moi empirique ni une âme connue comme substance. Elle ne coïncide pas avec le sujet produit chez Hume."
    ],
    "route-image-thought": [
      "Accord ou rencontre",
      "Kant maintient le sens commun comme condition de communicabilité ; le sublime rend possible une autre relation des facultés que Deleuze radicalise dans sa critique de la récognition."
    ],
    "route-time": [
      "Temps et finitude",
      "Le temps est forme du sens interne chez Kant, non une propriété des choses en soi. Deleuze exploite ensuite la forme pure du temps pour penser la fêlure du Je."
    ],
    "route-law": [
      "Loi morale et institution",
      "La loi morale kantienne tire son autorité de la raison pratique ; l’institution humienne organise les tendances et la critique nietzschéenne interroge la valeur de la loi."
    ],
    "route-history-becoming": [
      "Histoire et finalité",
      "La ruse de la nature rend pensables les conditions historiques de la liberté ; le devenir deleuzien ne se réduit pas à une histoire orientée vers un but final."
    ],
    "route-difference": [
      "Différence et conditionnement",
      "La critique des formes de la représentation ne revient pas à nier la révolution kantienne. Deleuze demande des conditions qui produisent la différence réelle."
    ],
    "interlude-emp-rat": [
      "La double rupture",
      "Kant refuse de réduire la raison à un instrument des fins naturelles et refuse de lui imposer un Bien extérieur comme tribunal. Les intérêts de la raison doivent être déterminés par la critique."
    ],
    "interlude-phenom": [
      "Deux usages du transcendantal",
      "La recherche phénoménologique des conditions de manifestation n’est pas identique à la doctrine kantienne des facultés ; distinguer les méthodes plutôt que ranger les auteurs sous un seul mot."
    ],
    "interlude-struct": [
      "Conditions non psychologiques",
      "Comparer les conditions transcendantales et les structures impersonnelles peut éclairer le déplacement du sujet, sans réduire la structure à une catégorie kantienne."
    ],
    "interlude-psy": [
      "Critique de l’usage des synthèses",
      "L’Anti-Œdipe réemploie le geste critique contre les usages illégitimes des synthèses de désir ; la psychanalyse et la morale kantienne ne sont pas un même régime."
    ],
    "interlude-french-theory": [
      "Héritage transformé",
      "La question kantienne des conditions traverse des lectures françaises hétérogènes. Chez Deleuze, le problème de la genèse et de l’exercice discordant déplace la simple reconnaissance."
    ],
    "interlude-analytic": [
      "Comparaison délimitée",
      "Le statut de l’a priori et de l’objectivité ouvre une confrontation avec certaines philosophies analytiques, sans supposer un héritage unique ni confondre analyse logique et critique transcendantale."
    ]
  },
  "gloss": {
    "Entendement": [
      "Donner la règle de l’unité.",
      "Il légifère sur les phénomènes par les catégories dans le régime spéculatif ; il juge par analogie dans la pratique et s’accorde librement avec l’imagination dans le beau.",
      "I–III"
    ],
    "Imagination": [
      "Relier ce qui est donné.",
      "Elle synthétise et schématise sous l’entendement ; dans le beau elle réfléchit librement, dans le sublime elle rencontre sa limite. Ne pas la réduire à la fantaisie.",
      "I, III"
    ],
    "Raison": [
      "Penser l’inconditionné et déterminer des fins.",
      "Elle régule la connaissance par ses Idées et légifère elle-même dans l’intérêt pratique. Le sublime engage un rapport direct avec l’imagination.",
      "I–III"
    ],
    "Liberté": [
      "Agir sous une loi que la raison se donne.",
      "La loi morale détermine pratiquement la liberté comme causalité nouménale ; il ne s’agit pas de connaître théoriquement cette causalité.",
      "II"
    ],
    "Schème": [
      "Une règle, pas une image.",
      "L’imagination donne une détermination spatio-temporelle correspondant à une catégorie ; une image particulière ne saurait valoir comme règle universelle.",
      "I"
    ],
    "Type": [
      "Une analogie pour éprouver une maxime.",
      "La forme de la légalité naturelle sert de type à la loi morale, sans intuition sensible de la liberté. La comparaison n’est pas le principe qui détermine la volonté.",
      "II"
    ],
    "Sens commun": [
      "Une coopération des facultés.",
      "Accord a priori qui rend possible la communicabilité, déterminé dans la connaissance et la pratique, libre dans le jugement esthétique. Ce n’est ni opinion majoritaire ni bon sens empirique.",
      "I–III"
    ],
    "Loi morale": [
      "Une loi indépendante d’un plaisir recherché.",
      "La raison pratique détermine la volonté par la forme universelle de la loi, non par un bien ou un intérêt préalable.",
      "II"
    ],
    "Respect": [
      "L’effet de la loi sur la sensibilité.",
      "Le respect ne fonde pas la loi morale ; il exprime notamment la limitation des inclinations et de la présomption par la loi.",
      "II"
    ],
    "Souverain Bien": [
      "Penser la réunion de la vertu et du bonheur.",
      "L’accord du bonheur avec la dignité d’être heureux engage les postulats pratiques ; il n’est ni le principe de la moralité ni une promesse de bonheur immédiat.",
      "II"
    ],
    "Héautonomie": [
      "Le jugement se donne une règle à lui-même.",
      "Le jugement réfléchissant légifère sur sa manière de réfléchir, non sur un domaine d’objets.",
      "III"
    ],
    "Sublime": [
      "Une limite de l’imagination éprouvée.",
      "L’immensité ou la puissance occasionne un rapport discordant avec la raison ; la peine et le plaisir ne se réduisent pas à une sensation intense.",
      "III"
    ],
    "Symbolisme": [
      "Présenter indirectement une Idée.",
      "Une analogie de réflexion fait penser au-delà du concept de l’objet sensible ; elle ne livre pas une intuition adéquate de l’Idée rationnelle.",
      "III"
    ],
    "Génie": [
      "Créer une matière qui donne à penser.",
      "Le génie donne à l’art des Idées esthétiques, des représentations de l’imagination auxquelles aucun concept déterminé n’est adéquat.",
      "III"
    ],
    "Jugement déterminant": [
      "Le concept est donné.",
      "Il rapporte un particulier à un universel disponible ; la question de l’application reste néanmoins un problème.",
      "III"
    ],
    "Jugement réfléchissant": [
      "Le particulier est donné, la règle est à chercher.",
      "Il cherche l’universel à partir du particulier. Dans le goût, la réflexion demeure libre de concept déterminé ; en téléologie elle recourt à la fin naturelle.",
      "III"
    ],
    "Fin naturelle": [
      "Réfléchir une organisation réciproque.",
      "Dans un organisme les parties sont pensées comme se produisant les unes les autres sous l’idée du tout. C’est un principe de réflexion, non une preuve théologique.",
      "III"
    ],
    "Entendement archétype": [
      "Penser la limite de notre entendement discursif.",
      "L’idée d’un entendement intuitif permet de réfléchir le rapport du tout aux parties sans affirmer que nous possédons une telle connaissance.",
      "III"
    ],
    "Fin dernière": [
      "La raison d’existence d’une chose.",
      "Elle n’établit pas à elle seule la valeur absolue de cette existence ; la distinguer du but final.",
      "Conclusion"
    ],
    "But final": [
      "Une fin qui ne dépend pas d’une autre fin.",
      "Kant rapporte ce statut à l’être humain en tant qu’être moral, non à sa seule existence biologique ou à son bonheur.",
      "Conclusion"
    ],
    "Ruse de la Nature": [
      "Des mécanismes rendent possible une fin qui les dépasse.",
      "Le conflit des tendances et la formation d’institutions peuvent préparer les conditions de réalisation de la liberté sans constituer eux-mêmes une action morale.",
      "Conclusion"
    ],
    "Intérêt du beau": [
      "Un intérêt qui s’ajoute au plaisir pur.",
      "Le goût reste désintéressé ; l’intérêt rationnel concerne l’accord contingent de la nature avec notre libre réflexion et sa portée morale.",
      "III"
    ],
    "Méta-esthétique matérielle": [
      "Le problème de la matière qui anime le goût.",
      "Le symbolisme naturel et le génie font intervenir une matière qui donne à penser. Distinguer ce problème de la simple forme du jugement pur.",
      "III"
    ]
  }
};
  const kantTitle='La philosophie critique de Kant';
  const kantLinks=()=>humeLink('author-kant','Kant')+' · '+humeLink('work-kant',kantTitle);
  const kantNote=(kind,key,row)=>'<div class="bodytext" data-a1-kant-'+kind+'="'+safe(key)+'"><p><b>'+safe(row[0])+'.</b> '+safe(row[1])+'</p></div>';

  // Intertitres et pages vérifiés sur la table des matières du texte primaire.
  const kantPrimarySections=[
  [
    [
      5,
      "La Raison selon Kant",
      "La critique porte sur les fins propres de la raison, et non seulement sur l’efficacité de ses moyens. Une fin imposée de l’extérieur ne permettrait pas à la raison de juger elle-même de sa valeur.",
      "Pourquoi distinguer les rapports que peut prendre une représentation ?"
    ],
    [
      8,
      "Premier sens du mot faculté",
      "Une même représentation peut servir à connaître un objet, à le produire par une action ou à éprouver un plaisir ou une peine. Ces rapports peuvent se mêler dans les faits, mais doivent être distingués en droit.",
      "Chacun peut-il trouver sa loi en lui-même ?"
    ],
    [
      9,
      "Faculté de connaître supérieure",
      "Dire que cette ligne est blanche dépend d’une observation ; affirmer, dans la géométrie kantienne, que la droite est le plus court chemin engage une règle a priori. La connaissance supérieure implique une synthèse nécessaire, non une simple répétition de cas.",
      "Le désir peut-il devenir autonome de la même façon ?"
    ],
    [
      11,
      "Faculté de désirer supérieure",
      "Même l’idée a priori d’un objet ne suffit pas : si je le veux pour le plaisir attendu, ma volonté reste déterminée empiriquement. L’autonomie exige que la forme de la loi, non la matière désirée, détermine la volonté.",
      "Quels pouvoirs réalisent ces intérêts différents ?"
    ],
    [
      13,
      "Deuxième sens du mot faculté",
      "L’intuition sensible présente immédiatement un divers ; le concept le rapporte médiatement à un objet ; l’Idée dépasse l’expérience possible. Deleuze affine ensuite cette première classification : la sensibilité reçoit des présentations, tandis que les trois facultés actives sont les sources de représentations au sens strict. La synthèse relève de l’imagination, son unité de l’entendement, sa totalité de la raison (p. 14–15).",
      "Quelle source prend la fonction législatrice ?"
    ],
    [
      15,
      "Rapport entre les deux sens du mot faculté",
      "L’intérêt de la raison n’implique pas que la raison soit toujours législatrice. Il faut établir pour chaque Critique la distribution des fonctions : qui commande, qui coopère et sur quel domaine ?",
      "Éprouver d’abord cette méthode dans la connaissance."
    ]
  ],
  [
    [
      19,
      "A priori et transcendantal",
      "A priori désigne ce qui ne dérive pas de l’expérience. Le transcendantal concerne le droit de l’appliquer nécessairement à l’expérience. Hume avait vu le dépassement du donné ; Kant veut expliquer la nécessité de sa validité objective.",
      "Comment remplacer la simple harmonie sujet-objet ?"
    ],
    [
      22,
      "La révolution copernicienne",
      "Les phénomènes sont soumis aux conditions de notre connaissance ; ils ne sont pas fabriqués par notre volonté. La sensibilité demeure réceptive. Le problème se déplace vers le rapport entre cette réceptivité et les pouvoirs actifs.",
      "Quel pouvoir assure la synthèse et lequel lui donne son unité ?"
    ],
    [
      24,
      "La synthèse et l’entendement législateur",
      "L’imagination appréhende et reproduit le divers. La connaissance exige en outre l’unité du Je pense et le rapport à l’objet quelconque. Les catégories expriment cette unité, et non une collection d’images mentales.",
      "Comment appliquer ces catégories au donné spatio-temporel ?"
    ],
    [
      28,
      "Rôle de l’imagination",
      "Le schème est la règle de détermination spatio-temporelle correspondant au concept, non un dessin particulier. Il indique comment une catégorie peut s’exercer ; il ne constitue pas à lui seul le fondement de la législation.",
      "Que fait la raison si elle ne légifère pas sur les phénomènes ?"
    ],
    [
      29,
      "Rôle de la raison",
      "La raison cherche l’unité systématique de la connaissance par ses Idées. L’accord de la matière des phénomènes avec ces Idées est supposé comme horizon de recherche, non légiféré comme une propriété connue du tout.",
      "Comment des facultés différentes en nature peuvent-elles s’accorder ?"
    ],
    [
      33,
      "Problème du rapport entre les facultés : le sens commun",
      "Le sens commun logique exprime l’accord des facultés sous des concepts déterminés de l’entendement. Cet accord renvoie à un libre accord plus profond dont la première Critique ne donne pas encore la genèse.",
      "Comment cette bonne nature des facultés peut-elle produire des illusions ?"
    ],
    [
      37,
      "Usage légitime, usage illégitime",
      "L’entendement prétend parfois connaître hors de toute intuition ; la raison veut déterminer comme objets les Idées qu’elle doit seulement employer pour réguler. La critique limite leurs effets sans faire disparaître les illusions. Leur persistance annonce un autre intérêt pour le suprasensible.",
      "La pratique donnera à la liberté un statut que la spéculation ne peut lui donner."
    ]
  ],
  [
    [
      42,
      "La raison législatrice",
      "L’obligation ne dérive ni du plaisir ni d’une fin extérieure. La conscience de la loi morale est un fait de la raison pure, non un constat psychologique. L’universalisation de la maxime est une épreuve de conformité à la loi.",
      "Quel être peut se donner ainsi une loi ?"
    ],
    [
      44,
      "Problème de la liberté",
      "La causalité naturelle détermine les événements dans le temps. La liberté est déterminée pratiquement par la loi comme causalité de l’être intelligible. Elle ne s’identifie pas purement à la raison pratique : Deleuze distingue la possibilité de choisir contre la loi.",
      "Comment juger une maxime dans le monde sensible ?"
    ],
    [
      48,
      "Rôle de l’entendement",
      "Le type emprunte seulement la forme de la légalité naturelle pour éprouver une maxime. Il n’est ni le schème d’une intuition de la liberté ni le mobile moral. L’entendement sert ici la raison législatrice.",
      "Cet accord pratique est-il indemne d’illusion ?"
    ],
    [
      52,
      "Le sens commun moral et les usages illégitimes",
      "Deux dialectiques se distinguent : ajuster son devoir à ses désirs est une impureté ; confondre le contentement intellectuel et le bonheur sensible est une illusion plus interne. Le bonheur ne fonde pas la vertu et la vertu ne garantit pas mécaniquement le bonheur.",
      "La raison exige néanmoins que la liberté ait des effets dans la nature."
    ],
    [
      56,
      "Problème de la réalisation",
      "L’acte sensible est soumis au mécanisme de la nature et peut exprimer une causalité intelligible. La loi morale précède la représentation de son objet ; le Bien en est déterminé, non l’inverse. Il y a deux domaines législatifs mais un seul terrain de réalisation : l’expérience.",
      "Quelles conditions rendent pensable le Souverain Bien ?"
    ],
    [
      60,
      "Conditions de la réalisation",
      "L’immortalité et Dieu sont des postulats pratiques ; la liberté possède un statut différent, déterminée directement par la loi. Les conditions terrestres de réalisation requièrent aussi la finalité naturelle, le beau et le sublime. L’imagination libre ou portée à sa limite rejoint ainsi le sens commun moral, qui ne se réduit plus au seul accord de l’entendement et de la raison (p. 62–63).",
      "Pourquoi les fins pratiques commandent-elles finalement les fins spéculatives ?"
    ],
    [
      63,
      "Intérêt pratique et intérêt spéculatif",
      "La primauté pratique concerne les fins de la raison, non l’autorisation d’ignorer les règles de la connaissance. La nature sensible doit pouvoir être pensée comme terrain de réalisation de la liberté ; l’usage spéculatif conserve sa légalité propre.",
      "Le jugement doit penser le passage entre les deux domaines."
    ]
  ],
  [
    [
      67,
      "Y a-t-il une forme supérieure du sentiment ?",
      "Le plaisir d’un goût pur ne dépend ni de la consommation de l’objet ni d’un bien moral à réaliser. Le plaisir porte sur l’effet de sa représentation réfléchie. Cette indépendance fonde la singularité du régime esthétique.",
      "Comment ce plaisir singulier prétend-il valoir pour tous ?"
    ],
    [
      70,
      "Sens commun esthétique",
      "Le goût exprime un accord libre de l’imagination avec l’entendement dans sa légalité non spécifiée. Il ne prouve pas sa validité par un concept. Sa communicabilité est une exigence en droit, non un sondage d’opinion.",
      "Le libre accord lui-même doit-il être engendré ?"
    ],
    [
      73,
      "Rapport des facultés dans le Sublime",
      "L’imagination peut appréhender les parties successivement sans toutes les tenir ensemble. L’exigence rationnelle de totalité la confronte à sa limite : peine, puis présentation négative de l’inaccessible. Le sublime dynamique engage aussi la destination pratique de l’être moral.",
      "Peut-on trouver une genèse analogue du goût ?"
    ],
    [
      75,
      "Point de vue de la genèse",
      "Le sublime se rapporte à la nature par projection ; le beau se produit à l’occasion de formes objectives. Il faut donc chercher un principe de genèse dans l’aptitude contingente de la nature à produire des formes qui conviennent à la réflexion.",
      "Quel rôle jouent les matières libres de la nature ?"
    ],
    [
      78,
      "Le symbolisme dans la Nature",
      "Une matière sensible peut évoquer une Idée sans en offrir une intuition adéquate : le lis blanc donne à penser l’innocence par analogie de réflexion. L’imagination se libère et les concepts de l’entendement s’élargissent. Le plaisir pur demeure désintéressé.",
      "Comment une œuvre d’art peut-elle produire à son tour cette matière ?"
    ],
    [
      81,
      "Le symbolisme dans l’art, ou le génie",
      "Le génie produit des Idées esthétiques : des présentations de l’imagination qui débordent tout concept déterminé. Le goût règle la forme ; le génie donne matière et animation. Le génie ne signifie donc pas une créativité dispensée de toute forme.",
      "Que signifie exactement juger ?"
    ],
    [
      84,
      "Le jugement est-il une faculté ?",
      "Deleuze prend le diagnostic comme exemple de réflexion : le cas est donné mais le concept pertinent reste à trouver. Une décision sous un concept déjà déterminé requiert aussi de l’art. Le réfléchissant libère ainsi un fond inventif déjà présent dans le déterminant.",
      "Ce libre accord concerne-t-il aussi les lois particulières de la nature ?"
    ],
    [
      87,
      "De l’esthétique à la téléologie",
      "Les catégories légifèrent sur la forme générale de l’expérience, pas sur le détail des lois empiriques. Le jugement téléologique réfléchit une unité de ces lois et des organismes par le concept de fin naturelle, sans déterminer dogmatiquement la cause de la nature.",
      "La conclusion doit ordonner les fins sans restaurer une théologie dogmatique."
    ]
  ],
  [
    [
      97,
      "Doctrine des facultés",
      "Le libre accord est plus profond parce qu’il rend possible les accords déterminés ; l’intérêt pratique est plus haut parce qu’il commande les fins. Supériorité ne veut jamais dire infinité des facultés humaines.",
      "Comment distinguer les sens de la finalité ?"
    ],
    [
      99,
      "Théorie des fins",
      "La fin naturelle est un fondement de possibilité pour la réflexion ; la fin dernière est une raison d’existence ; le but final possède sa raison d’exister en lui-même. Seul l’être raisonnable comme être moral reçoit ce statut chez Kant. L’organisation naturelle ne suffit pas à prouver une théologie.",
      "Comment ce but peut-il avoir une réalité historique ?"
    ],
    [
      104,
      "L’histoire ou la réalisation",
      "La nature sensible ne suffit pas à effectuer la fin morale, qui doit être instituée par les êtres humains. Première ruse : la nature renvoie à une fin qu’elle ne peut réaliser seule. Seconde ruse : le conflit des forces et tendances rend possible une société et une constitution civile, sans devenir lui-même moral.",
      "Revenir à la question initiale : pourquoi la critique est-elle une doctrine des facultés et des fins ?"
    ]
  ]
];
  const kantExtraGloss={
  "A priori": [
    "Indépendant de l’expérience, non antérieur dans le temps.",
    "Une représentation a priori ne dérive pas de l’expérience ; elle peut pourtant ne s’appliquer qu’à celle-ci. Nécessité et universalité sont ses caractères. Distinguer sa présence de son droit d’application.",
    "I, p. 19–22"
  ],
  "Transcendantal": [
    "Le droit d’appliquer les formes a priori.",
    "Dans la lecture de Deleuze, le transcendantal qualifie la soumission nécessaire de l’expérience aux représentations a priori. Il faut le distinguer de l’usage transcendantal illégitime de l’entendement quand il prétend connaître hors de la sensibilité.",
    "I, p. 19–22, 37–40"
  ],
  "Transcendant": [
    "Dépasser le domaine d’exercice légitime.",
    "La raison devient transcendante en prétendant connaître un objet correspondant à une Idée. Dans la pratique, l’usage transcendant consiste inversement à laisser les intérêts empiriques conditionner la raison législatrice.",
    "I, II"
  ],
  "Faculté": [
    "Un rapport ou une source de représentation.",
    "Premier sens : connaître, désirer, sentir. Second sens : sensibilité réceptive et trois facultés actives — imagination, entendement, raison. Deleuze précise que seules les trois dernières sont sources de représentations au sens strict (p. 14–15). Le problème est de croiser les deux distributions.",
    "Introduction, p. 8–17"
  ],
  "Faculté supérieure": [
    "Une faculté qui trouve sa loi en elle-même.",
    "La connaissance supérieure implique une synthèse a priori ; la volonté autonome est déterminée par la forme de la loi. Pour le jugement esthétique, l’absence de législation objective conduit à l’héautonomie.",
    "Introduction, III"
  ],
  "Intérêt de la raison": [
    "Ce dont la raison se fait une fin.",
    "Les intérêts spéculatif et pratique correspondent à des facultés supérieures et des domaines distincts. L’intérêt rationnel du beau concerne leur accord contingent avec la nature et ne doit pas être confondu avec le plaisir pur.",
    "Introduction, III"
  ],
  "Législation": [
    "Déterminer les règles d’un domaine.",
    "L’entendement légifère sur les phénomènes, la raison sur la causalité libre dans la pratique. Le jugement réfléchissant se règle lui-même et ne constitue pas un troisième domaine objectif.",
    "I–III"
  ],
  "Sensibilité": [
    "Recevoir ce qui se présente.",
    "Elle fournit l’intuition empirique et les formes pures de l’espace et du temps. Elle n’est pas une version faible de l’entendement.",
    "Introduction, I"
  ],
  "Synthèse": [
    "Relier un divers dans une représentation.",
    "L’imagination appréhende et reproduit les parties ; l’entendement donne l’unité de la synthèse qui rapporte le divers à un objet et permet au Je pense d’accompagner les représentations.",
    "I, p. 24–28"
  ],
  "Idée de la raison": [
    "Une exigence qui dépasse toute expérience possible.",
    "L’Idée oriente la connaissance vers l’inconditionné et l’unité systématique ; son objet ne peut pas être donné adéquatement dans l’intuition. En pratique, la liberté acquiert un statut particulier.",
    "I, II"
  ],
  "Illusion transcendantale": [
    "Une illusion interne, pas une erreur accidentelle.",
    "La raison tend à déterminer comme objets ce qui ne peut être donné dans l’expérience. La critique peut conjurer l’effet de ces prétentions sur la connaissance sans empêcher leur retour.",
    "I, p. 37–41"
  ],
  "Beau": [
    "Un plaisir du libre jeu des facultés.",
    "Le jugement singulier prétend à la communicabilité de son plaisir sans concept déterminé. L’intérêt rationnel qui peut lui être uni ne constitue pas ce plaisir.",
    "III, p. 68–79"
  ],
  "Idée esthétique": [
    "Une présentation qui donne plus à penser qu’un concept.",
    "Elle inverse le problème de l’Idée rationnelle : ici c’est une représentation de l’imagination qu’aucun concept déterminé ne peut épuiser. Le génie en donne la matière à l’art.",
    "III, p. 81–83"
  ],
  "Finalité": [
    "Réfléchir une convenance, non connaître une intention divine.",
    "Finalité subjective du goût ; finalité objective réfléchie des organismes ; finalité pratique de la liberté. Elles ne sont pas trois noms d’une même cause.",
    "III, Conclusion"
  ],
  "Sujet": [
    "Le Je pense n’est pas le moi empirique.",
    "L’unité de l’aperception est une condition du rapport objectif des représentations ; elle n’autorise pas à connaître une âme substantielle. À distinguer du sujet constitué chez Hume.",
    "I, p. 24–28"
  ],
  "Croyance": [
    "Tenir pour vrai sans connaissance spéculative adéquate.",
    "Le statut de la foi pratique dans les postulats n’est ni une inférence causale humienne ni une preuve spéculative. La liberté, elle, est directement déterminée par la loi morale.",
    "II, Conclusion"
  ],
  "Noumène / phénomène": [
    "Ce qui est pensé en soi et ce qui apparaît.",
    "Le phénomène est un donné sous les conditions de la sensibilité, non une illusion. Le noumène marque la limite de la connaissance spéculative ; la liberté reçoit une détermination pratique.",
    "I, II"
  ],
  "Idée régulatrice / constitutive": [
    "Orienter une recherche ou prétendre déterminer son objet.",
    "Dans l’intérêt spéculatif, l’usage régulateur est légitime ; l’usage constitutif qui prétend connaître l’objet de l’Idée au-delà de l’expérience ne l’est pas.",
    "I, p. 29–40"
  ],
  "Antinomie": [
    "Une contradiction produite par une prétention de la raison.",
    "Dans la pratique, le bonheur ne peut être le principe de la vertu et la vertu ne semble pas produire le bonheur par le mécanisme de la nature. Cette difficulté conduit au Souverain Bien et aux postulats.",
    "II, p. 54–61"
  ]
};
  const kantSelfCheck=[
  [
    "Le soleil s’est levé mille fois : pourquoi Hume et Kant ne posent-ils pas le même problème ?",
    "Hume explique la formation de l’attente par l’habitude. Kant demande à quelles conditions une succession vaut objectivement comme expérience causale. Il ne déduit pas la catégorie de la répétition."
  ],
  [
    "Pourquoi l’imagination ne suffit-elle pas à connaître un objet ?",
    "Elle lie le divers ; l’entendement donne l’unité objective de cette synthèse. Le Je pense n’est pas une image supplémentaire."
  ],
  [
    "Une action accomplie pour être récompensé manifeste-t-elle nécessairement l’autonomie ?",
    "Non. Sa conformité extérieure au devoir ne suffit pas : le principe déterminant de la volonté doit être distingué de l’avantage attendu."
  ],
  [
    "Pourquoi le sublime n’est-il pas simplement une beauté plus intense ?",
    "Le beau met en jeu un libre accord imagination-entendement ; le sublime engage imagination et raison dans un désaccord qui rend possible un autre accord."
  ],
  [
    "Pourquoi Deleuze dit-il que le libre accord est le plus profond, mais non le plus haut ?",
    "Il est la condition des accords déterminés ; la raison pratique conserve la primauté du point de vue des fins."
  ],
  [
    "Pourquoi un organisme ne démontre-t-il pas l’existence d’un créateur ?",
    "Le jugement réfléchit ses parties comme se produisant réciproquement sous l’idée du tout. Cette règle de réflexion n’est pas une connaissance constitutive de sa cause suprasensible."
  ]
];
  const kantSectionIndex=i=>'<details class="a1kant-chapter-index"><summary>Suivre les '+kantPrimarySections[i].length+' intertitres du livre</summary><ol>'+kantPrimarySections[i].map(([p,title,body,next])=>'<li data-a1-kant-primary="'+p+'"><h5>'+safe(title)+' <span class="source-note">p. '+p+'</span></h5><p>'+safe(body)+'</p><p><b>Le pas suivant.</b> '+safe(next)+'</p></li>').join('')+'</ol></details>';
  const kantCheckPanel=()=>'<section class="section-card" data-a1-kant-check><h3>Comprendre sans réciter</h3><p class="bodytext">Essaie de répondre avec tes propres mots. Déplie la proposition seulement ensuite ; les réponses sont des repères, pas des formules à mémoriser.</p>'+kantSelfCheck.map(([q,a])=>'<details class="a1kant-question"><summary>'+safe(q)+'</summary><p class="bodytext">'+safe(a)+'</p></details>').join('')+'</section>';
  const kantConsolidatedGloss={
  "A priori": "Une représentation a priori ne dérive pas de l’expérience ; elle peut pourtant ne s’appliquer qu’à celle-ci. Nécessité et universalité sont ses caractères. L’a priori n’est ni l’inné ni ce qui vient chronologiquement avant : il faut encore établir son droit d’application à l’expérience.",
  "Faculté": "Premier sens : un rapport de la représentation — connaître, désirer, sentir plaisir et peine. Second sens : une source ou un pouvoir de représentation — sensibilité, imagination, entendement, raison. La méthode de Deleuze croise ces deux listes : pour chaque faculté du premier sens devenue supérieure, déterminer la source qui réalise l’intérêt correspondant et les rôles des autres.",
  "Transcendantal": "Le transcendantal qualifie la soumission nécessaire de l’expérience aux représentations a priori et leur application corrélative au donné. D’où le passage du quid facti (constater que ces représentations existent) au quid juris (établir leur droit d’application). Distinguer ce principe de l’usage transcendantal illégitime de l’entendement lorsqu’il prétend connaître hors de la sensibilité.",
  "Sens commun": "Accord a priori des facultés, condition subjective de la communicabilité, et non opinion majoritaire ou bon sens empirique. L’accord logique est déterminé par l’entendement ; l’accord moral par la raison. Tous deux sont présupposés. Le jugement esthétique découvre un libre accord indéterminé dont la genèse devient le problème.",
  "Entendement": "Dans la connaissance, il légifère sur les phénomènes par les catégories : il rapporte le divers à la forme de l’objet quelconque, sans déterminer a priori sa matière singulière. Dans la pratique, il fournit un type pour juger les maximes par analogie. Dans le beau, il s’accorde librement avec l’imagination sans imposer de concept déterminé.",
  "Liberté": "Comme Idée spéculative, la liberté reste problématique. La loi morale lui donne une réalité objective pratique : un être raisonnable se pense comme cause nouménale, sans connaître théoriquement cette causalité. Liberté et raison pratique ne sont pas strictement identiques, car Deleuze rappelle la possibilité de choisir contre la loi.",
  "Héautonomie": "Le jugement réfléchissant se donne une règle pour sa propre réflexion, non une loi à un domaine d’objets. Dans le goût, cette héautonomie exprime les conditions subjectives du libre exercice des facultés et rend possible un plaisir supérieur désintéressé.",
  "Sublime": "L’immensité ou la puissance occasionne un rapport direct entre imagination et raison. L’imagination ne parvient pas à totaliser le sensible ; la peine initiale rend possible un plaisir par la présentation négative de l’inaccessibilité de l’Idée. Le sens commun sublime est ainsi engendré dans le désaccord, par une culture. Ce n’est pas une simple intensification du beau.",
  "Finalité": "Le beau révèle une finalité subjective et formelle sans fin déterminée. La téléologie réfléchit une finalité objective des organismes et des lois particulières. La conclusion distingue fin naturelle (possibilité), fin dernière (raison d’existence) et but final (fin morale). La finalité pratique concerne la réalisation de la liberté : aucun de ces régimes ne suffit à connaître une intention divine."
};
  function reviseKantTerritory(page,html){
    const kind=page==='author-kant'?'author':page==='work-kant'?'work':'';
    if(kind){
      html=html.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g,(m,h)=>{
        const n=Number(strip(h).match(/^(\d+)\./)?.[1]);const row=kantEditorial[kind][n-1];
        return row?m+kantNote(kind,n,row):m;
      });
      if(kind==='work')html=html.replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/g,(m,h)=>{
        const row=kantEditorial.chapters.find(r=>r[0]===strip(h));
        return row?m+kantNote('chapter',row[0],row.slice(1))+kantSectionIndex(kantEditorial.chapters.indexOf(row)):m;
      });
      if(kind==='work')html=html.replace('</main>',kantCheckPanel()+'</main>');
      html=html.replace('</main>','<section class="section-card" data-a1-kant-rhizome><h3>Prolonger Kant dans l’Atlas</h3><p class="bodytext">Chaque destination précise en retour la nature du raccord : reprise, déplacement ou comparaison.</p>'+[['author-','Auteurs'],['work-','Œuvres'],['route-','Routes'],['interlude-','Interludes']].map(([prefix,label])=>'<h4>'+label+'</h4><div class="a1matrix-links">'+Object.keys(kantEditorial.links).filter(p=>p.startsWith(prefix)&&pageSet.has(p)).map(p=>humeLink(p,all.find(x=>x.page===p)?.name||all.find(x=>x.page===p)?.title||p)).join('')+'</div>').join('')+'</section></main>');
    }
    const row=kantEditorial.links[page];
    if(row)html=html.replace('</main>','<section class="section-card" data-a1-kant-return><h3>Raccord avec Kant</h3>'+kantNote('raccord',page,row)+'<p class="bodytext">'+kantLinks()+'</p></section></main>');
    return html;
  }
  if(typeof GLOSS_CONTEXTS!=='undefined'&&typeof GLOSS!=='undefined'){
    for(const [name,[hook,lead,chapter]] of Object.entries({...kantEditorial.gloss,...kantExtraGloss})){
      if(!GLOSS[name])GLOSS[name]={hook,definition:lead,steps:[],connections:[],guardrail:'Distinguer ce régime kantien des usages du même terme ailleurs.',sources:kantTitle+', '+chapter};
      const previous=GLOSS_CONTEXTS[name]?.[kantTitle];
      addGlossContext(name,kantTitle,{...previous,hook,definition:kantConsolidatedGloss[name]||(lead+(previous?.definition?' '+previous.definition:'')),sources:kantTitle+', '+chapter+' (repères du texte et du guide ; collation des citations à poursuivre).'});
    }
  }


  // Bergson V10.97 : repères de lecture issus du guide §§1, 10–12 ; exemples éditoriaux.
  const bergsonEditorial={
  "author": {
    "2": [
      "Avant de répondre, examiner la question",
      "Si l’on demande pourquoi une situation n’est pas ordonnée, on suppose déjà qu’un ordre précis devait exister. Bergson invite à examiner cette présupposition : ce que nous nommons désordre peut être un autre ordre. L’intuition intervient dans la construction du problème, non comme un pressentiment.",
      "I"
    ],
    "4": [
      "Écouter une mélodie",
      "Chaque note transforme le sens de celles qui précèdent. Les secondes mesurées restent homogènes, mais la succession vécue change de qualité. Cette expérience aide à saisir la durée sans la réduire à une impression privée : chez Deleuze, le problème s’étend au mouvement et aux choses.",
      "II"
    ],
    "5": [
      "Deux façons d’être multiple",
      "Dix objets peuvent être comptés séparément ; les moments d’une mélodie se pénètrent et ne gardent pas le même sens lorsqu’on les isole. Une multiplicité qualitative est divisible, mais cette division change sa nature.",
      "II"
    ],
    "6": [
      "Exister n’est pas agir",
      "Dans cette ontologie, le présent est ce qui agit et le passé ce qui ne commande plus immédiatement l’action. L’inactivité du passé ne signifie pas son inexistence. C’est une thèse philosophique de Bergson relue par Deleuze, non une description expérimentale du stockage neuronal.",
      "III"
    ],
    "8": [
      "Reconnaître n’est pas conserver une photographie",
      "Bergson distingue les conditions corporelles de la reconnaissance de l’existence virtuelle du passé. Le cerveau intervient dans la sélection et l’insertion du souvenir dans l’action. Ne pas convertir cette distinction philosophique en négation des mécanismes cérébraux de la mémoire.",
      "III"
    ],
    "9": [
      "Pourquoi séparer puis réunir ?",
      "La division distingue les tendances confondues dans une expérience. Le recoupement rend ensuite raison de leur coexistence. Le monisme du virtuel n’annule donc pas la division méthodique ; il prépare la compréhension des différences effectivement produites.",
      "I, IV–V"
    ],
    "10": [
      "Une distinction de plans",
      "Le Temps unique est une thèse philosophique de coexistence virtuelle, non l’affirmation que toutes les horloges doivent indiquer la même durée ni une réfutation des résultats physiques de la relativité.",
      "IV"
    ],
    "11": [
      "Ne pas confondre deux modèles du nouveau",
      "On peut imaginer après coup qu’une œuvre achevée aurait toujours été possible. Mais son invention a transformé le problème dont elle est issue. Le virtuel n’est pas cette image rétrospective du résultat : son actualisation est productrice de différences.",
      "V"
    ],
    "12": [
      "La divergence est une production",
      "Une tendance ne se distribue pas nécessairement en exemplaires du même modèle. Elle peut donner lieu à des directions hétérogènes. Chez Bergson, instinct et intelligence illustrent cette divergence ; chez Deleuze, le schème devient un opérateur plus général de la genèse.",
      "V"
    ],
    "16": [
      "L’émotion peut engendrer une pensée",
      "Une émotion créatrice n’est pas seulement une réaction à une représentation déjà constituée : elle peut faire naître une nouvelle manière de penser et d’agir. L’ouverture morale ne se réduit ni à une émotion intense ni à la simple extension quantitative d’un groupe.",
      "V"
    ],
    "18": [
      "Héritage et transformation",
      "Deleuze ne se contente pas d’adopter la durée. Il reconstruit les conditions de l’expérience réelle, la multiplicité et l’actualisation, puis les transforme notamment dans Différence et répétition. Il faut distinguer ces réélaborations de l’exposé de Bergson.",
      "I–V"
    ]
  },
  "work": {
    "1": [
      "Le fil conducteur",
      "Lis le livre comme une enquête : une méthode de distinction conduit à une ontologie du virtuel, qui doit ensuite expliquer la création du nouveau. Les cinq chapitres ne sont pas cinq définitions juxtaposées.",
      "I–V"
    ],
    "3": [
      "Quatre opérations, pas quatre doctrines",
      "Diviser le mixte, prolonger ses tendances, les faire coexister virtuellement, puis expliquer leur différenciation actuelle. La difficulté est de comprendre comment la dernière opération engendre les différences que la première a distinguées.",
      "I, IV–V"
    ],
    "4": [
      "Deux sortes de mauvais problèmes",
      "Un problème inexistant repose sur une fausse priorité du négatif ; un problème mal posé confond des tendances de nature différente. L’intuition ne choisit pas arbitrairement une question : elle éprouve son découpage du réel.",
      "I"
    ],
    "5": [
      "Expérience de lecture",
      "Compare la durée d’une mélodie à son minutage. Le minutage est utile, mais il ne restitue pas la manière dont les notes se transforment mutuellement. Cette différence donne accès à la distinction entre multiplicité numérique et qualitative.",
      "II"
    ],
    "6": [
      "Deux chapitres à ne pas confondre",
      "Le chapitre III porte sur le passé virtuel et l’actualisation du souvenir. Le chapitre IV étend la question à la coexistence des rythmes et à l’unité du Temps. Le cône ne représente pas des cases de souvenirs dans le cerveau ; les niveaux sont des degrés de contraction du passé.",
      "III–IV"
    ],
    "7": [
      "Le résultat ne préexiste pas comme modèle",
      "La réalisation d’un possible est pensée sur le modèle de la ressemblance ; l’actualisation produit des directions différentes. Le dernier chapitre relie ainsi vie, divergence, intelligence et ouverture créatrice. L’élan vital ne doit pas être pris pour un mécanisme biologique mesurable.",
      "V"
    ],
    "8": [
      "Trois limites de lecture",
      "Ne pas identifier virtuel et imaginaire, Temps unique et temps universel des horloges, ou émotion créatrice et simple intensité affective. Ces distinctions sont indispensables pour passer du vocabulaire à l’argument.",
      "III–V"
    ]
  },
  "links": {
    "author-hume": [
      "Comparaison",
      "L’habitude humienne explique la formation d’attentes à partir des répétitions. La mémoire bergsonienne porte sur le mode d’être du passé. Deleuze articulera ces deux héritages sans confondre contraction de l’habitude et coexistence du passé pur."
    ],
    "author-kant": [
      "Déplacement",
      "Kant recherche les conditions de possibilité de l’expérience ; Bergson, dans la lecture de Deleuze, part du mixte concret et remonte aux tendances qui le composent. La genèse de l’expérience réelle n’est pas une simple suppression de la question transcendantale."
    ],
    "author-nietzsche": [
      "Comparaison",
      "La généalogie nietzschéenne et l’intuition bergsonienne contestent toutes deux la primauté du négatif, mais leurs opérations diffèrent : évaluer des rapports de forces d’un côté, distinguer et recouper les tendances du réel de l’autre."
    ],
    "author-hegel": [
      "Contraste",
      "Le contraste porte sur l’explication de la différence : Deleuze lit Bergson comme cherchant une différenciation positive, non une contradiction qui gouvernerait le devenir. Il ne s’ensuit pas que toute différence chez Hegel soit réductible à une opposition abstraite."
    ],
    "author-riemann": [
      "Transformation",
      "Le concept mathématique de multiplicité fournit un repère pour distinguer des types de diversité. Bergson en déplace la portée vers la durée qualitative. L’analogie n’autorise pas à identifier durée vécue et variété mathématique."
    ],
    "work-es": [
      "Comparaison",
      "Le sujet humien se constitue en contractant des répétitions et en dépassant le donné ; le passé pur bergsonien concerne une autre dimension du temps. Le lien devient décisif lorsqu’on étudie les deux premières synthèses dans Différence et répétition."
    ],
    "work-kant": [
      "Déplacement",
      "La critique demande à quelles conditions une expérience est possible. L’intuition bergsonienne cherche les conditions singulières d’une expérience réelle, en divisant ses mixtes. Le transcendantal deleuzien transformera cette différence en problème de genèse."
    ],
    "work-proust": [
      "Transformation",
      "La mémoire involontaire est une porte d’entrée vers le passé qui ne se réduit pas au rappel volontaire. Mais Proust et les signes ne ramène pas l’apprentissage des signes à une théorie de la mémoire : l’art et la pensée forcée y ont leur logique propre."
    ],
    "work-dr": [
      "Transformation",
      "Le passé pur bergsonien éclaire la deuxième synthèse du temps. Le virtuel et son actualisation sont réélaborés par Deleuze à travers l’Idée-problème, les rapports différentiels et l’intensité : il ne s’agit pas de répéter simplement Le Bergsonisme."
    ],
    "work-cinema": [
      "Transformation",
      "Les analyses de matière, mouvement et mémoire deviennent des ressources pour penser les images cinématographiques. Le cône du passé aide à comprendre les nappes de passé ; il ne suffit pas à définir tous les signes de l’image-temps."
    ],
    "work-foucault": [
      "Transformation",
      "Le couple virtuel/actuel peut éclairer le rapport entre diagramme de forces et formations historiques. Il ne faut toutefois pas assimiler le diagramme foucaldien au souvenir pur ni déduire une histoire concrète d’un Temps unique."
    ],
    "work-cc": [
      "Transformation",
      "La fabulation littéraire et le peuple qui manque déplacent le problème bergsonien de l’ouverture créatrice. Distinguer la fonction fabulatrice qui stabilise la société close de l’usage créateur et politique du terme chez Deleuze."
    ],
    "work-qlp": [
      "Transformation",
      "Poser un problème fait partie de la création philosophique. La méthode de l’intuition fournit un antécédent important, sans identifier le concept deleuzien à une intuition bergsonienne ni la philosophie à la seule expérience de la durée."
    ],
    "route-transc-genesis": [
      "Déplacement",
      "Après les conditions kantiennes de possibilité, Bergson ouvre le problème des conditions de l’expérience réelle. La division et le recoupement des tendances sont des opérations de genèse, non la recherche d’un sujet universel déjà constitué."
    ],
    "route-difference": [
      "Transformation",
      "La différence de nature devient une question de multiplicité et de durée ; l’actualisation produit ensuite de nouvelles différences. Cette différenciation est distincte de la généalogie nietzschéenne des valeurs et sera remaniée dans la théorie deleuzienne de l’intensité."
    ],
    "route-image-thought": [
      "Déplacement",
      "Le premier geste consiste à éprouver la position du problème, non à choisir une solution déjà disponible. Ce geste bergsonien prépare la critique deleuzienne de la reconnaissance ; il ne se confond pas avec la rencontre forcée de Différence et répétition."
    ],
    "route-time": [
      "Transformation",
      "Mettre en regard la contraction humienne de la répétition et la coexistence bergsonienne du passé. Deleuze construit deux synthèses distinctes dans Différence et répétition ; le passé pur ne doit pas être confondu avec la troisième synthèse ou le retour du même."
    ],
    "route-being-immanence": [
      "Comparaison",
      "Le monisme bergsonien pense les degrés virtuels d’une Nature commune et leurs lignes divergentes. C’est un voisinage fécond avec l’immanence deleuzienne, mais non une démonstration de la thèse scotiste de l’univocité."
    ],
    "interlude-emp-rat": [
      "Déplacement",
      "Le recours à l’expérience ne suffit pas à définir la méthode : Bergson cherche les tendances pures qui rendent compte du mixte concret. Le geste diffère de la constitution humienne du sujet comme de la législation kantienne."
    ],
    "interlude-phenom": [
      "Comparaison",
      "La description de la durée vécue permet un rapprochement avec les analyses phénoménologiques du temps, mais le passé en soi et le monisme virtuel de la lecture deleuzienne dépassent la seule description d’une conscience."
    ],
    "interlude-psy": [
      "Comparaison",
      "Le passé virtuel, qualifié d’inconscient au sens ontologique, ne désigne pas le refoulé freudien. L’inactivité ontologique et le conflit psychique sont des problèmes distincts."
    ],
    "interlude-french-theory": [
      "Contexte",
      "L’importance du commentaire de Bergson dès 1966 rappelle l’ancrage propre de Deleuze dans l’histoire de la philosophie. Le regroupement ultérieur sous le nom de French Theory ne rend pas compte à lui seul de cette filiation."
    ],
    "interlude-analytic": [
      "Comparaison",
      "Le contrôle de la position des problèmes et la critique du langage ordinaire constituent un terrain de comparaison, non une identité de méthode. Bergson éprouve les découpages par la durée et les différences de nature ; les philosophies analytiques ont des procédures et des objets variés."
    ]
  },
  "gloss": {
    "Intuition": [
      "Poser la bonne question avant de chercher une réponse.",
      "L’intuition est une méthode de construction des problèmes, de division des mixtes, de recoupement des tendances et de pensée en durée. Elle ne désigne pas une certitude spontanée."
    ],
    "Durée": [
      "Comme une mélodie dont chaque note transforme l’ensemble.",
      "Multiplicité qualitative et hétérogène qui change de nature en se divisant. Elle n’est pas le temps homogène mesuré par une horloge et ne se limite pas à l’intériorité psychologique."
    ],
    "Virtuel": [
      "Réel sans être actuel : distinct d’une possibilité imaginée.",
      "Le virtuel n’est ni une possibilité imaginée ni un actuel diminué. Les tendances ou niveaux virtuels coexistent ; leurs actualisations produisent des différences, au lieu de copier un modèle."
    ],
    "Souvenir pur": [
      "Le passé qui a cessé d’agir sans avoir cessé d’être.",
      "Dans l’ontologie bergsonienne, le souvenir pur n’est pas une image affaiblie ou un objet localisé dans le cerveau. L’image-souvenir est son actualisation en fonction du présent."
    ],
    "Image-souvenir": [
      "Le souvenir devenu présent pour une situation donnée.",
      "Actualisation psychologique d’un souvenir virtuel, susceptible de s’insérer dans une perception ou une action. Ne pas confondre l’image actuelle et le passé pur."
    ],
    "Cône": [
      "Une carte des tensions du passé, pas un entrepôt de souvenirs.",
      "Chaque niveau figure tout le passé à un degré de contraction différent. Le schème ne représente ni des compartiments anatomiques ni des tranches chronologiques empilées."
    ],
    "Temps unique": [
      "Une coexistence virtuelle des rythmes, non une horloge universelle.",
      "L’unité bergsonienne concerne une multiplicité capable d’englober plusieurs flux. Elle n’annule pas leur diversité et ne constitue pas une réfutation empirique de la relativité."
    ],
    "Actualisation": [
      "Produire une forme nouvelle plutôt que réaliser un modèle.",
      "Différenciation du virtuel en lignes actuelles divergentes. Le résultat ne préexiste pas comme représentation ressemblante ; l’actualisation ne signifie pas création à partir de rien."
    ],
    "Élan vital": [
      "Le mouvement de différenciation de la vie.",
      "Dans la lecture de Deleuze, l’élan vital désigne une virtualité qui s’actualise par dissociation et divergence. Il ne s’agit pas d’une force biologique mesurable ajoutée aux organismes."
    ],
    "Émotion créatrice": [
      "Une émotion qui fait naître des idées et des manières d’agir.",
      "L’ouverture créatrice est pensée comme une rupture avec la clôture sociale. L’émotion n’est pas simplement une réaction à un objet déjà représenté, ni une émotion ordinaire devenue plus intense."
    ],
    "Fonction fabulatrice": [
      "Des représentations qui contribuent à maintenir le groupe.",
      "Chez Bergson, la fonction fabulatrice participe à la protection de la société close contre certains effets dissolvants de l’intelligence. Ne pas confondre ce régime avec la fabulation créatrice chez Deleuze."
    ],
    "Multiplicité": [
      "Demander comment les éléments se distinguent, plutôt que combien ils sont.",
      "La multiplicité numérique juxtapose des éléments ; la multiplicité qualitative change de nature lorsqu’elle se divise. La seconde n’est ni un Un homogène ni un multiple d’unités indépendantes."
    ],
    "Différence de nature": [
      "Deux tendances ne diffèrent pas seulement par quantité.",
      "Une différence qualitative ne se ramène pas à une variation de degré sur une même échelle. La division méthodique cherche les tendances réelles au sein d’un mixte."
    ],
    "Possible": [
      "L’image du résultat projetée en arrière.",
      "Le possible critiqué par Bergson est pensé à partir du réel déjà constitué. Il ne faut pas le confondre avec le virtuel réel, ni prendre cette critique pour un refus de toute prévision pratique."
    ],
    "Contraction / détente": [
      "Des niveaux de tension différents, pas des morceaux de temps.",
      "Les niveaux du passé coexistent virtuellement à des degrés de contraction différents. Ce schème soutient le monisme sans transformer la durée en quantité homogène."
    ]
  }
};
  const bergsonTitle='Le Bergsonisme';
  const bergsonLink=(p,label)=>'<button type="button" class="a1matrix-jump" onclick="go(\''+safe(p)+'\')">'+safe(label)+'</button>';
  function reviseBergsonTerritory(page,html){
    const kind=page==='author-bergson'?'author':page==='work-bergson'?'work':'';
    if(kind){
      html=html.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g,(m,h)=>{
        const n=Number(strip(h).match(/^(\d+)\./)?.[1]),r=bergsonEditorial[kind][n];
        return r?m+'<div class="bodytext" data-a1-bergson-'+kind+'="'+n+'"><p><b>'+safe(r[0])+' — </b>'+safe(r[1])+'</p><div class="source-note">Repère éditorial · Guide Bergsonisme, chap. '+safe(r[2])+'</div></div>':m;
      });
      const sections=[['author-','Auteurs'],['work-','Œuvres'],['route-','Routes'],['interlude-','Interludes']];
      const links=sections.map(([prefix,label])=>'<h4>'+label+'</h4><div class="a1matrix-links">'+Object.entries(bergsonEditorial.links).filter(([p])=>p.startsWith(prefix)&&pageSet.has(p)).map(([p,r])=>bergsonLink(p,(all.find(x=>x.page===p)?.name||all.find(x=>x.page===p)?.title||p)+' · '+r[0])).join('')+'</div>').join('');
      html=html.replace('</main>','<section class="section-card" data-a1-bergson-rhizome><h3>Prolonger Bergson dans l’Atlas</h3><p class="bodytext">Chaque raccord est qualifié : comparaison, déplacement ou transformation. Les dossiers de destination précisent la relation en retour.</p>'+links+'</section></main>');
      if(kind==='author')html=html.replace('</main>','<section class="section-card" data-a1-bergson-primary><h3>Lire Bergson directement</h3><p class="bodytext">Ces textes de Bergson sont distincts du commentaire de Deleuze. Ils permettent de vérifier les thèmes du guide, non de prétendre à une collation intégrale du Bergsonisme.</p><p><a href="https://fr.wikisource.org/wiki/Essai_sur_les_donn%C3%A9es_imm%C3%A9diates_de_la_conscience" target="_blank" rel="noopener noreferrer">Essai sur les données immédiates de la conscience (1889), chap. II–III</a></p><p><a href="https://fr.wikisource.org/wiki/Mati%C3%A8re_et_m%C3%A9moire" target="_blank" rel="noopener noreferrer">Matière et mémoire (1896), chap. II–IV</a></p></section></main>');
    }
    const r=bergsonEditorial.links[page];
    if(r)html=html.replace('</main>','<section class="section-card" data-a1-bergson-return="'+safe(page)+'"><h3>Raccord avec Bergson</h3><p class="bodytext"><b>'+safe(r[0])+' — </b>'+safe(r[1])+'</p><div class="a1matrix-links">'+bergsonLink('author-bergson','Auteur · Bergson')+bergsonLink('work-bergson','Œuvre · Le Bergsonisme')+'</div></section></main>');
    return html;
  }
  if(typeof GLOSS_CONTEXTS!=='undefined'){
    for(const [name,[hook,lead]] of Object.entries(bergsonEditorial.gloss)){
      const previous=GLOSS_CONTEXTS[name]?.[bergsonTitle];
      if(previous){
        // Conserver la définition historique ; ajouter seulement un garde-fou qui apporte une distinction nouvelle.
        const guard={
          'Durée':'Exemple : le minutage d’une mélodie ne restitue pas la transformation mutuelle de ses notes.',
          'Souvenir pur':'Cette thèse ontologique ne vaut pas démonstration expérimentale sur les mécanismes neuronaux de la mémoire.',
          'Cône':'Il ne figure ni compartiments anatomiques ni tranches chronologiques empilées.',
          'Temps unique':'Ne pas identifier cette thèse à l’existence d’une horloge universelle ni à une réfutation physique de la relativité.',
          'Actualisation':'Produire une différence nouvelle ne signifie pas créer à partir de rien.',
          'Élan vital':'Ce schème philosophique ne constitue pas un mécanisme biologique mesurable.',
          'Fonction fabulatrice':'Distinguer ce régime de la fabulation créatrice chez Deleuze.',
          'Possible':'Cette critique du possible rétrojeté ne condamne pas toute prévision pratique.'
        }[name];
        addGlossContext(name,bergsonTitle,{...previous,hook,definition:previous.definition+(guard?' '+guard:'')});
      }
    }
  }

  // V10.99 — Corpus original de Spinoza : inventaire séparé du commentaire deleuzien.
  const spinozaCorpus=[
  [
    "Traité de l’amendement de l’intellect",
    "1–43",
    "Qu’est-ce qui mérite de donner une direction à notre vie, et comment apprendre à connaître ?",
    "Appuhn, 1907 · texte en ligne",
    "https://fr.wikisource.org/wiki/Traité_de_la_réforme_de_l’entendement_(trad._Appuhn)",
    "Lecture suivie des 110 paragraphes, ateliers et notes étudiées"
  ],
  [
    "Court traité",
    "45–164",
    "Comment la connaissance de Dieu et de la Nature transforme-t-elle la manière de vivre ?",
    "Janet, 1878 · table et chapitres accessibles",
    "https://fr.wikisource.org/wiki/Court_Traité",
    "Lecture suivie des 36 chapitres et appendices disponible"
  ],
  [
    "Principes de la philosophie de Descartes",
    "165–327 (avec Pensées métaphysiques)",
    "Comment reconstruire une philosophie par démonstration ? Où situer l’écart avec Descartes ?",
    "Appuhn, 1928 · texte par parties",
    "https://www.spinozaetnous.org/wiki/PPD",
    "Carte-mère, 60 propositions annotées et fragment III"
  ],
  [
    "Pensées métaphysiques",
    "Dans le bloc précédent",
    "Comment distinguer être, essence, existence, nécessité et durée ?",
    "Appuhn · texte par parties",
    "https://www.spinozaetnous.org/wiki/PM",
    "Carte-mère et 18 chapitres étudiés par passages"
  ],
  [
    "Traité théologico-politique",
    "329–616",
    "Comment penser et interpréter librement sans défaire la paix civile ?",
    "Saisset 1861 · tome II, texte et notes marginales",
    "https://fr.wikisource.org/wiki/Traité_théologico-politique",
    "Carte-mère, préface et 20 chapitres étudiés par passages"
  ],
  [
    "Éthique",
    "617–898",
    "Comment notre condition dans la Nature rend-elle possibles la connaissance et la liberté ?",
    "Appuhn, 1913 · cinq parties ; latin Gebhardt repéré",
    "https://fr.wikisource.org/wiki/Éthique_(Appuhn,_1913)",
    "Carte-mère, I–V : 259 propositions annotées ; couverture structurelle"
  ],
  [
    "Traité politique",
    "899–998",
    "Comment concevoir des institutions pour des humains tels qu’ils sont ?",
    "Saisset 1861 · texte par chapitres",
    "https://fr.wikisource.org/wiki/Traité_politique",
    "Carte-mère, préface et 211 articles (I–XI) annotés ; texte inachevé"
  ],
  [
    "Correspondance",
    "999–1242",
    "Comment les objections obligent-elles Spinoza à préciser ses concepts ?",
    "Appuhn 1929 · édition Gebhardt ; concordance Pléiade à établir",
    "https://www.caute.lautre.net/hyperspinoza/-Lettres-",
    "Carte-mère et lettres 1–12 annotées"
  ],
  [
    "Précis de grammaire de la langue hébraïque",
    "1243–1346",
    "Comment décrire la structure de l’hébreu ?",
    "Édition latine ancienne repérée ; traduction française de travail à obtenir",
    "https://play.google.com/store/books/details/Benedictus_de_Spinoza_Compendium_grammatices_lingu?id=PFBYAAAAYAAJ",
    "Accès intégral non vérifié"
  ]
];
  const spinozaTIE=[
  [
    "I · Le problème de vivre",
    "§§ initiaux ; Appuhn (5)",
    "Distinguer ce qui sert une fin et ce que nous érigeons en fin. La recherche d’un bien véritable engage une transformation de la connaissance.",
    "Si une réussite cesse de te satisfaire dès qu’elle est acquise, qu’attendais-tu réellement d’elle ?"
  ],
  [
    "II · Les quatre voies de connaissance",
    "Appuhn (10)–(15)",
    "Distinguer ce que l’on tient d’autrui, de l’expérience non ordonnée, d’une inférence encore inadéquate ou d’une compréhension de l’essence ou de la cause proche.",
    "Compare une règle répétée, une observation, une déduction et une explication causale."
  ],
  [
    "III · Le problème de la méthode",
    "Appuhn (26)–(29)",
    "Réfléchir sur une idée vraie déjà donnée évite de devoir justifier indéfiniment une méthode par une autre méthode.",
    "Apprendre à examiner un raisonnement que l’on comprend déjà, plutôt que chercher une garantie extérieure infinie."
  ],
  [
    "IV · Distinguer les opérations de pensée",
    "Appuhn (38), (46)–(48) ; passage sur le doute",
    "La fiction, l’erreur et le doute exigent des distinctions. La facilité à imaginer une chose n’est pas sa compréhension.",
    "Une image mentale très nette peut rester une représentation dont on ignore les causes."
  ],
  [
    "V · Définir par la genèse",
    "Appuhn (51)–(55)",
    "Une définition d’une chose produite doit permettre d’en comprendre la cause proche et de déduire ses propriétés.",
    "Exemple du texte : comprendre le cercle à partir du mouvement qui le construit, plutôt que seulement énumérer ses propriétés."
  ],
  [
    "VI · Ordonner la connaissance",
    "Appuhn (57) et fin du traité",
    "Chercher un ordre causal des idées plutôt qu’une accumulation de faits. Le traité s’interrompt avant d’accomplir son programme.",
    "Distinguer un programme philosophique annoncé d’une démonstration effectivement achevée."
  ]
];
  const spinozaTIEQuiz=[
  [
    "L’argent et le plaisir sont-ils condamnés en eux-mêmes ?",
    "Non. Le début du traité examine leur statut de moyens ou de fins. Le problème est ce qui organise l’existence."
  ],
  [
    "Pourquoi une expérience répétée ne suffit-elle pas à expliquer une chose ?",
    "Elle peut établir une régularité sans en fournir la cause ou l’essence. Les quatre modes de perception du traité ne doivent pas être confondus mot pour mot avec les trois genres de l’Éthique."
  ],
  [
    "Pourquoi ne faut-il pas une méthode de la méthode à l’infini ?",
    "La réflexion méthodique prend appui sur une connaissance vraie déjà disponible ; elle ne prétend pas produire la vérité depuis une absence totale de connaissance."
  ],
  [
    "Quelle différence entre une propriété et une définition génétique ?",
    "La propriété caractérise le résultat ; la définition génétique permet d’expliquer comment il est constitué. L’exemple du cercle sert à comprendre cette différence."
  ],
  [
    "Le traité achève-t-il le système de Spinoza ?",
    "Non. Il formule et développe un projet de réforme de l’entendement, mais demeure inachevé. Il faut suivre les transformations ultérieures sans les lui attribuer rétroactivement."
  ]
];
  const spinozaCTMap=[
  [
    "I, 1–2",
    "L’existence et l’essence de Dieu",
    "Établir le principe de la Nature ; penser le rapport substance/attribut/mode.",
    "Lecture approfondie"
  ],
  [
    "I, dialogues 1–2",
    "Éprouver l’immanence",
    "Relier la connaissance de l’objet à l’amour ; répondre aux objections sur la causalité.",
    "Lecture approfondie"
  ],
  [
    "I, 3–7",
    "Causalité, nécessité, providence et définition",
    "Distinguer ce que Dieu est de ce qui découle de sa nature.",
    "Lecture approfondie"
  ],
  [
    "I, 8–10",
    "Nature naturante, nature naturée, bien et mal",
    "Passer de la production des choses à leur évaluation relative.",
    "Lecture approfondie"
  ],
  [
    "II, préface et 1–4",
    "Modes de connaissance",
    "Comprendre l’homme comme mode et les rapports entre connaissance et passions.",
    "Lecture approfondie"
  ],
  [
    "II, 5–14",
    "Diversité des passions",
    "Examiner l’amour, la haine, les affects liés à l’incertitude et aux rapports sociaux.",
    "Lecture approfondie"
  ],
  [
    "II, 15–18",
    "Vérité, volonté, désir",
    "Interroger l’erreur, le libre arbitre et les conséquences de la doctrine.",
    "Lecture approfondie"
  ],
  [
    "II, 19–26",
    "Béatitude et liberté",
    "Examiner la transformation par la connaissance, la régénération, l’immortalité et la liberté.",
    "Lecture approfondie"
  ],
  [
    "Appendice I",
    "Substance",
    "Reprendre certains fondements par axiomes et propositions.",
    "Lecture approfondie"
  ],
  [
    "Appendice II",
    "Âme humaine",
    "Revenir à la constitution de l’âme et son rapport au corps.",
    "Lecture approfondie"
  ]
];
  const spinozaCTTOC=[["Existence de Dieu","Nature de Dieu","Dieu comme cause universelle","Nécessité de l’action divine","Providence","Prédestination","Propriétés et attributs","Nature naturante","Nature naturée","Bien et mal"],["Opinion, croyance et connaissance","Distinction des connaissances","Passions issues de l’opinion","Effets de la croyance","Amour","Haine","Joie et affects associés (titre Janet : désir et joie)","Estime et mépris","Espérance, crainte et affects associés","Remords et repentir","Raillerie et plaisanterie","Honneur, honte et pudeur","Bienveillance, gratitude et ingratitude","Regret","Vrai et faux","Volonté","Volonté et désir","Utilité de la doctrine","Béatitude","Confirmation du chapitre précédent","Raison","Vraie connaissance et régénération","Immortalité de l’âme","Amour de Dieu pour l’homme","Démons","Vraie liberté"]];
  const spinozaCTChapters=[
  [
    "I.1",
    "Existence de Dieu",
    "Pourquoi commencer par l’existence du principe plutôt que par une description du monde ?",
    "Le chapitre fait coexister deux arguments a priori (existence impliquée dans la nature divine) et un raisonnement a posteriori à partir de l’idée de Dieu. Ce dernier argument ne dit pas simplement que penser une chose suffit à la faire exister : il présuppose une théorie de la cause de l’idée.",
    "Les objets possibles de connaissance sont en nombre infini ; l’entendement humain est fini ; il ne détermine pas de lui-même quel objet il connaît. Le texte en déduit une détermination qui n’est pas purement imaginative, puis applique la règle de causalité à l’idée de Dieu. Le passage d’une détermination de l’entendement fini à la cause adéquate de l’idée d’infini demeure un point à examiner, non une évidence acquise.",
    "La preuve est une construction métaphysique historiquement située ; distinguer la chose et son idée, réalité formelle et objective (vocabulaire cartésien). La note de Janet au début du chapitre indique un choix de traduction essence/existence. Raccord à examiner : Éthique I, 7 et 11.",
    "3–9",
    "premier"
  ],
  [
    "I.2",
    "Nature de Dieu",
    "Comment penser une Nature infinie qui ne serait ni un assemblage de substances ni un être à l’extérieur du monde ?",
    "Quatre propositions interdisent la substance finie, la coexistence de deux substances de même nature, la production d’une substance par une autre et la séparation entre les substances conçues par l’entendement divin et celles existant dans la Nature. Les arguments font intervenir perfection, limitation et causalité.",
    "La limitation d’une substance contredirait son indépendance ou la perfection de sa cause. Deux substances de même nature se limiteraient ; une substance produite présupposerait une cause dont le rapport à elle devient contradictoire. Le texte conclut à l’unité de la Nature et répond à l’objection de la divisibilité de l’étendue : les divisions portent sur les modes, non sur l’étendue substantielle.",
    "Partager de l’eau ne revient pas à partager l’étendue comme attribut. Ne pas traiter la substance comme un matériau gigantesque. Le vocabulaire substance/attribut est encore mobile ; la formulation de l’Éthique I, déf. 3–5 et prop. 12–15 devra être comparée.",
    "9–28",
    "II"
  ],
  [
    "D1",
    "Entendement, amour, raison et désir",
    "Pourquoi une discussion ontologique prend-elle la forme d’un dialogue sur l’amour ?",
    "L’Amour demande de quel objet sa perfection peut dépendre ; l’Entendement désigne la Nature infinie. La Raison répond au Désir, qui introduit l’hypothèse des substances distinctes et soulève la difficulté du tout et de ses parties.",
    "La discussion oppose deux conceptions de la causalité : dans l’une, la cause est extérieure à son effet ; dans l’autre, l’effet demeure en elle. La production des idées sert d’analogie. Le dialogue est un test du passage de l’unité ontologique à la qualité de l’amour.",
    "Les paroles des personnages ne sont pas toutes des affirmations de Spinoza ; le Désir formule une objection. Le tout composé de parties ne doit pas être confondu avec la cause immanente. Examiner la tension avec le vocabulaire plus strict de l’Éthique.",
    "Dans I.2, pp. 9–28",
    "II"
  ],
  [
    "D2",
    "Érasme et Théophile",
    "Comment une cause immanente peut-elle produire des choses périssables sans être elle-même modifiée ?",
    "Érasme oppose à Théophile trois difficultés : éloignement causal, accroissement apparent de l’essence divine et disparition des effets. Théophile distingue les rapports de dépendance et le degré de médiation.",
    "L’idée d’une propriété du triangle dépend de l’idée du triangle sans accroître l’essence de cette dernière. L’exemple vise à distinguer dépendance et addition. Le dialogue aborde ensuite les conditions de production des choses et la question de l’entendement humain.",
    "La distinction entre production immédiate et médiate n’équivaut pas à une séparation spatiale d’avec Dieu. Le problème de l’immortalité reste à reprendre en II.23 et dans l’appendice sur l’âme.",
    "Dans I.2, pp. 9–28",
    "II"
  ],
  [
    "I.3",
    "Cause universelle",
    "En quels sens différents Dieu est-il cause ?",
    "Le chapitre classe huit manières de comprendre la causalité. L’immanence est la détermination décisive : les effets ne sont pas produits dans un domaine étranger à la Nature.",
    "La cause est dite opérante, immanente, libre, par soi, principale, première, générale et proche ou éloignée selon le rapport considéré. La distinction entre effets immédiats et choses particulières laisse place aux causes secondes ; elle interdit de remplacer une explication déterminée par l’invocation abstraite de Dieu.",
    "Raccord : Éthique I, 18 et 28. Libre n’a pas encore ici le sens courant d’un choix arbitraire ; le chapitre suivant en donne l’explication.",
    "29–30",
    "III"
  ],
  [
    "I.4",
    "Nécessité de l’action divine",
    "Est-ce être moins libre que de ne pas pouvoir agir autrement ?",
    "L’action divine ne dépend d’aucune contrainte extérieure. Le texte refuse que la liberté divine consiste à choisir indifféremment entre des possibles ; il relie sa nécessité à sa perfection.",
    "Deux modèles adverses sont examinés : Dieu décide arbitrairement ce qui est bon, ou un bien indépendant oblige Dieu à agir. Dans les deux cas, la relation entre nécessité et perfection se brouille. Pour Spinoza, l’action suit de la nature même du principe.",
    "Ne pas assimiler liberté et spontanéité psychologique ni nécessité et coercition. L’argument repose encore sur un lexique de perfection et de bonté à comparer avec Éthique I, déf. 7 et prop. 17, 33.",
    "31–33",
    "IV"
  ],
  [
    "I.5",
    "Providence",
    "Comment conserver ce concept théologique sans faire de la Nature un plan extérieur ?",
    "La providence est interprétée par la tendance à se conserver : une chose existe comme partie d’un ensemble et peut aussi être considérée dans son unité propre.",
    "Le corps humain sert d’exemple : le fonctionnement de l’ensemble et le maintien de chacun de ses membres ne sont pas le même point de vue. Le texte distingue ainsi deux niveaux de conservation.",
    "Ce passage annonce le problème du conatus (Éthique III, 6–7), mais la doctrine de la providence ne doit pas être identifiée sans examen à la démonstration tardive du conatus.",
    "34–35",
    "V"
  ],
  [
    "I.6",
    "Prédestination",
    "Si tout a une cause, que signifie encore la possibilité d’un autre monde ou d’une autre action ?",
    "Le texte rejette une contingence réelle sans cause déterminée. Il examine ensuite le désordre, le péché et les modèles universels censés gouverner les individus.",
    "La cause contingente invoquée pour expliquer un contingent reconduit le problème à sa propre cause ou laisse l’effet indéterminé. Puis Spinoza retourne la question du désordre : le jugement s’appuie sur des modèles humains, non sur la connaissance de l’intégralité des causes. Pierre n’est pas une version défectueuse d’un homme universel.",
    "Ne pas déduire du nécessitarisme une permission morale de tout faire ni un fatalisme où les actions n’auraient aucun effet. Raccords à vérifier : Éthique I, 29, 33 et appendice.",
    "35–39",
    "VI"
  ],
  [
    "I.7",
    "Propriétés et attributs",
    "Pourquoi une liste d’adjectifs divins ne constitue-t-elle pas une définition de Dieu ?",
    "Être éternel, immuable ou cause de tout peut caractériser Dieu sans exprimer ce qu’il est. L’attribut exprime l’essence, alors que le propre est une détermination qui s’y rapporte.",
    "Spinoza critique la règle logique qui impose genre et différence à toute définition. Le premier principe ne peut dépendre d’un genre supérieur ; les modes, en revanche, s’expliquent par ce dont ils dépendent. Le raisonnement fait apparaître deux régimes de définition.",
    "La traduction de la différence entre propres et propriétés est explicitement discutée par Janet. Rapprocher du TRE, §§95–97, et de l’Éthique I, déf. 4, sans identifier les termes de toutes les éditions.",
    "39–43",
    "VII"
  ],
  [
    "I.8",
    "Nature naturante",
    "Quelle différence entre la Nature comme puissance de production et ce qui en procède ?",
    "La distinction ne sépare pas deux mondes : elle distingue ce qui se comprend par soi et ce dont l’intelligibilité dépend de la substance.",
    "Le texte oppose la Nature naturante à la Nature naturée générale (modes immédiatement dépendants) et particulière. La distinction organise des rapports de dépendance, pas une succession d’événements dans le temps.",
    "Comparer Éthique I, 29, scolie. Le modèle du Court Traité doit être lu dans ses termes, notamment son explication des choses particulières par les modes généraux.",
    "44–45",
    "VIII"
  ],
  [
    "I.9",
    "Nature naturée",
    "Que peut-on dire des effets qui dépendent immédiatement de la Nature ?",
    "Deux modes généraux sont connus du texte : le mouvement rapporté à l’étendue et l’entendement rapporté à la pensée. Leur dépendance immédiate est distinguée de celle des choses particulières.",
    "Ils ne sont pas des attributs de Dieu au même titre que pensée et étendue. Le texte décrit une intellection accompagnée d’une joie infinie et annonce son étude ultérieure. Le langage de filiation sert ici à penser un effet immanent, sans imposer une lecture théologique orthodoxe.",
    "La note manuscrite A citée par Janet suspend la fermeté de l’affirmation sur le mouvement. Ne pas effacer ce témoin ni supposer qu’il est de Spinoza. Raccord : Éthique I, 21–23, 31 et lettre 64.",
    "45–46",
    "IX"
  ],
  [
    "I.10",
    "Bien et mal",
    "Si la Nature ne juge pas ses productions, comment une éthique reste-t-elle possible ?",
    "Le bien et le mal sont examinés comme relations et êtres de raison plutôt que comme choses existantes par elles-mêmes. Une comparaison dépend du modèle ou du rapport adopté.",
    "L’exemple des pommes et des individus montre que l’évaluation suppose un terme de comparaison. Un individu singulier ne doit pas être traité comme une réalisation déficiente d’une essence universelle. L’analyse prépare la question de ce qui est effectivement bon pour l’être humain.",
    "Distinguer absence de bien et de mal absolus et absence de différences réelles entre les relations. La partie II devra préciser la norme de la vie humaine ; comparer ensuite Éthique IV, préface et déf. 1–2.",
    "46–48",
    "X"
  ]
];
  const spinozaCTQuiz=[
  [
    "Pourquoi le Dieu de Spinoza n’est-il pas un artisan extérieur à la Nature ?",
    "La causalité est immanente : rien n’est extérieur au principe infini. La distinction cause/effet demeure une distinction de dépendance, non de lieux."
  ],
  [
    "Une chose finie peut-elle être une partie détachée de la substance ?",
    "Les modes peuvent être divisés et transformés ; la substance n’est pas composée de morceaux autonomes. Voir I.2."
  ],
  [
    "Être libre signifie-t-il pouvoir agir sans raison ?",
    "Non dans I.4 : la cause libre agit par sa propre nature sans contrainte extérieure. La liberté humaine demeure un problème distinct à étudier en II.26."
  ],
  [
    "Les attributs sont-ils une collection de qualités morales divines ?",
    "Non. I.7 distingue ce qui exprime l’essence et les déterminations dites propres. La pensée et l’étendue ne sont pas des vertus morales."
  ],
  [
    "Si le mal n’est pas une chose en soi, toute action est-elle indifférente ?",
    "Non. Une relation peut être nuisible ou favorable pour une existence déterminée sans que le mal existe comme substance. Le fondement de cette évaluation est à reconstruire en II."
  ]
];
  const spinozaCTSecond=[
  [
    "P",
    "L’homme comme mode",
    "Comment une même existence est-elle corporelle et mentale ?",
    "L’homme n’est pas une substance supplémentaire. La préface définit l’essence par une dépendance réciproque, puis présente l’âme comme l’idée du corps singulier.",
    "Le corps conserve un certain rapport de mouvement et de repos au milieu de ses changements. Les modifications du corps correspondent à des modifications de son idée ; la sensation exprime ce rapport. L'exemple numérique 1 à 3 est un modèle, non une mesure physiologique.",
    "Le dernier développement sur l’éternité est marqué MS par Janet. Ne pas attribuer automatiquement ces lignes à Spinoza. Comparer Éthique II, déf. 2, prop. 13 et abrégé de physique.",
    "49–52",
    "Préface"
  ],
  [
    "1",
    "Trois genres, quatre procédés",
    "Pourquoi réussir un calcul ne suffit-il pas à le comprendre ?",
    "La règle de trois distingue la répétition d’un enseignement, les essais, la démonstration et la saisie directe du rapport.",
    "Pour 2, 4, 3, on trouve 6 en suivant la formule, en vérifiant quelques cas, en démontrant la proportion ou en voyant directement le rapport de doublement. Les deux premiers procédés sont réunis sous l’opinion.",
    "Janet signale que le premier mode est nommé foi dans ce chapitre, alors que le contexte requiert opinion. Ne pas corriger le témoin silencieusement. Comparer TRE et Éthique II, 40 sc. 2.",
    "53–55",
    "premier"
  ],
  [
    "2",
    "La connaissance produit des affects",
    "Pourquoi notre manière de connaître change-t-elle notre manière d’aimer ?",
    "L’opinion peut tromper ; la foi vraie saisit par raison la nécessité d’une chose ; la connaissance claire consiste dans une saisie et une jouissance immédiates.",
    "Le chapitre relie les trois genres à trois régimes affectifs. Il ne suffit donc pas d’énumérer les passions : il faut retrouver le type de connaissance qui détermine leur objet.",
    "La foi vraie n’est pas ici la croyance religieuse. La jouissance intellectuelle ne signifie pas qu’un sentiment intense garantit la vérité. Ne pas projeter les définitions de l’Éthique III sur cette classification.",
    "55–56",
    "II"
  ],
  [
    "3",
    "Comment l’opinion engendre les passions",
    "Pourquoi sommes-nous surpris, attirés ou hostiles ?",
    "L’admiration résulte d’une attente générale démentie par un cas ; l’amour peut se fixer sur un bien appris d’autrui ou estimé par expérience ; la haine se forme autour d’un obstacle au bien supposé.",
    "Le texte met en série habitudes, jugement implicite, surprise, évaluation et inclination. Son exemple des hostilités confessionnelles montre comment une opinion reçue produit une passion envers des personnes que l’on connaît mal.",
    "L’amour issu d’idées vraies est réservé pour plus tard ; l’opinion n’explique donc pas tout amour. Exemple Atlas : entendre vanter un objet n’est pas connaître ses qualités.",
    "57–60",
    "III"
  ],
  [
    "4",
    "Le rôle de la foi vraie",
    "La démonstration est-elle déjà la béatitude ?",
    "La connaissance rationnelle permet d’évaluer les objets et les passions ; sa valeur tient à son orientation vers une connaissance claire.",
    "Le bien humain s’apprécie par rapport à la perfection recherchée. La valeur de la connaissance et de l’union varie avec l’objet. Dieu apparaît comme le terme de cette progression.",
    "La raison est une médiation, non encore la jouissance immédiate. La note MS sur la foi est distincte de l’explication de Janet. Ne pas confondre bien relatif et commandement transcendant.",
    "60–64",
    "IV"
  ],
  [
    "5",
    "L’amour et la nature de son objet",
    "Pourquoi ne suffit-il pas de décider de ne plus aimer ?",
    "L’amour est une union avec un bien tel qu’il est connu. Spinoza classe les objets selon leur dépendance et leur corruptibilité : choses particulières, modes immédiatement dépendants de Dieu, Dieu même.",
    "Deux causes peuvent déplacer l’amour : la rencontre d’un bien jugé supérieur ou l’expérience du dommage causé par l’objet. L’attachement à un bien périssable rend l’amant dépendant de ses vicissitudes. L’argument privilégie donc la connaissance de la cause première.",
    "Le refus de s’attacher aux biens périssables est une formulation forte du Court Traité ; ne pas la réduire au conseil moderne de se détacher ni l’identifier à la définition de l’amour en Éthique III.",
    "64–68",
    "V"
  ],
  [
    "6",
    "Haine et aversion",
    "Pourquoi éviter un dommage n’est-il pas identique à haïr une personne ?",
    "Le traité distingue la haine, liée à l’attribution d’une intention nuisible, de l’aversion envers une chose jugée nuisible par nature.",
    "Les deux sont examinées par leurs effets : perte, tristesse, destruction. La raison propose une autre logique, celle de la transformation favorable des rapports et de l’aide mutuelle.",
    "La critique de la haine ne signifie pas qu’il faut s’exposer à un danger. La définition de l’Éthique III, déf. des affects 7, ne conserve pas exactement la condition d’intention.",
    "68–71",
    "VI"
  ],
  [
    "7",
    "Désir, joie et tristesse",
    "Que faire quand le bien aimé est perdu ?",
    "Le texte rattache désir et joie à l’amour, puis examine la tristesse provenant de la perte d’un bien.",
    "Deux possibilités : rechercher ce qui est récupérable ou déplacer l’attachement lorsque la perte est irréversible. L’argument final fonde la stabilité sur l’objet impérissable.",
    "Le titre français de Janet est Désir et joie, tandis que l’index anglais consulté indique Joy and Sorrow. La tristesse est effectivement traitée. L’exigence du texte n’est pas un protocole clinique de deuil.",
    "71–72",
    "VII"
  ],
  [
    "8",
    "Estime, humilité, orgueil et abjection",
    "Pourquoi la connaissance de soi n’est-elle ni exaltation ni dépréciation ?",
    "Le chapitre oppose l’évaluation juste des capacités et des limites à leur surestimation ou sous-estimation.",
    "Une erreur sur sa puissance modifie ce que l’on ose entreprendre ou ce à quoi l’on renonce. Les cas du sceptique et de celui qui se croit invulnérable illustrent deux erreurs symétriques.",
    "La générosité et l’humilité sont valorisées ici ; le vocabulaire évolue, notamment Éthique III, 59 sc. et IV, 53. Ne pas lire le terme humilité comme s’il avait déjà la définition tardive.",
    "72–74",
    "VIII"
  ],
  [
    "9",
    "Les passions du futur et de l’action",
    "Pourquoi la même perspective peut-elle produire espoir, crainte ou désespoir ?",
    "Le chapitre croise le jugement de valeur et le statut apparent de l’événement. Il distingue ensuite les affects liés à notre capacité supposée d’agir.",
    "L’espoir et la crainte concernent le futur incertain ; sécurité et désespoir apparaissent lorsque le résultat paraît fixé. Fluctuation, intrépidité, audace, émulation, pusillanimité et consternation concernent les conditions de l’action ; l’envie vise la possession exclusive.",
    "La nécessité réelle des causes ne se confond pas avec le sentiment de certitude sur le futur. Ce tableau reconstruit le chapitre, sans prétendre remplacer les définitions tardives des affects.",
    "74–78",
    "IX"
  ],
  [
    "10",
    "Remords et repentir",
    "La culpabilité est-elle une condition de la correction ?",
    "Le remords est lié à une action dont la valeur reste incertaine ; le repentir suit une action tenue pour mauvaise.",
    "Le texte reconnaît un possible effet correctif, mais distingue cet effet de la valeur intrinsèque de la tristesse qui le produit. La connaissance et l’amour du vrai sont préférés comme causes de correction.",
    "Ne pas confondre critique du repentir et irresponsabilité : reconnaître un dommage et le réparer reste distinct de la souffrance comme fin. Comparer Éthique IV, 54 et son scolie.",
    "78",
    "X"
  ],
  [
    "11",
    "Raillerie et rire",
    "Tout rire est-il une forme de mépris ?",
    "La raillerie est critiquée lorsqu’elle repose sur une attribution de causalité absolue à autrui ; le rire peut au contraire être une joie.",
    "Une imperfection réelle appelle une aide plutôt qu’une humiliation ; une imperfection imaginaire ne justifie pas davantage la moquerie. Le rire lié aux mouvements corporels est distingué du rire lié à une idée.",
    "Le texte n’interdit pas toute plaisanterie au sens actuel. Comparer la distinction rire/raillerie d’Éthique IV, 45 sc. 2.",
    "79",
    "XI"
  ],
  [
    "12",
    "Honneur, honte et impudence",
    "Peut-on tenir compte du jugement d’autrui sans en dépendre ?",
    "Honneur et honte sont des affects liés à l’évaluation sociale ; le chapitre critique leur fondement dans l’amour-propre et le mérite conçu comme origine absolue de l’action.",
    "Le texte admet pourtant un usage social raisonné : choisir une tenue acceptable pour rendre une parole utile n’a pas la même finalité que chercher l’admiration. Même geste, autre cause et autre fonction.",
    "L’impudence n’est pas la liberté. Le texte maintient une distinction entre un affect qui gouverne l’action et l’usage raisonné des conventions.",
    "80–81",
    "XII"
  ],
  [
    "13",
    "Bienveillance, gratitude et ingratitude",
    "Pourquoi aider quelqu’un au-delà de la logique de réciprocité ?",
    "Le traité oppose le secours conditionné par une faveur reçue ou une bonne fortune à une aide déterminée par la connaissance de la condition d’autrui.",
    "Si la raison détermine le secours, son motif n’est pas une dette personnelle. Le texte cherche une disposition stable à agir favorablement, plutôt qu’une réaction dépendant du mérite supposé.",
    "Janet signale une confusion rédactionnelle dans les définitions initiales. L’Éthique IV, 71 donnera une place positive à la gratitude entre hommes libres : ne pas effacer l’écart.",
    "81–82",
    "XIII"
  ],
  [
    "14",
    "Regret et bilan de l’amour",
    "Pourquoi la bonne raison ne suffit-elle pas toujours à transformer les passions ?",
    "Le regret associe la perte à l’impossibilité supposée de retrouver le bien. Le chapitre rassemble les analyses précédentes autour de l’amour et de la nature de son objet.",
    "Les affects jugés nécessaires à notre existence (amour, désir) sont distingués des passions destructrices. Le texte annonce que la raison seule ne délivre pas de tout affect et reporte la solution à la connaissance claire.",
    "Beklag est discuté en note par Janet ; ne pas l’assimiler sans examen à la compassion. Le passage annonce II.21–23 et l’examen de l’éternité.",
    "82–84",
    "XIV"
  ],
  [
    "15",
    "Le vrai et le faux",
    "Comment une idée fausse peut-elle être produite par une chose réelle ?",
    "Le texte commence par l’accord ou le désaccord de l’affirmation avec la chose, puis cherche le fondement de la supériorité de l’idée vraie.",
    "La vérité se reconnaît par elle-même ; la fausseté ne fournit pas son propre critère. Le chapitre explique la différence par l’étendue des déterminations qui affectent l’esprit : l’appréhension partielle peut être prise pour le tout.",
    "Tension majeure : comprendre est qualifié de passif, alors que l’Éthique III, 1–3 articule idées adéquates et action. Ne pas effacer cette différence de construction ; comparer également TRE §§69–73 et Éthique II, 43.",
    "84–87",
    "XV"
  ],
  [
    "16",
    "La volonté n’est pas une cause générale",
    "Pourquoi expliquer une décision par la volonté risque-t-il de ne rien expliquer ?",
    "La volonté conçue comme faculté générale est abstraite de volitions particulières. Le concept général ne produit pas ces événements singuliers.",
    "Les affirmations et négations sont elles-mêmes déterminées. L’objection du mensonge est traitée par la distinction entre la pensée et les signes ; l’objection de l’erreur par la prise d’une perception partielle pour l’objet entier.",
    "Le texte distingue ensuite affirmation et désir. Éthique II, 48–49 reconstruit la critique de la faculté indépendante. Ne pas confondre détermination causale et contrainte exercée par une personne.",
    "87–92",
    "XVI"
  ],
  [
    "17",
    "Le désir et sa transformation",
    "Comment un désir peut-il cesser sans un pouvoir de choisir hors des causes ?",
    "Le désir singulier suit de la perception d’un bien. L’exemple de l’enfant attiré par une sonnette montre la difficulté d’invoquer une faculté qui supprimerait le désir sans cause.",
    "Un désir n’explique pas sa propre disparition ; une nouvelle affection et une nouvelle évaluation peuvent déplacer l’inclination. Le concept général de désir ne produit pas ses occurrences.",
    "Ce chapitre ne démontre pas encore tout le mécanisme de l’Éthique IV, 7. Ne pas confondre l’explication du déplacement des désirs avec une simple recette de distraction.",
    "92–94",
    "XVII"
  ],
  [
    "18",
    "L’utilité de la nécessité",
    "Une philosophie sans libre arbitre rend-elle l’action inutile ?",
    "Le chapitre répond par sept conséquences pratiques et théologiques : dépendance envers la Nature, modestie, secours mutuel, justice, transformation des passions, refus de la crainte de Dieu, culte compris comme conformité à la Nature.",
    "L’exemple du juge montre que la connaissance des causes peut modifier le motif d’une sanction sans abolir son effet. L’image de l’instrument accomplit une autre fonction : expliquer une perfection liée à l’exercice d’une puissance.",
    "Le lexique de service, d’esclavage et d’instrument appartient à cette œuvre. Il ne doit pas servir à légitimer une domination humaine ni être assimilé sans discussion à la liberté d’Éthique IV–V.",
    "94–97",
    "XVIII"
  ]
];
  const spinozaCTSecondQuiz=[
  [
    "Un calcul juste appris par cœur est-il une connaissance claire ?",
    "Non : distinguer résultat correct, preuve et compréhension immédiate du rapport (II.1–2)."
  ],
  [
    "Pourquoi le même objet peut-il être aimé puis abandonné ?",
    "La connaissance de sa valeur peut changer par expérience du dommage ou par rencontre d’un bien jugé supérieur (II.5)."
  ],
  [
    "Un événement nécessaire est-il pour autant prévisible ?",
    "Non : l’ordre causal et notre représentation du futur ne sont pas identiques (II.9)."
  ],
  [
    "La critique du repentir dispense-t-elle de réparer un tort ?",
    "Non : le texte distingue la correction rationnelle de la tristesse qui peut l’accompagner (II.10, II.18)."
  ],
  [
    "Pourquoi un désir ne s’annule-t-il pas par le seul mot volonté ?",
    "La volonté générale n’est pas une cause ; il faut expliquer ce qui détermine les volitions et les inclinations singulières (II.16–17)."
  ],
  [
    "Peut-on affirmer que le Court Traité a déjà la théorie de l’activité de l’Éthique ?",
    "Non : II.15 décrit l’intellection comme passive ; Éthique III redéfinit activité et passivité selon la causalité adéquate. Il faut comparer leurs arguments."
  ]
];
  const spinozaCTKnowledge=[
  [
    "Opinion : ouï-dire, expérience",
    "Règle reçue ou induction de cas",
    "Passions contraires à la raison"
  ],
  [
    "Foi vraie : raisonnement",
    "Saisir la nécessité sans saisir directement l’objet",
    "Passions bonnes, orientation vers la connaissance claire"
  ],
  [
    "Connaissance claire",
    "Saisie immédiate et jouissance intellectuelle",
    "Amour véritable"
  ]
];
  function spinozaCTSecondPanel(){
    const base='https://fr.wikisource.org/wiki/Court_Trait%C3%A9/Seconde_partie/';
    const groups=[['La constitution humaine et la connaissance',0,5],['L’amour et les passions',5,15],['Vérité, volonté, désir et utilité',15,19]];
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Modes de connaissance et affects"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>Connaissance et effets affectifs (II.1–2)</caption><thead><tr><th scope="col">Genre</th><th scope="col">Opération</th><th scope="col">Effet selon le texte</th></tr></thead><tbody>'+spinozaCTKnowledge.map(([a,b,c])=>'<tr data-a1-spinoza-ct-knowledge><th scope="row">'+safe(a)+'</th><td>'+safe(b)+'</td><td>'+safe(c)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ct-second><h4>Assimiler · Partie II, préface et chapitres I–XVIII</h4><p>Lecture de Janet 1878, pp. 49–97. La carte suivante exprime les distinctions du Court Traité, et non une transposition de l’Éthique. Les trois genres comprennent quatre procédés parce que le ouï-dire et l’expérience sont regroupés sous l’opinion.</p>'+table+groups.map(([t,a,b])=>'<details class="a1kant-extra" data-a1-spinoza-ct-second-group><summary>'+safe(t)+'</summary><div class="bodytext">'+spinozaCTSecond.slice(a,b).map(([r,t,q,d,m,l,p,s])=>'<details class="a1kant-extra" data-a1-spinoza-ct-second-unit="'+safe(r)+'"><summary>'+safe(r==='P'?'Préface':'II.'+r)+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Problème :</b> '+safe(q)+'</p><p><b>Comprendre :</b> '+safe(d)+'</p><p><b>Reconstruction :</b> '+safe(m)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p><p><a href="'+base+(s==='Préface'?'Pr%C3%A9face':'Chapitre_'+safe(s))+'" target="_blank" rel="noopener noreferrer">Janet 1878 · '+safe(p)+'</a></p></div></details>').join('')+'</div></details>').join('')+'<h4>Éprouver la compréhension · Partie II</h4>'+spinozaCTSecondQuiz.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ct-second-quiz><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>La lecture des chapitres XIX–XXVI et des deux appendices se poursuit dans le panneau suivant. Les références à l’Éthique sont des pistes de comparaison, non une collation démonstrative achevée.</p></div>';
  }
  const spinozaCTFinal=[
  [
    "19",
    "Béatitude et union de l’âme et du corps",
    "Pourquoi l’analyse des passions doit-elle revenir à la constitution du corps ?",
    "Spinoza distingue les effets propres de l’étendue (mouvement et repos) et de la pensée (représentations et affects). Il cherche ensuite à expliquer leur rapport dans l’individu humain.",
    "Le corps est le premier objet perçu et aimé. Le texte soutient que l’âme ne crée pas le mouvement mais peut en modifier la direction dans les esprits animaux. L’union avec un objet plus parfait doit permettre de déplacer l’attachement premier au corps.",
    "Ce modèle d’interaction ne correspond pas à Éthique III, 2, qui exclut la détermination du corps par l’esprit et inversement. Les esprits animaux appartiennent à une physiologie historique, non validée aujourd’hui. Ne pas transformer l’affranchissement du corps en prescription de négligence corporelle.",
    "97–105",
    "XIX"
  ],
  [
    "20",
    "Trois objections sur les rapports psychocorporels",
    "Comment une modification du corps peut-elle changer une tristesse ?",
    "Le chapitre répond à trois objections : soulagement par des moyens corporels, impossibilité de mouvoir les autres corps par la pensée, production apparente du repos par l’âme.",
    "La première réponse distingue perception corporelle et évaluation ; la deuxième limite l’action supposée de l’âme à son propre corps ; la troisième explique indirectement le repos par les échanges entre corps. Le texte oppose aussi un soulagement temporaire et un changement d’attachement.",
    "La distinction entre soulagement et transformation de la connaissance n’est pas une opposition entre soin corporel et soin psychique. Le modèle des esprits animaux demeure une difficulté historique. Les développements signalés MS ne sont pas automatiquement des formulations de Spinoza.",
    "105–109",
    "XX"
  ],
  [
    "21",
    "Les limites de la raison",
    "Pourquoi savoir ce qui est favorable ne suffit-il pas toujours à agir ?",
    "La raison peut vaincre une opinion reçue par ouï-dire, mais se révèle parfois moins puissante qu’une inclination ancrée dans une expérience directe.",
    "Le chapitre reprend la règle de trois : la saisie de la proportion possède une puissance différente de celle d’un raisonnement sur la règle. De même, un amour plus puissant peut remplacer le premier, alors que le désir issu du seul raisonnement n’y suffit pas nécessairement.",
    "La note finale de Janet explicite cette reconstruction ; elle n’est pas de Spinoza. La distinction immédiat/médiat ne signifie pas que toute expérience vive soit vraie. Rapprocher d’Éthique IV, 7 et 14, sans assimiler leurs mécanismes.",
    "109–110",
    "XXI"
  ],
  [
    "22",
    "Connaissance vraie et régénération",
    "Comment l’union avec Dieu peut-elle transformer la manière d’exister ?",
    "Le dernier procédé de connaissance doit être immédiat : Dieu est le principe de l’intelligibilité des choses et ne dépend pas d’un intermédiaire plus fondamental que lui.",
    "Le corps et son idée ne se comprennent pas indépendamment de leur cause. L’union par la connaissance de cette cause produit un amour dont les effets diffèrent de ceux de l’attachement au corps. Spinoza désigne cette transformation comme une seconde génération.",
    "L’immédiateté ne garantit pas ici une connaissance exhaustive : le chapitre admet une connaissance de Dieu dans une certaine mesure. Le langage de régénération et l’opposition esprit/chair restent à interpréter ; ne pas en faire une doctrine de séparation de deux substances. Comparer Éthique II, 47 et V, 25–36.",
    "111–114",
    "XXII"
  ],
  [
    "23",
    "Immortalité de l’âme",
    "Que signifie la permanence de l’esprit si celui-ci est l’idée d’une chose ?",
    "Le texte oppose deux cas : l’âme unie seulement à un corps périssable et l’âme unie à un objet immuable.",
    "La permanence est rapportée à la permanence de la cause dont l’idée dépend. Une chose ne peut s’attribuer à elle-même son existence ou sa destruction si elle n’est pas sa propre cause. L’argument prolonge la théorie de l’union par l’amour.",
    "Ne pas transformer l’argument en preuve de survie de la personnalité, des souvenirs ou d’une conscience après la mort. Le rapport entre l’immortalité du Court Traité et l’éternité d’Éthique V, 21–23 exige une confrontation spécifique.",
    "114–115",
    "XXIII"
  ],
  [
    "24",
    "Amour de Dieu, lois et connaissance",
    "Pourquoi Dieu n’aime-t-il pas comme un individu qui répond à un autre ?",
    "Une réciprocité affective supposerait que Dieu soit modifié par une cause extérieure. Le texte refuse cette hypothèse, sans poser une séparation entre Dieu et les hommes.",
    "Il distingue les lois naturelles, auxquelles aucun événement ne peut déroger, des prescriptions humaines, qui peuvent être enfreintes. Enfin, il refuse de fonder la première connaissance de Dieu sur des paroles ou des signes dont il faudrait déjà comprendre la signification.",
    "Le passage emploie aussi un langage de finalités et d’instrumentalité à comparer avec l’appendice d’Éthique I. L’exemple des abeilles n’établit pas une finalité cosmique démontrée. Comparer Éthique V, 17–19 et 35–36 ainsi que TTP, chap. IV.",
    "115–119",
    "XXIV"
  ],
  [
    "25",
    "Les démons et l’explication des passions",
    "Pourquoi une puissance absolument mauvaise serait-elle contradictoire ?",
    "Un être totalement extérieur et contraire à la Nature infinie n’aurait aucune réalité. Le texte examine aussi l’hypothèse d’un être pensant entièrement privé de perfection.",
    "La durée et la stabilité sont rapportées à la perfection et à la dépendance envers Dieu. L’explication des passions donnée auparavant rend en outre inutile l’hypothèse de démons qui les produiraient.",
    "Ne pas confondre l’absence d’un principe métaphysique du mal avec la négation des dommages réels. Le raisonnement de ce chapitre est métaphysique et explicatif, pas une enquête empirique sur le surnaturel.",
    "119–120",
    "XXV"
  ],
  [
    "26",
    "La vraie liberté",
    "Quel rapport entre agir par une cause interne et communiquer des idées vraies à autrui ?",
    "Cinq propositions organisent l’argument sur activité, destruction, causes externes et cause immanente. Le texte en déduit une conception de la liberté liée à la puissance du vrai entendement.",
    "La permanence de l’effet est rattachée à sa cause immanente. L’activité se mesure au degré d’union avec Dieu ; une action envers autrui prend une valeur supérieure lorsqu’elle permet une communauté de connaissance et de désir. La liberté désigne une activité stable de l’intellect, et non une indétermination du choix.",
    "Le texte défend une liberté soustraite aux causes externes dans un sens fort. Il faut la confronter à la finitude et à la dépendance externe analysées dans Éthique IV. Le conseil de prudence final concerne la communication dans le contexte historique du traité, non le secret comme valeur absolue.",
    "120–125",
    "XXVI"
  ],
  [
    "A1",
    "Substance : première forme géométrique",
    "Comment passer d’une argumentation suivie à un réseau explicite de dépendances démonstratives ?",
    "Sept axiomes, quatre propositions et un corollaire reprennent les questions de la distinction des substances, de leur causalité, de leur infinité et de leur existence.",
    "Axiomes I, II et IV → proposition I (distinction réelle et absence d’attribut partagé) ; I et axiome V → II (impossibilité de produire une autre substance) ; II et axiome VI → III (infinité) ; I–III et axiome III → IV (existence par soi). Le corollaire rapporte l’ensemble à la Nature infinie.",
    "La numérotation des axiomes et propositions ne coïncide pas avec celle d’Éthique I. La proposition I de Janet contient une formulation dont la relation à sa démonstration appelle un examen ; ne pas lisser la distinction entre substances de même attribut et pluralité de substances. Lire aussi la note du traducteur sur la forme géométrique.",
    "126–128",
    "appendice"
  ],
  [
    "A2",
    "Âme humaine : idée, corps et sensation",
    "Pourquoi l’âme n’est-elle ni l’attribut Pensée ni le corps dont elle est l’idée ?",
    "L’âme est étudiée comme idée d’un objet existant ; les autres opérations mentales présupposent cette modification première. Le texte généralise le rapport idée/objet au-delà des seuls modes de l’étendue.",
    "Pour le cas humain, le corps est défini par une proportion de mouvement et de repos. Les variations et leur distribution dans les parties du corps sont mises en rapport avec la diversité des sensations. Le texte revient enfin à la réflexion, à la connaissance de Dieu et à l’immortalité.",
    "Les notes de Janet signalent des différences entre manuscrits A et B et un passage obscur sur les essences et les idées ; la citation de Sigwart est un commentaire, pas un fragment de Spinoza. La théorie physique est historique. Raccords : Éthique II, 11–13, physique après II, 13 et II, 19–23.",
    "129–134",
    "appendice"
  ]
];
  const spinozaCTFinalQuiz=[
  [
    "Pourquoi le Court Traité ne doit-il pas être présenté comme un exposé achevé du parallélisme ?",
    "II.19–20 attribue encore à l’âme un pouvoir de changer la direction du mouvement corporel ; Éthique III, 2 exclut cette détermination entre attributs."
  ],
  [
    "Une expérience agréable est-elle supérieure à une démonstration parce qu’elle est agréable ?",
    "Non. II.21–22 distingue la puissance affective d’une expérience et la connaissance immédiate vraie ; la vivacité d’un vécu n’est pas un critère suffisant de vérité."
  ],
  [
    "Que signifie régénération dans le raisonnement ?",
    "Une transformation des effets de la connaissance et de l’amour, rapportée à l’union avec Dieu ; ce n’est ni une naissance biologique ni une technique de développement personnel."
  ],
  [
    "Éternité et survie de la mémoire sont-elles synonymes ?",
    "Non. II.23 rapporte la permanence à la nature de l’objet et de la cause. Il faut confronter cette thèse à Éthique V, sans en tirer une preuve de survie autobiographique."
  ],
  [
    "Peut-on transgresser une loi de la Nature comme une loi civile ?",
    "Non dans II.24 : la première décrit une nécessité, la seconde est une prescription que des êtres humains peuvent enfreindre."
  ],
  [
    "Pourquoi la dernière définition de la liberté ne contredit-elle pas simplement la nécessité ?",
    "La liberté tient au genre de cause dont une activité dépend, non à une absence de cause. Reste la question de la dépendance inévitable des êtres finis."
  ],
  [
    "Quelle différence entre la substance et l’âme humaine dans les appendices ?",
    "La substance est examinée dans son indépendance ; l’âme est un mode de la pensée, déterminé comme idée d’un objet. L’attribut et son mode ne sont pas interchangeables."
  ]
];
  const spinozaCTTensions=[
  [
    "Corps et esprit",
    "II.19–20 ; appendice II",
    "Éthique II, 7 et III, 2",
    "L’interaction directionnelle est à distinguer de la causalité sous chaque attribut."
  ],
  [
    "Raison et affect",
    "II.21–22",
    "Éthique IV, 7, 14 ; V, 25–27",
    "Distinguer puissance du vécu, connaissance vraie et activité."
  ],
  [
    "Immortalité et éternité",
    "II.23, 26 ; appendice II",
    "Éthique V, 21–23, 29–31",
    "Ne pas assimiler éternité à prolongement de la durée personnelle."
  ],
  [
    "Dieu et les lois",
    "II.24",
    "Éthique I, appendice ; V, 17–19 ; TTP IV",
    "Refus d’un Dieu affectivement réactif ; langage de finalité à interroger."
  ],
  [
    "Liberté et finitude",
    "II.26",
    "Éthique I, déf. 7 ; IV, 3–4 ; V",
    "Cause interne, dépendance naturelle, activité et limites de l’être fini."
  ],
  [
    "Démonstration",
    "Appendice I",
    "Éthique I, déf., axiomes et prop. 1–15",
    "Comparer les prémisses et les dépendances, pas seulement la forme géométrique."
  ]
];
  function spinozaCTFinalPanel(){
    const base='https://fr.wikisource.org/wiki/Court_Trait%C3%A9/';
    const render=([r,t,q,d,m,l,p,s])=>'<details class="a1kant-extra" data-a1-spinoza-ct-final-unit="'+safe(r)+'"><summary>'+safe(r.startsWith('A')?'Appendice '+r.slice(1):'II.'+r)+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Problème :</b> '+safe(q)+'</p><p><b>Comprendre :</b> '+safe(d)+'</p><p><b>Reconstruction :</b> '+safe(m)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p><p><a href="'+base+(s==='appendice'?'Appendice':'Seconde_partie/Chapitre_'+safe(s))+'" target="_blank" rel="noopener noreferrer">Janet 1878 · '+safe(p)+'</a></p></div></details>';
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Questions de confrontation avec l’Éthique"><table class="a1matrix-table a1matrix-standard a1matrix-cols-4"><caption>Six questions de confrontation — pistes de travail</caption><thead><tr><th scope="col">Problème</th><th scope="col">Court Traité</th><th scope="col">Éthique et autres textes</th><th scope="col">Distinction</th></tr></thead><tbody>'+spinozaCTTensions.map(([t,a,b,d])=>'<tr data-a1-spinoza-ct-tension><th scope="row">'+safe(t)+'</th><td>'+safe(a)+'</td><td>'+safe(b)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ct-final><h4>Assimiler · II.19–26 et les deux appendices</h4><p>Lecture de Janet 1878, pp. 97–134. Les huit derniers chapitres reviennent sur les causes des passions, le pouvoir de la raison et la définition de la liberté. Les appendices reprennent la substance et l’âme. Chaque commentaire est une reconstruction éditoriale ; les notes MS, P. J. et les variantes ne sont pas assimilées au texte principal.</p><details class="a1kant-extra" data-a1-spinoza-ct-final-group="chapters"><summary>Béatitude, régénération, immortalité et liberté · huit chapitres</summary><div class="bodytext">'+spinozaCTFinal.slice(0,8).map(render).join('')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ct-final-group="appendices"><summary>Les deux appendices · substance et âme humaine</summary><div class="bodytext">'+spinozaCTFinal.slice(8).map(render).join('')+'</div></details><h4>Éprouver la compréhension · aboutissement</h4>'+spinozaCTFinalQuiz.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ct-final-quiz><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<h4>Confronter sans confondre</h4>'+table+'<p>Les 36 chapitres, deux dialogues, la préface et les deux appendices ont maintenant une unité de lecture. La couverture structurelle ne garantit pas une collation des témoins, une analyse de chaque note ni la validation de toutes les démonstrations de l’Éthique. Les six questions de confrontation sont un programme explicite.</p></div>';
  }
  function spinozaCTPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Carte-mère du Court traité"><table class="a1matrix-table a1matrix-standard a1matrix-cols-4"><caption>Carte-mère : de la Nature à la liberté</caption><thead><tr><th scope="col">Passages</th><th scope="col">Problème</th><th scope="col">Fonction dans l’œuvre</th><th scope="col">État de lecture</th></tr></thead><tbody>'+spinozaCTMap.map(([r,t,d,s])=>'<tr data-a1-spinoza-ct-map><th scope="row">'+safe(r)+'</th><td>'+safe(t)+'</td><td>'+safe(d)+'</td><td>'+safe(s)+'</td></tr>').join('')+'</tbody></table></div>';
    const toc=spinozaCTTOC.map((part,p)=>'<details class="a1kant-extra" data-a1-spinoza-ct-toc="'+(p+1)+'"><summary>Partie '+(p+1)+' · '+part.length+' chapitres</summary><div class="bodytext">'+(p===1?'<p>Préface</p>':'')+'<ol>'+part.map((t,i)=>'<li data-a1-spinoza-ct-chapter-index="'+(p+1)+'-'+(i+1)+'">'+safe(t)+(p===0&&i===1?' <span>— suivie des deux dialogues</span>':'')+'</li>').join('')+'</ol></div></details>').join('');
    return '<div data-a1-spinoza-ct><h4>Découvrir · une ontologie qui engage notre manière de vivre</h4><p>Le texte demande comment un être humain, qui appartient à la Nature, peut parvenir à une connaissance et à une manière d’exister plus libres. Il ne commence donc pas par une morale faite de commandements. Il commence par les rapports de dépendance qui constituent le réel.</p><p><b>État du texte :</b> l’original latin est perdu ; les témoins conservés sont néerlandais. La lecture de la première partie se fonde ici sur la traduction de Paul Janet (1878, pp. 3–48), dialogues inclus dans I.2. Les remarques signalées MS dans cette traduction sont des notes manuscrites, dont Janet lui-même questionne l’attribution ; P. J. désigne les interventions du traducteur. <a href="https://www.kb.nl/en/discover-admire/masterpieces/korte-verhandeling-spinoza" target="_blank" rel="noopener noreferrer">Notice du manuscrit 75 G 15</a>. Les titres courts et exemples Atlas sont éditoriaux.</p><h4>Carte-mère de l’œuvre</h4>'+table+toc+'<p>Deux appendices : substance, âme humaine. La carte et l’index donnent la structure complète ; les 36 chapitres, les dialogues, la préface et les deux appendices disposent chacun d’une unité de lecture approfondie.</p><h4>Assimiler · Partie I, les dix chapitres et deux dialogues</h4>'+spinozaCTChapters.map(([r,t,q,d,m,l,p,s])=>'<details class="a1kant-extra" data-a1-spinoza-ct-unit="'+safe(r)+'"><summary>'+safe(r)+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Problème :</b> '+safe(q)+'</p><p><b>Comprendre :</b> '+safe(d)+'</p><p><b>Reconstruction :</b> '+safe(m)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p><p><a href="https://fr.wikisource.org/wiki/Court_Trait%C3%A9/Premi%C3%A8re_partie/Chapitre_'+safe(s)+'" target="_blank" rel="noopener noreferrer">Janet 1878 · '+safe(p)+'</a></p></div></details>').join('')+'<h4>Éprouver la compréhension</h4>'+spinozaCTQuiz.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ct-quiz><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p><b>Suite :</b> collation des variantes et des notes, confrontation démonstrative à l’Éthique et révision transversale. Les rapprochements proposés sont des pistes, non des démonstrations déjà vérifiées dans leur détail.</p>'+spinozaCTSecondPanel()+spinozaCTFinalPanel()+'</div>';
  }
  const spinozaPPDMap=[
  [
    "Préface de Meyer",
    "Statut de l’exposition",
    "Distinguer système exposé, méthode et convictions de l’auteur.",
    "Étudiée"
  ],
  [
    "I, introduction et définitions",
    "Conditions de la certitude",
    "Comprendre le passage du doute à la reconstruction géométrique.",
    "Étudiées par séquences"
  ],
  [
    "I, prop. 1–4",
    "Cogito",
    "Établir la première certitude.",
    "Annotées"
  ],
  [
    "I, axiomes IV–XI et prop. 5–7",
    "Existence de Dieu",
    "Trois arguments et critique de deux prémisses.",
    "Annotées"
  ],
  [
    "I, prop. 8–12",
    "Substances et causalité divine",
    "Distinction réelle, perfection, unicité et conservation.",
    "Annotées"
  ],
  [
    "I, prop. 13–15",
    "Vérité et erreur",
    "Véracité divine, assentiment et volonté.",
    "Annotées"
  ],
  [
    "I, prop. 16–21",
    "Attributs divins et existence des corps",
    "Revenir à l’étendue après la reconstruction de la certitude.",
    "Annotées"
  ],
  [
    "II, prop. 1–37",
    "Physique cartésienne",
    "Étendue, mouvement, repos, chocs et règles de transmission.",
    "37 propositions annotées"
  ],
  [
    "III, fragment (2 propositions)",
    "Monde visible",
    "Construction hypothétique de la genèse du monde.",
    "Fragment étudié"
  ]
];
  const spinozaPPDProps=[
  [
    1,
    "La certitude de sa propre existence",
    "La connaissance certaine de quelque chose présuppose celle de notre existence comme sujet affirmant ou niant. Le texte distingue cette condition d’une attention explicite et permanente au moi.",
    "Point de départ cartésien ; ne pas en faire le point de départ de l’Éthique."
  ],
  [
    2,
    "Une certitude par soi",
    "Si la certitude du je suis dépendait d’une vérité antérieure, la première proposition serait contredite. La preuve procède par l’absurde à partir de I.1 et de l’axiome I.",
    "L’antériorité est ici épistémique, non chronologique."
  ],
  [
    3,
    "Le corps demeure en question",
    "L’axiome II, préparé par le doute des sens dans l’introduction, exclut le corps comme contenu de la première certitude. Il reste à établir son existence.",
    "Douter du corps n’est pas démontrer qu’il n’existe pas."
  ],
  [
    4,
    "Le cogito",
    "Les trois propositions précédentes et l’axiome III limitent le premier savoir indubitable à l’existence en tant que pensant. Le cogito est saisi immédiatement, non comme résultat d’un syllogisme universel.",
    "Ne pas déduire encore de cette certitude que l’âme est une substance autonome ; voir I.8."
  ],
  [
    5,
    "Existence et concept de Dieu",
    "Première preuve : le concept de l’être suprêmement parfait est pris comme impliquant l’existence nécessaire. Définition IX et axiome VI sont les repères conceptuels à contrôler ; la transcription consultée renvoie à VIII dans la démonstration.",
    "Il existe une difficulté de renvoi interne ; ne pas corriger le texte sans collation. L’argument ontologique dépend de prémisses métaphysiques."
  ],
  [
    6,
    "La cause de l’idée de Dieu",
    "Deuxième preuve : le contenu représentatif d’une idée exige une cause qui possède la réalité correspondante formellement ou éminemment. La finitude du sujet exclut qu’il suffise à expliquer l’idée de l’infini.",
    "Réalité objective signifie ici réalité représentée par l’idée, non objectivité scientifique moderne. Argument cartésien, non preuve empirique."
  ],
  [
    7,
    "La cause de notre existence",
    "Troisième preuve : notre conservation actuelle réclame une cause. Le scolie conteste les axiomes cartésiens du plus difficile et du moins difficile ; deux lemmes reconstruisent l’argument par nécessité d’existence et conservation par soi.",
    "Critiquer une preuve sans abandonner sa conclusion : le cas est explicitement documenté. La notion de perfection désigne ici la réalité, non une qualité morale."
  ],
  [
    8,
    "Distinction réelle de l’âme et du corps",
    "Les concepts distincts de pensée et d’étendue et la puissance divine de réaliser le clairement conçu conduisent, avec la définition X, à deux substances réellement distinctes.",
    "C’est la thèse exposée, non celle de Spinoza : Meyer récuse explicitement l’assimilation de l’âme humaine à une substance absolue."
  ],
  [
    9,
    "Entendement divin",
    "Le texte écarte une connaissance divine limitée et l’absence totale de connaissance par leur incompatibilité avec la perfection et la causalité divine.",
    "Le scolie demande de ne pas exclure toute perfection de l’étendue. Examiner ce que signifie perfection chez Descartes et dans l’Éthique."
  ],
  [
    10,
    "La perfection ne vient pas d’ailleurs",
    "Une perfection extérieure contredirait l’indépendance du principe suprême. Si une perfection existe par soi et nécessairement, le raisonnement la rapporte à Dieu.",
    "Le raisonnement mobilise I.7 ; ne pas lire l’indépendance comme un isolement spatial."
  ],
  [
    11,
    "Unicité",
    "Supposer deux dieux conduit à rendre la vérité de l’idée de chacun dépendante de l’autre. Cela contredit I.10.",
    "Unicité du principe parfait et monisme de la substance ne sont pas encore des conclusions identiques."
  ],
  [
    12,
    "Conservation et création",
    "L’axiome X assimile la puissance requise pour conserver à celle de la création. La dépendance envers Dieu s’étend par les corollaires aux essences, à l’existence et à la connaissance.",
    "Comparer Éthique I.25 et le Court Traité I.3 : causalité immanente et création cartésienne ne doivent pas être confondues."
  ],
  [
    13,
    "Véracité divine",
    "La tromperie est rapportée à une imperfection, incompatible avec la définition de Dieu. Le résultat prépare la garantie de la connaissance claire et distincte.",
    "Le vocabulaire de bonté et de tromperie ne doit pas être transposé sans examen à l’ontologie de l’Éthique."
  ],
  [
    14,
    "Règle de vérité",
    "La faculté de discerner le vrai est conservée par un Dieu non trompeur (I.12–13). La perception claire et distincte ne peut alors être trompeuse dans le système exposé.",
    "Distinguer cette garantie cartésienne de la certitude intrinsèque dans TRE §§34–35 et Éthique II.43."
  ],
  [
    15,
    "Erreur et liberté",
    "L’erreur est une privation du bon usage d’une volonté qui peut dépasser les limites de l’entendement. Le cheval ailé sert à distinguer représentation et affirmation d’existence.",
    "Meyer désigne expressément ce scolie comme une thèse rejetée par Spinoza. Comparer Court Traité II.16 et Éthique II.48–49."
  ],
  [
    16,
    "Incorporéité",
    "La démonstration suppose qu’un corps est divisible en parties et que la composition est incompatible avec la perfection divine. Une autre preuve distingue parties dépendantes et indépendantes.",
    "Éthique I.15 scolie traite autrement l’étendue infinie et la divisibilité des modes. Ne pas attribuer à Spinoza une exclusion de l’attribut Étendue."
  ],
  [
    17,
    "Simplicité",
    "Des parties constituantes seraient antérieures à Dieu, contrairement à I.12 cor. 4. Le corollaire distingue seulement par raison entendement, décret, volonté et puissance.",
    "Ce résultat appartient au système exposé ; les distinctions de l’Éthique doivent être examinées séparément."
  ],
  [
    18,
    "Immutabilité",
    "L’absence de parties exclut un changement partiel ; l’existence nécessaire exclut un changement de l’essence entière. I.17 et les preuves d’existence sont mobilisées.",
    "Distinguer immutabilité de l’essence et variation des modes."
  ],
  [
    19,
    "Éternité",
    "La limitation de l’existence divine contredirait son existence nécessaire et sa connaissance de soi. Le texte appelle éternité cette existence sans limite.",
    "Les Pensées métaphysiques II.1 et Éthique I déf. 8 demandent un examen distinct : ne pas confondre éternité et durée indéfinie."
  ],
  [
    20,
    "Décret éternel",
    "I.17 et I.19 permettent de rapporter à une même essence la connaissance et le décret éternels. Le corollaire en tire la constance divine.",
    "La préordination cartésienne doit être confrontée à la nécessité immanente, notamment Éthique I.29 et 33."
  ],
  [
    21,
    "Retour à l’existence des corps",
    "La règle de vérité (I.14) est appliquée aux perceptions involontaires. Le texte explique par la substance étendue leur production, puis distingue le corps auquel nous sommes unis des autres corps.",
    "Le point de départ demeure cartésien et l’argument dépend des prémisses antérieures. Éthique II.13 et III.2 proposent un autre régime de rapport corps-esprit."
  ]
];
  const spinozaPPDQuiz=[
  [
    "Le cogito prouve-t-il déjà l’existence des corps ?",
    "Non : I.3–4 sépare la première certitude du problème du corps, repris en I.21."
  ],
  [
    "Pourquoi l’argument de I.7 mérite-t-il une lecture particulière ?",
    "Le scolie refuse deux prémisses de Descartes et les remplace par des lemmes sans rejeter la conclusion."
  ],
  [
    "Spinoza défend-il le libre arbitre au scolie de I.15 ?",
    "Il y expose la position cartésienne ; Meyer précise que Spinoza la rejette."
  ],
  [
    "Une démonstration géométrique suffit-elle à rendre vraies ses prémisses ?",
    "Non : elle explicite la dépendance de la conclusion à ses prémisses ; leur statut doit encore être examiné."
  ],
  [
    "Pourquoi comparer Pensées métaphysiques I.6 au conatus ?",
    "Le chapitre refuse de faire de la tendance à persévérer une entité distincte de la chose ; la démonstration d’Éthique III.6–7 reste à reconstruire."
  ]
];
  const spinozaPMIndex=[["Être réel, forgé, de raison","Essence, existence, idée, puissance","Nécessaire, impossible, possible, contingent","Durée et temps","Opposition et ordre","Un, vrai, bien"],["Éternité","Unité","Immensité","Immutabilité","Simplicité","Vie","Entendement","Volonté","Puissance","Création","Concours divin","Âme humaine"]];
  const spinozaPPDSecond=[
  [
    1,
    "Distinguer le corps des qualités sensibles",
    "L’exemple d’un solide réduit en poudre montre que sa résistance au toucher change alors que sa corporéité demeure. L’axiome II.2 permet de distinguer essence et propriété variable.",
    "L’abstraction des qualités sensibles est un geste de la physique cartésienne ; elle ne nie pas leur réalité comme expériences."
  ],
  [
    2,
    "L’étendue comme essence de la matière",
    "II.1 retire les qualités variables ; les axiomes II.2 et 7 identifient ce qui reste nécessaire au corps. Le corollaire identifie réellement espace et corps.",
    "La notion cartésienne d’étendue corporelle ne coïncide pas sans examen avec l’attribut Étendue d’Éthique II.2."
  ],
  [
    3,
    "Le vide comme contradiction",
    "Le vide est défini comme une extension dépourvue de corps ; II.2 rend cette définition contradictoire à l’intérieur du système.",
    "C’est une conséquence des définitions, non une démonstration expérimentale de l’absence de vide."
  ],
  [
    4,
    "Quantité de matière et espace",
    "Si corps et espace ne diffèrent pas réellement, une même quantité d’étendue correspond à une même quantité de matière. Le corollaire compare l’air et l’or occupant un volume égal.",
    "La quantité cartésienne de matière n’est pas la masse de la physique contemporaine."
  ],
  [
    5,
    "Divisibilité et atomisme",
    "La définition de l’atome exige une indivisibilité naturelle, mais II.2, l’axiome 9 et la définition 7 impliquent la divisibilité de toute étendue.",
    "Le scolie traite des paradoxes de l’infini par la distinction cartésienne infini/indéfini ; il ne réfute pas l’atomisme scientifique moderne."
  ],
  [
    6,
    "Une même matière partout",
    "Toute limite conçue suppose une étendue au-delà ; la matière ne possède donc pas de borne assignable par notre entendement. Le ciel et la terre relèvent d’une même matière.",
    "Indéfini ne veut pas dire infini au sens de la définition spinoziste de Dieu. Le scolie examine Zénon et le rôle des sensations dans la recherche des causes."
  ],
  [
    7,
    "Déplacement et exclusion mutuelle",
    "Si deux corps de même volume occupaient simultanément la place de l’un d’eux, II.4 serait contredite. Tout remplacement suppose donc un autre déplacement.",
    "La proposition appartient à un modèle de plénitude et d’impénétrabilité."
  ],
  [
    8,
    "Le lieu abandonné",
    "Dans le même instant où un corps se déplace, les corps voisins se rejoignent ou un autre corps remplit l’espace laissé libre. Le corollaire reconstruit ainsi un circuit de déplacements.",
    "Le scolie refuse une explication finaliste par l’évitement du vide ; il exige une impulsion positive. Le circuit peut être sinueux."
  ],
  [
    9,
    "Section du canal et vitesse",
    "Dans un canal rempli, des sections de tailles différentes exigent des vitesses inverses à leurs sections pour conserver le débit dans les conditions posées.",
    "C’est un cas géométriquement idéalisé ; ne pas l’étendre sans conditions à tous les écoulements."
  ],
  [
    10,
    "Variation continue des vitesses",
    "Un canal dont l’espace varie continûment permet de concevoir une multiplicité indéfinie de vitesses locales, par II.9 et le lemme géométrique intermédiaire.",
    "Le modèle dépend de la géométrie du canal et de la plénitude."
  ],
  [
    11,
    "Divisions actuelles de la matière",
    "L’axiome 16 relie la diversité simultanée des vitesses à une distinction des parties. II.10 sert donc à inférer des divisions réelles en nombre indéfini.",
    "Distinguer divisibilité possible (II.5) et division effective dans le modèle."
  ],
  [
    12,
    "Cause générale du mouvement",
    "Le scolie de II.11 distingue l’origine générale du mouvement et les causes particulières de ses modifications. La première relève ici de Dieu créateur.",
    "Ne pas confondre création et causalité immanente. Le renvoi du scolie à I.17 est signalé comme problématique par une note de l’édition en ligne."
  ],
  [
    13,
    "Conservation générale",
    "La constance de la création divine est appliquée à la quantité totale de mouvement et de repos. La preuve dépend de I.12, I.20 et II.12.",
    "Ni cette grandeur scalaire ni sa justification théologique ne sont identiques à la conservation moderne de la quantité de mouvement vectorielle ou de l’énergie."
  ],
  [
    14,
    "Persévérer dans son état",
    "La constance divine et l’abstraction des causes extérieures conduisent à la persistance d’un état ; le corollaire en tire la continuité du mouvement non contrarié.",
    "Raccord important avec Pensées métaphysiques I.6 et Éthique III.6–7, sans réduire le conatus d’un individu composé à l’inertie mécanique."
  ],
  [
    15,
    "La direction rectiligne",
    "La courbure introduit une détermination qui demande une explication supplémentaire. La proposition et son scolie cherchent à déduire la droite de la définition du mouvement.",
    "Le scolie reconnaît une objection au raisonnement par la simplicité ; l’accord partiel avec l’inertie moderne ne valide pas toute la démonstration."
  ],
  [
    16,
    "La tangente",
    "La pierre en mouvement circulaire sert à distinguer son trajet contraint de sa direction instantanée. Une seconde preuve recourt aux polygones inscrits.",
    "L’argument géométrique explique une direction, pas une force mystérieuse émanant du corps."
  ],
  [
    17,
    "S’éloigner du centre",
    "Une fois la contrainte supprimée, le trajet tangent mène à des points plus éloignés du centre. II.16 et une proposition d’Euclide sont mobilisées.",
    "La tendance centrifuge décrite ne se confond pas avec une force radiale réelle après libération."
  ],
  [
    18,
    "Quantité conservée sans transfert",
    "Dans le cas où le choc ne transmet pas de mouvement, II.13 empêche d’en supposer une disparition. Le raisonnement vaut symétriquement pour le repos.",
    "Lire l’hypothèse explicite de la démonstration avant de généraliser la formulation de la proposition ; II.20 traite le transfert."
  ],
  [
    19,
    "Mouvement et détermination",
    "Le corps peut rebondir sans rester immobile pendant un intervalle. Sa direction a changé alors que sa quantité de mouvement, au sens cartésien, reste identique.",
    "La séparation de la direction et de la quantité scalaire structure les règles suivantes ; ce n’est pas la définition vectorielle moderne."
  ],
  [
    20,
    "Transfert",
    "Lorsque l’un des corps entraîne l’autre, la quantité cédée correspond à la quantité acquise selon II.13.",
    "La conservation invoquée est celle du système cartésien."
  ],
  [
    21,
    "Grandeur et quantité de mouvement",
    "À vitesse identique, la quantité cartésienne croît avec la grandeur corporelle ; le texte raisonne à partir de deux corps égaux réunis.",
    "La grandeur est ici liée à l’étendue, non à une mesure moderne de masse inerte."
  ],
  [
    22,
    "Vitesse et quantité de mouvement",
    "À grandeur égale, le doublement de la vitesse est rapporté à une quantité de mouvement double. Les corollaires mettent en relation volume, rapidité et force de persistance.",
    "Le terme force change de fonction selon le contexte ; ne pas l’identifier à la force newtonienne."
  ],
  [
    23,
    "Le changement minimal",
    "La persistance dans l’état, établie en II.14, sert à poser une règle de moindre modification lors des rencontres.",
    "C’est une prémisse propre à cette construction mécanique, non un principe variationnel moderne démontré."
  ],
  [
    24,
    "Règle 1 : symétrie du choc",
    "Deux corps égaux de vitesses opposées sont supposés rebondir symétriquement. La preuve invoque leur égalité et l’opposition de direction.",
    "Cas idéalisé ; la symétrie seule ne fixe pas tous les résultats possibles d’un choc réel."
  ],
  [
    25,
    "Règle 2 : inégalité de grandeur",
    "Avec vitesses égales et directions opposées, le plus petit corps est supposé changer seul de direction ; II.21 sert à hiérarchiser les forces.",
    "Cette règle n’est pas en général conforme aux lois physiques modernes."
  ],
  [
    26,
    "Quantités égales, vitesses différentes",
    "Un corps deux fois plus grand et deux fois moins rapide est traité comme son partenaire du point de vue de la quantité cartésienne. Le résultat est déduit de II.24.",
    "Même grandeur scalaire ne signifie pas même vitesse ni même énergie."
  ],
  [
    27,
    "Règle 3 : inégalité de vitesse",
    "À grandeurs égales, le texte fait rebondir le plus lent et transfère vers lui une fraction du surplus de vitesse du plus rapide, pour que leurs mouvements deviennent concordants.",
    "Le scolie et le corollaire introduisent des distinctions supplémentaires sur la détermination ; ils demandent une collation séparée."
  ],
  [
    28,
    "Règle 4 : obstacle plus grand au repos",
    "Le corps plus petit est supposé rebondir sans déplacer le plus grand, quelle que soit sa vitesse. La démonstration compare trois issues par le moindre changement.",
    "Exemple manifeste où les prémisses cartésiennes ne suffisent pas à une physique valide : ce résultat est incompatible avec la mécanique moderne."
  ],
  [
    29,
    "Règle 5 : obstacle plus petit au repos",
    "Le mobile plus grand entraîne le plus petit à une vitesse commune ; le texte compare le transfert à une inversion complète de direction.",
    "Il ne s’agit pas d’une règle générale du choc réel."
  ],
  [
    30,
    "Règle 6 : grandeurs égales, repos d’un corps",
    "Le texte rejette le simple entraînement et le simple rebond en invoquant l’égalité des forces. Il retient un transfert partiel accompagné d’un rebond.",
    "Le classement des issues dépend du modèle du moindre changement."
  ],
  [
    31,
    "Règle 7 : rattrapage",
    "Deux mobiles dans une même direction peuvent être traités par comparaison de l’excès de grandeur et de l’excès de vitesse. Le texte en déduit entraînement ou rebond.",
    "Le scolie annonce le passage des corps abstraitement isolés à leurs environnements."
  ],
  [
    32,
    "Équilibre dans un milieu",
    "Un corps entouré d’impulsions égales dans toutes les directions demeure au repos ; une direction privilégiée contredirait la symétrie supposée.",
    "L’équilibre des actions n’est pas identique à l’absence d’interactions."
  ],
  [
    33,
    "Une impulsion supplémentaire",
    "Les corpuscules environnants se remplacent continuellement. Une action même très faible peut alors déterminer le déplacement du corps équilibré.",
    "Le résultat dépend des hypothèses cartésiennes sur le milieu, notamment du rebond décrit en II.28."
  ],
  [
    34,
    "Vitesse et impulsion directrice",
    "Les impulsions environnantes se compensent dans le modèle ; la vitesse attribuée au corps est bornée par celle de l’action extérieure supplémentaire.",
    "La distinction entre force, quantité et vitesse doit être interprétée dans le lexique historique."
  ],
  [
    35,
    "Le rôle du milieu",
    "La quantité de mouvement acquise est attribuée surtout aux corps environnants lorsqu’une petite action suffit à déterminer un grand corps.",
    "Ne pas présenter cette preuve comme une théorie contemporaine de transfert d’énergie."
  ],
  [
    36,
    "La main dans un fluide",
    "Le texte infère des conditions de mouvement des corpuscules à partir d’une main supposée pouvoir se déplacer sans résistance dans toutes les directions.",
    "L’absence de résistance est une idéalisation ; les renvois aux règles de choc conditionnent l’inférence."
  ],
  [
    37,
    "Fluidité et dureté",
    "La possibilité d’un déplacement sous une impulsion quelconque est rapportée à la symétrie du mouvement des particules. Le scolie distingue la fluidité de la dureté par les relations de mouvement et de repos.",
    "Cette explication corpusculaire historique ouvre une comparaison avec la composition des individus dans Éthique II, après la proposition 13 ; elle ne s’y substitue pas."
  ]
];
  const spinozaPPDSecondLabs=[
  [
    "Le plein est-il un fait démontré par l’expérience ?",
    "Reconstituer II.2 → II.3 : l’impossibilité du vide découle de l’identification de matière et étendue. Si cette prémisse est contestée, la conclusion ne suit plus nécessairement. Une inférence valide et une théorie empiriquement correcte sont deux exigences."
  ],
  [
    "Conservation, persistance, changement",
    "II.12–14 fondent la conservation et la persistance sur la constance divine. II.19–23 séparent quantité, direction et changement. Repérer pourquoi II.28 dépend de cette architecture et pourquoi son résultat ne peut être repris comme loi physique actuelle."
  ],
  [
    "Du corps isolé au milieu",
    "Comparer le scolie de II.31 à II.32–37. L’objet n’est plus seulement le couple qui se heurte : les interactions environnantes entrent dans la construction. Le raccord à la théorie de l’individu composé d’Éthique II reste une comparaison à démontrer."
  ]
];
  const spinozaPMFirst=[
  [
    1,
    "Être réel, fiction et êtres de raison",
    "Le problème est de ne pas confondre ce qui existe avec les outils par lesquels nous le pensons. Le chapitre distingue la chimère contradictoire, la fiction composée sans règle rationnelle et les êtres de raison. Ces derniers sont des opérations réelles de pensée, mais leurs objets supposés ne constituent pas des réalités supplémentaires. Trois fonctions : retenir (genres et espèces), comparer (temps, nombre et mesure), imaginer positivement des négations (cécité, limite, obscurité). La classification du bipède sans plumes sert à montrer la différence entre un instrument de mémoire et une définition adéquate de l’homme. Enfin, la division substance/mode se distingue de la division substance/accident : un mouvement appartient au corps, tandis que son rapport à la figure triangulaire peut être nommé accident. Ne pas confondre inexistence d’un référent séparé et inexistence de l’acte mental.",
    "Lecture du latin Gebhardt, pp. 233–237. La fiction est ici expliquée par le lexique cartésien de la liberté de la volonté : comparer TRE §§52–65 et Éthique II.48–49. La division de l’être fini en substance et mode demeure cartésienne ; ne pas la projeter sur le monisme ultérieur.",
    "https://www.iliesi.cnr.it/spinoza/cogitata/cogitata_xhtml.html"
  ],
  [
    2,
    "Les quatre sens de l’être",
    "Le texte part de trois prémisses : Dieu contient éminemment les perfections des créatures, les connaît et les produit par sa volonté. Quatre distinctions s’ensuivent pour les créatures : essence comprise dans les attributs divins ; idée comme contenu représentatif de l’idée divine ; puissance divine de production ; existence effective. Ces distinctions ne valent pas pour Dieu. L’essence formelle d’une chose non existante n’est ni indépendante ni une création actuelle ; elle dépend de l’essence divine. Exemple du sculpteur : concevoir une statue et la produire sont deux opérations distinctes. La parabole et ses ordonnées éclairent la dépendance de l’intelligibilité des effets à l’égard de leur principe.",
    "Lecture française Appuhn et contrôle latin pp. 237–239. Le renvoi à l’axiome 9 de I dans la transcription française correspond à l’axiome 8 dans le latin consulté ; la divergence reste à collationner. L’exclusion de l’étendue divine et l’expression extra Deum appartiennent au cadre exposé : comparer Éthique I.15, 25 et II.8.",
    "https://www.spinozaetnous.org/wiki/Pens%C3%A9es_m%C3%A9taphysiques/Premi%C3%A8re_partie/chapitre_II"
  ],
  [
    3,
    "Nécessaire, impossible, possible et contingent",
    "Nécessité et impossibilité se disent de l’essence ou de la cause. Dieu existe nécessairement par essence ; la chimère est contradictoire. Une chose créée relève, pour son existence, de l’ordre des causes. Possible : on connaît la cause efficiente mais ignore sa détermination. Contingent : on considère une essence sans examiner sa cause. Ces deux derniers termes expriment une limite de connaissance. Le chapitre passe ensuite à une démonstration par la conservation divine et l’éternité du décret. Il se termine sur une difficulté expressément non résolue dans le cadre cartésien : concilier la volonté humaine libre avec la détermination divine.",
    "Lecture française et contrôle latin pp. 240–244. Ne pas effacer l’aveu final d’ignorance en substituant la solution ultérieure de l’Éthique. La note marginale néerlandaise et l’explication de l’éditeur moderne sont des strates distinctes. Raccords : Éthique I.29, 33 ; IV déf. 3–4.",
    "https://www.spinozaetnous.org/wiki/Pens%C3%A9es_m%C3%A9taphysiques/Premi%C3%A8re_partie/chapitre_III"
  ],
  [
    4,
    "Durée, temps et éternité",
    "La durée désigne l’existence des choses produites en tant qu’elles persistent effectivement. La durée d’une chose ne se distingue donc de son existence totale que par une opération de pensée. Pour la mesurer, on la rapporte à un autre processus au mouvement déterminé : cette comparaison constitue le temps. Exemple Atlas : une plante continue de vivre que nous mesurions sa vie en jours ou en heures. La mesure n’ajoute pas un objet nommé temps à la plante. Le chapitre prépare II.1 : l’éternité divine ne doit pas être comprise comme une durée sans fin.",
    "Lecture du chapitre latin, p. 244. Le mot attribut est utilisé ici dans un contexte métaphysique général, non comme synonyme des attributs de la substance dans l’Éthique. Comparer lettre 12 à Meyer, Éthique I déf. 8 et II déf. 5.",
    "https://www.iliesi.cnr.it/spinoza/cogitata/cogitata_xhtml.html"
  ],
  [
    5,
    "Opposition, ordre et relations",
    "Comparer des choses permet de les penser sous les notions d’opposition, d’ordre, de convenance, de diversité, de sujet et de complément. Le chapitre ne prétend pas que les choses n’ont aucun rapport ; il refuse de convertir les notions comparatives en entités séparées de ce que l’on compare. Exemple Atlas : ranger trois livres selon leur taille n’exige pas un quatrième objet qui serait leur ordre. Le concept devient confus quand on cherche cette réalité supplémentaire.",
    "Lecture française complète et latin p. 245. Le chapitre est très bref. Ne pas déduire de cette critique que l’ordre causal des choses ou les rapports constitutifs d’un individu seraient irréels ; le problème est la réification du mode de comparaison.",
    "https://www.spinozaetnous.org/wiki/Pens%C3%A9es_m%C3%A9taphysiques/Premi%C3%A8re_partie/chapitre_V"
  ]
];
  const spinozaPPDFragment=[
  [
    "Prélude",
    "Hypothèse et genèse intelligible",
    "L’introduction renvoie aux articles 5–15 et 20–43 de la troisième partie des Principes de Descartes. On cherche des prémisses simples permettant de reconstruire les phénomènes terrestres et célestes, plutôt que de les décrire seulement. Quatre critères : cohérence, simplicité, intelligibilité et pouvoir déductif. Une parabole peut être construite par plusieurs procédés : l’explication de ses propriétés ne requiert pas nécessairement la reproduction du procédé matériel qui l’a effectivement tracée.",
    "Ne pas convertir ce programme en théorie moderne de la preuve scientifique. Le texte prétend qu’une hypothèse initiale même historiquement fausse peut conduire aux mêmes effets par les lois naturelles ; cette prétention doit être examinée."
  ],
  [
    "Postulat",
    "Un état initial hypothétique",
    "La matière est supposée divisée en particules de taille et de mouvement comparables ; les mouvements peuvent être propres à chaque particule ou organisés autour de centres communs. Le modèle présuppose la matière pleine, la quantité globale de mouvement et les lois de II. Le programme annonce la fluidité des cieux, la lumière, les étoiles, les comètes et les planètes.",
    "Ce n’est ni une observation de la naissance de l’univers ni une cosmologie actuelle. Le programme annoncé n’est pas achevé dans le fragment."
  ],
  [
    "Prémisses",
    "Quatre définitions et quatre axiomes",
    "Les définitions concernent l’écliptique et les pôles d’un tourbillon, la tendance au mouvement et les angles. Les axiomes traitent notamment des interstices entre globes, de l’espace requis par la rotation des corps anguleux, de la divisibilité et de la séparation des particules. La tendance au mouvement est définie par une disposition physique, non par une pensée ou intention du corps.",
    "Il faut conserver le sens historique de ces prémisses et distinguer la tendance mécanique du conatus éthique."
  ],
  [
    "1",
    "Les particules initiales ne sont pas rondes",
    "Le postulat suppose une division en parties égales et semblables. III, ax. 1 exclut le remplissage complet par des globes ; II.2 identifie l’espace à l’étendue corporelle. Dans ce cadre les parties initiales ne peuvent être sphériques et sont dites anguleuses par III, déf. 4.",
    "La conclusion dépend de la plénitude postulée ; la géométrie des particules n’est pas une observation historique."
  ],
  [
    "2",
    "Les chocs polissent les angles",
    "La proposition III.1 et le postulat donnent des particules anguleuses initialement contiguës. Si leur rotation ne polissait pas les angles, III, ax. 2 impliquerait que la matière occupe davantage d’espace. Or II.4 interdit cette variation à quantité égale de matière. L’argument conclut au polissage dès la mise en mouvement.",
    "La preuve est une réduction à l’absurde à l’intérieur du modèle cartésien. La suite manque ; ne pas compléter les phénomènes célestes à la place du texte."
  ]
];
  const spinozaCorpus1663Labs=[
  [
    "Construire n’est pas raconter",
    "Comparer deux constructions de la parabole. Pour expliquer une propriété, il faut montrer qu’elle suit de la construction retenue ; pour établir l’histoire effective du tracé, il faut des indices supplémentaires. Le TRE §§95–97 donne un autre problème de définition par la cause proche : comparer sans identifier."
  ],
  [
    "Qu’est-ce qu’un être de raison ?",
    "Le nombre de livres est un moyen de les compter ; le compter est une opération mentale réelle. Cela ne fait pas du nombre un livre supplémentaire. Distinguer cette opération d’une fiction et d’une contradiction (PM I.1)."
  ],
  [
    "Durée et temps",
    "Deux horloges peuvent mesurer une même durée en unités différentes. Cela ne modifie pas l’existence de la chose mesurée. Expliquer pourquoi le chapitre I.4 distingue cette comparaison de la durée réelle."
  ],
  [
    "Quatre sens de l’être",
    "Une statue conçue n’est pas une statue produite. Distinguer sa représentation, son essence, la puissance de production et l’existence effective ; puis expliquer pourquoi ces quatre distinctions ne s’appliquent pas à Dieu dans PM I.2."
  ]
];
  function spinozaPPDFragmentPanel(){
    return '<div data-a1-spinoza-ppd-fragment><h4>Lecture suivie · fragment de III</h4><p>Texte Appuhn : <a href="https://spinozaetnous.org/wiki/Principes_de_la_philosophie_de_Descartes/Partie_III" target="_blank" rel="noopener noreferrer">troisième partie</a>. Les deux propositions conservées ne doivent pas être confondues avec le programme cosmologique annoncé.</p>'+spinozaPPDFragment.map(([n,t,d,l])=>'<details class="a1kant-extra" data-a1-spinoza-ppd-fragment-unit="'+safe(n)+'"><summary>'+safe(t)+'</summary><div class="bodytext"><p>'+safe(d)+'</p><p><b>Limite :</b> '+safe(l)+'</p></div></details>').join('')+'<details class="a1kant-question" data-a1-spinoza-ppd-fragment-lab><summary>'+safe(spinozaCorpus1663Labs[0][0])+'</summary><p>'+safe(spinozaCorpus1663Labs[0][1])+'</p></details></div>';
  }
  function spinozaPPDSecondPanel(){
    const groups=[[1,6,'Matière et étendue'],[7,11,'Déplacement dans le plein'],[12,17,'Conservation et direction'],[18,23,'Quantité et modification'],[24,31,'Sept règles de choc'],[32,37,'Milieu et fluidité']];
    return '<div data-a1-spinoza-ppd-second><h4>Lecture suivie · les 37 propositions de II</h4><p>Appuhn, texte de la <a href="https://www.spinozaetnous.org/wiki/Principes_de_la_philosophie_de_Descartes/Partie_II" target="_blank" rel="noopener noreferrer">deuxième partie</a>, consulté par fenêtres successives. Annotations des propositions et de passages démonstratifs ciblés ; pas de collation exhaustive des scolies, figures ou renvois. Il s’agit d’une physique historique et non d’un enseignement de mécanique actuelle.</p><details class="a1kant-extra" data-a1-spinoza-ppd-second-prelude><summary>Prémisses · 9 définitions, 21 axiomes et 2 lemmes initiaux</summary><div class="bodytext"><p>Le postulat demande de distinguer les perceptions claires des obscures. La définition 8 précise le transport relatif aux corps immédiatement voisins, la définition 9 les circuits de déplacements. L’axiome 2 fournit un critère d’essence, le 9 la divisibilité de l’étendue, les 19–20 les conditions du changement. Les deux lemmes initiaux relient espace et substance, puis expliquent la raréfaction par la redistribution des parties. Distinguer ces prémisses de leurs conséquences et du statut de l’étendue chez Spinoza.</p></div></details>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ppd-second-group><summary>II.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+spinozaPPDSecond.slice(a-1,b).map(([n,t,d,l])=>'<div data-a1-spinoza-ppd-second-prop="'+n+'"><p><b>II.'+n+' · '+safe(t)+'</b></p><p>'+safe(d)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div>').join('')+'</div></details>').join('')+'<h4>Reconstruire les dépendances</h4>'+spinozaPPDSecondLabs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ppd-second-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Le fragment de III suit ci-dessous. La collation latine, les figures, axiomes et notes demandent une passe distincte.</p></div>'+spinozaPPDFragmentPanel();
  }
  function spinozaPMFirstPanel(){
    return '<div data-a1-spinoza-pm-first><h4>Première partie · reprendre les distinctions</h4><p>Les chapitres I et IV ont été repris sur le latin Gebhardt (archive CNR) ; II, III et V sont disponibles dans Appuhn et contrôlés sur le latin. Les quatre anciennes fiches provisoires sont désormais approfondies. La collation systématique des variantes et des traductions reste ouverte. <a href="https://www.iliesi.cnr.it/spinoza/cogitata/cogitata_xhtml.html" target="_blank" rel="noopener noreferrer">Texte latin intégral</a>.</p>'+spinozaPMFirst.map(([n,t,d,l,u])=>'<details class="a1kant-extra" data-a1-spinoza-pm-first="'+n+'"><summary>I.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p>'+safe(d)+'</p><p><b>État et limite :</b> '+safe(l)+'</p><p><a href="'+safe(u)+'" target="_blank" rel="noopener noreferrer">Source de référence</a></p></div></details>').join('')+'</div>';
  }
  function spinozaPPDPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Carte-mère des Principes de Descartes"><table class="a1matrix-table a1matrix-standard a1matrix-cols-4"><caption>Carte-mère · de la certitude à la physique</caption><thead><tr><th scope="col">Passage</th><th scope="col">Problème</th><th scope="col">Fonction</th><th scope="col">État</th></tr></thead><tbody>'+spinozaPPDMap.map(([r,t,d,s])=>'<tr data-a1-spinoza-ppd-map><th scope="row">'+safe(r)+'</th><td>'+safe(t)+'</td><td>'+safe(d)+'</td><td>'+safe(s)+'</td></tr>').join('')+'</tbody></table></div>';
    const groups=[[1,4,'Cogito'],[5,7,'Existence de Dieu'],[8,12,'Substances et conservation'],[13,15,'Vérité et erreur'],[16,21,'Dieu et les corps']];
    return '<div data-a1-spinoza-ppd><h4>Découvrir · un texte à trois niveaux</h4><p>Publié en 1663, le traité reconstruit géométriquement des thèses cartésiennes. Ne pas confondre les prémisses de Descartes, les choix de démonstration de Spinoza et ses convictions propres. La préface de Louis Meyer le demande explicitement, pour les Principes et les Pensées métaphysiques. <a href="https://www.caute.lautre.net/hyperspinoza/Preface-par-Louis-Meyer" target="_blank" rel="noopener noreferrer">Lire Meyer</a>.</p><h4>Carte-mère</h4>'+table+'<details class="a1kant-extra" data-a1-spinoza-ppd-prelude="meyer"><summary>Préface · pourquoi changer la forme de démonstration ?</summary><div class="bodytext"><p>Meyer distingue la découverte analytique de la présentation synthétique. Le second ordre rend visibles les dépendances entre propositions ; il répond aussi au problème pédagogique des lecteurs qui mémorisent sans pouvoir démontrer. La première partie n’est pas une reproduction complète des Principes de Descartes : elle mobilise notamment les Méditations et les Secondes Réponses.</p><p>Deux désaccords sont explicitement signalés : l’âme humaine comme substance et la volonté indépendante de l’entendement. Une troisième différence concerne la prétendue impossibilité de connaître certaines questions métaphysiques. La préface indique que la troisième partie demeure fragmentaire.</p></div></details><details class="a1kant-extra" data-a1-spinoza-ppd-prelude="intro"><summary>Introduction et prémisses · le problème cartésien</summary><div class="bodytext"><p>Le doute est un instrument destiné à isoler une certitude, non un scepticisme définitif. Sens, rêve et possibilité d’erreur sont examinés avant le cogito. Les définitions initiales précisent pensée, idée, réalité objective, substance, esprit et corps ; les axiomes I–III concernent le sujet pensant. Après I.4 sont introduits les axiomes IV–XI, notamment les degrés de réalité, la causalité et la conservation. La transcription présente des difficultés de renvoi à collationner.</p><p>Comparer ce départ au TRE : réfléchir à une idée vraie déjà donnée n’est pas le même geste que reconstruire la science à partir du doute universel. <a href="https://spinozaetnous.org/wiki/Principes_de_la_philosophie_de_Descartes/Partie_I" target="_blank" rel="noopener noreferrer">Appuhn 1928, partie I</a>.</p></div></details><h4>Lecture suivie · les 21 propositions de I</h4>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ppd-group><summary>I.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+spinozaPPDProps.slice(a-1,b).map(([n,t,d,l])=>'<div data-a1-spinoza-ppd-prop="'+n+'"><p><b>I.'+n+' · '+safe(t)+'</b></p><p>'+safe(d)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-ppd-workshop><summary>Atelier · reconstruire la preuve I.7</summary><div class="bodytext"><p>Descartes suppose qu’une puissance capable de se conserver pourrait plus facilement se donner les perfections qui lui manquent. Spinoza objecte que l’effort nécessaire à la conservation peut mobiliser toute la puissance disponible ; le pouvoir de soulever une charge plus légère ne prouve pas qu’une puissance déjà occupée puisse l’exercer simultanément. Il demande aussi ce que signifient les degrés de difficulté.</p><p>Il substitue deux lemmes : la liaison entre degré de réalité et nécessité d’existence, puis l’implication de l’existence nécessaire par le pouvoir de se conserver. La conclusion est conservée, mais les moyens changent. Exercice : identifier la prémisse qui n’est plus utilisée et les prémisses nouvelles que la preuve requiert. Il reste à contrôler le statut de ces lemmes et tous leurs renvois sur le latin.</p></div></details><h4>Éprouver la compréhension</h4>'+spinozaPPDQuiz.slice(0,4).map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ppd-quiz><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p><b>Suite :</b> collation détaillée des définitions, axiomes, lemmes et notes ; lecture des notes et figures. Les 37 propositions de II et le fragment III sont étudiés ci-dessous. <a href="https://www.spinozaetnous.org/wiki/Principes_de_la_philosophie_de_Descartes/Partie_II" target="_blank" rel="noopener noreferrer">Partie II</a> · <a href="https://www.caute.lautre.net/hyperspinoza/-Les-Principes-de-la-Philosophie-de-Descartes-" target="_blank" rel="noopener noreferrer">Plan et partie III</a>.</p>'+spinozaPPDSecondPanel()+'</div>';
  }
  const spinozaPMSecond=[
  [
    1,
    "Éternité",
    "250–252",
    "Pourquoi une existence sans commencement ni fin ne serait-elle pas encore l’éternité ?",
    "Une chose dont l’essence ne suffit pas à établir l’existence reçoit celle-ci dans la durée. Pour Dieu, essence et existence ne se séparent pas. Lui attribuer une durée ajouterait à son existence une succession mesurable.",
    "La durée permet le plus et le moins ; le texte refuse cette division dans le principe infini. L’objection d’un Dieu qui aurait vécu plus longtemps aujourd’hui qu’auparavant présuppose déjà le modèle de la durée. L’exemple de l’essence du triangle montre ce déplacement de catégorie.",
    "Le chapitre fonde aussi la durée des créatures sur leur recréation continue. Comparer Éthique I déf. 8 et V.23, sans attribuer à ces passages la même théorie de la dépendance."
  ],
  [
    2,
    "Unité",
    "252–253",
    "Pourquoi l’économie d’un seul créateur ne suffit-elle pas à démontrer son unicité ?",
    "Le texte rejette les arguments tirés de l’organisation du monde et de l’inutilité d’autres dieux. Il cherche une incompatibilité interne entre pluralité et perfection indépendante.",
    "Supposons deux êtres absolument parfaits. Chacun doit connaître l’autre ; le texte en infère une dépendance partielle de sa perfection intellectuelle. Cela contredit l’indépendance initialement attribuée à chacun.",
    "L’inférence suppose qu’une connaissance d’autrui implique ici dépendance. La démonstration de l’unicité dans Éthique I.14 utilise une autre architecture, à confronter à PPD I.11."
  ],
  [
    3,
    "Immensité",
    "253–255",
    "L’infini est-il un objet immense occupant tout l’espace ?",
    "L’infinité est comprise positivement par la perfection ; l’immensité marque l’absence de limite imposée par un autre être. La présence divine n’est donc pas expliquée par l’occupation de lieux.",
    "L’argument des théologiens qui déduisent l’omniprésence de la grandeur transpose une propriété des corps. Le texte répond par la dépendance continue des choses envers Dieu, puis reconnaît ignorer le mécanisme de cette présence. Il refuse de séparer puissance, essence et présence en trois réalités.",
    "Le refus de spatialiser Dieu n’implique pas que l’étendue soit étrangère à Dieu dans l’Éthique. Comparer I.15 scolie et II.2. L’aveu d’ignorance appartient au texte de 1663."
  ],
  [
    4,
    "Immutabilité",
    "255–257",
    "Une variation des effets signifie-t-elle une variation de leur cause première ?",
    "Le chapitre sépare le changement d’un sujet qui subsiste et sa transformation. Il examine ensuite les modifications produites de l’extérieur et celles attribuées au sujet.",
    "Aucune cause extérieure ne peut modifier le principe de tout ; aucune décision interne ne peut lui procurer une perfection manquante. Les descriptions bibliques d’un Dieu irrité sont relues depuis les effets éprouvés par les hommes, comme l’apparente variation de force du soleil.",
    "Le raisonnement dépend du concept cartésien de perfection et de l’exclusion de toute dépendance divine. Confronter à Éthique I.20 cor. 2, I appendice et V.17 ; ne pas prendre l’exemple astronomique pour une démonstration physique."
  ],
  [
    5,
    "Simplicité",
    "257–259",
    "Différence de concepts et composition réelle sont-elles équivalentes ?",
    "Trois types de distinction sont repris de Descartes : réelle (substances concevables séparément), modale (mode et substance, ou modes d’une même substance) et de raison (aspects inséparables que nous distinguons pour penser).",
    "Si Dieu était formé de substances, les composants précéderaient le composé. S’il était formé de modes, on lui attribuerait des modifications ; essence et existence ne peuvent pas non plus constituer ses parties. Le texte conclut que ses attributs sont distingués par raison.",
    "Attention : le statut des attributs dans Éthique I déf. 4 et I.10 scolie n’est pas celui d’une simple liste de propriétés divines. La distinction cartésienne des substances ne doit pas être transposée au monisme."
  ],
  [
    6,
    "Vie",
    "259–260",
    "Faut-il posséder une âme végétative ou sensitive pour que le concept de vie s’applique ?",
    "Le chapitre discute les classifications aristotéliciennes de l’âme et élargit la notion de vie à la puissance de persistance, au-delà de l’usage biologique ordinaire.",
    "Dans le cadre de la conservation divine, le texte distingue la puissance par laquelle les choses persistent et ces choses elles-mêmes ; en Dieu, cette puissance est son essence. Il justifie ainsi deux emplois différents de la notion de vie.",
    "Tension explicite avec I.6, où la chose et son conatus ne sont pas réellement distincts. Il faut examiner si les deux passages distinguent la puissance conservatrice divine et l’effort propre, plutôt que résoudre d’avance cette difficulté. Comparer Éthique III.6–7. Ce n’est pas une définition biologique actuelle."
  ],
  [
    7,
    "Entendement",
    "261–264",
    "Dieu apprend-il quelque chose en contemplant des objets indépendants de lui ?",
    "L’entendement divin n’acquiert pas de connaissances au fil du temps. L’intelligibilité des objets est rapportée à Dieu, non à une matière indépendante dont il recevrait les impressions.",
    "Le chapitre refuse de prendre les universaux pour des objets autonomes de science divine. Les opérations comparatives humaines sont connues en tant que modifications de l’esprit ; elles n’ont pas à être répétées par Dieu comme des outils de mémoire. Il distingue connaissance de soi et connaissance des choses produites, puis examine l’unité de l’idée divine.",
    "Le texte conserve la possibilité d’un autre décret créateur et la formule extra Deum. Comparer Éthique I.31–33 et II.3–4 ; il ne suffit pas de remplacer l’entendement divin de 1663 par l’attribut Pensée."
  ],
  [
    8,
    "Volonté",
    "264–265",
    "Pourquoi la volonté divine ne peut-elle être comprise comme un choix humain agrandi ?",
    "Le texte distingue le rapport de Dieu à lui-même et la production des choses ; dans cette dernière, vouloir, connaître et pouvoir sont distingués selon notre pensée, non comme trois agents séparés.",
    "Il examine ensuite les objections relatives aux avertissements, aux moyens par lesquels les effets sont produits et aux sanctions. L’existence d’une médiation déterminée ne contredit pas, dans le raisonnement proposé, le décret qui l’ordonne. L’argument s’appuie aussi sur des passages scripturaires.",
    "Le cadre demeure celui du décret, et certaines questions sont reportées ou laissées sans réponse. La discussion des sanctions ne constitue pas un programme politique ni une justification de la violence ; comparer Éthique I.32–33 et lettre 78, puis TTP."
  ],
  [
    9,
    "Puissance",
    "266–268",
    "Le nécessaire limite-t-il la toute-puissance ?",
    "Le texte refuse que des possibles ou impossibles indépendants de Dieu fixent d’avance les limites de son pouvoir. Il distingue deux points de vue : considérer sa puissance sans référence à ses décrets ou avec cette référence.",
    "Si les choses et les lois étaient autrement décrétées, l’esprit humain devrait aussi être constitué autrement. Le chapitre rattache ainsi notre connaissance à la cohérence de l’ensemble de la nature produite. La puissance ordinaire et extraordinaire introduit ensuite la question des miracles, laissée aux théologiens.",
    "Ne pas confondre puissance absolue/ordonnée et ordinaire/extraordinaire. La possibilité d’autres décrets est précisément un point de rupture avec Éthique I.33 et la critique des miracles du TTP VI."
  ],
  [
    10,
    "Création",
    "268–273",
    "Créer une substance signifie-t-il transformer quelque chose appelé le néant ?",
    "La création est définie par l’absence d’une cause matérielle présupposée : seule la cause efficiente suffit. Le néant n’est pas un matériau. Les modes, eux, présupposent aussi une substance ; leur production ne correspond donc pas à cette définition.",
    "Le temps et la durée ne constituent pas un contenant antérieur aux choses. Le texte examine ensuite la possibilité d’une création sans commencement temporel, qu’il refuse en invoquant l’impossibilité d’une durée maximale achevée. Il oppose finalement la libre production divine à une production nécessaire par nature.",
    "L’argument sur une durée passée sans commencement doit être étudié comme argument métaphysique, non comme cosmologie vérifiée. Le refus explicite d’une production nécessaire est en tension avec Éthique I.16–17, 18 et 33. La chronologie du monde évoquée est historique, non scientifique."
  ],
  [
    11,
    "Concours divin",
    "273–275",
    "Pourquoi l’existence présente d’une chose ne suffirait-elle pas à garantir son existence future ?",
    "La théorie de la conservation continue repose sur une discontinuité causale des moments de durée. Le principe divin produit non seulement l’existence des choses, mais aussi leur détermination à agir.",
    "Le texte distingue la conservation de la quantité globale de mouvement et la variation locale des mouvements. La détermination d’un être par un autre est réinscrite dans cette dépendance divine. Il reconnaît cependant ne pas résoudre la compatibilité entre production divine et liberté humaine.",
    "Comparer PPD I ax. 10 et I.12, Éthique I.25 et 28. Les causes finies de l’Éthique ne doivent pas être réduites à de simples occasions de création divine. La distinction finale des attributs d’existence et d’activité appartient au lexique de cet ouvrage."
  ],
  [
    12,
    "Âme humaine",
    "275–281",
    "Comment peut-on défendre la liberté d’un esprit créé tout en le déclarant dépendant de Dieu ?",
    "Le texte traite l’esprit comme substance pensante créée, distincte du corps. Son immortalité est inférée des lois naturelles de conservation des substances, non d’une impossibilité absolue pour Dieu de l’anéantir. Le chapitre distingue ensuite volition, affirmation et appétit.",
    "La volonté n’est pas une chose indépendante logée dans l’âme : elle désigne l’esprit considéré comme cause suffisante de certaines pensées. Contre Heereboord, le texte refuse de comparer la pensée à un poids indéterminé sur une balance. L’exemple de Buridan sert à défendre sa capacité à décider ; une détermination extérieure n’est pas nécessairement une contrainte.",
    "Ce n’est pas encore la critique spinoziste de toute volonté libre : le texte maintient une faculté d’affirmer ou nier au-delà de ce que l’entendement connaît et l’explique par la substance pensante. Meyer, Court Traité II.16, Éthique II.48–49 et V.23 doivent être comparés. L’immortalité ainsi argumentée ne démontre pas une survie autobiographique."
  ]
];
  const spinozaPMSecondLabs=[
  [
    "Éternité ou durée indéfinie ?",
    "Une ligne de temps que l’on prolonge conserve une succession ; elle ne représente pas ce que II.1 appelle éternité. Reconstituer la prémisse essence/existence et comparer I.4."
  ],
  [
    "Une distinction implique-t-elle deux choses ?",
    "II.5 distingue le réel, le modal et la raison. Une distinction faite pour comprendre n’autorise pas à supposer deux réalités indépendantes. Rattacher cette opération à I.1 et I.5, puis vérifier ce qui change avec les attributs de l’Éthique."
  ],
  [
    "La puissance de persévérer est-elle la chose elle-même ?",
    "I.6 identifie réellement la chose et son effort ; II.6 distingue la puissance conservatrice et la chose finie. Formuler deux interprétations possibles, puis examiner le contexte de la création continue. Ne pas résoudre cette tension par une citation isolée d’Éthique III.7."
  ],
  [
    "Deux sens de liberté",
    "II.12 refuse une volonté conçue comme un objet indifférent, mais défend une liberté d’affirmer et de nier. II.11 laisse ouverte sa compatibilité avec le décret. Distinguer ce raisonnement de celui d’Éthique II.48–49, où l’affirmation est inhérente à l’idée singulière."
  ],
  [
    "Créer, conserver, causer",
    "Comparer II.10–11 avec le Court Traité I.3 : une production qui ne présuppose aucune matière et une causalité dont l’effet demeure en elle ne sont pas la même définition. Examiner ensuite Éthique I.18 et 25."
  ]
];
  const spinozaPMTensions=[
  [
    "Persévérance",
    "I.6 / II.6",
    "Éthique III.6–7",
    "Écart textuel interne : puissance de conservation et conatus propre."
  ],
  [
    "Éternité",
    "II.1 / II.12",
    "Éthique I déf. 8 ; V.23",
    "Durée indéfinie de la substance créée et éternité ne sont pas équivalentes."
  ],
  [
    "Production divine",
    "II.9–11",
    "Éthique I.16–18, 25, 28, 33",
    "Création libre, concours continu et nécessité immanente."
  ],
  [
    "Attributs",
    "II.3, 5, 7",
    "Éthique I déf. 4 ; I.10, 15, 31 ; II.2–4",
    "Ne pas identifier propriétés divines et attributs de la substance."
  ],
  [
    "Volonté",
    "I.3 / II.11–12",
    "Éthique II.48–49",
    "Aporie explicitement reconnue puis nouveau traitement de l’affirmation."
  ]
];
  function spinozaPMSecondPanel(){
    const groups=[[1,5,'Existence, unité et simplicité'],[6,9,'Vie, connaissance et puissance'],[10,12,'Création, concours et âme humaine']];
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Questions de confrontation des Pensées métaphysiques"><table class="a1matrix-table a1matrix-standard a1matrix-cols-4"><caption>Cinq tensions à examiner, non concordance démonstrative achevée</caption><thead><tr><th scope="col">Problème</th><th scope="col">Pensées métaphysiques</th><th scope="col">Éthique</th><th scope="col">Distinction</th></tr></thead><tbody>'+spinozaPMTensions.map(([t,a,b,d])=>'<tr data-a1-spinoza-pm-tension><th scope="row">'+safe(t)+'</th><td>'+safe(a)+'</td><td>'+safe(b)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-pm-second><h4>Assimiler · Partie II, les douze chapitres</h4><p>Lecture par passages du texte latin Gebhardt, pp. 249–281, <a href="https://www.iliesi.cnr.it/spinoza/cogitata/cogitata_xhtml.html" target="_blank" rel="noopener noreferrer">archive CNR</a>. Les formulations françaises sont des reconstructions Atlas, non une traduction suivie. Chaque chapitre possède une unité ; la collation des témoins, notes et traductions reste à faire. La mise en garde de Meyer reste déterminante.</p>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-pm-second-group><summary>II.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+spinozaPMSecond.slice(a-1,b).map(([n,t,p,q,d,m,l])=>'<details class="a1kant-extra" data-a1-spinoza-pm-second-unit="'+n+'"><summary>II.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Problème :</b> '+safe(q)+'</p><p><b>Comprendre :</b> '+safe(d)+'</p><p><b>Reconstruction :</b> '+safe(m)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p><p>Gebhardt, pp. '+safe(p)+'</p></div></details>').join('')+'</div></details>').join('')+'<h4>Ateliers de reconstruction</h4>'+spinozaPMSecondLabs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-pm-second-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<h4>Confronter sans confondre</h4>'+table+'</div>';
  }
  function spinozaPMPanel(){
    return '<div data-a1-spinoza-pm><h4>Découvrir · distinguer les choses et les opérations de pensée</h4><p>Les Pensées métaphysiques forment un appendice de l’ouvrage de 1663, mais leur organisation appelle une lecture autonome. La mise en garde de Meyer vaut également ici. <a href="https://spinozaetnous.org/wiki/Pens%C3%A9es_m%C3%A9taphysiques" target="_blank" rel="noopener noreferrer">Table et chapitres, Appuhn</a>.</p><h4>Carte-mère · les 18 chapitres</h4><div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Carte des Pensées métaphysiques"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>De l’être à Dieu et à l’âme</caption><thead><tr><th scope="col">Partie</th><th scope="col">Chapitre</th><th scope="col">État</th></tr></thead><tbody>'+spinozaPMIndex.map((p,i)=>p.map((t,j)=>'<tr data-a1-spinoza-pm-index="'+(i+1)+'-'+(j+1)+'"><th scope="row">'+(i===0?'I':'II')+'.'+(j+1)+'</th><td>'+safe(t)+'</td><td>'+(i===0?'Lecture approfondie':'Lecture par passages')+'</td></tr>').join('')).join('')+'</tbody></table></div><details class="a1kant-extra" data-a1-spinoza-pm-unit="1-6"><summary>I.6 · L’un, le vrai et le bien</summary><div class="bodytext"><p><b>Problème :</b> ces trois termes ajoutent-ils des propriétés réelles à tout être ? Le chapitre refuse cette manière de traiter les transcendantaux scolastiques. L’unité relève de l’opération de distinction ; le vrai concerne l’idée et non la chose inerte ; le bon qualifie une relation d’utilité.</p><p><b>Reconstruction :</b> distinguer une chose de sa tendance à persévérer ne revient pas à distinguer deux réalités. Si cette tendance était une entité supplémentaire, il faudrait encore lui attribuer une tendance propre, et ainsi indéfiniment. Le mouvement fournit l’exemple physique de cette difficulté.</p><p><b>Limite :</b> rapprocher du Court Traité I.10 et de l’Éthique III.6–7 et IV préface, sans confondre le cadre cartésien de la conservation divine et la démonstration du conatus. <a href="https://spinozaetnous.org/wiki/Pens%C3%A9es_m%C3%A9taphysiques/Premi%C3%A8re_partie/chapitre_VI" target="_blank" rel="noopener noreferrer">Lire I.6</a>.</p></div></details><details class="a1kant-question" data-a1-spinoza-pm-quiz><summary>'+safe(spinozaPPDQuiz[4][0])+'</summary><p>'+safe(spinozaPPDQuiz[4][1])+'</p></details><p>Le sommaire est vérifié. Les six chapitres de I disposent maintenant d’une lecture approfondie. Les douze chapitres de II sont étudiés par passages dans le panneau suivant.</p>'+spinozaPMFirstPanel()+'<h4>Ateliers de distinction</h4>'+spinozaCorpus1663Labs.slice(1).map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-pm-first-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+spinozaPMSecondPanel()+'</div>';
  }
  const spinozaTTPIndex=["Prophétie","Prophètes","Vocation des Hébreux et universalité de la prophétie","Loi divine","Cérémonies et récits historiques","Miracles","Interprétation de l’Écriture","Auteurs des premiers livres bibliques","Transmission et variantes des premiers livres","Autres livres de l’Ancien Testament","Apôtres : prophètes ou docteurs","Parole divine et sainteté des Écritures","Enseignement pratique de l’Écriture","Foi et philosophie","Autonomie de la théologie et de la raison","Droit naturel, État, souveraineté","Limites du transfert de droit et république hébraïque","Leçons politiques de cette histoire","Droit souverain sur le culte extérieur","Liberté de philosopher et de parler"];
  const spinozaTTPPages=[15,34,53,71,87,103,125,153,169,186,200,210,222,229,239,251,267,295,305,320,333];
  const spinozaTTPMap=[
  [
    "Préface",
    "Le problème directeur",
    "Expliquer les causes de la superstition et annoncer la défense de la liberté."
  ],
  [
    "I–VI",
    "Comprendre la religion",
    "Prophétie, élection, loi, cérémonies, miracles · lecture par séquences disponible."
  ],
  [
    "VII–XI",
    "Interpréter les Écritures",
    "Langue, contexte, auteurs, transmission, fonction des apôtres · lecture par séquences disponible."
  ],
  [
    "XII–XV",
    "Distinguer foi et philosophie",
    "Justice, charité, obéissance et vérité · lecture par séquences disponible."
  ],
  [
    "XVI–XIX",
    "Comprendre la puissance politique",
    "Droit naturel, souveraineté, institutions, religion publique · lecture par séquences disponible."
  ],
  [
    "XX",
    "Défendre la liberté de philosopher",
    "Distinguer jugement, expression et action · lecture par séquences disponible."
  ],
  [
    "Notes marginales",
    "Revenir aux difficultés textuelles",
    "Distinguer annotations de Spinoza et commentaires éditoriaux."
  ]
];
  const spinozaTTPUnits=[
  [
    "P",
    "Pourquoi la superstition devient-elle une puissance politique ?",
    "Quand nos désirs portent sur des biens dont nous ne maîtrisons pas l’obtention, nous oscillons entre espoir et crainte. Dans cette incertitude, un événement contingent peut être traité comme un signe du futur. La répétition des déceptions n’abolit pas nécessairement cette manière de chercher une garantie.",
    "La superstition est expliquée par la crainte, puis par les affects qui la rendent instable. Une institution peut chercher à stabiliser cette instabilité par des rites, des autorités et des récompenses. Spinoza critique ensuite la confusion entre controverses doctrinales et atteintes à la paix civile. D’où son programme : examiner l’Écriture sans présupposer ses conclusions, distinguer foi et raison, puis déterminer jusqu’où s’étend effectivement le pouvoir souverain.",
    "Ne pas réduire toute religion à la superstition. La préface oppose les pratiques de justice et de charité aux rivalités doctrinales ; le portrait des religions et régimes politiques appartient à une polémique située au XVIIe siècle. Les chapitres XVI–XX devront préciser les limites de l’expression, plutôt que déduire une liberté de parole illimitée de la seule préface.",
    "3–14",
    "Préface"
  ],
  [
    "1",
    "Qu’est-ce qu’une révélation ?",
    "Spinoza commence par reconnaître à la connaissance naturelle une origine divine au sens de sa philosophie. Ce qui distingue la prophétie biblique n’est donc pas une source divine réservée à quelques-uns, mais le mode de communication : paroles et images, dont certaines sont décrites comme extérieures, d’autres comme imaginées.",
    "Le texte traite d’abord la connaissance commune, puis se limite méthodiquement aux témoignages scripturaires pour étudier la prophétie. Il compare les récits de Moïse, Samuel et d’autres prophètes. Le cas du Christ reçoit un statut distinct : communication immédiate selon l’interprétation proposée, sans engagement dans les doctrines ecclésiastiques de l’incarnation. Une enquête sur le terme hébreu ruagh et les expressions rapportant une chose à Dieu montre pourquoi on ne peut inférer une cause surnaturelle d’un seul mot. Enfin, Spinoza reconnaît ignorer la loi naturelle précise de la révélation : nommer Dieu ne suffit pas à expliquer une cause particulière.",
    "Distinguer l’usage biblique étudié et une affirmation historique vérifiée. Le chapitre ne propose pas une physiologie complète de la prophétie. Ne pas confondre imagination prophétique, intuition intellectuelle, ni traiter le Christ comme un cas ordinaire. Les rapprochements proposés avec TRE §§34–35 et Éthique II.43 ne remplacent pas la confrontation détaillée.",
    "15–33",
    "Chapitre_1"
  ],
  [
    "2",
    "Pourquoi la certitude des prophètes diffère-t-elle de celle de l’entendement ?",
    "Une imagination très vive n’est pas à elle seule une connaissance adéquate. La certitude prophétique est morale plutôt que démonstrative : elle repose, selon le texte, sur la vivacité de la représentation, des signes et une disposition à la justice.",
    "Les signes persuadent en fonction des capacités et des convictions de celui qui les reçoit ; le texte nuance leur nécessité quand un enseignement est déjà confirmé par la Loi. La variation des prophéties est rapportée au tempérament, à l’imagination et aux opinions préalables. Les images, le style et les représentations de Dieu diffèrent. De cette enquête Spinoza déduit que l’autorité pratique d’un prophète ne garantit pas sa compétence en philosophie naturelle : une exhortation à agir justement peut être adaptée à une opinion qu’un philosophe ne partage pas.",
    "Il ne s’agit pas de juger les personnes par leur religion ou d’adopter les généralisations historiques sur les tempéraments et le genre. Certitude morale n’est ni certitude scientifique ni simple absence de conviction. Comparer Éthique II.17 et 43, III.18 et les définitions de l’espoir et de la crainte. L’exemple de Caïn distingue l’objet pratique de l’exhortation et la prémisse du libre arbitre.",
    "34–52",
    "Chapitre_2"
  ],
  [
    "3",
    "L’élection d’un peuple implique-t-elle une supériorité humaine ?",
    "Spinoza distingue la joie de comprendre de celle de se croire supérieur. La sagesse et la vertu ne sont le monopole d’aucune nation ; l’élection biblique concerne, dans sa lecture, une situation politique et ses conditions de conservation.",
    "Il distingue le secours interne (ce que permet la puissance humaine) et le secours externe (les causes environnantes favorables). La fortune désigne le second sous l’aspect de l’imprévu. Il répartit les biens recherchés entre connaissance, maîtrise des passions et sécurité matérielle. L’existence de prophètes étrangers, notamment Balaam, sert de contre-exemple à une élection intellectuelle exclusive.",
    "Ne pas traiter les reconstructions bibliques comme histoire indépendante ni reprendre les jugements collectifs du XVIIe siècle. La distinction interne/externe n’oppose pas volonté libre et Nature. Raccord : Éthique IV.3–4, 36.",
    "53–70",
    "Chapitre_3"
  ],
  [
    "4",
    "Pourquoi le mot loi ne désigne-t-il pas toujours un commandement ?",
    "Une loi naturelle exprime une nécessité ; une loi instituée fixe une conduite en vue d’une fin. L’institution elle-même relève de causes naturelles. La loi divine naturelle désigne ici la conduite orientée vers la connaissance et l’amour de Dieu.",
    "Quatre propriétés : universalité, indépendance de la croyance historique, absence de rites obligatoires pour la béatitude, récompense immanente. Le récit d’Adam illustre le passage d’une conséquence nécessaire comprise imparfaitement à une interdiction attribuée à un législateur. La fin du chapitre rapporte les différences de langage aux destinataires.",
    "Distinguer loi divine comme règle éthique et loi de la Nature comme nécessité causale ; elles ne sont pas synonymes. Comparer Court Traité II.24, Pensées métaphysiques II.9–10 et Éthique V.42. L’exemple du choc corporel appartient à la physique historique.",
    "71–87",
    "Chapitre_4"
  ],
  [
    "5",
    "Pourquoi une cérémonie peut-elle être utile sans constituer la béatitude ?",
    "Les rites possèdent une fonction historique et collective distincte du bien propre à la connaissance. Une pratique commune peut former des habitudes, coordonner des conduites et maintenir une communauté.",
    "Le chapitre relie les institutions mosaïques à la conservation de la république hébraïque. Il examine les limites d’un pouvoir reposant sur la seule crainte, puis l’accord entre les désirs des sujets et les règles communes. Il distingue enfin l’efficacité persuasive des récits de la compréhension démonstrative : leur valeur pratique dépend de l’enseignement transmis, non de l’accumulation des épisodes.",
    "Distinguer utilité sociale, légitimité politique et vérité. Les interprétations de l’histoire juive et chrétienne sont celles du texte de 1670, non des jugements sur les pratiques contemporaines. La théorie de la souveraineté doit encore être étudiée en XVI–XIX.",
    "87–103",
    "Chapitre_5"
  ],
  [
    "6",
    "Un miracle constitue-t-il une exception à l’ordre naturel ?",
    "Pour Spinoza, opposer la puissance de Dieu à celle de la Nature revient à les traiter comme deux puissances rivales. L’ordre naturel exprime la nécessité divine ; un événement exceptionnel pour nous n’est donc pas nécessairement une exception réelle.",
    "Quatre moments : impossibilité d’une rupture des lois naturelles ; incapacité d’un phénomène inexpliqué à fonder la connaissance de Dieu ; recherche des causes dans les récits bibliques (Saül, l’arc-en-ciel) ; distinction entre événement, jugement du narrateur et figure de langage. En conclusion, Spinoza oppose sa méthode pour la prophétie (enquête scripturaire) à celle pour les miracles (argument philosophique).",
    "L’ignorance d’une cause ne fournit pas sa connaissance. Le principe métaphysique ne dispense pas de vérifier empiriquement les récits et leurs explications particulières. Comparer Pensées métaphysiques II.9, Éthique I.16–18, 33 et appendice. Ne pas confondre cette position avec une thèse de physique contemporaine.",
    "103–125",
    "Chapitre_6"
  ],
  [
    "7",
    "Comment établir le sens d’un texte sans lui imposer sa philosophie ?",
    "Interpréter exige de constituer une histoire du texte : langue, énoncés, auteurs, circonstances et transmission. La raison intervient pour relier ces indices, non pour imposer au texte une doctrine rationnelle préalable.",
    "Trois opérations : recenser les usages linguistiques ; classer les passages par problème, relever obscurités et contradictions ; établir les conditions de rédaction, réception et transmission. Partir ensuite des enseignements pratiques généraux pour interpréter les prescriptions particulières. Dans le cas du feu divin, la comparaison des usages et des autres affirmations de Moïse autorise une lecture figurée ; elle ne permet pas de lui attribuer la doctrine spinoziste de l’impassibilité divine. Si les indices manquent, il faut suspendre le jugement. La critique de l’autorité interprétative prépare la liberté de juger.",
    "L’analogie entre interprétation de la Nature et de l’Écriture n’est pas une identité entre une enquête sur le sens et une démonstration causale. La raison est nécessaire à la méthode même lorsqu’elle ne décide pas du sens par sa seule doctrine. Le chapitre admet des pertes irréparables de données linguistiques et historiques, mais soutient que les enseignements moraux essentiels restent accessibles. Raccord : TRE, méthode et ordre ; TTP I–II et VI.",
    "125–152",
    "Chapitre_7"
  ],
  [
    "8",
    "Le nom traditionnel d’un livre établit-il son auteur ?",
    "Spinoza examine les traces de rédaction postérieure : récit à la troisième personne, événements postérieurs à la mort de la personne désignée, vocabulaire rétrospectif et mention de sources distinctes. Il dialogue notamment avec Abraham ibn Ezra.",
    "Le Pentateuque raconte la mort de Moïse et contient des repères politiques ultérieurs. Spinoza distingue les écrits attribués à Moïse et mentionnés dans le récit de la compilation conservée. L’enquête s’étend à Josué, aux Juges, à Ruth, à Samuel et aux Rois. La continuité narrative et les transitions entre livres suggèrent à Spinoza une entreprise historiographique commune ; il avance l’hypothèse d’Esdras comme compilateur.",
    "Distinguer preuve négative contre une attribution traditionnelle et hypothèse positive sur le compilateur. Le mot authentique chez Saisset concerne ici principalement l’attribution des livres, non la vérité ou la valeur de tous leurs contenus. Les hypothèses historiques de 1670 ne représentent pas automatiquement l’état de la recherche biblique actuelle.",
    "153–168",
    "Chapitre_8"
  ],
  [
    "9",
    "Que révèlent les contradictions et les variantes ?",
    "Spinoza met à l’épreuve l’hypothèse précédente : un compilateur peut avoir rassemblé des sources sans harmoniser leur chronologie ou leur formulation. Les différences textuelles deviennent des indices de transmission, non des énigmes exigeant un sens caché.",
    "Comparer les récits parallèles d’Ézéchias dans les Rois et Isaïe, ou les versions de l’histoire de David. L’addition des durées donne 580 ans là où 1 Rois 6 indique 480 ; le calcul dépend de l’hypothèse d’une succession des périodes et ne fixe pas à lui seul une chronologie exacte. La seconde partie distingue le texte écrit et la leçon marginale lue. Plusieurs notes peuvent provenir d’incertitudes entre variantes ; d’autres relèvent de l’usage linguistique ou de la bienséance. Un manuscrit divergent n’est pas à corriger arbitrairement.",
    "Ne pas confondre variante, faute de copie, reprise de source, décision éditoriale et désaccord réel. La question d’Esdras reste une hypothèse ; l’explication de toutes les pratiques scribales n’est pas acquise. Les appréciations polémiques de Spinoza envers les traditions rabbiniques sont situées historiquement. Les références bibliques de Saisset devront être contrôlées dans le latin et une édition critique.",
    "169–186",
    "Chapitre_9"
  ],
  [
    "10",
    "Comment proportionner une conclusion aux indices conservés ?",
    "L’enquête s’élargit aux autres livres. Le caractère composite d’un recueil, les pertes de documents, les changements de langue et les indices de datation invitent à distinguer ce qui est établi, probable ou seulement conjecturé.",
    "Spinoza relève des indices de rédaction tardive dans les Chroniques, discute l’origine des Psaumes et des livres prophétiques, puis examine Job et Daniel. Pour Job, il distingue les hypothèses relatives à la personne, à la composition et à la langue, et refuse de convertir ses préférences en preuves. Dans Esdras et Néhémie, il relève des divergences de nombres et de listes. La sélection des livres et les débats d’autorité appartiennent eux-mêmes à l’histoire du corpus.",
    "La prudence de Spinoza dans certains cas coexiste avec des affirmations fortes ailleurs ; ne pas le présenter comme infaillible. Les datations de Daniel et d’autres livres exigent une confrontation à la recherche historique actuelle avant toute affirmation indépendante. L’universalité de l’enseignement moral se distingue de la langue ou de la provenance d’un livre ; cela prépare XII.",
    "186–200",
    "Chapitre_10"
  ],
  [
    "11",
    "Un apôtre parle-t-il toujours en vertu d’une révélation ?",
    "Spinoza distingue mission prophétique et activité d’enseignement. Une épître peut argumenter, conseiller et adapter une doctrine au destinataire sans que chaque raisonnement procède d’une révélation nouvelle.",
    "Il examine les formules du discours, les déductions de Paul et l’absence d’ordre exprès d’écrire. Les apôtres peuvent raisonner à partir de ce qu’ils ont vu, entendu ou reçu, choisir des moyens de persuasion et développer des argumentations différentes. Le chapitre distingue ainsi l’autorité de leur mission et le jugement naturel exercé dans leurs lettres. Les différences entre leurs prémisses ne rendent pas nécessairement incompatibles leurs exhortations morales.",
    "Docteur signifie ici enseignant, non médecin. Distinguer une inférence à partir de prémisses scripturaires et la démonstration rationnelle de ces prémisses. Spinoza ne dit pas que les apôtres ne sont jamais prophètes. Les exemples et attributions bibliques relèvent de son argumentation historique ; raccord : VII et XIV–XV.",
    "200–210",
    "Chapitre_11"
  ],
  [
    "12",
    "Pourquoi un livre peut-il être altéré sans que la parole divine disparaisse ?",
    "La sainteté ne réside pas dans le papier ni dans une suite intangible de caractères : elle dépend du rapport entre le discours et la disposition à vivre justement.",
    "Spinoza distingue support, signification linguistique et fonction religieuse. Il examine les tables brisées, le temple, la diversité des livres et les décisions de canonisation. Sa thèse de conservation concerne le sens directeur — amour de Dieu et du prochain — non l'identité de chaque lettre. La récurrence de ce principe dans le corpus soutient son argument contre une altération doctrinale totale.",
    "Cette argumentation ne prouve pas l'absence de variantes historiques et ne constitue pas une histoire critique moderne du canon. Distinguer religion universelle et ensemble des livres reconnus par une confession. Raccords : IV, VII–XI.",
    "210–221",
    "Chapitre_12"
  ],
  [
    "13",
    "Peut-on vivre justement sans posséder une science de Dieu ?",
    "Le but religieux n'est pas de transmettre une physique ou une métaphysique. La connaissance requise pour la conduite concerne la justice et la charité ; la connaissance intellectuelle de l'essence divine relève d'une autre démarche.",
    "Spinoza reprend les résultats sur l'imagination prophétique, les récits et l'accommodation. Il oppose connaissance des attributs absolus et connaissance de Dieu comme modèle de vie. Les patriarches et Moïse illustrent l'écart entre compréhension théorique et fidélité ; Jérémie associe la connaissance de Dieu à la justice rendue aux personnes vulnérables. Une doctrine vraie peut accompagner une conduite injuste, une opinion erronée une conduite pieuse.",
    "L'ignorance n'est pas valorisée en elle-même. La possibilité d'une conduite juste sans démonstration ne rend pas les opinions également vraies. Ne pas confondre les attributs au sens scripturaire avec ceux de l'Éthique I. Les remarques historiques sur les publics ne constituent pas une hiérarchie humaine à reprendre.",
    "222–229",
    "Chapitre_13"
  ],
  [
    "14",
    "Qu'est-ce qui définit une foi universelle sans imposer une métaphysique unique ?",
    "Le critère de la foi est l'orientation effective vers la justice et la charité. Spinoza cherche à circonscrire un minimum doctrinal et à laisser libres les interprétations spéculatives compatibles avec cette orientation.",
    "La définition est suivie de conséquences sur le rapport entre foi et œuvres : une profession orthodoxe n'est pas une garantie de fidélité. Sept articles forment le minimum religieux proposé. Leur interprétation demeure ouverte, notamment quant à la nature de Dieu, à la nécessité de son action et à la liberté humaine. La pluralité des dispositions explique qu'une même représentation puisse avoir des effets différents. La fin distingue explicitement fondements et finalités de la philosophie et de la foi.",
    "La permission de croire quelque chose de philosophiquement faux concerne une erreur non reconnue comme telle ; elle ne justifie ni le mensonge conscient ni la manipulation. La foi universelle du TTP reste une construction théologique, non un simple programme contemporain de tolérance. Ne pas attribuer chaque article pris littéralement à l'ontologie de l'Éthique.",
    "229–239",
    "Chapitre_14"
  ],
  [
    "15",
    "Pourquoi l'autonomie de la raison ne suppose-t-elle pas de supprimer la foi ?",
    "Deux subordinations sont refusées : forcer l'Écriture à dire ce que la philosophie démontre ; forcer la raison à accepter les représentations scripturaires. Chacune a son domaine propre.",
    "Maïmonide et Juda Alpakhar figurent les deux positions discutées. Les contradictions de langage sur Dieu montrent pourquoi la seconde règle échoue elle aussi. Spinoza distingue alors les préceptes pratiques compatibles avec la raison et le dogme révélé du salut par l'obéissance seule, que la raison n'a pas démontré. Il propose pour ce dernier une certitude morale fondée sur les signes et la doctrine des prophètes, conformément à II et XII. La justification pratique de cette confiance n'est pas une démonstration mathématique.",
    "Le texte dit que ce dogme n'est pas découvert par la lumière naturelle, ou du moins n'a pas été démontré. Il faut conserver cette nuance et le problème qu'elle pose face à l'Éthique V. La foi ne dispose pas d'une autorité spéculative contre la raison ; l'autonomie des domaines n'implique pas que leurs préceptes pratiques soient antagonistes. Les passages polémiques sur les traditions sont situés dans leur époque.",
    "239–250",
    "Chapitre_15"
  ],
  [
    "16",
    "Comment le droit naturel devient-il droit civil ?",
    "Le droit naturel désigne ce que chaque être peut effectivement accomplir selon sa constitution ; il ne se limite pas à la conduite raisonnable. La coopération devient souhaitable parce que les puissances individuelles isolées sont exposées aux autres.",
    "Le pacte est expliqué par l'intérêt anticipé de ceux qui le concluent et par les conditions qui maintiennent cet intérêt. Le transfert de puissance à la société fonde sa souveraineté. Spinoza privilégie ici la démocratie : chacun participe à la totalité à laquelle il cède son pouvoir. Il distingue le sujet, l'esclave et l'enfant selon la fin de leur obéissance : intérêt commun, intérêt du maître ou intérêt de celui qui obéit.",
    "Le droit naturel n'est pas une approbation morale de tous les actes possibles. La théorie du transfert total doit être confrontée à XVII ; l'argument ne se confond pas avec le droit positif contemporain. Comparer Éthique IV.37 scolie 2, Traité politique II et lettre 50 à Jelles ; ces raccords restent à vérifier.",
    "251–267",
    "Chapitre_16"
  ],
  [
    "17",
    "Pourquoi le transfert du droit ne peut-il jamais être absolument complet ?",
    "Un ordre ne peut pas faire disparaître les dispositions et les capacités de celui qui le reçoit. Le pouvoir dépend des ressorts de l'obéissance, qui ne se réduisent pas à la menace : amour, espoir, crainte et attachement collectif comptent aussi.",
    "Spinoza éprouve la théorie de XVI par l'exemple de la république hébraïque. Il distingue l'autorité initiale de Moïse, le système de fonctions différenciées qui lui succède, les intérêts matériels et les pratiques communes qui entretiennent la cohésion. Il examine ensuite les conflits engendrés par la distribution inégale des charges et des honneurs. Les lois et les mœurs, plutôt qu'une nature ethnique supposée, expliquent les dispositions collectives.",
    "L'analyse des affects n'est pas une justification de leur instrumentalisation. Spinoza reconnaît la possibilité d'une obéissance vécue comme liberté sans qu'elle soit autonomie rationnelle. La reconstruction biblique n'est ni un modèle à reproduire ni une histoire établie par la recherche moderne. Raccords : préface, III, V et XX.",
    "267–295",
    "Chapitre_17"
  ],
  [
    "18",
    "Que peut-on apprendre d'une constitution qu'on ne peut pas reproduire ?",
    "L'étude d'une institution passée sert à examiner des mécanismes politiques, non à transplanter ses règles. Les rapports entre fonctions religieuses, magistratures et habitudes collectives modifient les conditions de la stabilité.",
    "Le chapitre tire quatre enseignements de l'analyse précédente : limiter les pouvoirs publics du clergé ; empêcher les conflits doctrinaux de devenir des instruments de domination ; réserver la décision juridique au souverain ; considérer les habitudes politiques avant de changer la forme du régime. La discussion des révolutions et de la succession des souverains montre que remplacer une personne ne suffit pas à transformer les rapports de puissance.",
    "La prudence à l'égard des changements de constitution n'est ni une théorie générale de l'impossibilité des réformes, ni une approbation de toutes les monarchies. Les exemples bibliques et anglais sont des arguments historiques situés ; le tableau des régimes ne doit pas être repris sans vérification moderne. Comparer Traité politique V–VI.",
    "295–305",
    "Chapitre_18"
  ],
  [
    "19",
    "Pourquoi distinguer le culte intérieur et son exercice public ?",
    "La conscience religieuse ne peut être cédée à une autre personne ; en revanche, les pratiques publiques ont des effets sur les relations entre citoyens. Spinoza examine qui peut donner force juridique à ces pratiques.",
    "Justice et charité deviennent des obligations civiles par les institutions capables de fixer et d'appliquer les règles communes. L'autorité sur les affaires sacrées extérieures est donc rapportée au souverain, et non à un pouvoir ecclésiastique indépendant. Le texte subordonne les modalités publiques de la piété à la conservation de la communauté politique.",
    "Cette position ne se confond pas avec la séparation contemporaine des Églises et de l'État. Le chapitre défend des conséquences fortes de la priorité de l'utilité publique ; leur rapport à la conscience et à la liberté doit être examiné avec XX, sans en faire des prescriptions actuelles. La distinction juridique ne détermine pas à elle seule la vérité d'une croyance.",
    "305–320",
    "Chapitre_19"
  ],
  [
    "20",
    "Pourquoi la liberté de philosopher contribue-t-elle à la conservation de l'État ?",
    "Il est impossible de commander directement le jugement d'autrui. Une institution peut chercher à régler l'expression et les actes, mais l'uniformité des paroles n'assure pas celle des pensées. Spinoza place la liberté au terme de l'argument politique.",
    "Il distingue le pouvoir de prendre des décisions exécutoires et la faculté d'examiner ces décisions. Le citoyen qui argumente pour modifier une loi sans s'attribuer le pouvoir de l'abroger illustre cette distinction. Le chapitre traite les paroles qui enveloppent des actes de rupture, puis les effets pervers de la répression des opinions : dissimulation, perte de bonne foi et conflits. Amsterdam et les querelles religieuses néerlandaises illustrent la conclusion en six points.",
    "La liberté d'expression défendue n'est pas inconditionnelle : le chapitre maintient la souveraineté et distingue critique argumentée, action et expression séditieuse. Ses frontières restent discutables ; ne pas assimiler cette théorie à un régime contemporain des libertés publiques. Le jugement libre n'est pas un libre arbitre sans causes. Comparer XVII, XIV–XV et Éthique IV.",
    "320–332",
    "Chapitre_20"
  ]
];
  const spinozaTTPLabs=[
  [
    "Préface : de l’incertitude au signe",
    "Un commerçant inquiet interprète une rencontre fortuite comme l’annonce de sa réussite. Distinguer cause de l’événement, association affective et prétendue prédiction. Puis expliquer comment la recherche de garanties peut devenir dépendance envers une autorité. Exemple Atlas, non diagnostic de toute pratique religieuse."
  ],
  [
    "I : le mot ne fournit pas la cause",
    "Comparer une expression figurée qui rapporte une tempête à Dieu et une explication de ses conditions physiques. L’analyse du sens de la première ne démontre ni ne réfute par elle-même la seconde. Distinguer philologie et causalité."
  ],
  [
    "II : trois niveaux de certitude",
    "Une image saisissante, un signe interprété comme confirmation et une démonstration ne relèvent pas du même régime. Reconstituer les trois appuis de la certitude prophétique selon le chapitre, puis expliquer pourquoi ils ne constituent pas une preuve mathématique."
  ],
  [
    "II : une exhortation présuppose-t-elle la vérité de toutes ses prémisses ?",
    "L’avertissement adressé à Caïn peut viser la conduite sans enseigner une théorie du libre arbitre. Distinguer le but du discours, le langage accommodé à son destinataire et la validité philosophique des prémisses."
  ],
  [
    "III : un bien partagé diminue-t-il le mien ?",
    "Exemple Atlas : deux personnes comprennent la même démonstration. La connaissance de l’une n’est pas amoindrie par celle de l’autre. Distinguer bien partageable, distinction sociale et conditions matérielles de son acquisition. Le chapitre ne dit pas que tous possèdent les mêmes moyens effectifs."
  ],
  [
    "IV : trois emplois de loi",
    "Comparer une régularité naturelle, une règle de circulation et une conduite orientée vers la connaissance. La règle instituée peut être transgressée ; la transgression reste néanmoins un événement naturel. L’orientation éthique se juge par sa fin, pas par l’existence d’une sanction extérieure."
  ],
  [
    "V : convaincre ou comprendre ?",
    "Un récit peut inspirer un acte juste sans fournir la démonstration d’une théorie de la Nature. Reconstituer la différence entre les conditions de persuasion et celles d’une connaissance adéquate ; examiner pourquoi le rite et le récit ne suffisent pas à constituer la béatitude."
  ],
  [
    "VI : inconnu, improbable, impossible",
    "Une personne découvre un événement inhabituel. Distinguer absence actuelle d’explication, faible fréquence et contradiction avec un principe. Le raisonnement de Spinoza vise l’interruption réelle de l’ordre naturel ; il ne fournit pas d’avance la cause singulière de chaque événement."
  ],
  [
    "VII : interpréter avant de juger",
    "Lire l’image de Dieu comme feu. Étape 1 : recenser les significations possibles du mot ; étape 2 : comparer les passages du même auteur ; étape 3 : décider si le sens figuré est attesté ; étape 4 : distinguer la doctrine attribuable à Moïse et le jugement philosophique que l’on porte sur elle."
  ],
  [
    "VIII : deux charges de preuve",
    "Un texte raconte des événements postérieurs à son auteur supposé. Cela peut contester l’attribution de sa rédaction finale ; cela ne suffit pas à identifier qui l’a compilé. Formuler séparément l’argument négatif et l’hypothèse positive."
  ],
  [
    "IX : calcul et hypothèse",
    "Comparer 480 et 580 ans dans le calcul rapporté par Spinoza. Demander si les périodes comptées se succèdent toutes sans chevauchement, et ce que permet de conclure une discordance. Ne pas remplacer un chiffre incertain par un chiffre présenté comme certain."
  ],
  [
    "X : degrés de connaissance",
    "Dans le cas de Job, distinguer données linguistiques, hypothèse sur une traduction, hypothèse sur le genre littéraire et préférence philosophique pour une origine non hébraïque. Expliquer pourquoi suspendre le jugement n’est pas renoncer à la recherche."
  ],
  [
    "XI : prémisses et fonction d’un discours",
    "Une lettre conseille une conduite à partir d’un récit accepté par ses destinataires. Distinguer l’argument effectivement formulé, la vérité indépendante de ses prémisses et la visée pratique du conseil."
  ],
  [
    "XII : support, sens et pratique",
    "Une traduction change les mots d'un texte. Demander si le sens et l'orientation pratique changent nécessairement. Distinguer conservation matérielle, fidélité sémantique et efficacité éthique ; une traduction peut néanmoins être erronée."
  ],
  [
    "XIII : savoir et agir",
    "Une personne connaît une théorie de la justice mais traite injustement autrui ; une autre n'a pas étudié cette théorie mais agit équitablement. Distinguer savoir démonstratif et critère religieux de la conduite, sans en conclure que la connaissance serait inutile."
  ],
  [
    "XIV : le pluralisme a-t-il des limites ?",
    "Comparer deux interprétations du gouvernement divin, l'une par décret libre et l'autre par nécessité naturelle. Distinguer le désaccord métaphysique, l'effet sur la conduite et le minimum doctrinal posé par Spinoza. La tolérance de l'erreur sincère n'autorise pas une tromperie consciente."
  ],
  [
    "XV : deux subordinations",
    "Un lecteur transforme tout énoncé scripturaire en vérité philosophique ; un autre modifie sa philosophie à chaque énoncé du texte. Expliquer pourquoi ces deux démarches compromettent une enquête. Puis distinguer accord pratique, vérité démontrée et certitude morale."
  ],
  [
    "XV : le salut par l'obéissance",
    "Reconstruire l'argument : la raison n'a pas démontré ce dogme, la révélation le transmet, le jugement évalue sa crédibilité à partir des signes et de la doctrine. Comparer les types de certitude de II et la connaissance de l'Éthique V sans effacer la difficulté."
  ],
  [
    "XVI : puissance et norme",
    "Une personne peut faire quelque chose qui nuit à autrui. Expliquer pourquoi le droit naturel au sens de Spinoza ne constitue pas un jugement d'approbation, puis pourquoi l'établissement de règles communes peut augmenter la sécurité et la puissance des individus."
  ],
  [
    "XVI–XVII : le pacte et ses conditions",
    "Une convention ne devient pas efficace par sa seule formulation. Distinguer accord, puissance d'exécution et motifs de fidélité. Montrer pourquoi une cession absolue des puissances individuelles reste une abstraction."
  ],
  [
    "XVII : obéissance et liberté",
    "Comparer un sujet qui agit sous la menace, un sujet attaché à son institution et un sujet qui comprend son intérêt commun. Les trois conduites peuvent être conformes à la loi ; elles ne relèvent pas pour autant de la même activité rationnelle."
  ],
  [
    "XVIII : personne ou institution ?",
    "Une organisation remplace son chef mais conserve ses mécanismes de décision. Montrer pourquoi le changement de titulaire ne garantit pas la transformation du régime. Exemple Atlas ; il ne démontre pas à lui seul la thèse historique de Spinoza."
  ],
  [
    "XIX–XX : conscience, expression, action",
    "Distinguer ce que le souverain peut réglementer, ce qu'il peut influencer et ce qu'il ne peut directement déterminer. Ne pas confondre croyance intérieure et acte public ; examiner le problème de la parole qui constitue elle-même un acte."
  ],
  [
    "XX : défendre la liberté par ses effets",
    "Reconstituer la chaîne : répression des opinions, divergence entre paroles et jugements, fragilisation de la confiance, conflits. Puis examiner l'objection d'une parole qui compromet le pacte. La conclusion ne repose pas sur une simple opposition ordre/liberté."
  ]
];
  const spinozaTTPReligionDistinctions=[
  [
    "Élection",
    "III",
    "Situation et conservation politiques",
    "Supériorité essentielle d’un peuple"
  ],
  [
    "Secours interne / externe",
    "III",
    "Puissance propre / causes environnantes favorables",
    "Indépendance absolue / surnaturel"
  ],
  [
    "Loi naturelle / instituée / divine naturelle",
    "IV",
    "Nécessité / règle commune / orientation vers le bien suprême",
    "Trois prescriptions identiques"
  ],
  [
    "Cérémonie / béatitude",
    "V",
    "Fonction collective / connaissance et amour",
    "Vertu intrinsèque de tout rite"
  ],
  [
    "Persuasion / démonstration",
    "V",
    "Orientation des conduites / compréhension rationnelle",
    "Intensité de conviction = vérité"
  ],
  [
    "Miracle / cause naturelle",
    "VI",
    "Étonnement relatif à notre savoir / ordre causal",
    "Ignorance = rupture de l’ordre"
  ]
];
  function spinozaTTPReligionPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Distinctions religion et immanence"><table class="a1matrix-table a1matrix-standard a1matrix-cols-4"><caption>Six distinctions pour lire les chapitres III–VI</caption><thead><tr><th scope="col">Notion</th><th scope="col">Chapitre</th><th scope="col">Comprendre</th><th scope="col">Ne pas confondre avec</th></tr></thead><tbody>'+spinozaTTPReligionDistinctions.map(([t,r,d,l])=>'<tr data-a1-spinoza-ttp-religion-distinction><th scope="row">'+safe(t)+'</th><td>'+safe(r)+'</td><td>'+safe(d)+'</td><td>'+safe(l)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ttp-religion><h4>Relier · religion et immanence</h4>'+table+'<details class="a1kant-extra" data-a1-spinoza-ttp-method><summary>Deux méthodes, deux questions · I et VI</summary><div class="bodytext"><p>Pour déterminer ce que les textes appellent prophétie, Spinoza rassemble les témoignages bibliques ; pour examiner la possibilité d’une exception à la Nature, il part de principes rationnels. Il ne faut donc pas utiliser une conclusion philosophique pour imposer a priori un sens au texte. Cette différence prépare VII, dont la méthode devra être reconstruite dans ses propres termes.</p><p><a href="https://fr.wikisource.org/wiki/Trait%C3%A9_th%C3%A9ologico-politique/Chapitre_6" target="_blank" rel="noopener noreferrer">Saisset 1861, fin du chapitre VI</a>.</p></div></details></div>';
  }
  const spinozaTTPHermeneutics=[
  [
    "1",
    "Langue",
    "Relever les usages attestés et les ambiguïtés, sans inventer un sens compatible avec notre doctrine."
  ],
  [
    "2",
    "Corpus",
    "Regrouper les passages par question ; relever convergences, obscurités et contradictions."
  ],
  [
    "3",
    "Histoire",
    "Examiner auteur, date, destinataire, circonstance, sources et transmission."
  ],
  [
    "4",
    "Interprétation",
    "Partir des enseignements généraux et replacer les prescriptions particulières dans leur contexte."
  ],
  [
    "5",
    "Limite du jugement",
    "Si les données ne suffisent pas, noter l’incertitude ; distinguer sens établi et vérité philosophique."
  ]
];
  function spinozaTTPHermeneuticsPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Méthode d’interprétation du chapitre VII"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>Reconstruire la méthode : trois enquêtes, interprétation et limite</caption><thead><tr><th scope="col">Étape</th><th scope="col">Objet</th><th scope="col">Geste</th></tr></thead><tbody>'+spinozaTTPHermeneutics.map(([n,t,d])=>'<tr data-a1-spinoza-ttp-herm-step="'+safe(n)+'"><th scope="row">'+safe(n)+'</th><td>'+safe(t)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ttp-herm><h4>Relier · interpréter et confronter</h4>'+table+'<details class="a1kant-extra" data-a1-spinoza-ttp-herm-limit><summary>Application à Atlas · comprendre avant de rapprocher</summary><div class="bodytext"><p>Cette transposition éditoriale n’est pas une thèse supplémentaire de Spinoza : reconstruire d’abord la logique d’un texte, distinguer les conjectures des affirmations attestées, puis confronter ses problèmes à ceux de Deleuze. Une analogie ne démontre ni une influence ni une identité de concepts.</p><p>Le chapitre VII établit trois enquêtes préparatoires ; les étapes 4 et 5 sont notre reconstruction de leur mise en œuvre et de ses limites. VIII–XI montrent comment les difficultés d’attribution et de transmission s’inscrivent dans cette méthode. Les hypothèses historiques de Spinoza ne sont pas présentées comme consensus actuel.</p></div></details></div>';
  }
  const spinozaTTPDogmas=[
  [
    "1",
    "Existence de Dieu",
    "Modèle suprême de vie juste et miséricordieuse."
  ],
  [
    "2",
    "Unité",
    "Concentrer l'orientation religieuse vers un seul principe."
  ],
  [
    "3",
    "Présence universelle",
    "Rien ne se soustrait à sa connaissance."
  ],
  [
    "4",
    "Autorité suprême",
    "Dieu ne dépend d'aucune puissance supérieure ; les hommes lui doivent obéissance."
  ],
  [
    "5",
    "Culte pratique",
    "La justice et la charité constituent le culte."
  ],
  [
    "6",
    "Salut",
    "Associer le salut à la conduite obéissante, plutôt qu'à la domination des passions."
  ],
  [
    "7",
    "Pardon",
    "Maintenir la possibilité du retour à une conduite juste, contre le désespoir."
  ]
];
  function spinozaTTPFaithPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Les sept articles de la foi universelle"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>TTP XIV · sept articles, dans leur fonction religieuse</caption><thead><tr><th scope="col">Article</th><th scope="col">Contenu</th><th scope="col">Fonction</th></tr></thead><tbody>'+spinozaTTPDogmas.map(([n,t,d])=>'<tr data-a1-spinoza-ttp-dogma="'+safe(n)+'"><th scope="row">'+safe(n)+'</th><td>'+safe(t)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ttp-faith><h4>Relier · foi et philosophie</h4>'+table+'<p>Ces formulations condensent XIV ; elles ne sont ni une profession de foi Atlas ni une liste des propositions ontologiques de Spinoza. Le chapitre autorise différentes interprétations des articles, sous la condition de leur orientation pratique. <a href="https://fr.wikisource.org/wiki/Trait%C3%A9_th%C3%A9ologico-politique/Chapitre_14" target="_blank" rel="noopener noreferrer">Lire les sept articles dans Saisset</a>.</p><div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Comparaison foi et philosophie"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><thead><tr><th scope="col">Dimension</th><th scope="col">Philosophie</th><th scope="col">Foi et théologie</th></tr></thead><tbody><tr data-a1-spinoza-ttp-faith-comparison><th scope="row">Fondement</th><td>Nature et notions communes</td><td>Histoire, langue, révélation</td></tr><tr data-a1-spinoza-ttp-faith-comparison><th scope="row">Finalité</th><td>Vérité et sagesse</td><td>Justice, charité et obéissance</td></tr><tr data-a1-spinoza-ttp-faith-comparison><th scope="row">Certitude</th><td>Démonstration et connaissance</td><td>Certitude morale concernant le dogme révélé du salut</td></tr><tr data-a1-spinoza-ttp-faith-comparison><th scope="row">Limite</th><td>Ne pas imposer son système comme sens du texte</td><td>Ne pas imposer ses représentations à la raison</td></tr></tbody></table></div><details class="a1kant-extra" data-a1-spinoza-ttp-faith-tension><summary>Une difficulté à conserver · le salut par l’obéissance</summary><div class="bodytext"><p>XV ne présente pas le salut par la seule obéissance comme un résultat démontré de la raison. Il invoque une certitude morale et une justification pratique de la confiance accordée aux prophètes. Éthique V, 42 établit une autre relation entre béatitude et vertu. Il faut confronter ces deux arguments sans assimiler salut révélé et béatitude démontrée, ni déduire d’avance une contradiction. Voir aussi II, XII et XIV.</p><p><a href="https://fr.wikisource.org/wiki/Trait%C3%A9_th%C3%A9ologico-politique/Chapitre_15" target="_blank" rel="noopener noreferrer">Source : chapitre XV</a>.</p></div></details></div>';
  }
  const spinozaTTPPolitics=[
  [
    "Droit naturel",
    "XVI",
    "Puissance effective de chaque être",
    "Permission morale ou droit civil moderne"
  ],
  [
    "Pacte",
    "XVI–XVII",
    "Rapport dont l'effectivité dépend des puissances et des affects",
    "Cession magique et irréversible des capacités"
  ],
  [
    "Souveraineté",
    "XVI–XIX",
    "Puissance commune instituée, capacité effective de décider",
    "Pouvoir illimité sur les jugements"
  ],
  [
    "Obéissance",
    "XVI–XVII",
    "Conduite conforme à une règle, quels qu'en soient les motifs",
    "Activité rationnelle dans tous les cas"
  ],
  [
    "Culte intérieur / extérieur",
    "XIX",
    "Disposition personnelle / exercice public réglé",
    "Identification à la laïcité moderne"
  ],
  [
    "Liberté de philosopher",
    "XX",
    "Examen et expression argumentée dans la communauté politique",
    "Indétermination de la volonté ou absence de toute limite"
  ]
];
  const spinozaTTPLinks=[
  [
    "Préface → XVII",
    "Les affects expliquent aussi bien la superstition que la fidélité aux institutions."
  ],
  [
    "III et V → XVII–XVIII",
    "Les circonstances et les institutions expliquent les dispositions collectives ; les rites contribuent à leur reproduction."
  ],
  [
    "IV et VI → XVI",
    "La politique reste dans l'ordre naturel, sans principe surnaturel ni exception anthropologique."
  ],
  [
    "VII–XI → XIV–XV",
    "L'autonomie de l'interprétation prépare la distinction entre vérité et finalité pratique."
  ],
  [
    "XIV–XV → XIX–XX",
    "L'autonomie de la foi et de la raison rend possible la distinction entre conduite commune et liberté du jugement."
  ]
];
  function spinozaTTPPoliticsPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Distinctions politiques du TTP"><table class="a1matrix-table a1matrix-standard a1matrix-cols-4"><caption>Six distinctions politiques</caption><thead><tr><th scope="col">Concept</th><th scope="col">Passage</th><th scope="col">Comprendre</th><th scope="col">Ne pas confondre</th></tr></thead><tbody>'+spinozaTTPPolitics.map(([t,r,d,l])=>'<tr data-a1-spinoza-ttp-politics><th scope="row">'+safe(t)+'</th><td>'+safe(r)+'</td><td>'+safe(d)+'</td><td>'+safe(l)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ttp-politics-panel><h4>Relier · droit, puissance et liberté</h4>'+table+'<details class="a1kant-extra" data-a1-spinoza-ttp-politics-tension><summary>Une tension à conserver · le transfert du droit</summary><div class="bodytext"><p>XVI construit la souveraineté à partir de la cession de puissance ; XVII précise qu’une cession absolument complète reste en grande partie une abstraction. XX mobilise cette limite pour distinguer le jugement et le droit de prendre des décisions exécutoires. La lettre 50 et le Traité politique II devront permettre une confrontation avec Hobbes et l’évolution du vocabulaire. Il s’agit d’un programme de lecture, pas d’une comparaison déjà collationnée.</p></div></details><h4>Recomposer · cinq raccords dans l’œuvre</h4>'+spinozaTTPLinks.map(([t,d])=>'<details class="a1kant-extra" data-a1-spinoza-ttp-internal-link><summary>'+safe(t)+'</summary><div class="bodytext"><p>'+safe(d)+'</p></div></details>').join('')+'<p>Ces raccords reconstruisent la logique du traité, sans les confondre avec des déductions formelles ni prétendre avoir vérifié tous les renvois à l’Éthique.</p></div>';
  }
  function spinozaTTPPanel(){
    const base='https://fr.wikisource.org/wiki/Trait%C3%A9_th%C3%A9ologico-politique';
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Carte-mère du Traité théologico-politique"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>Carte-mère · de la superstition à la liberté de philosopher</caption><thead><tr><th scope="col">Passages</th><th scope="col">Problème</th><th scope="col">Fonction</th></tr></thead><tbody>'+spinozaTTPMap.map(([r,t,d])=>'<tr data-a1-spinoza-ttp-map><th scope="row">'+safe(r)+'</th><td>'+safe(t)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-ttp><h4>Découvrir · pourquoi la liberté de penser importe à la paix civile</h4><p>Le traité publié anonymement en 1670 examine comment les affects, les textes religieux et les institutions politiques déterminent nos manières de juger et d’agir. Ne pas lire les chapitres religieux comme une digression avant la politique : ils établissent les conditions de la distinction entre foi, connaissance et autorité.</p><p>Édition de travail : <a href="'+base+'" target="_blank" rel="noopener noreferrer">Émile Saisset, 1861, tome II</a>. <a href="https://spinozaetnous.org/wiki/Tractatus_theologico-policitus" target="_blank" rel="noopener noreferrer">Latin, transcription Gebhardt</a> repéré pour la confrontation ultérieure. Les regroupements et intitulés courts sont éditoriaux.</p><h4>Carte-mère</h4>'+table+'<details class="a1kant-extra" data-a1-spinoza-ttp-index-panel><summary>Sommaire des vingt chapitres et pagination</summary><div class="bodytext"><p>Préface, pp. 3–14 ; notes marginales à partir de la p. 333.</p><ol>'+spinozaTTPIndex.map((t,i)=>'<li data-a1-spinoza-ttp-index="'+(i+1)+'">'+safe(t)+' · début p. '+spinozaTTPPages[i]+' · Lecture par passages'+'</li>').join('')+'</ol></div></details><h4>Assimiler · Préface et chapitres I–XX</h4>'+spinozaTTPUnits.map(([n,q,d,m,l,p,s])=>'<details class="a1kant-extra" data-a1-spinoza-ttp-unit="'+safe(n)+'"><summary>'+safe(n==='P'?'Préface':'Chapitre '+n)+' · '+safe(q)+'</summary><div class="bodytext"><p><b>Comprendre :</b> '+safe(d)+'</p><p><b>Reconstruction :</b> '+safe(m)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p><p><a href="'+base+'/'+safe(s)+'" target="_blank" rel="noopener noreferrer">Saisset 1861 · pp. '+safe(p)+'</a></p></div></details>').join('')+'<h4>Ateliers d’argumentation</h4>'+spinozaTTPLabs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ttp-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p><b>État de lecture :</b> préface et I–XX consultés par séquences. Les notes marginales restent à étudier ; les rapprochements à l’Éthique sont des pistes, non une collation achevée.</p>'+spinozaTTPReligionPanel()+spinozaTTPHermeneuticsPanel()+spinozaTTPFaithPanel()+spinozaTTPPoliticsPanel()+'</div>';
  }
  const spinozaEthicsMap=[
  [
    "I",
    "36",
    "21–117",
    "De Dieu",
    "Substance, attributs, modes ; nécessité de la production naturelle",
    "Comment concevoir une réalité qui n’a pas besoin d’un principe extérieur ?",
    "36 propositions et appendice étudiés"
  ],
  [
    "II",
    "49",
    "118–247",
    "De la nature et de l’origine de l’âme",
    "Corps et esprit, individuation, connaissance",
    "Comment un mode fini connaît-il les choses ?",
    "49 propositions, prémisses et physique étudiées"
  ],
  [
    "III",
    "59",
    "249–418",
    "De l’origine et de la nature des affections",
    "Conatus, activité et passivité, vie affective",
    "Comment se forment nos désirs et nos affects ?",
    "III.1–59, préface, prémisses et définitions finales étudiées"
  ],
  [
    "IV",
    "73",
    "419–584",
    "De la servitude de l’homme",
    "Limites de la puissance, utile propre et commun, vertu",
    "Pourquoi la connaissance du bien ne suffit-elle pas toujours à agir ?",
    "IV.1–73, préface, prémisses et 32 chapitres de l’appendice étudiés"
  ],
  [
    "V",
    "42",
    "585–660",
    "De la liberté de l’homme",
    "Remèdes aux passions, science intuitive, éternité, béatitude",
    "Comment accroître notre activité dans la nécessité ?",
    "V.1–42, préface et axiomes étudiés"
  ]
];
  const spinozaEthicsDefs=[
  [
    "D1",
    "Cause de soi",
    "L’existence suit de l’essence de la chose.",
    "Ne pas imaginer un événement où une chose déjà inexistante se fabriquerait dans le temps."
  ],
  [
    "D2",
    "Fini dans son genre",
    "Limitable par une autre chose de même nature.",
    "Une pensée ne borne pas un corps comme un corps peut en borner un autre."
  ],
  [
    "D3",
    "Substance",
    "Indépendance de l’être et de sa conception.",
    "L’indépendance conceptuelle n’est pas le simple fait de pouvoir prononcer un mot seul ; distinguer la chose de ses modifications."
  ],
  [
    "D4",
    "Attribut",
    "Ce que l’entendement appréhende comme constituant l’essence de la substance.",
    "Ne pas réduire l’attribut à un point de vue arbitraire ou à une partie. Le statut de cette relation à l’entendement appelle un examen ; voir la note d’Appuhn et I.10."
  ],
  [
    "D5",
    "Mode",
    "Modification qui existe dans autre chose et se comprend par elle.",
    "Un mode n’est pas pour cela une illusion ; sa dépendance ne nie pas sa réalité."
  ],
  [
    "D6",
    "Dieu",
    "Substance absolument infinie, avec une infinité d’attributs infinis.",
    "Infini absolument et infini en son genre ne sont pas synonymes. La définition ne remplace pas la preuve I.11."
  ],
  [
    "D7",
    "Libre / contraint",
    "Agir par la seule nécessité de sa nature / être déterminé par une autre chose.",
    "Liberté ne signifie pas absence de nécessité. Le degré de liberté humaine reste à expliquer."
  ],
  [
    "D8",
    "Éternité",
    "Existence conçue comme découlant nécessairement de la définition.",
    "Ne pas prolonger indéfiniment une ligne de temps pour représenter l’éternité ; voir PM II.1 et Éthique V."
  ]
];
  const spinozaEthicsAxioms=[
  [
    "A1",
    "En soi ou en autre chose",
    "Alternative ontologique qui fonde la distinction substance/mode."
  ],
  [
    "A2",
    "Conçu par soi ou par autre chose",
    "Alternative conceptuelle ; elle ne doit pas être réduite à un choix de vocabulaire."
  ],
  [
    "A3",
    "Cause déterminée et effet",
    "La production d’un effet suppose une cause déterminée ; la relation est nécessaire."
  ],
  [
    "A4",
    "Connaissance par les causes",
    "Comprendre l’effet implique comprendre sa cause ; le lien conceptuel engage l’explication causale."
  ],
  [
    "A5",
    "Absence de communauté",
    "Deux choses sans rien de commun ne s’expliquent pas l’une par l’autre."
  ],
  [
    "A6",
    "Vérité et objet",
    "Une idée vraie s’accorde avec son objet ; ce n’est pas encore une méthode empirique de vérification."
  ],
  [
    "A7",
    "Essence et existence",
    "Si une chose peut être conçue comme non existante, son essence n’implique pas l’existence."
  ]
];
  const spinozaEthicsFirst=[
  [
    1,
    "Antériorité de la substance",
    "D3, D5",
    "Un mode se comprend à partir de ce dont il est la modification ; l’inverse ne vaut pas.",
    "Antériorité de nature et de conception, non chronologie."
  ],
  [
    2,
    "Substances d’attributs différents",
    "D3",
    "Chaque substance est conçue indépendamment de l’autre ; le raisonnement pose leur absence de communauté.",
    "La pluralité est ici examinée hypothétiquement, et non affirmée définitivement."
  ],
  [
    3,
    "Causalité et communauté",
    "A5, A4",
    "Si A et B n’ont rien en commun, l’un ne permet pas de connaître l’autre ; or connaître un effet engage sa cause. Donc pas de causalité entre eux.",
    "Le passage du lien de connaissance au lien causal dépend de l’axiome 4 : expliciter cette prémisse, plutôt que dire simplement que deux choses différentes ne peuvent interagir."
  ],
  [
    4,
    "Critères de distinction",
    "A1, D3, D5, D4",
    "Les différences réelles doivent être rapportées aux attributs ou aux modifications, puisque le cadre ontologique ne pose que substances et modes.",
    "L’énumération est exhaustive selon A1 et les définitions, non selon une observation de tous les êtres."
  ],
  [
    5,
    "Une substance par attribut",
    "I.4, I.1, D3, A6",
    "Deux substances de même attribut ne peuvent être distinguées par cet attribut. Leurs modifications ne suffisent pas non plus à les distinguer en tant que substances : I.1 permet de les considérer sans ces modifications.",
    "C’est une unicité par attribut, pas encore l’unicité absolue démontrée en I.14. Discuter la prémisse d’individuation de I.4."
  ],
  [
    6,
    "Une substance ne peut être produite",
    "I.5, I.2, I.3 ; cor. A1, D3, D5 ; autre preuve A4, D3",
    "Si deux substances existent, leurs attributs diffèrent ; elles n’ont donc pas de communauté causale. Le corollaire étend l’exclusion à toute autre chose. Une seconde preuve montre que dépendre d’une cause dans sa connaissance contredirait D3.",
    "Distinguer conclusion sur les substances et production des modes. Le contraste avec les substances créées de PPD I.8 et PM II.10 est manifeste ; confrontation détaillée à faire."
  ],
  [
    7,
    "Existence nécessaire",
    "I.6 cor., D1",
    "Spinoza passe de l’impossibilité d’une production extérieure à la cause de soi, puis à l’implication de l’existence par l’essence.",
    "Le passage suppose que l’existence se comprend par une cause interne ou externe ; interroger cette transition avec I.8 scolie 2. Il ne concerne pas l’existence nécessaire par soi d’un individu humain."
  ],
  [
    8,
    "Infinité de toute substance",
    "I.5, I.7, D2",
    "Une substance finie serait limitée par une autre de même nature. Celle-ci devrait également exister ; cela contredirait I.5. Le premier scolie oppose limitation et affirmation ; le second donne une nouvelle preuve de l’unicité par attribut en distinguant définition et nombre d’individus.",
    "Infini en son genre n’est pas encore absolument infini. Le second scolie montre que la définition de l’homme n’explique pas le nombre effectif d’hommes ; une cause extérieure est requise pour les individus."
  ],
  [
    9,
    "Réalité et multiplicité des attributs",
    "D4",
    "Spinoza rapporte la richesse de l’essence au nombre d’attributs qui l’expriment.",
    "La preuve est extrêmement brève. Ne pas transformer la réalité en une quantité mesurable ni dissimuler l’insuffisance éventuelle de la seule D4."
  ],
  [
    10,
    "Autonomie conceptuelle des attributs",
    "D4, D3",
    "Puisqu’un attribut exprime l’essence d’une substance, il est conçu par soi. Le scolie interdit de déduire plusieurs substances de la distinction conceptuelle des attributs.",
    "Le scolie annonce l’unicité absolue, mais la preuve décisive est I.14. Distinction réelle des attributs n’implique pas indépendance ontologique de deux substances."
  ],
  [
    11,
    "Existence de Dieu",
    "D6, A7, I.7 ; autres preuves I.2, A1, I.7, D6 et principes de raison et puissance",
    "La première preuve exclut la non-existence par I.7. La seconde recherche une raison interne ou externe d’inexistence et les exclut. La troisième part de notre existence et de la puissance d’exister. Le scolie reformule a priori le principe de puissance.",
    "Trois démonstrations et une reformulation dans le scolie (Appuhn compte quatre preuves). Le statut des principes de raison et de puissance mérite examen. Ne pas présenter ces arguments comme des preuves empiriques."
  ],
  [
    12,
    "Indivisibilité de la substance",
    "I.8, I.6, I.5, I.2, D4, I.10, I.7",
    "Si les parties retenaient la nature de substance, la division produirait plusieurs substances, contre I.6. Si elles ne la retenaient pas, la substance pourrait disparaître, contre I.7.",
    "Ce raisonnement ne nie pas la division des corps finis ; il porte sur la substance comme telle."
  ],
  [
    13,
    "Indivisibilité de l’absolument infini",
    "I.5, I.11 ; scolie I.8",
    "La division produirait soit plusieurs substances absolument infinies, soit la perte de cette nature. Les deux hypothèses sont exclues. Le corollaire étend le résultat à la substance corporelle en tant que substance.",
    "Ne pas confondre décomposition d’un individu et division réelle de l’étendue comme attribut."
  ],
  [
    14,
    "Unicité absolue",
    "D6, I.11, I.5 (I.7 implicite)",
    "Une substance extérieure à Dieu devrait posséder un attribut exprimant une essence de substance. D6 exclut qu’un tel attribut manque à Dieu ; deux substances de même attribut seraient donc données, contre I.5. La preuve exclut aussi sa conception comme substance existante.",
    "Le corollaire 1 formule l’unicité. Le corollaire 2 laisse l’alternative attribut/affection pour le pensant et l’étendu, précisée en II.1–2. La preuve ne consiste pas à définir Dieu comme unique au départ."
  ],
  [
    15,
    "Toute réalité est en Dieu",
    "I.14, D3, D5, A1",
    "Il n’existe pas d’autre substance. Tout mode dépend d’une substance ; ainsi les modes existent et se conçoivent dans la Nature divine. Le scolie répond aux objections contre l’étendue divine.",
    "En Dieu n’est pas une localisation spatiale. Ne pas dire que chaque mode est la totalité de Dieu. I.18 précisera la causalité immanente. Le scolie distingue la division modale de la division substantielle."
  ],
  [
    16,
    "Production nécessaire",
    "D6 ; analogie définition/propriétés",
    "Une définition adéquate permet de déduire les propriétés nécessaires de la chose. La richesse absolument infinie de la nature divine fonde une infinité d'effets. Les trois corollaires en tirent la causalité efficiente, par soi et première.",
    "Le passage de la conséquence conceptuelle à la production réelle constitue une prémisse philosophique majeure ; l'analogie géométrique ne doit pas être prise pour une explication mécanique."
  ],
  [
    17,
    "Liberté divine",
    "I.15–16 ; cor. 2 : I.11, I.14 cor. 1, D7",
    "Aucune cause extérieure ne peut contraindre la substance unique ; ses effets suivent de sa propre nature. Le scolie conteste une toute-puissance consistant à retenir arbitrairement des possibles.",
    "Seul Dieu est cause libre au sens absolu de D7. Le scolie examine conditionnellement l'entendement supposé constituer l'essence divine : ne pas confondre cette hypothèse avec I.31."
  ],
  [
    18,
    "Causalité immanente",
    "I.15, I.16 cor. 1, I.14, D3",
    "Les effets sont dans la cause dont ils dépendent ; il n'existe pas de substance extérieure qui les recevrait. La production n'est donc pas transitive.",
    "En Dieu ne désigne ni un lieu ni une inclusion matérielle. L'immanence n'abolit pas la distinction entre la substance et ses modes."
  ],
  [
    19,
    "Éternité des attributs",
    "D6, I.11, I.7, D8, D4",
    "L'existence nécessaire de la substance implique son éternité ; les attributs expriment cette même essence et enveloppent donc l'éternité.",
    "Le scolie renvoie expressément à PPD I.19 : raccord textuel, pas identité de toutes les prémisses des deux œuvres."
  ],
  [
    20,
    "Essence et existence divines",
    "I.19, D8, D4",
    "Les mêmes attributs expriment l'essence et l'existence éternelles. Les corollaires concluent à leur vérité éternelle et à l'immutabilité.",
    "L'immutabilité des attributs n'implique pas l'absence de changement des modes."
  ],
  [
    21,
    "Modes infinis immédiats",
    "D2, I.11, I.20 cor. 2",
    "Supposer fini un effet de l'attribut pris absolument exigerait une limitation par ce même attribut considéré autrement ; l'effet ne suivrait donc plus de l'attribut absolument. Une limitation de durée contredit pareillement la nécessité de cette conséquence.",
    "L'exemple de l'idée de Dieu dans la pensée sert la preuve ; ne pas faire des modes infinis des objets spatialement gigantesques."
  ],
  [
    22,
    "Modes infinis médiats",
    "I.21 (même démarche)",
    "Ce qui suit de l'attribut déjà modifié par un mode nécessaire et infini conserve ces caractères.",
    "Le texte renvoie à la démonstration précédente sans la redéployer. L'exemple de la face de l'univers relève de la lettre 64, à étudier séparément."
  ],
  [
    23,
    "Deux voies de production des modes infinis",
    "D5, I.15, D8, D6, I.19, I.21–22",
    "Un mode nécessaire et infini dépend de l'attribut soit immédiatement, soit par une modification elle-même nécessaire et infinie.",
    "La proposition classe les modes infinis ; elle ne décrit pas une création successive dans le temps ni ne dérive encore les individus finis."
  ],
  [
    24,
    "Essence et existence des choses produites",
    "D1 ; cor. I.14 cor. 1",
    "Si leur essence enveloppait l'existence, les choses produites seraient causes de soi. Leur existence et leur persistance requièrent donc une cause.",
    "Distinguer persistance dépendante et effort propre de l'individu, III.6–7 ; ne pas en conclure que les modes n'ont aucune puissance."
  ],
  [
    25,
    "Cause de l'essence et de l'existence",
    "A4, I.15 ; scolie I.16 ; cor. D5, I.15",
    "Une essence indépendante de Dieu dans sa cause serait concevable indépendamment de lui, contrairement à I.15. Le corollaire détermine les choses singulières comme expressions modales.",
    "La relation causale n'est pas réductible à la transmission d'une existence vers une essence indépendante. Comparer PM I.2, II.10."
  ],
  [
    26,
    "Détermination à produire",
    "I.25, I.16",
    "La détermination d'une chose à agir est quelque chose de positif et requiert donc une cause. L'autodétermination absolue d'un mode non déterminé contredirait cette conclusion.",
    "Ne pas confondre détermination causale et contrainte extérieure au sens psychologique."
  ],
  [
    27,
    "Impossibilité de se rendre indéterminé",
    "A3",
    "Si une cause déterminée est donnée, un effet en suit. La chose ne peut annuler par simple décision le principe de détermination.",
    "Une cause contraire peut modifier la situation ; ce n'est pas la même chose qu'une suspension sans cause."
  ],
  [
    28,
    "Causalité des choses singulières",
    "I.26, I.24 cor., I.21–22, A1, D3, D5, I.25 cor.",
    "Puisque l'effet de l'attribut pris absolument ou modifié infiniment est infini, un mode fini requiert une cause modale finie, elle-même déterminée par une autre, indéfiniment. Le scolie distingue cause immédiate et cause dite éloignée.",
    "Dieu n'est pas un premier événement dans la chaîne des modes finis. La chaîne ne remplace pas leur dépendance ontologique ; elle en précise le régime."
  ],
  [
    29,
    "Absence de contingence réelle",
    "I.15–16, I.11, I.21, I.24 cor., I.26–27",
    "L'existence et les effets des modes suivent nécessairement de la nature divine, prise absolument ou déterminée. Le scolie distingue Nature naturante et naturée.",
    "Ignorer les causes ne rend pas les événements contingents en eux-mêmes. La distinction naturante/naturée n'est pas deux mondes séparés."
  ],
  [
    30,
    "Objet de l'entendement",
    "A6, I.14 cor. 1, I.15",
    "Ce que comprend véritablement l'entendement doit correspondre à ce qui est donné dans la Nature : la substance, ses attributs et ses affections.",
    "Cela ne signifie pas que tout entendement fini connaît effectivement tous les attributs et modes."
  ],
  [
    31,
    "Entendement et volonté comme modes",
    "D5, I.15, D6, I.29 scolie",
    "L'acte de connaître, comme vouloir ou aimer, se conçoit par l'attribut Pensée. Il relève donc des effets de la Nature, non de l'attribut pris absolument.",
    "Ne pas identifier l'attribut Pensée à une personne qui pense. Le scolie précise le choix méthodologique de parler de l'entendement en acte."
  ],
  [
    32,
    "La volonté est une cause déterminée",
    "I.28, I.23, D7",
    "Les volitions finies suivent d'autres causes finies ; une volonté infinie supposée dépend également de l'attribut. Les corollaires excluent la production divine par libre choix.",
    "L'argument ne nie pas que nous voulions ; il conteste une faculté soustraite à la causalité. II.48–49 approfondira le statut de la volonté."
  ],
  [
    33,
    "Nécessité de l'ordre des choses",
    "I.16, I.29, I.11, I.14 cor. 1",
    "Un autre ordre des effets impliquerait, selon la démonstration, une autre nature divine, donc une autre substance absolument infinie. Le scolie 1 distingue nécessité par essence et par cause ; le scolie 2 critique la création par décret arbitraire, même à partir des prémisses adverses.",
    "Le raisonnement requiert la relation nécessaire entre nature et effets. Ne pas traiter possible et contingent comme strictement synonymes dans tous les textes : comparer IV déf. 3–4."
  ],
  [
    34,
    "Puissance et essence",
    "I.11, I.16 et cor.",
    "La puissance de produire soi-même et les effets n'est pas une faculté ajoutée à l'essence divine : elle est cette essence.",
    "Le terme puissance ne désigne pas ici un réservoir d'effets encore irréalisés. Comparer la puissance absolue de PM II.9."
  ],
  [
    35,
    "Actualité de la puissance divine",
    "I.34",
    "Ce qui appartient véritablement à la puissance divine suit nécessairement de son essence.",
    "Ne pas conclure que tout ce qu'un humain imagine est possible ou réel."
  ],
  [
    36,
    "Efficacité de toute réalité",
    "I.25 cor., I.34, I.16",
    "Chaque existant exprime la puissance divine sous une détermination ; quelque effet doit donc suivre de sa nature.",
    "Prépare la causalité et la puissance des individus. Cela ne signifie ni toute-puissance finie ni activité adéquate dans tous les cas (III déf. 1–2)."
  ]
];
  const spinozaEthicsLabs=[
  [
    "Substance et mode : l’eau du scolie I.15",
    "Séparer une quantité d’eau en deux récipients modifie une configuration corporelle. Cela n’établit pas deux étendues indépendantes au sens de D3. L’exemple du scolie distingue la divisibilité de l’eau comme mode et l’indivisibilité de la substance corporelle. Limite : ce n’est pas une preuve par expérience de toute l’ontologie."
  ],
  [
    "I.5 et I.14 : deux unicités",
    "I.5 exclut plusieurs substances de même attribut. I.11 établit l’existence de la substance absolument infinie. D6 permet alors à I.14 d’exclure une substance ayant un autre attribut. Repérer pourquoi omettre I.11 ou la définition 6 ferait perdre une étape essentielle."
  ],
  [
    "I.6–7 : examiner une transition",
    "I.6 exclut la production extérieure ; I.7 conclut à la cause de soi. Quelle prémisse relie ces deux affirmations ? Examiner I.8 scolie 2 : toute existence doit avoir une raison dans la nature de la chose ou hors d’elle. Distinguer reconstruction et objection."
  ],
  [
    "I.11 : quatre voies argumentatives",
    "Comparer essence, raison d’inexistence, puissance à partir de notre existence et puissance a priori dans le scolie. Identifier ce que chaque argument présuppose. La note d’Appuhn distingue quatre preuves, dont trois portent un titre de démonstration ; ce comptage est éditorial."
  ],
  [
    "Infini et éternel",
    "Expliquer pourquoi prolonger une durée ou additionner des parties finies ne donne pas l’infini substantiel ou l’éternité. D2, D6, D8, I.8, I.15 scolie. Distinguer les questions métaphysiques de la théorie mathématique moderne des infinis."
  ],
  [
    "I.16–18 : production sans extérieur",
    "Distinguer la production nécessaire, l'absence de contrainte externe et le statut des effets en Dieu. Refaire la preuve de I.18 à partir de I.14–16 ; ne pas traiter l'immanence comme un synonyme de proximité."
  ],
  [
    "I.21–28 : pourquoi le fini demande une cause finie",
    "Partir de la conclusion de I.21–22 ; expliquer pourquoi la supposition d'une production directe d'un mode fini est exclue. Reconstruire la réitération de I.28 et distinguer ordre ontologique et enchaînement causal."
  ],
  [
    "I.29 : deux aspects d'une seule Nature",
    "Classer substance, attribut Pensée, acte singulier de penser et entendement infini selon le scolie et I.31. Distinguer une différence de statut ontologique d'une séparation spatiale."
  ],
  [
    "I.32–33 : nécessité et liberté",
    "Reprendre D7. Une décision a des causes ; cela n'interdit pas de distinguer, plus tard, une action qui procède de notre nature adéquatement comprise et une passion. Ne pas conclure au fatalisme pratique."
  ],
  [
    "Appendice : expliquer une rencontre",
    "Une tuile tombe lorsqu'une personne passe dans la rue. Chercher les causes de la chute et du déplacement plutôt qu'un projet visant la personne. L'ignorance restante ne prouve aucune intention cachée."
  ],
  [
    "Appendice : une évaluation relative",
    "Une même température convient à une activité mais gêne une autre. Identifier le rapport réel entre l'état du corps, l'activité et le milieu. Le caractère relationnel de l'évaluation ne signifie pas que tous les jugements se valent."
  ]
];
  const spinozaEthicsBlocks=[
  [
    "I.1–4",
    "Conditions de distinction",
    "D3, D5, A1, A4, A5"
  ],
  [
    "I.5–8",
    "Unicité par attribut, non-production, existence et infinité",
    "I.1–4, D1, D2"
  ],
  [
    "I.9–11",
    "Attributs et existence de Dieu",
    "D3, D4, D6, I.7"
  ],
  [
    "I.12–15",
    "Indivisibilité, unicité absolue et dépendance des modes",
    "I.5, I.8, I.11, D6, A1"
  ],
  [
    "I.16–20",
    "Production nécessaire et causalité immanente",
    "I.16, I.15, D7, D8"
  ],
  [
    "I.21–29",
    "Modes infinis, modes finis et détermination",
    "I.21–23, I.24–28, I.29"
  ],
  [
    "I.30–36 + appendice",
    "Entendement, volonté, nécessité et critique des fins",
    "I.29 scolie, I.28, I.16, I.34–36"
  ]
];
  const spinozaEthicsAppendix=[
  [
    "A1",
    "Genèse du préjugé",
    "Les humains désirent ce qui leur est utile tout en ignorant une grande partie des causes de leur désir. Ils transposent leurs propres fins à l'ensemble de la Nature. Les choses utiles semblent des moyens préparés pour eux. Le passage analyse ensuite les cultes intéressés, la superstition et la résistance aux contre-exemples.",
    "Le rapprochement avec TTP préface porte sur la genèse affective, non sur une identité complète des démonstrations."
  ],
  [
    "A2",
    "Critique de la cause finale",
    "I.16, I.32 corollaires et la nécessité établie précédemment s'opposent à une Nature soumise à un but. L'explication finaliste inverse l'ordre causal et suppose un manque dans le principe parfait. La chute de pierre illustre la régression des pourquoi jusqu'à l'invocation de la volonté divine.",
    "La critique de la finalité cosmique n'abolit pas les projets humains : IV préface les réexpliquera par l'appétit. Ne pas faire de la critique un jugement sur les personnes croyantes."
  ],
  [
    "A3",
    "Genèse des valeurs et qualités imaginées",
    "L'utilité et l'agrément conduisent à qualifier les choses de bonnes, belles ou ordonnées. Spinoza examine la diversité des dispositions corporelles ; les qualités ainsi imaginées sont prises abusivement pour les essences des choses. Il répond à l'objection du mal et de l'imperfection en distinguant nature et puissance des choses de leur convenance à nos intérêts.",
    "La critique des valeurs absolues ne prouve pas l'absence de différences effectives d'utilité. III–IV construiront des critères éthiques ; distinguer la critique des êtres d'imagination de celle des êtres de raison dans PM I.1."
  ]
];
  function spinozaEthicsAppendixPanel(){
    return '<div data-a1-spinoza-ethics-appendix><h4>Assimiler · appendice de I</h4><p>Spinoza annonce trois opérations : expliquer la genèse du préjugé finaliste, réfuter ce préjugé, expliquer les notions qui en résultent. Ce découpage suit son annonce explicite, non une nouvelle numérotation du texte.</p>'+spinozaEthicsAppendix.map(([n,t,d,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-appendix-unit="'+safe(n)+'"><summary>'+safe(t)+'</summary><div class="bodytext"><p>'+safe(d)+'</p><p><b>Limite et raccord :</b> '+safe(l)+'</p></div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-ethics-nature><summary>Carte conceptuelle · une Nature, deux statuts</summary><div class="bodytext"><p><b>Nature naturante (I.29 scolie) :</b> substance et attributs considérés comme cause libre.</p><p><b>Nature naturée :</b> modes qui suivent nécessairement de cette nature (I.21–23 pour les modes infinis ; I.28 pour les modes finis).</p><p>La dépendance ne constitue pas un passage temporel entre deux mondes ; les causes finies sont elles-mêmes des modes. I.31 situe l’entendement en acte du côté de la Nature naturée. Le schéma distingue des statuts, sans prétendre résoudre toute la question des modes infinis.</p></div></details></div>';
  }
  const spinozaEthicsSecond={
  "blocks": [
    [
      "Prémisses",
      "Corps, essence, idée, adéquation, durée",
      "Étudiées"
    ],
    [
      "II.1–10",
      "Attributs et ordre des causes",
      "Annotées"
    ],
    [
      "II.11–13",
      "Esprit et corps",
      "Annotées"
    ],
    [
      "Physique",
      "Composition, rapports et conservation",
      "Étudiée"
    ],
    [
      "II.14–23",
      "Perception, imagination, mémoire",
      "Annotées"
    ],
    [
      "II.24–36",
      "Inadéquation, erreur et nécessité",
      "Annotées"
    ],
    [
      "II.37–47",
      "Notions communes et genres",
      "Annotées"
    ],
    [
      "II.48–49",
      "Volonté et affirmation",
      "Annotées"
    ]
  ],
  "defs": [
    [
      "D1",
      "Corps",
      "Mode déterminé de l’Étendue.",
      "Un corps n’est pas une substance autonome ; I.25 cor."
    ],
    [
      "D2",
      "Essence",
      "Condition réciproque : ce qui pose et supprime la chose, et réciproquement.",
      "Une condition nécessaire seule n’est pas son essence : Dieu est nécessaire à la chose mais celle-ci n’est pas nécessaire à Dieu (II.10 scolie du corollaire)."
    ],
    [
      "D3",
      "Idée",
      "Concept formé par l’esprit en tant qu’il pense.",
      "Le terme concept souligne l’activité ; il ne rend pas pour autant chaque idée adéquate."
    ],
    [
      "D4",
      "Idée adéquate",
      "Possède intrinsèquement les caractères d’une idée vraie.",
      "Distinguer adéquation intrinsèque et accord avec l’objet (I.A6)."
    ],
    [
      "D5",
      "Durée",
      "Continuation indéfinie de l’existence.",
      "Indéfinie ne signifie ni éternelle ni infinie ; la nature de la chose et la cause qui la produit ne fixent pas seules sa cessation."
    ],
    [
      "D6",
      "Réalité et perfection",
      "Deux noms pour la même chose dans cette définition.",
      "Ne pas entendre perfection comme mérite moral."
    ],
    [
      "D7",
      "Chose singulière",
      "Être fini d’existence déterminée ; plusieurs individus concourant au même effet comptent à cet égard comme une chose.",
      "L’unité d’action n’est pas nécessairement identité permanente du composé physique."
    ]
  ],
  "axioms": [
    [
      "A1",
      "Existence humaine",
      "L’essence humaine ne rend pas nécessaire l’existence de tel individu."
    ],
    [
      "A2",
      "Pensée",
      "L’homme pense ; point de départ pour II.11."
    ],
    [
      "A3",
      "Priorité de l’idée",
      "Les autres modes de penser supposent une idée ; la réciproque n’est pas exigée."
    ],
    [
      "A4",
      "Expérience du corps",
      "Nous éprouvons de multiples affections d’un certain corps."
    ],
    [
      "A5",
      "Champ de perception",
      "Les singuliers perçus sont des corps ou des modes de penser."
    ]
  ],
  "props": [
    [
      1,
      "Pensée comme attribut",
      "I.25 cor., I.D5, I.D6 ; scolie I.D4",
      "Les pensées déterminées sont des modes. Leur concept enveloppe l’attribut dont elles expriment la nature ; celui-ci appartient donc à la substance infinie.",
      "Dieu comme chose pensante n’est pas une personne dotée d’un cerveau ni l’entendement en acte de I.31."
    ],
    [
      2,
      "Étendue comme attribut",
      "II.1 (même démonstration)",
      "Transposer la démonstration précédente aux corps : les modes étendus impliquent l’attribut Étendue.",
      "Rupture avec l’exclusion de l’étendue divine dans PPD I.16. L’attribut n’est pas le total des corps."
    ],
    [
      3,
      "Idée de Dieu et de ses effets",
      "II.1, I.16, I.35, I.15",
      "La puissance de penser infiniment appartient à la nature divine ; son actualité suit de I.35. L’idée de cette essence et de ses conséquences est donc donnée en Dieu.",
      "Le scolie demande de relire I.16–36 : la puissance divine ne ressemble pas au pouvoir discrétionnaire d’un roi."
    ],
    [
      4,
      "Unicité de l’idée de Dieu",
      "I.30, I.14 cor.1",
      "L’entendement infini comprend les attributs et modes de la seule substance ; le texte en déduit l’unicité de l’idée divine d’où suivent les idées.",
      "La transition de l’unicité de la substance à celle de son idée mérite examen ; ne pas identifier l’idée à l’attribut Pensée."
    ],
    [
      5,
      "Causalité propre des idées",
      "II.3 ; I.25 cor., I.10, I.A4",
      "Une idée est un mode de penser ; son être formel s’explique par la Pensée et non par son objet considéré sous un autre attribut. Deux voies sont données : II.3, puis autonomie conceptuelle et causale de l’attribut.",
      "Le corps n’est pas cause efficiente de l’idée du corps ; distinguer l’idée comme mode réel de penser et ce qu’elle représente."
    ],
    [
      6,
      "Causalité propre de chaque attribut",
      "I.10, I.A4",
      "Chaque attribut est conçu par soi ; un mode enveloppe le concept de l’attribut dont il relève. Son explication causale ne traverse donc pas les attributs. Le corollaire refuse une production des corps par un plan mental préalable.",
      "Il ne s’agit pas de deux univers autonomes : II.7 scolie explicite l’identité de la chose exprimée."
    ],
    [
      7,
      "Même ordre des idées et des choses",
      "I.A4 ; corollaire et scolie I.10, I.14 (rappel)",
      "La connaissance d’un effet dépend de celle de sa cause. Le corollaire rapporte la puissance de penser à la puissance d’agir ; le scolie prend l’exemple du cercle et de son idée pour expliquer une même connexion exprimée distinctement.",
      "La brièveté de la preuve ne dissipe pas toute difficulté : distinguer correspondance, identité et causalité. Le mot parallélisme est un repère de commentaire, non le terme de la proposition."
    ],
    [
      8,
      "Essences sans existence en durée",
      "II.7 et scolie",
      "Les essences des modes non existants en acte sont comprises dans les attributs, leurs idées dans l’idée infinie. Le scolie illustre cette distinction par les produits égaux des segments de cordes d’un cercle ; deux paires effectivement tracées ont un statut supplémentaire.",
      "Spinoza signale lui-même la limite de l’analogie. Ne pas transformer les essences en choses subsistant ailleurs ni confondre être objectif (dans l’idée) et objectivité moderne."
    ],
    [
      9,
      "Causalité des idées singulières",
      "II.8 cor. et scolie, II.6–7, I.28 ; cor. II.3",
      "Une idée existant en acte est causée par une autre idée déterminée, et ainsi indéfiniment. Le corollaire rapporte la connaissance des modifications d’un objet à Dieu en tant qu’il a l’idée de cet objet.",
      "C’est la reprise de I.28 sous la Pensée, non une causalité provenant directement de l’objet corporel."
    ],
    [
      10,
      "L’homme n’est pas une substance",
      "I.7, II.D2, II.A1 ; scolie I.5 ; cor. I.15, I.25 cor.",
      "Si la substance constituait l’essence humaine, la réciprocité de D2 rendrait nécessaire l’existence humaine, contre A1. Le corollaire rapporte cette essence à des modes. Son scolie explicite pourquoi D2 ajoute une réciprocité.",
      "Dépendre de Dieu ne veut pas dire que Dieu est une partie de l’essence singulière. Ne pas confondre nécessité par les causes et existence nécessaire par essence."
    ],
    [
      11,
      "Constitution actuelle de l’esprit",
      "II.10 cor., II.A2–3, II.8 cor., I.21–22, II.A1",
      "L’idée est première parmi les modes de penser ; l’objet doit exister en acte et ne peut être infini. Le corollaire décrit l’esprit comme partie de l’entendement infini et distingue perception partielle et adéquation selon l’étendue des causes comprises.",
      "Le mot partie ne désigne pas un fragment spatial de Dieu. L’esprit n’est pas une collection arbitraire de représentations ; II.13 déterminera l’objet, II.15 la composition."
    ],
    [
      12,
      "Perception des affections de l’objet",
      "II.9 cor., II.11 et cor. ; scolie II.7",
      "Ce qui arrive dans l’objet a une idée en Dieu en tant qu’il a l’idée de cet objet. Si cette dernière constitue l’esprit, celui-ci perçoit cette modification.",
      "Percevoir ne signifie pas connaître distinctement ni avoir une conscience réflexive de chaque processus corporel ; II.24–29 en montrera les limites."
    ],
    [
      13,
      "Le corps comme objet de l’esprit",
      "II.9 cor., II.11 et cor., II.A4–5, I.36",
      "Nous percevons des affections du corps ; l’hypothèse qu’il ne serait pas l’objet de notre esprit contredit II.9 et II.11. Le texte exclut un autre objet par I.36 et A5. Le corollaire affirme l’existence du corps éprouvé ; le scolie relie les aptitudes corporelles et mentales.",
      "La preuve mobilise un axiome d’expérience ; ce n’est pas un raisonnement de type cogito cartésien. Le scolie distingue multiplicité des affections et aptitude à connaître distinctement. Il ne présente pas une neurophysiologie."
    ],
    [
      14,
      "Aptitude à percevoir",
      "II.12, postulats 3 et 6",
      "Le corps peut recevoir et produire de nombreuses modifications. Puisque l’esprit perçoit ce qui arrive dans son corps, cette diversité accroît son aptitude à percevoir.",
      "Aptitude perceptive et adéquation ne sont pas synonymes : II.28 établira pourquoi une multiplicité d’affections peut rester confuse."
    ],
    [
      15,
      "Composition de l’esprit",
      "II.13, postulat 1, II.8 cor., II.7",
      "L’esprit est l’idée d’un corps composé ; les idées des individus qui composent celui-ci entrent dans la composition de cette idée.",
      "Ce n’est ni une somme de consciences indépendantes ni une connaissance explicite de tous les organes (II.24)."
    ],
    [
      16,
      "Affection relationnelle",
      "Axiome 1 après L3 cor., I.A4",
      "Une rencontre dépend de la nature des deux corps. Son idée enveloppe donc ces deux natures ; les corollaires précisent que la perception externe renseigne davantage sur notre état que sur l’objet seul.",
      "Envelopper une nature n’est pas encore l’expliquer adéquatement. II.25 établit cette limite."
    ],
    [
      17,
      "Présence imaginée",
      "II.12, II.16 et cor.1 ; cor. : postulat 5, axiome 2 après L3 cor.",
      "Une modification corporelle peut faire apparaître un objet comme présent jusqu’à une modification incompatible. Le corollaire étend ce mécanisme à un objet absent par les traces corporelles. Le scolie distingue l’idée constituant Pierre et celle de Pierre dans Paul.",
      "Une image n’a pas à reproduire la figure de l’objet. Imaginer n’est pas en soi errer : l’erreur tient au manque de connaissance excluant la présence. La physique des traces est historique."
    ],
    [
      18,
      "Mémoire et associations",
      "II.17 cor. ; simultanéité supposée",
      "Deux rencontres simultanées disposent ensemble le corps ; une disposition ultérieure peut réactualiser l’association. Le scolie distingue l’ordre des affections, propre aux habitudes, et celui de l’entendement, orienté vers les causes.",
      "Les exemples du mot pomum et de la trace du cheval montrent que les associations ne supposent ni ressemblance ni lien causal entre objets représentés. Ce n’est pas une théorie neurologique contemporaine."
    ],
    [
      19,
      "Perception de son propre corps",
      "II.13, II.9, postulat 4, II.7, II.11 cor., II.12, II.6, II.17",
      "Le corps dépend de nombreuses causes qui dépassent ce que comprend son idée humaine seule. Les affections constituent la voie par laquelle l’esprit perçoit son corps et son existence actuelle.",
      "Être l’idée du corps ne signifie pas disposer d’une science exhaustive de celui-ci."
    ],
    [
      20,
      "Idée de l’esprit",
      "II.1, II.3, II.11, II.9, II.7",
      "Puisque l’esprit est un mode de penser, il existe également une idée de celui-ci ; son existence singulière suit l’ordre causal des idées.",
      "La réflexivité relève de la Pensée ; elle ne constitue pas un troisième attribut."
    ],
    [
      21,
      "L’idée de l’idée",
      "II.12–13 ; scolie II.7",
      "La relation de l’esprit à son idée est expliquée par la relation de l’idée à son objet. Le scolie précise que l’esprit et son idée sont la même chose considérée sous la Pensée, et que l’idée de l’idée exprime la forme de l’idée.",
      "Ne pas ajouter une seconde conscience qui observerait la première, ni inférer que toute réflexivité est adéquate. Comparer TRE et II.43."
    ],
    [
      22,
      "Percevoir les idées des affections",
      "II.20 (même démarche), II.12, II.11 cor., II.21",
      "Les idées des affections appartiennent à l’esprit ; leurs idées lui appartiennent également, en tant que l’esprit est lui-même objet de pensée.",
      "Distinguer ce rapport réflexif de l’attention explicite à chaque affection."
    ],
    [
      23,
      "Connaissance de soi par les affections",
      "II.20, II.19, II.11 cor., II.16, II.13, II.22",
      "La connaissance entière de l’esprit dépend de causes que celui-ci seul n’enveloppe pas. Mais les idées de ses affections impliquent la nature de son corps et, réflexivement, une connaissance de lui-même.",
      "La conscience de soi ne garantit pas la transparence à soi. II.29 précisera le caractère partiel de cette connaissance."
    ],
    [
      24,
      "Limite de la connaissance des parties",
      "DI, postulat 1, L4, axiome 1 après L3, II.3, II.9, II.7, II.13, II.11 cor.",
      "Une partie est elle-même un individu dont les causes débordent sa fonction dans le corps humain. Connaître l’union des parties n’est pas connaître intégralement chaque individu composant.",
      "La composition de l’esprit (II.15) et son inadéquation relative aux parties ne se contredisent pas."
    ],
    [
      25,
      "Limite de la perception de l’extérieur",
      "II.16, II.9, II.7",
      "L’affection enveloppe l’objet dans la mesure où celui-ci modifie notre corps. L’individu extérieur possède également une histoire causale indépendante de cette rencontre.",
      "Distinguer la connaissance d’une relation et celle de toutes les causes de ses termes."
    ],
    [
      26,
      "Percevoir par ses affections",
      "II.7, II.13, II.16 et cor. ; cor. II.17 scolie, II.25",
      "Sans modification du corps par un objet, l’esprit n’en perçoit pas l’existence actuelle. Le corollaire applique II.25 à l’imagination.",
      "La médiation corporelle ne fait pas du corps une cause efficiente des idées : II.5–7 reste déterminant."
    ],
    [
      27,
      "Limite de la connaissance du corps propre",
      "II.16, II.25 (même raisonnement)",
      "Une affection exprime une certaine disposition du corps, non l’ensemble de ses possibilités et de ses causes.",
      "L’intensité d’un ressenti n’en garantit pas la connaissance adéquate."
    ],
    [
      28,
      "Conséquences sans prémisses",
      "II.16, postulat 3, II.24–25",
      "L’affection implique corps propre, parties et objet extérieur ; leurs causes complètes excèdent cependant l’idée humaine considérée isolément. L’esprit reçoit ainsi un résultat dont il ne comprend pas entièrement la production.",
      "La confusion n’est pas une absence de contenu. Le scolie étend l’argument à l’idée du corps, à celle de l’esprit et aux idées réflexives."
    ],
    [
      29,
      "Limite de la réflexivité",
      "II.27, II.13, I.A6 ; cor. II.19, II.23, II.25–28",
      "Réfléchir une idée inadéquate ne suffit pas à en faire une science de l’esprit. Le corollaire réunit les trois limites : soi, corps propre et corps extérieurs. Le scolie oppose l’ordre des rencontres à la comparaison intérieure des accords, différences et oppositions.",
      "Intérieur ne désigne pas une substance soustraite aux causes. La possibilité d’une détermination adéquate sera expliquée par les notions communes."
    ],
    [
      30,
      "Durée de notre corps",
      "II.A1, I.21, I.28, II.9 cor., II.11 cor.",
      "La durée dépend d’une chaîne de causes singulières, non de l’essence humaine seule ni de l’attribut pris absolument. L’esprit fini ne comprend pas l’ensemble de cette chaîne.",
      "Ne pas confondre connaissance limitée de la durée et impossibilité de toute prévision pratique."
    ],
    [
      31,
      "Durée des singuliers extérieurs",
      "I.28, II.30 ; cor. I.33 scolie 1, I.29",
      "L’argument de II.30 vaut pour tout singulier. Le corollaire explique la contingence et la corruptibilité relativement à l’ignorance de la durée.",
      "La contingence ne contredit pas la nécessité ontologique ; les sens de possible et contingent seront précisés en IV.D3–4."
    ],
    [
      32,
      "Vérité dans l’ordre divin",
      "II.7 cor., I.A6",
      "Considérées dans l’ordre complet de leurs causes et de leurs objets, les idées leur correspondent ; elles sont vraies.",
      "Ce résultat ne garantit pas la vérité de chaque opinion humaine considérée isolément."
    ],
    [
      33,
      "La fausseté n’est pas une réalité positive",
      "II.32, I.15",
      "Supposer un mode positif constituant la fausseté placerait celui-ci soit en Dieu, contre II.32, soit hors de Dieu, contre I.15.",
      "L’erreur a une réalité comme événement de pensée, mais sa fausseté n’est pas une substance ou une qualité positive ajoutée."
    ],
    [
      34,
      "Vérité de l’idée adéquate",
      "II.11 cor., II.32",
      "Une idée adéquate en nous est donnée en Dieu en tant qu’il constitue notre esprit ; II.32 assure alors sa vérité.",
      "La démonstration dépend de la définition et de la relation établies en II.11 ; elle ne constitue pas un test externe de vérité."
    ],
    [
      35,
      "Privation déterminée de connaissance",
      "II.33 ; scolie II.17",
      "La fausseté ne se réduit ni à une réalité positive ni à une ignorance totale : elle est le manque de connaissance impliqué dans une idée partielle. Le scolie distingue conscience de l’acte et connaissance de ses causes, puis apparence du soleil et connaissance de sa distance.",
      "Connaître la cause d’une apparence peut laisser l’apparence intacte. Les distances historiques de l’exemple ne sont pas des données astronomiques actuelles. Prépare IV.1 et II.48–49."
    ],
    [
      36,
      "Nécessité des idées inadéquates",
      "I.15, II.32, II.7 cor., II.24, II.28, II.6 cor.",
      "Les idées partielles et adéquates sont toutes des modes déterminés. L’inadéquation ne change pas la nécessité causale suivant laquelle une idée procède d’une autre.",
      "Une erreur s’explique par ses causes, sans devenir vraie pour autant. Prépare la méthode génétique des affects de III."
    ],
    [
      37,
      "Le commun ne constitue pas l’essence singulière",
      "II.D2, L2",
      "Si une propriété commune constituait l’essence de B, elle ne pourrait être ni conçue ni donnée sans B. Or elle est également donnée dans d’autres choses. La réciprocité exigée par D2 échoue.",
      "Distinguer ce par quoi plusieurs individus conviennent de ce par quoi chacun est cet individu."
    ],
    [
      38,
      "Adéquation des propriétés communes",
      "II.7 cor., II.16, II.25, II.27, II.12–13, II.11 cor. ; cor. L2",
      "Une propriété identiquement donnée dans la partie et le tout n’est pas mutilée lorsqu’elle est saisie à travers une affection corporelle. L’idée de cette propriété est adéquate en Dieu en tant qu’il constitue notre esprit.",
      "Le résultat porte sur la propriété commune, non sur la connaissance intégrale des corps rencontrés."
    ],
    [
      39,
      "Les propriétés communes à certains corps",
      "II.7 cor., II.16, II.13, II.11 cor.",
      "Une propriété partagée par notre corps et certains corps qui l’affectent, également présente dans les parties et le tout selon les conditions énoncées, peut être connue adéquatement dans l’affection qui l’enveloppe. Le corollaire relie la diversité de ces propriétés communes à l’aptitude de l’esprit.",
      "Ne pas assimiler n’importe quelle ressemblance empirique à une notion commune. La rencontre ne suffit pas à rendre toutes nos idées adéquates. Confrontation future avec Deleuze."
    ],
    [
      40,
      "Enchaînement des idées adéquates",
      "II.11 cor. ; scolies II.17–18, II.29 cor., II.38–39",
      "Ce qui découle d’idées adéquates dans l’esprit s’explique par celui-ci, au sens précis du corollaire de II.11. Le premier scolie distingue la genèse des notions communes et celle des images générales ; le second expose les trois genres de connaissance à travers la proportion numérique.",
      "Les universaux imaginatifs ne sont pas les notions communes de la raison. Le troisième genre vise l’essence des choses, non une impression spontanée de certitude. Voir le dossier séparé."
    ],
    [
      41,
      "Vérité et genres de connaissance",
      "II.40 scolie 2, II.35, II.34",
      "Le premier genre enveloppe les idées partielles et confuses, dont la privation constitue l’erreur ; les deux autres genres sont adéquats et donc vrais.",
      "Le premier genre est la seule source de fausseté, mais il n’en résulte pas que toute perception soit fausse. II.17 scolie reste déterminant."
    ],
    [
      42,
      "Distinguer le vrai et le faux",
      "II.40 scolie 2",
      "La discrimination véritable exige une idée adéquate de ce que signifie connaître, plutôt que la simple succession d’opinions opposées.",
      "On ne doit pas interpréter ce résultat comme un algorithme général de vérification des affirmations empiriques."
    ],
    [
      43,
      "La certitude de l’idée vraie",
      "II.11 cor., II.20, II.34 ; scolie II.21, II.35",
      "L’idée adéquate et son idée réflexive sont adéquates dans le même esprit. La connaissance vraie possède ainsi sa propre intelligibilité. Le scolie refuse le modèle de l’idée comme image inerte et la recherche d’un critère extérieur infini.",
      "Certitude au sens technique de Spinoza n’est pas conviction psychologique ni absence de doute (II.49 scolie). Raccord au TRE : examiner les deux arguments sans les confondre."
    ],
    [
      44,
      "Raison, nécessité et éternité",
      "II.41, I.A6, I.29 ; cor.2 I.16, II.37–38 ; scolie II.17–18",
      "La raison connaît l’ordre nécessaire. Le premier corollaire rapporte la contingence imaginée aux associations temporelles ; le scolie décrit un enfant dont les attentes fluctuent après une rencontre inhabituelle. Le second corollaire rapporte la raison à une forme d’éternité : ses principes ne dépendent pas de la date des événements.",
      "Cette connaissance ne prédit pas chaque événement futur et n’équivaut pas à la connaissance de l’essence singulière par le troisième genre."
    ],
    [
      45,
      "L’infini enveloppé dans l’idée du singulier",
      "II.8 cor., I.15, II.6, I.A4, I.D6",
      "Une idée de singulier actuel implique son essence et son existence. La chose dépend de Dieu sous l’attribut dont elle est un mode ; son idée enveloppe donc le concept de cet attribut. Le scolie distingue existence en Dieu et mesure abstraite de la durée, et relie la force de persévérer à la nécessité divine.",
      "Envelopper l’essence divine n’implique pas connaître intégralement les causes singulières. Prépare III.6–7 ; ne pas anticiper la démonstration du conatus."
    ],
    [
      46,
      "Adéquation de cette connaissance",
      "II.45, II.38",
      "L’argument de II.45 vaut pour la chose prise comme partie ou comme tout ; ce qu’il fait comprendre de la nature divine satisfait la condition de communauté de II.38.",
      "La proposition ne rend pas adéquates toutes les idées singulières prises dans leur intégralité."
    ],
    [
      47,
      "Connaissance humaine de Dieu",
      "II.22–23, II.19, II.16 cor.1, II.17, II.45–46",
      "L’esprit possède des idées par lesquelles il perçoit soi, son corps et les corps extérieurs ; il connaît donc adéquatement l’essence éternelle et infinie enveloppée dans ces idées. Le scolie annonce le troisième genre et explique pourquoi les images attachées aux mots peuvent masquer cette connaissance.",
      "Distinguer la connaissance impliquée dans les idées et sa formulation claire et explicite. Le scolie ne dit pas que tous possèdent une métaphysique élaborée ; ni que toute erreur est exclusivement verbale."
    ],
    [
      48,
      "La volonté n’est pas une faculté absolue",
      "II.11, I.17 cor.2, I.28",
      "L’esprit est un mode déterminé de penser. Ses volitions ont des causes déterminées. Le scolie critique la transformation d’une notion générale en faculté indépendante.",
      "Volonté signifie ici affirmation et négation, non désir. Ne pas supprimer l’activité humaine en contestant le libre arbitre absolu."
    ],
    [
      49,
      "L’affirmation est interne à l’idée",
      "II.48, II.A3, II.D2 ; cor. II.48 scolie",
      "L’exemple géométrique de la somme des angles du triangle établit une réciprocité entre une affirmation et l’idée qui l’enveloppe. Spinoza généralise l’argument aux volitions singulières ; le corollaire identifie volonté et entendement considérés à partir de ces actes singuliers.",
      "Il s’agit du triangle dans le cadre euclidien de l’exemple. La généralisation de cette réciprocité mérite examen. Le long scolie répond à quatre objections et expose quatre usages de la doctrine : voir le panneau séparé."
    ]
  ],
  "phys": [
    [
      "AX1–2",
      "Axiomes initiaux",
      "Mouvement ou repos ; variation de vitesse.",
      "Prémisses historiques de la physique, non théorie moderne complète."
    ],
    [
      "L1",
      "Différenciation modale",
      "I.5, I.8, I.15 scolie : les corps ne se distinguent pas comme substances mais par leurs mouvements.",
      "Ne pas identifier une différence de vitesse instantanée à toute l’identité d’un corps composé."
    ],
    [
      "L2",
      "Communauté",
      "II.D1 et axiomes : tous les corps relèvent de l’Étendue et partagent certaines propriétés de mouvement et repos.",
      "Prépare II.37–39, sans constituer l’essence singulière d’un individu."
    ],
    [
      "L3",
      "Détermination corporelle",
      "II.D1, L1, I.28, II.6, ax.1 : tout changement de mouvement ou repos exige une cause corporelle ; le corollaire expose la persistance d’un état.",
      "La cause n’est pas une décision de l’esprit ; distinguer cette physique de l’inertie contemporaine."
    ],
    [
      "AX après L3.1",
      "Rencontre",
      "L’affection dépend conjointement de la nature du corps affecté et de celui qui l’affecte.",
      "Un même objet peut nous affecter différemment selon notre état. Prépare II.16."
    ],
    [
      "AX après L3.2",
      "Réflexion",
      "Sous la condition d’un obstacle immobile non déplacé, le texte pose l’égalité des angles d’incidence et de réflexion.",
      "Hypothèse physique historique ; sert à la reconstruction de l’imagination en II.17."
    ],
    [
      "DI",
      "Définition de l’individu",
      "Des corps liés par pression ou échange de mouvement selon une relation déterminée composent une unité.",
      "La forme est l’union des corps, non une forme immatérielle surajoutée ; ne pas réduire le rapport à un quotient numérique universel."
    ],
    [
      "AX3",
      "Dureté, mollesse, fluidité",
      "La disposition des surfaces de contact et la mobilité des parties servent à distinguer trois types de corps.",
      "Modèle corpusculaire historique, pas classification physique moderne."
    ],
    [
      "L4",
      "Renouvellement des parties",
      "L1 et DI : le remplacement par autant de parties de même nature conserve la forme si l’union persiste.",
      "Condition précise, pas affirmation que n’importe quel remplacement conserve l’individu."
    ],
    [
      "L5",
      "Changement de grandeur",
      "Même preuve que L4 : des parties peuvent grandir ou diminuer en gardant la proportion de leurs relations.",
      "Croissance n’est pas nécessairement transformation de nature ; la proportion est une condition."
    ],
    [
      "L6",
      "Changement de direction",
      "DI : les directions peuvent changer si la communication selon le même rapport reste possible.",
      "Ne pas confondre mouvement particulier et organisation du tout."
    ],
    [
      "L7",
      "Mouvement du tout",
      "DI : le déplacement ou le repos du composé est compatible avec la conservation des relations internes.",
      "Le scolie étend la composition à des individus d’ordres différents, puis à la Nature corporelle entière. Il reconnaît ne pas développer une physique complète."
    ]
  ],
  "post": [
    [
      "P1",
      "Composition",
      "Le corps humain se compose de nombreux individus eux-mêmes complexes."
    ],
    [
      "P2",
      "Hétérogénéité",
      "Ses composants sont de types fluides, mous et durs dans le modèle retenu."
    ],
    [
      "P3",
      "Affections",
      "Les rencontres peuvent modifier ses composants et le corps entier de nombreuses manières."
    ],
    [
      "P4",
      "Régénération",
      "Sa conservation exige l’apport continu d’autres corps."
    ],
    [
      "P5",
      "Traces",
      "Le modèle explique des modifications durables des surfaces par des mouvements répétés ; prémisse historique de II.17–18, non description neurologique actuelle."
    ],
    [
      "P6",
      "Action",
      "Le corps peut à son tour transformer et disposer de nombreux corps extérieurs."
    ]
  ],
  "labs": [
    [
      "II.5–7 : un cercle, son idée",
      "Distinguer la production du cercle sous l’Étendue et celle de l’idée sous la Pensée. Le scolie II.7 affirme leur identité exprimée différemment ; les relations causales ne traversent pas les attributs. Ne pas remplacer cette thèse par une causalité cerveau-esprit ni par deux mondes synchronisés."
    ],
    [
      "II.10 : dépendance et essence",
      "Si A ne peut exister sans B, B est-il nécessairement une partie de l’essence de A ? D2 exige aussi la réciproque. La substance ne dépend pas de cet individu, ce qui exclut l’identité de leur essence."
    ],
    [
      "II.11–13 : percevoir n’est pas connaître adéquatement",
      "Reconstituer l’ordre : l’esprit est l’idée d’un singulier existant, les affections de son objet sont perçues, puis l’objet est identifié comme corps. Expliquer pourquoi cette perception ne suppose pas une compréhension explicite de tous ses composants."
    ],
    [
      "L4–7 : conserver une forme en changeant",
      "Imaginer un groupe de pièces qui se remplacent, grandissent ou changent de direction. À chaque fois préciser la condition de conservation de leur relation. L’analogie n’est ni une mesure du rapport spinoziste ni une preuve biologique."
    ],
    [
      "AX après L3.1 : une affection relationnelle",
      "Une même tasse paraît chaude à une main froide et moins chaude à une main déjà chaude. Distinguer état des deux corps et relation qui les affecte ; ne pas attribuer toute qualité ressentie exclusivement à l’objet."
    ],
    [
      "P4 : persister n’est pas s’isoler",
      "Reprendre la nécessité de corps extérieurs pour la conservation humaine et la condition de stabilité de L4. Expliquer pourquoi dépendance et identité ne sont pas contradictoires. Raccords futurs : III.6–7, IV.18 et IV.38."
    ],
    [
      "II.16 : une sensation a deux termes",
      "Deux mains, l’une refroidie et l’autre réchauffée, touchent la même eau. Distinguer état de l’eau, état de chaque main et relation de rencontre. La perception est réelle ; elle ne suffit pas à déterminer la température de l’eau."
    ],
    [
      "II.17–18 : imaginer et se souvenir",
      "Un parfum évoque un lieu absent. Séparer présence de la modification actuelle, absence éventuelle du lieu et histoire des associations. Expliquer pourquoi l’image n’est pas à elle seule une erreur."
    ],
    [
      "II.18 : deux enchaînements",
      "Le soldat et le paysan associent différemment la trace d’un cheval. Reconstituer la différence entre ordre de l’habitude et ordre de l’explication causale. Il ne s’agit pas de mépriser la mémoire."
    ],
    [
      "II.19–29 : la réflexivité ne suffit pas",
      "Une personne sent une tension corporelle et sait qu’elle la sent. Quelles causes peut-elle encore ignorer ? Relier II.23, II.27 et II.29. La connaissance de soi n’est pas donnée entièrement par le sentiment de soi."
    ],
    [
      "II.28 : reconstruire les prémisses",
      "Une conséquence peut être connue alors que les causes qui la produisent ne sont pas comprises. Reconstituer la preuve à partir de II.16 et II.24–25, puis comparer avec la détermination intérieure annoncée en II.29 scolie."
    ],
    [
      "II.35 : le soleil et l’erreur",
      "Même après avoir appris la distance du soleil, l’apparence de proximité demeure. Distinguer l’affection présente, le jugement sur la distance et la connaissance de la cause de l’apparence. Raccord à IV.1 : une idée vraie ne supprime pas automatiquement le contenu positif d’une idée inadéquate."
    ],
    [
      "II.37–39 : généralité ou communauté réelle ?",
      "Comparer une catégorie obtenue en négligeant des différences et une propriété effectivement identique dans la partie et le tout. Expliquer pourquoi la première ne suffit pas à établir l’adéquation, et pourquoi la seconde ne définit pas l’essence du singulier."
    ],
    [
      "II.40 scolie 2 : même résultat, trois connaissances",
      "Trouver le quatrième proportionnel de 1, 2, 3. Distinguer une recette mémorisée (ou vérifiée par répétition), la démonstration de la propriété commune des proportions, et la saisie directe du rapport dans cet exemple. Le résultat 6 est identique ; les voies de connaissance diffèrent. L’analogie numérique n’épuise pas la science intuitive de l’essence."
    ],
    [
      "II.43 : conviction ou certitude ?",
      "Une personne adhère sans hésitation à une opinion qu’elle ne peut expliquer. Comparer avec une démonstration dont elle comprend les raisons. La certitude spinoziste ne se mesure pas par l’intensité du sentiment d’être certain."
    ],
    [
      "II.44 : l’attente et ses causes",
      "L’enfant attend une rencontre familière ; une rencontre différente fait fluctuer cette attente. Distinguer mémoire, imagination du temps et connaissance de la nécessité. Ne pas confondre nécessité des choses et prévisibilité pour nous."
    ],
    [
      "II.45–47 : comprendre une dépendance",
      "Une idée peut impliquer la nature de l’attribut sans que la totalité de son objet soit adéquatement connue. Refaire le trajet II.45 → II.46 → II.47 ; comparer la limite des idées d’affections établie en II.28."
    ],
    [
      "II.49 : suspendre son jugement",
      "L’imagination du cheval ailé peut être accompagnée d’une idée qui exclut sa présence ou révèle l’inadéquation de la perception. Reconstituer la réponse de Spinoza : la suspension résulte d’une autre détermination cognitive, non d’une faculté absolue. Distinguer cette analyse de la question du désir."
    ]
  ],
  "stages": [
    [
      "Rencontre",
      "II.16",
      "Modification impliquant deux corps."
    ],
    [
      "Image",
      "II.17",
      "Présentation de l’objet par l’affection actuelle."
    ],
    [
      "Mémoire",
      "II.18",
      "Association issue de l’histoire corporelle."
    ],
    [
      "Inadéquation",
      "II.24–29",
      "Connaissance partielle de soi, du corps et de l’extérieur."
    ],
    [
      "Erreur",
      "II.32–36",
      "Privation de connaissance au sein d’une idée réelle."
    ]
  ],
  "kinds": [
    [
      "Premier genre",
      "Expérience non ordonnée et signes",
      "Recette retenue ou répétition de cas",
      "Idées partielles ; possibilité d’erreur"
    ],
    [
      "Deuxième genre",
      "Notions communes et propriétés adéquates",
      "Démonstration de la proportion",
      "Adéquation ; nécessité"
    ],
    [
      "Troisième genre",
      "Idée adéquate de l’essence formelle des attributs → essence des choses",
      "Saisie immédiate du rapport 1:2 et 3:6",
      "Adéquation de l’essence ; portée approfondie en V"
    ]
  ],
  "objections": [
    [
      "1",
      "La volonté serait plus étendue que l’entendement",
      "Elle dépasse les seules idées claires, non toute conception ; la notion générale de volonté n’est pas une puissance infinie distincte."
    ],
    [
      "2",
      "Nous pourrions suspendre librement l’assentiment",
      "Suspendre signifie percevoir l’inadéquation ou rencontrer une idée contraire. Le cheval ailé et le rêve servent à examiner cette détermination."
    ],
    [
      "3",
      "Toutes les affirmations exigeraient la même puissance",
      "Le caractère abstrait commun ne rend pas les affirmations singulières identiques ; elles diffèrent comme les idées auxquelles elles appartiennent."
    ],
    [
      "4",
      "Un équilibre parfait des motifs exigerait un choix sans cause",
      "Spinoza accepte la conséquence de l’hypothèse d’équilibre sans autre détermination. C’est une expérience de pensée, non une description empirique ordinaire de la décision."
    ]
  ],
  "uses": [
    [
      "Connaissance",
      "Comprendre notre activité comme expression de la Nature ; distinguer vertu et récompense extérieure."
    ],
    [
      "Fortune",
      "Comprendre les limites de notre puissance à l’égard des causes extérieures."
    ],
    [
      "Relations sociales",
      "Éviter de transformer l’explication des conduites en haine ou mépris ; aider selon les circonstances et la raison."
    ],
    [
      "Politique",
      "Organiser les institutions pour rendre possible une conduite libre plutôt que servile ; raccord explicite au TTP XX à examiner."
    ]
  ]
};
  function spinozaEthicsSecondPanel(){
    const d=spinozaEthicsSecond;
    const source='https://fr.wikisource.org/wiki/%C3%89thique_(Appuhn,_1913)/Deuxi%C3%A8me_partie_:_De_la_nature_et_de_l%E2%80%99origine_de_l%E2%80%99%C3%A2me';
    const table=(label,heads,rows,attr)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr '+attr+'="'+safe(r[0])+'"><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const groups=[[1,4,'Pensée et étendue'],[5,10,'Ordre et causalité'],[11,13,'Constitution de l’esprit']];
    const later=[[14,18,'Perception, imagination et mémoire'],[19,23,'Corps propre et réflexivité'],[24,29,'Limites de la connaissance'],[30,36,'Durée, vérité et erreur'],[37,40,'Notions communes'],[41,47,'Vérité, nécessité et connaissance de Dieu'],[48,49,'Volonté et affirmation']];
    const renderGroups=groups=>groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-ii-group><summary>II.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+d.props.slice(a-1,b).map(([n,t,p,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-ii-prop="'+n+'"><summary>II.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis :</b> '+safe(p)+'</p><p><b>Reconstruction :</b> '+safe(r)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('');
    return '<div data-a1-spinoza-ethics-second><h4>Partie II · connaître un individu dans la Nature</h4><p>Le préambule sélectionne les conséquences de I.16 utiles à la compréhension de l’esprit humain et de sa béatitude. <a href="'+source+'" target="_blank" rel="noopener noreferrer">Appuhn 1913, partie II</a>. Les reconstructions Atlas distinguent les causes, la compréhension et l’expérience invoquée.</p>'+table('Carte de II',['Passage','Problème','État'],d.blocks,'data-a1-spinoza-ethics-ii-block')+'<details class="a1kant-extra" data-a1-spinoza-ethics-ii-premises><summary>Prémisses · 7 définitions et 5 axiomes</summary><div class="bodytext">'+table('Définitions de II',['Repère','Notion','Comprendre','Distinction'],d.defs,'data-a1-spinoza-ethics-ii-def')+table('Axiomes de II',['Repère','Notion','Fonction'],d.axioms,'data-a1-spinoza-ethics-ii-axiom')+'</div></details><h4>Assimiler · II.1–13</h4>'+renderGroups(groups)+'<details class="a1kant-extra" data-a1-spinoza-ethics-ii-proof><summary>Recomposer · les dépendances</summary><div class="bodytext">'+table('Dépendances principales de II',['Proposition','Appuis','Résultat'],d.props.map(([n,t,p])=>['II.'+n,p,t]),'data-a1-spinoza-ethics-ii-dependency')+'</div></details><h4>Physique après II.13 · composition des individus</h4><p>Les relations constitutives ne sont pas une deuxième substance ; les lemmes examinent leur conservation sous certaines transformations. Le modèle physique est historique. Les codes AX, DI, L et P sont des repères éditoriaux.</p><details class="a1kant-extra" data-a1-spinoza-ethics-ii-physics><summary>Axiomes, définition de l’individu et sept lemmes</summary><div class="bodytext">'+d.phys.map(([n,t,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-ii-physics-unit="'+safe(n)+'"><summary>'+safe(n)+' · '+safe(t)+'</summary><div class="bodytext"><p>'+safe(r)+'</p><p><b>Limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ethics-ii-postulates><summary>Six postulats sur le corps humain</summary><div class="bodytext">'+table('Postulats',['Repère','Notion','Fonction'],d.post,'data-a1-spinoza-ethics-ii-postulate')+'</div></details><h4>Assimiler · II.14–49</h4>'+renderGroups(later)+'<h4>Relier · de la rencontre à l’erreur</h4>'+table('Cinq distinctions à conserver',['Moment','Passage','Fonction'],d.stages,'data-a1-spinoza-ethics-ii-stage')+'<h4>Relier · les trois genres de connaissance</h4>'+table('Trois genres (II.40 scolie 2)',['Genre','Origine','Exemple numérique','Statut'],d.kinds,'data-a1-spinoza-ethics-ii-kind')+'<p>Le quatrième proportionnel de 1, 2, 3 est 6 dans tous les cas. La voie de connaissance, non le résultat numérique, distingue les genres. L’exemple ne réduit pas la science intuitive à un calcul rapide ; le rapport à l’essence singulière sera repris en V.</p><details class="a1kant-extra" data-a1-spinoza-ethics-ii-final-scholium><summary>II.49 scolie · quatre objections et quatre usages</summary><div class="bodytext"><p>Le scolie distingue idée, image et mot ; certitude positive et simple absence de doute ; volonté et désir. Les objections sont reconstruites avant les réponses. Les usages pratiques annoncent III–V, sans remplacer leurs démonstrations.</p>'+table('Quatre objections',['Repère','Objection','Réponse'],d.objections,'data-a1-spinoza-ethics-ii-objection')+table('Quatre usages',['Domaine','Conséquence'],d.uses,'data-a1-spinoza-ethics-ii-use')+'</div></details><h4>Ateliers</h4>'+d.labs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ethics-ii-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Lecture par séquences du préambule, des prémisses, de II.1–49 et de la physique jusqu’aux postulats. La collation latine, les notes et la confrontation à Deleuze restent à traiter. Les exemples pédagogiques ne sont pas des preuves supplémentaires.</p></div>';
  }
  const spinozaEthicsThird={
  "blocks": [
    [
      "Préface et prémisses",
      "Naturaliser les affects ; définir la causalité",
      "Étudiées"
    ],
    [
      "III.1–3",
      "Activité et passivité",
      "Annotées"
    ],
    [
      "III.4–11",
      "Conatus, désir et variations de puissance",
      "Annotées"
    ],
    [
      "III.12–20",
      "Imagination et associations affectives",
      "Annotées"
    ],
    [
      "III.21–34",
      "Affects interhumains, imitation et réciprocité",
      "Annotées"
    ],
    [
      "III.35–47",
      "Rivalités, amour, haine et leurs transformations",
      "Annotées"
    ],
    [
      "III.48–57",
      "Diversité des causes, singularité des affects",
      "Annotées"
    ],
    [
      "III.58–59",
      "Joies et désirs actifs, force d’âme",
      "Annotées"
    ],
    [
      "Définitions finales",
      "48 définitions et définition générale",
      "Annotées"
    ]
  ],
  "preface": [
    [
      "Le problème",
      "Traiter l’humain comme une exception à la Nature transforme trop vite son impuissance en faute. Spinoza refuse cette exception."
    ],
    [
      "L’interlocuteur",
      "Descartes a cherché les causes des passions, mais Spinoza conteste le pouvoir absolu qu’il attribue à l’esprit. La confrontation sera reprise dans la préface de V."
    ],
    [
      "La méthode",
      "Comprendre les lois et les causes des affects, y compris les plus pénibles, selon la même méthode que les autres phénomènes naturels. Comprendre n’est pas approuver ni s’interdire d’agir."
    ]
  ],
  "defs": [
    [
      "D1",
      "Cause adéquate / partielle",
      "Une cause est adéquate si son effet se comprend clairement par elle seule ; sinon elle n’en est qu’une cause partielle.",
      "Critère explicatif, non indépendance absolue de la Nature."
    ],
    [
      "D2",
      "Action / passion",
      "Nous agissons lorsque notre nature explique adéquatement un effet en nous ou hors de nous ; nous pâtissons lorsque nous n’en sommes qu’une cause partielle.",
      "Action ne signifie pas simplement mouvement, passion ne signifie pas immobilité ni tristesse."
    ],
    [
      "D3",
      "Affect (affectus)",
      "Modification corporelle qui favorise ou contrarie la puissance d’agir, et simultanément son idée. Elle est action si nous en sommes cause adéquate, passion sinon.",
      "Appuhn traduit affectus par affection ; distinguer ici affect et affection corporelle (affectio). Ce sont des distinctions de lecture, pas une règle universelle de traduction."
    ]
  ],
  "post": [
    [
      "P1",
      "Variations de puissance",
      "Les affections peuvent accroître, réduire ou ne pas modifier la puissance d’agir. Appui : II postulat 1, lemmes 5 et 7."
    ],
    [
      "P2",
      "Persistance des traces",
      "Un corps peut changer tout en conservant certaines traces de rencontres et images. Appui : II postulat 5 et II.17 scolie. Le modèle physique des traces est historique."
    ]
  ],
  "props": [
    [
      1,
      "Adéquation, activité et passivité",
      "II.40 sc.2, II.11 cor., I.36, II.9, III.D1–2",
      "Si l’effet d’une idée s’explique par Dieu en tant qu’il constitue cet esprit, celui-ci en est cause adéquate. Si l’explication requiert également les idées d’autres choses, il n’en est que cause partielle. Le corollaire lie l’activité aux idées adéquates.",
      "Un même individu peut agir sous un rapport et pâtir sous un autre. La cause adéquate n’est pas une cause de soi."
    ],
    [
      2,
      "Pas de causalité entre corps et esprit",
      "II.6, II.D1, II.11 ; scolie II.7, II.12, II.49",
      "Chaque attribut possède son ordre causal. Le scolie examine le sommeil, le somnambulisme, les arts, la parole, la mémoire et le rêve pour contester le commandement absolu de l’esprit sur le corps. Décret et détermination corporelle expriment une même réalité sous deux attributs.",
      "Les exemples empiriques contestent une prétention de savoir ; ils ne sont pas une preuve neuroscientifique. La thèse n’inverse pas la hiérarchie en donnant au corps un pouvoir causal sur l’esprit."
    ],
    [
      3,
      "Origine des actions et des passions",
      "II.11, II.13, II.15, II.38 cor., II.29 cor., III.1",
      "L’idée du corps est composée d’idées adéquates et inadéquates. Les effets qui s’expliquent par les premières constituent des actions ; ceux dont l’esprit n’est que cause partielle constituent des passions. Le scolie rapporte la passivité à la finitude et à la dépendance envers les autres parties de la Nature.",
      "Ne pas confondre passion et erreur morale. L’adéquation est une condition d’activité, pas un privilège psychologique."
    ],
    [
      4,
      "Destruction et cause extérieure",
      "Définition de la chose (argument direct)",
      "La définition affirme l’essence de la chose ; la négation de cette essence ne peut donc être déduite de celle-ci considérée seule.",
      "L’argument porte sur la chose en tant que telle. Les conflits entre parties d’un composé exigent une analyse de leurs rapports ; le texte n’autorise pas à nier les processus d’autodestruction observables. Voir IV.20 scolie."
    ],
    [
      5,
      "Contrariété",
      "III.4",
      "Deux natures sont contraires sous le rapport où l’une peut détruire l’autre : leur union sous ce rapport constituerait un principe de destruction interne, exclu par III.4.",
      "Contrariété relative à un rapport déterminé, non impossibilité de toute coexistence ou tension affective. III.17 abordera la fluctuation."
    ],
    [
      6,
      "Persévérer dans l’être",
      "I.25 cor., I.34, III.4–5",
      "Chaque mode exprime une puissance déterminée de la Nature. Puisque rien ne nie son essence considérée seule, il s’oppose à ce qui détruirait son existence, autant que sa puissance le permet.",
      "Le conatus n’est ni un instinct exclusivement biologique, ni un dessein conscient, ni une garantie de survie. La transition de III.4–5 à l’effort positif mérite examen."
    ],
    [
      7,
      "Conatus et essence actuelle",
      "I.36, I.29, III.6",
      "Les effets suivent de la nature déterminée de la chose ; sa puissance effective, exercée seule ou avec d’autres, n’est pas une faculté ajoutée à cette essence : elle est son effort même de persévérer.",
      "Essence actuelle ne veut pas dire inventaire immobile de propriétés. Le rapprochement avec la puissance chez Deleuze reste à collationner."
    ],
    [
      8,
      "Durée indéfinie de l’effort",
      "III.4",
      "Si l’effort contenait en lui-même un terme de durée, la chose porterait dans sa propre puissance sa destruction nécessaire. Le terme dépend donc de causes extérieures.",
      "Indéfini n’est ni éternel ni immortel. La durée effective reste finie ou limitée par les rencontres."
    ],
    [
      9,
      "Conscience de l’effort et désir",
      "III.3, III.7–8, II.23",
      "L’esprit persévère à travers ses idées adéquates aussi bien qu’inadéquates. La perception réflexive des affections implique la conscience de cet effort. Le scolie distingue volonté, appétit et désir, puis explique le jugement de bonté à partir de l’appétit.",
      "La conscience de l’appétit ne garantit pas la connaissance des causes. La définition finale du désir précisera que la conscience ne crée pas une différence réelle d’essence ; la volonté de III.9 n’est pas exactement celle de II.48–49."
    ],
    [
      10,
      "Affirmation de l’existence du corps",
      "III.5, II.9 cor., II.11–13, III.7",
      "L’esprit est l’idée du corps existant ; son effort affirme cette existence. Une détermination qui l’exclut est contraire à cet effort. III.11 scolie précise cette opposition par les causes de la cessation de l’affirmation.",
      "Ne pas lire la proposition comme une impossibilité d’imaginer sa mort ou d’avoir des pensées destructrices. Le statut technique de l’idée contraire, l’interaction des causes et IV.20 scolie demandent un examen distinct."
    ],
    [
      11,
      "Variation de puissance et affects primitifs",
      "II.7 ou II.14 ; scolie III.9–10, II.8 cor., II.17–18, III.4, II.6",
      "Les modifications qui changent la puissance corporelle ont leur expression mentale correspondante. Le scolie rapporte joie et tristesse aux transitions vers davantage ou moins de perfection, et distingue les variations locales et globales. Il annonce le désir, la joie et la tristesse comme affects primitifs.",
      "Joie et tristesse désignent des passages, non des quantités mesurées de bonheur. Une joie peut être passive (III.58 distinguera la joie active). La variation locale peut contrarier le tout ; voir IV.42–43."
    ],
    [
      12,
      "L’imagination suit le conatus",
      "II.17 et sc., II.7, III.P1, III.11, III.6 ou 9",
      "L’image d’une rencontre favorable enveloppe une disposition corporelle favorable ; le conatus tend à maintenir cette disposition et son expression imaginative.",
      "Tendance, non décision de penser positivement."
    ],
    [
      13,
      "Amour et haine",
      "III.12, II.17, III.9 ; sc. III.11",
      "L’image pénible demeure tant qu’une autre ne l’exclut pas ; le conatus tend vers cette dernière. Le scolie définit amour et haine par la joie et la tristesse rapportées à une cause extérieure.",
      "Cause imaginée et cause adéquatement connue sont distinctes."
    ],
    [
      14,
      "Association des affects",
      "II.18, II.16 cor.2, III.D3",
      "Deux modifications concomitantes laissent un enchaînement dans notre disposition corporelle. Le retour de l’une réactive l’autre : une mélodie liée à un moment heureux l’illustre.",
      "Les traces corporelles et leurs idées ne se causent pas mutuellement."
    ],
    [
      15,
      "Cause par accident",
      "III.P1, III.14, III.11 sc., III.12–13",
      "Un détail neutre rencontré avec un événement affectivement intense peut réactiver cette variation. On peut aimer ce détail sans qu’il ait produit la joie initiale.",
      "Distinguer cause efficiente initiale et cause accidentelle ; le scolie récuse les qualités occultes."
    ],
    [
      16,
      "Transfert par ressemblance",
      "III.14, III.15 et cor.",
      "Un nouvel objet évoquant un trait associé à une rencontre ancienne réactive l’affect de celle-ci. Une voix rappelant un ami peut nous disposer favorablement.",
      "Ressemblance imaginée, non identité de nature démontrée."
    ],
    [
      17,
      "Fluctuation de l’âme",
      "III.13 sc., III.16 ; sc. II.44, II.P1 et axiome après lemme 3",
      "Une chose peut nous attrister directement tout en rappelant une joie. Le scolie élargit la preuve : un corps composé peut recevoir d’une même cause plusieurs modifications contraires.",
      "L’égalité des affects appartient à l’hypothèse démonstrative, non à tous les conflits affectifs."
    ],
    [
      18,
      "Le temps imaginé ; espoir et crainte",
      "II.17 et cor., II.44 sc., II.16 cor.2",
      "L’image d’un événement passé ou futur peut disposer actuellement le corps comme celle d’une chose présente ; des images concurrentes rendent l’affect instable. Les scolies distinguent espoir et crainte sous une issue douteuse, sécurité et désespoir sans doute, épanouissement et resserrement de conscience pour une issue passée.",
      "Comparer l’image isolée et la situation réelle. Certitude imaginative ne signifie pas adéquation."
    ],
    [
      19,
      "Conservation de l’objet aimé",
      "III.12, III.13 sc., II.17, III.11 sc.",
      "L’existence imaginée de l’objet aimé soutient l’effort par lequel nous le maintenons présent ; sa disparition imaginée contrarie cet effort.",
      "Le jugement sur la situation de l’objet peut être erroné."
    ],
    [
      20,
      "Disparition de l’objet haï",
      "III.13 et sc., III.11 sc.",
      "Imaginer l’éloignement de ce qui nous contrarie soutient l’effort engagé contre cette image, ce qui explique la joie.",
      "Cette joie ne prouve ni l’utilité rationnelle de la haine ni la légitimité de nuire ; IV.45."
    ],
    [
      21,
      "Participation au sort de l’être aimé",
      "III.19, III.11 sc.",
      "Imaginer la joie de l’être aimé soutient sa présence et notre effort ; sa tristesse les contrarie. La variation de l’aimant suit alors celle imaginée chez l’aimé.",
      "Hypothèse d’amour préalable ; III.27 traite un autre cas."
    ],
    [
      22,
      "Faveur et indignation",
      "III.21, III.13 sc.",
      "Si un tiers est imaginé comme cause de la joie de l’aimé, notre joie lui est rapportée ; inversement pour la tristesse. Le scolie nomme commisération, faveur et indignation et annonce leur extension aux semblables.",
      "L’attribution de la cause peut être inadéquate ; indignation et justice ne sont pas synonymes."
    ],
    [
      23,
      "Joie devant le mal de l’objet haï",
      "III.20, III.11 sc. ; sc. annonce III.27",
      "Le mal imaginé de l’objet haï peut sembler diminuer l’obstacle à notre effort ; son bien peut le renforcer. Le scolie envisage le conflit avec la tristesse imitée si l’objet nous ressemble.",
      "La preuve isole l’effet de la haine, non un plaisir pur."
    ],
    [
      24,
      "Alliance affective et envie",
      "III.23, III.22 (méthode), III.13 sc.",
      "Celui qui favorise l’objet haï devient objet de haine ; celui qui le contrarie peut être aimé. Le scolie situe l’envie dans cette orientation hostile au bien d’autrui.",
      "Ne pas confondre envie et désir de tout bien possédé par autrui."
    ],
    [
      25,
      "Affirmation favorable de soi et de l’aimé",
      "III.21, III.12–13, II.17 et cor.",
      "Puisque l’état heureux de l’aimé nous affecte favorablement, notre imagination tend à retenir les traits qui le valorisent, et de même à notre propre sujet.",
      "Une affirmation affectivement soutenue ne constitue pas un critère de vérité. Raccord II.49."
    ],
    [
      26,
      "Dévalorisation du haï ; orgueil",
      "III.23, III.25 (analogie)",
      "La haine favorise les images du mal de son objet et écarte celles de son bien. Le scolie différencie orgueil, surestime et mésestime.",
      "Ne pas assimiler toute joie de soi à l’orgueil : III.53, IV.52."
    ],
    [
      27,
      "Imitation des affects",
      "II.17 sc., II.16, III.23 ; cor. III.22, III.13",
      "L’image du corps d’un semblable enveloppe une disposition de notre propre corps. Sans affect antérieur envers lui, la variation imaginée se répercute en nous. Le désir imité constitue l’émulation ; la tristesse imitée, la commisération. Les corollaires déduisent faveur ou haine envers un tiers, l’impossibilité de haïr le malheureux à cause de cette seule tristesse, et l’effort pour le secourir (bienveillance).",
      "Ressemblance et absence d’affect préalable sont des conditions ; la haine peut contrarier l’imitation. Ce n’est pas une théorie neuroscientifique."
    ],
    [
      28,
      "De l’imagination à l’effort pratique",
      "III.12–13, II.17, II.7 cor., II.11 cor., III.9 sc., III.20",
      "La tendance imaginative à maintenir ce qui réjouit correspond à un effort corporel pour le faire exister ; la joie imaginée à l’écartement du pénible soutient l’effort pour l’écarter.",
      "La parité des expressions exclut un commandement mental du corps. Effort ne garantit ni succès ni utilité réelle."
    ],
    [
      29,
      "Recherche de l’approbation",
      "III.27, III.13 sc., III.28",
      "Les préférences imaginées des semblables réorientent nos efforts. Le scolie distingue ambition et humanité dans la recherche de plaire, puis louange et blâme.",
      "L’ambition a un sens technique plus large que la réussite professionnelle."
    ],
    [
      30,
      "Gloire, honte et rapport à soi",
      "III.27, II.17 et 23 ; sc. III.13, III.25",
      "En imaginant avoir réjoui ou attristé autrui, nous éprouvons l’affect correspondant et nous en attribuons la cause. Le scolie distingue gloire et honte liées à la louange ou au blâme, contentement de soi et repentir dans d’autres cas.",
      "Le sentiment de soi peut dépendre d’un public imaginaire. Se croire cause ne garantit pas une causalité adéquate."
    ],
    [
      31,
      "Renforcement social et conflit des goûts",
      "III.27, III.17 sc. ; cor. III.28",
      "L’accord d’autrui ajoute une cause à notre préférence ; le désaccord peut introduire une orientation contraire. Le corollaire étend cet effort aux préférences d’autrui ; le scolie montre comment des ambitions réciproques deviennent obstacles.",
      "La communauté de goûts n’équivaut pas à l’accord rationnel de IV.35."
    ],
    [
      32,
      "Rivalité pour un bien exclusif",
      "III.27 et cor.1, III.28",
      "La joie imaginée du semblable fait désirer son objet. Si sa possession exclut la nôtre, elle est imaginée comme obstacle. Le scolie rapproche les racines de la commisération, de l’envie et de l’ambition, et invoque l’enfance.",
      "L’exclusivité est décisive. L’exemple historique n’est pas une loi développementale validée."
    ],
    [
      33,
      "Recherche de réciprocité amoureuse",
      "III.12, III.29, III.13 sc.",
      "Aimer un semblable conduit à chercher sa joie et à souhaiter que cette joie soit rapportée à nous : autrement dit, à être aimé en retour.",
      "Tendance du conatus affectivement déterminé, non droit à la réciprocité."
    ],
    [
      34,
      "Gloire et amour reçu",
      "III.33, III.13 sc., III.11 et sc., III.30",
      "Plus nous imaginons que l’être aimé se réjouit grâce à nous, plus l’effort de réciprocité est soutenu, et plus nous nous considérons avec joie. Ce lien prépare III.35.",
      "La grandeur de l’affect imaginé n’est pas une mesure de la relation effective ni de la valeur personnelle."
    ],
    [
      35,
      "Jalousie : amour, haine et envie",
      "III.34, 28, 31, 11 sc., 13 sc., 15 cor., 23",
      "L’image d’un tiers bénéficiant d’un lien auparavant imaginé exclusif contrarie l’effort de réciprocité ; l’aimé et le tiers deviennent causes imaginées de tristesse. Le scolie relie la jalousie à la fluctuation et à l’envie.",
      "L’exclusivité est une hypothèse, non un droit. Les exemples sexuels historiques ne sont pas des prescriptions."
    ],
    [
      36,
      "Retrouver les circonstances d’une joie",
      "III.15, 28 ; cor. III.19",
      "Les circonstances associées à une joie deviennent elles-mêmes objets de désir. Leur absence contrarie l’attente : le souhait frustré apparaît.",
      "Une répétition matérielle des circonstances ne garantit pas la répétition de l’affect : III.51."
    ],
    [
      37,
      "Force du désir issu d’un affect",
      "III.11 sc., 7, 5, 9 sc., 13 sc.",
      "Plus la tristesse contrarie l’effort, plus l’effort opposé tend à l’écarter ; plus la joie le seconde, plus l’effort tend à la conserver. Amour et haine suivent cette relation.",
      "Il ne s’agit pas d’une mesure numérique ni d’une garantie de succès ; IV.5–7 précisera le rapport des forces."
    ],
    [
      38,
      "De l’amour à la haine",
      "III.13 sc., 28, 21, 37, 33, 23, 11 sc.",
      "Si l’amour est entièrement aboli, l’obstacle nouveau contrarie aussi les appétits que l’attachement avait formés ; à motif égal, la haine est donc accrue.",
      "La disparition complète de l’amour et l’égalité du motif sont des conditions importantes."
    ],
    [
      39,
      "Conflit des motifs affectifs",
      "III.13 sc., 28, 37 ; sc. III.9",
      "La haine tend à écarter sa cause ; l’anticipation d’un mal plus grand peut contrarier cet effort. Le scolie distingue la peur, la pudeur et la consternation et rapporte les évaluations au désir.",
      "L’abstention par crainte n’est pas identique à l’action rationnelle. La définition du bien ici est provisoire : IV.D1."
    ],
    [
      40,
      "Réciprocité de la haine",
      "III.27, 13 sc. ; sc. III.30, 25, 39 ; cor. III.26",
      "Se croire haï sans s’attribuer de raison de l’être entraîne une tristesse rapportée à l’autre. Les corollaires traitent le conflit avec l’amour préalable et l’effort de rendre un mal reçu.",
      "La haine est imaginée ; si l’on s’attribue une cause juste, le scolie introduit la honte. Colère et vengeance sont des désirs dérivés."
    ],
    [
      41,
      "Réciprocité de l’amour",
      "III.40 par analogie, 15 cor., 16 ; sc. III.30, 25, 39",
      "Se croire aimé sans s’en attribuer la cause conduit à aimer en retour ; le scolie distingue gratitude et gloire. Si une haine préalable subsiste, les deux affects entrent en conflit.",
      "Ni la gratitude ni la résolution du conflit ne sont garanties ; le scolie envisage la cruauté si la haine prévaut."
    ],
    [
      42,
      "Bienfait et attente déçue",
      "III.33, 34, 30 sc., 12, 19",
      "Une action bienfaisante issue de l’amour ou de l’espoir de gloire est liée à une attente ; la réponse imaginée ingrate exclut cette attente et engendre la tristesse.",
      "La générosité rationnelle de III.59 ne se déduit pas de cette attente de retour."
    ],
    [
      43,
      "Renforcement ou interruption de la haine",
      "III.40, 30, 29, 41, 37, 26",
      "Une haine réciproque ajoute une nouvelle cause de haine ; l’amour reçu peut susciter un effort opposé. Celui-ci n’éteint la haine que s’il l’emporte.",
      "Possibilité conditionnelle, non devoir de rester auprès de quelqu’un qui nuit ; IV.46."
    ],
    [
      44,
      "De la haine à l’amour",
      "III.38 (analogie), 13 sc., 37 ; sc. III.6",
      "Si l’amour vainc entièrement la haine, sa joie s’ajoute à celle de la suppression d’une contrariété antérieure.",
      "Le scolie récuse la recherche volontaire de la tristesse en vue d’une compensation future."
    ],
    [
      45,
      "Propagation de la haine par attachement",
      "III.40, 21, 13 sc.",
      "Imaginer l’être aimé haï par un semblable conduit à imaginer la tristesse de l’aimé et à la rapporter au tiers.",
      "Distinguer ce mécanisme d’une évaluation argumentée du conflit."
    ],
    [
      46,
      "Généralisation affective à un groupe",
      "III.16",
      "Lorsqu’une rencontre est représentée sous un nom collectif, l’affect associé peut être transféré à d’autres personnes classées sous ce nom.",
      "Spinoza explique le préjugé, il ne justifie aucune généralisation sur un groupe. La catégorie imaginée n’est pas une essence commune."
    ],
    [
      47,
      "Une joie mêlée de tristesse",
      "III.27 ; sc. II.17 cor.",
      "La joie devant la disparition d’un objet haï peut coexister avec l’affect lié à sa ressemblance ou avec la tristesse ravivée par son souvenir. Le scolie explique aussi le soulagement renouvelé d’un péril passé.",
      "La preuve par imitation suppose un semblable ; le scolie propose un autre chemin par la mémoire."
    ],
    [
      48,
      "Redistribuer l’attribution causale",
      "III.13 sc.",
      "Rapporter la variation de puissance à une autre cause réduit ou supprime l’amour ou la haine envers la personne initialement désignée, selon la part qui lui demeure attribuée.",
      "Modifier l’attribution ne signifie pas automatiquement acquérir une idée adéquate ni supprimer toute tristesse."
    ],
    [
      49,
      "Liberté imaginée et intensité de l’affect",
      "I.D7, III.48, 13 sc. ; sc. III.27, 34, 40, 43",
      "Imaginer une cause libre la fait apparaître isolée des autres ; la totalité de la variation lui est alors attribuée. Imaginer sa nécessité distribue l’attribution entre plusieurs causes.",
      "À motif égal. Comprendre la nécessité ne revient pas à nier les conséquences d’un acte ou les protections nécessaires."
    ],
    [
      50,
      "Présages et superstition",
      "III.15, 18 sc.2, 28, 25",
      "Des associations accidentelles deviennent signes espérés ou redoutés ; l’effort pour les rechercher ou les écarter renforce la crédulité sélective.",
      "Un signe affectivement convaincant n’est pas une preuve. Raccord au préambule du TTP."
    ],
    [
      51,
      "Variabilité des affects",
      "II.P3 et axiome après lemme 3 ; sc. III.39, 28, 49",
      "L’effet d’une rencontre dépend aussi de la disposition du corps rencontré : même objet, individus différents ou moments différents, effets différents. Le scolie relie la variabilité aux jugements et au repentir.",
      "Ni relativisme intégral ni typologie figée de personnalités ; IV distinguera l’utile rationnel."
    ],
    [
      52,
      "Étonnement et mépris",
      "II.18 et sc. ; sc. III.15, 27, 12",
      "Une image sans association disponible retient l’attention ; au contraire, le mépris oriente l’attention vers ce qui manque à l’objet. Les combinaisons avec amour et peur multiplient les noms.",
      "L’étonnement n’est pas un quatrième affect primitif ; voir explication de la définition IV des affects."
    ],
    [
      53,
      "Joie de considérer sa puissance",
      "II.19, 23, III.11 sc. ; cor. III.29 sc., 27",
      "La considération de soi et de sa capacité d’agir enveloppe une joie ; l’approbation imaginée peut la renforcer.",
      "Distinguer la représentation de soi et la connaissance adéquate ; III.58 précisera la joie active."
    ],
    [
      54,
      "Effort pour affirmer sa puissance",
      "III.7",
      "L’effort qui constitue l’essence de l’esprit tend à affirmer ce qui exprime sa capacité plutôt que ce qui la nie.",
      "Une tendance d’essence ne garantit pas la vérité de l’image de soi."
    ],
    [
      55,
      "Humilité, comparaison et envie",
      "III.54, 11 sc. ; cor. III.53 ; sc. III.24, 32, 28, II.40 sc.1 ; cor. III.9",
      "Imaginer son impuissance contrarie l’effort affirmatif ; le blâme l’alimente. Le scolie explique comment la comparaison des capacités nourrit l’envie ou la dévalorisation d’autrui. L’envie d’une vertu suppose un semblable jugé capable du même type d’action.",
      "L’humilité est ici une tristesse technique, non une qualité morale ordinaire ; IV.53–55."
    ],
    [
      56,
      "Diversité des affects selon leurs objets",
      "III.11 sc., 1, 3, 9 sc., II.40 sc.1, II.17 sc.",
      "Une passion enveloppe la nature du corps affecté et de sa cause extérieure. Des causes de natures différentes produisent des variations qualitativement distinctes ; le désir se spécifie suivant cette constitution.",
      "Le texte traite ici les passions ; III.58 introduit les joies et désirs actifs. Le scolie refuse une énumération exhaustive des espèces."
    ],
    [
      57,
      "Singularité des affects selon les individus",
      "II axiome après lemme 3, III.9 sc., 11 sc.",
      "Le désir exprime l’essence singulière et les transitions de puissance expriment la variation de cet effort. Deux individus ne sentent donc pas identiquement parce que leur constitution diffère.",
      "Une structure commune des affects ne supprime pas la différence qualitative. Le scolie étend l’analyse aux animaux."
    ],
    [
      58,
      "Joies et désirs actifs",
      "III.53, II.43, II.40 sc.2, III.1, 9 et sc.",
      "La compréhension adéquate implique une saisie de sa puissance et donc une joie active. Le conatus opère aussi lorsque l’esprit connaît adéquatement : il existe ainsi un désir actif.",
      "L’activité n’est pas le simple sentiment d’être autonome ; elle exige une causalité adéquate."
    ],
    [
      59,
      "Force d’âme : fermeté et générosité",
      "III.11 sc., 1, 58",
      "La tristesse contrarie la puissance de connaître ; elle ne se rapporte donc pas à l’esprit en tant qu’actif. Le scolie distingue, au sein de la force d’âme, la fermeté orientée vers la conservation rationnelle de soi et la générosité vers l’aide et l’amitié rationnelles.",
      "Exclusion de la tristesse active, non condamnation de celui qui souffre. Le scolie insiste sur la combinatoire non dénombrable et sur les changements du désir avec la disposition corporelle."
    ]
  ],
  "primitive": [
    [
      "Désir",
      "III.9 scolie",
      "Effort humain en tant qu’il est déterminé et, dans ce scolie, conscient de lui-même.",
      "Ne pas réduire à un manque ni à un choix souverain."
    ],
    [
      "Joie",
      "III.11 scolie",
      "Transition vers une puissance plus grande.",
      "Peut être passion ; III.58 introduit la joie active."
    ],
    [
      "Tristesse",
      "III.11 scolie",
      "Transition vers une puissance moindre.",
      "Ce n’est ni une faute ni un diagnostic clinique."
    ]
  ],
  "labs": [
    [
      "III.D1–3 : action et passion",
      "Comparer une conclusion comprise par ses raisons et une réaction déterminée par une rencontre dont on ne comprend qu’une partie des causes. Identifier la différence explicative. Une action observable peut être une passion au sens technique."
    ],
    [
      "III.2 : que peut un corps ?",
      "Reprendre l’objection de l’édifice et l’exemple du somnambulisme. Distinguer les limites de l’expérience invoquée et la démonstration fondée sur II.6–7. Ne pas attribuer à Spinoza une théorie de la conscience contemporaine."
    ],
    [
      "III.4–8 : reconstruire le conatus",
      "Suivre I.34 → III.4–5 → III.6 → III.7 → III.8. Examiner le passage de la non-négation de l’essence à la puissance positive. Pourquoi la persévérance n’implique-t-elle pas une durée infinie ?"
    ],
    [
      "III.9 : désir et valeur",
      "Choisir un objet que deux personnes évaluent différemment. Distinguer leur appétit, la conscience de cet appétit et le jugement de valeur. Raccord à I appendice et IV préface : la genèse du jugement ne supprime pas la question de l’utile rationnel."
    ],
    [
      "III.11 : transition et état",
      "Comparer deux moments d’une activité où les possibilités d’agir s’élargissent puis se réduisent. Repérer le changement plutôt qu’un niveau absolu de bonheur. Ne pas transformer la puissance en score psychométrique."
    ],
    [
      "III.11 : joie passive et activité",
      "Une rencontre heureuse peut accroître notre puissance sans que nous soyons cause adéquate de cet accroissement. Reprendre D2–3 et distinguer l’axe accroissement/réduction de l’axe action/passion. III.58–59 précisera la joie active."
    ],
    [
      "III.14–16 : une cause ou un indice ?",
      "Imaginer une odeur associée à un repas joyeux, puis une odeur semblable ailleurs. Identifier la cause initiale, l’association et la ressemblance. Refaire II.18 → III.14 → III.15–16."
    ],
    [
      "III.17–18 : deux causes, une expérience",
      "Un lieu rappelle des réussites et présente actuellement des obstacles. Distinguer conflit des affects et incertitude temporelle. Recomposer le scolie de III.17 à partir de la composition corporelle."
    ],
    [
      "III.21–27 : aimer, haïr, ressembler",
      "Comparer joie d’un ami, joie d’un rival haï et joie d’un inconnu jugé semblable. Identifier les hypothèses distinctes de III.21, III.23 et III.27."
    ],
    [
      "III.27–32 : compassion et rivalité",
      "Comparer deux personnes désirant apprendre ensemble et deux personnes désirant une place unique. Isoler l’exclusivité qui transforme l’émulation en rivalité. Préparer IV.35–37."
    ],
    [
      "III.29–31 : le public imaginé",
      "Comparer approbation réelle, approbation supposée et jugement argumenté. Expliquer comment gloire ou honte peuvent naître sans garantir la vérité du jugement."
    ],
    [
      "III.33–34 : la boucle de réciprocité",
      "Tracer amour → recherche de la joie de l’autre → amour imaginé en retour → joie de soi. Préciser ce qui est imaginé. Réciprocité ne signifie pas droit sur autrui."
    ],
    [
      "III.35–38 : reconstruire un attachement",
      "Distinguer objet aimé, circonstances mémorisées et réciprocité attendue. Refaire III.15 → III.36 et III.33–34 → III.35 ; préciser les conditions de III.38."
    ],
    [
      "III.39–44 : deux forces en conflit",
      "Comparer l’abstention par crainte et la cessation de l’hostilité par un affect contraire. Refaire III.37 → III.39/43. Pourquoi III.44 n’autorise-t-elle pas de provoquer un mal ?"
    ],
    [
      "III.45–50 : causes et généralisations",
      "Comparer une attribution individuelle, une attribution collective et la redistribution des causes. Expliquer III.16 → III.46 et III.48 → III.49 sans confondre nécessité et approbation."
    ],
    [
      "III.51–57 : une même situation, deux expériences",
      "Comparer deux expériences d’une même musique et deux joies différentes chez une même personne. Séparer variabilité (51), nature de l’objet (56) et essence singulière (57)."
    ],
    [
      "III.53–55 : la comparaison de soi",
      "Distinguer joie de sa capacité, joie de la louange et tristesse comparative. Reprendre II.19/23 ; distinguer la connaissance de soi et son image."
    ],
    [
      "III.58–59 : deux joies, deux causalités",
      "Comparer une joie dépendant d’une approbation et la joie de comprendre une démonstration. Refaire II.40/43 → III.53 → III.58 ; expliquer l’exclusion de la tristesse active."
    ],
    [
      "III.27 et III.59 : deux manières d’aider",
      "Comparer l’effort de secourir un semblable par commisération et le désir rationnel d’aider par générosité. Un même geste observable ne prouve pas une même causalité. Préparer IV.50."
    ],
    [
      "DA.1–3 : désir et passage",
      "Distinguer un appétit non conscient, sa prise de conscience et la variation effective de puissance. Comparer III.9 et DA.1, puis III.11 et DA.2–3."
    ],
    [
      "DA.12–15 : incertitude et certitude",
      "Imaginer une réponse dont on ignore encore le contenu. Reconstruire espoir et crainte puis disparition du doute. Distinguer certitude rationnelle et absence de doute (II.49 sc.)."
    ],
    [
      "DA.18, 24, 35 et III.59 : aider",
      "Distinguer tristesse imitée, amour du bien d’autrui, désir de secourir et générosité rationnelle. Le même acte ne suffit pas à identifier sa cause."
    ],
    [
      "DA.25–31 : quatre rapports à soi",
      "Comparer joie de comprendre une capacité, joie d’être loué, surestimation et tristesse comparative. Identifier la source de chaque affect."
    ],
    [
      "DA.39–42 : crainte, peur et inhibition",
      "Séparer une tristesse sous incertitude, un choix du moindre mal, une comparaison sociale et un conflit qui empêche d’agir."
    ],
    [
      "Définition générale : lire les trois clauses",
      "À partir d’une rencontre, distinguer la confusion de l’idée, la variation effective du corps et l’orientation du désir. Pourquoi la formule ne définit-elle pas la joie active ?"
    ]
  ],
  "genesis": [
    [
      "Amour / haine",
      "III.13 sc.",
      "Variation de puissance + idée d’une cause extérieure",
      "Cause imaginée ≠ cause adéquate."
    ],
    [
      "Sympathie / antipathie",
      "III.14–16",
      "Association puis ressemblance",
      "Pas de qualité occulte."
    ],
    [
      "Fluctuation",
      "III.17",
      "Orientations affectives opposées",
      "Une cause peut produire plusieurs modifications."
    ],
    [
      "Espoir / crainte",
      "III.18 sc.2",
      "Joie / tristesse instables, issue douteuse",
      "Pas seulement anticipation future."
    ],
    [
      "Commisération / émulation",
      "III.27 sc.",
      "Tristesse / désir imités",
      "Conditions de III.27."
    ],
    [
      "Rivalité",
      "III.32",
      "Désir imité + possession exclusive",
      "Le partage change le problème."
    ],
    [
      "Gloire / honte",
      "III.30",
      "Joie / tristesse de soi liées à la louange / au blâme",
      "Public éventuellement imaginaire."
    ],
    [
      "Jalousie",
      "III.35",
      "Amour contrarié + haine + envie",
      "Lien imaginé exclusif."
    ],
    [
      "Souhait frustré",
      "III.36",
      "Absence d’une circonstance associée à la joie",
      "La répétition ne garantit pas la joie."
    ],
    [
      "Colère / vengeance",
      "III.40 sc.",
      "Désir issu de la haine / désir de rendre le mal",
      "Distinguer geste et cause."
    ],
    [
      "Gratitude",
      "III.41 sc.",
      "Amour réciproque et désir de bienfait",
      "Différente de la générosité rationnelle."
    ],
    [
      "Étonnement / mépris",
      "III.52",
      "Fixation de l’image / attention à ce qui manque",
      "Pas de quatrième affect primitif."
    ],
    [
      "Fermeté / générosité",
      "III.59 sc.",
      "Désirs issus de la raison",
      "Force d’âme, non simple volonté."
    ]
  ],
  "affectDefs": [
    [
      1,
      "Désir",
      "III.6–9, II.23",
      "Essence en tant que déterminée à agir par une disposition donnée.",
      "Inclut les appétits conscients ou non ; la définition finale élargit la formule du scolie III.9."
    ],
    [
      2,
      "Joie",
      "III.11 sc.",
      "Transition qui accroît la puissance.",
      "Ni état fixe ni perfection possédée ; peut être active (III.58)."
    ],
    [
      3,
      "Tristesse",
      "III.11 sc., III.59",
      "Transition qui diminue la puissance.",
      "Processus réel, non simple privation ; jamais active au sens technique."
    ],
    [
      4,
      "Étonnement",
      "II.18 sc., III.52",
      "Fixation sur une image nouvelle non reliée à d’autres.",
      "Spinoza ne le compte pas comme un affect primitif ni comme un affect proprement dit."
    ],
    [
      5,
      "Mépris",
      "III.52 sc.",
      "L’image d’une chose conduit à considérer surtout ce qui lui manque.",
      "À distinguer de la haine ; le mépris seul ne fournit pas un quatrième affect primitif."
    ],
    [
      6,
      "Amour",
      "III.13 sc., II.48",
      "Joie rapportée à une cause extérieure.",
      "L’union à l’objet est une propriété possible, non l’essence de l’amour ; pas de décret libre."
    ],
    [
      7,
      "Haine",
      "III.13 sc.",
      "Tristesse rapportée à une cause extérieure.",
      "La cause attribuée peut être imaginée inadéquatement (III.48)."
    ],
    [
      8,
      "Inclination",
      "III.14–15",
      "Joie rapportée à un objet associé accidentellement à cette joie.",
      "Un lieu associé à une fête heureuse peut devenir agréable sans l’avoir produite."
    ],
    [
      9,
      "Aversion",
      "III.14–15",
      "Tristesse rapportée à un objet associé accidentellement à celle-ci.",
      "Association causale réelle, mais non propriété intrinsèque de l’objet."
    ],
    [
      10,
      "Ferveur",
      "III.52 sc.",
      "Amour envers un objet qui étonne.",
      "La nouveauté peut disparaître tandis que l’amour demeure."
    ],
    [
      11,
      "Dérision",
      "III.20, 49, 52 sc.",
      "Joie de trouver un motif de mépris dans ce que l’on hait.",
      "Joie instable car la haine demeure ; pas tout rire."
    ],
    [
      12,
      "Espoir",
      "III.18 sc.2",
      "Joie incertaine liée à une issue passée ou future.",
      "Inséparable d’une crainte correspondante : l’issue contraire demeure imaginable."
    ],
    [
      13,
      "Crainte",
      "III.18 sc.2",
      "Tristesse incertaine liée à une issue passée ou future.",
      "Inséparable d’un espoir ; distinguer la peur de DA.39."
    ],
    [
      14,
      "Sécurité",
      "III.18 sc.2, II.49 sc.",
      "Joie lorsque les causes imaginées du doute cessent.",
      "Ne pas douter n’équivaut pas à savoir adéquatement."
    ],
    [
      15,
      "Désespoir",
      "III.18 sc.2, II.49 sc.",
      "Tristesse lorsque les causes imaginées du doute cessent.",
      "Terme technique ; ne pas assimiler à un diagnostic."
    ],
    [
      16,
      "Épanouissement",
      "III.18 sc.2",
      "Joie à propos d’un événement passé arrivé contrairement à l’attente.",
      "Pas l’épanouissement durable au sens contemporain."
    ],
    [
      17,
      "Resserrement de conscience",
      "III.18 sc.2",
      "Tristesse à propos d’un événement passé arrivé contrairement à l’attente.",
      "À distinguer du repentir DA.27, qui implique une action propre tenue pour libre."
    ],
    [
      18,
      "Commisération",
      "III.22 sc., III.27",
      "Tristesse à la vue imaginée du mal d’un semblable.",
      "L’explication distingue éventuellement épisode et disposition ; comparer DA.24 et 35."
    ],
    [
      19,
      "Faveur",
      "III.22 sc., III.27 cor.1",
      "Amour envers celui qui fait du bien à autrui.",
      "Affect envers un tiers, non gratitude pour un bien reçu soi-même."
    ],
    [
      20,
      "Indignation",
      "III.22 sc., III.27 cor.1",
      "Haine envers celui qui nuit à autrui.",
      "Sens technique différent d’un jugement raisonné de justice."
    ],
    [
      21,
      "Surestime",
      "III.26 sc.",
      "Évaluation excessive d’autrui sous l’effet de l’amour.",
      "Effet de l’amour ; distinguer l’orgueil tourné vers soi."
    ],
    [
      22,
      "Mésestime",
      "III.26 sc.",
      "Dévalorisation excessive d’autrui sous l’effet de la haine.",
      "Effet de la haine, non examen impartial."
    ],
    [
      23,
      "Envie",
      "III.24 sc., III.32 sc.",
      "Haine telle que le bonheur d’autrui attriste et son mal réjouit.",
      "Ne pas réduire au désir de posséder le même bien."
    ],
    [
      24,
      "Miséricorde",
      "III.21, III.24 sc., III.32 sc.",
      "Amour tel que le bien d’autrui réjouit et son mal attriste.",
      "DA.18 porte sur la tristesse imitée ; l’usage des noms varie."
    ],
    [
      25,
      "Contentement de soi",
      "III.53–55, III.30 sc.",
      "Joie à considérer sa propre puissance.",
      "Peut relever de la raison (IV.52) ; distinguer de la gloire et de l’orgueil."
    ],
    [
      26,
      "Humilité",
      "III.55",
      "Tristesse à considérer sa faiblesse.",
      "Sens technique, non modestie ni vertu morale ordinaire (IV.53)."
    ],
    [
      27,
      "Repentir",
      "III.30 sc., III.51 sc., II.35 sc.",
      "Tristesse rapportée à un acte propre tenu pour librement décidé.",
      "L’éducation contribue à associer approbation et blâme ; IV.54."
    ],
    [
      28,
      "Orgueil",
      "III.26 sc., III.53–55",
      "Surestimation de soi issue de l’amour propre.",
      "L’explication distingue impuissance actuelle imaginée et opinions sur soi ; pas toute estime de soi."
    ],
    [
      29,
      "Mésestime de soi",
      "III.55, III.54",
      "Sous-évaluation de soi liée à la tristesse.",
      "À distinguer de l’humilité et des signes extérieurs de modestie."
    ],
    [
      30,
      "Gloire",
      "III.30 sc.",
      "Joie rapportée à une action propre imaginée louée.",
      "La louange n’a pas besoin d’être réelle ; IV.58 nuance la gloire."
    ],
    [
      31,
      "Honte",
      "III.30 sc., III.39 sc.",
      "Tristesse rapportée à une action propre imaginée blâmée.",
      "La pudeur anticipe la honte ; l’impudence n’est pas un affect."
    ],
    [
      32,
      "Souhait frustré",
      "III.36, III.47 sc., II.17",
      "Désir mémoriel dont d’autres images empêchent la satisfaction.",
      "Spinoza le décrit aussi comme tristesse ; classement sous le désir en raison de l’usage du mot."
    ],
    [
      33,
      "Émulation",
      "III.27 sc., III.32",
      "Désir suscité par le désir imaginé chez autrui.",
      "L’usage réserve souvent le nom à des imitations valorisées ; la cause reste l’imitation."
    ],
    [
      34,
      "Reconnaissance / gratitude",
      "III.39, III.41 sc.",
      "Désir amoureux de faire du bien en retour à qui nous a aidés par amour.",
      "Réciprocité affective, non générosité rationnelle par définition."
    ],
    [
      35,
      "Bienveillance",
      "III.27 cor.3 sc.",
      "Désir d’aider celui dont on éprouve la commisération.",
      "Comparer le même geste issu de la générosité III.59."
    ],
    [
      36,
      "Colère",
      "III.39, III.40 cor.2 sc.",
      "Désir de nuire issu de la haine.",
      "La haine est une tristesse, la colère un désir qui en procède."
    ],
    [
      37,
      "Vengeance",
      "III.40 cor.2 sc.",
      "Désir de rendre le mal à celui qui nous a nui dans une haine réciproque.",
      "Cas plus déterminé que la colère ; expliquer n’est pas justifier."
    ],
    [
      38,
      "Cruauté / férocité",
      "III.41 cor. sc., III.59 sc.",
      "Désir de nuire à un être aimé ou suscitant la commisération.",
      "La clémence est une puissance modératrice, non la passion opposée."
    ],
    [
      39,
      "Peur",
      "III.39 sc.",
      "Désir d’éviter un mal redouté plus grand en acceptant un moindre.",
      "Distinguer la crainte (DA.13), tristesse sous incertitude."
    ],
    [
      40,
      "Audace",
      "III.51 sc.",
      "Désir d’affronter un danger que les semblables redoutent.",
      "Comparaison sociale, non fermeté rationnelle par définition."
    ],
    [
      41,
      "Pusillanimité",
      "III.51 sc.",
      "Désir entravé par un danger que les semblables osent affronter.",
      "L’explication la classe en réalité comme crainte, non désir."
    ],
    [
      42,
      "Consternation",
      "III.39 sc., III.52 sc.",
      "Inhibition de l’effort par stupeur devant le mal ou conflit de deux peurs.",
      "Deux mécanismes à distinguer : fixation et fluctuation."
    ],
    [
      43,
      "Humanité / modestie",
      "III.29 sc.",
      "Désir de plaire et d’éviter de déplaire.",
      "Distinguer cette détermination sociale de la modestie rattachée à la générosité en III.59."
    ],
    [
      44,
      "Ambition",
      "III.27, III.31, III.29 sc.",
      "Désir excessif d’approbation et de gloire.",
      "Peut amplifier d’autres affects par imitation et confirmation sociale."
    ],
    [
      45,
      "Gourmandise",
      "III.56 sc., III.59 sc.",
      "Désir ou amour immodéré de la nourriture.",
      "Le comportement seul ne révèle pas le désir ; la tempérance est puissance, non passion contraire."
    ],
    [
      46,
      "Ivrognerie",
      "III.56 sc.",
      "Désir ou amour immodéré de la boisson.",
      "Terme historique, non catégorie médicale ; sobriété rationnelle distincte d’une abstention par crainte."
    ],
    [
      47,
      "Avarice",
      "III.56 sc.",
      "Désir ou amour immodéré des richesses.",
      "Renoncer à un bien sous contrainte ne signifie pas que le désir a changé."
    ],
    [
      48,
      "Lubricité",
      "III.56 sc., III.59 sc.",
      "Désir ou amour de l’union corporelle sexuelle.",
      "L’explication précise que le terme s’emploie même sans excès ; chasteté comme puissance, non condamnation du désir."
    ]
  ],
  "general": [
    [
      "Idée confuse",
      "III.3, III.D1–3",
      "La définition générale vise la passion rapportée à l’esprit seul, et non tout affect indistinctement."
    ],
    [
      "Variation corporelle exprimée",
      "II.16 cor.2, II.11–13, III.11",
      "L’idée exprime une modification de la force d’exister du corps ou d’une partie de celui-ci ; elle n’identifie pas nécessairement la cause extérieure."
    ],
    [
      "Pas de comparaison réflexive requise",
      "III.DA2–3, II.11–13",
      "La transition est réelle même si l’esprit ne compare pas explicitement un avant et un après. Perfection signifie ici réalité, non mérite moral."
    ],
    [
      "Orientation de la pensée",
      "III.DA1, III.9, III.12–13",
      "La dernière clause introduit le désir : la disposition actuelle oriente la pensée vers certains objets plutôt que d’autres."
    ],
    [
      "Limite du champ",
      "III.58–59, III.D3",
      "Le cadre général de III.D3 comprend les affects actifs et passifs ; la formule finale décrit la passion en tant que mentale. Ne pas effacer l’activité."
    ]
  ],
  "finalScolie": [
    [
      "III.59 sc. : changement de disposition",
      "La satisfaction peut transformer le corps et ses images : un aliment désiré peut devenir repoussant quand la satiété contrarie l’effort antérieur. Ce mécanisme complète III.51."
    ],
    [
      "III.59 sc. : limites du catalogue",
      "Les combinaisons sont innombrables ; la liste est sélectionnée pour l’usage philosophique. Le texte écarte aussi certains signes corporels extérieurs de cette enquête ; ne pas en conclure que le corps et l’esprit sont deux substances."
    ],
    [
      "DA.48 exp. : les contraires",
      "Un acte empêché par crainte ou ambition ne prouve pas une transformation du désir. La force d’âme est un autre principe de détermination ; préparer IV.7 et IV.14."
    ]
  ]
};
  function spinozaEthicsThirdPanel(){
    const d=spinozaEthicsThird;
    const source='https://fr.wikisource.org/wiki/%C3%89thique_(Appuhn,_1913)/Troisi%C3%A8me_partie_:_De_l%E2%80%99origine_et_de_la_nature_des_affections';
    const table=(label,heads,rows,attr)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr '+attr+'="'+safe(r[0])+'"><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const groups=[[1,3,'Action et passion'],[4,8,'Essence et conatus'],[9,11,'Désir, joie, tristesse'],[12,18,'Imagination, mémoire et fluctuations'],[19,26,'Amour, haine et relations à autrui'],[27,34,'Imitation, approbation et réciprocité'],[35,38,'Jalousie et intensité'],[39,44,'Conflits et réciprocité'],[45,50,'Propagation et attribution'],[51,57,'Variabilité et singularité'],[58,59,'Activité et force d’âme']];
    return '<div data-a1-spinoza-ethics-third><h4>Partie III · comprendre la production des affects</h4><p>Un être humain est un mode de la Nature et non une exception à ses lois. L’analyse des affects doit expliquer leurs causes et leurs transformations. <a href="'+source+'" target="_blank" rel="noopener noreferrer">Appuhn 1913, partie III</a>.</p>'+table('Carte de III',['Passage','Problème','État'],d.blocks,'data-a1-spinoza-ethics-iii-block')+'<details class="a1kant-extra" data-a1-spinoza-ethics-iii-preface><summary>Préface · trois opérations</summary><div class="bodytext">'+table('Préface',['Repère','Reconstruction'],d.preface,'data-a1-spinoza-ethics-iii-preface-unit')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ethics-iii-premises><summary>Prémisses · 3 définitions et 2 postulats</summary><div class="bodytext">'+table('Définitions',['Repère','Notion','Comprendre','Distinction'],d.defs,'data-a1-spinoza-ethics-iii-def')+table('Postulats',['Repère','Notion','Fonction'],d.post,'data-a1-spinoza-ethics-iii-postulate')+'</div></details><h4>Assimiler · III.1–59</h4>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-iii-group><summary>III.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+d.props.slice(a-1,b).map(([n,t,p,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-iii-prop="'+n+'"><summary>III.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis :</b> '+safe(p)+'</p><p><b>Reconstruction :</b> '+safe(r)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-ethics-iii-proof><summary>Recomposer · les dépendances</summary><div class="bodytext">'+table('Dépendances principales de III',['Proposition','Appuis','Résultat'],d.props.map(([n,t,p])=>['III.'+n,p,t]),'data-a1-spinoza-ethics-iii-dependency')+'</div></details><h4>Relier · les trois affects primitifs</h4>'+table('Trois affects primitifs',['Affect','Passage','Fonction','Limite'],d.primitive,'data-a1-spinoza-ethics-iii-primitive')+'<details class="a1kant-extra" data-a1-spinoza-ethics-iii-axes><summary>Deux axes à distinguer · puissance et causalité</summary><div class="bodytext"><p>Accroissement ou diminution désigne le sens de la variation de puissance ; activité ou passivité désigne le caractère adéquat ou partiel de la causalité. Une joie peut donc être passive. III.58–59 établissent des joies et désirs actifs et excluent la tristesse active. La force d’âme se différencie en fermeté et générosité, selon l’utilité rationnelle de soi et d’autrui.</p></div></details><h4>Recomposer · la genèse des affects</h4>'+table('Genèse des affects',['Affect','Repère','Mécanisme','Distinction'],d.genesis,'data-a1-spinoza-ethics-iii-genesis')+'<h4>Comprendre · les 48 définitions des affects</h4><p>Les familles suivantes sont des repères éditoriaux ; chaque définition conserve son numéro dans l’ordre d’Appuhn. DA = définitions finales des affects, distinctes des trois définitions initiales de III.</p>'+[[1,5,'Primitifs et modalités de l’imagination'],[6,11,'Cause extérieure et association'],[12,17,'Temps et doute'],[18,24,'Autrui et évaluations'],[25,31,'Rapport à soi'],[32,38,'Désirs et réciprocité'],[39,44,'Menace et approbation'],[45,48,'Objets du désir']].map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-affect-family><summary>DA.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+d.affectDefs.slice(a-1,b).map(([n,t,p,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-affect-def="'+n+'"><summary>DA.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Genèse et appuis :</b> '+safe(p)+'</p><p><b>Comprendre :</b> '+safe(r)+'</p><p><b>Distinction :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-affect-index><summary>Retrouver un affect · index alphabétique</summary><div class="bodytext">'+table('Index des 48 définitions',['Affect','Repère','Genèse'],[...d.affectDefs].sort((a,b)=>a[1].localeCompare(b[1],'fr')).map(([n,t,p])=>[t,'DA.'+n,p]),'data-a1-spinoza-affect-index-row')+'</div></details><details class="a1kant-extra" data-a1-spinoza-affect-general><summary>Définition générale · cinq distinctions</summary><div class="bodytext">'+table('Définition générale de la passion',['Clause','Appuis','Explication'],d.general,'data-a1-spinoza-affect-general-unit')+'</div></details><details class="a1kant-extra" data-a1-spinoza-affect-scolie><summary>Clore III · les limites de la liste</summary><div class="bodytext">'+table('Fin de III.59 et des définitions',['Passage','Explication'],d.finalScolie,'data-a1-spinoza-affect-scolie-unit')+'</div></details> '+ '<h4>Ateliers</h4>'+d.labs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ethics-iii-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Lecture par séquences d’Appuhn : préface, prémisses, III.1–59, 48 définitions finales et définition générale. Latin, notes exhaustives et confrontation à Deleuze restent à traiter. Les découpages et exemples Atlas sont éditoriaux.</p></div>';
  }
  const spinozaEthicsFourth={
  "blocks": [
    [
      "Préface",
      "Servitude, critique des fins et modèle humain",
      "Étudiée"
    ],
    [
      "Définitions et axiome",
      "Utile, modalités, contrariété et puissance",
      "Étudiés"
    ],
    [
      "IV.1–18",
      "Finitude et forces affectives",
      "Annotées"
    ],
    [
      "IV.19–28",
      "Fondement de la vertu et de l’utile rationnel",
      "Annotées"
    ],
    [
      "IV.29–37",
      "Accord, communauté et bien commun",
      "Annotées"
    ],
    [
      "IV.38–58",
      "Évaluation des rapports et des affects",
      "Annotées"
    ],
    [
      "IV.59–66",
      "Désir rationnel, temps et choix",
      "Annotées"
    ],
    [
      "IV.67–73",
      "Figure de l’homme libre",
      "Annotées"
    ],
    [
      "Appendice",
      "32 chapitres de recomposition pratique",
      "Annotés"
    ]
  ],
  "preface": [
    [
      "Servitude",
      "La dépendance aux causes extérieures explique pourquoi une personne peut reconnaître l’utile tout en agissant autrement."
    ],
    [
      "Perfection artisanale",
      "Une maison est jugée achevée relativement au projet de son constructeur. Le modèle général peut ensuite diverger de ce projet."
    ],
    [
      "Critique de la projection",
      "Appliquer un modèle humain à la Nature fait croire qu’elle échoue à réaliser une intention. I appendice exclut cette téléologie."
    ],
    [
      "Cause finale",
      "Le but imaginé de l’habitation détermine l’appétit de construire ; cet appétit appartient à la chaîne des causes efficientes, il n’en est pas le commencement absolu."
    ],
    [
      "Perfection et réalité",
      "II.D6 identifie perfection et réalité ; les variations de puissance ne sont pas un passage à une autre essence. Une durée plus longue ne prouve pas une perfection supérieure."
    ],
    [
      "Bien, mal et modèle",
      "Les valeurs sont relationnelles, mais Spinoza conserve un modèle de nature humaine pour évaluer ce qui favorise effectivement notre activité. Ni commandement transcendant ni simple préférence subjective."
    ]
  ],
  "defs": [
    [
      "D1",
      "Bien",
      "Ce qui est certainement connu comme utile.",
      "Distinguer ce qui plaît maintenant de ce qui est réellement utile."
    ],
    [
      "D2",
      "Mal",
      "Ce qui est certainement connu comme obstacle à un bien.",
      "Pas de propriété mauvaise en soi."
    ],
    [
      "D3",
      "Contingent",
      "L’essence seule ne pose ni n’exclut l’existence.",
      "Ne contredit pas I.29 : limitation de notre considération."
    ],
    [
      "D4",
      "Possible",
      "Nous ignorons si les causes productrices sont déterminées à produire la chose.",
      "D3 porte sur l’essence considérée isolément, D4 sur les causes."
    ],
    [
      "D5",
      "Affects contraires",
      "Orientations incompatibles de l’effort, même entre affects de même genre.",
      "Deux désirs joyeux peuvent s’opposer ; contrariété accidentelle."
    ],
    [
      "D6",
      "Passé, présent, futur",
      "Renvoi à III.18 ; l’imagination distingue mal de grandes distances temporelles.",
      "La distance imaginée n’est pas la durée mesurée."
    ],
    [
      "D7",
      "Fin",
      "Appétit déterminant une conduite.",
      "Pas de cause future qui agirait à rebours."
    ],
    [
      "D8",
      "Vertu et puissance",
      "Capacité d’agir explicable par les lois de sa propre nature.",
      "Ni obéissance à une norme extérieure ni domination d’autrui."
    ]
  ],
  "axiom": [
    [
      "A1",
      "Toute chose singulière peut être surpassée",
      "Il existe une puissance extérieure capable de détruire une chose finie ; fondement de IV.3–4.",
      "La puissance finie ne devient pas infinie par la connaissance."
    ]
  ],
  "props": [
    [
      1,
      "Le vrai ne supprime pas l’image comme telle",
      "II.32–35, III.4 ; sc. II.17",
      "La fausseté est un défaut de connaissance et non un contenu positif. L’image conserve sa réalité même lorsque sa cause est comprise. L’exemple du soleil montre que connaître sa distance n’efface pas son apparence proche.",
      "Corriger un jugement et modifier une disposition imaginative sont deux opérations ; ne pas conclure à l’inutilité du vrai."
    ],
    [
      2,
      "Passivité et dépendance",
      "III.D1–2",
      "Un effet dont nous ne sommes que cause partielle requiert pour être expliqué d’autres parties de la Nature.",
      "La relation à autrui n’est pas en elle-même une passion : c’est le statut causal qui importe."
    ],
    [
      3,
      "Finitude de la puissance",
      "IV.A1",
      "Pour une puissance singulière donnée, une autre plus forte est donnée ; la chaîne n’a pas de maximum fini.",
      "Ne pas transformer ce rapport ontologique en mesure de force psychologique."
    ],
    [
      4,
      "Impossibilité d’une autonomie absolue",
      "I.24 cor., I.34, III.7, III.4/6, IV.3, I.16/21",
      "La puissance humaine est une expression finie de la Nature. Si seuls les effets adéquatement produits par l’humain pouvaient lui arriver, rien ne pourrait le détruire ; cela impliquerait une puissance infinie, contradiction.",
      "Le corollaire établit la nécessité de pâtir, pas l’impossibilité d’agir davantage."
    ],
    [
      5,
      "Force relationnelle d’une passion",
      "III.D1–2, III.7, II.16",
      "La puissance d’une passion dépend de la puissance de sa cause extérieure relativement à la nôtre, et pas de notre essence seule.",
      "L’intensité d’une passion n’est ni faute ni simple manque de volonté."
    ],
    [
      6,
      "Persistance de la domination",
      "IV.3, IV.5",
      "La cause extérieure peut entretenir une passion dont la force dépasse les autres actions de l’individu.",
      "Possibilité, non affirmation que toute passion domine nécessairement."
    ],
    [
      7,
      "Contrariété et force",
      "III déf. générale, IV.5, II.6/12, III.5, IV.A1",
      "Pour diminuer un affect il faut une modification corporelle qui s’oppose à lui et le dépasse ; son idée constitue l’affect contraire sur le plan de la pensée.",
      "Un affect seulement plus intense mais non contraire ne suffit pas. Pas de commandement mental du corps."
    ],
    [
      8,
      "Connaissance du bien et du mal",
      "IV.D1–2, III.7/11 sc., II.21 sc., II.22, III déf. générale",
      "L’idée de la variation favorable ou défavorable est la conscience de cette variation. Évaluer le bien et le mal a ainsi une réalité affective.",
      "Cette genèse ne garantit pas la vérité de toute évaluation ; IV.14 distingue la connaissance vraie."
    ],
    [
      9,
      "Présence imaginée et intensité",
      "II.16 cor.2, II.17 et sc., III déf. générale",
      "Une image est davantage soutenue en l’absence d’images qui excluent la présence de sa cause. Le scolie réconcilie ce résultat avec III.18.",
      "À autres conditions égales ; il ne s’agit pas de nier la force des souvenirs."
    ],
    [
      10,
      "Distance temporelle",
      "IV.9, IV.D6",
      "Une chose imaginée proche du présent rencontre moins d’images excluant sa présence ; au-delà de certaines distances l’imagination ne distingue plus clairement les écarts.",
      "La distance dont il est question est imaginée ; pas une courbe psychométrique."
    ],
    [
      11,
      "Nécessité imaginée",
      "I.33 sc.1, IV.9",
      "Imaginer une chose comme nécessaire renforce la position de son existence par rapport à la représentation de sa non-nécessité.",
      "Distinguer l’intensité liée à une nécessité imaginée du remède de V.6 par compréhension de la nécessité."
    ],
    [
      12,
      "Possible et contingent",
      "IV.D3–4, III.18, IV.9–10",
      "Pour une chose absente, imaginer des causes pouvant la produire soutient davantage son image que considérer sa seule essence. Le corollaire compare avec la présence actuelle.",
      "Ce sont des conditions de représentation, pas des probabilités chiffrées."
    ],
    [
      13,
      "Contingence et mémoire",
      "IV.D3, II.17 cor., II.18 sc., IV.9",
      "Le souvenir est réactivé par une autre image qui rend l’objet en quelque sorte présent ; la contingence de l’objet absent n’offre pas ce soutien.",
      "Comparaison à conditions égales et sous hypothèse d’absence présente."
    ],
    [
      14,
      "La vérité comme force affective",
      "IV.1, IV.7–8, III déf. générale",
      "La vérité d’une connaissance n’efface pas par elle-même la passion ; cette connaissance peut toutefois la contrarier en tant qu’affect, si sa puissance est supérieure.",
      "Ne pas opposer la raison aux affects comme deux substances ; le critère est causal et affectif."
    ],
    [
      15,
      "Vulnérabilité du désir rationnel",
      "IV.3/5/7/8, III.D2, III.1/7/37, III.DA1",
      "Le désir issu d’une connaissance vraie relève de notre activité finie. Des passions soutenues par des causes extérieures peuvent le dépasser.",
      "Le désir rationnel n’est pas inexistant lorsqu’il échoue ; ne pas confondre adéquation et omnipotence."
    ],
    [
      16,
      "Le présent contre l’avenir",
      "IV.9 cor., IV.15",
      "Le désir d’un bien futur peut être plus facilement contrarié par celui d’un plaisir présent, puisque l’image du futur est affaiblie relativement à celle du présent.",
      "Ce résultat ne justifie pas une règle universelle de gratification immédiate ; IV.62–66."
    ],
    [
      17,
      "Le présent contre le contingent",
      "IV.12 cor., IV.16",
      "Si le bien connu est en outre contingent, son image est moins soutenue, ce qui facilite la domination du désir présent. Le scolie distingue les limites de la raison de son inutilité supposée.",
      "Comprendre pourquoi nous faisons parfois le contraire de ce que nous jugeons utile ne conduit pas à préférer l’ignorance."
    ],
    [
      18,
      "Désir issu de la joie ou de la tristesse",
      "III.DA1, III.7, III.11 sc.",
      "À autres conditions égales, la joie seconde l’effort dont procède le désir tandis que la tristesse le contrarie. Le scolie annonce ensuite l’utile rationnel et la composition des puissances.",
      "Ne pas conclure que tout plaisir est bon ni que la joie passive est liberté ; IV.41–44. Le scolie annonce, plutôt qu’il ne démontre déjà, l’accord rationnel de IV.35–37."
    ],
    [
      19,
      "Le jugement de valeur et l’appétit",
      "IV.8, III.28, III.9 sc., III.DA1",
      "Le jugement de bien ou de mal exprime une variation affective dont nous avons conscience. Notre effort se dirige vers ce que nous représentons comme favorable et s’écarte de ce que nous représentons comme nuisible.",
      "Ce que nous jugeons utile ne l’est pas nécessairement : distinguer IV.19 et IV.27."
    ],
    [
      20,
      "Vertu et conservation effective",
      "IV.D8, III.7, III.4/6",
      "La vertu exprime la puissance propre de l’individu : elle croît avec sa capacité effective à persévérer. Le scolie examine le cas limite où des causes contraires défont cette orientation.",
      "Ce n’est ni une culpabilisation de la souffrance ni une explication clinique. La conservation n’est pas une simple prolongation de la durée (préface IV)."
    ],
    [
      21,
      "Exister, condition du bien vivre",
      "III.DA1, III.7",
      "Désirer une existence heureuse suppose déjà l’effort par lequel nous existons. L’activité éthique ne peut être séparée de la puissance actuelle qui la rend possible.",
      "La béatitude n’est pas encore définie ici ; V.42 en donnera le statut."
    ],
    [
      22,
      "Le conatus, fondement de la vertu",
      "III.7, IV.D8, IV.21",
      "Si une vertu précédait l’effort constitutif de l’individu, son essence serait conçue avant elle-même. Le corollaire établit cet effort comme principe premier de toute vertu.",
      "Priorité logique, non première étape chronologique ni justification de n’importe quel désir."
    ],
    [
      23,
      "Critère de l’action vertueuse",
      "III.1, III.D1–2, IV.D8",
      "Lorsque l’explication d’une conduite requiert des causes que nous ne comprenons que partiellement, elle n’exprime pas pleinement notre vertu. L’activité issue d’une connaissance adéquate satisfait au contraire le critère causal.",
      "Une conduite extérieurement utile peut être passive ; une apparence d’autonomie ne prouve pas l’adéquation."
    ],
    [
      24,
      "Vivre selon la raison",
      "IV.D8, III.3, IV.22 cor.",
      "La conservation devient activité vertueuse au sens strict dans la mesure où elle est déterminée par la raison. Vivre, agir et persévérer expriment ici la même puissance.",
      "La raison ne commande pas de l’extérieur au conatus : elle est une manière dont il s’effectue."
    ],
    [
      25,
      "Non-instrumentalité de la conservation",
      "III.6–7, IV.22 cor.",
      "Le principe qui explique l’effort d’exister réside dans l’essence de l’individu, non dans une fin extérieure à laquelle son existence serait subordonnée.",
      "Cela n’exclut nullement le besoin de ressources et de relations extérieures (IV.18 sc.)."
    ],
    [
      26,
      "Le conatus de la raison",
      "III.6–7, III.9 sc., II.40 sc.2, II.40, IV.22 cor., IV.25, IV.D1",
      "Considéré sous le rapport de la raison, l’effort de l’esprit consiste à produire des connaissances adéquates. Son utile est ce qui favorise cette activité, qui n’est pas un simple moyen pour une fin étrangère.",
      "Ne pas réduire la connaissance à l’accumulation d’informations ; IV.38–39 réintroduiront les conditions corporelles."
    ],
    [
      27,
      "Critère rationnel du bien et du mal",
      "IV.26, II.40 sc.2, II.41/43",
      "Seule une connaissance adéquate autorise une certitude concernant l’utile. L’évaluation rationnelle distingue ce qui favorise la compréhension de ce qui l’entrave.",
      "Ce critère n’est ni le plaisir immédiat ni une règle morale imposée."
    ],
    [
      28,
      "Bien et vertu suprêmes",
      "I.D6, I.15, IV.26–27, IV.D1, III.1/3, IV.23",
      "L’objet suprême de la connaissance est la réalité absolument infinie dont dépendent l’existence et l’intelligibilité des choses. La plus haute activité de l’esprit est donc de comprendre Dieu.",
      "Dieu n’est pas une personne extérieure qui récompense ; ne pas anticiper l’amour intellectuel de V."
    ],
    [
      29,
      "Condition commune d’une rencontre",
      "I.28, II.10 cor., II.6, IV.8, III.11 sc.",
      "Une rencontre ne modifie notre puissance que si les termes ont quelque chose de commun, notamment le fait de relever du même attribut sous lequel l’effet est expliqué.",
      "Avoir quelque chose de commun n’implique pas s’accorder entièrement ni se ressembler psychologiquement."
    ],
    [
      30,
      "Contrariété et nuisance",
      "IV.8, III.11 sc., III.4",
      "Ce qui diminue notre puissance ne le fait pas par ce qu’il partage positivement avec notre nature : la nuisance tient au rapport contraire.",
      "Une même personne peut nous être favorable sous un rapport et contraire sous un autre."
    ],
    [
      31,
      "Accord et utilité",
      "IV.30, IV.D1, III.6, IV.29",
      "Un rapport qui s’accorde avec notre nature ne peut être nuisible ; il soutient la conservation plutôt que de rester indifférent. Le corollaire lie degré d’accord et utilité.",
      "Ne pas confondre accord de nature avec conformité sociale, identité des goûts ou uniformité des individus."
    ],
    [
      32,
      "Une impuissance commune ne fait pas un accord",
      "III.7, III.3 sc.",
      "Une concordance définie seulement par ce qui manque aux individus n’établit aucune communauté positive de puissance. La passion, considérée comme impuissance, ne suffit donc pas à établir cet accord.",
      "Des personnes peuvent partager un affect ou coopérer passionnellement ; cela ne démontre pas l’accord rationnel nécessaire."
    ],
    [
      33,
      "Variabilité passionnelle",
      "III.D1–2, III.7, III.56, III.51",
      "Les passions dépendent du rapport entre causes extérieures et constitution singulière. Les individus diffèrent et un même individu change suivant ses rencontres.",
      "Il ne s’agit pas de nier la singularité rationnelle ni de condamner toute variation."
    ],
    [
      34,
      "Rivalité et différence de rapport",
      "III.16/32/55 sc., III.DA7, III.40/39, IV.30, III.59 ; sc. III.31",
      "L’hostilité entre deux personnes désirant le même objet ne vient pas de leur désir commun comme tel : la possession par l’une et la privation imaginée par l’autre déterminent des orientations contraires. Le scolie résout ainsi l’objection à IV.30–31.",
      "Un bien exclusif et sa distribution constituent ici des conditions décisives, pas une loi générale du désir partagé."
    ],
    [
      35,
      "Accord nécessaire sous la raison",
      "IV.33–34, III.3, III.D2, IV.19, II.41, IV.31 cor.",
      "Ce qui suit de la nature humaine en tant que raisonnable favorise cette nature chez chacun. Les corollaires établissent l’utilité particulière d’autrui vivant rationnellement et le lien entre recherche de l’utile propre et utilité mutuelle.",
      "La restriction « en tant que » est décisive : les individus réels restent affectés par des passions ; le scolie insiste sur l’entraide effective."
    ],
    [
      36,
      "Un bien non exclusif",
      "IV.24/26/28, II.47 et sc.",
      "La compréhension de la Nature est un bien dont la possession par une personne n’exclut pas celle des autres. Ce caractère commun découle de la nature de la raison, non d’une heureuse circonstance sociale.",
      "L’égalité de possibilité ne veut pas dire égalité effective de connaissances ni absence d’obstacles matériels."
    ],
    [
      37,
      "Désirer le bien pour autrui",
      "IV.35 cor.1, IV.19/24/26, III.DA1, II.11/47, I.15 ; autre dém. III.31/37, IV.36",
      "Premier chemin : l’activité rationnelle des autres favorise notre propre activité et le bien recherché est la connaissance. Second chemin : l’amour d’un bien commun est consolidé par son partage, sans obstacle d’exclusivité. Les deux scolies prolongent cette démonstration vers l’amitié et la cité.",
      "Ne pas confondre désir d’aider rationnellement et désir d’imposer ses goûts. La cité réelle requiert des institutions parce que les humains ne vivent pas exclusivement selon la raison."
    ],
    [
      38,
      "Diversifier les aptitudes du corps",
      "II.14, IV.26–27",
      "Un corps capable de recevoir et de produire davantage de modifications possède un corrélat mental capable de percevoir davantage. L’utile se définit ici par l’élargissement de ces aptitudes.",
      "Ne pas confondre diversité des aptitudes et accumulation de stimulations ; la conservation de la forme intervient en IV.39."
    ],
    [
      39,
      "Conserver la forme du corps",
      "II physique après 13, postulats 3/4/6, IV.38, préface IV",
      "Les échanges avec d’autres corps peuvent maintenir l’organisation dynamique des parties et donc leur capacité de varier sans perdre leur forme. Le scolie examine le cas d’un poète amnésique et la transformation de l’enfant en adulte pour interroger la continuité individuelle.",
      "Le rapport de mouvement et de repos est un modèle physique historique ; le scolie ouvre une difficulté, non une définition médicale de la mort."
    ],
    [
      40,
      "Concorde et utilité",
      "IV.35, IV.26–27",
      "La concorde favorise les conditions de l’activité rationnelle commune. Ce qui désagrège ces rapports nuit à cet utile.",
      "L’accord rationnel n’est pas toute conformité à un ordre social ; distinguer IV.37 sc.2."
    ],
    [
      41,
      "Valeur directe de la joie et de la tristesse",
      "III.11 sc., IV.38",
      "En tant que transition, la joie seconde la puissance corporelle ; la tristesse la réduit. Leur évaluation directe suit donc de IV.38.",
      "Directement ne signifie pas dans toutes leurs conséquences : IV.43 et 47 introduisent l’utilité ou la nuisance indirecte."
    ],
    [
      42,
      "Gaieté et mélancolie",
      "III.11 sc., IV.38–39",
      "La gaieté désigne ici une joie distribuée dans l’ensemble du corps de manière à conserver son organisation ; la mélancolie désigne une diminution globale de sa puissance.",
      "Termes techniques historiques : ne pas assimiler la mélancolie à un diagnostic moderne ou la gaieté à une excitation maximale."
    ],
    [
      43,
      "Plaisir local, excès et douleur",
      "III.11 sc., IV.3/5/6/38/41",
      "Une joie localisée peut monopoliser les capacités corporelles au détriment des autres. Une douleur opposée peut indirectement préserver ces capacités en limitant cet excès.",
      "La douleur reste directement mauvaise ; il n’en découle aucune obligation de se faire souffrir."
    ],
    [
      44,
      "Excès de l’amour et du désir",
      "III.DA6, III.11 sc., III.37, IV.6/43",
      "L’amour peut être attaché à une joie localisée ; le désir issu d’un affect dominant peut éclipser d’autres désirs. Le scolie analyse la fixation de l’imagination sur un seul objet.",
      "L’excès se définit par la réduction d’autres aptitudes, non par une quantité absolue de plaisir. Le vocabulaire historique du délire n’est pas un diagnostic."
    ],
    [
      45,
      "Haine et joie sans hostilité",
      "III.39, IV.37/41",
      "La haine envers les humains tend à leur destruction, contraire à l’utile rationnel commun. Les corollaires étendent la critique aux affects qui en procèdent. Le second scolie distingue la raillerie du rire et défend la variété des plaisirs non nuisibles.",
      "Le premier scolie restreint explicitement la proposition à la haine envers les humains ; la critique de la haine ne proscrit ni protection ni opposition à une injustice."
    ],
    [
      46,
      "Interrompre la réciprocité de la haine",
      "IV.45 cor.1, IV.19/37, III.43–44/59 sc.",
      "La raison conduit à chercher une réponse qui n’alimente pas l’hostilité réciproque. La générosité vise une augmentation de puissance, non une victoire par l’affaiblissement d’autrui.",
      "L’effort est limité par ce qui est possible ; ne pas en faire une prescription de rapprochement avec une personne dangereuse."
    ],
    [
      47,
      "Espoir, crainte et dépendance",
      "III.DA12–13, IV.41/43",
      "Espoir et crainte restent liés à une issue incertaine et comportent une dimension de tristesse. Ils peuvent cependant limiter une joie excessive. Le scolie vise une moindre dépendance à ces oscillations.",
      "Distinguer ce qui est utile indirectement de ce qui constitue l’activité rationnelle ; IV.54 sc."
    ],
    [
      48,
      "Surestime et mésestime d’autrui",
      "III.DA21–22, IV.26–27",
      "Une évaluation d’autrui déformée par amour ou haine est contraire à la connaissance rationnelle de son rapport à nous.",
      "Ne pas confondre surestime avec reconnaissance d’une capacité réelle, ni mésestime d’autrui avec mésestime de soi (DA29)."
    ],
    [
      49,
      "De la flatterie à l’orgueil",
      "III.41 sc., III.25, III.DA28/30",
      "La louange excessive favorise une joie qui dispose l’individu à adopter l’évaluation flatteuse de lui-même. Une passion sociale renforce ainsi une représentation inadéquate de soi.",
      "Le texte décrit une tendance, non une conséquence nécessaire de toute louange."
    ],
    [
      50,
      "Commisération et aide rationnelle",
      "III.DA18, III.27 cor.3, IV.41/37/27",
      "La tristesse imitée n’est pas en elle-même un accroissement de puissance. L’effort d’aider peut néanmoins être produit par la raison sans cette tristesse. Le scolie précise le cas des personnes qui ne vivent pas sous la raison.",
      "La critique porte sur la cause de l’aide, non sur l’aide elle-même ; l’insensibilité à la souffrance n’est pas l’idéal rationnel."
    ],
    [
      51,
      "Faveur et indignation",
      "III.DA19–20, IV.37/45",
      "L’amour de celui qui aide autrui peut s’accorder avec l’activité rationnelle ; l’indignation, en tant que haine, s’en distingue. Le scolie envisage la sanction civile motivée par la paix plutôt que par la haine.",
      "Ne pas confondre le sens technique de l’indignation et toute protestation contre une injustice."
    ],
    [
      52,
      "Contentement rationnel de soi",
      "III.DA25, III.3/D2, II.4/43",
      "Une connaissance adéquate de notre activité fait saisir ce que notre propre puissance explique. La joie qui en procède ne dépend pas d’une image flatteuse ; le scolie souligne cependant l’importance effective des louanges.",
      "Distinguer contentement rationnel, gloire et orgueil ; il ne s’agit pas d’une autosuffisance sans relations."
    ],
    [
      53,
      "Humilité et connaissance des limites",
      "III.DA26, III.7/55, IV.26",
      "La tristesse attachée à l’image de sa propre impuissance n’est pas une vertu. Connaître adéquatement une puissance extérieure supérieure permet au contraire de mieux comprendre sa propre limite.",
      "Reconnaître une limite réelle n’est pas se dévaloriser ; l’humilité technique diffère de la modestie ordinaire."
    ],
    [
      54,
      "Repentir et utilité indirecte",
      "III.DA27, IV.53",
      "Le repentir ajoute une tristesse au désir qui a déjà dominé l’individu. Le scolie reconnaît cependant une utilité sociale conditionnelle au repentir, à l’humilité, à l’espoir et à la crainte quand la raison ne suffit pas.",
      "Ne pas abolir responsabilité et réparation ; le passage distingue vertu rationnelle et effets régulateurs des passions."
    ],
    [
      55,
      "Ignorance de soi aux deux extrêmes",
      "III.DA28–29",
      "La surestimation extrême de soi et sa sous-estimation extrême reposent sur une représentation inadéquate de sa puissance.",
      "Ce n’est ni un test d’estime de soi ni une typologie clinique."
    ],
    [
      56,
      "Ignorance de soi et passivité",
      "IV.22 cor./24/55/D8, II.43",
      "L’ignorance de son activité rend moins possible l’action expliquée par la raison. Le scolie compare la résistance de l’orgueil et de la mésestime selon leur tonalité joyeuse ou triste.",
      "L’argument porte sur des degrés extrêmes ; ne pas assimiler confiance en soi et orgueil."
    ],
    [
      57,
      "Boucle de confirmation de l’orgueil",
      "III.DA28/6, III.13 sc., III.55 sc.",
      "L’orgueil recherche les relations qui entretiennent son opinion et évite celles qui la rectifient. Le scolie montre une proximité paradoxale entre orgueil et mésestime par la comparaison et l’envie.",
      "L’évaluation du nuisible reste relative à l’utile humain ; les passions expriment néanmoins la puissance de la Nature."
    ],
    [
      58,
      "Gloire rationnelle et vaine gloire",
      "III.DA30, IV.37 sc.1 ; sc. IV.52, III.53/55, IV.50/54",
      "La joie relative à une action estimée peut s’accorder avec la raison. La vaine gloire dépend en revanche de l’opinion instable du public. Le scolie reconnaît aussi une utilité indirecte à la honte.",
      "Ne pas assimiler toute reconnaissance sociale à la servitude ; distinguer l’action estimée, sa cause et la dépendance à l’opinion. Le scolie prépare IV.59."
    ],
    [
      59,
      "Même geste, autre détermination",
      "III.3/D2/DA1, IV.43–44/19",
      "La raison peut produire les capacités corporelles mobilisées par une passion, sans dépendre de cette passion. Le scolie distingue le mouvement physique du bras et les images qui le déterminent.",
      "Une action physique identique ne garantit pas une conduite éthiquement identique ; la thèse ne justifie pas toute conduite nuisible."
    ],
    [
      60,
      "Désir local et utile global",
      "IV.6/9 cor., III.6–7/12, IV.44 sc.",
      "Une partie du corps renforcée tend à maintenir son état ; le désir correspondant n’enveloppe pas nécessairement l’utilité des autres parties. Même difficulté lorsqu’une partie est affaiblie.",
      "Distinguer conservation d’un état local et conservation de l’individu entier. Raccord IV.38–43."
    ],
    [
      61,
      "Le désir rationnel ne peut être excessif",
      "III.DA1/D2/3",
      "Le désir actif exprime la nature humaine en tant qu’elle explique adéquatement son action. Lui attribuer un excès dans ce rapport reviendrait à lui attribuer plus de puissance que sa propre puissance.",
      "La restriction au désir issu de la raison est essentielle ; aucune garantie qu’une conduite déclarée rationnelle le soit effectivement."
    ],
    [
      62,
      "Raison et distance temporelle",
      "II.44 cor.2, II.43/41/D4 ; sc. II.31, II.44 sc., IV.16",
      "La vérité et la nécessité d’une idée adéquate ne dépendent pas de la date de son objet. Le scolie oppose cette égalité à notre connaissance inadéquate des durées et des circonstances futures.",
      "Ne pas déduire une prévision certaine du futur ; la raison générale et le jugement concret ne se confondent pas."
    ],
    [
      63,
      "Poursuivre le bien plutôt que fuir le mal",
      "III.3/59/DA13, IV.8/61",
      "Une conduite extérieurement bonne peut être motivée par la crainte. Le corollaire distingue cette détermination de la recherche positive de l’utile par la joie active. Le scolie critique une pédagogie de la crainte.",
      "Éviter un danger peut être rationnel (IV.69). Les exemples médicaux et judiciaires du scolie sont historiques, non des prescriptions."
    ],
    [
      64,
      "Le statut inadéquat de la connaissance du mal",
      "IV.8, III.DA3/6/7/D2/3, II.29",
      "La conscience d’une diminution de puissance, considérée comme tristesse passive, ne s’explique pas par notre essence seule. Le corollaire envisage un esprit composé exclusivement d’idées adéquates.",
      "Distinguer cette conscience affective et la compréhension des causes d’un dommage : connaître un danger n’est pas condamné."
    ],
    [
      65,
      "Comparer les biens et les maux",
      "IV préface, IV.63 cor.",
      "L’utile est relatif aux rapports entre possibilités : une option favorable peut empêcher une option plus favorable, et un moindre mal peut constituer le meilleur choix disponible.",
      "La comparaison n’est ni un calcul universel chiffré ni une permission générale de nuire à autrui."
    ],
    [
      66,
      "Choisir en tenant compte du futur",
      "IV.62/65 et cor. ; sc. IV.1–18",
      "Sous le rapport de la raison, une différence de date ne suffit pas à rendre préférable un bien moindre. Le corollaire étend la comparaison aux conséquences futures ; le scolie oppose servitude et liberté.",
      "La connaissance des circonstances reste limitée (IV.62 sc.) ; ne pas assimiler liberté à report systématique du plaisir."
    ],
    [
      67,
      "Une sagesse de la vie",
      "IV.63 et cor., IV.24",
      "La conduite rationnelle est orientée positivement par la puissance de vivre et non d’abord par la représentation menaçante de sa disparition.",
      "Ni déni de la mortalité ni condamnation de la peur éprouvée ; IV.69 admet la prudence face au danger."
    ],
    [
      68,
      "L’hypothèse irréelle d’une liberté native",
      "IV.64 cor., IV.4, III.27, IV.37",
      "Un esprit exclusivement adéquat n’éprouverait pas la connaissance affective du mal ; les notions comparatives de bien et de mal perdraient alors leur fonction. Le scolie déclare cette hypothèse fausse pour les humains réels et relit le récit d’Adam.",
      "Ne pas effacer l’évaluation rationnelle effective de IV.27 ; le récit biblique est une interprétation philosophique, non une démonstration historique."
    ],
    [
      69,
      "Fermeté et évitement des dangers",
      "IV.7/5/3, III.59 sc., III.DA40–41",
      "La fermeté peut contrarier aussi bien la crainte excessive que l’audace aveugle ; affronter ou éviter un danger peut donc exprimer une même vertu, sous la condition de forces comparables.",
      "La fuite opportune n’est pas lâcheté et le courage ne se mesure pas à l’exposition au danger."
    ],
    [
      70,
      "Bienfaits et dépendance",
      "III.39 sc./42, IV.37",
      "Un don peut créer une attente de contrepartie déterminée par l’opinion du donateur. L’homme libre cherche à ne pas subordonner sa conduite à cette attente. Le scolie maintient la nécessité d’accepter parfois l’aide d’autrui.",
      "La clause autant que possible est décisive : ni isolement, ni mépris des personnes, ni refus systématique d’entraide."
    ],
    [
      71,
      "Reconnaissance et amitié",
      "IV.35 cor.1/37, III.DA34",
      "Lorsque l’aide mutuelle procède de l’utile rationnel commun, la reconnaissance ne se réduit pas à une transaction. Le scolie distingue l’ingratitude du refus d’une contrepartie corruptrice.",
      "Reconnaître un bienfait ne crée pas une dette inconditionnelle ; ne pas projeter une morale de la réciprocité marchande."
    ],
    [
      72,
      "Bonne foi et accord effectif",
      "IV.24/31 cor.",
      "Si la tromperie était une vertu rationnelle, elle devrait valoir pour tous ; des accords seulement verbaux remplaceraient alors l’accord réel, détruisant les conditions mêmes du commun. Le scolie affronte explicitement l’objection du danger mortel.",
      "Argument exigeant à discuter : Spinoza ne prévoit pas ici d’exception explicite à la bonne foi. Ne pas convertir la thèse en conseil de sécurité."
    ],
    [
      73,
      "La liberté dans la cité",
      "IV.63/66 sc./37 et sc.2, III.59 sc.",
      "La vie commune peut offrir des conditions d’activité supérieures à celles de l’isolement. L’individu rationnel cherche l’accord avec le droit commun pour son utilité et non par seule crainte. Le scolie rassemble fermeté, générosité, connaissance de la nécessité et joie.",
      "Ne pas assimiler tout ordre politique à la liberté : la proposition concerne la cité sous le rapport de l’utilité commune ; le TP approfondira les institutions."
    ]
  ],
  "labs": [
    [
      "Préface : modèle et téléologie",
      "Comparer une maison inachevée et un organisme différent de nos attentes. Pourquoi le projet du constructeur explique-t-il le premier jugement mais pas un projet de la Nature ? Raccord I appendice."
    ],
    [
      "D3–4 : deux ignorances",
      "Distinguer l’examen de l’essence d’une chose et l’examen incomplet de ses causes. Refaire I.29 et I.33 sc.1 ; ne pas introduire de hasard ontologique."
    ],
    [
      "IV.1 : l’image et le vrai",
      "Reprendre l’apparence de proximité du soleil. Distinguer idée vraie, image persistante et jugement corrigé ; II.17/35."
    ],
    [
      "IV.4–7 : causalité et résistance",
      "Reconstruire la chaîne finitude → puissance relative → affect contraire. Comparer deux désirs compatibles et deux désirs incompatibles, même joyeux."
    ],
    [
      "IV.9–13 : temps et modalités",
      "Comparer une rencontre présente, un souvenir et une éventualité absente. Isoler les images qui soutiennent ou excluent la présence, sans leur attribuer de score."
    ],
    [
      "IV.8/14–17 : savoir et agir",
      "Une personne sait qu’un apprentissage lui sera utile mais préfère une activité immédiatement agréable. Séparer la vérité du jugement, la force du désir et les causes qui soutiennent l’autre affect."
    ],
    [
      "IV.18 : utile propre et commun",
      "Reconstituer l’annonce du scolie : conservation, besoin de rapports extérieurs, coopération. Distinguer la composition des puissances du sacrifice moral de soi ; préparer IV.19–37."
    ],
    [
      "IV.19–24 : utile apparent et vertu",
      "Comparer deux conduites de conservation, l’une déterminée par la peur, l’autre par la compréhension. Refaire III.7 → IV.D8 → IV.22 → IV.23–24."
    ],
    [
      "IV.25–28 : pourquoi connaître ?",
      "Distinguer connaître pour obtenir un avantage extérieur et connaître comme activité constitutive de l’esprit. Relier II.40 sc.2 et I.15 à IV.28 ; ne pas opposer le corps et la pensée."
    ],
    [
      "IV.29–31 : trois relations",
      "Construire un exemple de rapport commun, de rapport contraire et d’accord positif. Montrer que partager un trait ne garantit pas la compatibilité des puissances."
    ],
    [
      "IV.32–35 : résoudre l’objection du bien exclusif",
      "Deux personnes convoitent une seule place ; deux autres apprennent ensemble. Identifier ce qui nourrit le désir commun et ce qui produit la contrariété. Refaire III.31–32 → IV.34 sc."
    ],
    [
      "IV.35–37 : l’intérêt propre et le commun",
      "Distinguer l’accord nécessaire sous la raison de la coopération réelle entre personnes partiellement passives. Pourquoi un savoir partagé ne se divise-t-il pas comme un objet matériel rare ?"
    ],
    [
      "IV.37 : deux démonstrations",
      "Reconstruire la première par IV.35 cor.1 et IV.26 ; la seconde par III.31 et IV.36. Repérer le rôle différent de l’imitation affective et de l’activité rationnelle."
    ],
    [
      "IV.37 sc.2 : pourquoi des institutions ?",
      "Comparer une convention maintenue par la crainte d’une sanction et une coopération comprise comme utile. Refaire IV.7, III.39 et IV.34 ; préparer le Traité politique sans assimiler droit naturel et droit civil."
    ],
    [
      "IV.38–39 : variation et organisation",
      "Comparer un apprentissage qui multiplie les possibilités d’agir et une stimulation qui les monopolise. Refaire II.14 et la physique de II ; distinguer aptitude et intensité."
    ],
    [
      "IV.39 sc. : continuité individuelle",
      "Reprendre les exemples du poète amnésique et de l’enfant ; distinguer conservation d’un rapport, mémoire biographique et critères modernes d’identité personnelle."
    ],
    [
      "IV.41–44 : trois axes",
      "Comparer une joie localisée, une joie globale et une douleur qui interrompt un excès. Séparer variation, causalité et utilité pour l’ensemble du corps."
    ],
    [
      "IV.45 sc. : plaisir et ascétisme",
      "Reconstruire pourquoi la variété des plaisirs peut être utile à un corps composé. Distinguer rire et raillerie, plaisir et fixation ; éviter de transformer les exemples historiques en règles universelles."
    ],
    [
      "IV.46/50/51 : résister et aider",
      "Comparer opposition motivée par haine, protection motivée par utilité commune et aide issue de la raison. Refaire IV.37 et III.59 sc."
    ],
    [
      "IV.47/54/58 : utilité indirecte",
      "Imaginer une crainte qui retient un désir nuisible ; distinguer le résultat utile de la cause passive. Pourquoi cette régulation ne constitue-t-elle pas encore la vertu ?"
    ],
    [
      "IV.52–57 : image ou puissance",
      "Comparer une louange flatteuse, une objection fondée et la compréhension d’une capacité réelle. Refaire III.25/53 et IV.52–53."
    ],
    [
      "IV.58 : reconnaissance et dépendance",
      "Comparer le plaisir d’une reconnaissance justifiée et la fixation sur l’opinion fluctuante du public. Refaire III.DA30 et IV.37 sc.1."
    ],
    [
      "IV.59–61 : geste et désir",
      "Comparer un geste accompli sous la colère et le même mouvement déterminé par un but compris. Distinguer action physique et action au sens de III.D2."
    ],
    [
      "IV.62/66 : temps et incertitude",
      "Comparer deux projets dont les avantages sont connus en général mais dont les circonstances demeurent incertaines. Refaire II.44 cor.2 et IV.62 sc."
    ],
    [
      "IV.63–64 : le mal et sa connaissance",
      "Distinguer tristesse, jugement de danger et compréhension causale. Expliquer pourquoi la raison peut conduire à éviter un dommage sans être déterminée par la crainte."
    ],
    [
      "IV.67–68 : liberté et finitude",
      "Mettre IV.68 en regard de IV.4. Pourquoi la figure de l’homme libre ne décrit-elle pas un état initial réel ?"
    ],
    [
      "IV.69–71 : fermeté et entraide",
      "Comparer le refus d’un don intéressé, l’acceptation d’une aide nécessaire et le refus d’un péril inutile. Identifier les critères de fermeté et de générosité."
    ],
    [
      "IV.72 : objection de nécessité",
      "Reconstituer la réduction à l’absurde et l’objection du danger imminent. Examiner la tension entre conservation individuelle et généralité de la règle, sans la résoudre artificiellement."
    ],
    [
      "IV.73 : solitude et cité",
      "Comparer l’obéissance par crainte et l’adhésion à une règle comprise comme commune. Refaire IV.37 sc.2 et préparer le TP ; ne pas conclure que toute institution rend libre."
    ],
    [
      "Appendice I–III : même désir, deux genèses",
      "Comparer un désir compris par ses causes et un désir entretenu par une approbation. Refaire III.D2 et IV.23 ; distinguer utilité indirecte et activité."
    ],
    [
      "Appendice IX/XIII/XXV : pédagogie",
      "Comparer un enseignement fondé sur la crainte, la flatterie et la compréhension. Identifier les capacités que chaque relation rend possibles."
    ],
    [
      "Appendice XVII/XVIII : solidarité",
      "Distinguer aide singulière et organisation collective ; relier IV.37 et IV.70–71. Pourquoi la générosité individuelle ne suffit-elle pas à toute tâche commune ?"
    ],
    [
      "Appendice XXVII–XXIX : moyens et fins",
      "Examiner une ressource qui soutient plusieurs capacités puis devient un objet de fixation. Relier IV.38/44/60."
    ],
    [
      "Appendice XXX–XXXII : joie et limite",
      "Recomposer IV.41–44, IV.63 et IV.3–4. Distinguer action possible, événement subi et compréhension de la nécessité ; préparer V.6."
    ]
  ],
  "chains": [
    [
      "Finitude",
      "IV.A1 → IV.3–4 → IV.5–6",
      "Une puissance finie demeure exposée à d’autres puissances."
    ],
    [
      "Transformation",
      "IV.1 + IV.7–8 → IV.14 → IV.15",
      "La vérité doit être envisagée aussi comme affect pour contrarier une passion."
    ],
    [
      "Temporalité",
      "IV.9–13 → IV.16–17",
      "Les images concurrentes modulent la force des désirs."
    ],
    [
      "Transition vers l’éthique",
      "III.7/11 + IV.18 sc. → IV.19–37",
      "La raison cherche l’utile effectif et annonce l’accord des puissances."
    ],
    [
      "Vertu",
      "III.7 → IV.D8 → IV.20–24",
      "L’activité rationnelle est une modalité du conatus."
    ],
    [
      "Connaissance",
      "IV.24–28 + I.15",
      "Le bien suprême est l’intelligibilité de la Nature."
    ],
    [
      "Composition",
      "IV.29–31 → IV.32–35",
      "L’accord positif se distingue de la ressemblance et de l’impuissance commune."
    ],
    [
      "Bien commun",
      "IV.35–36 → IV.37",
      "L’utile rationnel propre s’articule à l’activité d’autrui."
    ],
    [
      "Aptitudes corporelles",
      "II.14 → IV.38–39 → IV.41–44",
      "Élargir les capacités tout en maintenant la cohérence du corps."
    ],
    [
      "Rapports humains",
      "IV.37 → IV.45–46 → IV.50–51",
      "Distinguer la générosité de la haine et de la tristesse imitée."
    ],
    [
      "Connaissance de soi",
      "III.53–55 → IV.49/52–58",
      "Distinguer puissance comprise et image de soi soutenue par la comparaison."
    ],
    [
      "Utilité indirecte",
      "IV.41/43/47/50/54/58",
      "Un affect passif peut limiter un autre affect sans devenir une vertu."
    ],
    [
      "Désir actif",
      "IV.59–61 + III.58–59",
      "Distinguer capacité corporelle, détermination et utile global."
    ],
    [
      "Temps et choix",
      "IV.62 → IV.63–66",
      "L’utilité rationnelle ne dépend pas seulement de l’immédiateté imaginée."
    ],
    [
      "Liberté finie",
      "IV.4 + IV.67–69",
      "La liberté positive est un mode d’activité, non une indépendance absolue."
    ],
    [
      "Liberté commune",
      "IV.35–37 → IV.70–73",
      "L’entraide, la bonne foi et le droit commun peuvent soutenir l’activité."
    ]
  ],
  "civil": [
    [
      "IV.37 sc.1 · désir rationnel et propagation",
      "Promouvoir la compréhension n’est pas imposer son propre tempérament. Spinoza distingue la moralité (désir rationnel du bien) et l’honnêteté (effort rationnel d’amitié)."
    ],
    [
      "IV.37 sc.1 · animaux et limites historiques",
      "Spinoza reconnaît la sensibilité animale, mais subordonne ici les rapports aux animaux à l’utile humain et au droit-puissance. Ce passage et sa formulation dépréciative des femmes doivent rester visibles et discutables, non transposés en prescriptions."
    ],
    [
      "IV.37 sc.2 · droit naturel",
      "Le droit de nature est pensé à partir de la puissance et de la nécessité, non comme permission morale. L’inconstance passionnelle rend l’accord spontané insuffisant."
    ],
    [
      "IV.37 sc.2 · constitution de la cité",
      "Les individus se garantissent mutuellement une règle commune ; la cité revendique le pouvoir de juger et de sanctionner. IV.7 explique l’efficacité affective des sanctions. Ce cadre ne remplace pas l’analyse ultérieure du TP."
    ],
    [
      "IV.37 sc.2 · catégories civiles",
      "Justice, propriété, mérite et faute se déterminent dans un ordre institutionnel commun. Ce sont des rapports extrinsèques, non des attributs de l’essence de l’esprit."
    ]
  ],
  "evaluation": [
    [
      "Joie / tristesse",
      "IV.41",
      "Direction de la variation",
      "Ne suffit pas à établir l’activité ou l’utilité globale."
    ],
    [
      "Gaieté / plaisir local",
      "IV.42–44",
      "Distribution dans le corps et disponibilité d’autres capacités",
      "Un plaisir local peut devenir nuisible sans cesser d’être une joie."
    ],
    [
      "Haine / générosité",
      "IV.45–46",
      "Rapport à la puissance d’autrui",
      "La résistance rationnelle n’exige pas de haine."
    ],
    [
      "Commisération / aide rationnelle",
      "IV.50",
      "Cause du geste",
      "Secourir reste possible sans tristesse imitée."
    ],
    [
      "Humilité / connaissance des limites",
      "IV.53",
      "Tristesse comparative ou compréhension",
      "La connaissance d’une limite peut seconder la puissance."
    ],
    [
      "Repentir / régulation",
      "IV.54",
      "Valeur directe ou utilité indirecte",
      "Une passion peut favoriser la transition sans être une vertu."
    ],
    [
      "Gloire / vaine gloire",
      "IV.58",
      "Source du contentement",
      "Reconnaissance compatible avec la raison ou dépendance à l’opinion."
    ]
  ],
  "freedom": [
    [
      "Désirer",
      "IV.59–61",
      "Transformer la détermination du geste, non supprimer le désir."
    ],
    [
      "Anticiper",
      "IV.62/65–66",
      "Comparer les conséquences sans prétendre connaître adéquatement toutes les durées."
    ],
    [
      "Vivre",
      "IV.63/67–68",
      "Privilégier l’utile positif plutôt que la seule crainte."
    ],
    [
      "Résister",
      "IV.69",
      "Éviter ou affronter un danger selon la même fermeté."
    ],
    [
      "Recevoir et donner",
      "IV.70–71",
      "Distinguer aide, reconnaissance et obligation intéressée."
    ],
    [
      "S’accorder",
      "IV.72–73",
      "Comprendre les conditions communes de la liberté, et les tensions de la bonne foi."
    ]
  ],
  "appendix": [
    [
      1,
      "Deux genèses du désir",
      "III.D1–3/7, IV.2–5",
      "Un désir s’explique soit par la nature propre de l’individu, soit par son rapport aux autres causes naturelles.",
      "La nécessité vaut dans les deux cas ; activité ne signifie pas libre arbitre."
    ],
    [
      2,
      "Désir actif et désir passif",
      "III.1/3/58–59, IV.5/23",
      "La différence porte sur l’adéquation causale et cognitive, non sur la présence ou l’absence de désir.",
      "Une passion est un effet réel et non un défaut moral."
    ],
    [
      3,
      "Valeur des désirs",
      "IV.23–27/41–44",
      "Les désirs rationnels sont utiles par leur principe ; les désirs passifs peuvent avoir des effets favorables ou nuisibles.",
      "Ne pas déduire que toute passion est mauvaise."
    ],
    [
      4,
      "Perfectionner l’entendement",
      "II.40 sc.2, IV.26–28/37, V.25–27 à venir",
      "La compréhension de la Nature est l’activité suprême ; la connaissance intuitive est annoncée comme source de béatitude.",
      "Le chapitre annonce V ; il n’en remplace pas la démonstration."
    ],
    [
      5,
      "Le critère de l’utile",
      "IV.D1–2/26–27",
      "Une chose est évaluée suivant ce qu’elle permet ou empêche de comprendre et de vivre rationnellement.",
      "La connaissance requiert aussi des conditions corporelles et sociales."
    ],
    [
      6,
      "Finitude et causes extérieures",
      "IV.2–6/23",
      "En tant qu’actif, l’individu exprime sa vertu ; en tant que partie finie, il doit composer avec d’autres causes.",
      "Ce n’est ni l’attribution de toute faute à autrui ni la négation de nos responsabilités."
    ],
    [
      7,
      "Milieux favorables et contraires",
      "IV.29–35/38–39",
      "Le milieu peut soutenir les capacités propres ou contraindre à des transformations profondes. L’accord se juge par les rapports effectifs.",
      "Il ne s’agit pas de rechercher seulement des personnes semblables."
    ],
    [
      8,
      "Usage et protection",
      "IV.D1–2/19/37 sc.2/69",
      "L’individu cherche les moyens utiles et écarte les obstacles en vertu de son droit naturel.",
      "Le droit-puissance ne constitue pas une autorisation juridique ou morale de nuire ; distinguer état naturel et civil."
    ],
    [
      9,
      "Éduquer à l’activité propre",
      "IV.35–37",
      "Aider autrui à comprendre par lui-même renforce le bien commun plus durablement que le maintenir sous dépendance.",
      "L’autonomie reste relationnelle ; l’éducateur ne devient pas cause souveraine."
    ],
    [
      10,
      "Contrariétés passionnelles",
      "IV.32–34/45",
      "L’hostilité entre humains est d’autant plus redoutable que leurs capacités d’action sont importantes.",
      "La puissance commune n’est donc pas spontanément bénéfique."
    ],
    [
      11,
      "Générosité contre haine",
      "III.43/59 sc., IV.46",
      "L’effort rationnel cherche à transformer la relation plutôt qu’entretenir le cycle de l’hostilité.",
      "Aucune obligation de s’exposer à un danger ; IV.69."
    ],
    [
      12,
      "Solidité des liens",
      "IV.35–37/40/73",
      "Des liens durables et une organisation commune peuvent augmenter les possibilités d’agir des individus.",
      "Le tout social n’abolit pas les singularités."
    ],
    [
      13,
      "Art des relations et éducation",
      "III.27/40, IV.46/63/73",
      "La diversité réelle des tempéraments requiert de la vigilance pour ne pas reproduire leurs affects hostiles. Spinoza examine les conséquences d’une éducation par reproches.",
      "Accepter l’existence des différences ne signifie pas accepter toute conduite ; les exemples familiaux sont historiques."
    ],
    [
      14,
      "Bilan de la vie sociale",
      "IV.35 sc./40/46/73",
      "Malgré les conflits passionnels, les ressources et possibilités ouvertes par la coopération rendent la vie commune préférable en général.",
      "Ne pas généraliser à chaque groupe ou relation particulière."
    ],
    [
      15,
      "Justice et concorde",
      "IV.37 sc.1–2/46 sc./73 sc.",
      "La stabilité de l’existence commune exige équité, institutions et conduite orientée vers le bien partagé.",
      "Les coutumes reçues et la religion sont à lire dans leur contexte ; aucune coutume n’est rendue rationnelle par son existence."
    ],
    [
      16,
      "Accord apparent par la crainte",
      "IV.7/37 sc.2/50/63",
      "Une menace peut produire une conduite conforme sans produire une compréhension commune ; la commisération peut aussi motiver une aide passive.",
      "Distinguer efficacité sociale, bonne foi et activité rationnelle."
    ],
    [
      17,
      "Pauvreté et responsabilité commune",
      "IV.35–37/70–73",
      "L’aide individuelle rencontre des limites structurelles de ressources et de capacité ; l’assistance aux indigents relève donc de l’organisation collective.",
      "Le chapitre ne prescrit pas un dispositif institutionnel contemporain particulier."
    ],
    [
      18,
      "Bienfaits et gratitude",
      "IV.70–71 sc.",
      "Recevoir ou rendre un bienfait exige de discerner l’aide réelle et les attentes susceptibles de créer une dépendance.",
      "Ni refus systématique du secours ni dette inconditionnelle."
    ],
    [
      19,
      "Fragilité des attachements passionnels",
      "III.31/35/38, IV.44",
      "Un amour dépendant de représentations extérieures instables peut se retourner et alimenter la discorde.",
      "Ne pas assimiler toute affection sensible ou tout amour incarné à la haine."
    ],
    [
      20,
      "Union et liberté intérieure",
      "IV.37/44, III.35",
      "Spinoza envisage une union soutenue par une finalité commune d’éducation des enfants et par l’activité intérieure des partenaires plutôt que par la seule apparence.",
      "Modèle matrimonial historiquement situé ; ne pas le présenter comme norme universelle contemporaine."
    ],
    [
      21,
      "Flatterie et fausse concorde",
      "IV.48–49/57",
      "La flatterie peut stabiliser une relation en confirmant une image inadéquate de soi.",
      "Distinguer reconnaissance fondée et approbation instrumentale."
    ],
    [
      22,
      "Mésestime et orgueil",
      "IV.55–57",
      "Ces deux extrêmes ont une structure apparentée : l’image de soi dépend d’une comparaison inadéquate.",
      "Ne pas confondre modestie, connaissance des limites et mésestime."
    ],
    [
      23,
      "Honte et dissimulation",
      "III.DA31, IV.58 sc.",
      "La honte peut réguler les conduites visibles sans transformer la cause qui les produit.",
      "Ce bénéfice conditionnel ne fait pas de la honte une vertu."
    ],
    [
      24,
      "Indignation et droit commun",
      "IV.37 sc.2/45/51",
      "La sanction d’un dommage ne doit pas se réduire à une vengeance exercée à titre privé ; la justice présuppose une organisation commune.",
      "L’indignation technique désigne une haine, non toute critique argumentée d’une injustice."
    ],
    [
      25,
      "Transmettre par la joie",
      "III.DA43–44, IV.37 sc.1/46/63",
      "Aider à comprendre requiert de ne pas confondre l’activité d’autrui avec l’admiration portée au maître. L’enseignement cherche à susciter des capacités plutôt qu’à exploiter le blâme.",
      "Un désaccord argumenté reste possible ; la joie n’est pas une stratégie de flatterie."
    ],
    [
      26,
      "Rapports au non-humain",
      "IV.37 sc.1, III.57 sc.",
      "Spinoza réserve ici l’amitié et la communauté rationnelle aux humains et subordonne les autres êtres à l’utile humain.",
      "Tension avec l’immanence et la reconnaissance de la sensibilité animale ; thèse historique à discuter, non prescription écologique ou morale."
    ],
    [
      27,
      "Entretenir les aptitudes du corps",
      "II.14/physique après 13, IV.38–39",
      "La diversité des besoins d’un corps composé appelle des ressources variées ; cette organisation soutient la diversité de la perception et de la pensée.",
      "Ce n’est pas une théorie nutritionnelle moderne ni une hiérarchie entre corps et esprit."
    ],
    [
      28,
      "Argent, signe et fixation imaginative",
      "III.14–16/56, IV.35 sc./44",
      "Les échanges répondent à la finitude des individus ; la monnaie peut cependant devenir l’image à laquelle on rapporte presque toute satisfaction.",
      "Distinguer fonction économique et fixation affective."
    ],
    [
      29,
      "Richesse comme moyen ou fin",
      "IV.26–27/44/60",
      "L’accumulation peut devenir une source de prestige au détriment de la conservation effective du corps. Le chapitre oppose cet usage à celui des ressources réglé sur les besoins.",
      "Ne pas assimiler pauvreté et vertu ni convertir cette critique en règle financière universelle."
    ],
    [
      30,
      "Joie, excès et présent",
      "IV.41–44/60/62–66",
      "Une joie peut exprimer un gain réel mais partiel, soutenu par des causes indifférentes à l’utilité de l’ensemble. La raison considère les conséquences et les autres capacités.",
      "Distinguer valeur directe de la joie, effets indirects et activité."
    ],
    [
      31,
      "Critique de la superstition triste",
      "IV.45 sc.2/63/67",
      "La douleur ne possède pas une valeur morale intrinsèque ; une joie orientée par la compréhension de l’utile ne mérite pas d’être condamnée.",
      "Ne pas confondre cette affirmation avec la recherche de tout plaisir ni avec une obligation d’être joyeux."
    ],
    [
      32,
      "Finitude et accord avec la nécessité",
      "I.29, II.44, IV.3–4/73 sc., V.6 à venir",
      "L’individu peut comprendre la limite de ses moyens et ce qui excède sa puissance, après avoir considéré ce qu’il pouvait effectivement faire. Cette compréhension transforme son rapport à l’événement.",
      "Ni fatalisme ni promesse d’invulnérabilité ; distinguer compréhension de la nécessité et renoncement à agir."
    ]
  ],
  "appendixThemes": [
    [
      "I–VIII",
      "Désir, connaissance et finitude",
      "Comprendre les causes et discerner l’utile."
    ],
    [
      "IX–XVI",
      "Éducation, concorde et passions",
      "Former des relations qui augmentent les capacités."
    ],
    [
      "XVII–XXV",
      "Solidarité, intimité et reconnaissance",
      "Examiner les conditions matérielles et affectives des liens."
    ],
    [
      "XXVI–XXIX",
      "Nature, corps et ressources",
      "Distinguer ce qui soutient les aptitudes de ce qui les monopolise."
    ],
    [
      "XXX–XXXII",
      "Joie et nécessité",
      "Articuler utilité globale, affirmation de la vie et limites."
    ]
  ]
};
  function spinozaEthicsFourthPanel(){
    const d=spinozaEthicsFourth, source='https://fr.wikisource.org/wiki/Éthique_(Appuhn,_1913)/Quatrième_partie_:_De_la_servitude_de_l’homme';
    const table=(label,heads,rows,attr)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr '+attr+'="'+safe(r[0])+'"><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const groups=[[1,4,'Image et finitude'],[5,8,'Force, contrariété et valeur'],[9,13,'Temps et modalités'],[14,18,'Vérité, désir et limites de la raison'],[19,24,'Conatus et vertu'],[25,28,'Connaissance et bien suprême'],[29,34,'Accord et contrariété'],[35,37,'Raison, bien commun et cité'],[38,40,'Corps, aptitudes et concorde'],[41,44,'Joie, tristesse et excès'],[45,51,'Rapports affectifs à autrui'],[52,57,'Connaissance de soi'],[58,58,'Gloire et reconnaissance'],[59,61,'Désir rationnel'],[62,66,'Temps, bien et choix'],[67,69,'Liberté et fermeté'],[70,73,'Reconnaissance, bonne foi et cité']];
    return '<div data-a1-spinoza-ethics-fourth><h4>Partie IV · comprendre les limites de notre puissance</h4><p>Pourquoi reconnaître un bien ne suffit-il pas toujours à le poursuivre ? <a href="'+safe(source)+'" target="_blank" rel="noopener noreferrer">Appuhn 1913, partie IV</a>. La carte distingue les passages annotés et ceux encore ouverts.</p>'+table('Carte de IV',['Passage','Problème','État'],d.blocks,'data-a1-spinoza-ethics-iv-block')+'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-preface><summary>Préface · six opérations</summary><div class="bodytext">'+table('Préface',['Repère','Reconstruction'],d.preface,'data-a1-spinoza-ethics-iv-preface-unit')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ethics-iv-premises><summary>Prémisses · 8 définitions et 1 axiome</summary><div class="bodytext">'+table('Définitions',['Repère','Notion','Comprendre','Distinction'],d.defs,'data-a1-spinoza-ethics-iv-def')+table('Axiome',['Repère','Notion','Fonction','Limite'],d.axiom,'data-a1-spinoza-ethics-iv-axiom')+'</div></details><h4>Assimiler · IV.1–73</h4>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-group><summary>IV.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+d.props.slice(a-1,b).map(([n,t,p,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-prop="'+n+'"><summary>IV.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis :</b> '+safe(p)+'</p><p><b>Reconstruction :</b> '+safe(r)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-proof><summary>Recomposer · les dépendances</summary><div class="bodytext">'+table('Dépendances principales de IV',['Proposition','Appuis','Résultat'],d.props.map(([n,t,p])=>['IV.'+n,p,t]),'data-a1-spinoza-ethics-iv-dependency')+'</div></details><h4>Relier · seize chaînes de raisonnement</h4>'+table('Chaînes argumentatives',['Problème','Repères','Résultat'],d.chains,'data-a1-spinoza-ethics-iv-chain')+'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-civil><summary>IV.37 · les deux scolies et la cité</summary><div class="bodytext">'+table('Du bien commun au droit civil',['Repère','Reconstruction'],d.civil,'data-a1-spinoza-ethics-iv-civil-unit')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ethics-iv-evaluation><summary>Évaluer · sept distinctions pour ne pas moraliser les affects</summary><div class="bodytext">'+table('Trois axes : variation, causalité et utilité',['Contraste','Repère','Critère','Limite'],d.evaluation,'data-a1-spinoza-ethics-iv-evaluation-unit')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ethics-iv-freedom><summary>Recomposer · six dimensions de la liberté finie</summary><div class="bodytext">'+table('La figure de l’homme libre',['Dimension','Repère','Critère'],d.freedom,'data-a1-spinoza-ethics-iv-freedom-unit')+'</div></details><h4>Recomposer · l’appendice de IV</h4><p>Spinoza rassemble ici les résultats auparavant dispersés dans l’ordre des démonstrations. Les cinq ensembles ci-dessous sont éditoriaux ; les 32 chapitres restent dans leur ordre original. Les appuis sont des rapprochements Atlas, sauf renvoi explicite du texte.</p>'+table('Carte de l’appendice',['Chapitres','Territoire','Question pratique'],d.appendixThemes,'data-a1-spinoza-ethics-iv-appendix-theme')+[[1,8,'Désir et connaissance'],[9,16,'Éducation et concorde'],[17,25,'Solidarité et relations'],[26,29,'Corps et ressources'],[30,32,'Joie et nécessité']].map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-appendix-group><summary>Ch. '+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+d.appendix.slice(a-1,b).map(([n,t,p,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-iv-appendix-chapter="'+n+'"><summary>Ch. '+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis et rapprochements :</b> '+safe(p)+'</p><p><b>Comprendre :</b> '+safe(r)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('')+'<h4>Ateliers</h4>'+d.labs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ethics-iv-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Lecture Appuhn par fenêtres : préface, huit définitions, axiome, IV.1–73 et appendice (32 chapitres). Les exemples et regroupements Atlas sont éditoriaux. Latin, notes exhaustives et confrontation à Deleuze restent ouverts.</p></div>';
  }
  const spinozaEthicsFifth={
  "blocks": [
    [
      "Préface",
      "Critique de la maîtrise absolue des passions",
      "Étudiée"
    ],
    [
      "Axiomes",
      "Contrariété et puissance causale",
      "Étudiés"
    ],
    [
      "V.1–4",
      "Ordre des idées et connaissance des affects",
      "Annotées"
    ],
    [
      "V.5–10",
      "Nécessité, durée et organisation des affects",
      "Annotées"
    ],
    [
      "V.11–20",
      "Stabilisation des idées et amour envers Dieu",
      "Annotées"
    ],
    [
      "V.21–23",
      "Durée, mémoire et éternité",
      "Annotées"
    ],
    [
      "V.24–31",
      "Troisième genre de connaissance",
      "Annotées"
    ],
    [
      "V.32–36",
      "Amour intellectuel de Dieu",
      "Annotées"
    ],
    [
      "V.37–42",
      "Éternité et béatitude",
      "Annotées"
    ]
  ],
  "preface": [
    [
      "Deux questions",
      "Spinoza annonce d’abord la puissance de la raison à l’égard des passions, puis la liberté de l’esprit ou béatitude. V.20 sc. marque cette articulation."
    ],
    [
      "Limites de l’enquête",
      "Il ne traite pas ici de la méthode logique ni de la médecine, mais déduit les ressources de la connaissance de l’esprit."
    ],
    [
      "Stoïciens",
      "Il discute la thèse d’une domination entière des affects par la volonté : le recours à l’exercice et à l’habitude révèle déjà le problème de cette maîtrise supposée."
    ],
    [
      "Descartes",
      "La glande pinéale, les esprits animaux et l’association habituelle de mouvements et de volitions constituent le modèle discuté des Passions de l’âme. Spinoza en reconstruit l’ambition avant de la contester."
    ],
    [
      "Objection causale",
      "Une pensée et un mouvement n’ont pas de commune mesure permettant de calculer leur interaction. III.2 exclut la causalité entre attributs ; II.48 exclut une faculté absolue de vouloir."
    ],
    [
      "Puissance de connaître",
      "Le remède ne procède pas d’un commandement de l’esprit sur le corps, mais de la production d’idées adéquates. La finitude établie en IV.4 demeure."
    ]
  ],
  "axioms": [
    [
      "A1",
      "Contrariété",
      "Des déterminations opposées dans un même sujet requièrent un changement jusqu’à disparition de la contrariété.",
      "Ne présuppose pas la victoire immédiate de la raison."
    ],
    [
      "A2",
      "Puissance de la cause",
      "La puissance de l’effet se définit par celle de sa cause dans la mesure où l’essence de l’effet s’explique par cette cause (III.7).",
      "La restriction causale importe ; ne pas convertir en addition chiffrée."
    ]
  ],
  "props": [
    [
      1,
      "Deux expressions d’un même ordre",
      "II.6–7 et cor., II.18, III.2",
      "L’ordre des idées et celui des affections corporelles se correspondent. Un nouvel enchaînement intelligible possède donc son expression corporelle sans action de la pensée sur l’étendue.",
      "Ne pas transformer la corrélation en causalité entre attributs ni supposer un esprit extérieur au corps."
    ],
    [
      2,
      "Délier l’affect de l’objet attribué",
      "III.DA6–7",
      "L’amour et la haine ont pour forme une joie ou une tristesse rapportée à une cause extérieure. Modifier cette attribution et joindre l’affect à d’autres pensées retire cette forme et les fluctuations qui en dépendent.",
      "Le retrait de l’attribution ne signifie pas que toute variation de puissance disparaît ou qu’une cause extérieure n’a joué aucun rôle."
    ],
    [
      3,
      "Connaître une passion",
      "III déf. générale, II.21 sc., III.3",
      "La passion, considérée mentalement, est une idée confuse. La connaissance adéquate de cette affection n’est pas une représentation extérieure qui viendrait commander l’affect : elle en transforme le statut causal dans la mesure où elle est adéquate. Le corollaire introduit un degré de moindre passivité.",
      "Nommer une émotion n’est pas encore la comprendre adéquatement ; ne pas promettre la disparition instantanée de la souffrance. V.4 sc. et V.20 sc. limitent la portée pratique."
    ],
    [
      4,
      "Toute affection comporte du connaissable",
      "II.38, II.12, lemme 2 après II.13, I.36, II.40 ; sc. V.2, IV.59/61, III.31 sc., IV.37 sc.1",
      "Les propriétés communes aux corps rendent possible au moins une compréhension partielle de chaque affection. Le scolie relie cette connaissance à une transformation de l’attribution et du désir : l’appétit de faire vivre autrui d’une certaine façon peut procéder d’ambition ou de l’utile rationnel commun.",
      "Quelque concept clair n’est pas une connaissance exhaustive de la rencontre singulière. L’ambition et la moralité technique ne sont pas identiques par leur cause."
    ],
    [
      5,
      "L’intensité de la cause imaginée isolée",
      "III.49, IV.11, II.35 sc.",
      "Attribuer un événement à une cause imaginée indépendante concentre l’affect sur elle, davantage que lorsqu’elle est pensée sous une modalité ou dans son réseau causal.",
      "Toutes choses égales ; distinguer V.5 de IV.11, qui compare des modalités entre elles."
    ],
    [
      6,
      "Comprendre la nécessité singulière",
      "I.28–29, V.5, III.48",
      "L’événement dépend d’un enchaînement indéfini de causes. Le connaître comme nécessaire réduit la fixation sur une cause isolée. Le scolie insiste sur la compréhension appliquée aux situations singulières et non sur la seule formule abstraite de nécessité.",
      "Comprendre n’est ni approuver ni s’abstenir d’agir ; ne pas imposer cette démarche à quelqu’un qui souffre."
    ],
    [
      7,
      "La durée comme ressource de la raison",
      "II.17, IV.6/9, II.40 sc.2/38, V.A1",
      "Les affects liés à une chose absente perdent le soutien de sa présence ; ceux issus de la raison se rapportent aux propriétés communes, toujours présentes à la pensée. Dans le temps, les premiers peuvent s’accommoder aux seconds.",
      "Comparaison temporelle sous conditions : une passion alimentée par une cause extérieure présente peut demeurer plus forte (IV.15)."
    ],
    [
      8,
      "Convergence des causes",
      "III.7, IV.5, V.A2",
      "Plusieurs causes concourant effectivement à une même affection peuvent en augmenter la force.",
      "Ne pas en faire une loi arithmétique ou supposer que toutes les causes ont la même puissance."
    ],
    [
      9,
      "Pluraliser les rapports d’un affect",
      "IV.26–27, III.7/48, II.11",
      "À intensité totale égale, une affection rapportée simultanément à davantage de causes occupe l’esprit moins exclusivement, et la fixation sur chacune diminue.",
      "V.8 compare la force totale ; V.9 compare des affects également grands selon la répartition des causes et leurs effets sur la pensée."
    ],
    [
      10,
      "Organiser l’imagination par la raison",
      "IV.30/27/26, II.40 sc.2/47 sc., V.1/7, II.18",
      "Lorsque les passions contraires ne dominent pas, nous pouvons enchaîner des idées adéquates et leurs expressions corporelles. Le scolie propose de mémoriser des règles rationnelles, les associer aux situations courantes et envisager les ressources positives permettant de répondre aux offenses.",
      "Condition explicite de disponibilité ; ni refoulement ni affirmation magique. Les règles soutiennent la compréhension, elles ne la remplacent pas."
    ],
    [
      11,
      "Fréquence d’une image",
      "V.8",
      "Une image rapportée à plusieurs objets dispose de davantage d’occasions d’être réactivée et d’occuper l’esprit.",
      "Fréquence et intensité ne sont pas des preuves de vérité."
    ],
    [
      12,
      "Associer l’imagination aux notions communes",
      "II.40 sc.2/18, V.11",
      "Les propriétés communes, disponibles dans des rencontres variées, offrent des points de liaison répétés avec les images singulières.",
      "L’image ne devient pas adéquate par répétition ; c’est la relation à la connaissance qui importe."
    ],
    [
      13,
      "Réseaux de réactivation",
      "II.18",
      "Plus une image est jointe à d’autres, plus les rencontres peuvent la réveiller.",
      "Distinguer ce mécanisme associatif de la déduction rationnelle ; il peut aussi entretenir une passion."
    ],
    [
      14,
      "Rapporter les affections à l’idée de Dieu",
      "V.4, I.15",
      "Chaque affection comporte du connaissable ; toute chose est en Dieu et se conçoit par lui. Les rencontres peuvent ainsi être rapportées à l’intelligibilité de la Nature.",
      "Dieu n’est pas une cause extérieure transcendante ; le renvoi ne consiste pas à répéter un nom religieux."
    ],
    [
      15,
      "Amour envers Dieu",
      "III.53, V.14, III.DA6",
      "Comprendre adéquatement soi-même et ses affections produit une joie accompagnée de l’idée de la Nature. Spinoza en déduit un amour envers Dieu qui croît avec cette compréhension.",
      "Distinguer cet amour étudié dans la vie présente de l’amour intellectuel issu du troisième genre (V.32–36)."
    ],
    [
      16,
      "Un amour soutenu par les rencontres",
      "V.14–15/11",
      "Si les affections corporelles sont rapportées à l’idée de Dieu, elles offrent autant de voies pour réactiver la joie qui accompagne la compréhension.",
      "La proposition décrit la force d’un amour ainsi constitué, non un état déjà atteint par toute personne."
    ],
    [
      17,
      "Dieu sans passions",
      "II.32/D4, III déf. générale, I.20 cor.2, III.DA2–3/6–7",
      "La réalité infinie ne passe pas d’un degré de perfection à un autre et ses idées, considérées en elle, sont adéquates. Elle ne pâtit donc pas et n’éprouve ni amour ni haine au sens affectif ordinaire.",
      "La difficulté de l’amour intellectuel de Dieu sera traitée en V.35–36 : ne pas confondre transition et perfection éternelle."
    ],
    [
      18,
      "L’objection de la cause de la tristesse",
      "II.46–47, III.3/59/DA7, V.3",
      "L’idée adéquate de Dieu ne peut déterminer une tristesse active. Le scolie répond à l’objection : comprendre les causes de la tristesse transforme la passivité dans la mesure même où elles sont comprises.",
      "Restriction à Dieu adéquatement conçu ; une représentation religieuse inadéquate peut susciter de la haine. La compréhension n’abolit pas automatiquement la douleur."
    ],
    [
      19,
      "Amour sans réciprocité passionnelle",
      "V.17 cor., III.19/28",
      "Exiger d’être aimé en retour reviendrait à attribuer à Dieu une transition affective dont sa nature infinie exclut la possibilité.",
      "Ne pas confondre avec l’identité de l’amour intellectuel développée en V.36."
    ],
    [
      20,
      "Un amour non exclusif et les cinq remèdes",
      "IV.28/36–37, III.DA23/35 sc./31, V.18 ; sc. V.2–4/7/9–14/15–16, IV.5",
      "La connaissance de la Nature est un bien non exclusif ; imaginer d’autres personnes le partageant peut renforcer notre amour au lieu de susciter envie ou jalousie. Le scolie rassemble les cinq ressources de transformation et clôt l’étude de la vie présente.",
      "Les passions ne sont pas toutes supprimées : l’activité peut devenir prépondérante. L’amour considéré ici avec le corps ne doit pas être confondu avec son statut sous l’éternité."
    ],
    [
      21,
      "Imagination et mémoire dans la durée",
      "II.8 cor./26/17 sc./18 sc.",
      "Imaginer un objet comme actuellement présent et se souvenir de lui supposent les affections du corps existant. L’ordre mémoriel appartient donc à la durée de ce corps.",
      "Le texte écarte la survie de la mémoire biographique ; il ne nie pas encore toute éternité de l’esprit."
    ],
    [
      22,
      "L’idée éternelle de l’essence du corps",
      "I.25/A4/16, II.3",
      "Dieu est cause de l’essence aussi bien que de l’existence des modes. La conception de l’essence de ce corps singulier par la nature divine a une nécessité qui ne relève pas de sa durée actuelle.",
      "Il s’agit de l’essence de ce corps, non d’une âme générique détachée de tout corps ; distinguer essence et existence dans la durée."
    ],
    [
      23,
      "Quelque chose de l’esprit est éternel",
      "V.22, II.13/8 cor., I.D8 ; sc. V.21",
      "L’idée de l’essence du corps appartient à l’essence de l’esprit. Sa nécessité ne dépend pas de la durée du corps ; quelque chose de l’esprit possède ainsi un statut éternel. Le scolie relie l’expérience de cette éternité à l’exercice de l’entendement et aux démonstrations.",
      "Ni souvenir d’une existence antérieure ni prolongation indéfinie de la personne après la mort. La nature du rapport entre connaissance et éternité demeure une difficulté interprétative réelle."
    ],
    [
      24,
      "Connaître le singulier, connaître Dieu",
      "I.25 cor.",
      "Les choses singulières sont des expressions déterminées des attributs de Dieu ; saisir leurs essences revient à mieux comprendre la réalité dont elles dépendent.",
      "Accumuler des observations particulières n’est pas encore connaître leur essence adéquatement."
    ],
    [
      25,
      "La science intuitive comme vertu suprême",
      "II.40 sc.2, V.24, IV.28/D8, III.7",
      "Le troisième genre part de la connaissance adéquate des attributs pour saisir l’essence d’une chose singulière. Puisque cette connaissance approfondit celle de Dieu, elle constitue l’exercice suprême du conatus de l’esprit.",
      "L’intuition technique n’est ni pressentiment, ni perception immédiate sans justification ; reprendre l’exemple des nombres proportionnels en II.40 sc.2."
    ],
    [
      26,
      "L’aptitude qui soutient le désir de connaître",
      "III.DA1",
      "Être davantage apte à connaître intuitivement signifie être davantage déterminé à cette activité. Le désir exprime cette disposition même.",
      "Ne pas convertir cette implication en loi psychologique selon laquelle toute expertise rend nécessairement curieux."
    ],
    [
      27,
      "Le contentement suprême",
      "IV.28, V.24–25, III.DA2/25, II.43",
      "L’activité cognitive suprême implique une joie accompagnée de la connaissance de sa propre puissance. C’est le contentement de soi porté à sa forme la plus haute.",
      "Ne pas confondre ce contentement avec la louange ni avec une émotion intense ; V.33 sc. distinguera passage et perfection éternelle."
    ],
    [
      28,
      "De la raison à la connaissance intuitive",
      "II.40 sc.2, III.DA1",
      "Une connaissance adéquate ne peut être déduite d’idées mutilées prises comme telles. Le désir du troisième genre procède donc de l’activité rationnelle, et non du premier genre.",
      "La rencontre imaginative peut occasionner une enquête, mais elle n’en est pas le fondement adéquat. V.28 n’établit pas à lui seul un cursus chronologique universel."
    ],
    [
      29,
      "Deux façons de concevoir une chose actuelle",
      "V.21/23, II.26/44 cor.2/13/45 sc., I.D8",
      "L’esprit peut considérer une chose à partir de sa présence dans le temps ou à partir de sa nécessité dans la Nature. La seconde considération dépend de la conception éternelle de l’essence de son corps.",
      "Sub specie aeternitatis ne veut pas dire oublier l’existence singulière au profit d’un universel abstrait. La raison aussi conçoit sous l’aspect de l’éternité (II.44 cor.2)."
    ],
    [
      30,
      "Se comprendre en Dieu",
      "I.D8, V.29",
      "Se connaître ainsi, et connaître son corps, implique de concevoir ces réalités par la nécessité de Dieu. L’esprit comprend donc son inscription dans la Nature plutôt que sa séparation d’avec elle.",
      "Ne pas assimiler cette conscience à une fusion qui abolirait toute distinction entre mode fini et substance infinie."
    ],
    [
      31,
      "L’esprit éternel, cause formelle de l’intuition",
      "V.29/21/23/30, II.46/40/40 sc.2, III.D1",
      "La connaissance adéquate de Dieu appartient à l’esprit en tant qu’éternel ; les connaissances intuitives qui en découlent s’expliquent par ce même rapport. L’esprit en est cause adéquate ou formelle. Le scolie autorise une présentation comme si cette connaissance commençait dans le temps.",
      "La genèse pédagogique dans la durée est une fiction d’exposition explicitement reconnue ; elle n’est pas le commencement réel de l’éternité."
    ],
    [
      32,
      "L’amour intellectuel issu de l’intuition",
      "V.27/30, III.DA25/6, V.29",
      "La compréhension intuitive réjouit l’esprit par sa propre activité, accompagnée de l’idée de Dieu comme cause. Le corollaire distingue cet amour de celui qui dépend d’une présence imaginée.",
      "Le mot amour conserve une difficulté : V.33 sc. précisera que l’éternité exclut une transition réelle."
    ],
    [
      33,
      "Éternité de l’amour intellectuel",
      "V.31, I.A3 ; sc. V.32",
      "L’amour issu d’une connaissance éternelle possède lui-même ce statut. Le scolie distingue la représentation fictive d’un commencement et la possession éternelle de la perfection qui définit la béatitude.",
      "Ne pas représenter un sentiment agréable qui durerait pour toujours : la joie ordinaire est une transition (III.DA2), la béatitude est ici perfection possédée."
    ],
    [
      34,
      "Les passions appartiennent à la durée",
      "II.17 sc./16 cor.2, III déf. générale, V.21",
      "Les passions en tant qu’images expriment l’état présent du corps. Le corollaire en distingue l’amour intellectuel ; le scolie dénonce la confusion entre éternité et survivance de l’imagination.",
      "La limitation de la passion à la durée n’implique pas que le corps serait un obstacle à la connaissance : voir V.39."
    ],
    [
      35,
      "L’amour intellectuel infini de Dieu",
      "I.D6/11/D1, II.D6/3, V.32 cor.",
      "La réalité infinie comporte la connaissance de sa propre perfection et de sa causalité. Spinoza appelle amour intellectuel cette affirmation qui ne suppose aucun passage d’un état à un autre.",
      "Résoudre la tension avec V.17 par la distinction entre passion et affirmation intellectuelle éternelle ; aucun Dieu personnel ému par un événement."
    ],
    [
      36,
      "L’amour du mode comme expression de l’amour infini",
      "V.32 et cor./35, III.3, I.25 cor., II.11 cor. ; sc. I.15/II.47 sc.",
      "L’activité adéquate de l’esprit est celle de Dieu expliquée sous le rapport de ce mode singulier. L’amour intellectuel humain est ainsi une partie de l’amour infini. Le corollaire identifie les deux rapports plutôt que de poser une réciprocité entre personnes. Le scolie distingue la preuve générale de la dépendance et sa saisie dans une essence singulière.",
      "L’identité porte sur l’acte intellectuel considéré sous deux rapports ; elle n’identifie pas la totalité du mode humain à la substance infinie."
    ],
    [
      37,
      "Ce qui ne peut contredire une vérité éternelle",
      "V.29/33 ; sc. IV.A1",
      "La nécessité éternelle de cet amour exclut qu’une cause puisse rendre fausse la vérité dont il procède. Le scolie restreint l’axiome de la puissance extérieure supérieure aux choses considérées dans le temps et le lieu.",
      "Aucune invulnérabilité physique ou psychique de l’individu dans la durée ; IV.4 demeure pleinement valable."
    ],
    [
      38,
      "Connaissance et moindre crainte de la mort",
      "II.11, V.29/23/37, IV.30 ; sc. IV.39/V.27",
      "Plus l’esprit connaît adéquatement, plus son activité est considérée sous l’éternité et moins les passions contraires à sa nature le dominent. Le scolie reprend la difficulté de la mort posée en IV.39.",
      "La comparaison des parties n’est ni une mesure de l’âme ni une promesse de ne plus craindre la mort."
    ],
    [
      39,
      "Les aptitudes du corps et l’éternité",
      "IV.38/30, V.10/14–16/33 ; sc. V.38",
      "Un corps dont les aptitudes sont nombreuses peut soutenir davantage l’ordre rationnel des affections, la compréhension et l’amour intellectuel. Le scolie pense la transformation du corps de l’enfance vers une plus grande aptitude, dans les limites de sa nature.",
      "Le lien est une articulation interne à la philosophie de Spinoza, non un résultat expérimental ni un classement de la valeur des personnes selon leurs capacités physiques."
    ],
    [
      40,
      "Perfection, activité et entendement",
      "II.D6, III.3 sc., V.23/29/21 ; sc. I.21",
      "Perfection signifie réalité ; une plus grande activité exprime davantage de puissance. Le corollaire distingue entendement éternel et imagination périssable ; le scolie inscrit les modes éternels du penser dans l’entendement infini.",
      "Ce ne sont pas deux substances ou des organes séparés. Le statut des modes éternels du penser et de leur individuation reste à interroger."
    ],
    [
      41,
      "L’éthique indépendante d’une récompense posthume",
      "IV.22 cor./24 ; sc. IV.45/63/67",
      "La vertu, la fermeté et la générosité ont été déduites de l’utile rationnel avant la démonstration de l’éternité. Leur valeur ne dépend donc pas d’une croyance à celle-ci. Le scolie critique la motivation par espoir d’une récompense ou crainte d’une peine après la mort.",
      "Moralité et religion sont ici des termes techniques de IV.37 sc.1 ; ne pas réduire la religion spinoziste à l’obéissance confessionnelle."
    ],
    [
      42,
      "La béatitude est la vertu elle-même",
      "V.36 et sc./32 cor./3 cor./38, III.59/3, IV.D8",
      "La béatitude, amour intellectuel, est une activité et donc la vertu elle-même. La puissance de modérer les passions procède de cette activité ; elle n’est pas achetée par une privation préalable. Le scolie oppose le sage considéré en tant que sage à l’individu dominé par les causes extérieures, et maintient la difficulté de la voie.",
      "L’ordre causal est inversé par rapport à une éthique de la récompense. Ni ascétisme préalable ni promesse de facilité ; la distinction entre sagesse et ignorance ne fixe pas des catégories humaines immuables."
    ]
  ],
  "remedies": [
    [
      "1",
      "Connaissance des affects",
      "V.3–4 sc.",
      "Former des idées adéquates au moins partielles ; transformer le statut causal de l’affect."
    ],
    [
      "2",
      "Réorganisation de l’attribution",
      "V.2/4 sc.",
      "Délier l’affect d’une cause imaginée confusément et le joindre à des pensées vraies."
    ],
    [
      "3",
      "Temps",
      "V.7",
      "Soutenir des déterminations rationnelles plus stables que certaines passions liées aux objets absents."
    ],
    [
      "4",
      "Pluralité des causes",
      "V.9/11",
      "Distribuer les rapports et multiplier les occasions qui alimentent les affects liés aux notions communes et à Dieu."
    ],
    [
      "5",
      "Ordre des affects",
      "V.10 sc./12–14",
      "Associer les situations courantes à des principes compris et les rapporter à la Nature."
    ]
  ],
  "chains": [
    [
      "Corps et pensée",
      "II.7 → III.2 → V.1",
      "Ordre corrélatif sans causalité entre attributs."
    ],
    [
      "Connaître une passion",
      "III.D3 + III.3 → V.3–4",
      "Compréhension au moins partielle, activité accrue."
    ],
    [
      "Nécessité",
      "I.28–29 + III.48–49 → V.5–6",
      "Défaire la fixation sur une cause isolée."
    ],
    [
      "Organisation",
      "II.18 + IV.7/15 → V.7–13",
      "Travailler la stabilité et les associations en situation favorable."
    ],
    [
      "Amour non exclusif",
      "I.15 + IV.28/36–37 → V.14–20",
      "Compréhension de la Nature, joie et partage du bien."
    ],
    [
      "Durée et éternité",
      "I.D8 + II.8/13 → V.21–23",
      "La mémoire dure avec le corps ; l’entendement exprime aussi l’essence sous l’éternité."
    ],
    [
      "Science intuitive",
      "II.40 sc.2 + IV.28 → V.24–31",
      "Saisir l’essence singulière par la connaissance adéquate de la Nature."
    ],
    [
      "Amour intellectuel",
      "V.27/30–32 → V.33–37",
      "De l’activité singulière à son expression de l’amour infini ; sans transition temporelle."
    ],
    [
      "Corps et connaissance",
      "IV.38–39 → V.38–40",
      "Les aptitudes corporelles soutiennent l’activité de l’entendement ; ne pas dévaluer le corps."
    ],
    [
      "Béatitude",
      "IV.22/24 + V.32/36/38 → V.41–42",
      "La vertu n’est pas un moyen d’obtenir une récompense : elle est l’activité dont procède la liberté."
    ]
  ],
  "labs": [
    [
      "Préface : Descartes et Spinoza",
      "Comparer un modèle d’interaction entre esprit et corps à l’ordre corrélatif de II.7. Refaire III.2 et II.48 ; ne pas réduire Descartes à un simple moralisme."
    ],
    [
      "V.2–4 : attribuer, nommer, comprendre",
      "Dans un conflit imaginaire, distinguer la tristesse, l’attribution à une personne et une compréhension partielle des causes. Pourquoi donner un nom à l’affect ne suffit-il pas ?"
    ],
    [
      "V.5–6 : nécessaire et singulier",
      "Comparer une formule générale sur le déterminisme à l’analyse des causes effectives d’un événement. Refaire I.28–29 ; distinguer nécessité et justification."
    ],
    [
      "V.7–9 : deux comparaisons",
      "Distinguer la force totale d’un affect alimenté par plusieurs causes et la moindre fixation sur chacune à force totale égale. Refaire IV.5–7 et V.A1–2."
    ],
    [
      "V.10 sc. : préparer une rencontre",
      "Choisir un exemple ordinaire et reconstruire une réponse fondée sur l’utile commun. Relier cette représentation à un principe rationnel déjà compris. Expliquer pourquoi l’exercice est conditionnel."
    ],
    [
      "V.11–14 : image et vérité",
      "Comparer un souvenir souvent réactivé et une notion commune à laquelle plusieurs rencontres renvoient. Distinguer fréquence associative et adéquation."
    ],
    [
      "V.15–19 : aimer sans être aimé en retour",
      "Recomposer III.DA6, I.20 cor.2 et V.17–19 ; distinguer l’amour envers la Nature et l’attente de réciprocité d’une personne."
    ],
    [
      "V.20 : cinq moyens et leurs limites",
      "Associer chaque remède à ses propositions ; relire IV.4/15 et la conclusion du scolie. Pourquoi accroître l’activité ne requiert-il pas d’éliminer toutes les idées inadéquates ?"
    ],
    [
      "V.21–23 : durée et éternité",
      "Reprendre I.D8, II.8 cor. et II.13 ; comparer une histoire mémorisée et la conception de l’essence du corps. Expliquer pourquoi l’une ne survit pas et pourquoi l’autre n’est pas une durée."
    ],
    [
      "V.24–28 : trois genres de connaissance",
      "Reprendre l’exemple des nombres proportionnels en II.40 sc.2 ; distinguer règle apprise, démonstration et saisie intuitive. Pourquoi l’adéquation est-elle requise par V.28 ?"
    ],
    [
      "V.29–31 : deux actualités",
      "Expliquer le scolie de V.29 et celui de V.31. Distinguer une circonstance temporelle, une essence singulière et la fiction d’un commencement de l’éternité."
    ],
    [
      "V.32–36 : un amour qui ne commence pas",
      "Recomposer III.DA2/6, V.17, V.32 cor. et V.33 sc. Comment le mot amour change-t-il de fonction sans faire de Dieu un sujet passionnel ?"
    ],
    [
      "V.36 : deux rapports d’un même acte",
      "Reprendre I.25 cor. et II.11 cor. ; expliquer pourquoi l’identité de l’amour ne fait pas du mode fini la totalité de Dieu."
    ],
    [
      "V.37–40 : finitude et corps",
      "Confronter IV.A1, IV.4 et V.37 sc. ; relier IV.38–39 à V.39. Distinguer exposition corporelle aux causes et nécessité éternelle."
    ],
    [
      "V.41–42 : l’inversion éthique",
      "Reconstruire IV.22/24 puis V.32/36/38/42. Comparer une conduite motivée par une récompense et la puissance de modérer les passions issue de l’activité elle-même."
    ],
    [
      "Clôture : une œuvre, deux parcours",
      "Revenir de V.42 à I.D8/25/34, II.40, III.7/58–59 et IV.24/38. Puis relire V.20 sc. et V.41 : pourquoi l’éthique de la vie présente n’est-elle pas subordonnée à une croyance en l’éternité ?"
    ]
  ],
  "distinctions": [
    [
      "Durée / éternité",
      "I.D8, V.21–23/29",
      "Une existence considérée selon le temps ou selon la nécessité ; pas deux vies successives."
    ],
    [
      "Mémoire / entendement",
      "V.21/23/34/40",
      "La mémoire ne survit pas à la durée du corps ; l’éternité de l’entendement n’est pas une biographie prolongée."
    ],
    [
      "Raison / science intuitive",
      "II.40 sc.2/44 cor.2, V.24–31",
      "Deux genres adéquats ; le troisième saisit l’essence singulière par les attributs."
    ],
    [
      "Joie / béatitude",
      "III.DA2, V.27/33 sc.",
      "Passage à davantage de perfection / perfection considérée éternellement."
    ],
    [
      "Amour envers Dieu / amour intellectuel",
      "V.14–20/32–36",
      "Le premier est étudié dans la vie présente ; le second découle de la science intuitive sous l’éternité."
    ],
    [
      "Mode / substance",
      "I.15/25 cor., V.30/36",
      "L’activité adéquate du mode exprime Dieu sans en épuiser la puissance infinie."
    ],
    [
      "Vertu / récompense",
      "IV.22–24, V.41–42",
      "La vertu a son principe dans l’activité, non dans l’attente d’un bénéfice ultérieur."
    ]
  ],
  "questions": [
    [
      "V.23 : que signifie sentir son éternité ?",
      "Le scolie fait des démonstrations les moyens de cette expérience ; ni souvenir antérieur ni preuve d’un au-delà. Reste à préciser ce que signifie cette expérience et son rapport à la singularité."
    ],
    [
      "V.31/33 : comment acquérir une connaissance éternelle ?",
      "Les scolies distinguent le récit d’un commencement et le statut éternel de ce qui est connu. Ne pas résoudre la tension par une simple opposition entre temps et hors-temps."
    ],
    [
      "V.17/35–36 : Dieu peut-il aimer ?",
      "V.17 exclut l’affect comme variation, V.35 affirme l’amour intellectuel comme perfection. V.36 établit une identité d’acte sous deux rapports, non un échange sentimental."
    ],
    [
      "V.39–40 : comment comprendre une plus grande partie éternelle ?",
      "Le vocabulaire de partie et de degré concerne l’activité de l’entendement ; ne pas l’arithmétiser. Reste à examiner le rapport entre les aptitudes corporelles et l’individuation éternelle."
    ]
  ]
};
  function spinozaEthicsFifthPanel(){
    const d=spinozaEthicsFifth, source='https://fr.wikisource.org/wiki/Éthique_(Appuhn,_1913)/Cinquième_partie_:_De_la_liberté_de_l’homme';
    const table=(label,heads,rows,attr)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr '+attr+'="'+safe(r[0])+'"><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const groups=[[1,4,'Connaissance des affects'],[5,7,'Nécessité et durée'],[8,10,'Pluralité et organisation'],[11,14,'Associations et idée de Dieu'],[15,20,'Amour envers Dieu et remèdes'],[21,23,'Durée et éternité'],[24,28,'Science intuitive et désir'],[29,31,'Connaître sous l’éternité'],[32,36,'Amour intellectuel'],[37,40,'Corps, activité et éternité'],[41,42,'Vertu et béatitude']];
    return '<div data-a1-spinoza-ethics-fifth><h4>Partie V · devenir actif dans la nécessité</h4><p>La liberté est un accroissement de notre activité, non une souveraineté absolue de la volonté. <a href="'+safe(source)+'" target="_blank" rel="noopener noreferrer">Appuhn 1913, partie V</a>. V.20 sc. distingue l’étude de la vie présente de celle qui suit.</p>'+table('Carte de V',['Passage','Problème','État'],d.blocks,'data-a1-spinoza-ethics-v-block')+'<details class="a1kant-extra" data-a1-spinoza-ethics-v-preface><summary>Préface · six opérations</summary><div class="bodytext">'+table('Préface',['Repère','Reconstruction'],d.preface,'data-a1-spinoza-ethics-v-preface-unit')+'</div></details><details class="a1kant-extra" data-a1-spinoza-ethics-v-premises><summary>Prémisses · deux axiomes</summary><div class="bodytext">'+table('Axiomes',['Repère','Notion','Fonction','Limite'],d.axioms,'data-a1-spinoza-ethics-v-axiom')+'</div></details><h4>Assimiler · V.1–42</h4>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-v-group><summary>V.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+d.props.slice(a-1,b).map(([n,t,p,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-v-prop="'+n+'"><summary>V.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis :</b> '+safe(p)+'</p><p><b>Reconstruction :</b> '+safe(r)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-ethics-v-proof><summary>Recomposer · les dépendances</summary><div class="bodytext">'+table('Dépendances principales de V',['Proposition','Appuis','Résultat'],d.props.map(([n,t,p])=>['V.'+n,p,t]),'data-a1-spinoza-ethics-v-dependency')+'</div></details><h4>Relier · dix chaînes argumentatives</h4>'+table('Chaînes argumentatives',['Problème','Repères','Résultat'],d.chains,'data-a1-spinoza-ethics-v-chain')+'<h4>Recomposer · les cinq remèdes de V.20 sc.</h4>'+table('Les cinq moyens de réduire la passivité',['N°','Moyen','Repères','Fonction'],d.remedies,'data-a1-spinoza-ethics-v-remedy')+'<h4>Recomposer · sept distinctions de la dernière partie</h4>'+table('Éternité, connaissance et béatitude',['Contraste','Repères','Distinction'],d.distinctions,'data-a1-spinoza-ethics-v-distinction')+'<details class="a1kant-extra" data-a1-spinoza-ethics-v-questions><summary>Approfondir · quatre difficultés interprétatives</summary><div class="bodytext">'+table('Questions ouvertes',['Question','Éléments de lecture'],d.questions,'data-a1-spinoza-ethics-v-question')+'</div></details><h4>Ateliers</h4>'+d.labs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ethics-v-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Lecture Appuhn par fenêtres : préface, deux axiomes, V.1–42 et scolies. Les regroupements et exemples Atlas sont éditoriaux. Collation latine, notes exhaustives et confrontation à Deleuze restent ouverts.</p></div>';
  }
  const spinozaEthicsOverview={
  "overview": [
    [
      "I",
      "Être",
      "Pourquoi rien n’existe-t-il hors de la Nature ?",
      "Une substance, une infinité d’attributs, des modes produits nécessairement. Une personne est une réalité finie, non un empire indépendant.",
      "I.15 I.28 I.34",
      "II demande comment un mode fini existe comme corps et esprit."
    ],
    [
      "II",
      "Connaître",
      "Comment une rencontre devient-elle une idée ?",
      "L’esprit est l’idée du corps ; les images expriment des rencontres partielles ; les notions communes et la science intuitive constituent d’autres rapports de connaissance.",
      "II.13 II.38 II.40",
      "III demande ce que ces rapports font à notre puissance."
    ],
    [
      "III",
      "Sentir",
      "Pourquoi une rencontre nous réjouit-elle, nous attriste-t-elle ou nous détermine-t-elle à désirer ?",
      "Le conatus, ses variations et ses associations produisent les affects ; la causalité distingue les actions des passions.",
      "III.7 III.11 III.59",
      "IV demande quelles rencontres nous sont réellement utiles."
    ],
    [
      "IV",
      "Vivre",
      "Pourquoi connaître son intérêt ne suffit-il pas toujours ?",
      "La puissance finie affronte des forces extérieures ; la raison détermine l’utile propre et commun, et favorise la diversité des aptitudes corporelles.",
      "IV.7 IV.35 IV.38",
      "V demande comment la connaissance peut transformer la passivité."
    ],
    [
      "V",
      "Se libérer",
      "Comment devenir actif sans sortir de la nécessité ?",
      "La connaissance transforme les passions dans la durée ; sous l’éternité, la connaissance intuitive et l’amour intellectuel culminent dans la béatitude.",
      "V.3 V.23 V.42",
      "V.41 confirme que la valeur de la vie rationnelle ne dépend pas d’une récompense posthume."
    ]
  ],
  "routes": [
    [
      "Une seule Nature",
      "De la substance à la liberté du mode",
      "Ne pas imaginer une création extérieure ni un libre arbitre sans causes.",
      [
        [
          "I.15",
          "Tout est en Dieu."
        ],
        [
          "I.28",
          "Les modes finis dépendent d’autres modes."
        ],
        [
          "II.13",
          "L’esprit est l’idée du corps."
        ],
        [
          "III.7",
          "L’effort exprime l’essence actuelle."
        ],
        [
          "IV.4",
          "La finitude demeure."
        ],
        [
          "V.6",
          "Comprendre la nécessité transforme les passions."
        ]
      ]
    ],
    [
      "Corps et individuation",
      "De l’organisation corporelle à la diversité du sentir",
      "Ne pas confondre quantité de stimulations, aptitude et puissance active.",
      [
        [
          "II.13",
          "L’esprit et son corps."
        ],
        [
          "II.14",
          "Diversité des perceptions et des aptitudes."
        ],
        [
          "III.51",
          "Même objet, affects différents."
        ],
        [
          "IV.38",
          "Diversifier les capacités."
        ],
        [
          "IV.39",
          "Conserver l’organisation."
        ],
        [
          "V.39",
          "Aptitudes corporelles et entendement."
        ]
      ]
    ],
    [
      "Connaissance et vérité",
      "De l’expérience partielle à la science intuitive",
      "La vérité d’une idée n’est pas sa force affective ; le troisième genre n’est pas un pressentiment.",
      [
        [
          "II.16",
          "La rencontre et son idée."
        ],
        [
          "II.35",
          "L’inadéquation et l’erreur."
        ],
        [
          "II.40",
          "Les trois genres."
        ],
        [
          "IV.14",
          "La vérité considérée comme affect."
        ],
        [
          "V.4",
          "Comprendre les affections."
        ],
        [
          "V.28",
          "De la raison au désir de connaissance intuitive."
        ]
      ]
    ],
    [
      "Désir et transformation",
      "De la genèse des affects à leur réorganisation",
      "La joie n’est pas toujours active ni utile en toutes ses conséquences.",
      [
        [
          "III.7",
          "Le conatus."
        ],
        [
          "III.11",
          "Joie et tristesse."
        ],
        [
          "III.27",
          "Imitation affective."
        ],
        [
          "IV.7",
          "Affect contraire et plus puissant."
        ],
        [
          "IV.43",
          "Plaisir local et excès."
        ],
        [
          "V.3",
          "Connaître la passion."
        ],
        [
          "V.20",
          "Cinq ressources de transformation."
        ]
      ]
    ],
    [
      "Autrui et le commun",
      "De la rivalité à la composition des puissances",
      "L’accord rationnel n’est ni ressemblance ni obéissance aveugle ; les institutions demeurent nécessaires.",
      [
        [
          "III.32",
          "Bien exclusif et rivalité."
        ],
        [
          "IV.34",
          "Contrariété passionnelle."
        ],
        [
          "IV.35",
          "Accord sous la raison."
        ],
        [
          "IV.37",
          "Bien commun et cité."
        ],
        [
          "IV.50",
          "Aide rationnelle."
        ],
        [
          "IV.73",
          "Liberté et droit commun."
        ]
      ]
    ],
    [
      "Éternité et affirmation",
      "De la nécessité à la béatitude",
      "Ne pas confondre éternité et prolongation temporelle, ni activité et invulnérabilité.",
      [
        [
          "I.29",
          "Nécessité."
        ],
        [
          "II.44",
          "Raison et éternité."
        ],
        [
          "IV.67",
          "Sagesse de la vie."
        ],
        [
          "V.23",
          "Éternité de l’esprit."
        ],
        [
          "V.36",
          "Amour intellectuel."
        ],
        [
          "V.41",
          "Vertu sans récompense posthume."
        ],
        [
          "V.42",
          "Béatitude et vertu."
        ]
      ]
    ]
  ],
  "scene": [
    [
      "Rencontrer",
      "Une amie ne répond pas à un message. L’image de son silence ne donne pas une connaissance exhaustive de ses causes.",
      "II.16 II.35"
    ],
    [
      "Être affecté",
      "La tristesse et le désir de réciprocité peuvent transformer le silence en signe de rejet. L’association dépend aussi de nos dispositions.",
      "III.15 III.51"
    ],
    [
      "Évaluer",
      "Une réaction impulsive peut satisfaire un désir local tout en détériorant un rapport utile. La seule connaissance de cette difficulté ne garantit pas la maîtrise.",
      "IV.7 IV.43"
    ],
    [
      "Comprendre et agir",
      "Distinguer ce que l’on sait de ce que l’on imagine, envisager plusieurs causes, et choisir une conduite favorable à la relation ou à sa propre protection.",
      "V.2 V.6"
    ]
  ],
  "bridges": [
    [
      "I → II",
      "I.25",
      "II.13",
      "L’essence d’un mode dépend de Dieu ; l’esprit humain est l’idée d’un corps singulier."
    ],
    [
      "II → III",
      "II.40",
      "III.3",
      "Les genres de connaissance rendent intelligible la distinction causale entre actions et passions."
    ],
    [
      "III → IV",
      "III.7",
      "IV.4",
      "L’effort constitutif s’exerce dans un champ de puissances qui le dépassent."
    ],
    [
      "IV → V",
      "IV.14",
      "V.3",
      "La vérité ne commande pas la passion de l’extérieur ; la connaissance adéquate transforme son statut causal."
    ],
    [
      "V → I",
      "V.42",
      "I.34",
      "La béatitude est une expression active de puissance, non un don extérieur à la Nature."
    ]
  ],
  "limits": [
    [
      "Substance et mode",
      "I.15",
      "Ne pas identifier un individu à la totalité de Dieu."
    ],
    [
      "Idée adéquate et image",
      "II.35",
      "La vérité ne supprime pas automatiquement une image (IV.1)."
    ],
    [
      "Conatus et désir conscient",
      "III.7",
      "Le conatus n’est pas une décision ; le désir inclut des dispositions non conscientes (III.DA1)."
    ],
    [
      "Joie et activité",
      "III.58",
      "Une joie peut être passive ; une action n’est pas définie par son intensité."
    ],
    [
      "Utile et plaisir",
      "IV.43",
      "L’utile global n’est pas nécessairement le plaisir local."
    ],
    [
      "Liberté et arbitraire",
      "IV.73",
      "La liberté est une activité dans la nécessité et peut être commune."
    ],
    [
      "Éternité et durée",
      "V.23",
      "L’éternité n’est pas une survie de la mémoire."
    ],
    [
      "Béatitude et récompense",
      "V.42",
      "La vertu ne sert pas à acquérir une récompense ultérieure."
    ]
  ]
};
  function spinozaEthicsOverviewPanel(){
    const d=spinozaEthicsOverview;
    const parts=[['I',spinozaEthicsFirst,''],['II',spinozaEthicsSecond.props,'ii-'],['III',spinozaEthicsThird.props,'iii-'],['IV',spinozaEthicsFourth.props,'iv-'],['V',spinozaEthicsFifth.props,'v-']];
    const valid=ref=>{const [part,n]=ref.split('.'),p=parts.find(x=>x[0]===part);return p&&p[1].some(r=>Number(r[0])===Number(n));};
    const jumpCode='const root=this.closest("[data-a1-spinoza-ethics]");const ref=this.dataset.ethicsRef||root.querySelector("[data-a1-ethics-select]").value;const p=ref.split(".");const a={"I":"","II":"ii-","III":"iii-","IV":"iv-","V":"v-"}[p[0]];const target=root.querySelector("[data-a1-spinoza-ethics-"+a+"prop="+JSON.stringify(p[1])+"]");if(target){for(let el=target;el&&el!==root;el=el.parentElement){if(el.tagName==="DETAILS")el.open=true;}const summary=target.querySelector("summary");if(summary)summary.focus({preventScroll:true});target.scrollIntoView({block:"start"});}';
    const button=ref=>valid(ref)?'<button type="button" class="a1matrix-jump" data-ethics-ref="'+safe(ref)+'" data-a1-ethics-jump="'+safe(ref)+'" onclick="'+safe(jumpCode)+'">'+safe(ref)+'</button>':safe(ref);
    const links=refs=>'<div class="a1matrix-links">'+refs.split(' ').map(button).join('')+'</div>';
    const cards=d.overview.map(([p,t,q,r,refs,next])=>'<div class="section-card" data-a1-ethics-overview-part="'+p+'"><h4>'+p+' · '+safe(t)+'</h4><p><b>'+safe(q)+'</b></p><p>'+safe(r)+'</p>'+links(refs)+'<p><b>Transition :</b> '+safe(next)+'</p></div>').join('');
    const routeCards=d.routes.map(([t,q,l,steps],i)=>'<details class="a1kant-extra" data-a1-ethics-route="'+(i+1)+'"><summary>'+safe(t)+' · '+safe(q)+'</summary><div class="bodytext"><p><b>Point de vigilance :</b> '+safe(l)+'</p><ol>'+steps.map(([ref,desc])=>'<li>'+button(ref)+' '+safe(desc)+'</li>').join('')+'</ol></div></details>').join('');
    const scene=d.scene.map(([t,desc,refs],i)=>'<div data-a1-ethics-scene="'+(i+1)+'"><p><b>'+safe(t)+' :</b> '+safe(desc)+'</p>'+links(refs)+'</div>').join('');
    const bridges=d.bridges.map(([p,a,b,r])=>'<div data-a1-ethics-bridge><p><b>'+safe(p)+'</b> · '+safe(r)+'</p>'+links(a+' '+b)+'</div>').join('');
    const limits=d.limits.map(([t,ref,r])=>'<div data-a1-ethics-limit><p><b>'+safe(t)+'</b> · '+safe(r)+'</p>'+links(ref)+'</div>').join('');
    const options=parts.map(([p,rows])=>'<optgroup label="Partie '+p+'">'+rows.map(([n,t])=>'<option value="'+safe(p+'.'+n)+'">'+safe(p+'.'+n+' · '+t)+'</option>').join('')+'</optgroup>').join('');
    return '<section data-a1-ethics-overview aria-label="Vue d’ensemble de l’Éthique"><h3>Carte-mère · une pensée en cinq mouvements</h3><p>Tu peux suivre les cinq parties, partir d’une question concrète, ou retrouver directement une démonstration. La lecture suivie complète reste disponible plus bas. Les chaînes de lecture suivantes sont éditoriales : elles ne prétendent pas reproduire tous les renvois explicites de Spinoza.</p>'+cards+'<details class="a1kant-extra" data-a1-ethics-example><summary>Entrer par une situation concrète · une rencontre, quatre opérations</summary><div class="bodytext"><p>Exemple inventé, non prescription psychologique ni démonstration du texte.</p>'+scene+'</div></details><h4>Circuler · six parcours conceptuels</h4>'+routeCards+'<details class="a1kant-extra" data-a1-ethics-bridges><summary>Recomposer · les charnières des cinq parties</summary><div class="bodytext">'+bridges+'</div></details><details class="a1kant-extra" data-a1-ethics-limits><summary>Vérifier · huit distinctions à ne jamais perdre</summary><div class="bodytext">'+limits+'</div></details><h4>Retrouver · les 259 propositions</h4><p><label for="a1-ethics-proposition-select">Choisir une proposition (numéro et intitulé Atlas)</label></p><div class="a1matrix-links"><select id="a1-ethics-proposition-select" data-a1-ethics-select style="max-width:100%;min-width:0">'+options+'</select><button type="button" class="a1matrix-jump" data-a1-ethics-open onclick="'+safe(jumpCode)+'">Ouvrir l’annotation</button></div><p>Chaque accès ouvre le groupe et l’annotation correspondants, sans quitter le dossier. Les autres unités du texte restent dans leurs sections respectives.</p></section>';
  }
  function spinozaEthicsPanel(){
    const base='https://fr.wikisource.org/wiki/%C3%89thique_(Appuhn,_1913)';
    const source=base+'/Premi%C3%A8re_partie_:_De_Dieu';
    const table=(label,heads,body)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
    const row=(attr,cells)=>'<tr '+attr+'><th scope="row">'+safe(cells[0])+'</th>'+cells.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>';
    const main=table('Carte-mère · cinq parties',['Partie','Propositions','Pages Appuhn','Titre','Concepts','Question','État'],spinozaEthicsMap.map(r=>row('data-a1-spinoza-ethics-map',r)).join(''));
    const defs=table('Huit définitions de I',['Repère','Notion','Comprendre','Distinction'],spinozaEthicsDefs.map(r=>row('data-a1-spinoza-ethics-def="'+r[0]+'"',r)).join(''));
    const axioms=table('Sept axiomes de I',['Repère','Notion','Fonction'],spinozaEthicsAxioms.map(r=>row('data-a1-spinoza-ethics-axiom="'+r[0]+'"',r)).join(''));
    const blocks=table('Carte de I · ordre des problèmes',['Passages','Fonction','Repères'],spinozaEthicsBlocks.map(r=>row('data-a1-spinoza-ethics-block',r)).join(''));
    const groups=[[1,4,'Conditions de distinction'],[5,8,'Existence et infinité'],[9,11,'Attributs et existence de Dieu'],[12,15,'Indivisibilité et unicité'],[16,20,'Production et immanence'],[21,23,'Modes infinis'],[24,29,'Modes finis et nécessité'],[30,36,'Entendement, volonté et puissance']];
    const proof=table('Dépendances immédiates citées ou explicitement indiquées',['Proposition','Appuis','Résultat'],spinozaEthicsFirst.map(([n,t,p])=>row('data-a1-spinoza-ethics-dependency="'+n+'"',['I.'+n,p,t])).join(''));
    return '<div data-a1-spinoza-ethics><h4>Découvrir · une ontologie pour comprendre notre manière d’exister</h4><p>Les cinq parties articulent existence, connaissance, affects, servitude et liberté. Les 259 propositions numérotées ne sont pas tout le texte : définitions, axiomes, démonstrations, scolies, corollaires, physique de II et appendices doivent rester lisibles. <a href="'+base+'" target="_blank" rel="noopener noreferrer">Appuhn 1913, texte et notes</a> · <a href="https://www.iliesi.cnr.it/spinoza/pagina_xhtml.php?autore=Spinoza%2C+Baruch&amp;lingua=latino&amp;opsigla=SpiE&amp;par1=autore&amp;scelta=22&amp;titolo=Ethica" target="_blank" rel="noopener noreferrer">Latin Gebhardt, archive CNR (repéré)</a>.</p>'+spinozaEthicsOverviewPanel()+main+'<h4>Partie I · de Dieu</h4>'+blocks+'<p>Le point de départ n’est pas une affirmation de l’existence d’un Dieu personnel. Il faut suivre l’établissement progressif de l’indépendance, de l’existence et de l’unicité de la substance.</p><details class="a1kant-extra" data-a1-spinoza-ethics-premises><summary>Prémisses · 8 définitions et 7 axiomes</summary><div class="bodytext">'+defs+axioms+'</div></details><h4>Assimiler · I.1–36</h4>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-group><summary>I.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+spinozaEthicsFirst.slice(a-1,b).map(([n,t,p,d,l])=>'<details class="a1kant-extra" data-a1-spinoza-ethics-prop="'+n+'"><summary>I.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis :</b> '+safe(p)+'</p><p><b>Reconstruction :</b> '+safe(d)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p><p><a href="'+source+'" target="_blank" rel="noopener noreferrer">Source · Appuhn 1913, partie I</a></p></div></details>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-ethics-proof-panel><summary>Recomposer · les dépendances démonstratives</summary><div class="bodytext">'+proof+'<p>D = définition, A = axiome, I.n = proposition. Les références implicites sont signalées ; les renvois des scolies et corollaires ne sont pas encore exhaustivement recensés. La dépendance textuelle n’est pas une validation logique de chaque prémisse.</p></div></details><h4>Ateliers de reconstruction</h4>'+spinozaEthicsLabs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-ethics-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Lecture Appuhn des 8 définitions, 7 axiomes, I.1–36 et de l’appendice par fenêtres, avec reconstructions des démonstrations et lectures ciblées des scolies, corollaires et notes. Les formulations Atlas ne sont pas une traduction. Les cinq parties sont couvertes structurellement. La collation latine et les notes exhaustives restent à traiter. Les dossiers Deleuze sont conservés séparément.</p>'+spinozaEthicsAppendixPanel()+spinozaEthicsSecondPanel()+spinozaEthicsThirdPanel()+spinozaEthicsFourthPanel()+spinozaEthicsFifthPanel()+'</div>';
  }
  const spinozaTP={
  "map": [
    [
      "Préface",
      "Lettre 84 et projet d’ensemble",
      "Étudiée"
    ],
    [
      "I",
      "Méthode : les humains tels qu’ils sont",
      "7 articles annotés"
    ],
    [
      "II",
      "Droit naturel, puissance et multitude",
      "24 articles annotés"
    ],
    [
      "III",
      "Droit de la souveraineté",
      "18 articles annotés"
    ],
    [
      "IV",
      "Affaires de l’État et limites du souverain",
      "6 articles annotés"
    ],
    [
      "V",
      "Meilleure condition de l’État",
      "7 articles annotés"
    ],
    [
      "VI–VII",
      "Monarchie : organisation et justification",
      "VI–VII : 71 articles annotés"
    ],
    [
      "VIII–X",
      "Aristocratie : organisation, variantes et stabilité",
      "VIII–X : 74 articles annotés"
    ],
    [
      "XI",
      "Démocratie (texte inachevé)",
      "XI : 4 articles annotés ; texte interrompu"
    ]
  ],
  "preface": [
    [
      "Statut",
      "La préface éditoriale transmet un extrait de lettre de Spinoza (lettre 84), non une préface achevée de sa main."
    ],
    [
      "Projet",
      "Les cinq premiers chapitres établissent les conditions communes de la politique ; les suivants examinent les formes de gouvernement et leur stabilité."
    ],
    [
      "Inachèvement",
      "La mort de Spinoza interrompt le chapitre XI. Ne pas inventer une conclusion sur la démocratie ni les chapitres projetés."
    ]
  ],
  "first": [
    [
      1,
      "Sortir de la satire",
      "Éthique III préface ; IV.4",
      "La politique échoue si elle construit ses institutions pour une humanité supposée parfaite plutôt que pour des êtres réellement affectés.",
      "Comprendre les passions ne revient pas à approuver les dommages."
    ],
    [
      2,
      "L’expérience des gouvernants",
      "TP I.1 ; Éthique IV.7",
      "Les praticiens ont appris à tenir compte des mobiles passionnels et des circonstances ; leur expérience corrige les constructions abstraites.",
      "Le succès pratique n’établit pas à lui seul la justice d’une institution."
    ],
    [
      3,
      "Expérience et droit commun",
      "Éthique IV.35 sc./37 sc.2",
      "Les formes politiques connues constituent un matériau d’enquête ; le besoin de règles communes explique leur apparition et leur diversité.",
      "La confiance de Spinoza dans les formes déjà expérimentées ne démontre pas qu’aucune invention politique future soit possible."
    ],
    [
      4,
      "Comprendre les passions",
      "Éthique III préface ; I.29",
      "L’enquête déduit des principes de la condition humaine et les confronte à l’expérience ; les passions appartiennent à la nécessité naturelle.",
      "La méthode ne supprime pas l’évaluation de l’utile ni le jugement civil ; elle refuse de faire du blâme une explication causale."
    ],
    [
      5,
      "Pourquoi la vertu ne suffit pas",
      "Éthique III.27/31/32/40 ; IV.14–18 ; V.42 sc.",
      "Les conflits et l’ambition ne disparaissent pas par la seule connaissance des devoirs. Une politique applicable ne présuppose donc pas que chacun agisse constamment selon la raison.",
      "Le texte décrit une condition passionnelle commune, non une hostilité invariable entre tous."
    ],
    [
      6,
      "Instituer plutôt que moraliser",
      "Éthique IV.7/37 sc.2",
      "La stabilité publique demande des arrangements qui rendent la bonne administration possible indépendamment de la vertu personnelle des titulaires des charges.",
      "Distinguer vertu individuelle et sécurité publique. Les institutions ne rendent pas automatiquement toute conduite juste."
    ],
    [
      7,
      "Les fondements naturels de la cité",
      "Éthique IV.4/35–37 ; TP II à venir",
      "L’existence commune doit être expliquée à partir de la condition ordinaire des humains, y compris leurs passions, et non de la seule raison.",
      "La rationalité peut orienter les institutions sans constituer leur unique cause historique."
    ]
  ],
  "second": [
    [
      1,
      "Reprendre les fondements",
      "TTP XVI ; Éthique IV.37 sc.2 ; II.48–49",
      "Spinoza réexpose des concepts déjà élaborés afin que le raisonnement politique puisse être suivi sans parcourir préalablement les autres œuvres.",
      "Ce n’est pas une simple répétition : le contexte institutionnel modifie la fonction des notions."
    ],
    [
      2,
      "Une seule puissance naturelle",
      "Éthique I.24 cor./25/34",
      "Les modes ne possèdent pas une puissance créée et indépendante qui assurerait leur durée ; leur existence et leur persistance expriment la puissance divine.",
      "Distinguer l’essence d’un mode et les conditions de son existence actuelle ; raccord à I.28 et III.7."
    ],
    [
      3,
      "Le droit à partir de la puissance",
      "TP II.2 ; Éthique I.34",
      "Le droit de la Nature s’étend à ce que sa puissance produit ; celui d’une chose singulière s’étend à ce qu’elle peut effectivement.",
      "Le droit naturel n’est pas une permission morale ni un titre juridique positif."
    ],
    [
      4,
      "Les lois de la Nature",
      "TP II.3 ; Éthique I.29",
      "Le droit naturel désigne la puissance et les régularités causales de la Nature, non un ensemble d’interdits qu’une volonté pourrait enfreindre.",
      "Ce sens technique n’abolit pas les lois civiles."
    ],
    [
      5,
      "Les passions aussi relèvent du droit naturel",
      "TP II.4 ; Éthique III.D2/7",
      "Raison et appétits passifs relèvent également de l’ordre naturel. Le droit naturel se définit par la puissance effective, pas par la seule activité rationnelle.",
      "Leur appartenance commune à la Nature ne rend pas les passions également utiles."
    ],
    [
      6,
      "L’impossible empire de la volonté",
      "Éthique III préface ; II.48–49 ; IV.4",
      "La fiction d’une volonté indépendante ne rend pas compte de l’impuissance réelle. Le récit de la chute ne résout pas la difficulté s’il suppose une liberté absolue initiale.",
      "Argument philosophique contre une hypothèse théologique ; ne pas le lire comme explication historique d’un événement."
    ],
    [
      7,
      "Liberté et nécessité",
      "Éthique I.D7 ; IV.D8 ; TP II.6",
      "Agir librement signifie agir selon la nécessité de sa propre nature. L’incapacité de comprendre ne devient pas un supplément de liberté.",
      "Seul Dieu est absolument libre ; la liberté humaine est limitée et graduée."
    ],
    [
      8,
      "Les limites du droit naturel",
      "TP II.4–7 ; Éthique IV préface",
      "Ce qui arrive selon les lois naturelles ne peut être interdit par la Nature elle-même ; les lois de l’utile humain n’épuisent pas son ordre.",
      "Ne pas passer de la nécessité d’un acte à sa justification éthique ou légale."
    ],
    [
      9,
      "Être sous le droit d’autrui",
      "TP II.4/8",
      "L’autonomie et la dépendance se définissent par les capacités effectives de résistance, de protection et d’action.",
      "Il ne s’agit pas encore de droits fondamentaux au sens juridique moderne."
    ],
    [
      10,
      "Les formes de dépendance",
      "TP II.9 ; Éthique III.18/DA12–13 ; IV.70",
      "La contrainte corporelle se distingue des relations qui orientent aussi le jugement et le désir par la crainte ou l’attente d’un bienfait.",
      "Description des rapports de domination, non manuel pour les exercer ; leur stabilité demeure conditionnelle."
    ],
    [
      11,
      "L’autonomie par la raison",
      "TP II.7/10 ; Éthique III.D2 ; IV.23–24",
      "Plus l’individu explique adéquatement ce qui le détermine, plus il agit selon sa nature et s’appartient à lui-même.",
      "La force d’âme n’est ni vigueur musculaire ni absence de relations extérieures."
    ],
    [
      12,
      "La fragilité de la promesse",
      "TP II.9 ; TTP XVI",
      "Un engagement verbal isolé ne transforme pas à lui seul le rapport effectif des forces. Sa persistance dépend notamment de l’utilité telle qu’elle est jugée.",
      "Analyser la tension avec Éthique IV.72 : droit naturel descriptif et vertu rationnelle ne sont pas le même registre."
    ],
    [
      13,
      "Composer les puissances",
      "TP II.3–4 ; Éthique IV.18 sc./35",
      "L’union effective d’individus augmente la puissance commune et le droit qui lui correspond.",
      "La composition suppose un rapport effectif ; elle n’est pas la somme mécanique de forces isolées."
    ],
    [
      14,
      "La possibilité structurelle du conflit",
      "TP I.5 ; Éthique IV.32–34",
      "En tant qu’affectés par des passions contraires, les humains peuvent devenir les uns pour les autres des obstacles redoutables.",
      "L’hostilité n’est pas leur essence exclusive : TP II.13 et II.15 exposent aussi leur interdépendance."
    ],
    [
      15,
      "Pourquoi le droit devient commun",
      "TP II.9/13–14 ; Éthique IV.35 sc./73",
      "Un droit individuel impossible à garantir reste précaire. Les ressources et la protection communes rendent effectives des capacités qui seraient fragiles dans l’isolement.",
      "La sociabilité repose sur une condition matérielle et affective, non sur la seule bienveillance."
    ],
    [
      16,
      "La contrainte du droit commun",
      "TP II.4/13/15",
      "Une fois une puissance commune constituée, le droit de chacun se règle sur ce que ce rapport collectif permet ; la contrainte civile devient possible.",
      "Ne pas assimiler la puissance commune à l’accord rationnel unanime ni à la volonté générale de Rousseau."
    ],
    [
      17,
      "La puissance de la multitude",
      "TP II.16 ; TP III",
      "L’État désigne le droit défini par la puissance de la multitude. Le mode d’administration de ce droit distingue démocratie, aristocratie et monarchie.",
      "La définition ne suffit pas à établir la meilleure forme de gouvernement. Imperium et multitudo devront être collationnés en latin."
    ],
    [
      18,
      "Le péché et l’état de nature",
      "TP II.5/8/16",
      "Hors d’un ordre commun, la transgression d’un commandement civil ne peut être constituée comme telle ; une action peut cependant compromettre la puissance de celui qui l’accomplit.",
      "Il ne s’agit ni de supprimer l’éthique ni de nier les torts subis."
    ],
    [
      19,
      "Faute et obéissance civiles",
      "TP II.16/18 ; Éthique IV.37 sc.2",
      "L’interdit et l’obligation au sens juridique résultent de l’ordre commun et non des seules régularités naturelles.",
      "Le caractère légal d’une conduite ne garantit pas sa rationalité."
    ],
    [
      20,
      "L’impuissance n’est pas une liberté",
      "TP II.7/11/19",
      "Appeler péché ce qui contredit la raison et obéissance la conduite rationnelle relève d’un usage impropre si l’on assimile liberté à licence.",
      "L’activité rationnelle ne se comprend pas comme soumission à un ordre extérieur."
    ],
    [
      21,
      "Raison et condition sociale",
      "TP II.18–20 ; Éthique IV.35–37",
      "La vie rationnelle demande des relations communes ; cela explique certains usages élargis des termes civils. Spinoza annonce le problème de la faute du souverain en IV.4–5.",
      "Ne pas déduire que toutes les lois existantes sont rationnelles."
    ],
    [
      22,
      "Deux sens de la loi divine",
      "TP II.2–4/20 ; TTP IV",
      "Les prescriptions religieuses, telles qu’elles sont comprises ou révélées, doivent être distinguées de la nécessité universelle de la Nature, que personne ne peut violer.",
      "Ne pas confondre connaissance rationnelle de Dieu et croyance à un législateur transcendant."
    ],
    [
      23,
      "Justice et propriété",
      "TP II.18–19 ; Éthique IV.37 sc.2",
      "Les attributions de propriété et le juste/injuste au sens strict supposent une règle commune ; la volonté de respecter ce qui revient à chacun se définit alors.",
      "La genèse institutionnelle de la propriété ne justifie pas toute distribution existante."
    ],
    [
      24,
      "Louange et blâme",
      "Éthique III.29 sc./DA30–31 ; TP II.19–23",
      "La louange et le blâme appartiennent aussi à la vie affective : joie ou tristesse accompagnée de l’idée de la vertu ou de l’impuissance humaine.",
      "Ne pas substituer l’approbation du public à une évaluation rationnelle ou juridique."
    ]
  ],
  "chains": [
    [
      "Méthode",
      "TP I.1–4 → I.5–7",
      "Les passions sont le matériau de la politique ; les institutions doivent fonctionner avec des humains réels."
    ],
    [
      "Droit naturel",
      "TP II.2–5 → II.8",
      "La puissance de la Nature inclut les actes rationnels et passionnels."
    ],
    [
      "Autonomie",
      "TP II.7 → II.9–11",
      "La liberté est une puissance d’agir, non la contingence."
    ],
    [
      "Multitude",
      "TP II.13–17",
      "L’interdépendance et la composition des forces fondent le droit commun."
    ],
    [
      "Normes civiles",
      "TP II.18–24 → IV.4–5",
      "Distinguer régularités naturelles, utilité rationnelle et obligation civile."
    ],
    [
      "Souveraineté et résistance",
      "TP II.13–16 → III.2,8–9 → IV.4,6",
      "L'organisation du pouvoir ne peut abolir les capacités naturelles dont elle dépend."
    ],
    [
      "Obéissance et raison",
      "TP II.11 → III.5–8 → Éthique IV.73 (raccord)",
      "La liberté rationnelle et la règle commune peuvent se soutenir sans devenir identiques."
    ],
    [
      "Alliances",
      "TP II.12–13 → III.11–17",
      "Les engagements reposent sur des conditions effectives de coopération ; bonne foi et durée du pacte restent distinctes."
    ],
    [
      "Droit et qualité",
      "TP III.2,7 → IV.4–6 → V.1–5",
      "L'exercice du droit peut consolider ou détruire les conditions de la vie commune."
    ],
    [
      "Affects et institutions",
      "TP III.9 → V.4–7 → VI (à venir)",
      "Une paix active exige davantage que la peur ; agir sur les causes de domination plutôt que seulement sur les personnes."
    ],
    [
      "Genèse et forme",
      "VI.1–4 → VI.8",
      "La sociabilité affective subsiste au-delà d’un régime ; la durée ne suffit pas à établir sa qualité."
    ],
    [
      "Paradoxe du pouvoir personnel",
      "VI.5–8 → VI.15–19",
      "La concentration nominale accroît la dépendance réelle ; instituer les médiations rend possible une monarchie moins fragile."
    ],
    [
      "Constitution matérielle",
      "VI.9–14,31–38",
      "Le territoire, les ressources, l’appartenance civique et la succession sont des conditions politiques, non de simples détails."
    ],
    [
      "Délibération et continuité",
      "VI.15–25 → VI.39",
      "Le conseil rend les informations et les avis disponibles, tandis que la décision et l’exécution sont distinguées."
    ],
    [
      "Justice et limites du modèle",
      "VI.26–30,35–40 → VII",
      "La collégialité et les règles de justice demandent justification ; les exclusions et contradictions historiques restent examinables."
    ],
    [
      "Autolimitation instituée",
      "VII.1–2 → VI.3,5–6 → IV.6",
      "Une règle n'est durable que si les conditions réelles de son respect subsistent face aux passions."
    ],
    [
      "Connaissance et décision",
      "VII.3–5 → VI.15–25",
      "L'expérience distribuée nourrit la délibération ; la décision royale ne se substitue pas à la formation de l'avis."
    ],
    [
      "Intérêts, affects et continuité",
      "VII.6–14 → VI.10,12,15–16",
      "La paix, l'accès aux charges et la sécurité commune fournissent des motifs effectifs de préserver le conseil."
    ],
    [
      "Égalité relative et supports matériels",
      "VII.16–24 → VI.9–14,26–36",
      "La constitution des villes, des ressources et des charges rend l'ordre politique dépendant de conditions concrètes."
    ],
    [
      "Succession et souveraineté",
      "VII.25–26 → II.17,23 → VI.37–40",
      "L'institution de la succession ne transforme pas le royaume en patrimoine privé."
    ],
    [
      "Liberté et publicité",
      "VII.27–31 → III.9 → V.4–6",
      "Une nature humaine commune, la possibilité de juger les affaires et la puissance collective soutiennent les garanties de liberté."
    ],
    [
      "Définition et continuité",
      "VIII.1–4 → VI.5 → VII.25",
      "La souveraineté collective distingue l'assemblée des individus qui l'occupent ; la puissance de la population subsiste hors du droit de vote."
    ],
    [
      "Genèse et fermeture",
      "VIII.11–16 → VIII.39",
      "Le rétrécissement du patriciat appelle des garanties de renouvellement, mais celles-ci maintiennent une frontière politique."
    ],
    [
      "Contrôle de la constitution",
      "VIII.17–28 → IV.6",
      "La loi seule ne garantit pas la loi ; le conseil des syndics donne une réalité institutionnelle au contrôle."
    ],
    [
      "Décision et administration",
      "VIII.29–36 → VIII.44–45",
      "Sénat, consuls et agents permanents assurent la continuité sans être propriétaires de la souveraineté."
    ],
    [
      "Affects et justice",
      "VIII.37–41 → Éthique IV.7 (raccord)",
      "La partialité est combattue par des rapports institutionnels et des affects contraires, dont il faut examiner les effets pervers."
    ],
    [
      "Territoire et liberté",
      "VIII.42–49 → III.9–10 ; TTP XX",
      "La participation territoriale, le statut des agents, les cultes et l'enseignement montrent les limites et possibilités du régime."
    ],
    [
      "Unité pluricentrique",
      "IX.1–6 → II.13–17",
      "Une union politique compose des puissances locales sans réduire toutes les décisions à un seul centre."
    ],
    [
      "Conflit et intelligence commune",
      "IX.6–15 → VIII.35–36",
      "Les procédures et la pluralité des intérêts peuvent produire une solution nouvelle ; elles ne rendent pas tous les conflits utiles."
    ],
    [
      "Correction compatible avec le régime",
      "X.1–3 → VIII.20–28",
      "La conservation demande des contrôles effectifs et continus qui ne dénaturent pas le régime qu'ils protègent."
    ],
    [
      "Affects et conservation",
      "X.4–10 → Éthique IV.7 ; TP I.6,V.4–6",
      "Les lois s'appuient sur les affects communs autant que sur la raison ; la crise éprouve ces supports."
    ],
    [
      "Critère démocratique",
      "XI.1–3 → VIII.1,14",
      "La différence de régime porte sur le mode d'accès au corps souverain, pas seulement sur le nombre de gouvernants."
    ],
    [
      "Exclusions et inachèvement",
      "XI.3–4 → II.9–11 (tension éditoriale)",
      "La dépendance instituée peut être naturalisée à tort ; le texte s'interrompt avant de développer l'architecture démocratique."
    ]
  ],
  "labs": [
    [
      "I.1–6 : gouverner sans présupposer la vertu",
      "Comparer deux institutions, l’une dépendant d’un titulaire irréprochable, l’autre prévoyant des contrôles effectifs. L’exemple est moderne ; identifier la question spinoziste sans lui attribuer un dispositif particulier."
    ],
    [
      "II.3–5 : droit et puissance",
      "Expliquer pourquoi une passion relève du droit naturel sans être pour autant une vertu. Confronter Éthique III.D2 et IV.D8."
    ],
    [
      "II.9–12 : dépendance et promesse",
      "Distinguer contrainte, dépendance affective, autonomie rationnelle et force effective d’une promesse. Confronter IV.72 et II.12, sans supprimer leur tension."
    ],
    [
      "II.13–17 : multitude",
      "Reconstruire la nécessité des secours mutuels, de la puissance commune et des institutions ; comparer II.13 et II.16."
    ],
    [
      "II.18–24 : trois registres",
      "Pour une même conduite, distinguer son explication naturelle, son évaluation rationnelle et sa qualification civile. Pourquoi ces jugements ne sont-ils pas interchangeables ?"
    ],
    [
      "III.3–8 : obéir et juger",
      "Inventer une règle de circulation contestée. Distinguer sa force civile, l'accord intérieur et les raisons de la respecter ; puis identifier les limites de l'analogie."
    ],
    [
      "III.9 et IV.4–6 : la boucle de l'indignation",
      "Reconstituer la boucle entre abus, grief commun, association et perte d'autorité. Pourquoi une injonction juridique ne peut-elle annuler les causes affectives ?"
    ],
    [
      "III.12–17 : alliance",
      "Comparer deux collectivités qui mutualisent un service. Distinguer les moyens gagnés, les décisions désormais communes et la durée de l'accord ; ce cas moderne ne reproduit pas tout le droit des États de Spinoza."
    ],
    [
      "V.1–5 : droit et qualité de vie",
      "Comparer deux cités imaginaires également calmes : l'une par intimidation, l'autre par coopération. Examiner les causes de la stabilité et les possibilités d'action, pas seulement le nombre de conflits."
    ],
    [
      "V.6–7 : transformer les causes",
      "Pourquoi changer le titulaire du pouvoir sans changer la structure peut-il reproduire la domination ? Distinguer le texte de Spinoza de sa lecture hypothétique de Machiavel."
    ],
    [
      "VI.1–4 : stabilité ou liberté ?",
      "Comparer une association qui se maintient grâce à la coopération et une autre par la peur. Distinguer maintien de la forme et qualité de la vie commune."
    ],
    [
      "VI.5–8 : le paradoxe du roi",
      "Dessiner les dépendances d’un décideur qui porte seul le titre mais dépend de conseillers. Pourquoi l’officialisation de ces médiations peut-elle modifier sa capacité d’agir ?"
    ],
    [
      "VI.15–25 : délibération",
      "Reconstruire le circuit de l’information, de la consultation et de la décision. Distinguer une consultation obligatoire d’une décision collégiale."
    ],
    [
      "VI.26–29 : justice et incitations",
      "Examiner les garanties de procédure et la tension possible entre financement par sanctions et impartialité. La justification de VII reste à lire."
    ],
    [
      "VI.11,32,37 : périmètre de la liberté",
      "Repérer les conditions d’appartenance et exclusions, puis distinguer les principes généraux du TP de ce modèle historique."
    ],
    [
      "VII.1–2 : deux volontés",
      "Reconstituer l'exemple d'Ulysse. Distinguer une décision préalable, une impulsion et une règle publique durable. Pourquoi l'analogie ne suffit-elle pas à établir une constitution ?"
    ],
    [
      "VII.3–5 : délibération et décision",
      "Dans une cité imaginaire, comparer ce que savent plusieurs métiers et ce que sait le décideur. Expliquer le passage de leurs expériences aux avis communs, puis à la décision."
    ],
    [
      "VII.6–14 : intérêt et vertu",
      "Reconstruire trois motifs de soutenir la paix ou le renouvellement des charges. Distinguer accord rationnel, convergence passionnelle et résultat institutionnel."
    ],
    [
      "VII.21,25 : justice et succession",
      "Expliquer le problème des incitations judiciaires et la distinction entre héritage privé et autorité publique. Formuler une objection à chacun sans les confondre."
    ],
    [
      "VII.26–31 : liberté et conditions de transition",
      "Pourquoi une constitution valable pour une multitude libre ne peut-elle être imposée sans risque à toute société ? Distinguer droit institué, secret nécessaire et domination."
    ],
    [
      "VIII.1–6 : aristocratie et absolu",
      "Expliquer pourquoi une assemblée est plus durable que ses membres et pourquoi l'exclusion politique n'annule pas la puissance du peuple. Distinguer souveraineté formelle, puissance effective et qualité du régime."
    ],
    [
      "VIII.12–16 : fermeture progressive",
      "Reconstituer la succession entre installation des habitants, exclusion des nouveaux venus et concentration des droits. Repérer le caractère conjectural du récit et les limites du remède proposé."
    ],
    [
      "VIII.19–28 : qui contrôle ?",
      "Dessiner les fonctions de l'assemblée et des syndics. Expliquer le cercle vicieux des lois sans garanties, puis examiner les conflits d'intérêts des contrôleurs."
    ],
    [
      "VIII.29–36 : décision et incertitude",
      "Reconstituer une délibération fictive où aucun avis ne recueille d'abord une majorité. Distinguer préparation, vote, ajournement et résolution du désaccord."
    ],
    [
      "VIII.37–41 : objection à l'alignement des intérêts",
      "Pourquoi la rémunération par sanctions pourrait-elle corriger une partialité tout en en créant une autre ? Confronter l'argument de Spinoza à cette objection sans supprimer l'un ou l'autre."
    ],
    [
      "VIII.44–49 : savoir et liberté",
      "Comparer l'autorité officielle et l'autorité issue de l'expérience administrative. Puis distinguer liberté d'expression, culte public, accès au pouvoir et liberté d'enseigner."
    ],
    [
      "IX.2–6 : unité et autonomie",
      "Dessiner les affaires propres à trois villes et les affaires communes. Distinguer une alliance réversible d'un État uni et la majorité des villes de la représentation proportionnelle."
    ],
    [
      "IX.14–15 : délibération",
      "Reconstruire un désaccord qui produit une proposition nouvelle ; préciser les conditions qui empêchent la confrontation de se transformer en domination."
    ],
    [
      "X.1–3 : corriger sans détruire",
      "Comparer un correcteur exceptionnel et une fonction de contrôle continue. Identifier le risque de concentration et l'objection possible au contrôle permanent."
    ],
    [
      "X.4–10 : trois registres",
      "Distinguer sanction, orientation des affects et action rationnelle. Pourquoi la terreur collective représente-t-elle un test difficile pour toute règle durable ?"
    ],
    [
      "XI.1–3 : qui participe ?",
      "Comparer une assemblée nombreuse par cooptation et une plus petite dont l'accès est fixé par la loi. Expliquer le critère de Spinoza et ses différences avec l'usage moderne."
    ],
    [
      "XI.4 : tester une inférence",
      "Distinguer l'observation d'une dépendance, l'hypothèse de son origine institutionnelle et l'affirmation d'une faiblesse naturelle. Qu'est-ce que le texte permet réellement de conclure ? Ne pas inventer la suite manquante."
    ]
  ],
  "third": [
    [
      1,
      "Citoyen et sujet",
      "TP II.17 ; III.2",
      "Une même personne reçoit les avantages de la vie commune comme citoyen et se trouve tenue par ses règles comme sujet. Le chapitre commence par le vocabulaire commun aux trois régimes.",
      "Distinguer appartenance politique et exercice direct de la souveraineté."
    ],
    [
      2,
      "La souveraineté comme rapport de puissance",
      "TP II.15–16 ; Éthique I.34",
      "L'État ne tire pas son droit d'une puissance séparée de ceux qui le composent : la coordination de la multitude constitue sa capacité d'agir.",
      "L'unité politique n'implique pas que tous pensent effectivement la même chose."
    ],
    [
      3,
      "Ce qui subsiste du droit naturel",
      "TP II.12 ; III.4–5",
      "La décision privée ne peut tenir lieu de règle publique. Cependant les personnes continuent à agir selon leur nature et à apprécier leurs intérêts, même quand elles obéissent.",
      "Renoncer à décider juridiquement pour tous n'est pas perdre la faculté de juger."
    ],
    [
      4,
      "Interpréter la loi",
      "TP III.3, IV.1",
      "Si chacun pouvait imposer sa propre interprétation de la règle dans son affaire, la décision commune serait remplacée par autant de décisions concurrentes.",
      "Interpréter pour soi n'est pas disposer d'une interprétation juridiquement contraignante."
    ],
    [
      5,
      "Obligation civile et désaccord",
      "TP III.3–4 ; III.8",
      "L'unité de l'ordre civil suppose une décision publique applicable aussi aux personnes qui la désapprouvent.",
      "L'obligation d'exécuter une règle ne prouve ni sa justice rationnelle ni la conviction intime du sujet."
    ],
    [
      6,
      "Obéir sans renoncer à la raison",
      "TP II.11,15 ; Éthique IV.65,73",
      "Même une règle particulière jugée mauvaise peut être suivie rationnellement lorsque le bénéfice de l'ordre commun l'emporte sur ce désavantage.",
      "Le raisonnement suppose les limites effectives de la souveraineté examinées ensuite ; il ne rend pas toute loi bonne."
    ],
    [
      7,
      "La rationalité de l'État",
      "TP II.11 ; Éthique IV.35–37",
      "Une organisation orientée vers des intérêts partageables consolide la coordination dont dépend sa puissance.",
      "Une rationalité institutionnelle ne présuppose pas des citoyens individuellement sages."
    ],
    [
      8,
      "Les limites de la contrainte",
      "TP II.10 ; TTP XX",
      "La menace et la récompense peuvent modifier les conduites, mais ne permettent pas de produire arbitrairement une croyance ou un affect déterminé.",
      "Une impossibilité effective ne se confond pas avec une immunité juridique absolue de toutes les conduites."
    ],
    [
      9,
      "L'indignation collective",
      "TP II.13,16 ; Éthique III DA20",
      "Lorsqu'une décision suscite un grief partagé, les capacités auparavant coordonnées par l'État peuvent se coordonner contre lui.",
      "Une contestation individuelle et une coalition capable d'affaiblir l'État sont deux phénomènes distincts."
    ],
    [
      10,
      "Religion intérieure et concorde",
      "TP II.8,11 ; TTP XIV, XIX–XX",
      "L'exercice de la raison et la connaissance de Dieu ne sont pas des décisions qu'un souverain puisse prendre à la place du sujet. Le culte public relève d'un autre problème.",
      "Ne pas assimiler liberté intérieure, propagation publique d'un culte et compétence civile."
    ],
    [
      11,
      "Les États entre eux",
      "TP III.2 ; II.14",
      "Faute de souverain commun, les relations extérieures reproduisent certains traits de l'état de nature. Les États disposent toutefois d'une continuité supérieure à celle d'une personne isolée.",
      "Analogie de structure, non identité biologique entre personne et État."
    ],
    [
      12,
      "Indépendance et coopération",
      "TP II.9–10,13,15",
      "La dépendance envers un autre État limite l'autonomie ; une coopération peut néanmoins augmenter les ressources dont chacun dispose.",
      "L'autonomie ne signifie donc pas nécessairement l'isolement."
    ],
    [
      13,
      "Asymétrie de la guerre et de la paix",
      "TP III.11–12",
      "Une confrontation peut être engagée unilatéralement, mais une relation pacifique suppose au moins deux parties.",
      "Décrire le droit naturel des États ne revient pas à approuver moralement la guerre."
    ],
    [
      14,
      "Les causes d'une alliance",
      "TP II.10,12 ; III.13",
      "Les engagements entre États dépendent des intérêts et des circonstances qui rendent leur maintien possible.",
      "Ce constat n'abolit pas la bonne foi rationnelle : voir III.17 ; ne pas le transposer sans précaution au droit international contemporain."
    ],
    [
      15,
      "Interprétation commune du traité",
      "TP III.13–14",
      "Le règlement des désaccords portant sur une paix appartient aux parties qui l'ont constituée.",
      "Une convention partagée n'est pas une décision qu'un partenaire peut imposer seul comme interprétation commune."
    ],
    [
      16,
      "Étendre la confédération",
      "TP III.12–15",
      "Multiplier les partenaires modifie la capacité de chacun d'agir isolément et accroît sa dépendance envers les décisions communes.",
      "Une réduction des possibilités unilatérales peut accompagner un accroissement de la puissance collective."
    ],
    [
      17,
      "Bonne foi et engagements",
      "Éthique IV.72 ; TP II.12, III.14",
      "Spinoza répond à l'objection morale : une promesse dont le maintien nuit désormais au bien commun ne doit pas être tenue mécaniquement.",
      "Distinguer l'engagement initial, la modification de ses conditions et l'exigence rationnelle de bonne foi."
    ],
    [
      18,
      "La généralité de la démonstration",
      "Éthique III.6–7 ; TP I.7",
      "Le raisonnement prend pour base l'effort de conservation commun aux sages et aux ignorants, non une psychologie réservée aux individus vertueux.",
      "Un fondement universel ne signifie pas que les conduites passionnelles et rationnelles produisent les mêmes effets."
    ]
  ],
  "fourth": [
    [
      1,
      "Les compétences du souverain",
      "TP III.3–5,12–13",
      "La décision législative, l'interprétation publique et les décisions de guerre ou de paix relèvent de l'autorité commune.",
      "La compétence de décider ne garantit pas la qualité de la décision."
    ],
    [
      2,
      "Les moyens de l'action publique",
      "TP III.1 ; IV.1",
      "L'administration de la justice et les ressources nécessaires aux affaires communes dérivent de la direction de la république, y compris lorsqu'elles sont confiées à des agents.",
      "Délégation d'une tâche et possession indépendante de la souveraineté ne sont pas identiques."
    ],
    [
      3,
      "Agir pour l'État sans mandat",
      "TP IV.1–2",
      "L'initiative privée qui se substitue à l'autorité commune empiète sur son pouvoir, même lorsqu'elle se prétend utile.",
      "L'intention bienveillante ne suffit pas à constituer une compétence publique."
    ],
    [
      4,
      "Les lois de conservation de l'État",
      "TP III.7–9 ; Éthique IV.20",
      "L'autorité ne peut produire des effets incompatibles avec la nature des personnes. Ses propres actes peuvent détruire les dispositions affectives qui rendent l'obéissance possible.",
      "La limite est causale et relationnelle, non une règle civile supérieure simplement supposée."
    ],
    [
      5,
      "En quel sens l'État peut-il fauter ?",
      "TP IV.4 ; Éthique IV.18 sc.",
      "L'État peut être évalué selon les conditions de sa propre conservation sans être pour autant un sujet civil placé sous une autorité souveraine supérieure.",
      "Distinguer faute contre sa propre puissance et infraction à une loi civile."
    ],
    [
      6,
      "Les conditions du pacte politique",
      "TP III.9 ; IV.4–5",
      "La violation des règles constitutives peut faire perdre au gouvernement l'appui dont il dépend et défaire l'ordre civil lui-même.",
      "Ce mécanisme ne constitue pas encore une théorie moderne du contrôle juridictionnel des gouvernants."
    ]
  ],
  "fifth": [
    [
      1,
      "Pouvoir et meilleur usage du pouvoir",
      "TP II.11, III.7 ; Éthique IV.24",
      "L'aptitude à gouverner n'est pas le critère suffisant d'un bon gouvernement : il faut encore examiner comment cette aptitude est exercée.",
      "Droit naturel effectif et évaluation rationnelle ne se recouvrent pas."
    ],
    [
      2,
      "Juger l'organisation plutôt que les individus",
      "TP I.6 ; V.1",
      "La qualité d'un État se mesure à sa capacité d'assurer la sécurité et la concorde. Des désordres récurrents invitent à examiner l'agencement des institutions.",
      "Cette méthode n'implique pas que les individus n'aient aucune causalité propre."
    ],
    [
      3,
      "La vertu institutionnelle",
      "TP II.15 ; V.2",
      "Les habitudes de coopération et le respect durable des règles signalent une organisation capable de les favoriser.",
      "Un comportement individuel vertueux n'est pas exclusivement attribuable à une disposition privée."
    ],
    [
      4,
      "La paix est une capacité positive",
      "TP II.19 ; Éthique IV.73",
      "Le silence d'une population paralysée n'atteste pas sa capacité de vivre et d'agir ensemble.",
      "Distinguer absence de conflit observable, obéissance stable et concorde active."
    ],
    [
      5,
      "La vie proprement humaine",
      "TP V.4 ; Éthique IV.24–28",
      "La conservation organique ne suffit pas à définir la qualité d'une vie humaine : l'exercice de la raison et de la vertu en est une dimension décisive.",
      "La vie rationnelle n'est pas une sortie de la Nature ni un mépris du corps."
    ],
    [
      6,
      "Multitude libre et multitude subjuguée",
      "TP III.8–9 ; Éthique III DA12–13",
      "Un ordre institué librement et un ordre imposé peuvent relever du même principe de droit naturel mais différer par leurs fins et leurs ressorts affectifs.",
      "L'espérance et la crainte sont des affects instables ; leur comparaison politique n'identifie pas l'espérance à la liberté rationnelle."
    ],
    [
      7,
      "Machiavel et les causes de la tyrannie",
      "TP I.6 ; V.6 ; Le Prince (rapprochement)",
      "Éliminer un tyran sans transformer les rapports qui rendent possible la tyrannie ne garantit aucune liberté durable. Spinoza envisage une lecture du projet de Machiavel favorable à la liberté.",
      "Il s'agit d'une hypothèse interprétative explicite de Spinoza, non d'une preuve de l'intention de Machiavel."
    ]
  ],
  "sixth": [
    [
      1,
      "Genèse affective de la multitude",
      "III.9 ; II.15",
      "Une association naît souvent d’un affect partagé, tandis que la difficulté de vivre isolé entretient le besoin de relations sociales.",
      "La genèse passionnelle ne préjuge pas de la qualité rationnelle de l’institution."
    ],
    [
      2,
      "Changer la forme de l’État",
      "VI.1 ; IV.6",
      "Le besoin de société subsiste même lorsque le régime se défait : les conflits peuvent produire une autre constitution.",
      "Distinguer persistance de la vie sociale et conservation d’une forme politique déterminée."
    ],
    [
      3,
      "L’art des institutions",
      "I.6 ; V.2",
      "Organiser les responsabilités pour que l’intérêt commun ne dépende pas de la vigilance exceptionnelle d’un individu.",
      "Une conduite conforme à la raison n’est pas nécessairement motivée par une idée adéquate."
    ],
    [
      4,
      "Durée et servitude",
      "V.4–6",
      "Une longue stabilité ne suffit pas à justifier un régime : les désaccords visibles peuvent accompagner une vie plus libre.",
      "Les exemples historiques du texte ne démontrent pas une loi comparative universelle."
    ],
    [
      5,
      "Le pouvoir solitaire est une fiction",
      "III.2 ; II.13",
      "Un roi ne dispose pas personnellement des capacités nécessaires à toutes les fonctions publiques. Une cour peut exercer le pouvoir effectif derrière son titre.",
      "Aristocratie cachée désigne ici un diagnostic du fonctionnement, non le régime VIII–X."
    ],
    [
      6,
      "La peur du gouvernant",
      "III.9 ; V.7",
      "Lorsque sa sécurité est dissociée de celle des sujets, le roi risque de consacrer ses efforts à neutraliser les personnes dont il dépend.",
      "Il s’agit d’un mécanisme institutionnel, non d’une psychologie de tous les monarques."
    ],
    [
      7,
      "Le problème du successeur",
      "VI.6",
      "La rivalité dynastique peut favoriser une éducation qui diminue les capacités du futur souverain.",
      "Ne pas naturaliser cette rivalité : elle dépend des rapports de pouvoir."
    ],
    [
      8,
      "Aligner les intérêts",
      "VI.3–7",
      "La constitution recherchée doit rendre compatibles l’autonomie du roi et la sécurité de la multitude.",
      "Le chapitre VI énonce le dispositif ; VII en apportera les raisons."
    ],
    [
      9,
      "Égalité territoriale",
      "VI.8 ; II.15",
      "La participation à la défense commune conditionne le statut des villes et l’égalité de leurs citoyens.",
      "L’égalité du modèle demeure limitée au corps civique défini par VI.11 et 32."
    ],
    [
      10,
      "Organisation de la défense",
      "VI.5,9",
      "La défense confiée aux citoyens et la limitation du commandement supérieur visent à éviter une puissance militaire séparée.",
      "Prescription historique à examiner en VII, non recommandation militaire contemporaine."
    ],
    [
      11,
      "Familles civiques et exclusions",
      "VI.9–10",
      "Le corps civique est organisé en groupes enregistrés, avec des conditions d’admission et des exclusions.",
      "Les exclusions liées au handicap, au statut domestique et aux condamnations doivent rester visibles."
    ],
    [
      12,
      "Sol et financement",
      "VI.8–9",
      "La propriété publique du sol et les loyers réguliers constituent la base matérielle du modèle monarchique.",
      "Il ne s’agit pas d’une théorie générale abolissant toute propriété privée."
    ],
    [
      13,
      "Limiter la noblesse",
      "VI.5,11",
      "Le privilège nobiliaire est circonscrit à la lignée royale plutôt que diffusé dans l’ensemble des familles civiques.",
      "Une distinction héréditaire subsiste malgré la limitation de son extension."
    ],
    [
      14,
      "Limiter les ramifications dynastiques",
      "VI.7,13",
      "Les restrictions matrimoniales et successorales visent certaines branches proches de la famille royale.",
      "Règles historiquement situées ; ne pas les présenter comme des normes contemporaines."
    ],
    [
      15,
      "Un conseil nombreux et renouvelé",
      "VI.5,8,11",
      "La représentation des familles, la pluralité des conseillers et la durée limitée des charges rendent visible la médiation collective.",
      "La représentation par familles ne correspond pas au suffrage individuel moderne."
    ],
    [
      16,
      "Transmission de l’expérience",
      "VI.15",
      "Le choix royal s’effectue parmi des candidats issus des familles ; le renouvellement échelonné maintient une continuité de compétence.",
      "Distinguer sélection par le roi et constitution des listes de candidats."
    ],
    [
      17,
      "Conseiller avant de décider",
      "VI.8,15–16",
      "Le conseil protège les règles fondamentales et doit être entendu avant la décision royale, y compris en cas de désaccord.",
      "L’avis obligatoire ne signifie pas que le conseil tranche seul."
    ],
    [
      18,
      "Exécution et administration",
      "VI.17 ; IV.2",
      "Le conseil assure la publicité et la mise en œuvre des décisions ; il n’est pas seulement une assemblée consultative.",
      "Distinguer élaboration, décision et exécution."
    ],
    [
      19,
      "Circulation publique de l’information",
      "VI.17–18",
      "Les demandes et informations extérieures passent par le conseil, qui rend la situation de la cité accessible au roi.",
      "L’image du corps et des sens est une analogie fonctionnelle, non une identité biologique."
    ],
    [
      20,
      "Tutelle et continuité",
      "VI.7,19",
      "Le conseil prend en charge l’éducation et la minorité du successeur, avec un remplacement provisoire du monarque.",
      "La succession n’est pas laissée à la seule disponibilité personnelle du roi."
    ],
    [
      21,
      "Compétence des conseillers",
      "VI.15–16",
      "La connaissance des institutions et, pour les juristes, des États voisins est une condition d’accès au conseil.",
      "Les seuils d’âge et exclusions pénales sont propres au modèle."
    ],
    [
      22,
      "Présence et niveau de décision",
      "VI.17,21",
      "La présence complète est exigée pour les affaires générales, avec remplacement ; des affaires limitées admettent un quorum moindre.",
      "Distinguer présence requise et unanimité des votes."
    ],
    [
      23,
      "Égalité de procédure",
      "VI.15,22",
      "La rotation des présidences et de l’ordre des prises de parole empêche la priorité permanente d’une famille.",
      "L’égalité procédurale ne supprime pas les exclusions du corps civique."
    ],
    [
      24,
      "Continuité administrative",
      "VI.18,22",
      "Un groupe restreint assure les tâches courantes entre les sessions du grand conseil sans ouvrir de nouvelles affaires.",
      "Distinguer gestion quotidienne et pouvoir d’innovation décisionnelle."
    ],
    [
      25,
      "Délibération et pluralité des avis",
      "VI.17,23–24",
      "L’examen en plusieurs temps rend possibles des avis concurrents soutenus par une fraction suffisante du conseil, parmi lesquels le roi choisit.",
      "Le vote familial et le seuil fixé ne sont pas un principe majoritaire moderne."
    ],
    [
      26,
      "Justice et réexamen",
      "IV.2 ; VI.21,24",
      "Les juristes jugent sous contrôle de régularité ; la partialité démontrée peut rouvrir le procès. Spinoza oppose l’administration de preuves à la torture.",
      "Ne pas assimiler ce contrôle à une séparation contemporaine complète des pouvoirs."
    ],
    [
      27,
      "Pluralité des juges",
      "VI.26",
      "Le nombre impair, le renouvellement et la répartition des juges entre familles visent une justice moins dépendante d’une personne.",
      "Le texte propose des effectifs et conditions d’âge précis à confronter à VII."
    ],
    [
      28,
      "Vote judiciaire secret",
      "VI.26–27",
      "La présence des juges et le vote secret structurent la décision collégiale.",
      "La confidentialité du vote ne suffit pas à garantir l’impartialité."
    ],
    [
      29,
      "Rémunération de la justice",
      "VI.26–28",
      "Spinoza propose de financer les fonctions judiciaires et certaines fonctions du conseil à partir des sanctions et des frais de procès.",
      "Ce dispositif peut soulever une difficulté d’incitation : la justification de VII doit être examinée."
    ],
    [
      30,
      "Conseils locaux",
      "VI.9,24",
      "Des conseils renouvelés prennent en charge les affaires des villes sous l’organisation commune.",
      "Autonomie locale limitée : ils restent subordonnés aux conseils centraux."
    ],
    [
      31,
      "Coût de la défense",
      "VI.10,12",
      "La répartition des charges de défense distingue la paix et la guerre et tient compte de la perte de revenu du travail quotidien.",
      "Les modalités historiques de rémunération ne sont pas une norme à transposer."
    ],
    [
      32,
      "Admission des nouveaux citoyens",
      "VI.11",
      "Des voies d’entrée dans le corps civique existent pour certains descendants ou habitants étrangers ; l’accroissement de la population est valorisé.",
      "L’accès reste conditionnel et les non-citoyens n’ont pas le même statut."
    ],
    [
      33,
      "Diplomatie et trésor public",
      "III.15 ; VI.13",
      "Les ambassadeurs appartiennent à la noblesse, mais leur mission est financée par le trésor commun.",
      "Séparation financière partielle entre maison royale et affaires publiques."
    ],
    [
      34,
      "Distinguer cour et État",
      "VI.5,12",
      "Les dépendants rémunérés par la maison royale sont exclus des fonctions publiques ; la protection du roi dépend du corps civique.",
      "Le mécanisme vise la confusion entre fidélité privée et charge commune."
    ],
    [
      35,
      "Finalité déclarée de la guerre",
      "V.6 ; VI.8",
      "La paix est donnée comme fin de la guerre ; Spinoza propose néanmoins des mesures coercitives envers les villes conquises.",
      "Ne pas masquer la violence de ces prescriptions ni les confondre avec l’éthique de la concorde."
    ],
    [
      36,
      "Mariage et conflits d’intérêts",
      "VI.13–14,34",
      "Les restrictions matrimoniales du roi et les incompatibilités de charges limitent certaines dépendances familiales et étrangères.",
      "Ces règles dynastiques ne constituent pas une théorie générale du mariage."
    ],
    [
      37,
      "Indivisibilité du régime",
      "VI.2,7",
      "La succession unique vise à éviter le partage patrimonial de la cité entre héritiers.",
      "L’exclusion des femmes de la succession marque une limite historique du modèle."
    ],
    [
      38,
      "Succession sans fils",
      "VI.36–37",
      "La règle prévoit un héritier de substitution selon la proximité dynastique et la situation matrimoniale.",
      "Le critère masculin est une exclusion explicite, non une conséquence nécessaire de l’ontologie."
    ],
    [
      39,
      "Obligation civile et annonce de la preuve",
      "III.5 ; VI.18–19",
      "Les citoyens restent soumis aux décrets royaux régulièrement transmis ; Spinoza annonce la justification des fondements au chapitre VII.",
      "L’obligation civile ne transforme pas toute décision en bonne décision ; voir V.1."
    ],
    [
      40,
      "Culte et opinions",
      "III.10 ; TTP XIX–XX",
      "Le financement des cultes est séparé des villes et les opinions ne sont visées que dans la mesure où elles sont jugées séditieuses.",
      "La liberté d’opinion et l’autorisation du culte public demeurent distinctes."
    ]
  ],
  "seventh": [
    [
      1,
      "La règle contre l'impulsion",
      "VI.3,5–6 ; IV.6 ; Éthique IV.7",
      "L'épisode d'Ulysse sert à distinguer la décision institutionnelle durable de l'impulsion du titulaire du pouvoir. Le refus d'un ordre incompatible avec les fondements peut être une forme d'obéissance à la constitution monarchique.",
      "Ce n'est pas une permission générale de désobéir : le conflit concerne la volonté juridiquement constituée et l'ordre ponctuel."
    ],
    [
      2,
      "Donner une force réelle aux lois",
      "III.9 ; VI.3,8 ; Éthique IV.14",
      "Une déclaration de liberté ne se maintient que si des rapports de puissance rendent son respect possible même lorsque les passions changent. La preuve recherchée porte sur la sécurité conjointe du roi et des citoyens.",
      "Ne pas confondre validité formelle et garantie effective ; la stabilité ne suffit pas à définir le meilleur État (V.1–5)."
    ],
    [
      3,
      "Pourquoi le roi a besoin du conseil",
      "VI.15–19 ; VI.5",
      "La connaissance et l'attention d'un individu sont limitées et intermittentes. Le conseil remédie à cette discontinuité et permet à l'État de poursuivre son action quand le roi ne peut s'en charger.",
      "L'unité de direction ne signifie ni omniscience du monarque ni pensée identique de tous les conseillers."
    ],
    [
      4,
      "Composer des intérêts et des savoirs",
      "VI.15,21,25 ; Éthique IV.35–37",
      "Une assemblée issue de plusieurs milieux relie les problèmes de chacun aux décisions communes. L'expérience de métiers et de situations différentes apporte une connaissance que le roi seul ne possède pas.",
      "Spinoza suppose ici une convergence majoritaire ; elle ne constitue pas un théorème selon lequel tout vote majoritaire est juste."
    ],
    [
      5,
      "Ce que la multitude délègue",
      "VI.17,25 ; III.2 ; II.16",
      "La fonction royale consiste à trancher les désaccords et à accélérer l'action commune. La délibération demeure au conseil, qui limite le choix royal à des avis suffisamment soutenus.",
      "La délégation n'épuise pas le droit de la multitude ; l'avantage de la décision rapide en guerre ne justifie pas une servitude en paix."
    ],
    [
      6,
      "L'espoir d'exercer une charge",
      "VI.15–16 ; Éthique III.29,30 et définition des affects 30",
      "La possibilité largement distribuée de devenir conseiller oriente l'ambition vers des conduites reconnues par la cité.",
      "Un mobile passionnel peut produire des effets utiles sans être une vertu rationnelle au sens strict."
    ],
    [
      7,
      "Qui supporte le coût des conflits ?",
      "VI.10,30 ; V.5–6",
      "Les conseillers ont des proches et des activités dont la guerre menace l'existence. Le dispositif cherche à rapprocher les décisions de leurs conséquences pour les citoyens.",
      "Cette convergence est une hypothèse causale du modèle, non une certitude que toute population refusera la guerre."
    ],
    [
      8,
      "L'interdépendance économique",
      "VI.12 ; Éthique IV.18 sc.",
      "La propriété publique du sol et les relations de crédit sont censées faire dépendre la prospérité de chacun de celle des autres et de la paix.",
      "Les effets escomptés d'un régime foncier particulier ne sont pas des conséquences universelles du conatus."
    ],
    [
      9,
      "Le coût de la corruption",
      "VI.25 ; VII.5",
      "La pluralité des voix requises pour transmettre un avis empêche une faveur isolée de devenir immédiatement une décision collective.",
      "Un seuil protège contre certaines formes de captation, non contre toute coalition ou corruption systémique."
    ],
    [
      10,
      "L'institution défendue par ses membres futurs",
      "VI.15–16 ; VII.6",
      "Le renouvellement des charges fait de leur accessibilité future un intérêt partagé. Le conseil peut remplacer le roi négligent dans certaines nominations ; sa composition ne dépend donc pas uniquement de lui.",
      "La défense de la règle par des affects communs diffère de sa seule proclamation écrite."
    ],
    [
      11,
      "Le roi et le bien commun",
      "VI.8,25 ; VII.4–5 ; III.7",
      "Le roi peut rechercher sa propre sécurité ou agir généreusement ; l'organisation doit faire converger ces mobiles vers le soutien des avis communs et la conciliation.",
      "La convergence ne suppose pas la conversion morale préalable du souverain."
    ],
    [
      12,
      "L'indépendance du corps civique",
      "VI.10 ; II.9–10",
      "Si les moyens de défense dépendent d'un groupe étranger aux intérêts civiques, le roi risque de lui devoir son maintien plutôt qu'aux citoyens. Le modèle relie donc défense et appartenance politique.",
      "Il s'agit de la constitution historique envisagée par Spinoza, non d'une prescription militaire actuelle."
    ],
    [
      13,
      "Le renouvellement contre la fermeture",
      "VI.15–16 ; VII.9–10",
      "Les mandats limités et échelonnés empêchent que la charge devienne un patrimoine permanent et maintiennent la possibilité d'un contrôle par les successeurs.",
      "Spinoza discute la durée optimale ; ne pas confondre ce dispositif avec une règle valable pour toute organisation."
    ],
    [
      14,
      "Sécurité du roi et pluralité des médiations",
      "VI.5–8 ; VII.12–13",
      "Un entourage restreint peut concentrer le pouvoir dont le roi dépend. Une assemblée large, renouvelée et relativement égale réduit cette dépendance envers quelques personnes.",
      "Le risque collectif demeure si le souverain attaque les libertés communes ; la pluralité n'est pas une assurance absolue."
    ],
    [
      15,
      "Transition de la preuve",
      "VI.9–14 ; VII.1–14",
      "Après avoir établi la fonction du conseil, Spinoza reprend les autres conditions du chapitre VI pour expliquer la cohérence de l'ensemble.",
      "Cette articulation est un repère de lecture : l'ordre des justifications ne reproduit pas mécaniquement celui des prescriptions."
    ],
    [
      16,
      "Autonomie et ressources territoriales",
      "VI.9 ; II.9,13",
      "La sécurité matérielle des villes conditionne leur capacité à préserver leur liberté. Une ville dépendante de la protection d'une autre ne possède pas le même droit effectif.",
      "L'autonomie est relationnelle, non synonyme d'autarcie."
    ],
    [
      17,
      "Éviter une puissance séparée",
      "VI.10 ; VII.12,16",
      "Spinoza associe les restrictions sur le recrutement et la durée du commandement à la volonté de maintenir les moyens de défense dans l'ordre civique.",
      "Analyser la dépendance institutionnelle, sans transformer le passage en manuel militaire ni en règle contemporaine."
    ],
    [
      18,
      "Représenter les villes",
      "VI.11,15 ; II.16–17",
      "La répartition familiale des sièges doit donner plus de poids aux villes plus peuplées. Spinoza s'appuie sur les attachements collectifs existants pour instituer une certaine égalité.",
      "Cette représentation demeure celle d'un corps civique restreint, et non l'égalité politique universelle."
    ],
    [
      19,
      "Le droit du sol comme rapport commun",
      "VI.12 ; II.23 ; VII.8",
      "L'appropriation durable du sol dépend des capacités communes qui la garantissent. La valeur de son usage est rapportée au besoin d'habiter et de défendre la cité.",
      "Ne pas confondre cette justification du modèle foncier monarchique avec une abolition de tous les biens privés."
    ],
    [
      20,
      "La reproduction de la noblesse",
      "VI.13–14 ; VII.18",
      "La limitation du groupe nobiliaire est destinée à empêcher l'accumulation des privilèges et l'apparition d'intérêts dynastiques divergents de ceux des citoyens.",
      "Les jugements de Spinoza sur la noblesse sont historiques ; les restrictions familiales restent contestables."
    ],
    [
      21,
      "Justice et incitations",
      "VI.26–29 ; IV.2",
      "Pluralité des juges, renouvellement et rémunération à l'acte sont censés limiter la corruption et l'allongement des procès. Spinoza cherche à relier le sort économique des juges à celui des justiciables.",
      "Le financement par sanctions ou vacations peut lui-même créer des conflits d'intérêts ; la justification ne prouve pas l'absence de tels effets."
    ],
    [
      22,
      "Défense commune et rémunération",
      "VI.10,30–31 ; VII.7,12",
      "Spinoza oppose l'intérêt civique dans la défense commune à la rémunération des fonctions accomplies au service d'autrui. Un corps professionnel séparé risque, dans son modèle, de devenir politiquement privilégié.",
      "La distinction dépend de sa conception du citoyen et de la défense ; elle ne démontre pas une règle universelle de rémunération."
    ],
    [
      23,
      "Admission et entourage dynastique",
      "VI.32–33 ; VII.14",
      "L'accueil de nouveaux citoyens et l'attribution de tâches pacifiques aux proches du roi relèvent de la sécurité de l'ensemble ; l'enjeu est de réduire les rivalités de cour.",
      "Les exemples historiques servent d'arguments comparatifs, pas de preuve que les restrictions dynastiques sont nécessaires partout."
    ],
    [
      24,
      "Affaires privées et relations entre États",
      "VI.34–36 ; III.11–14",
      "Les liens matrimoniaux du souverain risquent d'engager les affaires communes dans des conflits dynastiques. Le texte veut limiter cette confusion.",
      "La prescription matrimoniale n'est pas une théorie générale des relations familiales ou internationales."
    ],
    [
      25,
      "Succession et persistance de la cité",
      "VI.37–38 ; II.17,23 ; III.2",
      "Le droit de transmettre des biens privés vient de l'ordre civil qui survit au testateur. La succession à la souveraineté, elle, requiert la puissance de la multitude ; le royaume n'est donc pas un bien personnel transmissible à volonté.",
      "La continuité dynastique proposée repose sur une institution préalable, avec une exclusion des femmes qu'il faut distinguer du principe général."
    ],
    [
      26,
      "La condition d'une multitude libre",
      "VI.40 ; III.10 ; TTP XIX–XX",
      "La conviction religieuse ne peut être cédée comme une chose. Spinoza conclut aussi que son agencement suppose une multitude libre qui institue la monarchie, et non une transformation instantanée de n'importe quel régime.",
      "Le modèle n'est pas une recette de transition politique ; ses conditions historiques sont déterminantes."
    ],
    [
      27,
      "Une nature humaine commune",
      "I.4–6 ; Éthique III préface ; VII.4",
      "Le défaut de jugement imputé au peuple dépend notamment de son exclusion de l'information et des décisions. Les dominants sont sujets aux mêmes passions que les dominés.",
      "L'unité de nature ne supprime pas les différences de formation, d'information et de puissance ; elle ne suffit pas non plus à effacer les exclusions du modèle."
    ],
    [
      28,
      "La paix comme orientation du dispositif",
      "V.4–6 ; VII.7,12,22",
      "Spinoza préfère une organisation dont les moyens sont accordés à la préservation des conditions de la vie commune plutôt qu'à l'expansion par la guerre.",
      "Mettre cette préférence en tension avec les prescriptions coercitives du chapitre VI, sans les harmoniser artificiellement."
    ],
    [
      29,
      "Secret et responsabilité publique",
      "VI.17–19 ; VII.27",
      "Le secret peut être nécessaire pour certaines affaires, mais son extension à l'ensemble des décisions rend possible une domination sans contrôle par les citoyens.",
      "Ne pas confondre publicité de la décision, divulgation de toute information et garantie automatique de la liberté."
    ],
    [
      30,
      "L'épreuve historique de l'Aragon",
      "IV.5–6 ; VII.1–2",
      "Spinoza mobilise le récit des institutions aragonaises pour illustrer la compatibilité entre monarchie et garanties collectives, puis leur fragilisation lorsque les rapports de puissance se modifient.",
      "Distinguer le récit rapporté par Spinoza de sa vérification historique moderne ; la résistance effective n'est pas assimilée à un recours civil ordinaire."
    ],
    [
      31,
      "La puissance du roi comme puissance composée",
      "II.16–17 ; III.2 ; VI.8 ; VII.11",
      "Le chapitre conclut que la liberté sous un roi dépend de la détermination de sa puissance par celle de la multitude. L'institution doit soutenir cette relation dans la durée.",
      "La monarchie ainsi définie n'est pas une souveraineté individuelle absolue ; VIII introduira un autre mode de composition."
    ]
  ],
  "eighth": [
    [
      1,
      "Élection et aristocratie",
      "II.17 ; VIII.2 ; XI (à venir)",
      "L’accès à la souveraineté dépend d’une élection par laquelle on devient patricien ; même une éligibilité très large ne change pas cette définition. Un groupe trop petit favorise les factions.",
      "Ne pas confondre élection des patriciens et suffrage universel : le principe d'admission distingue les régimes."
    ],
    [
      2,
      "Le risque de concentration",
      "VIII.1 ; VI.5",
      "La cooptation des proches peut réduire le nombre réel de gouvernants à quelques personnes influentes. Spinoza propose un effectif très large pour que des compétences suffisantes subsistent.",
      "Son estimation numérique repose sur des hypothèses empiriques, non sur une démonstration démographique."
    ],
    [
      3,
      "L'assemblée au-delà des individus",
      "VI.5 ; VII.25 ; III.2",
      "Une assemblée suffisamment nombreuse surmonte les limites personnelles du roi : insuffisance de capacité, succession, maladie et variations de volonté. Elle approche davantage la souveraineté absolue.",
      "La permanence institutionnelle n'est pas l'éternité au sens de l'Éthique I.D8. Spinoza réserve l'absolu au peuple entier s'il existe."
    ],
    [
      4,
      "L'absolu en droit et en fait",
      "II.16–17 ; III.9 ; VIII.3",
      "Le peuple exclu ne participe pas formellement à la décision, mais sa capacité de résistance demeure. Les gouvernants doivent tenir compte de cette puissance effective.",
      "La liberté obtenue par cette pression n'est pas une liberté garantie par une loi ; ne pas effacer l'écart entre titre et puissance."
    ],
    [
      5,
      "Le paradoxe de la stabilité aristocratique",
      "VIII.4 ; V.1–6",
      "Spinoza souhaite que les libertés des sujets résultent des conditions constitutives du régime plutôt que d'un conflit permanent entre corps patricien et population.",
      "Cette conception n'accorde pas au peuple une participation égale : elle pose une tension réelle avec l'émancipation politique."
    ],
    [
      6,
      "Les passions divergentes et la raison",
      "Éthique IV.32–35 ; VIII.3–5",
      "La diversité des passions individuelles peut rendre leur convergence plus difficile ; l'assemblée nombreuse est supposée pouvoir se réunir autour d'intérêts honnêtes ou tenus pour tels.",
      "Il s'agit d'une hypothèse de rationalisation collective, pas d'une preuve que toute majorité pense adéquatement."
    ],
    [
      7,
      "Recomposer les institutions selon le régime",
      "III.5 ; VIII.3–6 ; VI.9 sqq.",
      "Il faut reprendre les fonctions remplies par la constitution monarchique et rechercher des équivalents compatibles avec la souveraineté patricienne.",
      "Une même finalité politique n'implique pas l'identité des dispositifs ; la comparaison est fonctionnelle."
    ],
    [
      8,
      "Centre politique et territoire",
      "VI.9,11 ; VIII.3",
      "Le modèle privilégie une capitale et des villes frontières, mais n'exige plus la division familiale propre à la monarchie décrite au VI.",
      "Le chapitre IX examinera un autre agencement territorial ; ne pas identifier toute aristocratie à une capitale unique."
    ],
    [
      9,
      "La défense et le statut des sujets",
      "VI.10,31 ; VIII.3–5",
      "L'exclusion de la décision change les raisons de la participation à la défense et de sa rémunération. Spinoza maintient aussi le problème de la puissance autonome des commandants.",
      "Analyser la cohérence politique de prescriptions historiques, sans en faire des conseils militaires contemporains."
    ],
    [
      10,
      "Propriété foncière et attachement",
      "VI.12 ; VII.8 ; VIII.9",
      "Les sujets sans droits politiques risquent de quitter une cité à laquelle rien ne les attache matériellement. La vente du sol assortie d'une contribution publique remplace donc le modèle locatif monarchique.",
      "Le changement de régime foncier est lié au statut politique des habitants, non à une doctrine universelle de la propriété."
    ],
    [
      11,
      "Les quatre exigences de l'assemblée",
      "VIII.1–2,5",
      "Maintenir l'effectif, l'égalité relative des patriciens, la rapidité de décision et une puissance collective qui ne nuise pas aux sujets : ces exigences organisent la suite.",
      "Il faut distinguer égalité interne au corps dirigeant et égalité de tous les habitants."
    ],
    [
      12,
      "Genèse de l'oligarchisation",
      "I.5 ; VIII.2 ; Éthique III.27,32",
      "Le récit des fondateurs et des nouveaux habitants explique comment des droits initialement communs se ferment, puis comment l'extinction des familles et la recherche du pouvoir accélèrent la concentration.",
      "Spinoza propose une genèse plausible, pas une histoire universelle ni une justification de l'exclusion des nouveaux arrivants."
    ],
    [
      13,
      "Un rapport démographique à préserver",
      "VIII.1–2,11–12",
      "Le nombre des patriciens doit croître avec celui des habitants. Spinoza retient un rapport minimal d'un pour cinquante pour éviter le rétrécissement du corps souverain.",
      "Ce chiffre est un paramètre du modèle ; il ne rend pas la minorité dirigeante démocratique."
    ],
    [
      14,
      "Cooptation sans hérédité légale",
      "VIII.1,12 ; VIII.39",
      "Spinoza refuse de transformer l'accès des proches en privilège légal héréditaire, mais ne veut pas interdire leur élection. Il énumère néanmoins plusieurs critères restrictifs d'admission.",
      "Les exclusions de métier, d'origine et de mariage sont explicites ; ne pas les déduire de l'ontologie ni les normaliser."
    ],
    [
      15,
      "L'âge comme condition d'accès",
      "VIII.14",
      "Le seuil d'âge doit ralentir la concentration dans quelques lignées et élargir les possibilités de renouvellement au-delà d'une seule génération.",
      "Le seuil de trente ans est une prescription historiquement située, non une mesure universelle de compétence."
    ],
    [
      16,
      "Participation effective et obligation",
      "I.6 ; VIII.11",
      "Des sanctions d'absence visent à empêcher les intérêts privés de vider l'assemblée de sa capacité d'agir.",
      "L'assiduité ne prouve ni l'accord ni la qualité de la délibération."
    ],
    [
      17,
      "Ce que le souverain peut déléguer",
      "III.3–5 ; IV.1–3",
      "L'assemblée conserve le pouvoir de modifier les lois et de choisir les titulaires des charges ; elle peut en revanche déléguer l'administration quotidienne.",
      "Distinguer souveraineté législative et exécution ; cette distinction ne coïncide pas avec la séparation moderne des pouvoirs."
    ],
    [
      18,
      "Le directeur et le retour du pouvoir personnel",
      "VI.5 ; VIII.3",
      "La présence d'un prince ou d'un doge rapproche le régime de la monarchie. Spinoza l'explique par des circonstances historiques particulières plutôt que par une nécessité de l'aristocratie.",
      "Une fonction de coordination ne doit pas être confondue avec un droit souverain individuel."
    ],
    [
      19,
      "Qui garantit les garanties ?",
      "I.6 ; IV.6 ; III.2",
      "Le pouvoir appartient à l'assemblée entière, non à chacun de ses membres. Si les mêmes personnes doivent observer et faire respecter les règles, leur seule proclamation laisse un cercle institutionnel.",
      "La métaphore du corps et de l'âme commune ne signifie pas que les patriciens forment littéralement un seul esprit."
    ],
    [
      20,
      "Le conseil des syndics",
      "VIII.19 ; IV.2",
      "Une instance distincte, issue du patriciat, contrôle les assemblées et les agents publics et peut sanctionner leurs manquements.",
      "Il s'agit d'une différenciation interne au corps souverain, non d'une autorité extérieure indépendante au sens moderne."
    ],
    [
      21,
      "Durée des charges de contrôle",
      "VIII.19–20",
      "Les syndics sont élus à vie pour réduire leur dépendance envers de futures nominations ; l'âge et l'expérience sénatoriale visent à limiter les risques liés à cette durée.",
      "Le dispositif échange un risque de dépendance contre un risque de permanence : son efficacité n'est pas certaine."
    ],
    [
      22,
      "Dimensionner la surveillance",
      "VIII.13,20–21",
      "Le nombre de syndics doit être proportionné au nombre de patriciens, comme celui des patriciens à la population.",
      "La symétrie des rapports numériques est une construction du modèle, non une équivalence de légitimité."
    ],
    [
      23,
      "Une compétence qui doit être effective",
      "II.9–10 ; VIII.20",
      "Pour que le contrôle ne reste pas nominal, Spinoza lui associe des moyens effectifs d'exécution.",
      "La distinction entre attribution juridique et puissance réelle importe davantage ici que la forme historique des moyens coercitifs."
    ],
    [
      24,
      "Rémunération et intérêt commun",
      "VII.4 ; I.6",
      "Les revenus des titulaires des charges doivent dépendre de la bonne administration, afin que leur intérêt personnel ne soit pas séparé de l'intérêt public.",
      "L'alignement des intérêts est un objectif institutionnel ; une rémunération variable peut aussi produire des effets pervers."
    ],
    [
      25,
      "Contrôler le contrôleur",
      "VIII.13,15–16,20,24",
      "Recensement, droits d'admission et sanctions financent le contrôle ; une chaîne de responsabilité impose de signaler la baisse de l'effectif. Spinoza distingue lois fondamentales et lois révisables.",
      "La peine de mort proposée contre certaines atteintes constitutionnelles et le financement par confiscations sont des difficultés graves, non des garanties à célébrer."
    ],
    [
      26,
      "Convocation sans pouvoir de vote",
      "VIII.20,25 ; IV.1",
      "Les syndics président l'ouverture des affaires de l'assemblée suprême sans y exercer le suffrage à ce titre.",
      "Distinguer contrôle de la procédure et participation à la décision souveraine."
    ],
    [
      27,
      "Le vote protégé des représailles",
      "VIII.11,17",
      "Le tirage au sort des personnes qui proposent des candidats et le vote secret cherchent à préserver l'égalité entre patriciens et la liberté du choix.",
      "Le secret du suffrage protège une décision individuelle ; il ne garantit pas la transparence de toute l'administration."
    ],
    [
      28,
      "La permanence de la fonction de contrôle",
      "VIII.21,25–27",
      "Un groupe renouvelé de syndics traite les plaintes, reçoit des accusations et peut faire convoquer les organes nécessaires ; la rotation distingue fonction permanente et service quotidien.",
      "Les plaintes du peuple constituent un recours interne, non un droit de vote ou une égalité politique."
    ],
    [
      29,
      "Le Sénat et la décision souveraine",
      "VIII.17,20",
      "Le Sénat administre les affaires publiques et soumet les changements majeurs de situation à l'assemblée suprême, qui conserve les nominations.",
      "Distinguer administration, proposition et ratification ; le Sénat ne possède pas un droit législatif autonome."
    ],
    [
      30,
      "Expérience et circulation des charges",
      "VIII.2,11,15",
      "L'âge, la durée courte et les intervalles de réélection doivent conjuguer expérience et espoir partagé de servir au Sénat.",
      "Les nombres proposés sont des approximations du modèle ; ne pas transformer la rotation en garantie mécanique de compétence."
    ],
    [
      31,
      "Le coût politique de la paix",
      "V.4–6 ; VII.7 ; VIII.24",
      "Spinoza lie les revenus des sénateurs au commerce et distingue leurs charges de celles de la guerre. Il répond aussi à l'objection du coût fiscal par la finalité publique des dépenses.",
      "L'impôt peut être supporté pour un bien commun sans être toujours équitable ; l'intérêt économique ne garantit pas à lui seul la paix."
    ],
    [
      32,
      "La circulation d'une proposition",
      "VIII.26,29",
      "Les syndics convoquent l'assemblée ; le président du Sénat présente l'état du problème, son avis et ses raisons avant le vote.",
      "Le contrôle de procédure et la justification des propositions sont deux fonctions distinctes."
    ],
    [
      33,
      "La continuité entre les sessions",
      "VIII.29,32",
      "Un groupe restreint assure l'administration et prépare les questions entre les réunions du Sénat entier.",
      "Une permanence administrative ne doit pas devenir une souveraineté de substitution."
    ],
    [
      34,
      "Rotation des présidences et consuls",
      "VIII.17,29,33",
      "La division du Sénat en groupes alternants répartit la présidence et le service permanent. Les consuls sont désignés en son sein avec les syndics présents.",
      "Spinoza distingue ici une désignation interne d'une nomination souveraine à une fonction publique."
    ],
    [
      35,
      "Le pouvoir de sélectionner l'information",
      "VIII.33–34 ; VI.19",
      "Même sans trancher seul, un petit groupe peut orienter l'action collective en retardant ou en filtrant les affaires. Le nombre et la durée courte des consuls cherchent à réduire cette dépendance.",
      "Le contrôle de l'ordre du jour est une puissance réelle, distincte du droit formel de décider."
    ],
    [
      36,
      "Délibérer en présence d'incertitude",
      "VIII.27,29,33–35",
      "La procédure organise la présentation des avis divergents, les ajournements, puis la prise en compte des votes favorables, opposés et incertains. Les syndics interviennent en cas de blocage persistant.",
      "Distinguer la formation d'un avis, la décision et la résolution du blocage ; l'incertitude n'est pas simplement un refus."
    ],
    [
      37,
      "La partialité judiciaire de classe",
      "VI.27 sqq. ; VIII.14",
      "Des juges issus des patriciens risquent d'épargner leurs pairs et de traiter durement les autres habitants. Spinoza examine le recours génois à des juges étrangers mais préfère chercher un dispositif compatible avec son modèle.",
      "La critique de la partialité ne supprime pas l'inégalité constitutive du régime."
    ],
    [
      38,
      "Compétence judiciaire et différends publics",
      "IV.2 ; VIII.17,37",
      "Le tribunal règle les conflits individuels et sanctionne les violations des lois communes, y compris par des magistrats. Les différends entre villes relèvent de l'assemblée souveraine.",
      "Distinguer litige entre particuliers et conflit entre composantes politiques de l'État."
    ],
    [
      39,
      "Parenté et incompatibilités",
      "VIII.14,17,27",
      "Le renouvellement et l'exclusion de proches siégeant ensemble limitent certains conflits d'intérêts ; des règles de récusation s'appliquent aux élections dans l'assemblée suprême.",
      "La cooptation familiale subsiste : limiter les conflits n'est pas abolir la reproduction sociale des élites."
    ],
    [
      40,
      "Contrôle des décisions judiciaires",
      "VIII.20,37–39",
      "Les juges sont choisis parmi ceux qui participent à la législation, mais la régularité et l'impartialité de leurs sentences peuvent être contrôlées par les syndics.",
      "Il ne s'agit pas d'une indépendance judiciaire complète au sens contemporain."
    ],
    [
      41,
      "Contrebalancer des passions",
      "Éthique IV.7 ; VI.29 ; VIII.24,37,40",
      "Spinoza entend opposer à la crainte des puissants l'intérêt pécuniaire des juges, le secret du vote et le contrôle des syndics ; il interdit les aveux arrachés par torture.",
      "La rémunération par amendes et confiscations risque d'encourager des condamnations : l'objection ne doit pas être masquée par le rapprochement avec IV.7."
    ],
    [
      42,
      "Représenter les villes dépendantes",
      "VIII.3,8,29 ; III.9",
      "Une capitale qui refuse toute participation aux villes voisines risque de ne pas maintenir leur concours. Spinoza prévoit leur admission partielle au patriciat et aux charges.",
      "La représentation territoriale n'est pas une égalité universelle ; IX approfondira une autre configuration."
    ],
    [
      43,
      "Justice et appartenance locale",
      "VIII.38,42",
      "Les juges des villes sont pris parmi leurs propres patriciens ; Spinoza laisse les détails secondaires ouverts.",
      "Ne pas attribuer une souveraineté judiciaire indépendante aux villes sur la seule base de ce passage."
    ],
    [
      44,
      "Le savoir administratif et le pouvoir réel",
      "VI.5–7 ; VIII.17,29,35",
      "Les secrétaires issus du peuple peuvent devenir indispensables par leur expérience, puis dominer des assemblées incapables de penser les affaires elles-mêmes. Spinoza prévoit une limitation de durée et une division des tâches.",
      "La compétence technique n'est pas un droit souverain ; l'exclusion du peuple demeure néanmoins une donnée contestable du modèle."
    ],
    [
      45,
      "Le contrôle des deniers publics",
      "VIII.20,29,44",
      "Les agents du trésor, choisis parmi le peuple, rendent compte à la fois au Sénat et aux syndics.",
      "Une double responsabilité institutionnelle n'est pas une participation du peuple à la décision."
    ],
    [
      46,
      "Religion commune et liberté d'expression",
      "TTP XIV, XIX–XX ; III.10",
      "Spinoza veut une religion commune simple parmi les patriciens et entend préserver l'expression des opinions ; il prévoit pourtant des restrictions sur les cultes publics dissidents.",
      "Le terme catholique signifie ici universel dans le projet du TTP ; les restrictions de culte et le privilège religieux patricien restent à critiquer."
    ],
    [
      47,
      "Honneurs et conditions matérielles du rang",
      "VIII.14,24",
      "Les signes distinctifs et le soutien des patriciens ruinés par accident préservent leur position ; la ruine imputée à la prodigalité peut entraîner la perte de dignité.",
      "Ce dispositif maintient une hiérarchie sociale et ne constitue pas un droit social universel."
    ],
    [
      48,
      "Le serment comme engagement public",
      "II.12 ; VIII.26",
      "Le serment par la sécurité de la patrie et la liberté engage un bien commun plutôt qu'une appréciation individuelle du salut religieux.",
      "Sa force dépend de rapports effectifs et ne se substitue pas aux institutions ; comparer II.12 et Éthique IV.72."
    ],
    [
      49,
      "La liberté d'enseigner",
      "TTP XX ; VIII.46",
      "Spinoza oppose aux académies qui contraignent les esprits la possibilité d'enseigner publiquement sous sa propre responsabilité, dans un État libre.",
      "Il annonce un traitement plus ample qu'il n'a pas achevé ici ; ne pas en déduire une théorie complète de l'éducation publique."
    ]
  ],
  "ninth": [
    [
      1,
      "Comparer deux aristocraties",
      "VIII.8,42 ; IX.4–6",
      "Spinoza préfère un État dont plusieurs villes participent à la souveraineté. Il reprend les règles du chapitre VIII pour distinguer celles qui restent valides de celles qui supposent une capitale unique.",
      "Ce jugement compare deux architectures aristocratiques, non l'aristocratie à toute démocratie possible."
    ],
    [
      2,
      "Interdépendance des villes",
      "II.9,13–17 ; IX.4",
      "Chaque ville doit dépendre des autres pour sa conservation, et sa séparation doit affaiblir l'ensemble. L'unité repose ainsi sur des relations réciproques effectives.",
      "Distinguer interdépendance mutuelle et dépendance unilatérale ; l'autonomie n'est pas l'isolement."
    ],
    [
      3,
      "Le problème du lieu souverain",
      "VIII.9–16 ; IX.5–6",
      "Les règles de recrutement du patriciat restent en grande partie les mêmes. En revanche, réunir constamment le conseil suprême dans une ville recréerait une capitale de fait ; le déplacer sans cesse pose des difficultés pratiques.",
      "La distribution territoriale d'un pouvoir ne se réduit pas à l'adresse de ses institutions."
    ],
    [
      4,
      "Union, non simple alliance",
      "II.4,13–17 ; III.16 ; IX.5",
      "Les villes doivent former un seul État tout en conservant une capacité propre dans leur juridiction. Leur poids dans l'ensemble dépend de leur puissance relative. Sénat et magistrature rendent cette union effective.",
      "Spinoza distingue l'égalité relative des citoyens et la puissance inégale des villes ; ne pas assimiler son modèle au fédéralisme contemporain."
    ],
    [
      5,
      "Deux échelles de décision",
      "VIII.38 ; IX.4,6",
      "Chaque conseil local dispose des affaires de sa ville ; le Sénat commun traite les affaires de l'ensemble et tranche les différends entre villes, faute d'une capitale souveraine.",
      "L'autonomie locale n'est pas un droit de se soustraire à toute décision commune."
    ],
    [
      6,
      "Ratification et représentation",
      "VIII.17,30,33–34 ; IX.5",
      "Les réformes communes peuvent être proposées par le Sénat puis ratifiées par la majorité des villes. Les sièges de sénateurs et de juges sont distribués en proportion du nombre de patriciens de chaque ville.",
      "Distinguer majorité des villes pour la ratification et représentation proportionnelle dans les organes communs."
    ],
    [
      7,
      "Charges communes et représentation",
      "VIII.9 ; IX.6",
      "Le texte applique le rapport entre contribution collective et droit de désigner des responsables aux obligations de défense des villes.",
      "Il s'agit d'une prescription historique d'organisation politique, non d'une recommandation militaire contemporaine."
    ],
    [
      8,
      "Deux niveaux de fiscalité",
      "IX.4–6",
      "Le Sénat répartit les dépenses communes entre villes selon leurs ressources ; les autorités locales décident de la manière de lever leur part auprès des habitants.",
      "La distinction entre contribution des villes et impôt sur les personnes n'assure pas à elle seule une répartition équitable."
    ],
    [
      9,
      "Un siège commun sans capitale souveraine",
      "VIII.31 ; IX.3–6",
      "Les dispositions du Sénat et de la magistrature restent largement applicables. Leur lieu de réunion peut être distinct des villes qui détiennent le suffrage, sans imposer de rassemblements fréquents de tous les patriciens.",
      "Les liens économiques entre villes restent à préciser ; le lieu administratif ne doit pas devenir un centre de souveraineté autonome."
    ],
    [
      10,
      "Contrôle local et commun",
      "VIII.20–28 ; IX.5",
      "Les syndics surveillent les institutions dans chaque juridiction. Certains siègent aussi auprès du Sénat commun sans voter, pour garantir les règles de l'ensemble ; les petites villes peuvent recourir à des juges adjoints ou au conseil commun.",
      "Distinguer compétence de surveillance et pouvoir de décision, ainsi que l'échelle locale et l'échelle commune."
    ],
    [
      11,
      "Le secret dépend de la taille de l'assemblée",
      "VIII.27,36 ; IX.5",
      "Dans un conseil peu nombreux, un vote prétendument secret peut être deviné et exploité. Spinoza préfère alors un vote ouvert ; la procédure dépend des conditions effectives de la délibération.",
      "Ne pas généraliser cette prescription à toute élection ni confondre publicité et absence de pression."
    ],
    [
      12,
      "Justice et recours",
      "VIII.37–41 ; IX.4–5",
      "Chaque conseil nomme ses juges, mais un recours devant le tribunal suprême commun est prévu, sous réserve d'exceptions définies par le texte.",
      "Le recours commun limite l'autonomie judiciaire locale sans établir une séparation moderne des pouvoirs."
    ],
    [
      13,
      "Les limites de l'union",
      "IX.2,5–6",
      "Les villes non autonomes sont rattachées à des juridictions existantes. Pour les villes conquises, Spinoza oppose une intégration bienveillante à des solutions de colonisation et de destruction de la population.",
      "Ces prescriptions violentes sont inacceptables comme normes contemporaines ; ne pas confondre la liberté des villes souveraines avec celle de tous les habitants."
    ],
    [
      14,
      "Le conflit peut produire une invention",
      "I.6 ; VIII.2 ; IX.6 ; Éthique IV.35–37",
      "Le désir de chaque ville d'accroître son poids peut encourager l'élargissement du patriciat et la recherche du soutien populaire. La confrontation des avis peut faire émerger une solution que nul n'avait envisagée. Le récit hollandais attribue l'échec à la constitution, non à la délibération seule.",
      "L'intérêt local ne devient pas automatiquement intérêt commun ; la comparaison historique est celle de Spinoza, pas une vérification indépendante."
    ],
    [
      15,
      "Une liberté plus largement distribuée",
      "IX.3–6,14 ; VIII.42",
      "Plusieurs centres de pouvoir rendent plus difficile la captation de l'ensemble par un seul et étendent la liberté au-delà de la capitale. Le bien des autres villes ne dépend plus seulement de leur utilité pour celle-ci.",
      "La liberté est plus largement répartie dans le modèle, sans devenir universelle : le patriciat demeure souverain."
    ]
  ],
  "tenth": [
    [
      1,
      "Renouveler sans dénaturer",
      "IV.6 ; VIII.19–25 ; Machiavel, Discours III.1",
      "Spinoza reprend le problème machiavélien du retour aux principes lorsque les défauts s'accumulent. Il refuse cependant qu'un remède transforme périodiquement l'aristocratie en pouvoir personnel absolu : cela crée de nouvelles rivalités et fragilise les lois.",
      "Le retour aux principes n'est pas un retour nostalgique aux origines ; il faut des moyens compatibles avec la constitution."
    ],
    [
      2,
      "La correction comme fonction permanente",
      "VIII.20–28 ; IX.10",
      "Le conseil des syndics exerce une fonction de correction continue, sans faire d'un individu le maître temporaire de l'État. Les incompatibilités de charges et la décision collective visent à séparer contrôle et appropriation du pouvoir.",
      "L'efficacité des garanties est l'objet de l'argument de Spinoza ; elle n'est pas démontrée pour toute institution réelle."
    ],
    [
      3,
      "Pourquoi les tribuns ne suffisent pas",
      "X.2 ; VIII.20",
      "L'exemple romain sert à opposer la permanence nominale d'une charge à son pouvoir effectif de contrôler les plus puissants. Le soutien populaire seul pouvait laisser les tribuns dépendants de rapports conflictuels.",
      "L'histoire romaine est mobilisée comme argument par Spinoza ; elle ne vaut pas collation historique."
    ],
    [
      4,
      "Les limites de la sanction",
      "V.4–6 ; X.5–6",
      "Les syndics peuvent faire respecter les règles constitutives, mais ne peuvent pas supprimer tous les comportements qui dégradent la vie publique en temps de paix. La conformité légale et la conservation des dispositions civiques sont distinctes.",
      "Les jugements du texte sur les mœurs et les usages étrangers ne doivent pas être repris comme des vérités universelles."
    ],
    [
      5,
      "L'interdiction peut nourrir le désir",
      "Éthique III.27,31 ; IV.7 ; X.4,6",
      "Les lois somptuaires cherchent à supprimer des excès dont le seuil varie selon les situations. Elles peuvent encourager le contournement et accroître l'attrait de ce qu'elles interdisent.",
      "Ce mécanisme ne signifie pas que toute interdiction soit contre-productive ; le passage concerne certaines pratiques et passions."
    ],
    [
      6,
      "Agir sur les conditions plutôt que moraliser",
      "I.5–6 ; VIII.14,24,47 ; Éthique IV.7",
      "Spinoza propose de faire jouer les intérêts et les passions ordinaires de telle sorte que les conduites servent davantage la cité, même sans sagesse préalable.",
      "Un comportement utile motivé par l'ambition ou l'argent n'est pas identique à une action rationnelle ; examiner aussi les incitations perverses."
    ],
    [
      7,
      "Adapter les lois à leur milieu",
      "VIII.25,47 ; X.6",
      "Le statut matériel et symbolique des patriciens doit orienter leur conduite ; d'autres lois peuvent être élaborées selon les conditions locales. Le but est que les devoirs soient accomplis avec moins de contrainte directe.",
      "Les critères de richesse et de distinction du rang sont historiquement et socialement situés."
    ],
    [
      8,
      "Crainte, récompenses et liberté commune",
      "V.4–6 ; Éthique V.42 ; X.7",
      "La peur peut empêcher certains vices sans susciter l'activité vertueuse. Les distinctions extraordinaires récompensant la vertu risquent de devenir des privilèges héréditaires et de défaire l'égalité requise pour la liberté commune.",
      "Distinguer le sentiment de vivre à son gré, la liberté civile et la liberté rationnelle ; la critique des récompenses n'abolit pas toute reconnaissance publique."
    ],
    [
      9,
      "La conservation par des causes internes",
      "IV.4–6 ; Éthique III.6–7 ; X.10",
      "Une constitution ne se conserve pas par la seule raison abstraite : ses lois doivent être soutenues par la raison et les affects communs. Spinoza en tire une thèse de durée indéfinie sous certaines conditions.",
      "L'éternité institutionnelle dont il est question n'est pas l'éternité métaphysique de l'Éthique I.D8."
    ],
    [
      10,
      "La crise comme épreuve de la constitution",
      "VIII.9,25 ; Éthique IV.7 ; X.9",
      "Spinoza admet que la terreur peut submerger d'autres affects et défaire les habitudes légales. Il répond que la pluralité des puissances et les garanties constitutionnelles de son modèle devraient permettre un retour aux lois, sauf cause extérieure inévitable.",
      "La conclusion très forte sur l'indestructibilité par les causes internes reste une thèse argumentée, non une certitude empirique ; la frontière entre causes internes et externes mérite examen."
    ]
  ],
  "eleventh": [
    [
      1,
      "Un droit d'accès défini par la loi",
      "II.17 ; VIII.1,14 ; XI.2",
      "Dans l'aristocratie l'admission dépend de la cooptation ; dans la démocratie le droit de participer résulte de conditions légales préétablies, sans devoir obtenir la faveur du conseil souverain. Spinoza la qualifie de gouvernement entièrement absolu.",
      "Le terme absolu concerne ici la souveraineté, non le pouvoir sans limites naturelles ; il ne signifie pas non plus suffrage universel moderne."
    ],
    [
      2,
      "Plusieurs démocraties possibles",
      "XI.1,3 ; VIII.12–16",
      "Des critères légaux d'âge, de naissance ou de fortune pourraient produire une démocratie dont l'assemblée est moins nombreuse qu'une aristocratie. Le critère de distinction est le mode d'accès, non le seul effectif. La cooptation prétendument méritocratique reste exposée aux passions.",
      "La définition est plus large que la démocratie contemporaine ; ne pas prendre les exemples de critères légaux pour des prescriptions définitives."
    ],
    [
      3,
      "Le périmètre du corps souverain",
      "II.9–11 ; XI.1–2,4",
      "Le régime que Spinoza entend étudier réserve la participation à ceux qui relèvent des lois de leur patrie, sont juridiquement indépendants et satisfont à ses critères de conduite. Il exclut explicitement étrangers, femmes, esclaves, mineurs sous tutelle et certaines personnes condamnées ou jugées infâmes.",
      "L'indépendance juridique est ici historiquement déterminée ; ne pas présenter cette restriction comme une conséquence nécessaire du droit naturel."
    ],
    [
      4,
      "Une naturalisation contestable de l'inégalité",
      "XI.3 ; I.4 ; Éthique III préface ; II.9–11 du TP",
      "Spinoza demande si la subordination des femmes est naturelle ou instituée, puis invoque la domination masculine observée et les passions des hommes pour conclure à leur exclusion. Le raisonnement passe d'une situation sociale à une prétendue incapacité naturelle.",
      "L'observation d'une domination ne démontre pas une infériorité naturelle : elle peut résulter de l'éducation et des institutions. Cette objection éditoriale utilise la distinction que Spinoza ouvre lui-même, sans lui attribuer une conclusion égalitaire absente du texte. Le traité s'interrompt ici."
    ]
  ],
  "overview": [
    [
      "I–II",
      "Pourquoi une cité ?",
      "Les individus réels sont affectés, interdépendants et capables de composer leurs puissances. Le droit commun naît de cette composition, non d'une volonté extérieure à la Nature."
    ],
    [
      "III–V",
      "Qu'est-ce qu'un bon État ?",
      "La souveraineté dépend des puissances qu'elle organise ; elle ne peut supprimer leurs conditions d'existence. La qualité de l'État se mesure à la vie et à la concorde, pas au seul silence."
    ],
    [
      "VI–VII",
      "Monarchie",
      "Un seul titulaire ne peut gouverner seul ; le conseil, les règles de succession et les médiations rendent possible une direction moins dépendante des passions momentanées."
    ],
    [
      "VIII–IX",
      "Aristocratie",
      "Une assemblée survit à ses membres ; des organes distincts et plusieurs centres territoriaux peuvent limiter la captation. La souveraineté reste toutefois réservée au patriciat."
    ],
    [
      "X",
      "Conservation",
      "Le régime doit pouvoir corriger ses défauts sans se dénaturer, en s'appuyant sur les affects et la raison plutôt que sur la seule sanction."
    ],
    [
      "XI",
      "Démocratie",
      "L'accès au corps souverain découle de conditions légales et non d'une cooptation. Les exclusions explicites et l'interruption du texte interdisent d'en faire une théorie achevée de la démocratie universelle."
    ]
  ],
  "regimes": [
    [
      "Monarchie (VI–VII)",
      "Un roi, dans une constitution qui organise sa dépendance envers la multitude",
      "Conseil, règles fondamentales, succession",
      "Confusion du titre avec la puissance réelle ; entourage et impulsions du souverain"
    ],
    [
      "Aristocratie (VIII–X)",
      "Patriciens admis par élection du conseil",
      "Renouvellement, syndics, Sénat ; éventuellement plusieurs villes",
      "Fermeture du corps souverain et exclusion politique du peuple"
    ],
    [
      "Démocratie (XI)",
      "Citoyens remplissant les conditions légales",
      "Accès de droit au conseil et aux fonctions ; suite non rédigée",
      "Exclusions explicites ; architecture et conservation non développées"
    ]
  ],
  "distinctions": [
    [
      "Droit naturel / droit civil / utile",
      "II.3–5,18–23 ; V.1",
      "La capacité effective, la qualification juridique et le jugement rationnel d'une action sont trois registres différents."
    ],
    [
      "Pouvoir nominal / puissance réelle",
      "III.2,8–9 ; VI.5 ; VIII.4",
      "Le titre ne suffit pas à garantir l'obéissance ; les relations qui rendent l'action possible sont déterminantes."
    ],
    [
      "Paix / simple absence de guerre",
      "V.4–6",
      "Le silence produit par la peur ne prouve pas une concorde active."
    ],
    [
      "Conservation / qualité",
      "V.1–5 ; VI.4 ; X.9–10",
      "Une forme peut durer sans être bonne ; la conservation par sa propre constitution ne signifie pas immortalité métaphysique."
    ],
    [
      "Égalité interne / égalité universelle",
      "VIII.11–16 ; IX.4 ; XI.3–4",
      "Il faut distinguer égalité entre membres du corps souverain et accès de tous à ce corps."
    ],
    [
      "Activité rationnelle / conduite utile",
      "I.6 ; X.6–8 ; Éthique IV.7,23",
      "Un affect peut soutenir une conduite utile sans que l'individu agisse à partir d'une idée adéquate."
    ]
  ]
};
  function spinozaTPPanel(){
    const d=spinozaTP, base='https://fr.wikisource.org/wiki/Traité_politique';
    const table=(label,heads,rows,attr)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr '+attr+'="'+safe(r[0])+'"><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const groups=[['I',1,4,'Méthode',d.first],['I',5,7,'Institutions et passions',d.first],['II',1,8,'Droit naturel et nécessité',d.second],['II',9,12,'Autonomie et dépendance',d.second],['II',13,17,'Composition et multitude',d.second],['II',18,24,'Normes civiles',d.second],['III',1,5,'Ordre civil et décision commune',d.third],['III',6,10,'Raison, limites et religion',d.third],['III',11,18,'Relations extérieures et méthode',d.third],['IV',1,3,'Compétences publiques',d.fourth],['IV',4,6,'Conservation et limites',d.fourth],['V',1,3,'Évaluer les institutions',d.fifth],['V',4,7,'Paix, vie et liberté',d.fifth],['VI',1,8,'Genèse et paradoxe monarchique',d.sixth],['VI',9,14,'Bases matérielles et civiques',d.sixth],['VI',15,25,'Conseil et délibération',d.sixth],['VI',26,30,'Justice et conseils locaux',d.sixth],['VI',31,40,'Défense, citoyenneté, succession et cultes',d.sixth],['VII',1,2,'Fondements et autolimitation',d.seventh],['VII',3,6,'Conseil et décision',d.seventh],['VII',7,14,'Intérêts, paix et renouvellement',d.seventh],['VII',15,24,'Supports matériels et charges',d.seventh],['VII',25,31,'Succession, liberté et publicité',d.seventh],['VIII',1,7,'Définition et souveraineté collective',d.eighth],['VIII',8,16,'Territoire, ressources et renouvellement',d.eighth],['VIII',17,28,'Assemblée et syndics',d.eighth],['VIII',29,36,'Sénat, consuls et décision',d.eighth],['VIII',37,41,'Justice et partialité',d.eighth],['VIII',42,49,'Villes, administration, religion et savoir',d.eighth],['IX',1,6,'Union et autonomie des villes',d.ninth],['IX',7,13,'Institutions à plusieurs échelles',d.ninth],['IX',14,15,'Délibération et liberté distribuée',d.ninth],['X',1,3,'Correction institutionnelle',d.tenth],['X',4,8,'Affects, conduite et liberté',d.tenth],['X',9,10,'Conservation et crise',d.tenth],['XI',1,4,'Accès à la souveraineté et exclusions',d.eleventh]];
    return '<div data-a1-spinoza-tp><h4>Découvrir · le politique à partir des puissances réelles</h4><p>Une institution qui fonctionne seulement avec des personnes parfaitement vertueuses est fragile. Comment organiser une puissance commune pour des êtres effectivement exposés aux passions ? Le Traité politique reprend les fondements de l’Éthique et du TTP mais déplace la question vers les conditions institutionnelles. <a href="'+safe(base)+'" target="_blank" rel="noopener noreferrer">Saisset 1861, texte et table</a>.</p>'+table('Carte-mère du Traité politique',['Chapitre','Problème directeur','État'],d.map,'data-a1-spinoza-tp-map')+'<h4>Comprendre l’ensemble avant la lecture suivie</h4>'+table('Six mouvements du Traité politique',['Passage','Question','Mécanisme'],d.overview,'data-a1-spinoza-tp-overview')+table('Comparer les formes de gouvernement',['Régime','Souveraineté','Médiations','Difficulté'],d.regimes,'data-a1-spinoza-tp-regime')+table('Six distinctions à ne pas perdre',['Distinction','Repères','Comprendre'],d.distinctions,'data-a1-spinoza-tp-distinction')+'<details class="a1kant-extra" data-a1-spinoza-tp-preface><summary>Préface · lettre et projet</summary><div class="bodytext">'+table('Statut du texte',['Repère','Reconstruction'],d.preface,'data-a1-spinoza-tp-preface-unit')+'</div></details><h4>Assimiler · I à XI</h4>'+groups.map(([p,a,b,t,rows])=>'<details class="a1kant-extra" data-a1-spinoza-tp-group><summary>'+p+'.'+a+'–'+b+' · '+safe(t)+'</summary><div class="bodytext">'+rows.slice(a-1,b).map(([n,t,ref,r,l])=>'<details class="a1kant-extra" data-a1-spinoza-tp-article="'+p+'.'+n+'"><summary>'+p+'.'+n+' · '+safe(t)+'</summary><div class="bodytext"><p><b>Appuis et rapprochements :</b> '+safe(ref)+'</p><p><b>Comprendre :</b> '+safe(r)+'</p><p><b>Distinction et limite :</b> '+safe(l)+'</p></div></details>').join('')+'</div></details>').join('')+'<h4>Recomposer · trente-trois chaînes argumentatives</h4>'+table('Dépendances et raccords de lecture',['Problème','Repères','Résultat'],d.chains,'data-a1-spinoza-tp-chain')+'<h4>Ateliers</h4>'+d.labs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-tp-lab><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p>Lecture Saisset 1861 : <a href="'+safe(base+'/Introduction')+'" target="_blank" rel="noopener noreferrer">I.1–7</a> et <a href="'+safe(base+'/Du_Droit_naturel')+'" target="_blank" rel="noopener noreferrer">II.1–24</a>, <a href="'+safe(base+'/Du_droit_des_pouvoirs_souverains')+'" target="_blank" rel="noopener noreferrer">III.1–18</a>, <a href="'+safe(base+'/Des_grandes_affaires_d’état')+'" target="_blank" rel="noopener noreferrer">IV.1–6</a> et <a href="'+safe(base+'/De_la_meilleure_condition_possible_pour_un_état')+'" target="_blank" rel="noopener noreferrer">V.1–7</a> et <a href="'+safe(base+'/De_la_monarchie')+'" target="_blank" rel="noopener noreferrer">VI.1–40</a> et <a href="'+safe(base+'/De_la_monarchie_(suite)')+'" target="_blank" rel="noopener noreferrer">VII.1–31</a> et <a href="'+safe(base+'/De_l’aristocratie')+'" target="_blank" rel="noopener noreferrer">VIII.1–49</a>, <a href="'+safe(base+'/De_l’aristocratie_(suite)')+'" target="_blank" rel="noopener noreferrer">IX.1–15</a>, <a href="'+safe(base+'/De_l’aristocratie_(fin)')+'" target="_blank" rel="noopener noreferrer">X.1–10</a> et <a href="'+safe(base+'/De_la_démocratie')+'" target="_blank" rel="noopener noreferrer">XI.1–4</a>. Les rapprochements avec l’Éthique et le TTP sont éditoriaux sauf renvoi explicite. Les 211 articles conservés sont annotés ; XI reste inachevé. Collation latine, comparaison Appuhn et notes restent ouvertes.</p></div>';
  }
  const spinozaLetters={
  "map": [
    [
      "1661–1663",
      "1–12",
      "Oldenburg, De Vries, Meyer",
      "Substance, preuve, expérience, infini",
      "12 lettres annotées"
    ],
    [
      "1663–1665",
      "13–27",
      "Oldenburg, Meyer, Balling, Blyenbergh",
      "Publication, imagination, mal et nécessité",
      "À étudier"
    ],
    [
      "1665–1666",
      "28–38",
      "Bouwmeester, Oldenburg, Hudde, Van der Meer",
      "Méthode, science, tout et parties, Dieu",
      "À étudier"
    ],
    [
      "1667–1673",
      "39–49, 48 bis",
      "Jelles, Osten, Velthuysen, Leibniz, Fabritius, Graevius",
      "Optique, théologie, liberté de philosopher",
      "À étudier"
    ],
    [
      "1674",
      "50–58",
      "Jelles, Boxel, Tschirnhaus, Schuller",
      "Droit naturel, spectres, libre nécessité",
      "À étudier"
    ],
    [
      "1675–1676",
      "59–83",
      "Tschirnhaus, Oldenburg, Schuller, Burgh, Velthuysen",
      "Vérité, attributs, religion, publication, physique",
      "À étudier"
    ],
    [
      "Fin du corpus numéroté",
      "84",
      "Ami non nommé",
      "Plan du Traité politique",
      "À étudier"
    ]
  ],
  "rows": [
    [
      1,
      "Oldenburg → Spinoza",
      "16/26 août 1661",
      "Deux questions pour entrer dans le système",
      "Pourquoi distinguer Pensée et Étendue, et comment rectifier Descartes et Bacon ? Oldenburg transforme une conversation de Rijnsburg en programme d'échange et annonce un ouvrage de sciences naturelles.",
      "Éthique I.D4, I.10 ; II.1–2,7",
      "Les questions appartiennent à Oldenburg ; elles ne sont pas encore les conclusions de Spinoza.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-01-Oldenburg-a-Spinoza-16-26-aout-1661"
    ],
    [
      2,
      "Spinoza → Oldenburg",
      "1661",
      "Dieu, substance et critique de la volonté",
      "Spinoza expose sa définition de Dieu par les attributs, annonce trois propositions sur la substance et refuse d'expliquer les volitions particulières par une faculté générale appelée volonté. Comme l'humanité abstraite ne cause pas Pierre, la volonté abstraite ne cause pas une décision singulière.",
      "Éthique I.D3–6,I.5–8,11 ; II.48–49",
      "Les trois propositions appartiennent à un état antérieur de la démonstration ; ne pas assimiler leurs formulations à celles de l'Éthique publiée.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-02-Spinoza-a-Oldenburg"
    ],
    [
      3,
      "Oldenburg → Spinoza",
      "27 septembre 1661",
      "Une définition peut-elle démontrer l'existence ?",
      "Oldenburg objecte qu'un esprit peut composer un concept sans objet réel ; il conteste aussi la distinction des attributs, la certitude des axiomes et l'impossibilité de produire une substance. Ses exemples de deux hommes et de Dieu créateur mettent à l'épreuve le sens du terme substance.",
      "Lettre 2 ; Éthique I.A1–5,I.5,11",
      "Ne pas attribuer à Spinoza les exemples et objections de son correspondant ; leur intérêt est de rendre visibles les prémisses en litige.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-03-Oldenburg-a-Spinoza-27-Septembre-1661"
    ],
    [
      4,
      "Spinoza → Oldenburg",
      "1661",
      "Concevoir par soi ou par autre chose",
      "Spinoza distingue l'existence qui suit d'une définition d'attribut de celle d'un objet quelconque ; il oppose la substance conçue par soi à ses modifications. Il défend l'absence de causalité entre choses qui n'ont rien en commun et précise que la distinction de deux attributs ne fait pas deux dieux.",
      "Lettres 2–3 ; Éthique I.D3–5,I.2–5,10–11",
      "La réponse présuppose la différence entre fiction et idée claire ; elle ne convainc pas nécessairement celui qui conteste cette prémisse.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-04-Spinoza-a-Oldenburg"
    ],
    [
      5,
      "Oldenburg → Spinoza",
      "11/21 octobre 1661",
      "Relier les effets à leur cause première",
      "La clarification des axiomes ne suffit pas à Oldenburg : il veut comprendre comment les choses viennent à l'existence et dépendent de leur cause. Il transmet en même temps l'ouvrage de Boyle et demande un jugement sur ses recherches.",
      "Lettres 3–4,6 ; Éthique I.16–18,25,28",
      "Distinguer la demande d'une explication ontologique de la demande d'un examen expérimental.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-05-Oldenburg-a-Spinoza-11-21-Octobre-1661"
    ],
    [
      6,
      "Spinoza → Oldenburg",
      "1661–1662 (date précise à collationner)",
      "Expérience et explication mécanique",
      "Spinoza examine les inférences de Boyle à partir de ses observations et propose une interprétation concurrente par le mouvement et le repos. Il distingue les catégories liées à nos sens des concepts qui expliquent les rapports naturels, tout en reconnaissant l'utilité des observations soigneuses. Le passage final évoque aussi son projet philosophique et la crainte des controverses.",
      "Lettre 11 ; Éthique I appendice, II.13 et physique ; TRE",
      "Ne pas transformer cette controverse en opposition caricaturale entre expérience et raison. Le passage final entre crochets n'est pas transmis dans les Opera posthuma selon la note Appuhn.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-06-Spinoza-a-Oldenburg"
    ],
    [
      7,
      "Oldenburg → Spinoza",
      "1662 (date précise à collationner)",
      "La temporalité de la recherche collective",
      "Oldenburg accuse réception des objections et transmet les remerciements de Boyle, qui diffère sa réponse en raison d'autres affaires et controverses. La circulation du savoir dépend ici de médiations et de délais concrets.",
      "Lettres 5–6,11,13",
      "Cette lettre n'est pas encore la réponse scientifique de Boyle ; ne pas lui attribuer les objections exposées en 11.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-07-Oldenburg-a-Spinoza"
    ],
    [
      8,
      "Simon de Vries → Spinoza",
      "24 février 1663",
      "Les difficultés du cercle de lecture",
      "Le groupe confronte plusieurs conceptions de la définition et demande ce qui la distingue d'un axiome. Il interroge en outre la possibilité de plusieurs attributs d'une même substance et la distinction entre pensée et intellect.",
      "Lettres 9–10 ; Éthique I.D3–4,I.10,31 ; TRE §§ 94–98",
      "Les hésitations du groupe témoignent d'un travail en cours ; ne pas les présenter comme des définitions définitives.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-08-Simon-de-Vries-a-Spinoza-24-Fevrier-1663"
    ],
    [
      9,
      "Spinoza → Simon de Vries",
      "1663",
      "Deux fonctions de la définition",
      "Décrire un temple existant et tracer le plan d'un temple à construire ne demandent pas le même type de validation. Spinoza distingue une définition portant sur une chose déterminée d'une définition posée pour être examinée, qui doit être intelligible. Il revient aussi sur substance, attribut et intellect infini.",
      "Lettre 8 ; TRE §§ 94–98 ; Éthique I.D3–4,I.10,31",
      "La cohérence d'une définition posée ne prouve pas l'existence de son objet ; la formulation de l'attribut dans cette lettre doit être confrontée à l'Éthique sans trancher hâtivement le débat interprétatif.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-09-Spinoza-a-Simon-de-Vries"
    ],
    [
      10,
      "Spinoza → Simon de Vries",
      "1663",
      "Quand l'expérience est-elle nécessaire ?",
      "L'expérience est requise lorsque l'existence de la chose ne découle pas de sa définition, notamment pour les modes. Elle ne fournit pas à elle seule la connaissance de l'essence des attributs ; elle peut orienter l'attention de l'esprit.",
      "Lettre 9 ; Éthique I.24,II.40 sc.2 ; TRE §§ 19–29",
      "Ne pas conclure que Spinoza rejette toute enquête empirique : comparer son examen de Boyle en 6.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-10-Spinoza-a-Simon-de-Vries"
    ],
    [
      11,
      "Oldenburg → Spinoza",
      "3 avril 1663",
      "Boyle répond : fait établi et hypothèse causale",
      "Oldenburg transmet la réponse de Boyle, qui distingue son projet de confirmer les principes mécaniques par la chimie d'une analyse causale complète du phénomène. Il juge certaines hypothèses de Spinoza insuffisamment étayées et insiste sur les conditions contrôlées de l'expérience.",
      "Lettres 6,13 ; Éthique II.13 et physique",
      "Cette réponse est médiatisée par Oldenburg ; ne pas la présenter comme une lettre autographe de Boyle ni comme une résolution définitive du débat.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-11-Oldenburg-a-Spinoza-3-avril-1663"
    ],
    [
      12,
      "Spinoza → Louis Meyer",
      "20 avril 1663",
      "Les différents sens de l'infini",
      "Spinoza distingue l'infini par essence, l'absence de limites en vertu d'une cause et ce qui échappe à une détermination numérique malgré des bornes. Il oppose éternité et durée, puis explique pourquoi temps, mesure et nombre sont des auxiliaires de l'imagination. La substance n'est pas un assemblage de parties séparables.",
      "Éthique I.D8,I.8,12–15 sc.,21–23 ; II.D5 ; V.29",
      "Ne pas confondre éternité et temps indéfini, indivisibilité substantielle et indivisibilité de tous les modes, ni transformer le texte en théorie moderne des ensembles.",
      "https://www.caute.lautre.net/hyperspinoza/Lettre-12-Spinoza-a-Louis-Meyer-20-avril-1663"
    ]
  ],
  "chains": [
    [
      "La substance mise à l'épreuve",
      "1 → 2 → 3 → 4 → 5",
      "Une question d'ontologie devient une dispute sur les conditions de preuve et le sens des termes."
    ],
    [
      "Les sciences de la nature",
      "5 → 6 → 7 → 11 → 13 (à étudier)",
      "Distinguer observation, explication causale et hypothèse concurrente ; la controverse ne s'achève pas à la lettre 11."
    ],
    [
      "Définition et expérience",
      "8 → 9 → 10",
      "Le statut d'une définition dépend de sa fonction ; l'existence modale et l'essence d'un attribut ne se connaissent pas de la même façon."
    ],
    [
      "Infini et imagination",
      "12 → Éthique I.15 sc. ; II.D5 ; V.29",
      "Distinguer le mode de représentation d'une grandeur et le mode d'existence de ce qui est conçu."
    ]
  ],
  "labs": [
    [
      "1–4 · Argumenter sans circularité",
      "Reconstituer la question d'Oldenburg, les propositions annoncées par Spinoza puis l'objection sur l'existence. Identifier la prémisse disputée et expliquer la différence entre substance et modification."
    ],
    [
      "5–11 · Un fait, plusieurs explications",
      "Prendre un phénomène banal : une vitre s'embue. Distinguer observation, hypothèse et condition permettant de les départager. Revenir à la controverse de Boyle sans reproduire les expériences historiques."
    ],
    [
      "8–10 · Définir sans postuler l'existence",
      "Comparer la description d'un bâtiment réel à un plan de bâtiment possible. Expliquer pourquoi le second peut être intelligible sans être réalisé, puis pourquoi l'existence d'un attribut pose un autre problème."
    ],
    [
      "12 · Infini, durée et mesure",
      "Distinguer une durée mesurée, une grandeur dont les variations ne se laissent pas épuiser par un nombre fini et l'éternité de la substance. Pourquoi la dernière ne s'obtient-elle pas en ajoutant des instants ?"
    ]
  ]
};
  function spinozaLettersPanel(){
    const d=spinozaLetters;
    const table=(label,heads,rows,attr)=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(label)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+heads.length+'"><caption>'+safe(label)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr '+attr+'="'+safe(r[0])+'"><th scope="row">'+safe(r[0])+'</th>'+r.slice(1).map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const groups=[[1,4,'Dieu, substance et preuve'],[5,7,'Sciences naturelles et échanges'],[8,10,'Définition et expérience'],[11,12,'Boyle et l’infini']];
    const detail=r=>'<details class="a1kant-extra" data-a1-spinoza-letter="'+r[0]+'"><summary>Lettre '+r[0]+' · '+safe(r[3])+'</summary><div class="bodytext"><p><b>Échange :</b> '+safe(r[1])+' · '+safe(r[2])+'</p><p><b>Comprendre :</b> '+safe(r[4])+'</p><p><b>Raccords éditoriaux :</b> '+safe(r[5])+'</p><p><b>Distinction et limite :</b> '+safe(r[6])+'</p><p><a href="'+safe(r[7])+'" target="_blank" rel="noopener noreferrer">Lire la lettre · Appuhn</a></p></div></details>';
    return '<div data-a1-spinoza-letters><h4>Découvrir · une pensée en dialogue</h4><p>Une lettre de Spinoza n’est pas une proposition définitive de l’Éthique ; une lettre reçue n’exprime pas sa doctrine. Lire question, réponse, objection et reformulation. Les dates incertaines sont conservées comme telles.</p><p>Édition de travail : Appuhn 1929, d’après Gebhardt, numérisation Jean-Luc Derrien (Hyper-Spinoza). La numérotation historique 1–84 inclut une 48 bis ; le périmètre et les variantes de la Pléiade 2022 restent à collationner. Ne pas traiter 84 comme un total critique moderne.</p>'+table('Carte-mère chronologique',['Période','Lettres','Interlocuteurs','Problèmes','État'],d.map,'data-a1-spinoza-letter-map')+'<h4>Assimiler · premières lettres</h4>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-letter-group><summary>'+a+'–'+b+' · '+safe(t)+'</summary>'+d.rows.filter(r=>r[0]>=a&&r[0]<=b).map(detail).join('')+'</details>').join('')+'<h4>Recomposer · les échanges</h4>'+table('Chaînes de lecture',['Problème','Repères','Mouvement'],d.chains,'data-a1-spinoza-letter-chain')+'<h4>Ateliers</h4>'+d.labs.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-letter-lab><summary>'+safe(q)+'</summary><p class="bodytext">'+safe(a)+'</p></details>').join('')+'<p>Les lettres 13 et suivantes, les notes, la chronologie fine et la comparaison des éditions restent à étudier.</p></div>';
  }
  function spinozaCorpusPanel(){
    const external=(url,label)=>'<a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(label)+'</a>';
    const card=(r,i)=>'<details class="a1kant-extra" data-a1-spinoza-text="'+i+'"><summary>'+safe(r[0])+' · '+safe(r[5])+'</summary><div class="bodytext"><p><b>Question de lecture : </b>'+safe(r[2])+'</p><p><b>Repère Pléiade 2022 : </b>'+safe(r[1])+'</p><p>'+safe(r[3])+' · '+external(r[4],'Consulter la source')+'</p>'+(i===0?spinozaTIEPanel():i===1?spinozaCTPanel():i===2?spinozaPPDPanel():i===3?spinozaPMPanel():i===4?spinozaTTPPanel():i===5?spinozaEthicsPanel():i===6?spinozaTPPanel():i===7?spinozaLettersPanel():'<p>Inventaire de départ, pas encore un dossier de lecture intégrale.</p>')+'</div></details>';
    return '<section class="section-card" data-a1-spinoza-corpus id="a1-spinoza-corpus"><h3>Spinoza dans ses textes — parcours du corpus complet</h3><div class="bodytext"><p>Trois lectures sont distinctes : les textes de Spinoza ; les deux commentaires de Deleuze ; les transformations du spinozisme chez Deleuze. Ici, nous partons des textes originaux.</p><p><b>Mode d’emploi.</b> Ouvre un texte pour voir son problème directeur, son édition de travail et son état de lecture. Les repères de pagination de la Pléiade de 2022 définissent le périmètre, pas la traduction consultée.</p><p>'+external('https://catalogue.bnf.fr/ark:/12148/cb47172676f','Notice BnF de la Pléiade')+' · '+external('https://www.catalogue-pleiade.fr/SPINOZA.FE.htm','Composition du volume')+'</p></div>'+spinozaCorpus.map(card).join('')+'<details class="a1kant-extra"><summary>Appendices et contexte éditorial</summary><p class="bodytext">Inventaire après décès, bibliothèque, préface de Jarig Jelles, index des Opera posthuma, vies attribuée à Lucas et par Colerus, préface de Kortholt. Témoignages et documents distincts des œuvres de Spinoza ; lecture à entreprendre.</p></details><div class="a1matrix-links"><button class="a1matrix-jump" type="button" onclick="go(\'work-spinoza\')">Revenir aux deux commentaires de Deleuze</button></div></section>';
  }
  // Étude du TRE : strates cumulatives, avec références Bruder et distinction de l'inachèvement.
  const spinozaTIEDeep=[
  [
    1,
    11,
    "Le choix d'une vie",
    "Pourquoi remettre en question des biens déjà disponibles ?",
    "Le prologue ne condamne pas uniformément les biens ordinaires. Il éprouve la stabilité de la joie dont ils sont la source et leur capacité à monopoliser l'attention. Le problème est celui de l'orientation de toute une existence.",
    "Distinguer l'incertitude d'un bien quant à sa nature et l'incertitude de son acquisition. Le bien recherché pourrait être stable par nature, même si sa conquête reste incertaine ; inversement un objet déjà possédé peut demeurer instable. Le choix n'est donc pas simplement un échange entre une certitude présente et un pari futur.",
    "Ne pas réduire le texte à une méthode de fixation d'objectifs : la nature du bien est elle-même en question.",
    "Le choix de la vie nouvelle exige de déterminer positivement sa fin."
  ],
  [
    12,
    17,
    "Bien véritable, souverain bien et société",
    "Pourquoi la connaissance recherchée ne peut-elle être solitaire ?",
    "Spinoza lie la perfection recherchée à la compréhension de notre rapport à la Nature entière. Il veut que d'autres y participent : cette communauté appartient à la fin, et non à un supplément facultatif.",
    "Le bien véritable désigne ce qui conduit à cette perfection ; le souverain bien, sa jouissance si possible commune. D'où un programme incluant société, éducation, santé et techniques, ainsi que des règles provisoires pour vivre pendant la recherche. Ces règles ne sont pas encore les conclusions démontrées de l'Éthique.",
    "Le rapport bien/mal dépend ici d'une norme de perfection recherchée ; il ne s'agit pas encore d'une exposition complète des affects ou de la politique spinoziste.",
    "La fin une fois formulée, il faut sélectionner le mode de connaissance qui peut y conduire."
  ],
  [
    18,
    29,
    "Quatre modes de perception",
    "Comment départager des connaissances qui donnent parfois le même résultat ?",
    "L'exemple arithmétique de la quatrième proportionnelle permet de comparer quatre démarches portant sur un même problème : règle reçue, expérience répétée, démonstration d'une propriété, saisie immédiate du rapport.",
    "Pour 2 : 3 = 4 : x, on peut répéter une recette, constater son succès, démontrer la relation entre les produits, ou saisir le rapport de proportion dans les nombres. Le troisième mode peut être certain sans atteindre pleinement l'essence ; le quatrième est privilégié en fonction de la fin poursuivie. L'exemple du texte ne constitue pas une psychologie générale de l'apprentissage.",
    "Les quatre modes de ce traité ne correspondent pas terme à terme aux trois genres de connaissance de l'Éthique II. La place de la raison démonstrative doit être comparée dans les deux textes.",
    "Choisir le meilleur mode ne suffit pas : il faut une méthode pour étendre les connaissances vraies."
  ],
  [
    30,
    38,
    "L'idée vraie et l'idée de l'idée",
    "Comment commencer à connaître sans garantir préalablement toute connaissance ?",
    "Si chaque instrument de connaissance exige un instrument antérieur, aucune recherche ne commence. La méthode présuppose une activité de connaissance effective dont elle élucide le fonctionnement.",
    "L'idée d'une chose et l'idée de cette idée ne sont pas le même objet. La seconde relève de la réflexion sur la première ; elle ne confère pas rétrospectivement sa vérité à une idée qui en serait dépourvue. Distinguer essence formelle (l'être propre de la chose ou de l'idée) et essence objective (la chose telle qu'elle est dans l'idée). Ces termes ne désignent pas l'opposition moderne entre subjectivité et objectivité.",
    "La certitude intrinsèque ne veut pas dire qu'une forte conviction personnelle est vraie. L'enjeu est de comprendre ce qu'est l'acte de connaître, non de mesurer un sentiment de confiance.",
    "Une idée vraie donnée fournit une norme ; reste à comprendre pourquoi l'idée de la cause première serait la norme la plus féconde."
  ],
  [
    39,
    49,
    "La méthode comme ordre et programme",
    "Pourquoi une connaissance vraie isolée ne suffit-elle pas ?",
    "Le rapport entre les idées doit exprimer celui des choses. La réflexion la plus parfaite porterait sur l'idée de l'être le plus parfait, ce qui oblige à interroger la source et l'ordre du réel.",
    "La méthode comporte plusieurs tâches : distinguer le vrai, régler la formation d'idées nouvelles et établir un ordre. Le §49 rassemble le programme. L'exigence de partir de la cause première est une orientation à réaliser, non la preuve qu'elle a déjà été obtenue. La réponse aux objections sceptiques montre que la recherche suppose déjà des actes de pensée.",
    "Distinguer le plan annoncé de ce que le traité réalise effectivement. Ne pas importer la totalité de la première partie de l'Éthique dans un programme encore en cours.",
    "La première tâche est d'isoler le vrai des autres régimes de perception."
  ],
  [
    50,
    65,
    "Fiction : essence et existence",
    "Pourquoi pouvoir imaginer ou prononcer une chose n'est-il pas pouvoir la concevoir ?",
    "Les fictions concernant l'existence reposent sur une connaissance lacunaire de la nécessité ou de l'impossibilité ; celles concernant les essences combinent des perceptions confuses. Les deux cas ne réclament pas exactement le même examen.",
    "Le traitement des suppositions montre qu'une hypothèse conditionnelle n'est pas nécessairement une fiction au sens critiqué : il est possible d'isoler une condition pour en suivre les conséquences sans croire qu'elle est effectivement réalisée. Dans le cas des essences, analyser un composé en éléments intelligibles permet d'éprouver la légitimité de leur combinaison.",
    "Ne pas confondre fiction épistémique et invention artistique. Le pouvoir de produire des images ne constitue pas la mesure du pouvoir de connaître.",
    "L'erreur reprend le problème des perceptions confuses en y ajoutant celui de l'assentiment."
  ],
  [
    66,
    76,
    "Erreur, affirmation et genèse du vrai",
    "Comment une construction intellectuelle peut-elle être vraie sans reproduire une chose déjà observée ?",
    "Le texte cherche ce qui distingue positivement une pensée vraie : sa forme ne dépend pas seulement d'une correspondance constatée après coup. L'affirmation doit rester intelligible à partir du concept qui la porte.",
    "Dans l'exemple de la sphère, une rotation permet d'en construire le concept sans que Spinoza affirme que les sphères naturelles ont historiquement été produites ainsi. Attribuer isolément ce mouvement au demi-cercle serait illégitime. Le raisonnement distingue la production d'un concept et l'affirmation injustifiée d'un événement. L'abstraction peut aussi brouiller les rapports entre des essences singulières.",
    "Ne pas déduire que toute invention cohérente est vraie, ni que l'entendement crée matériellement les choses. Comparer à terme avec l'idée adéquate de l'Éthique II, définition 4.",
    "Une fois le faux distingué du vrai, il reste à expliquer la suspension du jugement."
  ],
  [
    77,
    80,
    "Le doute comme rapport entre idées",
    "Pourquoi hésitons-nous malgré une perception présente ?",
    "Le doute véritable ne vient pas d'une perception isolée : il naît lorsqu'une autre considération rend incertaine la portée de la première, sans que nous comprenions suffisamment leur rapport.",
    "L'examen ne consiste donc pas à transformer tout doute en assurance par décision volontaire. Il cherche la cause de l'hésitation et le moyen de la résoudre par un ordre de connaissances mieux établi. Le doute verbal, joué sans doute effectif, relève d'une autre difficulté.",
    "Ne pas assimiler cette analyse à une condamnation de la prudence intellectuelle. Une recherche peut avoir de bonnes raisons de demeurer ouverte.",
    "L'ordre des idées conduit à examiner les mécanismes de l'imagination qui perturbent cet ordre."
  ],
  [
    81,
    90,
    "Mémoire, imagination et mots",
    "Pourquoi pouvons-nous retenir une idée sans la comprendre ?",
    "La mémoire se renforce tantôt par l'intelligibilité d'un ensemble, tantôt par la force d'une impression singulière. Il faut donc distinguer mémorisation, compréhension et facilité de représentation.",
    "Les mots se forment et s'associent selon des usages collectifs et corporels. Leur structure peut suggérer une opposition qui ne correspond pas à la structure de ce que l'entendement saisit. Une désignation verbalement négative peut porter une détermination positive. L'ordre des mots ne doit donc pas servir de preuve ontologique.",
    "La description de la mémoire appartient à un traité du XVIIe siècle ; ne pas en faire une théorie neuroscientifique contemporaine. L'imagination n'est pas un vice moral.",
    "Pour produire de nouvelles idées vraies, il faut préciser les règles de définition."
  ],
  [
    91,
    98,
    "Définir l'essence par sa cause",
    "Pourquoi une propriété correcte peut-elle être une définition insuffisante ?",
    "Connaître une chose produite exige une définition qui rende sa genèse intelligible et permette de déduire ses propriétés. Dans l'exemple géométrique du cercle, un segment tournant autour d'une extrémité explique l'égalité des rayons.",
    "Pour une chose créée, la définition comprend la cause prochaine. Pour une chose incréée, elle exclut une cause extérieure, rend son existence intelligible, évite l'abstraction et permet de déduire ses propriétés. Les deux ensembles de conditions ne sont pas interchangeables. L'affirmation requise concerne le concept, et non la forme grammaticale de son expression.",
    "Ne pas substituer une simple recette de construction à une connaissance de la cause réelle dans tous les domaines. L'exemple géométrique doit être confronté au problème des êtres naturels singuliers.",
    "Il faut passer des définitions isolées à un ordre capable de saisir le singulier."
  ],
  [
    99,
    105,
    "Ordre causal, choses éternelles et expérience",
    "Comment connaître des êtres singuliers sans reproduire toutes les circonstances de leur existence ?",
    "Le texte distingue l'ordre des événements changeants et celui des choses fixes et éternelles dont dépendent les essences. La connaissance d'une succession exhaustive des faits n'est ni accessible ni suffisante.",
    "L'ordre intellectuel recherché doit partir d'êtres réels et de leurs relations causales, non d'universaux abstraits. Mais il demeure nécessaire de déterminer quels objets singuliers étudier et comment les rencontrer. Spinoza indique alors un usage réglé des sens et de l'expérience ; il ne développe pas ici la méthode expérimentale promise.",
    "Ne pas identifier les choses fixes et éternelles à des généralités logiques. La relation exacte entre essences singulières, lois, modes éternels et expérience reste un chantier d'interprétation, à distinguer du système achevé de l'Éthique.",
    "Pour établir cet ordre, il faudrait connaître les capacités mêmes de l'entendement."
  ],
  [
    106,
    110,
    "Les propriétés de l'entendement et l'inachèvement",
    "Comment définir le pouvoir de connaître avec ce pouvoir même ?",
    "Le traité rencontre une difficulté réflexive : les règles d'une bonne définition supposent la connaissance de l'entendement, alors que celui-ci n'a pas encore reçu sa définition pleinement claire. Spinoza propose de partir des propriétés positives déjà connues.",
    "Huit propriétés sont énumérées dans la dernière séquence : certitude, formation d'idées absolues ou à partir d'autres idées, détermination des idées dérivées, priorité du positif, compréhension hors des mesures imaginatives de durée et de nombre, nécessité interne de l'idée claire, pluralité des constructions possibles, perfection relative à l'objet exprimé. La recherche d'un principe commun capable de les expliquer reste interrompue.",
    "Ne pas compléter artificiellement la dernière démonstration. La question de l'essence de l'entendement et l'usage réglé de l'expérience doivent rester visibles comme problèmes non résolus dans ce texte.",
    "Comparer ultérieurement avec l'Éthique II et le remaniement de la théorie de la connaissance, sans transformer cette comparaison en solution déjà écrite."
  ]
];
  const spinozaTIEDistinctions=[
  [
    "Bien véritable / souverain bien",
    "Le premier a valeur de moyen vers une perfection recherchée ; le second désigne cette perfection dans sa jouissance, autant que possible partagée."
  ],
  [
    "Essence formelle / objective",
    "L'être propre d'une chose ou d'une idée n'est pas la même chose que l'être de la chose dans l'idée."
  ],
  [
    "Idée / idée de l'idée",
    "Connaître une chose et prendre cette connaissance elle-même pour objet sont deux opérations distinctes."
  ],
  [
    "Certitude / conviction",
    "La certitude intrinsèque à l'idée vraie ne se réduit pas au sentiment psychologique d'être certain."
  ],
  [
    "Fiction / hypothèse",
    "Une hypothèse explicitement conditionnelle ne revient pas nécessairement à composer une perception confuse."
  ],
  [
    "Fiction / erreur / doute",
    "Perception forgée, affirmation inadéquate et hésitation suscitée par une autre idée : trois problèmes distincts."
  ],
  [
    "Définition génétique / propriété",
    "Une propriété peut être vraie sans expliquer la constitution dont elle dépend."
  ],
  [
    "Ordre causal / ordre chronologique",
    "L'intelligibilité de l'essence ne se déduit pas de la simple succession des circonstances d'existence."
  ]
];
  const spinozaTIECases=[
  [
    "Peut-on connaître une proportion sans savoir expliquer la règle employée ?",
    "Oui, au sens où un résultat peut être obtenu par une procédure reçue ou éprouvée. Le traité distingue toutefois le mode de perception de la correction du résultat : saisir la cause ou l'essence n'est pas seulement réussir le calcul."
  ],
  [
    "Pourquoi l'idée de l'idée ne constitue-t-elle pas une deuxième vérité qui garantit la première ?",
    "Parce que l'acte réflexif suppose l'idée donnée et la prend pour objet. S'il devait créer la vérité de l'idée initiale, il faudrait encore garantir cet acte, et la régression recommencerait."
  ],
  [
    "Une sphère construite par la rotation d'un demi-cercle implique-t-elle qu'une sphère naturelle ait été produite par cette rotation ?",
    "Non. Il faut distinguer la genèse intelligible du concept et l'affirmation d'une histoire physique particulière. Le mouvement attribué sans sa raison à un demi-cercle isolé ne serait pas justifié."
  ],
  [
    "Pourquoi le dernier paragraphe ne permet-il pas d'affirmer que la méthode est achevée ?",
    "L'énumération des propriétés positives de l'entendement appelle encore la détermination de ce dont elles découlent nécessairement. Le texte s'interrompt avant cette définition."
  ]
];
  const spinozaTIEFirst49=[
  [
    "La question du bien",
    "Le point de départ est une expérience de l'insuffisance des biens ordinaires. L'enquête porte sur un bien communicable et une joie durable, non sur la recherche d'une satisfaction privée maximale."
  ],
  [
    "Le risque du changement",
    "L'objection initiale suppose que les avantages présents sont certains et le bien recherché incertain. Elle oblige à interroger la nature des biens avant de les comparer."
  ],
  [
    "L'impossibilité d'une simple addition",
    "La nouvelle recherche ne peut se superposer sans difficulté aux anciennes habitudes : celles-ci mobilisent déjà la pensée. La réforme de l'entendement a des conditions existentielles."
  ],
  [
    "La capture par le plaisir",
    "Le plaisir peut fixer momentanément toute l'attention, puis laisser place à la tristesse. Le problème est moins son intensité que sa capacité à devenir une fin exclusive."
  ],
  [
    "L'honneur comme dépendance",
    "La réputation exige de régler sa conduite sur autrui. L'accumulation des richesses et des honneurs peut renforcer le désir de les accroître ; la satisfaction ne ferme donc pas le circuit."
  ],
  [
    "Deux incertitudes",
    "Le raisonnement change de terrain : l'incertitude d'obtenir un bien n'est pas celle de la stabilité de ce bien. La distinction rend pensable le choix de la recherche."
  ],
  [
    "L'urgence de la réforme",
    "L'analogie du malade fait du changement une nécessité pratique : l'inaction n'est pas neutre lorsque le régime présent menace l'existence. Ce n'est pas une preuve que la recherche réussira."
  ],
  [
    "Les effets destructeurs",
    "Les exemples donnent une portée concrète au diagnostic : les objets poursuivis peuvent entraîner la destruction de celui qui leur subordonne sa vie."
  ],
  [
    "L'objet de l'amour",
    "La variabilité des objets aimés rend intelligible la vulnérabilité aux passions de perte et de rivalité. Le texte déplace l'examen du désir vers son objet."
  ],
  [
    "La persistance des anciennes passions",
    "L'amour de l'éternel et de l'infini est proposé comme autre orientation. Mais une compréhension claire ne suffit pas à supprimer immédiatement les attachements : difficulté capitale pour la suite du spinozisme."
  ],
  [
    "Une transformation par degrés",
    "L'exercice de la réflexion modifie progressivement les occupations de l'esprit. Les biens ordinaires retrouvent leur fonction de moyens lorsqu'ils ne règnent plus comme fins."
  ],
  [
    "La relativité du bien",
    "Les qualifications de bon et de mauvais dépendent de rapports ; elles ne constituent pas des propriétés absolues de la Nature. La perfection recherchée doit être comprise dans ce cadre."
  ],
  [
    "La norme de perfection",
    "La nature humaine supérieure sert de norme pratique ; les moyens qui y conduisent reçoivent le nom de vrai bien. Le souverain bien est la jouissance de cette perfection, autant que possible commune."
  ],
  [
    "La communauté comme fin",
    "Le progrès d'autrui participe à la fin recherchée. Une société permettant la connaissance au plus grand nombre est requise : le passage à la politique est interne au projet."
  ],
  [
    "Les médiations matérielles",
    "Éducation, médecine et techniques appartiennent aux conditions de la recherche. Elles empêchent de lire le traité comme une conversion purement intérieure."
  ],
  [
    "La priorité de la réforme",
    "Les sciences sont ordonnées à la fin définie ; la réforme de l'entendement est prioritaire parce qu'elle concerne leur possibilité de servir cette fin. Ce programme ne démontre pas encore leur contenu."
  ],
  [
    "Les règles provisoires",
    "Il faut vivre pendant l'enquête : adapter la communication, mesurer les plaisirs et rechercher les ressources nécessaires. Distinguer ces règles de conduite des résultats de la future Éthique."
  ],
  [
    "Inventorier avant de choisir",
    "La méthode commence par un examen des opérations dont nous nous servons déjà pour affirmer et nier. Le choix du meilleur mode dépend de la fin poursuivie."
  ],
  [
    "Quatre modes",
    "Le classement oppose signes reçus, expérience non réglée par l'entendement, inférence inadéquate et connaissance de l'essence ou de la cause proche. Ce n'est pas encore la division en trois genres de l'Éthique."
  ],
  [
    "L'usage quotidien",
    "Le savoir reçu sur sa naissance et les régularités observées illustrent les deux premiers modes. Leur utilité pratique ne les rend pas adéquats à l'essence."
  ],
  [
    "L'inférence depuis un effet",
    "On peut conclure à une relation causale ou corriger une apparence sans comprendre complètement la nature de la cause. Il faut distinguer la portée légitime d'une conclusion de l'adéquation de son principe."
  ],
  [
    "L'essence ou la cause prochaine",
    "Le quatrième mode saisit directement ce par quoi la chose est intelligible. Spinoza souligne la rareté des cas qu'il estime connaître ainsi : ne pas transformer cette exigence en prétention d'omniscience."
  ],
  [
    "Une même proportion",
    "L'exemple des marchands permet de tenir fixe le résultat et de faire varier la manière de l'obtenir. Réussir une opération n'identifie donc pas le mode de connaissance."
  ],
  [
    "Démonstration et intuition",
    "La preuve euclidienne de la propriété des proportions est distinguée de la saisie de la proportion particulière. La distinction demande de comprendre ce que l'argument démontre, pas de dévaluer les mathématiques."
  ],
  [
    "Critères de choix",
    "L'inventaire des moyens nécessaires associe connaissance de notre nature, différences et ressemblances, capacités et comparaison avec la puissance humaine. Le choix est relatif à un problème de perfection, non à un classement abstrait des facultés."
  ],
  [
    "Limite du ouï-dire",
    "La transmission d'une affirmation ne transmet pas automatiquement son intelligibilité. Une distinction entre recevoir une information et comprendre pourquoi elle est vraie prépare la théorie de la méthode."
  ],
  [
    "Limite de l'expérience vague",
    "La généralisation d'observations régulières ne saisit pas nécessairement ce qui produit la régularité. Le traité ne nie pas l'usage des sens : il interroge leur rôle non réglé."
  ],
  [
    "Valeur relative du troisième mode",
    "Une inférence peut être fiable tout en demeurant insuffisante pour la perfection recherchée. L'insuffisance n'est pas une équivalence avec l'erreur."
  ],
  [
    "Privilège du quatrième mode",
    "La fin exige la connaissance adéquate des essences. Ce choix ouvre une nouvelle difficulté : comment acquérir des connaissances encore absentes sans présupposer une méthode infinie ?"
  ],
  [
    "L'aporie des instruments",
    "Si tout instrument doit être produit à l'aide d'un instrument préalable, aucune fabrication ne paraît possible. Appliquée à la méthode, cette exigence engendre une régression infinie."
  ],
  [
    "La production d'instruments",
    "L'exemple du travail du fer suggère une croissance cumulative des moyens : une capacité effective produit des résultats qui permettent de nouveaux moyens. L'entendement n'attend pas sa méthode achevée pour agir."
  ],
  [
    "Du modèle à la preuve",
    "L'analogie des instruments oriente la recherche, mais ne suffit pas à la démontrer. Il faut préciser la nature de l'idée vraie et de la réflexion qui la prend pour objet."
  ],
  [
    "L'être propre de l'idée",
    "Une idée est distincte de ce qu'elle connaît et possède sa propre intelligibilité. Elle peut donc devenir objet d'une nouvelle idée sans se confondre avec son objet initial."
  ],
  [
    "Asymétrie de la réflexion",
    "Connaître une chose est la condition de la connaissance réflexive de cette connaissance, non son résultat. La série des idées d'idées est possible, mais ne constitue pas un préalable infini à l'acte de connaître."
  ],
  [
    "Certitude intrinsèque",
    "La certitude appartient à la connaissance adéquate elle-même. La recherche d'un signe extérieur qui certifierait la vérité ajoute une condition que l'argument de la réflexion rend superflue."
  ],
  [
    "Le déplacement de la méthode",
    "La méthode ne vérifie pas après coup une vérité au moyen d'un signe : elle règle l'ordre de la recherche. Distinguer théorie de la connaissance et procédure de contrôle externe."
  ],
  [
    "La méthode n'est pas l'opération première",
    "Comprendre une cause n'est pas identique à réfléchir sur le pouvoir de la comprendre. La méthode analyse et dirige l'activité de l'entendement plutôt qu'elle ne lui fournit sa vérité du dehors."
  ],
  [
    "La méthode parfaite",
    "La réflexion sur l'idée vraie fournit une norme. Le privilège de l'idée de l'être le plus parfait découle du projet d'ordonner les connaissances : ce n'est pas encore sa démonstration complète."
  ],
  [
    "Un progrès réciproque",
    "Les connaissances nouvelles fournissent de nouveaux instruments et permettent à l'esprit de mieux connaître sa puissance. La méthode devient plus riche à mesure que sa matière s'accroît."
  ],
  [
    "Deux ordres solidaires",
    "Comprendre les choses renseigne sur la puissance de l'esprit et sur l'ordre de la Nature. Ces deux connaissances contribuent à régler la recherche et à réduire les efforts sans objet."
  ],
  [
    "La relation entre les idées",
    "Une idée isolée d'une chose sans relation ne permettrait pas de déduire d'autres idées. La connexité des êtres rend pensable la connexité de leurs essences objectives : argument de passage au système."
  ],
  [
    "La source de la Nature",
    "L'ordre le plus complet devrait procéder de l'idée de l'origine de la Nature. L'exigence d'une telle idée ne dispense pas de la constituer : distinguer direction méthodique et acquisition effective."
  ],
  [
    "L'objection de circularité",
    "Si l'on démontre que la vérité n'a pas besoin de garantie, ne présuppose-t-on pas déjà la vérité de la démonstration ? La difficulté est explicitement posée, non dissimulée."
  ],
  [
    "La réponse performative",
    "Le raisonnement correct peut s'éprouver dans son exercice sans recevoir un titre préalable d'un autre raisonnement. La méthode réfléchie devient nécessaire parce que l'ordre effectif de nos recherches est rarement parfait."
  ],
  [
    "Les obstacles concrets",
    "Préjugés, effort de discrimination et instabilité des affaires humaines expliquent la difficulté pratique de suivre l'ordre. La certitude intrinsèque ne promet donc pas une connaissance facile."
  ],
  [
    "Pourquoi commencer par des préliminaires",
    "Spinoza demande que ses thèses soient examinées dans leur enchaînement. Il distingue le chemin d'exposition et l'ordre des vérités que la philosophie devra reconstruire."
  ],
  [
    "L'objection sceptique radicale",
    "La suspension universelle du savoir atteint jusqu'à la connaissance de l'acte de douter. Le texte oppose cette position à la possibilité d'une discussion qui présuppose déjà certaines opérations reconnues."
  ],
  [
    "Les présupposés du débat",
    "L'argument distingue le sceptique radical de celui qui formule une objection déterminée. La sévérité de la réponse historique ne doit pas servir à écarter toute critique contemporaine."
  ],
  [
    "Le programme de la méthode",
    "Le bilan articule fin, meilleur mode, règle de l'idée vraie et trois tâches de la méthode : distinguer les perceptions, produire de nouvelles idées et les ordonner. Le texte doit désormais mettre ce programme à l'épreuve."
  ]
];
  const spinozaTIEArgumentLabs=[
  [
    "Aporie et solution (§§30–38)",
    "Supposons que savoir exige déjà de savoir que l'on sait. Alors cette connaissance réflexive exigerait à son tour d'être connue, et aucune connaissance ne pourrait commencer. Or la distinction entre l'objet, son idée et l'idée de cette idée renverse la dépendance : c'est l'idée initiale qui rend possible la réflexion. Le point délicat est qu'une régression possible n'est pas une régression requise. L'analogie du forgeron rend cette distinction intuitive ; les §§33–38 en donnent le fondement conceptuel."
  ],
  [
    "Deux circularités à distinguer (§§38–44, 106–110)",
    "La méthode réfléchit des connaissances effectives : ce cercle productif n'exige pas un critère extérieur préalable. Mais la définition de l'entendement demande encore de connaître ce dont découlent ses propriétés. L'inachèvement final interdit de conclure que la première réponse a résolu toutes les difficultés de la seconde."
  ],
  [
    "Un raccord à l'Éthique à vérifier",
    "Éthique II, propositions 21 et 43 : comparer la réflexivité de l'idée et le rapport de l'idée vraie à la certitude. La comparaison doit porter sur les démonstrations et le contexte, non sur une identité supposée entre deux formules. Éthique IV, préface et propositions 18, 35–37 : examiner le déplacement du modèle de perfection et de la communauté de connaissance. Ce sont des pistes de collation, non des résultats de lecture intégrale."
  ]
];
  const spinozaTIESecond61=[
  [
    "Distinguer le vrai",
    "Le rêve fournit une objection contre la confiance indistincte dans nos perceptions. La réponse ne consiste pas à douter indéfiniment, mais à apprendre à discerner les régimes de perception."
  ],
  [
    "Délimiter la tâche",
    "Spinoza réserve l’explication complète de la nature et de la cause de chaque perception à sa philosophie. La méthode traite ici les caractères discriminants et les moyens de sortir de la confusion ; ne pas lui attribuer une psychologie déjà démontrée."
  ],
  [
    "Deux objets de fiction",
    "On peut feindre l’existence d’une chose dont on connaît l’essence ou confondre des essences. La première enquête porte sur une existence contingente pour notre connaissance : Pierre pourrait être ailleurs sans que nous sachions ce qui détermine sa situation."
  ],
  [
    "Les trois modalités",
    "Impossible et nécessaire se distinguent par ce que leur nature implique ; le possible concerne ici l’ignorance des causes externes qui déterminent l’existence. Cette modalité épistémique ne doit pas être transformée en indétermination ontologique des événements."
  ],
  [
    "Limite de la fiction",
    "L’hypothèse d’un être omniscient met en évidence la dépendance de la fiction envers l’ignorance. Connaître une nécessité ou une impossibilité empêche de la traiter comme une existence simplement imaginable ; prononcer les mots contraires reste possible."
  ],
  [
    "L’abstraction de l’existence",
    "L’existence particulière ne s’éclaire pas par le seul concept indéterminé d’être. Plus elle est isolée de son ordre causal, plus elle se laisse attribuer arbitrairement à un objet. Il faut donc retrouver les déterminations singulières."
  ],
  [
    "Dire ce que l’on sait faux",
    "Énoncer une ancienne erreur n’implique pas que l’entendement la conçoive comme vraie. Le cas de l’interlocuteur susceptible de se tromper distingue rappel, communication et croyance."
  ],
  [
    "Suppositions et hypothèses",
    "La chandelle dont on isole certaines conditions permet une opération intellectuelle légitime. Le raisonnement conditionnel ne garantit toutefois pas que les conditions supposées soient réalisées ; la note sur les hypothèses astronomiques explicite ce risque."
  ],
  [
    "Fiction des essences",
    "L’accumulation de perceptions confuses accroît la capacité de combiner des images, alors que la connaissance des natures en limite l’arbitraire. Une expression grammaticalement possible ne garantit pas une combinaison intelligible."
  ],
  [
    "L’objection volontariste",
    "Les adversaires supposent que la fiction initiale limite les suivantes parce que la volonté aurait librement fixé un modèle. Spinoza examine au contraire si ce qui limite véritablement la fiction n’est pas l’intelligence."
  ],
  [
    "Le cercle d’une volonté fictive",
    "L’hypothèse d’une liberté capable de se contraindre à croire et de réorganiser toutes les perceptions selon une fiction initiale conduit à des conséquences paradoxales. Il faut distinguer l’autonomie réelle de l’entendement de cette indépendance imaginaire."
  ],
  [
    "Éprouver les conséquences",
    "Le développement ordonné d’une pensée aide à découvrir ce qu’elle contient et les incohérences d’une fiction confuse. Il ne suffit pas d’obtenir une suite formellement cohérente à partir de prémisses arbitraires pour établir une vérité de la Nature."
  ],
  [
    "Sous-détermination des mots",
    "Une proposition très générale peut rapprocher sujet et prédicat sans que leur rapport soit véritablement pensé. Pour comprendre une transformation, il faut en saisir les conditions et le mécanisme."
  ],
  [
    "Du confus au simple",
    "La confusion tient à une connaissance partielle ou à une attention indifférenciée. Le texte pose que l’idée d’une chose absolument simple ne se connaît pas par fragments ; elle est entière ou absente."
  ],
  [
    "Analyser les composés",
    "La distinction attentive des éléments rend possible l’examen de leur composition. La clarté d’un élément ne suffit pas à autoriser n’importe quelle union : la composition doit elle-même être intelligible."
  ],
  [
    "Bilan des deux fictions",
    "Pour les existences, rapporter l’objet à son essence et à l’ordre causal ; pour les essences, analyser la combinaison confuse. Le latin (rem simplicissimam non posse fingi, sed intelligi) et Appuhn confirment qu’une chose absolument simple ne peut être forgée, mais comprise. La transcription Saisset en ligne omet ici la négation. Voir le contrôle textuel ci-dessous."
  ],
  [
    "Fausseté et assentiment",
    "L’erreur reprend les deux objets de la fiction, mais suppose l’assentiment. Appuhn confirme que le latin haec renvoie ici à l’idée fausse ; le §64 caractérise au contraire la fiction comme attention sans assentiment. L’absence de cause permettant de reconnaître la représentation comme fictive explique l’adhésion. Ce n’est pas encore la théorie démontrée de la volonté dans Éthique II, 49."
  ],
  [
    "Corriger selon l’objet",
    "La correction de l’erreur sur l’existence exige de retrouver les causes qui la déterminent ; celle de l’erreur sur l’essence exige l’analyse du contenu. La différence entre essence et existence demeure opératoire."
  ],
  [
    "Composés confus et idées simples",
    "Les exemples de croyances superstitieuses illustrent des combinaisons non comprises. Dans l’argument, la clarté d’une idée simple ou déduite d’idées simples exclut ce type de fausseté ; reste à définir la puissance qui produit ces idées."
  ],
  [
    "Vérité et occurrence réelle",
    "Le projet intelligible d’un artisan peut être vrai sans réalisation matérielle. Inversement, une affirmation fortuitement conforme au fait ne constitue pas pour celui qui l’énonce une connaissance vraie : distinguer résultat correct et mode de production de l’idée."
  ],
  [
    "Chercher la forme du vrai",
    "La seule relation extérieure à un objet ne rend pas compte de la vérité. Spinoza ajoute le cas d’un principe conçu par lui-même, qui ne se connaît pas par une cause supérieure ; la règle ne peut donc se réduire à une formule uniforme de causalité externe."
  ],
  [
    "La puissance de l’entendement",
    "Le cas hypothétique d’une intelligence qui déduirait des idées sans objet extérieur sert à isoler ce qui dépend de la nature de la pensée. Ce n’est ni une cosmogonie ni une preuve que l’esprit humain produit les choses."
  ],
  [
    "La sphère construite",
    "La rotation du demi-cercle est intelligible comme opération de construction de la sphère, non comme propriété attribuable sans raison au demi-cercle isolé. L’erreur apparaît quand l’affirmation dépasse ce que son concept permet de déduire."
  ],
  [
    "La finitude de la pensée",
    "Le défaut d’une idée indique que la pensée humaine n’épuise pas l’ordre dont elle participe. Le texte introduit la relation entre une intelligence partielle et l’Être pensant ; la doctrine complète de cette relation n’est pas encore établie ici."
  ],
  [
    "Vrai et confus mêlés",
    "Un élément réellement compris peut être combiné à une représentation confuse. L’exemple historique des stoïciens montre pourquoi la certitude d’une prémisse n’autorise pas à transférer cette certitude à tout le composé."
  ],
  [
    "L’ordre contre l’abstraction",
    "La méthode revient aux modes de perception initiaux et critique la substitution de généralités à la connaissance du réel. Même un axiome vrai peut être employé sans expliquer la chose particulière que l’on prétend connaître."
  ],
  [
    "L’origine n’est pas un universel",
    "L’être infini n’est pas conçu comme un genre abstrait plus large que ses exemplaires. Le passage annonce l’exigence d’une connaissance positive et singulière de la source de la Nature ; sa démonstration relève du développement à venir."
  ],
  [
    "Délimitation du doute",
    "Spinoza distingue l’hésitation effective et la déclaration verbale de doute. La méthode se concentre sur le premier phénomène, tandis que le second peut relever d’une autre enquête sur les attitudes de pensée."
  ],
  [
    "Une relation entre perceptions",
    "L’exemple du soleil oppose l’apparence immédiate, le doute introduit par la faillibilité des sens et la connaissance du mécanisme perceptif. Le doute est un rapport mal déterminé entre idées, et non une qualité intrinsèque de l’objet."
  ],
  [
    "Le Dieu trompeur",
    "L’objection cartésienne devient une question portant sur la clarté de l’idée de Dieu. Spinoza soutient que la connaissance vraie n’attend pas une garantie préalable de non-tromperie ; distinguer cet argument méthodologique de la démonstration de la nature divine."
  ],
  [
    "L’ordre de recherche",
    "Le doute signale un maillon explicatif manquant. Déterminer correctement la question puis restituer les dépendances causales est le remède proposé ; ne pas confondre cette thèse avec une interdiction de suspendre son jugement face à des preuves insuffisantes."
  ],
  [
    "Mémoire et intelligibilité",
    "Le récit ordonné est plus facile à retenir qu’une suite de mots sans lien. Ce gain montre l’effet de l’entendement sur la mémoire, sans les identifier."
  ],
  [
    "Mémoire et impression",
    "Une impression corporelle singulière peut être mémorable sans avoir été comprise. La double origine du renforcement de la mémoire permet de distinguer sa fonction de celle de l’entendement considéré en lui-même."
  ],
  [
    "Mémoire et réminiscence",
    "Le souvenir est rapporté à une impression accompagnée d’une détermination temporelle ; la réminiscence sert à isoler ce rapport. Il s’agit d’une hypothèse philosophique du XVIIe siècle, non d’une description neuroscientifique validée."
  ],
  [
    "Imagination et passivité",
    "La première partie de la méthode oppose la production intellectuelle à un enchaînement dépendant des rencontres. Spinoza reconnaît qu’il n’a pas encore établi la théorie du corps dont il emploie provisoirement le vocabulaire."
  ],
  [
    "Automate spirituel",
    "La connaissance causale se comprend par des lois propres à la pensée. L’automate spirituel ne désigne ni un esprit sans activité ni une machine matérielle : il écarte l’arbitraire d’une volonté souveraine au profit d’un ordre immanent."
  ],
  [
    "Deux régimes de production",
    "Une chose peut être intelligible sans être représentable en image ; certaines images peuvent être compatibles avec l’entendement, d’autres non. Le critère ne peut donc être la facilité de visualisation."
  ],
  [
    "L’étendue comme exemple",
    "Spinoza liste des erreurs que peut produire la confusion de l’image spatiale et de l’intellection de l’étendue. Leur réfutation complète est renvoyée à la philosophie : conserver leur statut d’annonce."
  ],
  [
    "Les mots et les rencontres",
    "Le langage appartient aussi à l’histoire corporelle des associations. Des mots associés dans la mémoire peuvent engendrer des rapprochements trompeurs sans fournir une connaissance de la relation réelle."
  ],
  [
    "Négation verbale et affirmation conceptuelle",
    "Un terme morphologiquement négatif peut désigner une idée positive. L’histoire des usages linguistiques ne doit pas servir de preuve sur la nature des choses ; la critique vise le passage illégitime du signe au concept."
  ],
  [
    "L’ordre inversé",
    "Prendre ce qui se représente facilement pour ce qui s’explique le mieux peut mettre l’effet avant la cause. L’imagination devient un obstacle quand son ordre est substitué à celui de l’entendement."
  ],
  [
    "La deuxième partie de la méthode",
    "Après avoir distingué les perceptions, il faut produire et enchaîner des idées de façon que leurs relations expriment celles de la Nature. La tâche est constructive, non seulement critique."
  ],
  [
    "Deux régimes de définition",
    "Une réalité qui se conçoit par elle-même et une réalité dépendante d’une cause extérieure n’appellent pas la même explication. La connaissance de l’effet approfondit celle de la cause ; elle n’est pas la simple constatation de sa succession temporelle."
  ],
  [
    "Des axiomes aux singuliers",
    "Un principe universel n’indique pas à lui seul quel objet déterminé connaître. L’argument ne rejette pas toute abstraction utile, mais refuse qu’elle tienne lieu de définition causale singulière."
  ],
  [
    "La difficulté de trouver les définitions",
    "Déduire depuis une bonne définition ne dit pas encore comment l’obtenir. Spinoza distingue les règles qui qualifient une définition et les moyens de la découvrir ; ce second problème conduira à l’interruption finale."
  ],
  [
    "Propriété et essence",
    "L’exemple du cercle oppose une caractérisation exacte et la connaissance de sa constitution. Pour les figures, la différence peut être peu conséquente ; elle est cruciale lorsqu’on cherche à expliquer un être réel."
  ],
  [
    "Les choses produites",
    "Deux conditions : inclure la cause prochaine et rendre déductibles les propriétés propres à l’objet considéré. L’affirmation concerne la détermination intellectuelle, non l’obligation d’employer une phrase affirmative."
  ],
  [
    "Les choses incréées",
    "Quatre exigences différentes : ne pas invoquer de cause extérieure, rendre l’existence intelligible par la définition, écarter les abstraits et permettre la déduction des propriétés. Ne pas traiter les êtres produits et incréés comme deux exemples interchangeables."
  ],
  [
    "Le primat du particulier",
    "Le projet privilégie la détermination singulière sur la généralité abstraite. Il reste à établir comment l’entendement fini peut effectivement parvenir à ces déterminations."
  ],
  [
    "Ordonner les idées par les causes",
    "Le principe recherché doit permettre de reconstruire les liens de la Nature en pensée. La méthode demande de suivre les êtres réels et leurs relations plutôt que d’intercaler une généralité indéterminée."
  ],
  [
    "Deux séries à distinguer",
    "L’enchaînement des existences changeantes et celui des choses fixes et éternelles ne sont pas identiques. Une connaissance exhaustive des circonstances temporelles de chaque individu dépasse la puissance humaine."
  ],
  [
    "Le statut des choses fixes",
    "Ces réalités et les lois qui leur sont liées rendent les essences changeantes intelligibles. Elles ont une portée analogue à celle des universaux sans être de simples genres abstraits ; leur identification précise exige une confrontation avec le système ultérieur."
  ],
  [
    "L’ordre du singulier reste problématique",
    "Ni la simultanéité des choses éternelles ni la succession contingente pour nous des événements ne fournit immédiatement un ordre de recherche des singuliers. Il faut donc des secours supplémentaires."
  ],
  [
    "Le retour de l’expérience",
    "Le traité annonce un usage réglé des sens et des expériences pour déterminer l’objet et les lois de sa production. Ce programme empêche d’opposer simplement rationalité et expérience ; son déploiement est expressément reporté."
  ],
  [
    "Reprendre la règle de vérité",
    "Le développement légitime d’une pensée doit rendre possible l’examen de ses conséquences et révéler une confusion éventuelle. Il ne s’agit pas de remplacer le contenu causal par un critère externe de cohérence formelle."
  ],
  [
    "La réflexivité comme fondement",
    "La connaissance de l’entendement, de ses propriétés et du vrai doit orienter la recherche de la première réalité. Le problème de méthode devient celui de la connaissance de l’instrument lui-même."
  ],
  [
    "Une définition nécessaire",
    "La deuxième partie exige que les propriétés de l’entendement se déduisent de sa définition. Le traité applique à son propre instrument l’exigence génétique formulée précédemment."
  ],
  [
    "Une nouvelle difficulté réflexive",
    "Trouver une définition requiert de connaître les capacités de l’entendement ; pourtant elles doivent être déduites de sa définition. Spinoza propose de partir des propriétés distinctement connues, sans prétendre avoir déjà dénoué la difficulté."
  ],
  [
    "Huit propriétés à examiner",
    "Certitude ; idées formées absolument ou dérivées ; infinité des premières et détermination des secondes ; priorité des idées positives ; perspective de l’éternité ; nécessité interne de l’idée claire ; pluralité de constructions ; perfection de l’idée selon l’objet. Voir l’atelier qui les distingue."
  ],
  [
    "Ce que le traité laisse de côté",
    "Amour et joie sont rapportés à la pensée, mais leur traitement est ajourné car ils présupposent la perception. Ne pas conclure de cette décision d’exposition qu’ils sont insignifiants dans le projet existentiel."
  ],
  [
    "La définition non obtenue",
    "Le défaut qui caractérise le faux et le fictif ne peut servir à définir positivement l’entendement. Le principe commun d’où les huit propriétés découleraient reste recherché : la suite manque. La carte ne doit pas donner une réponse que le texte n’a pas donnée."
  ]
];
  const spinozaTIESecondLabs=[
  [
    "Une vérité sans réalisation (§§69–73)",
    "Comparer le plan intelligible d’un instrument, une affirmation vraie par hasard et la construction géométrique de la sphère. Les deux premiers cas dissocient existence et connaissance ; le troisième montre le rôle des dépendances internes. L’enjeu n’est pas de dire que le réel dépend de notre pensée, mais de comprendre en quel sens une pensée s’explique par sa propre nature. Le passage à l’entendement fini au §73 ouvre un problème ontologique, et non une simple théorie de la vérification."
  ],
  [
    "La méthode et l’expérience (§§99–105)",
    "La connaissance des lois éternelles ne suffit pas à sélectionner l’individu dont il faut expliquer l’existence. L’expérience doit contribuer à cette détermination, et non remplacer l’explication par une répétition d’observations. Le texte annonce les règles de ce travail, sans les donner. La tension entre connaissance des essences, ordre causal et recherche des cas singuliers est donc à conserver."
  ],
  [
    "Le problème final (§§106–110)",
    "La règle de la définition génétique exige de déduire les propriétés de l’entendement de son essence. Or la méthode de recherche de cette essence présuppose déjà certaines de ces propriétés. Spinoza distingue la connaissance effective des propriétés de la connaissance de leur principe commun. C’est cette dernière que le manuscrit n’achève pas."
  ]
];
  const spinozaTIEProperties=[
  [
    "I",
    "Certitude",
    "La pensée vraie comporte la connaissance de son accord avec ce qu’elle pense ; distinguer cette thèse de la confiance psychologique."
  ],
  [
    "II",
    "Origine des idées",
    "Certaines idées sont formées absolument, d’autres en supposant une idée préalable (quantité et mouvement)."
  ],
  [
    "III",
    "Infinité et détermination",
    "Les constructions dérivées déterminent la quantité ; elles ne constituent pas sa compréhension première."
  ],
  [
    "IV",
    "Priorité du positif",
    "La détermination positive précède la négation intellectuelle ; ne pas confondre ce point avec la forme grammaticale."
  ],
  [
    "V",
    "Éternité",
    "L’intellection ne se règle pas sur la durée, le nombre et la quantité déterminés de l’image."
  ],
  [
    "VI",
    "Nécessité interne",
    "Les idées claires suivent de la nature de l’entendement ; les confuses peuvent s’imposer indépendamment de notre activité."
  ],
  [
    "VII",
    "Pluralité des constructions",
    "L’ellipse peut recevoir plusieurs constructions intelligibles ; distinguer pluralité de procédés et arbitraire de l’affirmation."
  ],
  [
    "VIII",
    "Perfection",
    "Le texte rapporte la perfection de l’idée à celle de ce qu’elle exprime, avec une comparaison architecturale à examiner."
  ]
];
  const spinozaTIENotes=[
  [
    1,
    "L’argent comme moyen ou fin",
    "Il faut distinguer le bien matériel de la fonction que lui donne le désir. Deux acquisitions identiques peuvent être évaluées différemment selon la fin poursuivie ; le prologue n’est donc pas une condamnation morale de l’argent."
  ],
  [
    2,
    "La démonstration différée",
    "L’argument sur le danger des biens ordinaires demande une justification plus précise. Le récit initial fournit un problème et une direction, non toutes les preuves de l’éthique future."
  ],
  [
    3,
    "L’union à la Nature",
    "Le bien suprême dépend d’une connaissance dont l’explication est reportée. Ne pas remplacer cette union par un sentiment mystique de fusion : son statut philosophique reste à établir."
  ],
  [
    4,
    "Inventaire et ordre",
    "Énumérer les disciplines nécessaires au projet ne suffit pas à démontrer leur ordre de dépendance. Distinguer une liste de moyens pratiques et l’architecture d’une science."
  ],
  [
    5,
    "Finalité commune des sciences",
    "L’unité recherchée est ici celle de leur orientation vers la perfection humaine. Ce programme pratique ne constitue pas encore une déduction des sciences depuis un principe unique."
  ],
  [
    6,
    "Inférence et essence",
    "Une inférence peut établir une cause indéterminée ou une propriété plus précise sans donner ce qu’est la cause. Si une trace permet d’inférer un passage, elle ne suffit pas à comprendre la nature de ce qui l’a produite. Exemple Atlas ; le problème est celui du troisième mode."
  ],
  [
    7,
    "L’union de l’âme et du corps",
    "Spinoza met à l’épreuve son propre exemple : le fait d’éprouver une sensation ne livre pas à lui seul l’essence de son rapport au corps. L’Éthique II reconstruira le problème sur un autre terrain."
  ],
  [
    8,
    "Le piège d’une inférence correcte",
    "Le passage d’une conclusion justifiée à une image familière peut ajouter clandestinement des déterminations. On peut savoir que quelque chose existe sans pouvoir le représenter adéquatement. Les mots facilitent cette substitution."
  ],
  [
    9,
    "L’expérience à reprendre",
    "Le rejet de l’expérience vague n’est pas le rejet de toute expérience. Le traité annonce une discussion méthodique qui reste en partie programmatique (§§102–103)."
  ],
  [
    10,
    "La puissance native",
    "Le problème est la source de l’activité intellectuelle, non l’affirmation que l’individu se serait créé lui-même. Appuhn signale une négation rétablie dans sa leçon du texte. La détermination naturelle de cette puissance reste à expliquer."
  ],
  [
    11,
    "Les opérations intellectuelles",
    "Le modèle de l’outil montre une capacité qui se développe par son exercice. Spinoza réserve l’explication de la nature de ces opérations : analogie opératoire et théorie de la pensée ne sont pas identiques."
  ],
  [
    12,
    "La méthode en acte",
    "La méthode ne doit pas seulement être décrite ; le raisonnement qui l’expose doit aussi en montrer l’usage. Ce n’est pas un cercle vicieux si une connaissance effective précède sa réflexion."
  ],
  [
    13,
    "Idée, affirmation, volonté",
    "La genèse de la première idée et le statut de la volonté sont reportés à l’étude de la Nature. L’Éthique II, 48–49 permet de reprendre cette annonce : il n’y a pas de volonté absolue distincte des volitions singulières, ni d’affirmation surajoutée à l’idée comme faculté indépendante."
  ],
  [
    14,
    "Chercher dans l’ordre",
    "Expliquer la règle de recherche et expliquer comment cette recherche se produit dans l’esprit sont deux tâches. La seconde réclame la philosophie de la Nature annoncée par le traité."
  ],
  [
    15,
    "Le rapport causal",
    "La relation envisagée entre les choses est une relation de production ; la simple proximité ne suffit pas. Le passage prépare le raccord avec Éthique II, 7, sans tenir lieu de démonstration de cette proposition."
  ],
  [
    16,
    "Certitude en exercice",
    "La note invite à considérer la certitude déjà présente dans l’activité de connaissance. Cela ne confère pas à toute assurance subjective le statut d’une idée vraie."
  ],
  [
    17,
    "Hypothèse et affirmation d’existence",
    "Une construction explicative peut être intelligible sans établir que son objet existe de cette manière. L’attribution d’un mécanisme déterminé au ciel exige davantage que la possibilité de le concevoir."
  ],
  [
    18,
    "Exemple et démonstration",
    "L’exemple sert à rendre une relation intelligible ; il ne remplace pas automatiquement une preuve. La note présuppose une vérité dont la compréhension permet de saisir la nécessité."
  ],
  [
    19,
    "Le nom de Dieu",
    "Employer un nom ne garantit pas la possession de son concept. Le lecteur doit distinguer désaccord verbal, représentation confuse et connaissance de l’objet."
  ],
  [
    20,
    "Vérité éternelle et fait daté",
    "Un événement peut être nécessaire dans son ordre causal sans que son énoncé soit une vérité éternelle au sens de la note. Ne pas confondre nécessité de la production et vérité indépendante de la durée."
  ],
  [
    21,
    "La composition imaginative",
    "L’arbre parlant mobilise des éléments mémorisés ; l’exemple sert à expliquer l’association confuse. La thèse vise la fictio au sens technique du traité, et non une condamnation de toute invention artistique."
  ],
  [
    22,
    "Pluralité des hypothèses",
    "La même apparence peut être expliquée par plusieurs mécanismes concevables. Une hypothèse cohérente ne constitue pas à elle seule une connaissance de la cause effectivement à l’œuvre."
  ],
  [
    23,
    "Le mot et la chose",
    "Un mot associé à une image corporelle peut donner l’illusion que l’objet a été conçu. L’enjeu est de distinguer la réunion associative de signes et la compréhension de leurs rapports."
  ],
  [
    24,
    "Pourquoi déduire les conséquences",
    "Spinoza répond à l’objection selon laquelle son argument reposerait seulement sur un constat. Il invoque la stabilité des lois naturelles et la production intellectuelle des effets de ce qui est conçu. Cette prémisse ontologique n’est pas une simple technique de vérification logique."
  ],
  [
    25,
    "Rêve, fiction et erreur",
    "La différence tient au rapport entre les images et les autres perceptions disponibles, non à la seule vivacité des images. L’exemple du rêve rend sensible ce problème ; il ne fournit pas une théorie clinique contemporaine."
  ],
  [
    26,
    "Attribut et propriété",
    "Les caractères d’un être ne constituent pas nécessairement les attributs qui en expriment l’essence. Le lecteur retrouvera une définition explicite de l’attribut dans Éthique I, déf. 4."
  ],
  [
    27,
    "La limite de la construction intellectuelle",
    "Spinoza refuse qu’une connaissance vraie puisse excéder absolument la puissance de production de la Nature. L’argument engage la relation de la pensée au réel ; il ne signifie pas que tout ce qu’on peut imaginer existe."
  ],
  [
    28,
    "Savoir que les sens trompent",
    "Reconnaître une illusion et comprendre pourquoi elle se produit sont deux choses. Le doute peut apparaître entre ces deux moments. Appuhn indique que la note est intégrée au corps du texte dans la traduction néerlandaise."
  ],
  [
    30,
    "Temps et mémoire",
    "Le souvenir situe une perception dans la durée ; l’intellection ne se définit pas par cette localisation temporelle. La note ne suffit pas à établir une doctrine de l’éternité de l’esprit."
  ],
  [
    31,
    "La transition méthodique",
    "La distinction entre imagination et entendement devient un instrument pour sélectionner les idées dont la seconde partie doit organiser la recherche. Il ne s’agit pas de supprimer les images de l’existence."
  ],
  [
    32,
    "L’effet et la première cause",
    "Comprendre un effet accroît la connaissance de sa cause. Reste à établir comment une connaissance des choses finies s’articule à celle de Dieu sans supprimer les médiations causales."
  ]
];
  const spinozaTIEConcordance=[
  [
    "§§1–5",
    "(1)",
    "Début du prologue et dépendance de l’honneur"
  ],
  [
    "§§30–32",
    "(26)",
    "Régression des méthodes et production des instruments"
  ],
  [
    "§§33–38",
    "(27)–(28)",
    "Idée, certitude et réflexion ; le changement de repère intervient au sein de ce mouvement"
  ],
  [
    "§§50–51",
    "(33)",
    "Annonce et délimitation de la distinction des perceptions"
  ],
  [
    "§§63–65",
    "(39)",
    "Analyse du composé et bilan de la fiction ; ce repère commence avant §63"
  ],
  [
    "§§66–67",
    "(40)",
    "Assentiment et correction de l’erreur ; le repère (40) se poursuit au-delà"
  ],
  [
    "§§77–80",
    "(43)",
    "Genèse du doute"
  ],
  [
    "§§91–94",
    "(49)–(50)",
    "But de la seconde partie et recherche des définitions"
  ],
  [
    "§§95–98",
    "(51)–(56)",
    "Propriété, essence et conditions des définitions"
  ],
  [
    "§108",
    "(62)–(70)",
    "Présentation et huit propriétés de l’entendement"
  ],
  [
    "§§109–110",
    "(71)",
    "Limites et principe commun recherché"
  ]
];
  function spinozaTIENotesPanel(){
    const groups=[[1,5,'La fin et les moyens'],[6,16,'Connaissance et méthode'],[17,25,'Fiction et erreur'],[26,32,'Doute, mémoire et suite de la méthode']];
    const source='https://fr.wikisource.org/wiki/Traité_de_la_réforme_de_l’entendement_(trad._Appuhn)';
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Concordance partielle des éditions"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>Repères de passage, non concordance intégrale</caption><thead><tr><th scope="col">Numéros Atlas</th><th scope="col">Appuhn 1907</th><th scope="col">Repère textuel</th></tr></thead><tbody>'+spinozaTIEConcordance.map(([a,b,d])=>'<tr data-a1-spinoza-tie-concordance><th scope="row">'+safe(a)+'</th><td>'+safe(b)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-tie-notes><h4>Approfondir · les notes du traité</h4><p>31 commentaires Atlas sur les notes attribuées à Spinoza dans la transcription Appuhn 1907 (nos 1–28 et 30–32). Les commentaires sont des reconstructions, pas des citations. La numérotation désigne ici les notes de cette édition, non les 110 paragraphes du parcours. Les interventions du traducteur sont distinguées ci-dessous. <a href="'+source+'" target="_blank" rel="noopener noreferrer">Lire les notes dans l’édition de référence</a>.</p>'+groups.map(([a,b,t])=>'<details class="a1kant-extra" data-a1-spinoza-tie-note-group><summary>'+safe(t)+' · notes '+a+'–'+b+'</summary><div class="bodytext">'+spinozaTIENotes.filter(([n])=>n>=a&&n<=b).map(([n,t,d])=>'<div data-a1-spinoza-tie-author-note="'+n+'"><p><b>Note '+n+' · '+safe(t)+'</b></p><p>'+safe(d)+'</p></div>').join('')+'</div></details>').join('')+'<details class="a1kant-extra" data-a1-spinoza-tie-editorial-note="29"><summary>Note 29 · intervention d’Appuhn</summary><p class="bodytext">Au passage sur le Dieu trompeur, Appuhn indique qu’il restitue le mot latin Dei sur la foi de la traduction néerlandaise. Cette note numérotée est bien une intervention éditoriale dans la transcription consultée : ne pas l’attribuer à Spinoza. Les autres notes du traducteur, repérées N ou par astérisque, demandent une étude propre. Cette distinction ne garantit pas encore la concordance avec toutes les éditions.</p></details><details class="a1kant-extra" data-a1-spinoza-tie-text-variant><summary>Un autre problème de texte · Appuhn (60)</summary><div class="bodytext"><p>Dans sa note explicative sur (60), Appuhn discute un passage où le sens de terminari et la présence d’une négation modifient le rôle du principe qui oriente les pensées. Il choisit de lire nequeunt plutôt que queunt et discute la solution alio proposée à partir de la traduction néerlandaise. Il s’agit d’un choix critique argumenté, pas d’une coquille simplement constatée. Ne pas unifier ces leçons sans examen des témoins.</p><p>Problème philosophique : une règle de conséquence valide ne suffit pas à sélectionner le premier objet de la recherche. Les §§104–105 font revenir la connaissance de l’entendement et de ses forces. Le raccord de ces passages reste à collationner.</p></div></details><h4>Se repérer entre les éditions</h4><p>Appuhn annonce 72 paragraphes dans sa notice de 1907, alors que le texte en ligne finit au repère (71). La carte Atlas conserve les 110 repères employés pour ses annotations. Les correspondances ci-dessous sont des repères thématiques contrôlés, parfois inclus dans un repère plus long ; elles ne certifient pas les limites exactes de chaque paragraphe ni l’identité des systèmes Caillois et Bruder.</p>'+table+'</div>';
  }
  function spinozaTIEConfrontationPanel(){
    const entries=[
      ["§65 · Le simple et la fiction","Le latin rem simplicissimam non posse fingi, sed intelligi contient une négation explicite. Appuhn la conserve ; la transcription Saisset en ligne la perd. Aux §§63–65, la fiction suppose une composition confuse, tandis que le simple est conçu entièrement ou pas du tout. Une composition intelligible n’est pas une fiction simplement parce qu’elle est construite. La faute est attestée dans la transcription consultée, sans attribution à Saisset lui-même faute de fac-similé vérifié.","https://www.caute.lautre.net/hyperspinoza/TRE-65"],
      ["§66 · L’assentiment","Le latin haec supponat assensum doit être lu à partir du §64 (sine assensu) et de la suite du §66. Appuhn désigne explicitement l’idée fausse. Le fictif et le faux peuvent mobiliser les mêmes représentations ; ce qui diffère est le rapport de la pensée à ces représentations. L’absence d’une cause permettant de reconnaître l’image comme fictive ne rend pas l’image vraie.","https://www.caute.lautre.net/hyperspinoza/TRE-66"],
      ["TRE §§34–35 et Éthique II, 43 · La vérité et sa connaissance","Dans le traité, connaître une chose ne présuppose pas de connaître déjà l’idée de cette chose. Sinon la justification remonterait indéfiniment. Dans Éthique II, 43, la proposition et son scolie rattachent la certitude à la possession de l’idée vraie ; le scolie renvoie à II, 21 pour l’idée de l’idée. Cela ne transforme pas toute conviction subjective en vérité : la certitude est une dimension positive de la connaissance, pas une simple absence de doute.","https://www.spinozaetnous.org/wiki/%C3%89thique_II"],
      ["TRE §§64–66, Descartes et Éthique II, 48–49 · Le statut de l’affirmation","Dans la quatrième Méditation, Descartes explique l’erreur par le jugement d’une volonté qui dépasse ce que l’entendement conçoit clairement. Dans le traité, Spinoza distingue fiction et erreur par l’assentiment. Mais Éthique II, 48 refuse une faculté absolue de vouloir, et II, 49 montre, par l’exemple du triangle, que l’affirmation appartient à l’idée elle-même. On ne doit donc pas lire rétrospectivement le terme assentiment comme un acte de libre arbitre distinct de la connaissance. Le scolie de II, 49 reprend la différence entre ne pas douter et être certain.","https://fr.wikisource.org/wiki/M%C3%A9ditations_m%C3%A9taphysiques/M%C3%A9ditation_quatri%C3%A8me"]
    ];
    return '<div data-a1-spinoza-tie-confrontation><h4>Confronter · du traité à la démonstration</h4><p>Quatre contrôles ciblés : deux leçons textuelles et deux raccords philosophiques. Ils ne constituent pas une collation complète.</p>'+entries.map(([t,d,u])=>'<details class="a1kant-extra" data-a1-spinoza-tie-confrontation-unit><summary>'+safe(t)+'</summary><div class="bodytext"><p>'+safe(d)+'</p><p><a href="'+u+'" target="_blank" rel="noopener noreferrer">Lire le passage de référence</a></p></div></details>').join('')+'<p><a href="https://spinozaetnous.org/wiki/Tractatus_de_intellectus_emendatione" target="_blank" rel="noopener noreferrer">Texte latin du TRE</a> · <a href="https://www.spinozaetnous.org/wiki/Trait%C3%A9_de_la_r%C3%A9forme_de_l%27entendement" target="_blank" rel="noopener noreferrer">Transcription Saisset</a> · <a href="https://www.spinozaetnous.org/wiki/%C3%89thique_II" target="_blank" rel="noopener noreferrer">Éthique II</a></p></div>';
  }
  function spinozaTIESecond61Panel(){
    const ranges=[[50,51,'Délimitation'],[52,65,'Fiction'],[66,76,'Erreur et vérité'],[77,80,'Doute'],[81,90,'Mémoire et langage'],[91,98,'Définition'],[99,105,'Ordre et expérience'],[106,110,'Entendement et interruption']];
    return '<div data-a1-spinoza-tie-second61><h4>Lecture suivie · §§50–110</h4><p>Annotations éditoriales fondées sur la traduction Saisset (1842) en ligne, numérotation Caillois affichée. Les titres sont reconstruits. Les deux anomalies aux §§65–66 ont été contrôlées sur le latin et Appuhn ; voir le dossier de confrontation ci-dessous. La couverture de tous les numéros n’équivaut pas à une édition critique.</p>'+ranges.map(([a,b,label])=>'<details class="a1kant-extra" data-a1-spinoza-tie-follow-range="'+a+'"><summary>§§ '+a+'–'+b+' · '+safe(label)+'</summary><div class="bodytext">'+spinozaTIESecond61.slice(a-50,b-49).map(([t,d],i)=>'<div data-a1-spinoza-tie-paragraph="'+(a+i)+'"><p><b>§ '+(a+i)+' · '+safe(t)+'</b></p><p>'+safe(d)+'</p></div>').join('')+'</div></details>').join('')+'<h4>Huit propriétés de l’entendement (§108)</h4><div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Huit propriétés de l’entendement"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>Reconstruction du problème final</caption><thead><tr><th scope="col">Repère</th><th scope="col">Propriété</th><th scope="col">Enjeu</th></tr></thead><tbody>'+spinozaTIEProperties.map(([n,t,d])=>'<tr data-a1-spinoza-tie-property><th scope="row">'+safe(n)+'</th><td>'+safe(t)+'</td><td>'+safe(d)+'</td></tr>').join('')+'</tbody></table></div><h4>Ateliers d’argumentation · suite</h4>'+spinozaTIESecondLabs.map(([t,d])=>'<details class="a1kant-extra" data-a1-spinoza-tie-lab><summary>'+safe(t)+'</summary><p class="bodytext">'+safe(d)+'</p></details>').join('')+'<p><b>Travail restant :</b> compléter la concordance des numéros et la collation des notes, étendre la confrontation latine et les raccords démonstratifs à l’Éthique. Le traité reste inachevé et sa lecture ne doit pas effacer ce fait.</p></div>';
  }
  function spinozaTIEFirst49Panel(){
    const ranges=[[1,17,'La fin'],[18,29,'Le moyen'],[30,38,'La certitude et la réflexion'],[39,48,'La méthode et ses objections'],[49,49,'Le programme']];
    return '<div data-a1-spinoza-tie-first49><h4>Lecture suivie · §§1–49</h4><p>Annotations éditoriales distinctes du texte : un repère par paragraphe, regroupé par mouvement. Source : <a href="https://www.spinozaetnous.org/wiki/Trait%C3%A9_de_la_r%C3%A9forme_de_l%27entendement" target="_blank" rel="noopener noreferrer">Saisset (1842), numérotation Caillois affichée</a>, confrontée au <a href="https://hyperspinoza.caute.lautre.net/-Traite-de-la-reforme-de-l-entendement-et-plan-" target="_blank" rel="noopener noreferrer">plan Bruder / Appuhn 1929</a>. Les titres et commentaires sont des reconstructions Atlas, non des traductions. L’équivalence détaillée des deux systèmes de numérotation reste à contrôler.</p>'+ranges.map(([a,b,label])=>'<details class="a1kant-extra" data-a1-spinoza-tie-follow-range="'+a+'"><summary>§§ '+a+'–'+b+' · '+safe(label)+'</summary><div class="bodytext">'+spinozaTIEFirst49.slice(a-1,b).map(([t,d],i)=>'<div data-a1-spinoza-tie-paragraph="'+(a+i)+'"><p><b>§ '+(a+i)+' · '+safe(t)+'</b></p><p>'+safe(d)+'</p></div>').join('')+'</div></details>').join('')+'<h4>Ateliers d’argumentation</h4>'+spinozaTIEArgumentLabs.map(([t,d])=>'<details class="a1kant-extra" data-a1-spinoza-tie-lab><summary>'+safe(t)+'</summary><p class="bodytext">'+safe(d)+'</p></details>').join('')+'<p>La lecture suivie se poursuit ci-dessous ; la carte en douze mouvements reste disponible plus haut.</p></div>';
  }
  function spinozaTIEDeepPanel(){
    const table='<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Carte du traité par séquences"><table class="a1matrix-table a1matrix-standard a1matrix-cols-3"><caption>Carte de l’argumentation (numérotation Bruder)</caption><thead><tr><th scope="col">Passages</th><th scope="col">Problème</th><th scope="col">Transition</th></tr></thead><tbody>'+spinozaTIEDeep.map(([a,b,title,q,p,d,g,next],i)=>'<tr><th scope="row">§§ '+a+'–'+b+'</th><td>'+safe(title)+'</td><td>'+safe(next)+'</td></tr>').join('')+'</tbody></table></div>';
    return '<div data-a1-spinoza-tie-deep><h4>Approfondir · l’argumentation du traité</h4><p>Le parcours introductif en six moments reste une entrée. La carte suivante couvre les 110 paragraphes selon la numérotation Bruder ; les regroupements et intitulés sont éditoriaux. La traduction Appuhn 1907 emploie une autre numérotation (72 paragraphes). Les passages ont été consultés par séquences ; ce n’est pas encore une concordance paragraphe par paragraphe ni une étude de la traduction Pautrat.</p><p><a href="https://fr.wikisource.org/wiki/Traité_de_la_réforme_de_l’entendement_(trad._Appuhn)" target="_blank" rel="noopener noreferrer">Appuhn 1907 · texte</a> · <a href="https://hyperspinoza.caute.lautre.net/-Traite-de-la-reforme-de-l-entendement-et-plan-" target="_blank" rel="noopener noreferrer">Hyper-Spinoza · plan et numérotation Bruder (Appuhn 1929)</a></p>'+table+spinozaTIEDeep.map(([a,b,title,q,p,d,g,next])=>'<details class="a1kant-extra" data-a1-spinoza-tie-deep-unit="'+a+'"><summary>§§ '+a+'–'+b+' · '+safe(title)+'</summary><div class="bodytext"><p><b>Problème :</b> '+safe(q)+'</p><p><b>Comprendre :</b> '+safe(p)+'</p><p><b>Reconstruire :</b> '+safe(d)+'</p><p><b>Distinction et limite :</b> '+safe(g)+'</p><p><b>Pourquoi la suite :</b> '+safe(next)+'</p></div></details>').join('')+'<h4>Distinctions à maîtriser</h4><dl>'+spinozaTIEDistinctions.map(([t,d])=>'<dt><b>'+safe(t)+'</b></dt><dd data-a1-spinoza-tie-distinction>'+safe(d)+'</dd>').join('')+'</dl><h4>Éprouver les arguments</h4>'+spinozaTIECases.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-tie-case><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<h4>Chantiers encore ouverts</h4><p>Concordance intégrale des repères ; collation des notes d’auteur et des notes critiques ; étude latine des termes intellectus, perceptio, fictio, essentia formalis/objectiva ; élargissement de la confrontation à Descartes et à l’Éthique II. Distinguer texte, commentaire et raccord Atlas. Ne pas rabattre le traité sur l’optimisation de soi ni remplir ses lacunes à sa place.</p></div>';
  }

  function spinozaTIEPanel(){
    return '<div data-a1-spinoza-tie><h4>Découvrir · pourquoi réformer l’entendement ?</h4><p>Le point de départ n’est pas une définition abstraite de Dieu. C’est une enquête sur la vie que nous cherchons à mener, qui oblige à interroger notre manière de connaître.</p><h4>Assimiler · six mouvements éditoriaux</h4><p>Carte provisoire fondée sur des passages repérés dans la traduction Appuhn de 1907. Les exemples de lecture sont des constructions Atlas, sauf mention explicite. Ce ne sont pas des divisions de l’auteur.</p><ol>'+spinozaTIE.map(r=>'<li data-a1-spinoza-tie-movement><p><b>'+safe(r[0])+'</b> · '+safe(r[1])+'</p><p>'+safe(r[2])+'</p><p><i>Pour comprendre : </i>'+safe(r[3])+'</p></li>').join('')+'</ol><h4>Vérifier ma compréhension</h4>'+spinozaTIEQuiz.map(([q,a])=>'<details class="a1kant-question" data-a1-spinoza-tie-quiz><summary>'+safe(q)+'</summary><p>'+safe(a)+'</p></details>').join('')+'<p><b>Approfondir.</b> Le texte est inachevé ; les 110 paragraphes sont annotés dans les parcours suivants. Ne pas prendre cette couverture pour une collation critique intégrale.</p>'+spinozaTIEDeepPanel()+spinozaTIEFirst49Panel()+spinozaTIESecond61Panel()+spinozaTIEConfrontationPanel()+spinozaTIENotesPanel()+'</div>';
  }
  const spinozaCrosswalk=[
  [
    "Immanence",
    "I.15 / I.18 / I.29 sc.",
    "Tout ce qui existe est en Dieu ; Dieu est cause immanente des choses. Les modes suivent nécessairement de sa nature.",
    "L’expression et l’univocité deviennent chez Deleuze des opérateurs d’interprétation : ne pas les présenter comme des définitions littérales de l’Éthique.",
    "Expression, ch. X–XI ; Philosophie pratique, VI"
  ],
  [
    "Mode fini",
    "I.D5 / I.28 / II.13 et physique",
    "Une modification est en autre chose et se conçoit par cette autre chose ; une chose finie dépend d’autres causes finies. Le corps individuel se conserve selon une certaine organisation.",
    "La distinction entre essence intensive, rapport et parties extensives est la reconstruction deleuzienne, et non une définition tripartite explicitement donnée par Spinoza.",
    "Expression, ch. XII–XIV"
  ],
  [
    "Parallélisme",
    "II.7 et sc. / III.2",
    "L’ordre et la connexion des idées sont les mêmes que l’ordre et la connexion des choses. Un mode et son idée sont une même chose exprimée sous deux attributs.",
    "Le mot parallélisme et la distinction de ses trois identités relèvent de la lecture de Deleuze ; aucun commandement causal de l’esprit sur le corps.",
    "Expression, ch. VI–VII"
  ],
  [
    "Puissance",
    "I.34 / III.7 / IV.D8",
    "La puissance de Dieu est son essence ; l’effort par lequel une chose persévère est son essence actuelle ; la vertu humaine est définie par sa puissance propre.",
    "Ne pas confondre l’essence intensive dans la lecture deleuzienne avec les variations de l’existence effective, ni puissance et domination.",
    "Expression, ch. V, XII–XVI"
  ],
  [
    "Conatus",
    "III.6–9 / III.DA1",
    "Toute chose s’efforce de persévérer dans son être ; cet effort est son essence actuelle. Chez l’humain, le désir exprime cette essence selon une disposition donnée.",
    "Il ne s’agit pas d’un instinct psychologique autonome, d’un manque ou d’une décision libre.",
    "Expression, ch. XIV ; Philosophie pratique, Index"
  ],
  [
    "Désir",
    "III.9 sc. / III.DA1 / IV.61",
    "L’essence humaine en tant que conçue comme déterminée à agir par une affection donnée. La définition comprend les appétits conscients et non conscients.",
    "Distinguer ce désir du désir-production et des machines désirantes de Deleuze et Guattari ; le rapprochement n’efface pas leur déplacement.",
    "Philosophie pratique, Index ; L’Anti-Œdipe (prolongement distinct)"
  ],
  [
    "Affection",
    "II.16 / III.D3",
    "Une modification du corps et l’idée de cette modification ; l’affection exprime à la fois la constitution du corps affecté et celle du corps extérieur.",
    "Chez Deleuze, affectio/affectus deviennent une distinction systématique ; vérifier chaque usage local du latin avant d’étendre cette opposition à tout Spinoza.",
    "Expression, ch. XIV ; Philosophie pratique, Index"
  ],
  [
    "Affect",
    "III.D3 / III.11 sc. / III.DA2–3",
    "Affection du corps augmentant, diminuant, aidant ou contrariant sa puissance d’agir, et idée de cette affection. Joie et tristesse désignent des transitions.",
    "Les affects actifs existent : ne pas réduire l’affect à l’émotion consciente ni toute affection corporelle à une variation de puissance.",
    "Expression, ch. XIV–XVII ; Philosophie pratique, Index"
  ],
  [
    "Passion / action",
    "III.D1–3 / III.1 / III.58–59",
    "Nous agissons lorsque nous sommes cause adéquate de ce qui arrive ; nous pâtissons lorsque nous n’en sommes que cause partielle.",
    "Le contraste actif/réactif de Nietzsche n’est pas équivalent terme à terme à action/passion chez Spinoza.",
    "Expression, ch. XIV–XVI"
  ],
  [
    "Joie / tristesse",
    "III.11 sc. / IV.41–43",
    "Passages à une perfection plus grande ou moindre. La joie est directement favorable, mais un plaisir local peut avoir des effets nuisibles sur l’ensemble du corps.",
    "Joie ≠ activité ; une joie passive n’est pas encore une idée adéquate. Une passion triste peut indirectement limiter un excès.",
    "Expression, ch. XV–XVII ; Philosophie pratique, II"
  ],
  [
    "Bon / mauvais",
    "IV préface / IV.D1–2 / IV.26–27",
    "Le bien est ce que nous savons certainement être utile ; le mal ce qui empêche la possession d’un bien. La préface maintient un modèle de nature humaine.",
    "L’opposition deleuzienne entre bon/mauvais et Bien/Mal ne doit pas effacer ce modèle ni les difficultés de l’évaluation rationnelle.",
    "Philosophie pratique, II"
  ],
  [
    "Notion commune",
    "II.37–40 / IV.35",
    "Ce qui est commun et se trouve également dans la partie et le tout est conçu adéquatement. Les propriétés communes aux corps permettent une connaissance rationnelle.",
    "La pédagogie deleuzienne des rencontres joyeuses et de la formation des notions communes est une reconstruction pratique, non une condition chronologique universelle.",
    "Expression, ch. XVII–XVIII"
  ],
  [
    "Genres de connaissance",
    "II.40 sc.2 / V.28",
    "L’imagination procède notamment des expériences singulières et des signes ; la raison des notions communes ; la science intuitive de la connaissance adéquate des attributs vers les essences singulières.",
    "Ne pas hiérarchiser des personnes ni confondre la science intuitive avec une intuition psychologique. Les trois genres ne constituent pas une chronologie obligatoire.",
    "Expression, ch. XVII–XIX"
  ],
  [
    "Troisième genre",
    "II.40 sc.2 / V.24–32",
    "La science intuitive connaît adéquatement l’essence des choses singulières à partir de la connaissance des attributs de Dieu. Son désir peut naître du deuxième genre.",
    "L’intuition bergsonienne est une autre méthode ; le mot intuition n’établit pas à lui seul une identité doctrinale.",
    "Expression, ch. XIX"
  ],
  [
    "Éternité",
    "I.D8 / V.21–23 / V.29–31",
    "L’éternité est l’existence conçue comme conséquence nécessaire de la définition d’une chose éternelle. La mémoire dépend de la durée du corps ; quelque chose de l’esprit est éternel.",
    "Ni durée illimitée ni survie biographique. L’essence intensive relève de la reconstruction de Deleuze ; la singularité éternelle reste à examiner.",
    "Expression, ch. XIX"
  ],
  [
    "Béatitude",
    "V.33 sc. / V.36 / V.41–42",
    "L’amour intellectuel de Dieu est éternel ; la béatitude est la vertu elle-même et non sa récompense. L’éthique rationnelle ne présuppose pas de croyance à l’éternité.",
    "Distinguer la perfection éternelle de la transition ordinaire de joie et ne pas convertir la béatitude en promesse de bien-être.",
    "Expression, ch. XIX ; Philosophie pratique, Index"
  ],
  [
    "Pouvoir d’être affecté",
    "II.14 / IV.38–39 / V.39",
    "L’utile accroît la capacité du corps à affecter et être affecté de multiples manières, tout en préservant son organisation.",
    "Le pouvoir d’être affecté devient un opérateur éthologique chez Deleuze ; l’accroissement des aptitudes n’équivaut ni à la quantité de sensations ni à la domination.",
    "Expression, ch. XIV ; Philosophie pratique, VI"
  ],
  [
    "Éthologie",
    "II.14 ; IV.38–39 ; V.39",
    "L’évaluation des rencontres porte sur les aptitudes corporelles et leur conservation.",
    "Le terme éthologie appartient à la reconstruction de Deleuze : il cartographie les rapports et les capacités affectives. Ne pas le présenter comme un terme technique de l’Éthique.",
    "Philosophie pratique, VI ; Mille Plateaux, 1730."
  ]
];
  const spinozaCrossPages={
  "route-being-immanence": [
    "Ontologie : de l’immanence spinoziste à l’univocité deleuzienne",
    "I.15 / I.18 / I.28–29",
    "Spinoza déduit la causalité immanente et la nécessité des modes ; Deleuze construit une histoire de l’univocité qui le relie à Scot et Nietzsche. L’univocité n’est pas une définition numérotée de l’Éthique.",
    "Expression, ch. X–XI ; Différence et répétition"
  ],
  "route-subject": [
    "Individu et sujet : ne pas confondre les genèses",
    "II.11–13 / III.7–9",
    "L’esprit est l’idée d’un corps singulier et le conatus son essence actuelle. La genèse humienne du sujet et le préindividuel de Simondon posent d’autres problèmes ; le rapprochement concerne la critique du sujet souverain, non une identité.",
    "Expression, ch. XII–XIV"
  ],
  "route-image-thought": [
    "Vérité et transformation de la pensée",
    "II.35 / II.40 / IV.14 / V.3",
    "L’adéquation et les notions communes expliquent l’activité rationnelle ; la vérité seule ne détruit pas une passion. Chez Deleuze la rencontre qui force à penser met aussi en question l’image dogmatique de la pensée. Ne pas réduire ce déplacement à la seule connaissance adéquate.",
    "Expression, ch. VIII–IX, XVII ; Différence et répétition, III"
  ],
  "route-time": [
    "Durée et éternité : une différence de problème",
    "I.D8 / II.D5 / V.21–23 / V.29",
    "L’éternité spinoziste ne prolonge pas la durée. Les synthèses du temps, l’Aiôn et la durée bergsonienne sont d’autres constructions. Ne pas rabattre leurs problèmes sur le même hors-temps.",
    "Expression, ch. XIX ; Différence et répétition, II"
  ],
  "route-law": [
    "Droit, puissance et institutions",
    "IV.37 sc.2 / IV.72–73 ; TTP XVI–XX",
    "L’accord rationnel n’efface pas les conflits passionnels : une cité doit instituer des règles communes. Le droit naturel comme puissance et le droit civil sont distincts ; la jurisprudence deleuzienne ne se déduit pas directement de Spinoza.",
    "TTP, XVI–XX ; TP II.13–23, III.8–9, V.1–5 ; voir le raccord politique ci-dessous"
  ],
  "interlude-emp-rat": [
    "Spinoza et Hume : deux problèmes de relation",
    "I.28 / II.16 / II.37–40 / IV.35",
    "Spinoza pense les modes, l’ordre nécessaire et les notions communes ; Hume interroge la constitution du sujet à partir de relations extérieures et de principes associatifs. Les deux approches contestent une souveraineté abstraite du sujet sans partager une même théorie de la connaissance.",
    "Expression ; Empirisme et subjectivité"
  ],
  "interlude-prag": [
    "La coopération : accord rationnel et alliance expérimentale",
    "IV.35–37 / IV.73",
    "Le bien de la connaissance est non exclusif chez Spinoza ; le pragmatisme et les alliances deleuziennes posent le problème de la construction de relations nouvelles. Une communauté peut être utile sans que toute relation soit un accord rationnel.",
    "Philosophie pratique, VI ; textes pragmatistes : rapprochement à approfondir"
  ],
  "route-difference": [
    "Différence et puissance",
    "I.10 sc. ; III.57",
    "La distinction réelle des attributs et la singularité des affects soutiennent des problèmes de différence sans constituer la théorie deleuzienne de la différence en elle-même.",
    "Expression, chap. I–IV ; Différence et répétition"
  ],
  "work-mp": [
    "De l’Éthique à l’éthologie",
    "II.13–14 ; IV.38–39 ; V.39",
    "La diversité des aptitudes corporelles et leur organisation constituent des problèmes spinozistes ; le concept d’agencement déplace ces critères vers des ensembles hétérogènes. Longitude et latitude relèvent du commentaire et du déplacement deleuzien.",
    "Philosophie pratique, VI ; Mille Plateaux, 1730"
  ],
  "work-ao": [
    "Désir et servitude",
    "TTP, préface ; III.27/31–34 ; IV.37",
    "L’imitation affective et la vie commune permettent de poser la question de la servitude ; la production désirante et l’investissement social inconscient constituent des déplacements de Deleuze et Guattari.",
    "L’Anti-Œdipe, I ; TTP, préface"
  ],
  "transversal-anti-judgment": [
    "Évaluer sans tribunal transcendant",
    "IV préface ; IV.38–44",
    "L’utile rationnel et le plaisir local ne se confondent pas. Le modèle humain conservé par Spinoza ne se confond pas avec les critères de création deleuziens.",
    "Philosophie pratique, II ; Critique et clinique"
  ]
};
  function spinozaCrossPanel(page){
    const jump=(p,label)=>'<button class="a1matrix-jump" type="button" onclick="go(\''+safe(p)+'\')">'+safe(label)+'</button>';
    const links='<div class="a1matrix-links">'+jump('author-spinoza','Spinoza · textes originaux')+jump('work-spinoza','Deleuze · deux commentaires')+jump('glossary','Glossaire')+'</div>';
    if(spinozaCrossPages[page]){
      const [t,ref,ex,source]=spinozaCrossPages[page];
      return '<section class="section-card" data-a1-spinoza-cross-page="'+safe(page)+'"><h3>Raccord Spinoza · '+safe(t)+'</h3><div class="bodytext"><p><b>Textes :</b> '+safe(ref)+'</p><p>'+safe(ex)+'</p><p><b>Repères de confrontation :</b> '+safe(source)+'</p>'+links+'</div></section>';
    }
    const rows=spinozaCrosswalk.map(([name,ref,orig,dist,del])=>'<details class="a1kant-extra" data-a1-spinoza-cross-term="'+safe(name)+'"><summary>'+safe(name)+' · '+safe(ref)+'</summary><div class="bodytext"><p><b>Spinoza :</b> '+safe(orig)+'</p><p><b>Vigilance :</b> '+safe(dist)+'</p><p><b>Deleuze · repères :</b> '+safe(del)+'</p>'+jump('glossary/'+encodeURIComponent(name),'Consulter la notion')+'</div></details>').join('');
    return '<section class="section-card" data-a1-spinoza-cross-panel><h3>Confronter · le texte de Spinoza et sa lecture par Deleuze</h3><p class="bodytext">Dix-huit repères de confrontation : les références aux propositions identifient le texte de Spinoza ; les chapitres de Deleuze orientent la relecture. Ce tableau est un raccord éditorial à partir des dossiers existants, pas une nouvelle collation exhaustive des commentaires.</p>'+rows+'<h4>Circuler dans Atlas 1</h4><div class="a1matrix-links">'+Object.entries(spinozaCrossPages).map(([p,v])=>jump(p,v[0])).join('')+'</div>'+links+'</section>';
  }
  function installSpinozaOriginalGloss(){
    if(typeof GLOSS==='undefined'||typeof GLOSS_CONTEXT_AUTHORS==='undefined'||typeof addGlossContext!=='function')return;
    const regime='Éthique — Spinoza';
    GLOSS_CONTEXT_AUTHORS[regime]='Spinoza';
    for(const [name,ref,orig,dist] of spinozaCrosswalk){
      if(!GLOSS[name])continue;
      addGlossContext(name,regime,{hook:orig,definition:dist,sources:'Éthique, '+ref+' · reconstruction Atlas, Appuhn 1913'});
    }
    if(typeof AUTHOR_CONCEPTS!=='undefined'&&Array.isArray(AUTHOR_CONCEPTS['author-spinoza'])){
      AUTHOR_CONCEPTS['author-spinoza']=[...new Set([...AUTHOR_CONCEPTS['author-spinoza'],...spinozaCrosswalk.map(r=>r[0])])];
    }
  }
  installSpinozaOriginalGloss();
  const spinozaPoliticalTerms=[
  [
    "Droit naturel",
    "TP II.3–5,8,13–17 ; lettre 50",
    "Capacité effective d'un être, définie par les lois de sa nature ; le droit commun dépend de la puissance composée de la multitude.",
    "Une permission civile ou une justification morale n'est pas la même chose. La nécessité naturelle d'une action ne suffit pas à la rendre bonne."
  ],
  [
    "Droit civil",
    "TP II.18–23 ; III.3–6",
    "Les règles et qualifications obligatoires dans une cité résultent de l'autorité commune. Elles déterminent notamment le mien, le tien et la faute civile.",
    "Le droit civil ne supprime pas les puissances naturelles et son existence ne garantit pas sa rationalité."
  ],
  [
    "Multitude",
    "TP II.13–17 ; III.2,9 ; VII.31",
    "La puissance de personnes dont les relations peuvent former un droit commun et déterminer la puissance de l'État.",
    "La multitude n'est ni une somme arithmétique, ni un sujet unanime, ni nécessairement l'ensemble des titulaires du droit de vote."
  ],
  [
    "Souveraineté",
    "TP II.17 ; III.2,8–9 ; VIII.3–4 ; XI.1",
    "Droit de l'autorité commune, mesuré par la puissance de la multitude qui le rend effectif. La forme du régime détermine qui l'exerce.",
    "L'absolu ne désigne pas une capacité illimitée à imposer une croyance ou à détruire les conditions de l'obéissance."
  ],
  [
    "État",
    "TP II.17 ; III.1–2 ; IV.4–6 ; V.1–5",
    "Organisation de la puissance commune : les institutions permettent une décision et une action publiques relativement stables.",
    "La conservation d'un État et la qualité de sa vie commune ne sont pas synonymes ; ne pas identifier l'État au seul titulaire du pouvoir."
  ],
  [
    "Institution",
    "TP I.6 ; VI.5–8 ; VII.1–2 ; VIII.19–25 ; X.1–2",
    "Agencement de règles, fonctions et rapports effectifs qui soutient des conduites compatibles avec la vie commune, malgré la variabilité des passions.",
    "Cette formulation éditoriale ne constitue pas une définition littérale de Spinoza ; distinguer l'artifice humien et l'agencement deleuzien."
  ],
  [
    "Concorde",
    "TP V.2–5 ; Éthique IV.35–37",
    "Accord pratique permettant une vie commune relativement stable ; la paix ne se réduit pas à l'absence de conflit visible.",
    "La concorde civile peut impliquer des mobiles passionnels ; elle n'est pas identique à l'accord des êtres conduits par la raison."
  ],
  [
    "Liberté",
    "TP II.7,11 ; III.6–8 ; V.4–6 ; Éthique IV.73",
    "La liberté rationnelle consiste à agir selon sa nature comprise ; la liberté civile concerne les conditions communes qui permettent d'agir et de juger.",
    "Ni absence de toute contrainte ni garantie d'une participation politique universelle dans les régimes décrits."
  ],
  [
    "Puissance",
    "TP II.2–4,13–17 ; III.2,9 ; Éthique I.34,III.7",
    "La puissance naturelle n'est pas transférée comme un objet indépendant : une cité compose des capacités, qui peuvent également se retourner contre son gouvernement.",
    "Distinguer puissance effective, domination, puissance d'agir rationnelle et titre juridique."
  ],
  [
    "Indignation",
    "TP III.9 ; Éthique III.DA20",
    "La haine éprouvée envers celui qui fait du mal à autrui peut contribuer à coaliser des personnes contre une autorité.",
    "Le grief commun peut modifier un rapport de puissance sans que toute indignation soit rationnelle ou juste."
  ],
  [
    "Affect",
    "TP I.4–6 ; V.6 ; X.4–10 ; Éthique IV.7",
    "Les affects entrent dans la causalité des institutions : la crainte, l'espérance, l'ambition ou l'indignation peuvent orienter l'action collective.",
    "Un résultat utile issu de passions n'est pas encore une action adéquate. Une passion commune ne garantit pas une bonne constitution."
  ],
  [
    "Patriciat",
    "TP VIII.1–4,12–16 ; XI.1–3",
    "Corps souverain aristocratique auquel on accède par élection ou cooptation selon les règles de la cité.",
    "L'égalité entre patriciens ne signifie pas l'égalité de tous les habitants ; l'élection ne suffit pas à définir la démocratie."
  ]
];
  const spinozaPoliticalComparisons=[
  [
    "Hobbes · droit naturel et autorisation",
    "TP II.3–5,13–17 ; III.2 ; lettre 50 (2 juin 1674) ; Léviathan XIV, XVI–XVIII, XXI",
    "Les deux auteurs prennent au sérieux les puissances et les conflits humains. Hobbes analyse l'autorisation d'un représentant par le pacte ; Spinoza affirme que le droit naturel demeure et que la souveraineté se mesure à la puissance effective. Il ne suffit donc pas d'invoquer un transfert juridique pour expliquer la continuité de la cité.",
    "Ne pas caricaturer Hobbes : il reconnaît notamment le droit de résister à une menace directe contre sa vie. Le contraste est formulé par Spinoza, pas un verdict exhaustif sur Hobbes.",
    "https://www.caute.lautre.net/hyperspinoza/Lettre-50-Spinoza-a-Jarig-Jelles-2-juin-1674"
  ],
  [
    "Machiavel · causes de la domination",
    "TP V.7 ; X.1–2 ; Le Prince ; Discours III.1",
    "Spinoza envisage que Machiavel avertisse une multitude libre des dangers du pouvoir personnel. Il reprend aussi le problème du retour aux principes, mais critique le recours à un pouvoir exceptionnel qui altère la constitution aristocratique.",
    "Le motif prêté à Machiavel en V.7 demeure une hypothèse explicite. La correction permanente du TP n'est pas une simple répétition des Discours.",
    "https://fr.wikisource.org/wiki/Traité_politique/De_la_meilleure_condition_possible_pour_un_état"
  ],
  [
    "Deleuze · éthique et politique",
    "Éthique IV.35–37,73 ; TP II.13–17,V.4–6 ; Expression XVI ; Philosophie pratique II,VI",
    "La ville peut être examinée selon la manière dont elle compose les relations humaines et augmente les possibilités d'action. La lecture deleuzienne privilégie les conditions éthiques des rencontres ; le TP analyse en outre des dispositifs constitutionnels précis.",
    "Le rapprochement n'identifie pas l'agencement, l'éthologie ou la jurisprudence deleuziens aux institutions spinozistes ; les chapitres cités sont des repères de confrontation, non une nouvelle collation intégrale.",
    "https://leseditionsdeminuit.fr/livre-Spinoza_et_le_problème_de_l’expression-2011-1-1-0-1.html"
  ],
  [
    "Hume · institution et intérêts partiels",
    "TP I.6,II.13–17 ; Éthique IV.35–37 ; Empirisme et subjectivité, II–III",
    "Les règles communes rendent compatibles des tendances qui ne s'accordent pas spontanément. Hume explique la justice par des conventions et la limitation des sympathies ; Spinoza rapporte le droit commun à la composition effective des puissances.",
    "Le passage des passions aux institutions est une analogie de problème, non une filiation ni une identité ontologique.",
    "https://fr.wikisource.org/wiki/Traité_politique/Du_Droit_naturel"
  ],
  [
    "Foucault · relations de pouvoir",
    "TP III.8–9 ; VIII.44 ; Foucault (Deleuze), cartographie",
    "La différence entre pouvoir titulaire et puissance effective permet de poser une question commune : comment des relations concrètes rendent-elles l'exercice d'une autorité possible ?",
    "La conception foucaldienne des rapports de pouvoir, des dispositifs et des résistances a sa propre généalogie ; elle ne se déduit pas du droit naturel spinoziste.",
    "https://fr.wikisource.org/wiki/Traité_politique/Du_droit_des_pouvoirs_souverains"
  ]
];
  const spinozaPoliticalPages={
  "route-law": [
    "Droit, puissance et institution",
    "TP II.3–5,13–23 ; III.8–9 ; V.1–5",
    "Spinoza distingue droit naturel effectif, règle civile et évaluation rationnelle. Hume interroge la convention ; Foucault les rapports de pouvoir et leur intégration ; Deleuze la création jurisprudentielle. Ces étapes posent des problèmes distincts et ne forment pas une filiation linéaire.",
    [
      0,
      1,
      3,
      4
    ],
    [
      "author-hume",
      "work-es",
      "author-foucault",
      "work-foucault"
    ]
  ],
  "route-being-immanence": [
    "De l'immanence à la puissance commune",
    "Éthique I.34,III.7 ; TP II.2–5,13–17",
    "Le droit de la Nature s'étend à sa puissance ; les individus en expriment des capacités finies. L'institution politique relève de cette même nature, sans en épuiser la nécessité.",
    [
      0,
      2
    ],
    [
      "route-law",
      "work-spinoza"
    ]
  ],
  "route-subject": [
    "Autonomie et dépendance",
    "TP II.9–11 ; III.8 ; XI.3–4",
    "L'indépendance se définit par des relations effectives. La naturalisation de la dépendance des femmes en XI.4 appelle une objection éditoriale : un rapport institué ne prouve pas une incapacité naturelle.",
    [
      0,
      3
    ],
    [
      "author-hume",
      "route-law"
    ]
  ],
  "route-capital-control": [
    "Pouvoir nominal et conditions matérielles",
    "TP VI.5,12 ; VIII.10,44 ; X.6",
    "Le titre du souverain ne garantit pas sa capacité d'agir : propriété, information et intérêts soutiennent ou fragilisent l'institution. Marx, Foucault et Deleuze analysent d'autres formations historiques ; ne pas projeter le capitalisme moderne sur les constitutions du TP.",
    [
      4
    ],
    [
      "work-ao",
      "work-mp",
      "work-foucault"
    ]
  ],
  "route-history-becoming": [
    "Conservation et transformation du régime",
    "TP V.7 ; VI.2–4 ; IX.14 ; X.1–2",
    "La cité peut survivre à la chute d'une constitution ; le maintien d'une forme n'est pas le critère de sa qualité. Machiavel et Spinoza permettent d'interroger la transformation des institutions sans assimiler ce problème au devenir deleuzien.",
    [
      1
    ],
    [
      "route-law",
      "work-spinoza"
    ]
  ],
  "interlude-emp-rat": [
    "Passions, convention et raison",
    "TP I.4–6 ; II.13–17 ; Éthique IV.35–37",
    "Spinoza ne présuppose pas la raison comme cause exclusive de la société. Hume explique les conventions à partir de sympathies partielles ; le désaccord métaphysique reste entier.",
    [
      0,
      3
    ],
    [
      "author-hume",
      "work-es",
      "route-law"
    ]
  ],
  "interlude-prag": [
    "Expérimenter les arrangements communs",
    "TP I.2–6 ; IX.14 ; X.6",
    "L'expérience des institutions et les conséquences de leurs dispositifs comptent pour Spinoza. Ce point autorise une comparaison avec les problèmes pragmatistes, pas une identification de la vérité spinoziste à leurs critères de vérité.",
    [
      3
    ],
    [
      "route-law",
      "work-es"
    ]
  ],
  "author-hume": [
    "Deux genèses de l'institution",
    "TP I.6 ; II.13–17 ; Empirisme et subjectivité II–III",
    "L'artifice humien ne suppose pas une sympathie illimitée ; la composition spinoziste ne suppose pas une humanité déjà raisonnable.",
    [
      3
    ],
    [
      "work-es",
      "interlude-emp-rat",
      "route-law"
    ]
  ],
  "work-es": [
    "L'artifice et le droit commun",
    "TP II.12–17 ; Éthique IV.72 ; Empirisme et subjectivité",
    "Le rapprochement porte sur le besoin d'institutions qui stabilisent des intérêts partiels. La promesse chez Spinoza et la convention humienne ne sont pas des mécanismes interchangeables.",
    [
      3
    ],
    [
      "author-hume",
      "route-law"
    ]
  ],
  "author-foucault": [
    "Pouvoir effectif et institutions",
    "TP III.8–9 ; VIII.44 ; Foucault (Deleuze)",
    "L'écart entre titre juridique et conditions effectives de l'action invite à distinguer le pouvoir de ses seules formes officielles. La divergence de méthode demeure.",
    [
      4
    ],
    [
      "work-foucault",
      "route-law"
    ]
  ],
  "work-foucault": [
    "Cartographie des rapports et souveraineté",
    "TP III.2,9 ; VIII.44 ; Foucault (Deleuze)",
    "Le TP explique la dépendance de l'État envers une puissance collective. Le dossier Foucault analyse l'intégration de rapports de forces dans des dispositifs : comparaison de problèmes et non identité.",
    [
      4
    ],
    [
      "author-foucault",
      "route-law"
    ]
  ],
  "work-ao": [
    "Désir, passions et servitude",
    "TTP préface ; TP V.4–6 ; X.4–8 ; Éthique IV.7",
    "La servitude peut se reproduire à travers les affects ; L'Anti-Œdipe déplace ce problème vers l'investissement désirant du champ social et une critique de la représentation du désir.",
    [
      2
    ],
    [
      "work-mp",
      "route-capital-control"
    ]
  ],
  "work-mp": [
    "Composition et agencement",
    "TP II.13–17 ; IX.2–6 ; Éthique II.13 ; Mille Plateaux",
    "La composition politique des puissances et l'interdépendance des villes ne sont pas des définitions du rhizome. L'agencement deleuzien implique des composantes hétérogènes et des opérations distinctes.",
    [
      2
    ],
    [
      "work-ao",
      "route-capital-control",
      "route-being-immanence"
    ]
  ]
};

  function installSpinozaPoliticalGloss(){
    if(typeof GLOSS==='undefined'||typeof GLOSS_CONTEXT_AUTHORS==='undefined'||typeof addGlossContext!=='function')return;
    const regime='Traité politique — Spinoza';
    GLOSS_CONTEXT_AUTHORS[regime]='Spinoza';
    for(const [name,ref,hook,definition] of spinozaPoliticalTerms){
      const sources=ref+' · Saisset 1861 ; reconstruction éditoriale';
      if(!GLOSS[name])GLOSS[name]={hook,definition:hook,steps:[],connections:[],guardrail:definition,sources};
      addGlossContext(name,regime,{hook,definition,sources});
    }
    GLOSS_CONTEXT_AUTHORS['Léviathan — Hobbes']='Hobbes';
    addGlossContext('Droit naturel','Léviathan — Hobbes',{hook:'Liberté d’employer sa propre puissance à sa conservation.',definition:'Hobbes distingue le droit comme liberté de la loi comme obligation ; l’autorisation du souverain et les limites des renoncements aux droits exigent une analyse distincte de celle de Spinoza.',sources:'Léviathan XIV, XVI–XVIII, XXI ; lettre 50 de Spinoza pour le contraste'});
    if(typeof AUTHOR_CONCEPTS!=='undefined'&&Array.isArray(AUTHOR_CONCEPTS['author-spinoza']))AUTHOR_CONCEPTS['author-spinoza']=[...new Set([...AUTHOR_CONCEPTS['author-spinoza'],...spinozaPoliticalTerms.map(r=>r[0])])];
  }
  installSpinozaPoliticalGloss();
  function spinozaPoliticalPanel(page){
    const jump=(p,label)=>'<button type="button" class="a1matrix-jump" data-a1-tp-target="'+safe(p)+'" onclick="go(this.dataset.a1TpTarget)">'+safe(label)+'</button>';
    const name=p=>{const m=all.find(x=>x.page===p);return m?.name||m?.title||p};
    const central=page==='author-spinoza'||page==='work-spinoza';
    const local=spinozaPoliticalPages[page];
    if(!central&&!local)return '';
    const comparison=i=>{const [t,ref,ex,guard,url]=spinozaPoliticalComparisons[i];return '<details class="a1kant-extra" data-a1-tp-comparison="'+i+'"><summary>'+safe(t)+'</summary><div class="bodytext"><p><b>Repères :</b> '+safe(ref)+'</p><p>'+safe(ex)+'</p><p><b>Distinction :</b> '+safe(guard)+'</p><p><a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">Repère textuel ou bibliographique</a></p></div></details>'};
    const returnLinks='<div class="a1matrix-links">'+jump('author-spinoza','Spinoza · corpus original')+jump('work-spinoza','Deleuze · commentaires de Spinoza')+jump('route-law','Route du droit')+'</div>';
    const localLinks=central?Object.keys(spinozaPoliticalPages):local[4];
    const connections='<h4>Raccords de lecture · réseau local</h4><p class="bodytext">Rapprochements éditoriaux typés par leur problème, et non filiation historique ni arêtes attestées d’un graphe global.</p><div class="a1matrix-links">'+localLinks.filter(p=>p!==page&&pageSet.has(p)).map(p=>jump(p,name(p))).join('')+'</div>';
    const body=central?'<p class="bodytext">Partir de la puissance naturelle, suivre la constitution du droit commun, distinguer la souveraineté effective de son titre et juger la qualité des institutions. Les comparaisons suivantes sont des repères situés, non une lecture exhaustive des autres œuvres.</p>'+spinozaPoliticalComparisons.map((_,i)=>comparison(i)).join('')+'<h4>Douze notions politiques</h4>'+spinozaPoliticalTerms.map(([n,ref,hook,guard])=>'<details class="a1kant-extra" data-a1-tp-term="'+safe(n)+'"><summary>'+safe(n)+' · '+safe(ref)+'</summary><div class="bodytext"><p>'+safe(hook)+'</p><p><b>Distinction :</b> '+safe(guard)+'</p>'+jump('glossary/'+encodeURIComponent(n),'Consulter la notion')+'</div></details>').join(''):'<p class="bodytext"><b>Repères :</b> '+safe(local[1])+'</p><p class="bodytext">'+safe(local[2])+'</p>'+local[3].map(comparison).join('');
    return '<section class="section-card" data-a1-tp-cross="'+safe(page)+'"><h3>Traité politique · '+safe(central?'Confrontations et notions':local[0])+'</h3>'+body+connections+returnLinks+'</section>';
  }
  function reviseSpinozaCorpus(page,html){
    if(page==='author-spinoza'){
      // Insertion après le dossier historique : préserve la carte-mère et ses ancrages.
      html=html.replace('</main>',spinozaCorpusPanel()+'</main>');
      html=html.replace(/(<section\b[^>]*class="author-hero"[^>]*>[\s\S]*?)(<\/section>)/,(m,a,b)=>a+'<p><button class="a1matrix-jump" type="button" onclick="document.getElementById(\'a1-spinoza-corpus\')?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">Explorer les textes originaux de Spinoza</button></p>'+b);
    }
    if(page==='work-spinoza')html=html.replace(/(<section\b[^>]*class="author-hero"[^>]*>[\s\S]*?)(<\/section>)/,(m,a,b)=>a+'<p class="bodytext">Ce dossier réunit les deux commentaires de Deleuze. Pour lire les textes de Spinoza eux-mêmes : <button class="a1matrix-jump" type="button" onclick="go(\'author-spinoza\')">Corpus original dans le dossier auteur</button></p>'+b);
    if(page==='author-spinoza'||page==='work-spinoza'||spinozaCrossPages[page])html=html.replace('</main>',spinozaCrossPanel(page)+'</main>');
    if(page==='author-spinoza'||page==='work-spinoza'||spinozaPoliticalPages[page])html=html.replace('</main>',spinozaPoliticalPanel(page)+'</main>');
    return html;
  }

  const a1AssimilationChecks={
  "work-bergson": [
  [
    "Pourquoi l’intuition n’est-elle pas une impression spontanée ?",
    "Elle éprouve la position des problèmes, divise les mixtes selon leurs différences de nature, recoupe les tendances et pense en durée."
  ],
  [
    "Que perd-on si on réduit une mélodie à son minutage ?",
    "Le minutage juxtapose des instants ; la mélodie se transforme à mesure qu’elle avance. La durée est une multiplicité qualitative, non une simple quantité de temps."
  ],
  [
    "Quelle différence entre souvenir pur et image-souvenir ?",
    "Le premier est le passé virtuel ; la seconde est son actualisation psychologique orientée par la situation présente. Le cône figure les niveaux du passé, non son stockage physique."
  ],
  [
    "Pourquoi le monisme du Temps n’annule-t-il pas les différences ?",
    "Des rythmes et des degrés de contraction coexistent virtuellement. Le chapitre V explique comment les différences de nature sont produites dans des lignes d’actualisation divergentes."
  ],
  [
    "Pourquoi le virtuel ne se confond-il pas avec le possible ?",
    "Le possible critiqué est une image du réel achevé projetée en arrière ; le virtuel possède une réalité propre et s’actualise en produisant des différences."
  ],
  [
    "Pourquoi l’ouverture créatrice ne découle-t-elle pas simplement de l’intelligence ?",
    "L’intelligence peut soutenir la société close et ses obligations. L’émotion créatrice ouvre une autre direction, capable d’engendrer des représentations et des actions nouvelles."
  ]
],
  "work-es": [
    [
      "Pourquoi l’esprit n’est-il pas d’emblée un sujet ?",
      "L’esprit est d’abord le donné, collection de perceptions. Les principes d’association et de passion produisent une régularité des passages et une orientation pratique ; le sujet est l’effet de cette constitution, non sa cause."
    ],
    [
      "Que fait l’habitude de plus que l’expérience répétée ?",
      "Les répétitions donnent des cas passés ; l’habitude contracte leur succession et produit une attente qui dépasse le donné actuel. La croyance n’est ni une démonstration ni une libre décision."
    ],
    [
      "Pourquoi la justice est-elle un artifice plutôt qu’une extension immédiate de la sympathie ?",
      "Les sympathies sont partielles. Les règles et conventions intègrent des intérêts qui autrement s’excluraient ; elles ne supposent ni un contrat fondateur unique ni la disparition des passions."
    ],
    [
      "Pourquoi l’imagination est-elle à la fois indispensable et risquée ?",
      "Elle rend possibles des transitions, des règles et des inventions ; elle peut aussi prolonger ses fictions au-delà des conditions qui les corrigent. Les principes l’orientent sans l’épuiser."
    ],
    [
      "Quel lien relie la croyance au temps ?",
      "L’habitude ne conserve pas seulement un ancien présent comme la mémoire : elle contracte le passé dans le présent et ouvre une attente. Le sujet est constitué temporellement."
    ],
    [
      "Pourquoi l’accord entre nature humaine et Nature n’est-il pas une nécessité kantienne ?",
      "Les principes subjectifs humiens rendent possible le dépassement du donné ; leur accord avec les pouvoirs du donné demeure pensé comme contingent. Kant demande au contraire le droit d’une soumission nécessaire de l’expérience aux formes a priori."
    ]
  ],
  "work-nietzsche": [
    [
      "Pourquoi un même geste peut-il recevoir plusieurs sens ?",
      "Un phénomène change de sens selon les forces qui se l’approprient. Donner peut soutenir une puissance d’agir, produire une dette ou imposer une dépendance ; le geste isolé ne suffit pas à déterminer sa fonction."
    ],
    [
      "Pourquoi une force victorieuse n’est-elle pas nécessairement active ?",
      "Actif et réactif qualifient la manière dont une force agit. Des forces réactives peuvent triompher en séparant une force active de ce qu’elle peut, sans devenir actives pour autant."
    ],
    [
      "Quelle différence entre force et volonté de puissance ?",
      "Les forces sont en rapport ; la volonté de puissance est l’élément différentiel et génétique qui détermine leur quantité relative et leur qualité. Elle n’est pas le désir individuel de commander."
    ],
    [
      "Quel passage distingue ressentiment et mauvaise conscience ?",
      "Le ressentiment déplace la réaction vers la trace et construit une accusation ; la mauvaise conscience retourne la force contre elle-même et intériorise la douleur. Ce ne sont pas des diagnostics psychologiques de personnes."
    ],
    [
      "Pourquoi le dernier homme n’est-il pas déjà le surhomme ?",
      "La fatigue du vouloir et l’effacement apparent des anciennes valeurs peuvent encore appartenir au nihilisme. La transmutation exige une affirmation créatrice et non le simple abandon des croyances."
    ],
    [
      "Pourquoi l’éternel retour ne signifie-t-il pas le retour à l’identique ?",
      "Dans la lecture de Deleuze, il éprouve le vouloir et sélectionne l’affirmation du devenir. Il ne faut pas présenter cette interprétation comme l’unique lecture possible de tous les textes de Nietzsche."
    ]
  ]
};
  const a1HumePrimer=[
  [
    "Croire · anticiper",
    "Un ciel sombre te fait prendre un parapluie avant la pluie. Le passé agit dans le présent par l’habitude."
  ],
  [
    "Inventer · composer",
    "Des voisins conviennent de règles pour utiliser un espace partagé. Les conventions rendent des intérêts partiels compatibles."
  ],
  [
    "Se constituer · devenir sujet",
    "Ces deux puissances ne sont pas supposées toutes faites : Deleuze demande comment elles se forment dans le donné."
  ]
];
  const a1CheckPanel=(page)=>'<section class="section-card" data-a1-assimilation="'+safe(page)+'"><h3>Comprendre sans réciter</h3><p class="bodytext">Essaie de reconstruire les mécanismes avec tes mots avant d’ouvrir les réponses. Les exemples sont des repères éditoriaux.</p>'+a1AssimilationChecks[page].map(([q,a])=>'<details class="a1kant-question"><summary>'+safe(q)+'</summary><p class="bodytext">'+safe(a)+'</p></details>').join('')+'</section>';

  // Accès direct aux trois profondeurs sans dupliquer ni masquer le corpus.
  const a1ReadingStops={
    'work-bergson':[['Découvrir','1. Orientation'],['Comprendre la méthode','4. Méthode'],['Du passé à la création','6. Mémoire'],['Glossaire de l’œuvre','9. Concepts'],['Vérifier ma compréhension','Comprendre sans réciter'],['Sources','10. Raccords']],
    'work-nietzsche':[['Découvrir','1. Orientation'],['Comprendre les mécanismes','4. Sens, valeur'],['Approfondir les difficultés','23. Difficultés'],['Glossaire de l’œuvre','24. Concepts'],['Vérifier ma compréhension','Comprendre sans réciter'],['Sources','25. Corpus']],
    'work-es':[['Découvrir','1. Orientation'],['Suivre les 14 moments','5. Quatorze moments'],['Lire chapitre par chapitre','6. La logique en spirale'],['Glossaire de l’œuvre','8. Concepts'],['Vérifier ma compréhension','Comprendre sans réciter'],['Sources','10. Repères']],
    'work-kant':[['Découvrir','1. Orientation'],['Comparer les trois régimes','3. Architecture'],['Lire chapitre par chapitre','5. Progression détaillée'],['Glossaire de l’œuvre','7. Concepts'],['Vérifier ma compréhension','Comprendre sans réciter'],['Sources','9. Repères']]
  };
  function addReadingStops(page,html,headings){
    if(!a1ReadingStops[page])return html;
    const sectionNumber=title=>title.match(/^\s*(\d+)\s*\./)?.[1];
    // Un lien automatique peut séparer un terme de sa ponctuation dans le titre.
    // Les numéros de sections sont stables, indépendamment du balisage du glossaire.
    const stops=a1ReadingStops[page].map(([label,prefix])=>{
      const number=sectionNumber(prefix);
      const target=headings.find(h=>number?sectionNumber(h.title)===number:h.title===prefix);
      return [label,target?.id];
    }).filter(x=>x[1]);
    if(stops.length!==a1ReadingStops[page].length)return html;
    const id=page==='work-nietzsche'?'a1-nietzsche-matrix':'a1-lock-'+page;
    const nav='<nav class="a1-reading-stops" aria-label="Accès direct aux lectures"><p><b>Choisir sa lecture.</b> Explore d’abord la carte-mère, puis ouvre directement le niveau qui t’intéresse. Tu peux reprendre les autres passages à ton rythme.</p><div>'+stops.map(([label,target])=>'<button type="button" class="a1-reading-stop" data-a1-reading-target="'+safe(target)+'" onclick="document.getElementById(this.dataset.a1ReadingTarget)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">'+safe(label)+'</button>').join('')+'</div></nav>';
    html=html.replace(new RegExp('(<section[^>]*id="'+id+'"[^>]*>[\\s\\S]*?<\\/h3>)'),'$1'+nav);
    const targets=new Set(stops.map(x=>x[1]));
    return html.replace(/<h3\b([^>]*)>[\s\S]*?<\/h3>/g,(m,attrs)=>{
      const target=attrs.match(/\bid="([^"]+)"/)?.[1];
      if(!targets.has(target))return m;
      // Le retour existant reste unique ; la classe séparée évite de perturber les renvois des matrices.
      const after=html.slice(html.indexOf(m)+m.length);
      if(/^\s*<button[^>]*class="a1matrix-back"/.test(after))return m;
      return m+'<button type="button" class="a1-reading-back" data-a1-reading-target="'+id+'" onclick="document.getElementById(this.dataset.a1ReadingTarget)?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">Retour à la carte-mère</button>';
    });
  }

  const block=(page,meta,body)=>{
    const hasGuide=!!guides[page];
    const guide=guides[page];
    const written=hasGuide&&!guide.provenance;
    const extracted=hasGuide&&!!guide.provenance;
    const revised=reviseSpinozaCorpus(page,reviseBergsonTerritory(page,reviseKantTerritory(page,reviseHumeTerritory(page,reviseNietzscheWorks(page,reviseNietzscheTerritory(page,body))))));
    const original=reviseNietzscheBookAudit(page,reviseNietzscheSources(page,page==='work-nietzsche'?finishNietzscheReading(reviseNietzscheBody(revised)):reviseNietzscheRouteShort(page,revised)));
    const mainMarker='<main class="main">';
    if(!original.includes(mainMarker))return original;
    const headings=[];
    let serial=0;
    const slug=page.replace(/[^a-zA-Z0-9_-]/g,'-');
    const reading=a1AssimilationChecks[page]?original.replace('</main>',a1CheckPanel(page)+'</main>'):original;
    const edited=reading.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi,(whole,attrs,inner)=>{
      const title=strip(inner);
      if(!title||headings.length>=35)return whole;
      const existing=attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const id=existing?existing[1]:'a1ped-'+slug+'-'+serial++;
      headings.push({title,id});
      return existing?whole:'<h3'+attrs+' id="'+id+'">'+inner+'</h3>';
    });
    let firstParagraph='';
    const mainText=edited.slice(edited.indexOf(mainMarker)+mainMarker.length);
    const candidates=[...mainText.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)].map(m=>strip(m[1])).filter(t=>t.length>95&&t.length<1500);
    firstParagraph=(candidates[0]||'').slice(0,650);
    const metaDescription=String(meta.desc||'').trim();
    const title=meta.name||meta.title||'';
    const secondParagraph=(candidates[1]||'').slice(0,800);
    const thirdParagraph=(candidates[2]||'').slice(0,800);
    const discovery=hasGuide?guide.scene:(metaDescription||firstParagraph);
    const question=hasGuide?guide.lead:(meta.type==='work'?'Quel problème ce livre construit-il, et comment Deleuze en fait-il avancer la réponse ?':meta.type==='route'?'Comment ce même problème change-t-il lorsqu’il passe d’une pensée à une autre ?':meta.type==='interlude'?'En quoi ce milieu intellectuel éclaire-t-il les transformations opérées par Deleuze ?':'Quel problème ce penseur permet-il à Deleuze de reformuler ?');
    const mechanism=hasGuide?guide.mechanism:(firstParagraph||metaDescription||'Commencer par le premier mouvement du dossier : déterminer le problème philosophique avant d’étudier les notions.');
    const deep=hasGuide?guide.deeper:(secondParagraph||thirdParagraph||'Continuer la lecture intégrale : ne pas isoler un concept de ses arguments, de ses objections et de ses sources.');
    const limits=hasGuide?guide.limit:'Ce guide est une orientation éditoriale à partir du dossier existant, pas une lecture critique supplémentaire de ses sources. Distinguer la philosophie de l’auteur de ce que Deleuze en retient.';
    const links=hasGuide?buttons(guide.links):'';
    const toc=headings.slice(0,12).map(h=>'<li><button type="button" onclick="document.getElementById(\''+h.id+'\')?.scrollIntoView({behavior:\'smooth\',block:\'start\'})">'+safe(h.title)+'</button></li>').join('');
    // Le corps original de la carte apporte l'explication : une seule amorce pour orienter le lecteur.
    // Les développements du guide demeurent dans les données éditoriales, sans les dupliquer à l'écran.
    const supplement=(meta.type==='route'?'':'<section class="a1ped a1ped-compact" aria-label="Question pour découvrir">'+
      '<h2>Découvrir · '+safe(question)+'</h2>'+
      '<p>'+safe(discovery)+'</p>'+
      '</section>');
    if(page==='work-nietzsche'){const restored=restoreNietzsche(edited,headings,supplement);if(restored)return addReadingStops(page,restored,headings);}
    if(lockedMaps[page]){const restored=restoreLockedMap(page,edited,headings,supplement);if(restored)return addReadingStops(page,restored,headings);}
    if(!supplement)return edited;
    // Situer d'abord l'auteur ou l'œuvre : le titre et le contexte précèdent la question.
    const afterMain=edited.indexOf(mainMarker)+mainMarker.length;
    const firstSection=edited.indexOf('<section',afterMain);
    if(firstSection>=0 && firstSection-afterMain<350){
      const firstClose=edited.indexOf('</section>',firstSection);
      if(firstClose>=0 && firstClose-firstSection<3500){
        const at=firstClose+'</section>'.length;
        return edited.slice(0,at)+supplement+edited.slice(at);
      }
    }
    return edited.replace(mainMarker,mainMarker+supplement);
  };
  let wrapped=0,manuallyWritten=0,contextualized=0;
  for(const meta of all){
    const original=PAGE_HANDLERS[meta.page];
    if(typeof original!=='function'||original.__a1ped)continue;
    const route=meta.page;
    PAGE_HANDLERS[route]=function(){return block(route,meta,original.apply(this,arguments));};
    PAGE_HANDLERS[route].__a1ped=true;
    wrapped++;
    if(guides[route]&&!guides[route].provenance)manuallyWritten++;
    if(guides[route]?.provenance)contextualized++;
  }
  if(typeof PAGE_HANDLERS['transversal-anti-judgment']==='function'&&!PAGE_HANDLERS['transversal-anti-judgment'].__a1ped){
    const base=PAGE_HANDLERS['transversal-anti-judgment'];
    PAGE_HANDLERS['transversal-anti-judgment']=function(){return reviseSpinozaCorpus('transversal-anti-judgment',base.apply(this,arguments));};
    PAGE_HANDLERS['transversal-anti-judgment'].__a1ped=true;
  }
  window.ATLAS1_PEDAGOGY_STATUS={version:'V4',wrapped,manuallyWritten,contextualized,withoutGuide:wrapped-manuallyWritten-contextualized};
  if(typeof current==='function'&&typeof render==='function'){
    const p=String(current()).split('/')[0];
    if(p==='atlas1'||pageSet.has(p))render();
  }
})();