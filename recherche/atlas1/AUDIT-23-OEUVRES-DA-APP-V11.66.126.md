# Atlas 1 — Audit des 23 dossiers d'œuvre historiques
## V11.66.126 — clôturer une passe de rénovation, non étendre le corpus

**Périmètre.** Les 23 entrées historiques de la carte Atlas 1, distinctes des 40 dossiers de type œuvre rendus dans le catalogue technique actuel (les extensions comprennent notamment les lectures originales de Nietzsche et les entrées de synthèse ou commentaires de Spinoza). Il ne s'agit pas de 40 livres distincts. L'étalon est la double architecture du Bergsonisme : lecture continue intelligible, puis appareil approfondi, sans multiplier les appels à quitter le fil. L'audit n'est pas une nouvelle collation du texte intégral de chaque édition.

### Inventaire effectivement rendu

Base observée : test navigateur « Atlas 1 V11 reader browser » de V11.66.124, run 53319910124, job 165126049827, rapport V11.33 EDITORIAL INVENTORY, réussi. Les 23 lignes ont toutes une carte accessible, du texte hors des panneaux repliés et au moins un tableau. Les nombres ci-dessous sont les paragraphes et mots hors détails produits par le sélecteur d'inventaire et les tableaux DOM (y compris les annexes). Ils permettent d'inspecter l'architecture, **ne constituent ni un décompte canonique des arguments ni une mesure de la qualité philosophique**. Une même matrice peut être détectée par son contenant et son enveloppe ; on ne déduit donc pas de cet inventaire deux cartes distinctes par dossier.

| Dossier | Paragraphes détectés | Mots détectés | Tableaux DOM |
|---|---:|---:|---:|
| Artaud — Théâtre et son Double | 75 | 4126 | 77 |
| Empirisme et subjectivité | 30 | 1929 | 2 |
| Nietzsche et la philosophie | 27 | 1301 | 1 |
| La philosophie critique de Kant | 23 | 1054 | 6 |
| Proust et les signes | 46 | 3495 | 71 |
| Le Bergsonisme | 64 | 3977 | 47 |
| Présentation de Sacher-Masoch | 50 | 2471 | 62 |
| Cahiers de Royaumont — Nietzsche | 77 | 2943 | 139 |
| Spinoza (entrée historique) | 171 | 5418 | 14 |
| Différence et répétition | 43 | 3929 | 54 |
| Logique du sens | 42 | 4689 | 131 |
| L'Archéologie du savoir | 82 | 3663 | 76 |
| L'Anti-Œdipe | 34 | 4184 | 245 |
| Kafka | 38 | 3278 | 56 |
| Mille Plateaux | 34 | 3136 | 106 |
| Francis Bacon. Logique de la sensation | 70 | 3223 | 20 |
| Baudrillard (dossier historique) | 106 | 5088 | 118 |
| Cinéma I–II (dossier commun) | 123 | 7344 | 39 |
| Foucault | 38 | 2185 | 30 |
| Le Pli | 74 | 3516 | 59 |
| Qu'est-ce que la philosophie ? | 47 | 3937 | 97 |
| L'Épuisé | 50 | 2870 | 48 |
| Critique et clinique | 74 | 3463 | 159 |

### Corrections ciblées

Présence de repères bibliographiques directement dans le premier niveau de quatre lectures : sept chez Hume, cinq chez Kant, six dans Nietzsche et la philosophie, vingt-quatre pour les interventions et discussions de Royaumont. Ces 42 nœuds de source, intitulés associés et textes sont regroupés en fin de contenu dans un panneau replié « Sources des passages étudiés », accessible par le sommaire. Les autres annexes, cartes LOCK, tableaux, commentaires, renvois dans les approfondissements et parcours demeurent inchangés. Le plan de cinq groupes d'actes de Royaumont est lui aussi replié par défaut ; ses boutons et destinations sont préservés. Aucun doublon des sources n'est produit.

### Contrôles de non-régression

- Inventaire des 23 historiques par identifiant stable, cartes accessibles, texte de premier niveau et présence de tableaux.
- Pour chaque lecture corrigée : nombre de passages conservé, référence déplacée sous le bon intitulé, absence d'une référence directe après le passage, panneau final fermé par défaut.
- Test navigateur de l'ouverture des sources et du plan, ainsi que du débordement horizontal sur mobile.
- Les contrôles existants de cartes, glossaire, retours ciblés et contenu historique sont maintenus. La validation de la présente version dépend de la CI ; le succès mentionné ci-dessus ne concerne que la base V124.

### Suite

Examiner les 17 entrées techniques supplémentaires avec la distinction œuvre autonome / commentaire / synthèse, leur organisation dans Auteurs et Œuvres et les éventuels doublons de parcours. Puis traiter les 107 dossiers auteurs par priorité et les dimensions transversales avec le même principe : vérifier et préserver avant de reprendre, et corriger les défauts constatés. Aucun élargissement de corpus ici. La vérification sémantique approfondie et l'expérience réelle d'un lecteur novice demandent d'autres contrôles que les seuls tests structurels.
