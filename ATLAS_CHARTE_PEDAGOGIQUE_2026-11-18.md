# Atlas unifié — Charte de pédagogie et audit du 18 novembre 2026

## Principe

Une carte, une œuvre ou un chapitre doit être accessible à une personne sans formation préalable, suffisamment précis pour un lecteur connaisseur et fidèle à l'objet propre de son Atlas. Le nombre de pages ou de concepts ne prouve pas la qualité pédagogique.

Le parcours est progressif et non obligatoire :

1. **Découvrir** : une situation, un objet, une action ou une question intelligible sans lexique préalable.
2. **Comprendre** : montrer concrètement ce qui fonctionne, ce qui varie, ce qui résiste, et pourquoi cela change la question.
3. **Approfondir** : confronter la lecture à la forme, aux sources, aux objections, aux différences doctrinales et aux limites des conclusions.

## Objets irréductibles

- **Atlas 1 — Philosophie vue par Deleuze :** reconstruire les problèmes et les inventions conceptuelles que Deleuze rencontre, reprend et transforme dans chaque auteur et chaque livre. Ne jamais convertir cet Atlas en histoire neutre de la philosophie. Les routes sont des chapitres de déplacements argumentés, non de simples associations de noms.
- **Atlas 2 — Récits et formes :** découvrir chaque œuvre, comprendre profondément ce qu'elle raconte ou fait éprouver et apprendre à voir les opérations singulières qui construisent son sens. Un geste, un objet, une durée ou un silence doit être rapporté à sa fonction concrète, non aussitôt à un symbole universel. Kafka et Jeanne Dielman restent les pilotes ; les 28 dossiers V4.3 ont la parité selon la grille éditoriale interne, non une certification de lecture intégrale de toutes les sources.
- **Atlas 3 — Le Théâtre du sentir :** explorer les conditions sensorielles, corporelles, relationnelles et formelles des expériences et des conduites. Ne prescrire ni émotion à produire ni connaissance de soi narcissique. L'attention au corps ne doit pas supplanter l'écoute du monde et d'autrui.

## Position sur les écoles

Atlas 3 peut condenser **les problèmes, les outils et les limites** des traditions majeures, non leur imposer une doctrine commune ou « la meilleure méthode » universelle. La distinction des pratiques est essentielle : action et circonstances chez Stanislavski, imagination psychophysique chez Michael Chekhov, écoute du partenaire chez Meisner, mouvement chez Lecoq, dramaturgie du discours chez Brecht et les auteurs, dispositifs d'improvisation de Spolin/Johnstone, temps-espace d'Overlie et Bogart, acteur-spectateur de Grotowski et participation du spect-acteur chez Boal.

Les scènes et les partitions propres à l'Atlas sont des œuvres originales. Elles ne sont pas des reproductions fidèles d'exercices d'écoles, ni une évaluation empirique de leur efficacité. Un refus réel n'est jamais une « offre » fictive à surmonter.

## Place de l'IFS

L'Internal Family Systems de Richard Schwartz peut aider à **penser les tensions intérieures sans les rabattre sur une seule étiquette**. Le dossier distingue des notions **internes au modèle** (parts, Self, protecteurs, polarisation, unblending), les hypothèses explicatives et les résultats mesurés. Une part au sens de l'IFS n'est pas un personnage de théâtre, et le Self n'est pas identifié au sujet transcendantal, à l'ego cartésien ou au champ préindividuel deleuzien.

L'IFS demeure une approche de psychothérapie, non une fonction thérapeutique de l'application. Aucune incitation à retrouver un traumatisme, aucune extraction de confidences ni diagnostic d'autrui. La revue de portée de 2025 signale des preuves encore limitées ; l'essai PARTS de 2026 (N=60) observe une baisse des symptômes de PTSD dans les deux groupes, sans différence significative entre l'approche IFS et le comparateur actif. Lire les résultats et leurs limites plutôt que d'en déduire la supériorité d'une école.

Sources principales :
- https://ifs-institute.com/resources/articles/internal-family-systems-model-outline
- https://doi.org/10.1080/13284207.2025.2533127
- https://pubmed.ncbi.nlm.nih.gov/41609644/
- https://pmc.ncbi.nlm.nih.gov/articles/PMC13619444/

## Implémentation et audit

### Atlas 1

- Couche pédagogique séparée et additive : `atlas1-pedagogie-data.js`, `atlas1-pedagogie.js`, `atlas1-pedagogie.css`.
- 107 auteurs, 23 œuvres, 10 routes et 7 interludes : **147 entrées couvertes** par une ouverture « découvrir / comprendre / approfondir », avec accès au sommaire réel et aux notions déjà cliquables.
- Une partie des guides est rédigée individuellement ; les autres tirent leur introduction des textes existants. **Couverture technique et parité éditoriale individuelle ne sont pas synonymes.** Une relecture de chaque guide reste nécessaire pour prétendre à une parité complète avec les deux pilotes d'Atlas 2.
- Aucune réécriture destructive du fichier `index.html` historique.

