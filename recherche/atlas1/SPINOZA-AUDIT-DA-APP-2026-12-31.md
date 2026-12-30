# Atlas 1 — Audit de reprise DA APP : Spinoza

**31 décembre 2026 — audit de l'existant, non validation par Jérémy.** Le seul étalon validé reste *Le Bergsonisme*. Nietzsche a été soumis à la lecture de Jérémy ; son retour positif sur la navigation ne vaut pas décision de valider un nouvel étalon philosophique.

## 1. Méthode et preuves

- Socle : `ETALON-BERGSONISME-ESSENTIELS-V11.34.md` (version sur `main`), histoire des choix #335–344 ; `SPINOZA-REPRISE.md`, V10.99–V10.152 et décisions de périmètre antérieures. L'audit ne reprend pas une méthode mécanique de résumé ; il compare la séparation du fil argumentatif et de la profondeur complémentaire, la rigueur, la lisibilité et les accès.
- Base examinée : `main` après PR #422, fusion `af91c4740698d27ceee6349485a5306c6888ca67`. Les blobs `atlas1-pedagogie.js` (`9159863571e23dcefe44c0af26a69e5b0404d7dc`), `index.html` (`e57575acd3e773a277e7dc6f909ecc5646465eeb`) et `SPINOZA-REPRISE.md` (`ec7fd5c7c269ab3e37d1226ccc09ae33385e40fb`) correspondent aux copies examinées ; `atlas1-v11.js` de main est `7d1badbcd1c3e8cbf8ea3ad6102d072b773644a2`. Les effectifs ci-dessous ont été recomptés dans les données littérales, non déduits des anciens rapports.
- Contrôle dans l'application publiée, lecteur `atlas1-v11.js?v=11.66.2` : `#/author-spinoza`, `#/work-spinoza`, `#/work-bergson`. Observation des sections, intitulés, sommaires, structure des volets et accès ; il ne s'agit pas d'une nouvelle collation de textes ni d'un verdict détaillé sur chaque paragraphe. L'audit de chaque passage et les tests de navigation mobiles seront effectués à la reprise de son dossier.

## 2. Écart décisif avec l'étalon

| Indicateur observé dans le DOM publié | Spinoza auteur | Spinoza selon Deleuze | Le Bergsonisme |
| --- | ---: | ---: | ---: |
| Entrées du sommaire du lecteur | 106 | 68 | 9 |
| Blocs de premier niveau reconnus comme sections/articles | 116 | 74 | 9 |
| Éléments `details` (y compris les profondeurs non ouvertes) | 1309 | 107 | 272 |

Ces chiffres ne mesurent pas la qualité philosophique et les périmètres ne sont pas égaux. Ils révèlent cependant un problème précis : les études de Spinoza ont été greffées après les anciens panneaux et raccords, sans recomposer un fil visible. La synthèse du système est au rang DOM 103 (base 0), le corpus au rang 104 ; ce corpus contient 1231 `details`. Chez Deleuze, les deux commentaires propres se trouvent au rang 66, dans un panneau de 37 volets. Dans *Le Bergsonisme*, les sept sections rédigées visibles (introduction, cinq chapitres, conclusion) précèdent les annexes. Plusieurs centaines de volets y coexistent avec un sommaire de neuf entrées : ce n'est pas le nombre de volets qui est fautif, mais leur rôle et leur hiérarchie. Les contenus originaux de Spinoza ne justifient pas un sommaire principal de 106 entrées.

Constat : les cartes, lectures locales, objections, sources, raccords et exercices existent déjà. **Priorité : redonner une architecture argumentative distincte à chaque livre, pas accumuler d'autres notices.**

## 3. Inventaire du corpus original (9 dossiers + appareil documentaire)

