# Atlas 1 — Reprise des œuvres et cartes-mères
2 décembre 2026. Directive de l'utilisateur : revoir Atlas 1 en entier, étape par étape ; retrouver les cartes-mères déjà faites et remettre chaque carte au début du guide, non créer une série concurrente. La carte expose la machine propre de l'œuvre, le guide en explique les rapports et les raccords du rhizome restent distincts. Atlas 3 en pause, ne pas modifier ses corpus.

## Sources retrouvées
Bibliothèque personnelle : Nietzsche_Matrice_Complete_LOCK_FINAL_Rhizome.docx (20 août, 63809 octets), copie Deleuze - Nietzsche Guide.docx ; le document dit explicitement que le tableau est l'entrée visuelle principale et le guide son mode d'emploi. Deleuze - Proust Guide.docx : matrice intégrée LOCK, section 0 « Le livre en une machine », huit mouvements et chaîne directrice. Autres archives repérées : Atlas_Deleuzien_V1_Document_Maitre_LOCK.docx, Mille_Plateaux_V6_LOCK_DR_LDS.docx, Cinema_2_L_Image_Temps_V1_Matrice_integree.docx ; ne pas prétendre avoir relu leurs intégralités. Les anciens HTML et les versions historiques existent aussi. Retrouver la version canonique de chaque œuvre par les archives avant reconstruction.
Photographie utilisateur : pages 226–227, tableau type/variété/mécanisme/principe/produit/qualité. La photo ne montre pas la totalité du tableau imprimé ; ne pas présenter le tableau LOCK d'Atlas comme une transcription intégrale de celui de Deleuze.

## Diagnostic technique
index.html main blob c6aed518f2acfca2378d61d1aea9f4f071cc354e : 23 fonctions œuvres accessibles. Nietzsche : carte-mère en section 3, 7 lignes (3 actif, 4 réactif), grille à six colonnes transformée sur petit écran en blocs individuels. Le problème est l'orientation et la visibilité, pas l'absence du contenu. La couche pédagogique ajoute une question, pas une carte-mère systématique. Les 23 fonctions contiennent des sections et architectures de formes inégales ; un intitulé « machine » ne valide pas la fidélité à la matrice LOCK.

## Premier inventaire structurel (ordre du catalogue, non validation)
| Œuvre | Emplacement / repère actuel |
|---|---|
| Le Théâtre et son Double | §1 Machine générale |
| Empirisme et subjectivité | §1–4 orientation, questions, thèses, genèse |
| Nietzsche et la philosophie | §3 Carte-mère, à restaurer en ouverture |
| La philosophie critique de Kant | §3 Architecture des trois régimes |
| Proust et les signes | §2 quatre mondes de signes ; matrice LOCK 0 retrouvée, comparer |
| Le Bergsonisme | §3 architecture de la machine |
| Présentation de Sacher-Masoch | §21 matrice canonique 11 différences |
| Cahiers de Royaumont — Nietzsche | architecture du volume |
| Spinoza selon Deleuze | §3 descente ontologique / remontée éthique |
| Différence et répétition | §0 machine entière |
| Logique du sens | §0 machine, §1 carte des 34 séries |
| L'Archéologie du savoir | §0 problème directeur |
| L'Anti-Œdipe | §0 machine entière |
| Kafka | §0 machine du livre |
| Mille Plateaux | §0 puis carte transversale de dix machines |
| Francis Bacon | §0 machine picturale |
| Simulacres et simulation | carte des 18 chapitres |
| Cinéma | §0 machine entière |
| Foucault | §0 machine entière |
| Le Pli | §2 livre en une machine |
| Qu'est-ce que la philosophie ? | §1 livre en une machine |
| L'Épuisé | question du texte, §0 fatigue/épuisement |
| Critique et clinique | §0, carte des 17 chapitres |

## Étape 1 — Nietzsche, V10.85 candidate
Transformation additive de la couche atlas1-pedagogie.js : extraction des sept lignes existantes sans réécriture, table HTML à six colonnes, en-têtes et groupes, déplacement en première section après le titre ; liens vers les sections 4–18 et retours. Le texte source index.html est intact. CSS : défilement horizontal local, tableau conservé (pas de cartes verticales substituées), contraste et focus. Cache renouvelé. Test simulé sur fonction historique et couche réellement exécutée : table présente, 2 groupes, 7 lignes + en-tête, première section avant orientation, ancienne grille remplacée une seule fois, destinations valides, autre route sans changement spécifique. Un test Chromium est ajouté ; résultat non connu à la rédaction. Comparaison documentaire complète photo/édition/LOCK encore ouverte. Ne pas modifier le fond en prétendant restituer mot pour mot une source partielle.