### Atlas 2

- 30 dossiers (2 pilotes + 28 œuvres), chargés dans les fiches d'Atlas 2 par `atlas2.js` et `atlas2-v43-data.js`.
- Présence confirmée de plusieurs sections de lecture, des notions contextualisées et d'une route par œuvre ; les deux pilotes et les 28 autres n'utilisent pas obligatoirement les mêmes intitulés de rubriques.
- Parité de l'organisation éditoriale **ne signifie pas** contrôle documentaire intégral des films, éditions ou sources.

### Atlas 3

- 15 chapitres avec trois profondeurs, 7 micro-scènes et 21 partitions.
- 18 dossiers de traditions théâtrales ; 5 dossiers d'approches sensibles, philosophiques et cliniques ; 4 enquêtes transversales, en plus des parcours préexistants.
- 57 pages et chemins testés sans erreur de rendu dans une simulation du lecteur, liens internes et renvois vérifiés.
- Les contenus sont chargés dans l'application depuis `atlas3-v15.js` (nom conservé pour compatibilité) ; édition affichée **V1.6**.

## Ce que ces vérifications ne prouvent pas

Les tests parcourent les données et les fonctions de rendu, pas la réception humaine d'une pièce ni l'ouverture sur chaque appareil iOS. L'apparition de l'édition à l'écran après mise à jour du service worker doit encore être confirmée dans l'installation de l'utilisateur. Les liens de recherche sont des pistes bibliographiques avec des degrés de vérification distincts. Les écoles, expériences et personnes réelles ne sont ni objets de diagnostic ni preuves d'une théorie.

## Critère de sortie pour une véritable parité pédagogique

Pour chaque entrée considérée **éditorialement validée** :

- Une personne débutante doit pouvoir répondre : « de quoi parle-t-on, et que se passe-t-il ? »
- Le texte doit montrer au moins une action, un exemple ou une séquence précis, et expliquer son fonctionnement sans remplacer ce travail par un concept abstrait.
- Les termes techniques doivent être expliqués par des détails situés ; des liens peuvent prolonger la lecture sans être requis pour comprendre.
- La différence entre source, lecture de Deleuze, rapprochement éditorial et hypothèse doit rester visible.
- Une contre-épreuve doit identifier ce que l'exemple ne prouve pas.
- Aucun dossier ne doit ajouter une comparaison pour faire joli ; la transversalité doit déplacer une question et revenir à l'objet étudié.

**Conclusion :** cette édition apporte une pédagogie progressive à toute la navigation Atlas 1 et complète l'architecture critique d'Atlas 3. La parité éditoriale individuelle sur toutes les entrées Atlas 1 et la validation sensible des exercices d'Atlas 3 ne doivent pas être annoncées comme achevées sur la seule base des tests techniques.

## Directive Atlas 1 — 3 décembre 2026 : lisibilité du texte entier

Demande utilisateur : « Aussi s'assurer que le texte en général est bien compréhensible pour un non initié à la philosophie ? »
Intégrer la relecture pédagogique au même chantier que la vérification philosophique des 23 œuvres, 107 auteurs, 10 routes et 7 interludes. Ne pas limiter le travail aux cartes-mères, aux introductions, aux bulles ou à un résumé novice séparé. Le corps du texte doit transmettre la pensée sans présupposer une formation philosophique.

### Protocole éditorial proposé
- Commencer par le problème dans des mots ordinaires ; faire comprendre pourquoi il se pose avant de nommer le concept.
- Expliquer le terme technique lors de sa première apparition significative dans chaque parcours autonome : ce qu'il désigne, ce qu'il fait et pourquoi l'auteur en a besoin. Garder la terminologie précise.
- Déplier les mécanismes en phrases et exemples concrets ; ne pas remplacer une explication par une chaîne de termes abstraits. Qualifier les rapports (genèse, opposition, condition, transformation, généalogie).
- Expliquer la nécessité de chaque transition : quel acquis, quelle difficulté encore ouverte, pourquoi le mouvement suivant ?
- Relire les paragraphes eux-mêmes, réduire la densité syntaxique et les présupposés, sans supprimer une distinction ni remplacer un argument par une analogie. Expliquer les limites de l'exemple dans le texte quand elles sont utiles ; notes de contrôle internes hors du lecteur.
- Les cartes-mères doivent avoir une légende et un mode de lecture accessibles ; les liens de glossaire prolongent la lecture mais ne doivent pas être nécessaires pour comprendre la phrase.
- Conserver les sources, les versions historiques et la différence entre le texte de l'auteur, la lecture de Deleuze et une reconstruction pédagogique d'Atlas. Ne pas ajouter de comparaison décorative.

