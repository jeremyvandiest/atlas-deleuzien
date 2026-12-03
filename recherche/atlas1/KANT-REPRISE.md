# Atlas 1 — Kant V10.95 · 3 décembre 2026

## Sources et décisions
- Guide de référence : **Deleuze - Kant Guide.docx**, version de synthèse, 12 pages. Une autre version, Kant_guide_de_lecture.docx, présente notamment une formulation plus courte de la troisième colonne sur l'intérêt de la raison ; ne pas la mélanger avec la version de synthèse.
- Tableau central §3 : 40 cellules, vérifiées dans l'ordre avec extraction du guide, normalisation des espaces, apostrophes et césures. Tableaux §§2,4,5,6,7 : 73 autres cellules et entêtes vérifiés dans l'ordre. Total 113 cellules de corps (hors entêtes et liens). Le tableau central reste en première place ; les cinq tableaux détaillés sont des panneaux repliables. Deux présentations, horizontale et verticale, sur le même DOM.
- Texte primaire : Deleuze - La Philosophie Critique deKant.pdf, 56 pages PDF (doubles pages). Consultation ciblée : PDF 4, 17, 26, 37, 49, correspondant notamment aux pages imprimées 6–7, 32–33, 50–51, 72–73 et 96–97. La collation intégrale des intertitres et de leurs citations kantiennes reste à faire ; OCR de la source imparfait. Pas de publication du PDF.
- Les exemples de l'océan et de la maison sont des constructions pédagogiques Atlas. Les précisions sur les formulations du guide historique sont affichées séparément : héautonomie vs législation objective, jugement esthétique vs téléologique, statut pratique de la liberté, communicabilité non sociologique.
- Le texte existant reste conservé. Nouveaux blocs : 13 auteur, 9 sections œuvre, 5 chapitres (introduction + trois chapitres + conclusion). Ce ne sont pas 27 nouvelles sections du livre original.
- 23 contextes de glossaire enrichis dans le seul régime Kant. 39 contextes kantien existants au total dans la simulation. Les bases et les autres régimes sont inchangés.

## Raccords
Auteurs : Hume, Nietzsche, Bergson, Maïmon.
Œuvres : Empirisme et subjectivité, Différence et répétition, Logique du sens, L'Anti-Œdipe, Foucault, Critique et clinique.
Routes : condition/genèse, sujet, représentation/différence, image de la pensée, temps, histoire, loi.
Interludes : empirisme/rationalisme, phénoménologie, structuralisme, psychanalyse, French Theory, philosophie analytique.
23 destinations réciproques. Raccords explicitement qualifiés ; les trois autres routes (être, sens/événement, capital/contrôle) et l'interlude pragmatisme ne reçoivent pas de nouveau bloc lors de cette passe. Un repérage de leur objet ne vaut pas audit complet de leurs arguments.

## Contrôle
Simulation V8 du rendu des 147 pages (pas un navigateur) : 25 pages modifiées, 122 identiques ; aucun renvoi data-a1-anchor orphelin ; 6 tableaux, 82 étiquettes de colonnes pour le mode vertical ; bases du glossaire et autres régimes identiques. Tests Playwright étendus : 113 cellules, deux modes, panneaux, raccords, 23 notices, non-régression Nietzsche/Hume et autres cartes. Résultats CI à vérifier sur la PR.

## Exigences de lecture
Novice : une situation, une question, un mécanisme, un contre-exemple.
Intermédiaire : carte-mère, relations entre les facultés, transitions entre chapitres.
Lecteur avancé : distinction Kant/Deleuze, genèse et conditionnement, limites et sources.
Éviter de prétendre à une validation de compréhension par de vrais lecteurs à partir de tests de code. Relecture de fluidité et doublons à poursuivre, ainsi que la confrontation intégrale au texte primaire et les tests en environnement iOS réel.

## Finition éditoriale — Kant, Hume, Nietzsche

