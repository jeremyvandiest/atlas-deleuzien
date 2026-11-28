# T01 — Schmitz V5 : intégration candidate et audit
29 novembre 2026. Branche `atlas3-t01-schmitz-v5`, base 227a02a. Ne pas confondre intégration en branche et publication Pages.

## Résultat
- Dossier V4 canonique conservé (Markdown et JSON) ; snapshot généré depuis le JSON dans atlas3-reader.js, à régénérer en cas de changement de données. Sept chapitres, 32 notions, une partition originale, neuf références documentaires et huit cartes SVG distinctes.
- Accueil Atlas 3 : entrée « Approfondir une question » après les cinq fondations. Route atlas3/recherche/schmitz. Liens contextuels depuis chapitres 01,02,03,10,13 et Michael Chekhov ; retour vers les chapitres et approches pertinentes. Les notions ouvrent une modale avec définition, exemple, distinction, renvois et retour ; lexique complet accessible. Les renvois sont présentés sous les développements et les cartes, pas en liens automatiques dans les phrases.
- Figures responsives avec titres, description accessible et légendes. Styles confinés à Atlas 3 ; cache du shell incrémenté. Aucun changement aux corpus Atlas 1/2.

## Tests réellement exécutés
- Compilation JavaScript par new Function du lecteur et du service worker : OK.
- 32 identifiants distincts, 203 références SCH résolues dans le JSON source : OK.
- Exécution JavaScript du lecteur de la branche avec les données réelles atlas3-content.js et atlas3-v15.js, shell et DOM simulés : route Schmitz, sept chapitres, huit SVG, partition, neuf liens sources, lexique, réserve documentaire et entrée d'accueil : OK.
- Ouverture/fermeture des 32 modales et retour du focus simulé : OK ; chaîne SCH01 → SCH02 → retour SCH01 : OK.
- Aucun test navigateur réel ni mobile, aucune mesure visuelle des SVG, aucune vérification des gestes tactiles ou fonctionnement hors connexion. Les tests simulés ne remplacent pas ceux-ci. Vérifier liens contextuels sur les pages réelles, ouverture/repli et retour, contraste et largeur des figures à 320/390/768 px, mise à jour depuis ancien cache, non-régression Atlas 1/2.

## Décision éditoriale
Le noyau V4 est candidat cohérent sur le corpus accessible ; ne pas prétendre à une lecture intégrale des monographies. S2 pages restantes, S3/S4/S8, S7 relecture et S3a restent des dettes explicites. Aucun nouveau texte primaire lu dans V5. Pas de clôture T01 définitive ou de déploiement sur main avant contrôle réel ; T02 Stern reste en attente. La prochaine session doit d'abord vérifier le rendu de la branche et décider publication/clôture éditoriale avec ces réserves. Ne pas refaire le dossier.