### Critère de validation
Pour chaque entrée : vérification distincte (a) fidélité philosophique et documentaire, (b) intelligibilité du texte courant pour un novice, (c) fonctionnement de la carte et des liens et lisibilité mobile. Une simulation ou un score de lisibilité n'est pas un test de compréhension humaine. Faire une lecture à blanc sans glossaire : le lecteur doit pouvoir reformuler le problème, le mécanisme, le résultat et la nécessité de la transition. Noter les passages encore difficiles et préserver les acquis ; ne pas annoncer une validation effective par un lecteur humain sans retour réel.

Exemple de passage à reprendre : Différence et répétition, §13–14, intensité/individuation. Introduire par une disparité concrète (eau plus chaude d'un côté, plus froide de l'autre ; la différence rend possible un transfert qui tend à réduire cette différence). Introduire ensuite l'intensité comme condition génétique chez Deleuze, distinguer la portée ontologique de l'exemple physique, puis expliquer le passage du champ de potentiels à l'individuation. Ne pas assimiler l'intensité à la simple quantité d'émotion ni toute individuation à un transfert de chaleur. Exemple éditorial proposé, pas une citation ni une réécriture déjà intégrée.

## Étalon V11 — Le Bergsonisme, Atlas 0 V11.08 (29 décembre 2026)

Jérémy a validé par sa lecture le prototype V11.08 du Bergsonisme comme étalon éditorial d'Atlas 1. Les observations ci-dessous précisent et, en cas de contradiction, priment sur les anciens canevas de cette charte. L'éventuelle transposition à Atlas 2 et 3 doit respecter leurs objets propres ; elle n'est pas une décision de rénovation intégrale immédiate.

### Deux formes de travail complémentaires, une seule pensée

La lecture suivie fait apparaître le mouvement de l'œuvre : naissance d'un problème, invention de concepts, nécessité de l'enchaînement, conséquences philosophiques. Les exemples filés font éprouver les distinctions sans tenir lieu de démonstration. Le commentaire approfondi prolonge réellement cette lecture, au lieu de recommencer l'introduction dans un lexique plus difficile.

L'appareil synoptique et référentiel (carte-mère, matrices de travail, glossaire contextualisé, passages et références, exercices, concordances) rend explicites les opérations, les conditions, les étapes et les différences que la lecture suivie permet de comprendre. Les deux formes ne sont pas à fusionner ni à opposer comme deux versions concurrentes de l'œuvre. Un recouvrement pertinent est possible : une matrice peut formaliser un raisonnement expliqué en prose, mais elle ne doit pas être un résumé artificiel qui n'apporte aucun autre pouvoir de lecture. Les références sont attachées aux passages sans interrompre inutilement la continuité du commentaire.

Comprendre, approfondir et mettre en relation sont trois exigences internes au processus de rédaction, et non trois rubriques obligatoires, formules à répéter ou phrases de liaison à ajouter mécaniquement. Un rapport à un autre auteur ou à une autre œuvre doit indiquer ce que le rapprochement fait comprendre, ce qui est repris, déplacé ou irréductible. Les confrontations longues restent en annexe, sauf si elles sont nécessaires à la compréhension du raisonnement au moment où il se déploie.

### Ce que l'étalon impose, et ce qu'il n'impose pas

- Une œuvre doit être intelligible dans son ensemble, mais aussi dans les mécanismes singuliers de chaque chapitre ; le lecteur novice n'a pas à sacrifier la précision pour accéder au texte.
- La carte-mère et les matrices doivent donner une vue opératoire et synoptique du mouvement réel, plutôt qu'une succession de thèmes. Pour Le Bergsonisme : trois règles et deux compléments, dualisme méthodique, monisme, dualisme engendré ; parcours d'actualisation du souvenir ; bifurcations et distinction du possible et du virtuel.
- L'exemple, la thèse philosophique, la relecture deleuzienne, le résultat scientifique, la reconstruction éditoriale et l'état de vérification des sources doivent rester distincts. Aucune analogie ne suffit à démontrer une thèse et aucun commentaire ne vaut collation intégrale des textes primaires.
- Le glossaire doit être concordant avec la prose, les tableaux, les œuvres d'origine et les autres régimes du concept ; il ne substitue pas une définition globale à une difficulté philosophique située.
- L'interface doit laisser lire, non multiplier les injonctions : titres porteurs des actions, volets de profondeur et annexes disponibles sans interruption du texte courant, orientation claire, lisibilité mobile et navigation de retour. Les structures sont adaptables aux œuvres, non un gabarit à copier systématiquement.

### Deux points de concordance à traiter lors de la prochaine passe ciblée

