# T07 — Bardo V5 : intégration candidate
30 novembre 2026. Branche atlas3-t07-bardo-v5, base main 4194161017299220e35c80b8ecf34365c12be316 ; dernier commit applicatif ee21847f3021ecff4a31be86490c34a8814a8097. Pas de fusion ni publication Pages. Registre V4 intact, pas de nouvelle lecture primaire.

## Intégration
- Entrée septième dossier de recherche dans « Approfondir une question » ; route canonique atlas3/recherche/bardo, alias atlas3/approche/bardo. Lecteur commun et modales réutilisés. 8 chapitres, 135 notices, 37 comparaisons, parcours facultatif de 36 notices, 7 groupes, 83 repères de sources (56+27), 8 partitions/propositions en 6 familles et 2 variantes.
- 12 cartes historiques prioritaires rendues en SVG et 3 synthèses BT-X01–03 implémentées : 15 figures distinctes. Les 65 cartes historiques restent consultables ; 53 sous forme textuelle seulement. Il ne s'agit pas de 65 SVG. 31 occurrences SVG dans le HTML généré, car certaines figures sont répétées entre chapitres et galerie. V6 doit vérifier la pertinence graphique, les dimensions et la lisibilité, notamment M01, M08, M65 et les trois synthèses ; réduire les répétitions si utile.
- Distinction explicite des registres dans les modales et comparaisons. Les limites documentaires sont consultables dans une section repliable : Natural Liberation 83/194 pages continues selon les cahiers antérieurs, lectures comparatives ciblées, collation tibétaine incomplète. Pas de validation empirique des exercices.
- Six destinations transversales : Stern, Simondon, Von Franz, Hillman, Michaux, Schmitz ; liens réciproques dans leurs pages. Pas de modification des notices de ces dossiers.
- Cache candidat atlas-v10-75-t07-bardo-candidat-20261130 ; pas de test CacheStorage réel.

## Contrôles exécutés
Compilation JavaScript du lecteur et du service worker par Function. Exécution des scripts réels atlas3-content.js, atlas3-v15.js, atlas3-fondations.js et atlas3-reader.js dans un environnement simulé (shell, DOM, navigation, focus). 8 chapitres, 135 identifiants de notices uniques, 135 ouvertures de modales, 135 parcours vers une notice associée puis retour, fermeture et restauration simulée du focus. Route canonique et alias produisent un HTML identique. Portail présent.
6/6 destinations transversales rendues et 6/6 liens retour présents ; nombre d'occurrences SVG des dossiers antérieurs conservé : Stern 13, Simondon 17, Von Franz 18, Hillman 18, Michaux 18, Schmitz 16. Ces résultats ne prouvent pas l'absence de régression visuelle.
Comparaison main/branche avant création de ce cahier : 4 commits, uniquement atlas3-reader.js et service-worker.js modifiés. Aucun corpus Atlas 1, Atlas 2 ni fondations modifié. Pas de changement CSS : réemploi des styles SVG communs.

## Limites et V6
Pas de rendu navigateur réel ni de vérification visuelle des SVG, du shell, du mobile Safari/iPhone, des événements clavier réels, de l'installation PWA ou de Pages. Contrôler tailles 320/390/540/768/1024, contraste et débordements, navigation et focus au clavier ; inspecter chaque figure, les sources et l'ergonomie des 135 notices, décider si les 53 repères textuels nécessitent des SVG supplémentaires. Ne pas annoncer fusion ni déploiement avant validation. La V2 documentaire demeure ouverte, V3/V4/V5 conditionnelles. Aucun nouveau territoire à entamer avant clôture technique du Bardo.
