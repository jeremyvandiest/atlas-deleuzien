# Atlas 3 — Proposition de refonte de l'architecture et de l'accueil
1 décembre 2026. Proposition à discuter avec l'utilisateur, pas décision de réalisation. Ne modifie pas le code, ne remplace pas la feuille de route documentaire, ne clôture pas Bataille.

## Diagnostic vérifié
atlas3-reader.js, index() : la page juxtapose salon (7 scènes), cinq parties/15 chapitres, formsIndex(), approachesIndex(), schResearchPortal(), eidPortal(), orientation, enquiriesIndex() et passerelles. Cela mélange entrées pratiques, chapitres, personnes, disciplines, problèmes transversaux et recherche. Atlas 3 a grandi sans refonte de l'architecture. Le hub et les fonctions Atlas 3 sont accessibles ; le gros index HTML d'Atlas 1 n'a pas été récupéré par le connecteur, donc la fidélité visuelle exacte à Atlas 1 reste à vérifier avec un rendu ou le fichier complet avant implémentation.

## A. Accueil en quatre portes
1. Carte générale — territoires du sentir (carte synthétique, six entrées).
2. Bibliothèque — auteurs, écoles, œuvres, index des notions ; recherche transversale.
3. Routes du sentir — parcours thématiques et parcours d'initiation en quinze chapitres.
4. Laboratoire — sept scènes, partitions, moyens du jeu ; une entrée directe pour expérimenter.
Sol philosophique : accès permanent, carte et orientation. Index des notions accessible depuis recherche et bibliothèque. Une seule navigation, pas de menus parallèles incohérents. Accueil mobile court ; développer la profondeur sur pages dédiées.

## B. Six territoires proposés, non taxonomie définitive
| Territoire | Question | Auteurs/écoles à relier |
|---|---|---|
| Corps et vie sensible | Comment une expérience prend-elle corps ? | Ansa, Schmitz, Feldenkrais, Stern ; Damasio, Craig, Panksepp, Barrett à étudier |
| Conscience et genèse de l'expérience | Comment un vécu se précise-t-il et devient-il pensable ? | Gendlin, Ansa, Schmitz ; Varela, Petitmengin à étudier |
| Relation et subjectivation | Comment une rencontre transforme-t-elle les possibilités de chacun ? | Winnicott, Stern, Buber, Rogers ; Ferenczi et Janet à étudier selon pertinence |
| Images et imagination | Comment les images émergent-elles, deviennent-elles expressives et créatrices ? | Jung, Von Franz, Hillman, Jodorowsky/Costa, Michaux, Simondon, Chekhov ; eidogonie transversale ; Bachelard à évaluer |
| Existence et liberté | Comment vivre, se transformer et créer sans réduire l'existence à un but ? | Bataille (recherche active, synthèse sélective intégrée), Yalom, Bardo Thödol, Ansa ; Hadot à évaluer |
| Théâtre et composition | Comment donner une forme à ce qui se joue entre corps, images, paroles et situations ? | les 13 traditions de jeu existantes et 6 dramaturgies, Artaud et Grotowski inclus ; Dewey à évaluer |
Ces six territoires ne sont pas des silos. Un auteur possède une URL et un dossier uniques, avec liens depuis plusieurs territoires. Les trois pivots transversaux Ansa, Gendlin et Winnicott restent distincts des autres fondations Jung, Jodorowsky/Costa sans réduire leur importance. Immanence et devenir comme sol philosophique, non septième discipline, pas assimilation de toutes les ontologies à Deleuze. Eidogonie comme problème transversal images/forme/œuvre ; garder sa route existante et pont vers Atlas 2. Bardo : tradition distincte, pas assimilation à un auteur ni à une psychologie.

