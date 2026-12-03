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
    const rowTargets=[7,7,9,8,8,8,10];
    const group=(start,end,k)=>{
      const quality=cells[start][5];
      return '<tbody class="a1matrix-'+k+'">'+cells.slice(start,end).map((row,i)=>{
        const type=i===0?'<th scope="rowgroup" rowspan="'+(end-start)+'" class="a1matrix-type">'+heads[k==='active'?0:1].split(' · ')[0]+'</th>':'';
        const q=i===0?'<td rowspan="'+(end-start)+'" class="a1matrix-quality">'+quality+'</td>':'';
        return '<tr>'+type+'<th scope="row">'+row[1]+jump(rowTargets[start+i],'Lire')+'</th><td>'+row[2]+'</td><td>'+row[3]+'</td><td>'+row[4]+'</td>'+q+'</tr>';
      }).join('')+'</tbody>';
    };
    const outline=[[4,'Sens, valeur et généalogie'],[5,'Corps et forces'],[6,'Volonté de puissance'],[7,'Type actif'],[8,'Ressentiment et retournement'],[9,'Culture et dette'],[10,'Nihilisme'],[11,'Mort de Dieu'],[12,'Critique de la dialectique'],[13,'Transmutation'],[14,'Les métamorphoses'],[15,'Tragique et hasard'],[16,'Éternel retour'],[17,'Surhomme'],[18,'Vérité et pensée']];
    const table='<p class="a1matrix-help">Sur un écran étroit, fais défiler le tableau horizontalement ou tourne ton appareil. Les boutons Lire ouvrent les explications correspondantes.</p><div class="a1matrix-scroll" tabindex="0" role="region" aria-label="Tableau comparatif actif et réactif"><table class="a1matrix-table"><caption>Carte-mère historique d’Atlas — adaptation de la typologie de Deleuze</caption><thead><tr>'+['Type','Variété du type','Mécanisme','Principe','Produit','Qualité de la volonté de puissance'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead>'+group(0,3,'active')+group(3,7,'reactive')+'</table></div><div class="a1matrix-outline"><h4>Suivre la machine du livre</h4><p>Le tableau typologique est le point d’entrée ; les sections du guide reconstruisent aussi les conditions de la généalogie et la transmutation.</p><div class="a1matrix-links">'+outline.map(x=>jump(x[0],x[1])).join('')+'</div></div>';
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
    "source": "La philosophie critique de Kant · Tableaux et guide de lecture, §3",
    "lead": "Comparer les trois Critiques selon une même série de questions : quelle faculté légifère, sur quel domaine, avec quel résultat ?",
    "tables": [
      {
        "caption": "Tableau comparatif central des trois Critiques — formulations condensées du guide",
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
              "Faculté de connaître.",
              "Faculté de désirer.",
              "Sentiment de plaisir et de peine."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Intérêt de la raison",
              "Spéculatif : phénomènes, non choses en soi.",
              "Pratique : la raison pratique est intéressée.",
              "Aucun intérêt déterminant propre dans le jugement esthétique ; médiation entre spéculatif et pratique."
            ],
            [
              "3.",
              "4."
            ]
          ],
          [
            [
              "Instance de détermination / législation",
              "Entendement.",
              "Raison pure pratique.",
              "Jugement réfléchissant : héautonomie, législation sur sa propre manière de réfléchir."
            ],
            [
              "3.",
              "4."
            ]
          ],
          [
            [
              "Domaine soumis",
              "Phénomènes uniquement.",
              "Êtres libres comme choses en soi, causalité nouménale.",
              "Aucun objet propre dans le jugement esthétique : accord subjectif des facultés."
            ],
            [
              "3."
            ]
          ],
          [
            [
              "Imagination",
              "Synthèse et schématisation sous l’entendement.",
              "Pas de rôle direct : type de la loi naturelle utilisé par analogie.",
              "Beau : libre réflexion de la forme ; sublime : rencontre de sa limite."
            ],
            [
              "3.",
              "5."
            ]
          ],
          [
            [
              "Entendement",
              "Légifère par catégories a priori sur les phénomènes.",
              "Juge par comparaison, symbolise la loi morale par un type.",
              "Esthétique : libre accord avec l’imagination ; téléologie : concepts conformes aux Idées de la raison."
            ],
            [
              "3.",
              "5."
            ]
          ],
          [
            [
              "Raison",
              "Idées régulatrices, maximum d’unité systématique.",
              "Légifère : loi morale comme forme universelle.",
              "Sublime : rapport discordant avec l’imagination ; téléologie : fin naturelle."
            ],
            [
              "3.",
              "5."
            ]
          ],
          [
            [
              "Produit / résultat",
              "Connaissance, expérience possible.",
              "Action morale, réalité objective pratique de la liberté.",
              "Beau, sublime, jugement de fin naturelle."
            ],
            [
              "3.",
              "5."
            ]
          ],
          [
            [
              "Sens commun",
              "Logique : accord présumé sous l’entendement.",
              "Moral : accord présumé sous la raison.",
              "Esthétique : genèse de l’accord libre dont les autres sont des déterminations."
            ],
            [
              "4.",
              "5."
            ]
          ],
          [
            [
              "Illusion / usage illégitime",
              "Prétendre connaître les choses en soi.",
              "Confondre contentement intellectuel et plaisir sensible.",
              "Soumettre le jugement esthétique à un concept déterminé."
            ],
            [
              "6."
            ]
          ]
        ]
      }
    ],
    "chain": "Les deux premières Critiques présupposent l’accord des facultés ; la troisième en pose le problème génétique. Les régimes ne se succèdent pas comme trois stades."
  },
  "work-bergson": {
    "source": "Le Bergsonisme · Tableaux et guide de lecture, §2–3",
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
              "Vrai/faux problème ; nature/degré ; durée/espace.",
              "Méthode problématisante, différenciante, temporalisante.",
              "Déterminer positivement la durée que la méthode suppose."
            ],
            [
              "4."
            ]
          ],
          [
            [
              "II — La durée comme donnée immédiate",
              "Quel type de multiplicité est la durée ?",
              "Distinguer multiplicité numérique et qualitative ; reprendre mouvement et division.",
              "Actuel/virtuel ; quantitatif/qualitatif ; espace/durée.",
              "Multiplicité virtuelle qui se divise en changeant de nature.",
              "Montrer son extension ontologique : la mémoire."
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
              "Passé/présent ; souvenir pur/image-souvenir ; mémoire-souvenir/mémoire-contraction.",
              "Le passé est ontologique et virtuel ; ses niveaux coexistent.",
              "Plusieurs durées ou un seul Temps ?"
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
              "Pluralisme/monisme ; actuel/virtuel ; simultanéité symbolique/des flux.",
              "Degrés de détente-contraction coexistant virtuellement dans un Temps unique.",
              "Expliquer les différences actuelles de nature à partir du monisme virtuel."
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
              "La vie = virtualité s’actualisant en se différenciant ; actualiser est créer.",
              "L’homme peut, sous certaines conditions, devenir adéquat au mouvement créateur."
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
    "source": "Empirisme et subjectivité · Tableau génétique et guide de lecture, version finale, §2–3, p. 2–4 (formulations condensées ; exemples et pages de l’édition de travail conservés)",
    "lead": "Deux branches convergent dans une genèse du sujet : croire (entendement) et inventer (passions). L’imagination explique rétrospectivement les artifices du chapitre II ; l’habitude revient comme structure temporelle du sujet.",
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
              "1 · Esprit avant toute nature (I)",
              "Flux libre des perceptions, sans lien nécessaire.",
              "Atomisme : séparabilité et distinction.",
              "Collection sans album, pièce sans théâtre (p. 3).",
              "Collection d’idées séparées.",
              "Indifférence, fantaisie."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "2 · Entendement (I)",
              "Certaines idées en entraînent régulièrement d’autres.",
              "Contiguïté, ressemblance, causalité ; relations extérieures.",
              "Transition facile d’une idée à l’autre (p. 6).",
              "Idées générales, substance/mode, relations.",
              "Régularité."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "3 · Croyance causale (I)",
              "Transfert de vivacité de l’impression à l’idée par habitude.",
              "Habitude, autre principe que l’expérience.",
              "César est mort, Rome a existé (p. 10).",
              "Attente, inférence.",
              "Dépassement du donné passivement subi."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "4 · Sympathie et partialité (II)",
              "Communication des affections, limitée par les circonstances vives.",
              "Sympathie naturelle et partiale.",
              "L’homme est moins égoïste que partial (p. 24).",
              "Générosité limitée aux proches.",
              "Partialité : société impossible en l’état."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "5 · Justice comme schème (II)",
              "Intégration artificielle des intérêts qui s’excluent.",
              "Utilité et invention, non contrat.",
              "Javelot planté sur la porte d’une cité abandonnée (p. 38).",
              "Propriété, convention.",
              "Invention."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "6 · Règles générales (II)",
              "Extension puis réflexion correctrice.",
              "Utilité et imagination.",
              "Justice, gouvernement, commerce (p. 46).",
              "Stabilité de la possession, loyalisme, prospérité.",
              "Généralité corrigée."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "7 · Pouvoir de l’imagination (III)",
              "La passion s’imagine, l’imagination se passionne.",
              "La règle est possible.",
              "Jugement esthétique sur un homme en prison (p. 50).",
              "Goût, jugement esthétique et moral.",
              "Jeu de l’imagination ; préjugé possible."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "8 · Limites de la croyance (III)",
              "Probabilité philosophique / non philosophique.",
              "Conformité maintenue à l’expérience.",
              "Stéréotypes nationaux (p. 7, 67).",
              "Dissipation des préjugés, fiction corrigible.",
              "Prudence ou autodestruction de l’entendement isolé."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "9 · Dieu et Monde (IV)",
              "Réflexion des passions et causalité dans la fantaisie.",
              "Superstition / finalité pensée, non connue.",
              "Service immédiat recherché par l’idolâtre (p. 73).",
              "Idole / Dieu comme cause pensée.",
              "Débordement : passion et connaissance se rejoignent."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "10 · Monde comme fiction devenue principe (IV)",
              "La fiction s’oppose comme principe aux principes d’association.",
              "Existence continue et distincte des corps.",
              "Objet uni fictif comblant les intervalles (p. 82).",
              "Monde comme Idée, fiction non corrigible.",
              "Démence : embrassement de principes contraires (p. 86)."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "11 · Sujet comme synthèse (V)",
              "Croire et inventer.",
              "Association et passion conjuguées.",
              "Croire et inventer : ce que fait le sujet (p. 91).",
              "Sujet empirique / nature humaine.",
              "Synthèse passive et pratique."
            ],
            [
              "4.",
              "5.",
              "6."
            ]
          ],
          [
            [
              "12 · Sujet temporel (V)",
              "Habitude : synthèse du passé dans le présent, ouverture de l’avenir.",
              "Accoutumance.",
              "Guide de la vie humaine (p. 103).",
              "Synthèse pratique du temps.",
              "Attente, sujet comme durée."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "13 · Principes et circonstance (V–VI)",
              "Passions directes et indirectes ; rôle sélectif et constituant des principes.",
              "Impressions de réflexion issues de sensations choisies.",
              "Agrippine, Néron et vengeance (p. 147).",
              "Science du particulier.",
              "Individuation par la circonstance."
            ],
            [
              "5.",
              "6."
            ]
          ],
          [
            [
              "14 · Finalité (conclusion)",
              "Concordance contingente des principes du sujet et des pouvoirs du donné.",
              "Accord pensé, non connu, nature humaine/Nature.",
              "Philosophie comme théorie de ce que nous faisons (p. 152).",
              "Possibilité de croire et d’agir.",
              "Accord sans nécessité."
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
    "chain": "Croire + inventer = être sujet. La branche pratique présuppose déjà le pouvoir de l’imagination explicité au chapitre III ; le moment 12 radicalise le moment 3."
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
    "source": "Guide Atlas existant, §3 Architecture — descente ontologique et remontée éthique",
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
    const table=t=>'<div class="a1matrix-scroll" tabindex="0" role="region" aria-label="'+safe(t.caption)+'"><table class="a1matrix-table a1matrix-standard a1matrix-cols-'+t.cols.length+'"><caption>'+safe(t.caption)+'</caption><thead><tr>'+t.cols.map(c=>'<th scope="col">'+safe(c)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(([cells,refs])=>'<tr><th scope="row">'+safe(cells[0])+'<div class="a1matrix-rowlinks">'+((page==='work-es'&&/^\d+ ·/.test(cells[0])&&at('Moment '+parseInt(cells[0],10)))?jump(at('Moment '+parseInt(cells[0],10)),'Lire le moment'): '')+refs.map(p=>jump(at(p),/^\d+\.$|^[IVX]+\.$/.test(p)?'§ '+p.replace(/\.$/,''):'Lire')).join('')+'</div></th>'+cells.slice(1).map(c=>'<td>'+safe(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const card='<section class="section-card a1matrix-card" id="'+id+'"><h3>Carte-mère — la machine de l’œuvre</h3><p class="a1matrix-help">'+safe(map.lead)+' Les renvois § mènent aux sections du guide. Sur petit écran, le tableau se parcourt horizontalement.</p>'+map.tables.map(table).join('')+'<p class="a1matrix-chain">'+safe(map.chain)+'</p>'+((map.extra||[]).length?'<div class="a1matrix-links">'+map.extra.map(([p,label])=>jump(at(p),label)).join('')+'</div>':'')+'<div class="source-note"><b>Repères</b> · '+safe(map.source)+'</div></section>';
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
    "Il faut distinguer trois questions. Le rapport dominant/dominé concerne la différence de quantité entre les forces. Le rapport actif/réactif concerne ce qu’elles font : une force active va jusqu’à ce qu’elle peut ; une force réactive limite, adapte ou règle une activité. Affirmation/négation désigne, en revanche, les qualités de la volonté de puissance qui orientent les rapports. Ces trois distinctions sont liées, mais ne se recouvrent pas.",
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
    "Deleuze distingue deux opérations dans l’éternel retour. La première est une épreuve du vouloir : peux-tu vouloir ce que tu veux de telle sorte que tu veuilles aussi son retour ? Elle vise les volontés qui ne s’engagent qu’à moitié, qui ne veulent leur objet qu’à condition qu’il ne revienne jamais. Ce n’est pas une obligation de répéter tous les événements de sa vie.",
    "La seconde opération est ontologique : elle porte sur l’être de ce qui revient, et non seulement sur une décision humaine. Dans l’interprétation de Deleuze, le retour est sélectif. Il n’est pas la reproduction d’identités fixes ni le retour du devenir-réactif : il est l’être du devenir, le retour de la différence et de l’affirmation. La seconde sélection suppose la conversion par laquelle la négation cesse de commander.",
    "Enfin, il faut distinguer affirmer et porter. L’âne dit oui à ce qui est donné, même aux produits de la négation : il assume un poids. Dionysos désigne au contraire l’affirmation du devenir ; Ariane, l’affirmation de cette affirmation elle-même. La double affirmation ne signifie donc pas répéter deux fois un assentiment : elle donne au devenir affirmé son être dans l’éternel retour. C’est une interprétation spécifiquement deleuzienne, et non la seule lecture possible du retour chez Nietzsche."
  ],
  "17": [
    "L’homme supérieur veut dépasser l’homme tel qu’il existe. Mais il peut continuer à mesurer ce dépassement à ses anciennes valeurs : davantage de maîtrise, de mérite, d’héroïsme ou de capacité à supporter le réel. Sa supériorité ne garantit donc pas que le principe de ses évaluations ait changé.",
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
  const nt={"author":[["Une même pratique, comme offrir un cadeau, peut exprimer de la générosité, une obligation ou une manière de rendre quelqu’un redevable. Le geste observable ne suffit donc pas à établir son sens. Dans la lecture de Deleuze, interpréter consiste à chercher quelles forces s’expriment dans un phénomène ; évaluer, à chercher quelle manière de vivre produit la valeur qui lui est attribuée.","La généalogie étudie la formation des valeurs et les différences qualitatives qui les rendent possibles. Nietzsche ouvre la critique des valeurs dans La Généalogie de la morale ; Deleuze systématise ce problème en distinguant sens, valeur et leurs conditions de production."],["Un corps est, pour Deleuze lisant Nietzsche, une composition de forces : chacune existe par ses rapports avec d’autres, qui la soutiennent, la modifient ou la limitent. La conscience n’en exprime qu’une partie ; elle n’en est pas le chef souverain.","Deux questions doivent rester séparées : quelle force l’emporte et de quelle manière agit-elle ? Des forces réactives peuvent devenir dominantes en empêchant une force active d’exercer sa puissance. La victoire visible n’est donc pas le critère de l’activité."],["La volonté de puissance n’est pas un désir de commander. Dans la lecture de Deleuze, elle rend compte de la différence de quantité entre les forces et de la qualité qu’elles prennent dans leur rapport. Elle est plastique : elle se détermine avec les rapports qu’elle détermine, sans les commander de l’extérieur.","Une force est aussi définie par son pouvoir d’être affecté : sa capacité de rencontrer d’autres forces et d’en éprouver les effets. Cela rend possible le rapprochement avec Spinoza, dont le conatus désigne l’effort d’un être pour persévérer. Mais les deux concepts ne sont pas interchangeables."],["Actif et réactif qualifient les forces, non les personnes. Une force active tend à développer ce qu’elle peut : transformer, créer, s’approprier. Une force réactive répond à d’autres forces, adapte, conserve ou limite. Ces fonctions réactives peuvent être nécessaires à une composition ; elles ne sont pas mauvaises par définition.","Le devenir-réactif apparaît notamment lorsqu’une force est séparée de ce qu’elle peut. Affirmation et négation qualifient la volonté de puissance. Enfin, dominant et dominé indiquent une position dans un rapport. Aucun de ces trois couples ne se déduit automatiquement des deux autres."],["Dans le ressentiment, selon Deleuze, les traces du passé occupent la conscience et la réaction se détourne de la situation présente. La souffrance reçoit une interprétation accusatrice : l’autre serait coupable d’exercer sa force. La mauvaise conscience change la direction de l’accusation : la force empêchée se retourne contre elle-même, et la dette devient culpabilité.","L’idéal ascétique donne un sens à la souffrance en la rapportant à des valeurs qui déprécient l’existence. Ces mécanismes sont reliés mais ne sont pas trois diagnostics psychologiques de personnes. La généalogie étudie comment se forment des types d’évaluation ; elle n’oppose pas simplement une nouvelle morale à l’ancienne."],["La mort de Dieu ne suffit pas à supprimer le tribunal des valeurs supérieures. L’Homme, la morale ou une vérité érigée en absolu peuvent prendre la même place. Dans la lecture deleuzienne, le nihilisme change alors de régime : négatif quand la vie est dépréciée au nom d’un au-delà, réactif quand les valeurs humaines le remplacent, passif quand même ces valeurs s’épuisent.","La transmutation touche la manière de produire les valeurs, non seulement la liste de ce que l’on admire ou condamne. Chez Deleuze, la négation perd son autonomie et devient une conséquence au service de l’affirmation. Il ne s’agit pas de dire oui à toute situation ni de refuser toute critique."],["Dans Le Gai savoir (§341), Nietzsche met à l’épreuve la possibilité de vouloir revivre cette vie. Deleuze distingue une pensée sélective du vouloir et une sélection ontologique : il lit l’éternel retour comme affirmation du devenir et non comme répétition d’identités fixes. Cette interprétation spécifique n’épuise pas le débat sur le retour chez Nietzsche.","Dionysos affirme le devenir ; Ariane affirme cette affirmation. Dans le récit des métamorphoses de Zarathoustra, le lion conquiert la liberté de créer, mais l’enfant figure la création elle-même. Le Surhomme désigne, pour Deleuze, une autre composition des forces et des évaluations, non une amélioration biologique ou une supériorité sociale."],["Pourquoi voulons-nous la vérité ? Nietzsche ne demande pas seulement si une proposition est vraie ; il interroge la valeur accordée au vrai et les formes de vie qui lui donnent ce privilège. Ce déplacement n’autorise pas à traiter les faits comme des opinions interchangeables.","Deleuze en tire un problème pour l’image de la pensée : reconnaître ce que nous savons déjà n’est pas encore produire une pensée nouvelle. La pensée forcée prend des formes distinctes : chez Nietzsche, des forces mettent la pensée en mouvement ; chez Proust, un signe impose une recherche ; chez Artaud, la pensée éprouve son impuissance à penser. Différence et répétition transforme ces problèmes en une théorie de la genèse de l’acte de penser. L’art peut ainsi donner au faux une puissance affirmative : non falsifier des faits, mais inventer des formes et des possibilités de vie."],["Le philosophe médecin cherche les symptômes d’un mode d’existence ; le philosophe artiste invente des formes et des possibilités ; le législateur crée des valeurs plutôt que de recevoir une loi supérieure. Le philosophe intempestif met son époque à l’épreuve de ce qu’elle empêche ou rend possible.","Dans Nietzsche (1965), Deleuze rapproche l’aphorisme et le poème de l’interprétation et de l’évaluation : ces formes exigent une activité du lecteur. L’intempestif ne signifie pas que l’histoire serait inutile. Il désigne la possibilité d’agir sur un présent dont on ne partage pas toutes les évidences."],["Dans Différence et répétition, le principe différentiel des forces et l’éternel retour deviennent des ressources pour penser la formation des identités et la répétition du différent. Dans Logique du sens, l’affirmation du devenir se transforme en affirmation de séries divergentes : les événements peuvent communiquer sans modèle unique.","Dans L’Anti-Œdipe et Mille Plateaux, la dette, l’inscription sociale et les forces sont redistribuées dans une pensée de la production du désir, des agencements et des devenirs. Dans Foucault, les rapports de forces deviennent un problème historique de pouvoir et de subjectivation. Dans Critique et clinique, l’évaluation des modes d’existence devient une clinique littéraire des processus et de leurs blocages. La grande santé nietzschéenne résonne avec cette question des possibilités de vie, sans se confondre avec une norme médicale."]],"routes":[["route-difference","Représentation → différence","Nietzsche / Bergson","Chez Nietzsche, une différence entre forces produit un sens et une valeur ; chez Bergson, une différence de nature distingue des modes de durée et d’organisation du réel.",["Une même conduite peut changer de sens selon les forces qui l’animent : par exemple donner par générosité ou pour rendre quelqu’un redevable. Nietzsche, selon Deleuze, permet d’expliquer cette différence sans faire de l’opposition à une identité son origine. Bergson pose un autre problème : distinguer des processus qui diffèrent par leur nature, comme la durée vécue et le temps mesuré.","La différence possède donc déjà une puissance de détermination chez Nietzsche et Bergson. Le premier explique le sens et l’évaluation par des relations de forces ; le second explique la différenciation qualitative et l’actualisation. Il ne s’agit ni de deux formulations du même mécanisme ni d’une simple étape préparatoire.","Dans Différence et répétition, Deleuze construit un système propre : rapports et singularités des problèmes virtuels, différences intensives et individuation expliquent ensemble comment des formes déterminées se produisent."]],["route-being-immanence","Être → univocité → immanence","Nietzsche","L’éternel retour permet à Deleuze de penser un être qui se dit du devenir, sans modèle immobile.",["L’éternel retour reçoit dans Nietzsche et la philosophie deux fonctions : une épreuve du vouloir et une sélection du devenir. Deleuze ne comprend pas ce retour comme une répétition mécanique des mêmes choses. Le devenir n’a pas à être justifié par un être immobile qui lui serait supérieur.","Cette lecture prépare une nouvelle formulation de l’univocité : l’être se dit dans un même sens des différences, sans que les êtres deviennent identiques. Nietzsche lui-même ne formule pas cette doctrine de l’univocité comme Duns Scot ou comme Deleuze.","Différence et répétition articule explicitement retour, différence et être univoque. Le plan d’immanence ultérieur déplacera encore ce problème."]],["route-image-thought","Image de la pensée","Nietzsche / Proust / Artaud","Trois problèmes distincts : forces qui donnent à penser, signe rencontré, difficulté interne à penser.",["Nietzsche interroge le vouloir-vrai et les forces qui rendent une pensée possible. Proust montre comment un signe rencontré oblige à chercher son sens au-delà de la reconnaissance habituelle. Artaud éprouve dans son écriture l’impossibilité de disposer naturellement de sa pensée.","Ces trois expériences contestent le présupposé selon lequel il suffirait de vouloir penser pour penser correctement. Mais forces, signes et impouvoir ne sont pas synonymes : chacun définit une contrainte différente.","Différence et répétition transforme cette convergence en un problème de genèse de l’acte de penser, avec une rencontre qui déplace les usages habituels des facultés."]],["route-time","Temps","Nietzsche","Deleuze lit l’éternel retour comme une sélection du vouloir et du devenir, non comme retour mécanique des mêmes choses.",["Le Gai savoir (§341) met en scène l’épreuve de vouloir revivre sa vie. Dans Nietzsche et la philosophie, Deleuze distingue la pensée sélective du vouloir et la sélection ontologique du devenir. Cette lecture ne doit pas être confondue avec toutes les interprétations de l’éternel retour chez Nietzsche.","Dans Différence et répétition, la troisième synthèse du temps met en question l’identité de l’agent et du produit : l’avenir n’est plus le simple prolongement d’un passé qui servirait de modèle. Ce second déplacement appartient à la construction propre de Deleuze.","Les trois synthèses du temps articulent des problèmes différents : constitution du présent, passé pur et répétition liée à l’avenir. L’éternel retour n’est pas un quatrième temps."]],["route-history-becoming","Histoire → devenir / intempestif / actualité","Nietzsche","La généalogie examine la formation et la transformation des valeurs ; l’intempestif interroge les évidences du présent.",["La généalogie demande comment une pratique ou une valeur s’est constituée, et comment elle a changé de sens selon les forces qui s’en sont emparées. Elle ne cherche pas un premier état pur qui expliquerait tout. La question de la valeur de cette origine ne se réduit pas à sa datation.","L’intempestif travaille contre certaines évidences du présent pour ouvrir une possibilité à venir. Il ne nie pas les conditions historiques ; il refuse que l’histoire devienne un destin nécessaire.","Foucault reprend et transforme la généalogie en étudiant des pratiques, des dispositifs et des formes historiques déterminées. La typologie deleuzienne des forces n’est pas son programme entier."]],["route-subject","Sujet → impersonnel / préindividuel","Foucault",null,["Dans Foucault, Deleuze appelle subjectivation le processus par lequel un rapport de force devient aussi un rapport à soi. Des exercices, des règles et des pratiques historiques peuvent produire des manières de se conduire, sans supposer un moi substantiel déjà constitué.","La généalogie nietzschéenne éclaire le refus d’une identité originaire. Mais Foucault étudie les pratiques historiques du rapport à soi ; cette analyse ne se déduit pas de la volonté de puissance ni de la seule individuation préindividuelle.","Le sujet peut donc être étudié comme le produit de processus préindividuels et de pratiques historiques, à condition de distinguer ces deux problèmes."]],["route-sense-event","Sens / proposition → événement","Logique du sens",null,["Dans Logique du sens, le sens n’est pas une chose matérielle ni seulement la signification d’un mot. Il est l’événement incorporel exprimé par la proposition : par exemple le fait de grandir, distinct du corps qui grandit.","Dans Nietzsche et la philosophie, le sens d’un phénomène dépend des forces qui s’en emparent. Dans Logique du sens, la question est celle de l’expression de l’événement et de son rapport aux propositions et aux corps. L’affirmation nietzschéenne intervient autrement, dans la communication de séries divergentes.","L’étape Leibniz pose la question de la distribution des événements en séries et de leur compossibilité ; Deleuze transforme ensuite la divergence en une relation affirmative."]],["route-law","Loi → institution → jurisprudence / dispositif","Foucault",null,["Le pouvoir ne se réduit pas à une loi ou à une chose possédée par l’État. Il s’exerce dans des rapports où des actions modifient les actions possibles d’autres personnes. Les institutions organisent et stabilisent ces rapports sans en être l’unique origine.","La référence nietzschéenne aide à ne pas supposer une essence du pouvoir. Mais Foucault étudie des dispositifs historiques précis, non une simple classification des forces en actives et réactives. La prison, l’école ou l’hôpital intègrent des fonctions différentes.","La question du droit peut dès lors être reprise depuis les cas singuliers et les pratiques, sans réduire la loi à l’ensemble du pouvoir."]],["route-capital-control","Capital → axiomatique → contrôle","L’Anti-Œdipe",null,["Le capitalisme se distingue parce qu’il rencontre des flux décodés — argent, travail, propriété — et remplace les codes sociaux par une axiomatique capable d’ajouter ou retirer des axiomes selon ses besoins.","Cette flexibilité ne signifie pas libération pure. Le capitalisme déterritorialise et reterritorialise simultanément. En amont, la généalogie nietzschéenne de la dette et de la mémoire aide Deleuze et Guattari à penser l’inscription sociale. Elle ne remplace ni l’analyse marxienne du capital ni la spécificité de l’axiomatique.","Mille Plateaux élargit cette logique à la capture, aux États et à l’asservissement machinique."]]],"gloss":{"Sens":["Ce qu’un phénomène signifie dépend, dans cette lecture, des forces qui lui donnent une fonction.","Un don peut prendre un sens différent selon qu’il exprime de la générosité ou crée une obligation : interpréter revient à identifier ces rapports, non à inventer librement un sens."],"Valeur":["Interroger la valeur d’une norme, c’est demander quelle manière de vivre la produit et ce qu’elle favorise.","Une valeur comme l’obéissance ne vaut pas de la même façon selon les pratiques et les rapports qui la soutiennent. La généalogie interroge l’évaluation elle-même."],"Généalogie":["Étudier comment des valeurs se forment et changent de sens, et évaluer ce qui les produit.","Il ne s’agit pas de chercher une origine pure. Deleuze rapporte les valeurs aux modes d’existence et aux forces ; Foucault développera une autre enquête sur des pratiques historiques."],"Force":["Une force ne se définit que par ce qu’elle peut dans ses rapports avec d’autres forces.","Le rapport détermine des positions dominantes ou dominées et des qualités actives ou réactives. Ces différences ne se confondent pas : une force réactive peut triompher."],"Volonté de puissance":["Dans la lecture de Deleuze, principe interne qui rend compte des différences entre forces et de leurs qualités.","Ce n’est ni le désir de commander ni une quantité supplémentaire de force. Elle se détermine avec les rapports qu’elle détermine."],"Pouvoir d’être affecté":["Capacité d’une force à éprouver les effets d’autres forces dans un rapport donné.","Être affecté ne signifie pas nécessairement subir passivement. Le rapprochement avec Spinoza concerne cette sensibilité déterminée, sans identifier conatus et volonté de puissance."],"Actif / réactif":["Deux qualités de forces : développer une puissance ou répondre, adapter et éventuellement limiter celle d’une autre force.","Une réaction peut être nécessaire au fonctionnement d’un corps. Le devenir-réactif implique notamment une séparation de la force active d’avec ce qu’elle peut. Ce couple diffère d’affirmation/négation et de dominant/dominé."],"Ressentiment":["Régime où la réaction s’attache aux traces du passé et devient accusatrice.","Dans la reconstruction de Deleuze, l’oubli actif ne maintient plus les traces à distance de la conscience. L’accusation d’autrui prend le relais de la réaction présente ; ce n’est pas une simple rancune."],"Mauvaise conscience":["Retournement contre soi d’une force empêchée, puis interprétation de la souffrance en culpabilité.","La dette change de sens : d’une obligation finie elle devient intérieure et potentiellement interminable. Ce mécanisme ne se réduit pas au remords ordinaire."],"Individu souverain":["Figure de celui qui peut répondre de sa parole et promettre, au-delà de la simple obéissance.","La mémoire de la promesse est un produit de la culture active selon Deleuze. Le dressage est un moyen qui doit s’effacer dans son produit, non un idéal de soumission."],"Idéal ascétique":["Donner un sens à la souffrance en dépréciant la vie au nom d’une valeur supérieure.","Cette opération peut survivre au changement de croyance : une morale ou une volonté de vérité absolutisée peut prendre la place de l’arrière-monde religieux."],"Volonté de vérité":["Interroger le privilège accordé au vrai, et la forme de vie qui en fait une valeur suprême.","La critique porte sur la valeur du vouloir-vrai et non sur la permission de mentir ou de négliger les faits."],"Nihilisme":["Dévalorisation de la vie, qui peut survivre à la disparition des valeurs religieuses.","Deleuze distingue trois régimes : négatif, réactif, passif. Ce ne sont pas trois humeurs individuelles ; ils caractérisent des manières d’évaluer."],"Mort de Dieu":["Perte de la garantie divine des valeurs, dont les conséquences restent ouvertes.","L’Homme ou la morale peuvent reprendre la fonction de tribunal supérieur. Cette annonce ne suffit donc pas à accomplir la transmutation."],"Transmutation":["Transformer la manière de produire les valeurs, au lieu de changer seulement leur contenu.","La négation cesse de commander l’évaluation et devient une conséquence de l’affirmation. Cela n’implique ni approbation de tout ni abolition de la critique."],"Éternel retour":["Chez Deleuze, épreuve sélective du vouloir et affirmation du devenir plutôt que retour mécanique des mêmes identités.","Le Gai savoir (§341) met en scène l’épreuve de revivre cette vie. Deleuze construit une lecture sélective et ontologique qui ne résume pas toutes les interprétations de Nietzsche."],"Surhomme":["Figure d’une autre composition des forces et des évaluations, non d’un humain biologiquement supérieur.","Deleuze distingue l’homme supérieur, encore attaché aux anciennes valeurs, et le type rendu possible par la transmutation."],"Grande santé":["Capacité de traverser des transformations et de faire l’expérience de plusieurs formes de santé.","Ce thème nietzschéen concerne les perspectives et possibilités d’existence. Il ne constitue pas un critère médical ni une obligation de transformer la maladie en création."],"Pensée forcée":["Une pensée nouvelle se produit quand les habitudes de reconnaissance ne suffisent plus.","Nietzsche interroge les forces de la pensée ; Proust les signes ; Artaud l’impouvoir. Deleuze transforme ces problèmes en genèse de l’acte de penser."],"Aphorisme / poème":["Deux formes qui demandent un travail d’interprétation et d’évaluation au lecteur.","Dans Nietzsche (1965), Deleuze rapproche l’aphorisme de l’interprétation et le poème de l’évaluation. Ce ne sont pas des ornements d’une doctrine déjà constituée."]},"reciprocal":{"author-kant":["Critique et généalogie","Kant examine les conditions et la légitimité des jugements ; Nietzsche, dans la lecture de Deleuze, soumet les valeurs qui commandent les jugements à la critique. Le déplacement ne supprime pas le problème transcendantal."],"author-bergson":["Deux différences positives","Les différences de nature et de durée chez Bergson ne sont pas les différences de forces et de valeurs chez Nietzsche. Deleuze les transforme conjointement dans Différence et répétition."],"author-leibniz":["Pluralité et divergence","Leibniz distribue les perspectives dans un monde compossible ; Nietzsche permet à Deleuze de penser des évaluations plurielles sans garant supérieur. La divergence est aussi importante que l’alliance."],"author-hegel":["Confrontation des lectures","Deleuze oppose à la production dialectique de la différence une lecture affirmative de Nietzsche. Cette opposition ne vaut pas comme résumé exhaustif de Hegel."],"author-schopenhauer":["Généalogie et rupture","Nietzsche reprend le problème de la valeur de l’existence et de la souffrance, mais récuse la délivrance par négation du vouloir dans la lecture deleuzienne."],"author-klossowski":["Retour et intensités","Klossowski transforme le problème nietzschéen du retour à partir des intensités, des signes et de l’instabilité du moi. Deleuze reprend ces transformations dans Différence et répétition et Logique du sens."],"author-spinoza":["Puissance et évaluation","Spinoza évalue les rencontres à partir de la composition des rapports ; Nietzsche, selon Deleuze, interroge les forces et la qualité de la volonté de puissance qui produisent les valeurs. Conatus et volonté de puissance ne sont pas synonymes."],"author-foucault":["Généalogie et pouvoir","Foucault transforme l’héritage nietzschéen par des enquêtes sur les pratiques, le pouvoir et la subjectivation. L’analyse historique ne se réduit pas à la typologie actif/réactif."]},"interludes":{"interlude-french-theory":"Nietzsche constitue un héritage commun mais non uniforme : Deleuze systématise les rapports de forces, la valeur et l’affirmation dans Nietzsche et la philosophie (1962) ; Foucault transforme la généalogie dans des enquêtes historiques sur les pratiques et le pouvoir. Leurs démarches ne deviennent pas identiques par leur réception sous une même étiquette.","interlude-psy":"Le rapport de Deleuze à Freud passe aussi par Nietzsche : dans Nietzsche et la philosophie, le ressentiment est expliqué par les rapports entre traces, conscience et oubli actif. Dans L’Anti-Œdipe, avec Guattari, dette et inscription sont déplacées vers les machines sociales. Ces rapprochements ne font ni de Nietzsche un psychanalyste ni de la schizoanalyse un simple prolongement de sa typologie.","interlude-struct":"Un autre fil, issu de Nietzsche et de la lecture de Klossowski, devient décisif dans Logique du sens : l’affirmation de séries divergentes. Le rapport entre séries ne se réduit donc ni à une structure fixe ni à la typologie des forces ; Deleuze transforme plusieurs problèmes à la fois."}};

  const ntWork='Nietzsche et la philosophie';
  const ntLink=(p,label)=>'<button type="button" class="term-link" onclick="go(\''+safe(p)+'\')">'+safe(label)+'</button>';
  const ntBody=(ps,page)=>{const h=ps.map(p=>'<p>'+safe(p)+'</p>').join('');return typeof autoLinkPageTerms==='function'?autoLinkPageTerms(h,page==='author-nietzsche'?'work-nietzsche':page):h;};
  function ntBeforePager(html,section){const at=html.indexOf('<nav class="entity-pager"');return at<0?html.replace('</main>',section+'</main>'):html.slice(0,at)+section+html.slice(at);}
  function reviseNietzscheTerritory(page,html){
    if(page==='author-nietzsche'){
      let count=0;
      const revised=html.replace(/(<h3\b[^>]*>)(\d+)\.[\s\S]*?(<div class="bodytext">)([\s\S]*?)(<\/div>)/g,(m,h,n,b,old,end)=>{
        const ps=nt.author[Number(n)-1];if(!ps)return m;
        count++;return m.slice(0,m.indexOf(b)+b.length)+ntBody(ps,page)+end;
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
      const section='<section class="section-card"><h3>Nietzsche — '+safe(h)+'</h3><div class="bodytext">'+ntBody([p],page)+'</div>'+ntLink('author-nietzsche','Friedrich Nietzsche')+' · '+ntLink('work-nietzsche',ntWork)+'</section>';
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


  // V10.89 — ensemble Nietzsche : corrections locales, corpus historique préservé.
  const nt={"author":[["1.","Un même geste, par exemple offrir un cadeau, peut exprimer de la générosité, une tentative d’acheter une faveur ou une obligation sociale. Le geste visible ne suffit donc pas à déterminer son sens. Dans la lecture de Deleuze, interpréter consiste à rechercher les forces qui lui donnent ce sens.","Évaluer pose une seconde question : quelle manière de vivre rend ce geste désirable ou obligatoire ? La généalogie étudie la production des valeurs, plutôt que leur seul âge ou leur conformité à une règle. Le « qui ? » désigne ici un type de forces et de volonté, pas seulement la personne qui agit."],["2.","Un corps vivant n’est pas une unité simple commandée par un esprit : ses mouvements, habitudes, résistances et capacités se composent. Deleuze appelle force ce qui agit dans un rapport à d’autres forces. Un même corps peut donc changer de sens et de capacités selon la composition de ses rapports.","Les forces ont des différences de quantité et de qualité. Une force qui l’emporte dans un rapport n’est pas forcément active : le triomphe des forces réactives peut résulter de leur capacité à empêcher les autres d’agir. La conscience ne connaît qu’une partie de ce fonctionnement."],["3.","La volonté de puissance n’est pas le projet d’une personne qui voudrait obtenir du pouvoir. Dans Nietzsche et la philosophie, elle nomme ce par quoi les rapports de forces se différencient et prennent leur qualité. Elle n’existe pas comme une cause séparée des forces : elle se détermine avec elles.","Sa manifestation est affective : chaque force a une manière déterminée de recevoir et de répondre aux autres forces, un pouvoir d’être affecté. Deleuze rapproche cette capacité de Spinoza, sans confondre volonté de puissance et conatus (effort de persévérer dans l’être)."],["4.","Une force active exerce sa capacité de transformer ce qu’elle rencontre. Une force réactive règle, adapte ou conserve une organisation. Ces fonctions réactives sont nécessaires à la vie : elles ne constituent pas en elles-mêmes une faute.","Le problème commence lorsque les forces réactives détachent une force active de ce qu’elle peut faire. Actif et réactif qualifient les forces ; affirmation et négation qualifient la volonté de puissance. Ce ne sont ni deux catégories de personnes ni un classement des gagnants et perdants."],["5.","Dans la reconstruction de Deleuze, l’oubli actif permet de ne pas réagir constamment aux traces laissées par le passé. Dans le ressentiment, ces traces envahissent la conscience : la réaction ne s’adresse plus à la situation présente et cherche un coupable. Le type réactif invente alors une évaluation où la force qui s’exerce devient fautive.","La mauvaise conscience retourne ensuite la force empêchée contre elle-même : l’accusation devient culpabilité. L’idéal ascétique donne à cette souffrance un sens en dévalorisant la vie. Il s’agit d’une généalogie de types et d’évaluations, non d’un diagnostic médical ni d’une succession obligatoire pour chaque personne."],["6.","La mort de Dieu ne suffit pas à sortir du nihilisme. Une valeur humaine, morale ou scientifique peut occuper la place autrefois tenue par une valeur divine si elle continue de juger l’existence depuis un principe supérieur. Deleuze distingue le nihilisme négatif, réactif et passif.","La transmutation ne remplace donc pas une liste de valeurs par une autre. Elle change la manière même de les produire : la négation perd son autonomie et devient subordonnée à l’affirmation créatrice. Le lion qui dit non et l’enfant qui invente chez Zarathoustra éclairent cette différence."],["7.","Nietzsche met en scène l’épreuve du retour de la vie, notamment au §341 du Gai savoir. Deleuze reconstruit l’éternel retour en deux sélections : vouloir sans demi-mesure, puis penser le retour du devenir-actif et de la différence plutôt que la reproduction d’identités fixes. Cette seconde lecture n’épuise pas les interprétations de Nietzsche.","Dionysos affirme le devenir ; Ariane affirme cette affirmation. Le lion libère la possibilité de créer, mais l’enfant figure la création elle-même. Le Surhomme nomme un autre type d’évaluation et de composition des forces, non un être humain biologiquement supérieur."],["8.","On peut savoir reconnaître une situation sans avoir encore pensé le problème qu’elle pose. Nietzsche interroge la valeur de notre désir de vérité : qu’est-ce qui, en nous et dans nos pratiques, veut le vrai, et à quelles fins ? Cette question n’autorise pas à tenir les faits pour indifférents.","Chez Deleuze, la pensée doit être suscitée par des forces. Proust déplace ce problème vers la rencontre involontaire d’un signe ; Artaud vers la difficulté interne de penser. L’art peut produire des façons de percevoir et de vivre qui ne se limitent pas à reproduire un modèle reconnu comme vrai."],["9.","Le philosophe est médecin lorsqu’il interprète les symptômes d’un mode d’existence, artiste lorsqu’il invente de nouvelles formes de pensée, législateur lorsqu’il crée des valeurs. Ces figures désignent des fonctions philosophiques, non des professions à exercer littéralement.","Être intempestif, ce n’est pas ignorer l’histoire : c’est agir contre les évidences de son époque en faveur d’un avenir qui n’est pas déjà donné. Dans Nietzsche (1965), Deleuze relie aussi l’aphorisme à l’interprétation et le poème à l’évaluation : la forme du texte fait partie de son opération."],["10.","Dans Différence et répétition, Deleuze élargit la question : comment des différences produisent-elles les individus et leurs identités ? Le retour devient répétition du différent ; il ne suffit plus de décrire des types de forces.","Logique du sens déplace le problème vers la communication de séries divergentes. L’Anti-Œdipe transforme la dette et la mémoire en questions d’inscription sociale ; Mille Plateaux étudie les agencements et les devenirs. Foucault reprend les rapports de forces dans une cartographie historique du pouvoir. Critique et clinique déplace la généalogie vers l’évaluation des processus et des possibilités de vie. Ces transformations ne sont pas des équivalences de concepts."]],"routes":[["Représentation → différence","Nietzsche / Bergson",["Prenons un geste identique en apparence : le don peut exprimer une générosité ou une dette imposée. Nietzsche, selon Deleuze, explique cette différence de sens par les rapports de forces et leur qualité. Bergson distingue de son côté des différences de nature et des processus de différenciation, comme la durée qui change qualitativement.","La différence est donc déjà déterminante chez les deux auteurs : elle n’attend pas Différence et répétition pour produire des effets. Mais elle n’y détermine pas les mêmes choses ni selon les mêmes mécanismes.","Deleuze construit ensuite une théorie propre de la genèse des individus, en articulant rapports différentiels virtuels et écarts intensifs. Il ne remplace pas deux différences faibles par une différence forte."]],["Être → univocité → immanence","Nietzsche",["Deleuze lit l’éternel retour comme affirmation de l’être du devenir : ce qui revient n’est pas une identité fixe qui traverserait intacte les changements. Revenir se dit du devenir lui-même.","Ce rapprochement avec l’univocité appartient à la construction de Deleuze. Il ne transforme pas Nietzsche en auteur d’une doctrine scotiste ni ne fait de l’éternel retour une simple roue cosmique.","Différence et répétition articule cette lecture à une ontologie où l’être se dit en un même sens des différences sans leur imposer une identité commune."]],["Image de la pensée","Nietzsche / Proust / Artaud",["Nietzsche demande quelles forces poussent une pensée à rechercher le vrai et quelle valeur possède cette recherche. Proust montre comment un signe rencontré par hasard rend la reconnaissance insuffisante. Artaud part de la difficulté de penser, au cœur même de la pensée.","Ces trois problèmes ne sont pas identiques : critique généalogique de la volonté de vérité, apprentissage des signes, impouvoir interne. Ils contestent chacun l’idée que penser serait simplement exercer une faculté naturellement disponible.","Différence et répétition transforme ces ressources en une recherche des conditions qui font naître l’acte de penser, au-delà de la reconnaissance."]],["Temps","Nietzsche",["Au §341 du Gai savoir, Nietzsche propose l’épreuve de devoir revivre sa vie. Deleuze interprète le retour comme une double sélection, du vouloir puis du devenir-actif et du différent. Cette lecture n’est pas la seule interprétation du retour chez Nietzsche.","Dans Différence et répétition, le retour reçoit une fonction temporelle nouvelle : il se rapporte à l’avenir, défait le privilège de l’identité de l’agent et du passé comme modèle. Cette fonction ne se confond pas avec le simple conseil de vouloir sa vie.","La troisième synthèse du temps chez Deleuze articule cette ressource à la forme du temps héritée de Kant ; les synthèses du présent, du passé et de l’avenir restent distinctes."]],["Histoire → devenir / intempestif / actualité","Nietzsche",["Une pratique peut changer de fonction au cours de l’histoire : une dette à acquitter peut être réinterprétée comme culpabilité. La généalogie cherche ces appropriations et changements de valeur, plutôt qu’une origine pure qui contiendrait déjà tous les sens futurs.","L’intempestif interroge le présent à partir de ce qui peut devenir autrement. Il ne rend pas les faits historiques inutiles : il conteste qu’une époque définisse à elle seule toutes les possibilités de la vie.","Foucault transforme la généalogie dans une enquête historiquement située sur les pratiques, savoirs et pouvoirs. Ce déplacement n’est pas l’application de la typologie nietzschéenne à des archives."]],["Sens / proposition → événement","Logique du sens",null,"Chez Nietzsche lu par Deleuze, le sens d’un phénomène dépend des forces qui s’en emparent. Dans Logique du sens, le sens est aussi l’événement incorporel exprimé par la proposition. La proximité des questions ne permet pas de substituer l’une de ces définitions à l’autre."],["Sujet → impersonnel / préindividuel","Foucault",null,"Le rapprochement avec Nietzsche porte sur les forces et les modes d’existence ; le pli foucaldien décrit une constitution historique du rapport à soi, non une typologie actif/réactif."],["Loi → institution → jurisprudence / dispositif","Foucault",null,"La généalogie nietzschéenne de la dette aide à poser le problème de la production des obligations ; elle ne se confond ni avec le diagramme foucaldien ni avec une théorie du droit."],["Capital → axiomatique → contrôle","L’Anti-Œdipe",null,"Deleuze et Guattari transforment le motif nietzschéen de la dette et de l’inscription des corps en analyse du socius. Ce raccord ne fait pas dériver l’axiomatique du capital de la seule culpabilité."],["Condition transcendantale → genèse","Différence et répétition",null,"La généalogie de Nietzsche, telle que Deleuze la reconstruit, fournit aussi une exigence de genèse des valeurs. Elle ne constitue pas en elle-même une théorie des Idées virtuelles ou de l’individuation."]],"gloss":{"Sens":["Le sens d’un phénomène change selon les forces qui s’en emparent.","Un même geste de don peut créer une relation de générosité ou une obligation. Il faut identifier le rapport qui lui donne sa fonction."],"Valeur":["Une valeur exprime une manière d’évaluer.","Plutôt que demander si une règle est bonne selon une autre règle, on demande quelle manière de vivre la rend souhaitable et ce qu’elle produit."],"Généalogie":["Rechercher comment se produisent et se transforment des valeurs.","L’histoire d’une pratique n’est pas l’histoire d’une seule intention : des forces différentes peuvent la reprendre et lui donner des fonctions nouvelles."],"Force":["Une force agit et se définit dans un rapport à d’autres forces.","Le terme ne désigne pas un simple effort musculaire : dans cette lecture, il désigne une capacité qui s’exerce dans un rapport et reçoit une qualité active ou réactive."],"Volonté de puissance":["Ce qui différencie les forces et détermine leur qualité dans la lecture de Deleuze.","Ce n’est ni le désir de commander ni une réserve de puissance possédée par une personne. Le principe se détermine avec les forces dont il rend compte."],"Pouvoir d’être affecté":["La manière dont une force peut être touchée et transformée dans ses rapports.","Une force se caractérise également par ce à quoi elle est sensible ; cette sensibilité ne signifie pas automatiquement passivité."],"Actif / réactif":["Deux qualités de forces, non deux catégories morales de personnes.","Les forces réactives assurent des fonctions d’adaptation et de conservation. Leur triomphe devient un problème lorsqu’elles séparent les forces actives de ce qu’elles peuvent."],"Ressentiment":["Une réaction qui se fixe sur les traces du passé et devient accusatrice.","Dans le modèle de Deleuze, l’oubli actif ne tient plus les traces à distance : la réaction se détourne du présent. Ce n’est pas un diagnostic psychologique de toute rancune."],"Mauvaise conscience":["La force empêchée se retourne contre elle-même.","L’accusation dirigée vers autrui devient accusation de soi, et la dette peut devenir culpabilité sans terme."],"Individu souverain":["Celui qui peut répondre de sa parole et promettre.","Dans la reconstruction de Deleuze, la discipline n’est qu’un moyen qui devrait devenir inutile lorsque cette capacité est acquise."],"Idéal ascétique":["Donner un sens à la souffrance en dévalorisant la vie.","Une valeur supérieure peut justifier la douleur en condamnant l’existence qui la subit. L’ascétisme ne se réduit donc pas à l’abstinence."],"Volonté de vérité":["Interroger la valeur du désir de vérité lui-même.","Demander pourquoi une vérité est recherchée et à quelle manière de vivre elle contribue n’implique pas que les faits soient facultatifs."],"Nihilisme":["Dévalorisation de la vie et transformations de cette dévalorisation.","La perte des valeurs religieuses ne suffit pas à l’abolir : d’autres valeurs peuvent continuer d’occuper la même place de jugement."],"Mort de Dieu":["Perte du garant divin des valeurs, dont les conséquences restent ouvertes.","Chez Deleuze, la formule peut recevoir des sens différents selon les forces qui la reprennent."],"Transmutation":["Changer la manière de produire les valeurs, pas seulement les valeurs existantes.","La négation cesse de commander l’évaluation ; la destruction des anciennes valeurs devient une condition subordonnée à la création."],"Éternel retour":["Dans la lecture de Deleuze, une double épreuve du vouloir et du devenir.","Nietzsche met en scène l’épreuve du retour de la vie. Deleuze en construit une lecture sélective et ontologique ; elle ne vaut pas comme définition exhaustive du retour chez Nietzsche."],"Surhomme":["Un autre type d’évaluation et de composition de forces.","Le dépassement concerne la manière de sentir, penser et créer, pas une hiérarchie biologique ou raciale."],"Grande santé":["Une capacité de transformation, plutôt qu’une conformité à une norme unique.","Le Gai savoir §382 associe la grande santé à des expériences et des horizons nouveaux. Cette notion philosophique ne constitue pas un conseil médical."],"Pensée forcée":["Ce qui fait naître une pensée au-delà de la simple reconnaissance.","Chez Nietzsche lu par Deleuze, il s’agit des forces qui portent la pensée à une puissance nouvelle ; chez Proust, de la contrainte du signe."],"Aphorisme / poème":["Deux formes qui demandent au lecteur d’interpréter et d’évaluer.","Le texte ne se contente pas de transmettre une proposition : sa forme sollicite un travail de lecture et de transformation."],"Affirmation / négation":["Deux qualités de la volonté de puissance dans cette lecture.","Affirmer n’est pas simplement être optimiste ; nier n’est pas toute opposition ponctuelle. Le lion libère une possibilité de création, l’enfant crée."]},"peers":[["author-kant","Critique et généalogie","Kant examine les conditions et la légitimité du jugement. Nietzsche, dans la lecture de Deleuze, interroge la valeur des valeurs à partir des modes d’existence qui les produisent. La seconde démarche ne remplace pas toute la critique kantienne."],["author-spinoza","Puissance et affectivité","Le rapprochement avec Nietzsche porte sur les puissances, les modes d’existence et le pouvoir d’être affecté ; conatus et volonté de puissance restent distincts."],["author-bergson","Deux différences positives","Les rapports de forces chez Nietzsche et la différenciation de la durée chez Bergson déterminent des réalités différentes. Deleuze les transforme dans sa propre théorie de la genèse."],["author-leibniz","Perspectives et divergence","Leibniz rapporte la pluralité des points de vue à la compossibilité d’un monde. Le pluralisme nietzschéen, dans la lecture deleuzienne, ne requiert pas cette harmonie."],["author-hegel","Confrontation des lectures","Deleuze oppose l’affirmation de la différence chez Nietzsche au rôle du négatif dans sa lecture de Hegel. Cette confrontation ne résume pas toute la dialectique hégélienne."],["author-schopenhauer","Héritage et rupture","La question de la valeur de l’existence est reprise ; le passage de la négation du vouloir à l’affirmation constitue le déplacement privilégié par Deleuze."],["author-klossowski","Retour, intensités et moi","Klossowski transforme la question nietzschéenne du retour par les intensités et les fluctuations du moi. Deleuze redistribue ces motifs dans ses propres œuvres."],["author-foucault","Généalogie et rapports de forces","Foucault transforme la généalogie en enquêtes historiques sur les pratiques, les pouvoirs et les savoirs ; le diagramme ne reconduit pas simplement les types actif et réactif."]],"interludes":{"interlude-french-theory":["Une généalogie philosophique, plusieurs trajectoires","Nietzsche est une source importante pour Deleuze et Foucault, mais leurs usages divergent : le premier reconstruit notamment les types de forces et l’affirmation ; le second enquête sur les pratiques historiques, les pouvoirs et les savoirs. La réception sous le nom de French Theory ne rend pas ces démarches identiques."],"interlude-psy":["Dette, culpabilité et désir","La généalogie nietzschéenne distingue dette, mémoire de la promesse et culpabilité. Deleuze et Guattari déplacent ces problèmes vers l’inscription sociale et la production du désir. Ce déplacement aide à comprendre leur critique d’Œdipe sans faire de Nietzsche un psychanalyste."]}};
  for(const [title,stage,replacement,addition] of nt.routes){
    const row=ROUTE_EXPANSIONS[title]?.[stage];
    if(!row||row.length!==3)throw new Error('Raccord Nietzsche absent : '+title+' / '+stage);
    ROUTE_EXPANSIONS[title][stage]=replacement||[row[0],row[1]+' '+addition,row[2]];
  }
  const nwork='Nietzsche et la philosophie';
  for(const [name,[hook,lead]] of Object.entries(nt.gloss)){
    const g=GLOSS[name], regimes=GLOSS_CONTEXTS[name]||{};
    const c=regimes[nwork];
    if(c){addGlossContext(name,nwork,{...c,hook,definition:lead+' '+c.definition});}
    else if(name==='Affirmation / négation'){addGlossContext(name,nwork,{hook,definition:lead,sources:'Nietzsche et la philosophie, chap. II et V.'});}
    if(g&&Object.keys(GLOSS_CONTEXTS[name]||{}).length<=1){
      GLOSS[name]={...g,hook,definition:lead+' '+g.definition};
    }
  }
  // Ces entrées sont polysémiques : une amorce neutre ne remplace aucun régime.
  const nBridges={
    'Force':['Une capacité à agir ou à produire un effet, définie dans chaque contexte.','Dans Nietzsche et la philosophie, le rapport de forces explique le sens et l’évaluation ; dans Foucault, il caractérise le pouvoir ; chez Bacon, la peinture cherche à rendre sensibles des forces invisibles. Il faut comparer leurs opérations, non les identifier.'],
    'Sens':['Ce qu’un phénomène ou un énoncé exprime, selon le problème étudié.','Dans Nietzsche et la philosophie, le sens d’un phénomène dépend des forces qui s’en emparent. Dans Logique du sens, le sens est l’événement incorporel exprimé par la proposition. Ces deux définitions ne se substituent pas l’une à l’autre.'],
    'Éternel retour':['Un problème nietzschéen que Deleuze transforme dans plusieurs livres.','Nietzsche met en jeu l’épreuve du retour de l’existence. Nietzsche et la philosophie propose une lecture sélective du vouloir et du devenir ; Différence et répétition la transforme en principe de répétition du différent et de la troisième synthèse du temps ; Logique du sens la rapproche de l’affirmation des séries divergentes.'],
    'Pouvoir d’être affecté':['La capacité déterminée d’un être ou d’une force à être affecté.','Chez Spinoza, cette capacité se rapporte à la puissance et aux affections d’un mode ; dans Nietzsche et la philosophie, elle manifeste la volonté de puissance dans les rapports de forces. La proximité n’abolit pas la différence doctrinale.'],
    'Pensée forcée':['Ce qui contraint la pensée à dépasser la reconnaissance.','Dans Nietzsche et la philosophie, la question porte sur les forces et les évaluations qui suscitent la pensée ; chez Proust, le signe involontaire impose une recherche ; Différence et répétition reconstruit la genèse de l’acte de penser.']
  };
  if(!GLOSS_CONTEXTS['Force']?.['Francis Bacon. Logique de la sensation'])addGlossContext('Force','Francis Bacon. Logique de la sensation',{hook:'Rendre sensibles des forces qui ne sont pas directement visibles.',definition:'La peinture compose des formes, couleurs et déformations qui rendent perceptibles des forces agissant sur les corps. Elle ne cherche pas à identifier un type moral ou un diagramme de pouvoir.',sources:'Francis Bacon. Logique de la sensation, chap. VIII, Peindre les forces.'});
  for(const [name,[hook,definition]] of Object.entries(nBridges)){
    if(GLOSS[name])GLOSS[name]={...GLOSS[name],hook,definition,connections:[...(GLOSS[name].connections||[]),['Comparer les régimes',definition]]};
  }
  const nLink=(p,label)=>'<button type="button" class="term-link" onclick="go(\''+safe(p)+'\')">'+safe(label)+'</button>';
  function reviseNietzscheTerritory(page,html){
    const linked=x=>typeof autoLinkPageTerms==='function'?autoLinkPageTerms(x,page):x;
    const para=ps=>linked('<div class="bodytext">'+ps.map(p=>'<p>'+safe(p)+'</p>').join('')+'</div>');
    if(page==='author-nietzsche'){
      let count=0;
      html=html.replace(/(<h3\b[^>]*>(\d+\.)[^<]*<\/h3>)<div class="bodytext">[\s\S]*?<\/div>/g,(m,h,n)=>{
        const item=nt.author.find(x=>x[0]===n);if(!item)return m;count++;return h+para(item.slice(1));
      });
      if(count!==10)throw new Error('Développements Nietzsche : '+count+'/10');
      html=html.replace('<h4>Schopenhauer</h4>','<h4>'+nLink('author-schopenhauer','Schopenhauer')+'</h4>').replace('<h4>Klossowski</h4>','<h4>'+nLink('author-klossowski','Klossowski')+'</h4>');
      html=html.replace('Les rapports de forces, la résistance et le surhomme deviennent chez Foucault les opérateurs d’une cartographie historique où les formes sont des compositions contingentes.','Dans sa lecture de Foucault, Deleuze transforme les motifs nietzschéens des forces et du dépassement de la forme-Homme en une cartographie des pouvoirs et des compositions historiques.');
    }
    const peer=nt.peers.find(x=>x[0]===page);
    const inter=nt.interludes[page];
    const section=(title,body)=>'<section class="section-card"><h3>'+safe(title)+'</h3>'+para([body])+'<p>'+nLink('author-nietzsche','Friedrich Nietzsche')+' · '+nLink('work-nietzsche','Nietzsche et la philosophie')+'</p></section>';
    if(peer)html=html.replace('</main>',section(peer[1],peer[2])+'</main>');
    if(inter)html=html.replace('</main>',section(inter[0],inter[1])+'</main>');
    return html;
  }

  const block=(page,meta,body)=>{
    const hasGuide=!!guides[page];
    const guide=guides[page];
    const written=hasGuide&&!guide.provenance;
    const extracted=hasGuide&&!!guide.provenance;
    const revised=reviseNietzscheTerritory(page,body);
    const original=page==='work-nietzsche'?finishNietzscheReading(reviseNietzscheBody(revised)):reviseNietzscheRouteShort(page,revised);
    const mainMarker='<main class="main">';
    if(!original.includes(mainMarker))return original;
    const headings=[];
    let serial=0;
    const slug=page.replace(/[^a-zA-Z0-9_-]/g,'-');
    const edited=original.replace(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/gi,(whole,attrs,inner)=>{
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
    if(page==='work-nietzsche'){const restored=restoreNietzsche(edited,headings,supplement);if(restored)return restored;}
    if(lockedMaps[page]){const restored=restoreLockedMap(page,edited,headings,supplement);if(restored)return restored;}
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
  window.ATLAS1_PEDAGOGY_STATUS={version:'V4',wrapped,manuallyWritten,contextualized,withoutGuide:wrapped-manuallyWritten-contextualized};
  if(typeof current==='function'&&typeof render==='function'){
    const p=String(current()).split('/')[0];
    if(p==='atlas1'||pageSet.has(p))render();
  }
})();