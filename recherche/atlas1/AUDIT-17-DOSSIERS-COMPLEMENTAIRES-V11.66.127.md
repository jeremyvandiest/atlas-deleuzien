# Atlas 1 — Audit des 17 dossiers complémentaires
## V11.66.127 — identifier les statuts, retrouver les titres, préserver les lectures

### Périmètre et statut

Les 40 routes techniques de type œuvre ne représentent pas 40 livres distincts ni 40 cartes autonomes dans le catalogue. Aux 23 dossiers historiques s'ajoutent 13 œuvres originales de Nietzsche (la construction de son corpus exclut les recueils posthumes non voulus par l'utilisateur), le commentaire autonome de Pierre Klossowski, les deux commentaires spinozistes de Gilles Deleuze et une synthèse éditoriale de l'Atlas. La synthèse n'est pas un troisième livre de Deleuze.

Le catalogue Œuvres contient 24 entrées : 22 historiques après retrait de l'ancien regroupement Spinoza, Klossowski et la synthèse Spinoza. Les 13 titres originaux de Nietzsche demeurent dans son dossier auteur, rangés dans un registre unique ; le regroupement historique Spinoza reste accessible comme archive depuis le dossier auteur. Les deux commentaires de Deleuze restent consultables depuis les références de la synthèse ; toutes les routes anciennes restent valides.

### Inventaire observé

Source : rapport V11.33 EDITORIAL INVENTORY, navigateur V11.66.124, run 53319910124, job 165126049827. Les chiffres ci-dessous concernent la structure DOM rendue, pas le nombre canonique d'arguments ni une validation philosophique. Chaque dossier contient du texte de premier niveau et au moins un tableau.

| Dossier | Paragraphes détectés hors détails | Mots détectés | Tableaux DOM |
|---|---:|---:|---:|
| Nietzsche et le cercle vicieux — Klossowski | 53 | 2493 | 7 |
| La Naissance de la tragédie | 30 | 2177 | 8 |
| Considérations inactuelles | 26 | 1603 | 10 |
| Humain, trop humain | 96 | 4404 | 19 |
| Aurore | 38 | 1686 | 13 |
| Le Gai savoir | 44 | 2070 | 16 |
| Ainsi parlait Zarathoustra | 101 | 5016 | 68 |
| Par-delà bien et mal | 62 | 2894 | 21 |
| La Généalogie de la morale | 68 | 3674 | 29 |
| Le Cas Wagner | 24 | 1544 | 20 |
| Le Crépuscule des idoles | 72 | 3860 | 54 |
| L’Antéchrist | 51 | 2771 | 44 |
| Nietzsche contre Wagner | 26 | 1541 | 19 |
| Dithyrambes de Dionysos | 46 | 2814 | 18 |
| Spinoza et le problème de l’expression | 69 | 4870 | 6 |
| Spinoza. Philosophie pratique | 87 | 4293 | 10 |
| Spinoza — lecture unifiée de l’Atlas | 31 | 1452 | 1 |

L'ancien sélecteur d'inventaire reconnaissait 15 cartes accessibles sur 17 ; inspection de spPrSource et spUnifiedSource et tests existants : les deux autres cartes existent sous les identifiants a0-sp-pr-map (six chapitres) et a0-sp-unified-map (sept mouvements). L'instrument de contrôle était incomplet, et non le contenu. La troisième carte, a0-sp-ex-map, contient 22 entrées. Le sélecteur a été complété ; sa validation intégrale dépend de la CI V127. Aucune nouvelle carte n'est ajoutée inutilement.

### Corrections de navigation

- Dans Auteurs, les 13 titres initiaux de Nietzsche deviennent des alias de recherche du seul dossier Friedrich Nietzsche. Le registre et ses destinations sont conservés sans nouvelle carte.
- Dans Œuvres, les titres des deux livres de Deleuze sur Spinoza deviennent des alias de la seule lecture unifiée ; on peut donc retrouver les ouvrages depuis le catalogue avec ou sans ponctuation typographique.
- Les fils d'Ariane des deux lectures sources renvoient à leur synthèse ; l'archive historique revient au dossier auteur Spinoza. Les boutons de référence existants ne sont pas supprimés.
- Normalisation des variantes usuelles de ponctuation et des espaces dans la recherche des catalogues, sans modifier les titres affichés.

### Vérifications

Le test de routes contrôle le décompte des 40 dossiers (23 historiques, 17 complémentaires), les 24 entrées visibles du catalogue Œuvres, le registre à 13 destinations uniques, les alias, les trois cartes de Spinoza et les niveaux de fil d'Ariane. Le test navigateur recherche des œuvres originales et les deux titres spinozistes, puis suit les liens de retour à la synthèse et ouvre sa carte. La syntaxe et les différences locales sont contrôlées ; la CI demeure nécessaire. Pas de relecture intégrale des sources ni d'extension de corpus.

### Étape suivante

L'audit initial du corpus Œuvres couvre les 40 routes techniques ; préserver les résultats. Passer aux 107 dossiers auteurs (8 essentiels, 30 majeurs, 69 secondaires) par priorité et selon les six dimensions, en vérifiant d'abord les entrées, la qualité des transitions, la distinction des pensées propres et des transformations par Deleuze, puis les défauts concrets de présentation. Ne pas réécrire simplement pour augmenter les volumes.

