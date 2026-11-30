# Atlas 3 — T08 Grotowski V4 / V10.76 candidate

30 novembre 2026. Branche `atlas3-t08-grotowski-v4`. Base main `6cbf30e28d7f3896780fae7214cd8ca069331616`. Le moteur de rendu index.html (blob `c6aed518f2acfca2378d61d1aea9f4f071cc354e`) a été récupéré par fetch_blob (1 839 946 caractères) après échec de fetch_file, puis les scripts réellement chargés ont été identifiés. Le fichier index.html n'est pas modifié.

## Intégration
- `atlas3-fondations.js` : seule l'entrée docs.grotowski est remplacée ; 18 autres dossiers strictement identiques en JSON, suffixe du fichier préservé. 9 chapitres, 139 notices (32 premières lectures), 64 SVG (12 principales), 6 partitions (2 historiques conservées intégralement, 4 non testées), 13 confrontations, 34 repères. 548 boutons de notions (139 cibles distinctes), 70 sauts, 333 ID uniques dans le dossier. 1 009 553 octets UTF-8. L'ancien document exact est archivé dans grotowski-v4-legacy.json.
- `atlas3-reader.js` : traitement spécifique Grotowski, liens automatiques limités aux 32 notions de première lecture et exclus des figures/SVG ; index complet replié ; modale enrichie avec exemple, distinction et renvois. Un auto-renvoi de GR01 masqué dans la modale, registre original intact. Les autres cas du lecteur sont conservés.
- `service-worker.js` : seul le nom de cache devient atlas-v10-76-t08-grotowski-candidat-20261130. La liste CORE et le fonctionnement restent inchangés.

## Contrôles effectués
1. Syntaxe JavaScript des trois fichiers : 3/3 après relecture de la branche.
2. Test de la fonction réelle openEditorialTerm dans un DOM simulé : 139/139 fenêtres, définition/exemple/distinction/source ; 516 renvois de registre vérifiés dont 515 affichés et un auto-renvoi masqué. Aucun indice invalide.
3. Test simulé de jumpToSection : ouverture des details parents, focus du summary et défilement.
4. Rendu simulé avec le lecteur complet et les véritables données atlas3-content.js, atlas3-v15.js, atlas3-fondations.js : route atlas3/forme/grotowski, 64 figures SVG, 9 chapitres, 6 partitions, modale et index ; 333 905 caractères avant le masquage de l'auto-renvoi (qui ne change pas le rendu initial), 334 ID uniques. Comparaison exacte sur 54 autres routes Atlas 3 : zéro différence, zéro échec. Pas un test de navigateur complet.
5. Chromium isolé avec les fonctions de liaison/coordination de la branche, jeu de trois notices simplifié et cartes représentatives GR-M58, GR-M36, GR-M57 : 320, 390 et 1280 px, liens automatiques hors des SVG, SVG inchangés après liaison, ouverture des details, fenêtre et navigation entre notions, retour de focus, aucun débordement global dans le gabarit d'essai, défilement horizontal local sur écran étroit, aucun texte des trois cartes hors viewBox. Le chargement file:// a été bloqué par l'environnement ; le test a réussi par set_content. Le jeu n'est pas l'application entière et les styles de gabarit sont simplifiés. Le test Chromium ne couvre pas les 64 cartes.
6. Pas d'accès réseau au dépôt depuis le conteneur (DNS github.com non résolu) ; pas de test end-to-end sur site déployé, appareil mobile réel, service worker réel ni expérimentation des pratiques. Contrôles documentaires V2/V3 et dettes conservés.

## Diff et décision
Fichiers applicatifs modifiés : atlas3-fondations.js, atlas3-reader.js, service-worker.js ; aucune mutation des fichiers corpus Atlas 1/2. Les données Atlas 1/2 restent intactes mais leur exécution intégrale n'a pas été testée. Les vérifications statiques et isolées autorisent une intégration **candidate** ; vérifier le déploiement et l'usage réel avant de déclarer la version validée. Possibilité de retour par le commit de fusion et archive historique.