| Ensemble | Existant contrôlé dans les données | Reprise personnalisée requise |
| --- | --- | --- |
| Traité de l'amendement de l'intellect | 110 annotations (§§1–49 + 50–110), 12 approfondissements par groupes, 31 notes, 11 repères de concordance | Faire avancer l'éthique du vrai bien vers la méthode réflexive, les régimes de perception, fiction/erreur/doute, définition génétique et ordre causal ; distinguer numérotations et texte inachevé. Garder les annotations et les notes derrière les moments du raisonnement. |
| Court traité | Table des 36 chapitres (10 + 26), dialogues, appendices ; groupes de lecture et distinctions | Suivre les mouvements des deux parties et les tensions doctrinales ; distinguer les propositions encore présentes ici des thèses définitives de l'Éthique et les notes de leur statut d'attribution. |
| Principes de la philosophie de Descartes | 21 propositions I, 37 II, fragment III : 60 propositions selon l'inventaire historique, repères et ateliers | Expliquer la reconstruction de Descartes par ordre géométrique : distinguer ce que Spinoza expose, ce qu'il modifie et sa propre ontologie. Respecter le fragment, ne pas compléter fictivement. |
| Pensées métaphysiques | 18 chapitres indexés (6 + 12), lecture par passages, tableaux de tensions | Suivre les distinctions de la métaphysique générale puis spéciale, statut du discours cartésien et désaccords ; lire l'appendice en relation avec les Principes mais sans le fondre avec eux. |
| Traité théologico-politique | Préface et 20 chapitres (21 unités), carte 7 mouvements, 24 ateliers, tableaux herméneutiques et politiques | Montrer comment prophétie, miracles, interprétation, foi et souveraineté conduisent à la liberté de philosopher ; ne pas aboutir à la liberté politique par une simple juxtaposition ni confondre salut par obéissance et béatitude. |
| Éthique | 259 propositions : I 36, II 49, III 59, IV 73, V 42 ; définitions, axiomes, physique, 48 définitions d'affects, 32 chapitres d'appendice IV, 18 confrontations avec Deleuze | Cinq cartes locales et lecture suivie visible, préserver l'ordre de démonstration, définitions/axiomes/scolies et dépendances. Expliquer pourquoi le passage de Dieu aux individus puis à l'activité n'est pas un catalogue ; distinguer ce qui est déduit de ce qui constitue un raccord pédagogique. |
| Traité politique | 211 articles : 7/24/18/6/7/40/31/49/15/10/4, chap. I–XI ; carte et comparaisons des régimes | Préserver le passage de droit/puissance aux institutions effectivement composées et aux trois régimes, le rôle de leurs mécanismes concrets, l'inachèvement et les exclusions historiques. Une synthèse institutionnelle doit être distincte du TTP. |
| Correspondance | 85 entrées (Appuhn 1–84 et 48 bis), 29 chaînes, six axes de synthèse | Parcours par problèmes et chronologie consultable ; séparer objections reçues et réponses, ne pas projeter les formulations définitives sur les premières lettres ; concordance Pléiade non établie. |
| Précis de grammaire de la langue hébraïque | Notice à quatre axes ; six appendices documentaires distincts dans le panneau | Respecter le périmètre validé : notice philosophique contextualisée, sans prétendre à une lecture intégrale du Compendium ni à une collation de la Pléiade. Les six appendices sont un appareil documentaire, pas six œuvres doctrinales. |

Les notices Pléiade 2022 cadrent le périmètre bibliographique ; les lectures historiques utilisent d'autres éditions (Appuhn, Janet, Saisset, etc.). Les compteurs ne valent pas authenticité textuelle, exhaustivité critique ou vérification nouvelle des traductions. Pas de relance systématique de la philologie ni de chantier secondaire de commentateurs sans demande de Jérémy.

## 4. Les deux commentaires de Deleuze

Le dossier unique `work-spinoza` est intitulé « Spinoza selon Deleuze ». Il possède une carte riche (13 tableaux repérés dans le DOM de la carte, 10 volets de profondeur ; test historique de 184 cellules des matrices), puis des sections thématiques transversales. Le panneau `a1-spinoza-deleuze` préserve 22 notices d'Expression (introduction, 19 chapitres, conclusion, appendice), 6 de Philosophie pratique, 5 transformations et 4 ateliers. Il ne présente pas encore deux lectures argumentatives autonomes au sens DA APP. Le terme d'expression reprend une opération interprétative propre à Deleuze ; ne pas l'attribuer sans précaution à Spinoza.

