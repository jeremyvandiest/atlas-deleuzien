# Atlas 0 — laboratoire V11, prototype 0.1

Le démonstrateur s'ouvre depuis la quatrième porte de l'accueil et le menu, ou par `#/atlas0/work-bergson`. Le parcours par défaut est Le Bergsonisme. Les six catégories servent à essayer la grammaire commune avec les vrais catalogues d'Atlas 1. Les autres dossiers sont des rendus expérimentaux génériques, non des rénovations V11 individuellement validées.

## Contrat de non-régression

- Aucun fichier de texte, dictionnaire, dossier, carte-mère ou source d'Atlas 1 n'est modifié. On invoque le même gestionnaire de page, avec le contexte original, puis on présente son contenu dans une enveloppe isolée.
- Les sept tableaux LOCK de Bergson et leurs 159 cellules restent dans le DOM : la carte s'ouvre à la demande ; le mode fiches sur mobile et comparatif ne dupliquent pas les données.
- Les textes et les renvois conservent leurs fonctions. Seuls les contrôles historiques redondants sont remplacés dans le laboratoire ; les définitions automatiques répétées dans une section redeviennent du texte.
- Atlas 1, 2, 3 et Atelier conservent leurs routes et leurs rendus. Les préférences du laboratoire ont une clé localStorage dédiée.
- Les versions V10.399 et V10.400 constituent des travaux philosophiques séparés. Le prototype repose sur la branche principale constatée au démarrage et consomme la version du corpus installée, sans modifier ou dupliquer ces travaux.

## Prototype fonctionnel

Fil d'Ariane, retour au passage pour sauts internes et navigation de dossier en dossier, mémoire locale de lecture et des volets, sommaire desktop/mobile, mode calme, carte-mère, menu des volets, fermeture locale et fermeture persistante pendant un volet long, affichage comparatif/fiches, glossaire contextualisé, index alphabétique, recherche et filtres, catalogues distincts, sources conservées, accès au dossier d'origine via la sortie du laboratoire puis Atlas 1.

## Contrôle

Le test navigateur dédié vérifie les passages et cellules conservés, les interactions principales, l'absence de débordement à quatre largeurs, l'accès aux six catégories, le retour au corpus historique et le lien direct. Il produit des captures 1280 et 390 px. Le prototype exige encore une appréciation humaine de la DA et de la lisibilité et des tests réels Safari/iOS, en plus de Chromium. Ce n'est pas la V11 intégrale ni une validation des 147 dossiers.
