# Atlas 0 — laboratoire V11, prototype 0.6

Le démonstrateur s'ouvre depuis la quatrième porte de l'accueil et le menu, ou par `#/atlas0/work-bergson`. La porte d’accueil ouvre le laboratoire ; le lien direct ouvre Le Bergsonisme. Les six catégories servent à essayer la grammaire commune avec les vrais catalogues d'Atlas 1. Les autres dossiers sont des rendus expérimentaux génériques, non des rénovations V11 individuellement validées.

## Contrat de non-régression

- Aucun fichier de texte, dictionnaire, dossier, carte-mère ou source d'Atlas 1 n'est modifié. On invoque le même gestionnaire de page, avec le contexte original, puis on présente son contenu dans une enveloppe isolée.
- Les sept tableaux LOCK de Bergson et leurs 159 cellules restent dans le DOM : la carte s'ouvre à la demande ; le mode fiches sur mobile et comparatif ne dupliquent pas les données.
- Les textes et les renvois conservent leurs fonctions. Seuls les contrôles historiques redondants sont remplacés dans le laboratoire ; les définitions automatiques répétées dans une section redeviennent du texte.
- Atlas 1, 2, 3 et Atelier conservent leurs routes et leurs rendus. Les préférences du laboratoire ont une clé localStorage dédiée.
- Les versions V10.399 et V10.400 constituent des travaux philosophiques séparés. Le prototype repose sur la branche principale constatée au démarrage et consomme la version du corpus installée, sans modifier ou dupliquer ces travaux.

## Prototype fonctionnel

Fil d'Ariane, retour au passage pour sauts internes et navigation de dossier en dossier, mémoire locale de lecture et des volets, sommaire desktop/mobile, carte-mère, menu des volets, fermeture locale et fermeture persistante pendant un volet long, affichage comparatif/fiches automatique par orientation, glossaire contextualisé, index alphabétique, recherche et filtres, catalogues distincts, sources conservées, accès au dossier d'origine via la sortie du laboratoire puis Atlas 1.

## Contrôle

Le test navigateur dédié vérifie les passages et cellules conservés, les interactions principales, l'absence de débordement à cinq tailles/orientations, l'accès aux six catégories, le retour au corpus historique et le lien direct. Il produit des captures desktop, portrait, paysage et du catalogue des huit œuvres. Le prototype exige encore une appréciation humaine de la DA et de la lisibilité et des tests réels Safari/iOS, en plus de Chromium. Ce n'est pas la V11 intégrale ni une validation des 147 dossiers.

## Révision 0.2 — règles de navigation et de présentation demandées par Jérémy

- Un titre cliquable est une porte suffisante. À l’accueil, dans Atlas 0 et dans les catalogues, aucun bouton décoratif « Explorer » ou « Ouvrir le prototype » ne doit doubler une entrée. Les verbes d’action sont réservés aux actions nécessaires, notamment à la confirmation d’un aperçu.
- Un seul menu global (les trois barres). Le sommaire sert strictement à la lecture du dossier en cours. Aucun mode « calme » ni sélecteur redondant de tableaux. La fine barre de progression dorée est conservée à la demande de Jérémy. Sur téléphone, portrait = fiches verticales ; paysage = tableau horizontal, sans colonne latérale.
- Le titre du dossier actuel reste visible. Une action dans le parcours ouvre d’abord un aperçu qui indique explicitement s’il s’agit du même dossier ou d’un autre (auteur, œuvre, etc.), puis propose l’accès. Le retour conserve le passage d’origine.
- Le Parcours de lecture du Bergsonisme rassemble, dans cet ordre, la carte-mère, les cinq chapitres, les transformations, le glossaire, les huit œuvres originales de Henri Bergson et les raccords. Les titres des lignes de la carte-mère portent les renvois ; le titre des sections porte le contrôle des volets. Les huit œuvres de Bergson sont présentées comme des entrées bibliographiques distinctes.
- Les confrontations, lectures croisées, raccords et transformations d’autres œuvres restent en annexes refermables, hors du sommaire. Les textes sources, tous les tableaux et les destinations des renvois sont conservés. Les œuvres originales et les cinq chapitres restent au centre.
- Direction artistique précisée par Jérémy en 0.3 : conserver le bleu et l’or, avec papier ivoire, encre bleu nuit, filets d’or et surfaces claires. Éviter les grands aplats bleus, en particulier les anciens encadrés de lecture, sans supprimer les accents de couleur. Garder la barre dorée de progression. Cette déclinaison reste expérimentale dans Atlas 0, sans imposer de changement à Atlas 1.