- *Spinoza et le problème de l'expression* (1968) : d'abord vérifier sommaire, références et éditions accessibles ; construire la continuité des trois ensembles du livre (substance/attributs et différence réelle non numérique ; parallélisme, idée, adéquation et immanence ; mode, puissance, affects et connaissance active), puis conclusion/appendice selon l'architecture exacte. Les notices actuelles seront conservées comme repères, puis développées là où elles ne suffisent pas. L'exemple d'un individu ne prouve pas l'ontologie ; la transition doit être expliquée.
- *Spinoza. Philosophie pratique* (1981) : six chapitres avec leur geste propre (vie philosophique, éthique/morale, lettres sur le mal, index des concepts de l'Éthique, évolution de Spinoza, Spinoza et nous). L'index n'est pas un chapitre linéaire : en faire un dispositif de référence local et contextualisé. Relier connaissance, affects et puissance sans transformer l'éthique en méthode de bien-être ou en simple opposition bon/mauvais. Maintenir les distinctions entre joie passive, action, notion commune et science intuitive.
- Cours de Deleuze sur Spinoza : aucun dossier autonome de cours identifié dans les fichiers et pages examinés. Les intégrer seulement si les transcriptions/éditions accessibles et leur apport propre sont identifiés, par question et référence précise ; ne pas faire doublon avec les monographies. Aucun cours n'est déclaré traité par cet audit.

**Navigation cible :** Auteurs → Baruch Spinoza → Sommaire, carte-mère, Œuvres de Spinoza (9), *Expression* (1968), *Philosophie pratique* (1981), éventuels cours documentés, puis lecture continue. Les deux commentaires seront deux entrées distinctes sous Œuvres (les textes de Spinoza sous Auteurs, avec accès réciproque), sans duplications de titres dans la même zone. Le chemin historique `work-spinoza` doit rester résolvable, et ses ancres `a0-af-x-spp`, `a0-oi-x-sp`, etc. doivent être conservées ou redirigées précisément. La scission du dossier ne doit jamais provoquer une perte de carte, texte, note, test ou raccord. La destination des contenus mixtes existants devra être vérifiée avant déplacement. Pas de nouvelle entrée principale « étalon ».

## 5. Six dimensions : bilan et actions

| Dimension | Ressource existante | Lacune / contrôle à réaliser |
| --- | --- | --- |
| Auteur | Synthèse 6 mouvements, 10 chaînes, 3 cas, 6 difficultés ; corpus original | Recomposer un fil visible, ordonner ontologie, connaissance et individuation, affects, passage à l'activité, politique et religion ; expliciter dépendances de l'Éthique, sans assimiler l'ordre d'exposition au parcours pédagogique. |
| Œuvres | Cartes et notices des deux livres, matrices et transformations | Séparer les architectures des deux livres ; titres cliquables, introductions continues et commentaires complémentaires ; vérifier les éditions des sources. |
| Routes | Index historique : 10 routes identifiées | Auditer aussi les parcours V11 ultérieurs : corps/affects, désir/production, individuation, éthique/évaluation, collectif, etc. Contrôler précisément leurs concepts et retours, sans nouveaux parcours artificiels. |
| Interludes | 7 interludes historiques | Vérifier les distinctions de statut : contexte, comparaison, filiation, transformation ; liens locaux compréhensibles. |
| Glossaire | 18 confrontations Éthique/Deleuze, 18 régimes enrichis, 9 ajouts, 12 termes TP | Distinguer texte de Spinoza, commentaires de Deleuze et usages ultérieurs pour substance, attribut, mode, affect/affection, notions communes, éternité, droit/puissance, etc. Vérifier la lisibilité non spécialiste, les contextes et les sources. |
| Rhizome | Union statique recomptée : 31 destinations historiques (10 routes, 7 interludes, 7 œuvres, 6 auteurs, 1 transversal) ; d'autres raccords V11 existent | Vérifier les destinations, la réciprocité et la pertinence à l'échelle des nouveaux dossiers ; distinguer réseau éditorial local et audit global des arêtes. Ne pas déclarer un graphe global vérifié. |

## 6. Ordre opérationnel (pas une succession obligatoire de versions)

1. Recomposer le dossier auteur et la navigation. Réduire les 106 entrées principales en une architecture sémantique du parcours, sans supprimer les contenus ; regrouper les confrontations dans des annexes locales pertinentes. Reprendre la rédaction principale plutôt que mettre des centaines de fiches derrière un nouvel onglet. Contrôler les entrées, les neuf œuvres originales et les deux commentaires, le retour, le cache et le rendu publié.
2. Reprendre **Expression** selon ses chapitres et ses articulations ; contrôler la source, la distinction de l'expression, la genèse et l'immanence, puis l'individuation et les conditions du passage à l'activité.
3. Reprendre **Philosophie pratique** selon sa forme distincte, ses lettres, son index et son ouverture vers l'éthologie. Vérifier les textes de référence et le commentaire local ; examiner les cours seulement si un apport précis et un corpus disponible le justifient.
4. Reprendre le corpus original par priorités philosophiques : Éthique (ordre géométrique et fil continu) ; TRE et Court traité (genèse et différences) ; Principes et PM (statut cartésien) ; TTP et TP (conditions de la liberté et institutions) ; correspondance, grammaire et appendices (périmètre antérieur). Chaque dossier reçoit un examen propre et des corrections seulement où nécessaires ; conserver les annotations et les sources.
5. Harmoniser transversalement et contrôler le rendu réel (portrait/paysage, accès, tableau, retour, ancrages) avec tests adaptés. Présenter l'ensemble à Jérémy pour son évaluation éditoriale ; **le niveau d'étalon ne peut être attribué que par lui**.

### Conditions bloquantes avant de demander validation

- Fil continu compréhensible sans connaissance préalable, conceptuellement exact et respectueux des difficultés réelles ; aucun résumé slogan.
- Appareil synoptique lisible et accès directs : la carte-mère sert l'argument, les annotations et tableaux le prolongent, les références restent retrouvables. Pas de doubles entrées ni de navigation lourde.
- Séparation auteur/commentateur/transformations ; sources et limites de vérification explicites. Préservation des 259 propositions, 211 articles, 85 lettres et autres unités, des matrices, ancres, glossaires et raccords.
- Vérification technique effective à chaque intégration, puis lecture qualitative par Jérémy. Cet audit documentaire ne prétend pas avoir refait l'analyse textuelle des ouvrages ni exécuté la nouvelle suite de tests mobile.