## Procédure de reprise pour chaque œuvre
1. Retrouver les matrices LOCK et leur ordre de versions ; conserver et citer le document canonique.
2. Comparer les lignes, colonnes et rapports avec le guide en ligne, relever omissions, déplacements, simplifications ou erreurs ; distinguer la matrice de l'Atlas de la table d'un auteur.
3. Mettre la carte-mère en ouverture, préserver ses relations, liens vers les développements et retours. Adapter sa forme au livre, non imposer six colonnes à toutes les œuvres.
4. Relire le guide en suivant les branches de la carte, vérifier clarté, précision, transitions, concepts, source, relations et exemples ; conserver les contenus solides.
5. Contrôler toutes les tailles d'écran, clics et cache, sans toucher Atlas 2/3 ; vérifier version publiée séparément.
Ordre proposé : terminer Nietzsche, puis les autres œuvres selon l'ordre du catalogue ou choix utilisateur ; ensuite auteurs (107), routes (10), interludes (7) et cohérence globale. Aucun dossier pilote supplémentaire ni réorganisation générale avant les vérifications. 


## Étape 2 — récupération des matrices et restauration de onze autres cartes
Le premier test Chromium Nietzsche run 46936150033 a atteint les quatre largeurs (320/390/844/1280), contrôlé les sept lignes, six colonnes, liens et retour, et produit quatre captures (artifact 15637660235). Échec final : Proust a un titre .work-hero, non .page-intro. Correctif du sélecteur. Atlas 3 Navigation run 46936149504 réussi sur la première tête. Ne pas annoncer une CI Atlas 1 entièrement réussie.
Archives relues par plages : Nietzsche LOCK FINAL pp.1–2 et début p.3 ; document maître V1 pp.1–2 ; Proust LOCK §0 et §I ; Mille Plateaux V6 LOCK DR/LDS §0 ; Cinéma matrice unifiée V4 §I–II, Cinéma 1 V4 §0, Cinéma 2 V6 §0 (et non la V1 obsolète) ; QLP V6 §0 ; L'Épuisé V1 §VI–VII ; Bergsonisme guide §2–3 ; Kant guide §3 ; Différence et répétition V6.1 §0 ; Masoch V3 LOCK §0 ; Kafka V3 LOCK §0 ; Logique du sens V5 §0. Consultation d'archives éditoriales et non nouvelle lecture primaire. Le document maître V1 exige la séparation des cartes et du rhizome. La forme est spécifique à chaque livre.
| Œuvre | Carte restaurée en ouverture | État |
|---|---|---|
| Nietzsche | 7 lignes / 6 colonnes, groupes actif/réactif | Codé, premier test réel partiel |
| Proust | 8 mouvements / 3 colonnes, chaîne | Codé, simulation OK |
| Mille Plateaux | 10 machines transversales + 10 groupes couvrant 15 plateaux | Codé, simulation OK |
| Cinéma | 7 bascules + 4 blocs Cinéma 1 + 6 blocs Cinéma 2 | Codé, simulation OK |
| Qu'est-ce que la philosophie ? | 8 lignes : 7 chapitres + conclusion | Codé, simulation OK |
| L'Épuisé | 4 opérations et lien possible/virtuel | Codé, simulation OK |
| Kant | 10 aspects comparatifs, 4 colonnes ; condensation des références de pagination | Codé, simulation OK |
| Bergsonisme | 5 chapitres, 6 colonnes ; problème, opération, distinction, acquis, transition | Codé, simulation OK |
| Différence et répétition | 9 moments / 3 colonnes, distinguer renversement, genèse, généalogie | Codé, simulation OK |
| Sacher-Masoch | 11 mouvements, renvoi à la matrice canonique §21 | Codé, simulation OK |
| Kafka | 10 mouvements | Codé, simulation OK |
| Logique du sens | 8 blocs (34 séries et 5 annexes) ; renvois aux cartes détaillées | Codé, simulation OK |
11 autres œuvres restent à restaurer après récupération de leurs matrices ou identification des lacunes : Artaud, Empirisme et subjectivité, Royaumont, Spinoza selon Deleuze, Archéologie du savoir, Anti-Œdipe, Bacon, Baudrillard, Foucault, Le Pli, Critique et clinique. Ne pas créer de matrices concurrentes si archives disponibles. 
Les 11 cartes ajoutées comportent 110 lignes de données (8+20+17+8+4+10+5+9+11+10+8 ; hors 7 Nietzsche). 14 tableaux ajoutés (1+2+3+1+1+1+1+1+1+1+1 = 14), 15 avec Nietzsche. Les références § mènent aux sections du guide et les sections proposent un retour. Les 11 fonctions historiques réellement exécutées avec helpers de rendu simulés : toutes les ancres existent, tous les paragraphes originaux conservés, carte en tête des sections. Ce contrôle ne prouve ni lecture intégrale ni rendu réel ni qualité de toutes les distinctions. Les tableaux détaillés originaux restent dans les guides. Les autres œuvres et Atlas 2/3 ne sont pas modifiés au niveau corpus ; service worker partagé actualisé. Le test Chromium est étendu aux 12 œuvres et 4 largeurs. Résultats finaux et fusion à vérifier avant de déclarer livraison.
Point de reprise suivant : vérifier CI PR #22, corriger les défauts de rendu/navigation, comparer le tableau imprimé Nietzsche complet à la matrice Atlas, relire chaque guide suivant sa carte-mère, puis poursuivre les 11 œuvres non restaurées et l'audit des 107 auteurs, 10 routes, 7 interludes. Ne pas traiter les 12 cartes codées comme 12 guides philosophiquement validés.


