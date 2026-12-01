# T09 — Artaud V4b · validation partielle
1 décembre 2026. PR #14, branche atlas3-t09-artaud-v4. Code testé au SHA 16d0f8f076a80b0cfaa21e46e73adfa6bac136d2. Ne pas fusionner à ce stade.

## État GitHub
La branche candidate était à +6/-1 de main (6ff6d5c53e26bdc48ff6c8482c4e90c4ebb89653), PR ouverte en brouillon, mergeable=false. Le seul fichier modifié sur main depuis la base commune 47a8c443ac34133a89f28404a27601702fad63a3 est ATLAS_FEUILLE_DE_ROUTE.md ; aucun chevauchement avec les cinq fichiers modifiés dans la comparaison de la branche candidate. Ce constat n'est pas une résolution de la divergence. Aucun workflow PR retourné pour le SHA testé.

## Contrôles nouveaux exécutés sur le code GitHub réel
- Compilation du lecteur via Function ; exécution du registre Artaud : 112 notices, 112 ID distincts, 39 premières lectures, 337 renvois dont 337 concordent avec les ID cibles, 105 occurrences SVG.
- Service worker exécuté dans un environnement JS isolé avec CacheStorage, fetch, URL et événements simulés. Installation : CORE inclut atlas3-artaud.js ; requête script hors réseau : repli précaché ; HTTP 404 : repli précaché ; réseau OK : réponse réseau mémorisée ; panne suivante : réponse mémorisée. Les quatre scénarios réussissent. Pas une exécution réelle du service worker Chromium.
- Bloc de chargement asynchrone extrait du lecteur : création script ./atlas3-artaud.js async=true ; onload sur route Artaud déclenche render une fois ; onload sur route Grotowski ne déclenche pas render ; onerror émet un avertissement. DOM et callbacks simulés.
- Les 55 routes comparées dans le rapport V4a et les 19 fondations préservées sont des résultats antérieurs, non réexécutés ici. Le récapitulatif conversationnel V4a indiquait 48 routes ; le rapport de branche et la PR en indiquent 55.

## Blocage et critères avant V4c
Chromium est installé mais git ls-remote vers github.com échoue avec Could not resolve host. Pas de copie locale complète ni de test navigateur. Aucun test visuel mobile, focus, clic DOM, navigation réelle, chargement réseau, activation/cache PWA réel, ou contrôle Atlas 1/2 en navigateur effectué. Le cache réel doit aussi être testé à froid et après mise à jour. Maintenir PR en brouillon ; résoudre la divergence sans écraser la feuille de route, puis vérifier ces scénarios dans un navigateur avant fusion/publication. Aucun changement de code applicatif dans ce commit documentaire. Les quatre partitions restent non expérimentées humainement et les dettes documentaires de V4a subsistent.
