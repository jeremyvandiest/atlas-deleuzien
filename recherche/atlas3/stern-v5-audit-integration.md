# T02 — Daniel Stern V5 : intégration candidate et lecteur partagé
29 novembre 2026. Branche atlas3-t02-stern-v5, base main f73c741. Données V4 conservées ; aucune nouvelle lecture primaire, ni clôture documentaire.

## Intégration
- Un lecteur de recherche commun (researchPage, openResearchTerm, researchPartition) dessert Schmitz et Stern ; conserver l'ancienne API openSchmitzTerm comme adaptateur. Les corpus et les huit SVG de Schmitz restent inchangés ; Stern a ses propres treize figures pédagogiques. Les données V4 sont copiées automatiquement dans le lecteur lors de cette écriture ; à régénérer si le JSON change. À terme externaliser le registre des données plutôt que continuer à augmenter le fichier principal.
- Accueil : deux entrées sous « Approfondir une question » (corps/espace et temps/relation). Stern : huit chapitres, huit approfondissements repliables, lexique hiérarchisé 15/20/11, 33 liens dans les paragraphes, 46 modales, 24 références avec statut documentaire, deux partitions. Les treize figures SVG sont effectivement codées, pas seulement spécifiées. Mise en page responsive proposée à 280 unités de largeur, sans obligation de défiler horizontalement ; aucune mesure visuelle réelle encore.
- Passerelles : 16 destinations uniques Stern, retours depuis Schmitz, sept chapitres existants, Ansa/Gendlin/Winnicott/Jung, Meisner/Chekhov et eidogonie. Les liens de retour sont ajoutés dans le code ; les routes complètes n'ont pas toutes été exercées en navigateur.
- Cache candidat atlas-v10-67-t02-stern-candidat-20261129 ; CSS limité à Atlas 3. Aucun fichier de corpus Atlas 1/2 modifié.

## Contrôles effectivement exécutés
- Compilation JS lecteur et service worker : OK.
- Exécution du lecteur de la branche avec atlas3-content.js, atlas3-v15.js, atlas3-fondations.js réels et shell/DOM simulés : 8 chapitres, 8 approfondissements, 13 figures SVG, 2 partitions, 24 liens sources, hiérarchie lexicale 15/20/11, 264 références ST valides, 33 liens inline résolus après correction. 16 destinations contextuelles vérifiées dans les données, pas test de clic réel.
- 46 modales Stern et 32 modales Schmitz, 78 retours du focus simulés, navigation arrière interne Stern ST01→ST03→ST01 et Schmitz SCH01→SCH02→SCH01 ; Schmitz 7 chapitres / 8 figures maintenus ; deux entrées accueil.
- Comparaison main/branche avant audit : uniquement atlas3-reader.js, atlas3.css et service-worker.js modifiés.
- Chromium installé localement mais résolution DNS raw.githubusercontent.com impossible ; pas de transfert direct du lecteur vers le navigateur de travail. Aucun test visuel des SVG, Safari, navigation complète, cache hors ligne ou Pages réalisé. Ne pas présenter le résultat comme publié. Contrôler surtout chevauchement texte/courbe, lisibilité à 320/390/768 px et retour tactile.

## Suite
V6 : vérifier visuellement les figures, corriger si besoin, contrôler le shell et le cache dans la mesure des accès, décider fusion puis clôture éditoriale avec réserves V4. Le corpus de 1985 et 2010 n'est pas intégralement collationné ; monographie 2004 non obtenue. T03 Simondon reste en attente. Ne pas recommencer Stern.
