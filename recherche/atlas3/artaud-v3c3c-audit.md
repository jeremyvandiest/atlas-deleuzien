# T09 — Artaud V3c3c : audit graphique
1 décembre 2026. Aucune modification du lecteur.

## Révision
Bibliothèque V3c3c (600d7db) : 105 cartes, texte des blocs, titres, descriptions et repères conservés, comparaison après réassemblage des chaînes. Le titre passe de 19 à 21 unités, les titres des blocs de 15 à 15–17, le texte courant de 13 à 15, les repères de 11 à 12. Bifurcations clarifiées, huit topologies conservées, aucune nouvelle lecture primaire. Contrôle métrique sur 105 cartes à partir des avances de glyphes Arial mesurées en Chromium local à 1000 px, arrondies au supérieur, crénage désactivé ; les marges verticales sont estimées. 1322 lignes, 394 boîtes, aucune sortie calculée, marge minimale estimée 6 unités, 315 ID uniques, 65 références de marqueurs valides, une réduction locale de titre. Une première tentative a échoué sur un mot long ; répartition et taille des titres ajustées avant sauvegarde. Ces contrôles ne prouvent pas le rendu de tous les navigateurs.

## Échantillon de rendu réel
Chromium 144.0.7559.96, Playwright, environnement local. Le réseau local ne permet pas de récupérer le fichier GitHub directement ; trois SVG ont été transférés depuis la réponse du connecteur et comparés par longueur et FNV-1a au blob sauvegardé ab251462446e36d15ccfd508853461b6e31f5dbd. Correspondance des trois : AR-M01 2253 caractères, 62a9c25b ; AR-M56 2297, 92cc705f ; AR-M73 2875, 91eae493. SHA256 des chaînes testées : cd4581cfac9d88b8a9f2048ca2e0c3d2c621472739eabe29e934bd46660ec61b ; b86891fa4d3a8f63ecbb9f30a7c0b5ddf1b247425e6ba94721b2dbd19f607dba ; 0b5cdd28796651dfe2c48802a2ce65206131fceff039d917c959387935e25e5a (dans cet ordre).

| Fenêtre | Cartes | Blocs texte mesurés | Sorties de boîte / débordements horizontaux | Corps minimal |
|---|---:|---:|---:|---:|
| 320 | 3 | 29 | 0 | 12,25 px |
| 390 | 3 | 29 | 0 | 15,17 px |
| 540 | 3 | 29 | 0 | 20,42 px |
| 768 | 3 | 29 | 0 | 14,25 px |
| 1024 | 3 | 29 | 0 | 12,58 px |

Capture 320 px inspectée localement. Test du sous-ensemble avec la CSS de grille révisée, pas de test du HTML complet ni de toutes ses interactions. Aucun test Safari/iOS, aucune mesure auprès d'utilisateurs. Le contrôle des chevauchements de lignes est ajouté dans la galerie, non exécuté sur les 105 cartes. Les tracés graphiques n'ont pas tous été inspectés.

## Galerie et export
Galerie 3b4c073 : 105 articles/105 SVG relus après sauvegarde. Recherche accent-insensible, filtre, agrandissement avec ID de clone préfixés, export individuel et bouton mesurant boîtes et chevauchements de lignes dans le navigateur. Script `artaud-export-svg.py` (58a85f3) : export local sans remplacement de fichiers divergents, analyse XML et références de marqueurs, manifeste SHA256. Script écrit mais non exécuté sur la bibliothèque intégrale ; aucun fichier SVG séparé committé. Commande depuis la racine du dépôt : `python recherche/atlas3/artaud-export-svg.py recherche/atlas3/artaud-v3c3c-cartes.json recherche/atlas3/artaud-cartes`.

## Suite
V3c4 : rédiger intégralement AR-P01–04, vérifier les liens, distinguer propositions d'Atlas et exercices historiques ; aucune validation humaine présupposée. V4 : intégration en branche, contrôle navigateur complet et lecteur, publication après contrôle. Atlas 1/2 préservés.
