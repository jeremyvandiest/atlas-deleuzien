# Atlas 1 — Première passe des huit auteurs essentiels
## V11.66.128 — lisibilité et cohérence sans étendre les œuvres

Le programme quitte l'inventaire des 40 dossiers d'œuvre et passe aux 107 auteurs (8 essentiels, 30 majeurs, 69 secondaires). Les chiffres de base proviennent de l'inventaire DOM navigateur V11.66.124 (run 53319910124, job 165126049827). Comparer les volumes aide à identifier les dossiers à inspecter, mais ne mesure ni la conformité DA APP ni la qualité du texte.

| Auteur | Paragraphes hors détails détectés | Mots détectés | Tableaux DOM |
|---|---:|---:|---:|
| David Hume | 22 | 1246 | 1 |
| Immanuel Kant | 26 | 1262 | 1 |
| Friedrich Nietzsche | 37 | 1859 | 2 |
| Henri Bergson | 97 | 3437 | 224 |
| Les Stoïciens | 97 | 2383 | 53 |
| Karl Marx | 113 | 2580 | 46 |
| Baruch Spinoza | 27 | 2335 | 143 |
| Pierre Klossowski | 9 | 395 | 0 |

### Diagnostic et interventions

- Hume, Kant et Nietzsche : leurs architectures rédigées et approfondissements existants sont préservés (5, 6 et 7 mouvements auteur). Les 18 références directes de premier niveau sont déplacées telles quelles dans les panneaux documentaires de fin de lecture, comme pour les œuvres correspondantes.
- Spinoza : architecture auteur et carte déjà présentes, lectures propres et synthèse distinctes, références et liens conservés. Ne pas réintroduire des doublons.
- Bergson : appareil important et corpus original déjà étudié ; il convient de vérifier son entrée auteur par rapport à l'étalon issu du Bergsonisme, non de refaire le commentaire de l'œuvre validée.
- Stoïciens et Marx : corpus originaux existants et nombreux dossiers détaillés. Le contrôle ultérieur doit se concentrer sur la continuité d'une introduction conceptuelle, l'ordre de présentation et la hiérarchie des corpus, et non ouvrir de nouvelles lectures.
- Klossowski : 4 moments existants avec huit paragraphes, aucun tableau dans l'inventaire. C'est l'intervention éditoriale de cette version.

### Pierre Klossowski

Les huit paragraphes existants restent en place, enrichis de huit paragraphes de médiation (16 au total) : situations concrètes, précisions conceptuelles, transitions. Une carte à quatre mouvements permet de suivre le passage de la fluctuation à l'attribution au moi, de la singularité aux signes, de l'expérience du retour à sa formulation, puis aux transformations distinctes dans Différence et répétition, Logique du sens et L'Anti-Œdipe. Huit notions existantes sont accessibles dans le volet contextuel replié (aucune définition nouvelle). Les deux liens vers le livre et les anciens raccords restent conservés. Les onze repères de début de chapitre de Nietzsche et le cercle vicieux sont déplacés dans le panneau final de l'œuvre, sans perte de pagination ni de commentaires.

L'analyse reprend le corpus éditorial déjà intégré en V11.39, notamment la carte, les chapitres « Les états valétudinaires à l'origine d'une sémiotique pulsionnelle », « L’expérience de l’Éternel Retour », et la note additionnelle à la sémiotique de Nietzsche. Elle ne revendique pas de lecture intégrale nouvelle des œuvres littéraires ou de La Monnaie vivante. Les exemples sont des médiations originales de l'Atlas, non des exemples attribués à Klossowski. Ne pas confondre son commentaire de Nietzsche et les trois constructions deleuziennes ; ne pas assimiler l'expérience du retour à une prescription de détresse.

### Validation

Contrôles syntaxiques locaux ; test de routes pour les huit auteurs, la carte Klossowski, les seize paragraphes, les huit notices contextuelles, les 18 références auteur et les onze références de l'œuvre. Contrôles de navigation et d'ouverture des panneaux dans le navigateur. Corrige également les tests V127 qui appelaient par erreur des variables privées du lecteur (le journal navigateur V127 indiquait « nietzscheOriginalWorks is not defined » et des défauts de comptage consécutifs). Les valeurs de contrôle historiques de raccords sont maintenues ; le test recourt à sa propre liste attendue. CI V128 nécessaire pour confirmer.

### Suite

Inspecter spécifiquement Bergson auteur, puis Marx et les Stoïciens : cohérence de l'entrée, de la carte, du texte suivi et des corpus existants. Poursuivre ensuite les auteurs majeurs. La présente passe n'est ni une relecture exhaustive des huit auteurs ni un verdict de conformité qualitative ; elle concerne le repérage et les quatre auteurs où l'intervention précise est démontrée.

