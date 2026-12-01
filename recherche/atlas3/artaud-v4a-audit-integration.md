# T09 — Artaud V4a · adaptation au moteur réel
1 décembre 2026. Branche `atlas3-t09-artaud-v4` ; base main 47a8c443ac34133a89f28404a27601702fad63a3. Version de cache candidate V10.77. Pas de fusion à ce stade.

## Adaptation
- `atlas3-artaud.js` : nouveau fichier autonome issu de V3c4 et de la bibliothèque SVG V3c3c (blob ab251462446e36d15ccfd508853461b6e31f5dbd). 10 chapitres, 112 notices dont 39 de première lecture, 105 SVG, 53 confrontations, 74 repères, quatre partitions rédigées mais non expérimentées, quatre parcours. Le texte des notices et les ID sont conservés ; les renvois sont convertis en indices de modales et leurs ID d'origine conservés. Le corpus et les dettes documentaires ne sont pas déclarés intégralement collationnés.
- `atlas3-v15.js` : ajout d'une fiche forme et d'un repère bibliographique, sans réécriture du JSON préexistant. Artaud absent de ce registre avant l'ajout. Les liens depuis les chapitres généraux et salons ne sont pas ajoutés pour conserver leurs rendus.
- `atlas3-reader.js` : ajout à la bibliothèque des formes complémentaires, route existante forme/artaud, index complet replié, notices riches sur le modèle de Grotowski, liaison automatique limitée aux notions essentielles, exclusion des SVG et figures. Chargement asynchrone du nouveau fichier par le lecteur ; fiche courte si indisponibilité, actualisation de la route Artaud après chargement. Ce choix évite de grossir ou réécrire atlas3-fondations.js ; implique un asset supplémentaire chargé par le lecteur.
- `service-worker.js` : cache V10.77, ajout du fichier à CORE et à la stratégie de repli Atlas 3. Pas de modification des corpus Atlas 1/2, d'index.html, des 19 dossiers fondateurs ni du CSS.
- 15 boutons transversaux vers les six territoires constitués Ansa, Gendlin, Winnicott, Grotowski, Schmitz, Simondon. Canguilhem et Blanchot restent des amorces de territoires non constitués.

## Contrôles reproductibles effectués avec le JavaScript réel
Fichiers lus sur la branche et exécutés dans un environnement JS isolé, données réelles atlas3-content.js, atlas3-v15.js, atlas3-fondations.js et lecteur ; shell et DOM de modale simulés. Le service worker a été compilé syntaxiquement, non exécuté dans un navigateur. Aucun test de liaison via createTreeWalker, d'événement de clic DOM, de style, d'ouverture effective des details ou de chargement réseau.
- Rendu route atlas3/forme/artaud : 600269 caractères HTML, 105 SVG, 578 ID uniques, 382 cibles de sauts présentes.
- 112/112 modales simulées avec 337 renvois, indices et ordre identiques aux renvois du registre. 15 liens transversaux, six routes de destination rendues.
- 55 autres routes : HTML identique avant/après en simulation ; 19 dossiers fondateurs identiques ; contenu V15 identique après retrait des deux nouvelles entrées. L'accueil contient la nouvelle entrée Artaud ; changement voulu. Pas une garantie E2E ou test de l'intégralité des Atlas 1/2.
- Les quatre fichiers applicatifs concernés sont atlas3-artaud.js, atlas3-v15.js, atlas3-reader.js et service-worker.js.

## Ouvert avant fusion
V4b : tests navigateur du lecteur (ouverture et retour de focus, liens automatiques et SVG intacts, partitions, navigation, responsive, chargement asynchrone et cache), autant que l'accès le permet. L'accès réseau local au dépôt a été bloqué dans V3c3c ; le contrôle de trois SVG isolés à cinq largeurs ne remplace pas un test de l'application. Les dettes documentaires et l'absence d'expérimentation humaine restent visibles. Ne pas déclarer la version validée ou publiée avant vérification. La PR est préparée en brouillon.