## C. Parcours, bibliothèque et laboratoire
Conserver les 15 chapitres existants, en parcours d'initiation avec les 5 parties originales :
I Habiter l'expérience (1–3) ; II Qui sommes-nous selon les situations ? (4–6) ; III Faire vivre la mémoire et l'imaginaire (7–9) ; IV Jouer sans se perdre (10–12) ; V La rencontre comme création commune (13–15). Pas de réécriture automatique.
Routes thématiques proposées : de la sensation à la parole (Ansa, Gendlin, Schmitz, Stern) ; du jeu à la création (Winnicott, Chekhov, Lecoq, Grotowski) ; de l'image à l'œuvre (Jung, Hillman, Michaux, Simondon, Jodorowsky) ; de l'existence à la liberté (Bataille, Yalom, Deleuze, Bardo en confrontation distincte) ; de la rencontre à l'invention commune (Rogers, Buber, Stern, Winnicott, Meisner, Boal). Routes à éditorialiser, pas équivalences. Reprendre les quatre parcours et cinq enquêtes existants plutôt que les écraser.
Bibliothèque : index alphabétique, filtres territoire/type (auteur, école, œuvre, corpus), recherche par titre/auteur/notion ; lien unique vers dossier canonique. Les 10 approches V15, 8 territoires de recherche (Schmitz, Stern, Simondon, Von Franz, Hillman, Michaux, Bardo, Bataille), 13 traditions de théâtre (Stanislavski, Michael Chekhov, Meisner, Lecoq, Brook, Strasberg, Brecht, Spolin, Johnstone, Overlie/Bogart, Grotowski, Boal, Artaud) et 6 dramaturgies (Molière, Racine, Shakespeare, Anton Tchekhov, Koltès, Beckett) restent accessibles. Ne pas afficher les auteurs prévus comme des dossiers déjà réalisés.
Laboratoire : sélectionner par durée, seul/duo/groupe, problème et difficulté ; distinguer partition Atlas et pratique historique. Reprendre les scènes et partitions existantes, ne pas ajouter un nouveau stock. Pas de score d'intensité ou de performance. Les indications de pratique nécessaires restent à portée du lecteur ; notes de maintenance dans registre séparé.

## D. Fiche canonique auteur
Titre + problème central ; carte générale de sa pensée ; chemin de lecture (niveau initiation puis approfondissement) ; œuvres sources et reconstruction ; notions liées dans le texte ; confrontations explicites ; pratiques originales Atlas distinctes ; routes et territoires associés. Sources et état documentaire en bas (lisibles sans encombrer). Navigation vers bibliothèque/territoire et retour à l'endroit d'origine. Ne pas aplatir les dossiers complets. Une source de vérité pour le contenu ; aucune suppression des historiques.

## E. Style et ergonomie
Reprendre les composants, hiérarchie visuelle, typo, espacement, palette et conventions de navigation d'Atlas 1 après comparaison réelle de son rendu. Éviter les suites de grandes cartes et boutons répétitifs. Une carte générale puis une liste structurée, mobile-first. Fil d'Ariane court : Atlas 3 / Territoire / Dossier. Barre ou navigation permanente vers carte, bibliothèque, routes, laboratoire ; accueil toujours accessible. Aucun texte blanc sur fond clair ; contraste et focus à vérifier. Pas d'indicateurs techniques, de versions des cahiers ou de statut de commits dans la page d'accueil lecteur.

## F. Plan d'exécution proposé (attend validation)
1. Inventaire de routes/données et rendu réel Atlas 1/3 (mobile et desktop). Capturer état de départ, cartographier toutes les entrées et chemins.
2. Valider modèle des six territoires et quatre portes ; construire un index de métadonnées unique (identifiant, URL canonique, territoires, œuvres, notions, relations et statut documentaire).
3. Prototype isolé de l'accueil + page territoire + bibliothèque + exemple dossier Bataille/Gendlin. Comparer à l'accueil actuel sans remplacer avant validation.
4. Ajouter routes et laboratoire, brancher les contenus existants. Préserver toutes les URL historiques ; aucun changement Atlas 1/2.
5. Tests exhaustifs : inventaire avant/après, aucune destination perdue, recherche, chemins de retour, modales, SVG, focus, contraste, viewport 320/390/768/1280, hors connexion, non-régression Atlas 1/2. Captures inspectées. Publication après validation.
6. Reprendre la recherche T37 selon la décision de briefing, puis auteurs prioritaires ; intégrer selon l'architecture validée.
Le contenu est préservé. Refonte structurelle et documentaire séparées. La suspension de nouveaux ajouts est proposée, non imposée. Aucune modification du site ni de la feuille de route active par ce document.
