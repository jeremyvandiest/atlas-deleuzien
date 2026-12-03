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
