# T01 — Hermann Schmitz V6 : clôture éditoriale proposée, contrôle ciblé
29/11/2026. Suite de V5. Corpus V4 inchangé : 7 chapitres, 32 notices, 203 renvois, une partition, 9 références, 8 cartes.

## Corrections V6
- Deux compositions SVG pour chaque carte, avec affichage exclusif selon largeur (seuil 540 px), textes repliés et caractères agrandis sur téléphone ; deux ramifications à trois colonnes redistribuées en hauteur. Une seule figure logique et un seul jeu de renvois par carte.
- 24 liens ciblés vers les notions dans les paragraphes des sept chapitres, sans remplacement dans le HTML. Les boutons conservent la modale et le retour de focus existants.
- Version du cache du shell atlas-v10-66-t01-schmitz-20261129 ; Atlas 1 et 2 inchangés dans le diff.

## Contrôles exécutés
- Chromium 144 via Playwright, page locale de contrôle reproduisant le rendu SVG V6, les dispositions et styles pertinents (pas application complète) : 320, 390, 540, 768, 1024 px. Huit SVG visibles pour chaque largeur ; aucune étiquette hors de sa boîte par getBBox ; aucun débordement horizontal. Taille minimale mesurée à 320 px : 11,94 px. Les autres tailles minimales sont supérieures à 15 px. Capture 390 px réalisée. Pas de test Safari iOS ni de test d'accessibilité exhaustif.
- Exécution du lecteur réel de la branche avec les données réelles et shell/DOM simulés : 7 sections, 8 figures avec 8 variantes mobiles et 8 larges, 203 renvois valides, 24 liens inline valides, partition, lexique, 9 liens sources, accueil : OK. 32 ouvertures/fermetures de modales avec retour de focus simulé et retour SCH01→SCH02→SCH01 : OK. Syntaxe lecteur et service worker OK.
- Accès réseau du conteneur à github.com impossible (DNS), URL GitHub Pages inaccessible via outil web ; index.html renvoyé vide par connecteur même en base64. Aucun contrôle du shell complet en navigateur, ni du déploiement Pages, ni du cache PWA réel. Ne pas confondre fusion Git avec mise en ligne vérifiée. La mise à disposition sur main est envisagée après contrôle du diff et fusion réussie ; contrôle d'usage réel restant.

## Décision de périmètre
Clôture éditoriale T01 sur corpus accessible uniquement : aucune prétention d'exhaustivité ou de nouvelle lecture. S2 pages restantes, S3/S4/S8, S7 relecture, S3a restent des dettes identifiées. Le contenu V4 ne doit pas être reconstruit sans motif. Après fusion confirmée, T02 Stern peut démarrer (territoire suivant), avec contrôle d'usage de T01 encore ouvert et à traiter si régression constatée. Aucune nouvelle source primaire lue en V6. Ne pas effacer le registre historique.
