# Hume — préparation de l'unité transversale Atlas 1 (V10.93)

Statut historique du premier repérage : audit préparatoire du corpus, non révision intégrée. Branche documentaire séparée de Nietzsche ; ne pas fusionner de réécriture Hume avant validation technique de la V10.92 et consignation de ses réserves. Atlas 2 et 3 inchangés.

## Référence LOCK
Document utilisateur « Deleuze - Empirisme et subjectivité Guide.docx », 7 pages, version finale, relu intégralement le 3 décembre 2026. Double fichier « Guide(1).docx » repéré mais non comparé intégralement. Le texte de Deleuze de 1953 n'a pas encore été retrouvé en fichier source intégral dans cette recherche de bibliothèque. Les pages citées dans le guide sont celles de son édition de travail, à vérifier avant de les présenter comme références collationnées. Ne pas publier les documents privés.

Les trois axiomes, deux branches, quatorze moments, six chapitres + conclusion et seize entrées du glossaire du guide sont à préserver. Le tableau n'est pas une chronologie de développement psychologique, mais des arrêts analytiques dans une argumentation en spirale.

## Écart constaté
Dans atlas1-pedagogie.js, lockedMaps['work-es'] contient 14 lignes et 6 colonnes (le numéro du moment est intégré à sa première cellule, contrairement au DOCX). Le source indique explicitement « formulations condensées ». Exemples : moment 5, « Invention » omet l'indication de la justice comme schème ; moment 6, « Généralité corrigée » omet le risque de l'excès ; moment 10, « Démence » abrège la contradiction de principes ; moment 13, « Science du particulier » omet le contraste avec le général ; moment 14, « Possibilité de croire et d'agir » omet « dans une Nature ». Restaurer les 84 cellules conceptuelles et traiter la numérotation séparément si nécessaire, sans modifier la navigation vers les 14 articles. Vérifier également les notes † et ‡, qui signalent la présupposition du chapitre III dans II et le rapport de radicalisation entre les moments 3 et 12. La carte ne doit pas devenir une juxtaposition de concepts.

## Unité transversale initiale
| Dimension | Périmètre repéré | Contrôle à effectuer |
|---|---|---|
| Auteur | author-hume, 12 développements | Exemples ordinaires, distinguer Hume, reconstruction de 1953 et prolongements |
| Œuvre | work-es, 10 sections ; 14 moments | Cellules LOCK, 3 axiomes, 2 branches, 6 chapitres et conclusion ; transitions |
| Routes | Sujet ; Temps ; Loi/institution | Expliquer genèse, croyance et pratique ; vérifier les sept autres routes dont les raccords implicites |
| Interludes | Empirisme/rationalisme ; pragmatisme américain ; French Theory | Trois raccords repérés, quatre autres à inspecter ; ne pas forcer une relation |
| Glossaire | 16 notices du guide : Esprit, Sujet, Principe, Relation, Association, Passion, Croyance, Habitude, Temps/mémoire/attente, Sympathie, Artifice/Institution, Règle générale, Fiction, Nature humaine, Finalité, Schématisme | Vérifier les correspondances exactes avec les entrées Atlas (les noms ne sont pas nécessairement identiques) ; conserver tous les régimes partagés |
| Rhizome | Hume↔DR, Whitman déjà visibles ; Kant, Nietzsche, James, institutions et agencements à contrôler | Relations réciproques qualifiées, non assimilation doctrinale |

## Principe pédagogique
Problème directeur : comment un esprit qui ne présuppose pas de sujet unifié devient-il capable d'anticiper et d'inventer des moyens d'agir ? Montrer l'articulation entre les principes d'association et de passion, non deux théories indépendantes. Ne pas confondre croyance causale et probabilité ; sympathie et impartialité ; convention et contrat ; fiction corrigible et fiction du Monde devenue principe ; mémoire et contraction temporelle. Le terme finalité ne signifie ni garantie providentielle ni preuve rationnelle de l'accord de la nature humaine avec la Nature. Les exemples nouveaux seront qualifiés comme illustrations éditoriales et non citations de Hume.

## Dépendance Nietzsche
La V10.92 est encore candidate au moment de ce repérage. La fermeture éditoriale de cette unité reste distincte d'une lecture intégrale nouvelle du texte de Deleuze et d'un test de compréhension par un lecteur humain. Ne pas déclarer ces vérifications acquises.

## V10.93 — carte-mère restaurée (3 décembre 2026)
La PR Nietzsche #29 est fusionnée (8746c357053ac0e100e3cbb630e49d09f6ccaeff). La branche préparatoire Hume divergeait de main (16 commits de retard) ; la présente branche repart de main après cette fusion. Le guide de sept pages a été relu de nouveau. Dans atlas1-pedagogie.js, les 14 lignes et leurs six cellules sont restituées selon le guide, avec numérotation intégrée, césures normalisées et notes †/‡. La source et le mode d'emploi distinguent le guide de l'édition primaire non recollationnée ; les exemples de préjugés sont signalés comme objets de critique. Les 14 renvois individuels et leurs références de sections sont conservés. Contrôle structurel avant écriture : 14 × 6, égalité après sérialisation des 84 chaînes avec la transcription manuelle, références inchangées, aucune modification hors du bloc work-es. Ce contrôle n'est pas une collation indépendante des chaînes ni un test navigateur. Test navigateur existant étendu : nombre de cellules, 11 cellules sentinelles, notes et 14 liens aller/retour ; résultats non encore observés. Cache renouvelé. Les 12 développements auteur, les 10 sections œuvre, les 10 routes, 7 interludes, 16 notices et raccords rhizomatiques restent à examiner transversalement. Ne pas clôturer Hume au stade de la carte.