1. Dans Le Bergsonisme, la carte-mère intitule encore son tableau « Les cinq règles de l'intuition », et un tableau de chapitre parle de « Cinq règles ». Leurs lignes distinguent pourtant Règle 1, Complément 1, Règle 2, Complément 2, Règle 3, comme le commentaire. Harmoniser les titres en « L'intuition : trois règles et deux compléments », sans modifier les cinq lignes et leurs références.
2. « Percept pur » et « perception pure » : le glossaire local les distingue déjà ; expliciter leur rapport sans les traiter comme des synonymes. La perception pure est la limite de droit de l'analyse de la perception dans Matière et mémoire I ; « percept pur » est actuellement employé dans le dossier comme terme méthodologique de dégagement d'une tendance au-delà du mixte. Vérifier la formulation et le statut textuel exact de ce dernier dans les passages de Deleuze avant d'en faire une équivalence, et distinguer l'usage esthétique du percept dans Qu'est-ce que la philosophie ?.

Ces points sont des retouches de concordance, non un motif pour rouvrir l'architecture validée. La V11.08 demeure le dossier étalon ; les travaux sur les autres dossiers d'Atlas 1 devront être évalués par lecture, fidélité conceptuelle et concordance des supports, pas par simple conformité de mise en page.

### V11.66.21 — Clarté de la lecture (demande de Jérémy)
- Lecture principale continue : les notices de source, les références de pages, les séries de notions, les questions complémentaires et les listes de raccords sont conservées dans l'appareil final, pas intercalées entre chaque mouvement.
- Au plus deux notions contextualisées discrètes dans le texte d'un mouvement ; aucun lien décoratif ni invitation systématique à quitter la lecture. Volets sobres, titre déclaratif et signe +/−.
- Un seul accès principal pour un ensemble éditorial lorsque les livres éclairent une même progression et que la lecture unifiée est justifiée. Pour Spinoza selon Deleuze, distinguer la reconstruction de l'expression (1968) et la philosophie pratique (édition augmentée 1981). Les deux lectures sources, leur architecture, leurs repères et leurs URL demeurent accessibles. Ne pas généraliser cette réunion à d'autres livres sans discernement.
- Cette révision ne vaut pas validation d'un nouvel étalon : seul Le Bergsonisme a été explicitement validé comme étalon DA APP ; toute autre validation revient à Jérémy.

### V11.66.22 — Application aux textes originaux de Spinoza
- Les neuf œuvres (et, séparément, les six documents de vie et de transmission) conservent leurs lectures, cartes, annotations, exercices corrigés et références. Les 250 mouvements restent des parcours continus : le titre et les paragraphes, au plus deux accès contextuels intégrés discrètement au texte ; les renvois, tableaux auxiliaires, questions et repères sont déplacés, non supprimés.
- Un appareil final à deux entrées sobres par ensemble (« Sources et références », « Notions, tableaux et approfondissements ») ; l'archive annotée reste sous les sources. Un seul accès discret vers cet appareil dans la carte-mère, sans invitations intercalées entre chaque mouvement. Les renvois inverses et IDs d'origine sont conservés.
- Éthique : appareil commun après la cinquième partie, réparti selon les cinq parties, cartes et transitions d'origine conservées. Traité politique : carte des chapitres et sommaire détaillé ; Correspondance : lecture chronologique et carte des mouvements, index thématiques et interlocuteurs en fin de lecture. Grammaire : carte propre, index des 33 chapitres dans les sources. Documents : traitement séparé des œuvres, sans attribution indue à Spinoza.
- Cette organisation est une passe d'interface et de transmission, pas une nouvelle collation philologique ni une validation d'un nouvel étalon.

### V11.66.23 — Corpus originaux des Stoïciens et de Marx
- Demande de Jérémy : lire leurs livres les plus connus pour enrichir les dossiers et les confrontations deleuziennes. Ne pas recommencer Bergson et Nietzsche faute de lacune identifiée. Le Bergsonisme reste l'étalon unique officiellement validé.
- Ouverture de deux bibliothèques dans Auteurs, avant les analyses historiques conservées : Épictète, Manuel (53 sections, dix mouvements), Marx, Introduction de 1857 (quatre parties, douze mouvements), Le Capital I (chapitre I, cinq mouvements). Sources et approfondissements en fin de lecture, pas de séries de liens entre les paragraphes. Programme explicitement distinct des lectures effectuées. Voir recherche/atlas1/STOICIENS-MARX-CORPUS-DA-APP-V11.66.23.md.
- Adapter la méthode au recueil de préceptes, au manuscrit méthodologique et à l'architecture conceptuelle du Capital. Ne pas confondre l'éthique de l'assentiment et la contre-effectuation ; distinguer production matérielle et production désirante, forme de valeur, fétichisme et quasi-cause. Les lectures des autres auteurs et ouvrages du programme sont à construire, non déjà réalisées.