## Révision 0.4 — lecture et lisibilité

- Encre proche du noir, titres et texte sans bleu ; bleu réservé aux commandes de navigation, or aux accents et à la barre de progression. Les titres des volets restent les commandes, sans cadre de focus sur les sections atteintes par un saut interne.
- Le guide général (§4 à §7) synthétise les mécanismes ; les cinq chapitres distincts conservent leurs 78 repères critiques/argumentatifs et 30 ateliers (16/6, 14/6, 20/7, 12/5, 16/6). Le parcours indique cette distinction, chaque aperçu précise les repères et ateliers, et l’arrivée sur un chapitre ouvre le volet de lecture détaillée, sans ouvrir tous les sous-volets. Des renvois explicites relient les chapitres à la synthèse. Aucun contenu ni chapitre n’est supprimé.

## Révision 0.5 — du dossier documentaire à la lecture continue

- Dans Le Bergsonisme (Atlas 0 uniquement), les cinq chapitres détaillés se trouvent après leur synthèse (§4, §5, §6, §6, §7), tous refermés au départ. Leur titre ouvre le chapitre, le sommaire les rattache à la synthèse, et le parcours conserve l’aperçu préalable. Les 78 repères sont maintenant une lecture continue (un seul geste pour lire un chapitre), avec leurs références par repère. Les tableaux/complements, les ateliers avec réponses à déplier et les sources/état de lecture sont rassemblés en trois volets secondaires. La barre dorée et la fermeture du chapitre sont conservées.
- Cette nouvelle topologie rend les anciennes coordonnées de défilement et l’ouverture des volets incompatibles : migration unique de la position de lecture du seul dossier Le Bergsonisme. Les autres préférences et dossiers restent inchangés. Le corpus, les 30 ateliers, les références et les tableaux sont intégralement préservés.

## Révision 0.6 — retour lecteur : la compréhension avant l’architecture

- Le lecteur a parcouru le dossier mais n’a pas compris le raisonnement. La réponse n’est plus une réorganisation graphique : une lecture principale entièrement rédigée, allant de l’orientation aux cinq chapitres puis à leur articulation, part de situations concrètes, formule les problèmes avant les concepts et fait apparaître la difficulté qui impose le passage au chapitre suivant. Les exemples sont des constructions pédagogiques Atlas, non des citations ni des preuves. Bergson et la reconstruction de Deleuze sont distingués ; les questions de relativité, neurosciences et évolution sont présentées comme des enjeux philosophiques, non des résultats scientifiques.
- Les cinq approfondissements documentés (78 repères, 21 tableaux, 30 ateliers) restent disponibles au terme de chaque chapitre, refermés par défaut. L’ancien guide analytique et ses ateliers, la carte-mère, le parcours, le glossaire, les huit œuvres et toutes les annexes restent accessibles. Le parcours et la carte sont placés après la lecture principale ; les cinq entrées mènent désormais à cette lecture, et les ancres de la carte continuent de conduire au guide analytique. Le sommaire n’affiche plus les deux structures concurrentes.
- Nouvelle migration, limitée à la position de lecture du seul dossier expérimental Le Bergsonisme. Aucune modification du corpus d’Atlas 1. Une validation par le lecteur est indispensable : les tests techniques ne démontrent pas la compréhension philosophique.