- Le PDF de Deleuze est l'édition Quadrige 2004 (original 1963), 56 pages PDF. Table des matières PDF 56 : 31 intertitres (6 introduction, 7 I, 7 II, 8 III, 3 conclusion). Les titres et leurs pages de départ ont été confrontés à cette table, et les développements rédigés à partir du guide et de la consultation des passages de l'ensemble des cinq parties. Le texte extrait comporte des imperfections OCR ; la vérification exhaustive de chaque citation kantienne et de chaque ligne n'est pas revendiquée.
- Les 31 repères sont réunis en cinq panneaux, repliés par défaut, insérés dans les chapitres existants. Chaque repère distingue le mécanisme et le pas suivant.
- La relecture a notamment confirmé la distinction présentation/représentation (p. 13–17), la nécessité de droit vs la régularité humienne (p. 19–24), les deux dialectiques pratiques (p. 52–56), le terrain unique de réalisation (p. 56–60), le troisième intérêt rationnel du beau distinct du plaisir pur (p. 75–80), le caractère inventif des deux jugements (p. 84–87), le plus profond vs le plus haut (p. 97–98), et les deux ruses de la Nature (p. 104–108).
- 19 contextes supplémentaires : 16 entrées déjà présentes enrichies et 3 entrées nouvelles (Noumène / phénomène, Idée régulatrice / constitutive, Antinomie). Total 42 contextes retouchés ou créés. 9 définitions consolidées pour éviter la redite entre nouvelle amorce et texte historique ; aucun autre régime modifié.
- Audit ciblé des 3 routes et de l'interlude restants : être/univocité, sens/événement, capital/contrôle, pragmatisme. Leurs fils directeurs sont pertinents sans étape kantienne ajoutée artificiellement. Le raccord Kant/Logique du sens est traité dans l'œuvre, non comme une nouvelle étape de la route. Le contraste entre critique immanente et ontologie de l'immanence est déjà présent dans le dossier Kant. La ligne américaine reste liée à Hume. Ne pas confondre ce contrôle de pertinence avec une réécriture de la totalité des routes.
- Hume et Nietzsche : contrôle du rendu de leurs dossiers auteur et œuvre ; aucune répétition exacte de paragraphe long détectée. Cela n'exclut pas les répétitions d'idées ou les passages encore difficiles. Les dossiers ne sont pas réécrits globalement. Hume reçoit une amorce des deux branches (croire/inventer), Nietzsche reçoit un mode vertical avec 28 cellules originales et groupes actif/réactif conservés. Les trois œuvres reçoivent chacune six questions d'assimilation à réponses repliables.
- Sources Hume : les deux exemplaires du guide ont été retrouvés ; le texte primaire de Deleuze n'a pas été retrouvé dans la recherche de fichiers. Nietzsche : texte primaire retrouvé, consultation ciblée de sa table des matières, en complément des références de V10.92. Aucune nouvelle collation exhaustive Nietzsche/Hume n'est revendiquée.
- Simulation de la dernière architecture (avant consolidation des neuf définitions) : 147 pages générées, 26 modifiées et 121 identiques au main, 31 intertitres Kant, 42 contextes retouchés, 3 bases ajoutées, bases préexistantes et autres régimes inchangés, aucun ancrage orphelin. Chaque œuvre comporte six questions ; Nietzsche conserve 28 cellules et Hume 84.
- CI V10.95 première exécution : Atlas 3 3/3 ; Atlas 1 a atteint le test final de glossaire Kant avant d'échouer sur une variable de test mal nommée (n au lieu de name, ligne 629). Correction cb05f4a. Ne pas déclarer la fusion avant validation du dernier head.
- Réserves : plaisir et compréhension à vérifier auprès de vrais lecteurs, affichage Safari iOS non vérifié. Révision éditoriale ciblée, pas preuve d'une compréhension intégrale ou d'une exactitude absolue du corpus.
