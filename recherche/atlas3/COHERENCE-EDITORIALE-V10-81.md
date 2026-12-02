# Atlas 3 — V10.81 : cohérence éditoriale commune
2 décembre 2026. Base V10.80 fusionnée d57f82a, PR #17.

## Réalisé
- Sommaire filtrable sans plafond arbitraire de 100 entrées, recherche accent-insensible sur les titres sélectionnés, nombre de résultats et état aria-expanded.
- Accès à l'essentiel et liens vers les territoires déjà attribués à chaque dossier ; pas de rapprochement philosophique nouveau implicite.
- Hiérarchie typographique, distinction situation/pensée/distinction, cibles tactiles de 44px sur les nouveaux contrôles, focus visible, retour à l'essentiel, adaptation des légendes et liens précédent/suivant.
- Cache V10.81.
- Contrôles Chromium étendus aux 37 entrées, quatre largeurs, filtrage du sommaire, liens de territoire, captures à 390px. Les assertions portent sur le débordement de l'entrée commune, non sur l'ensemble des figures internes.

## Vérifié avant PR
Syntaxe JavaScript des trois fichiers JS modifiés : OK. SHA des six fichiers de corpus atlas3-nectar, atlas3-content, atlas3-v15, atlas3-fondations, atlas3-artaud, atlas3-bataille identiques à main. Le lecteur est textuellement identique hors fonctions a3Nectar et a3ReadingIndex. Aucun fichier Atlas 1/2 modifié.

## Limites et suite
Les tests navigateur de cette version restent à exécuter sur CI ; pas de déploiement public ni contrôle Safari réel affirmé. La cartographie fine des concepts, le catalogue transversal des partitions et l'audit philosophique des 37 dossiers restent à développer. Le filtre de sommaire porte sur les titres indexés, non sur tout le texte du corpus. Les figures originales sont préservées, non toutes redessinées ni validées sur mobile. Les rapprochements par territoire n'impliquent pas une équivalence doctrinale. Les dettes documentaires précédentes demeurent. Pas de pilotes : toute amélioration commune s'applique aux 37 dossiers.