## Étape 3 — V10.85 fusionnée ; V10.86 candidate, 23 ouvertures
PR #22 tête 0b9877642a7a6e422d55ba7d0500157eae3dc1e2 : quatre CI réussies (Atlas 1 navigateur 46947911848 ; Atlas 3 Navigation 46947911661 ; Bataille 46947911774 ; Artaud 46947911709). Fusion confirmée e697176f4036d60bf11f864a5ff1f49e76ebcb0d. Déploiement Pages et Safari/iPhone réel non vérifiés.
Onze nouvelles ouvertures dans la branche atlas1-cartes-meres-suite-v10-86. Deux archives indépendantes relues par plages : Deleuze - Empirisme et subjectivité Guide.docx, version finale, p.1–4 (les quatorze moments, les deux branches, les retours du mécanisme de l'imagination et de l'habitude ; la copie (1) confirme le début) ; Deleuze - Foucault Guide.docx, V3 LOCK, §0 et début des développements. Les neuf autres cartes sont des mises en tableau des architectures déjà codées, non des restitutions de fichiers LOCK indépendants : ces fichiers n'ont pas été retrouvés dans les recherches ciblées. Ne pas traiter l'absence de résultat comme preuve de perte.
| Œuvre | Carte d'ouverture | Provenance |
|---|---|---|
| Empirisme et subjectivité | 14 moments, 6 colonnes + deux branches ; exemples/pagination du guide ; 14 liens individuels vers les articles existants | Guide final retrouvé |
| Foucault | 6 blocs, savoir/pouvoir/dehors/subjectivation | V3 LOCK retrouvée |
| Le Théâtre et son Double | 9 moments de culture séparée à athlétisme affectif | Guide intégré §1–13 |
| Royaumont | Ouverture, trois parties, conclusion Deleuze | Guide intégré |
| Spinoza selon Deleuze | Deux mouvements, 6+6 niveaux | Guide intégré §3 |
| L'Archéologie du savoir | 8 opérations | Guide intégré §0–8 |
| L'Anti-Œdipe | 6 problèmes | Guide intégré §0 |
| Bacon | 9 opérations picturales | Guide intégré §0 |
| Simulacres et simulation | 7 circuits, renvoi aux 18 chapitres | Guide intégré |
| Le Pli | 9 opérations | Guide intégré §2–3 |
| Critique et clinique | 4 ensembles couvrant les 17 chapitres | Guide intégré |
V10.86 : 23 ouvertures codées, 28 tableaux, 208 lignes au total (15+13 tableaux, 117+91 lignes). 14 œuvres avec archives indépendantes consultées par plages, 9 avec architecture extraite du guide existant. Ne pas confondre l'intégration avec la validation philosophique. Simulation des 11 nouvelles cartes sur les titres exacts extraits des fonctions existantes : destinations présentes, nombre de lignes correct. Simulation supplémentaire de Hume : 14 ancres individuelles et 14 liens. Corpus index.html intact. Les guides, auteurs, routes, interludes, Atlas 2 et Atlas 3 ne sont pas réécrits. CSS : largeur minimale 800px/1180px pour 4/6 colonnes, première colonne fixe pour les tableaux standards. Test navigateur étendu à 23 œuvres, quatre largeurs, liens et retours, test spécifique des moments humiens. CI à vérifier avant fusion.
Décisions éditoriales non explicites : présentation condensée des architectures déjà intégrées pour les neuf dossiers sans archive retrouvée ; garder ce statut au registre plutôt que d'afficher les notes internes au lecteur. Ne pas imposer une chaîne linéaire à Royaumont, Baudrillard, Mille Plateaux. Prochaine étape : valider PR et rendu public, puis confrontation systématique des cartes et guides aux sources originales (en priorité Nietzsche, Hume, Kant, Bergson et les neuf matrices indépendantes manquantes). Ensuite les 107 auteurs, les 10 routes, les 7 interludes. Ne pas déclarer la révision totale achevée.
