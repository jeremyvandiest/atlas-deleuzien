# T08 — V3d : consolidation et audit pédagogique

30 novembre 2026. Aucune modification du code applicatif.

## Dossier unifié
9 chapitres / 27 sections, 139 notices, 32 notions de première lecture, 64 cartes SVG dont 12 de première lecture et 52 complémentaires, 13 confrontations documentées, 34 repères, 12 familles conceptuelles. Tous les ID conservés. Le texte du chapitre 9 est corrigé : Deleuze parle d'essence singulière à propos d'une vie impersonnelle ; ne pas opposer mécaniquement essence et devenir.

## Partitions
### GR-P01 — L'objet qu'on ne veut pas laisser tomber
application, section VI, conservée. 8–12 min (indicatif).
Objet léger, surface stable, phrase fictive ; à deux si accord, ou version sur papier.
1. Définir une phrase et une situation fictive : A pose un objet que B doit emporter.
2. Comparer un passage initial et une variante dans laquelle une consigne inutile est retirée.
3. Si souhaité, modifier la distance de B sans gêner ni toucher l'autre.
4. Conserver, modifier ou abandonner la variation en fonction de la composition.
Observer : Qu'est-ce qui change dans l'adresse, la précision ou la lisibilité ? La première version peut rester la meilleure.
Variante : Jouer avec un objet immobile, écrire les versions, ou interrompre. Aucun objet fragile, aucun contact nécessaire.
Audit : choix, arrêt, fiction, retour descriptif ; non expérimentée.

### GR-P02 — Distinguer l'obstacle et l'appui
application, section X, conservée. 8–12 min (indicatif).
Trois actions accessibles et une variation convenue ; partenaire facultatif.
1. Choisir trois actions ordinaires et en fixer les repères.
2. Modifier un paramètre de situation choisi, par exemple la place d'un objet.
3. Si une difficulté apparaît, distinguer la consigne, l'appui technique, le cadre et la tâche.
4. Tester un seul ajustement souhaité ou décider de ne pas poursuivre.
Observer : Quelle hypothèse a été mise à l'épreuve ? Quel appui rend la tâche plus accessible ? Ne rien déduire sur la personnalité.
Variante : Version assise ou écrite ; aucun obstacle artificiellement difficile, aucun dépassement exigé.
Audit : choix, arrêt, fiction, retour descriptif ; non expérimentée.

### GR-P03-DRAFT — Un geste, plusieurs actions
proposition originale Atlas V3a. 5–8 min.
Seul ou à deux avec accord ; objet ordinaire, espace accessible ; aucune biographie nécessaire.
1. Choisir un geste courant, par exemple déposer une feuille.
2. Construire deux situations fictives dans lesquelles le même geste a des fonctions différentes.
3. Réaliser ou décrire chacune ; noter ce qui change dans l'orientation, le rythme et le rapport.
Observer : Qu'est-ce qui demeure ? Qu'est-ce qui change ? Aucune bonne émotion attendue.
Variante : Imaginer ou écrire les actions sans déplacement ; arrêter à tout moment.
Audit : choix, arrêt, fiction, retour descriptif ; non expérimentée.

### GR-P04-DRAFT — La même partition, une autre rencontre
proposition originale Atlas V3a. 8–12 min.
Trois actions simples, deux reprises ; partenaire facultatif.
1. Fixer trois repères d'une courte séquence fictive.
2. Reprendre la séquence, en laissant une variable libre : adresse, distance confortable ou durée.
3. Comparer les deux versions ; conserver, modifier ou supprimer un détail choisi.
Observer : Le repère reste-t-il reconnaissable ? Le rapport a-t-il changé ? Le retour n'est pas une note de performance.
Variante : Utiliser un dessin ou un storyboard ; aucun effort, contact ou répétition obligatoire.
Audit : choix, arrêt, fiction, retour descriptif ; non expérimentée.

### GR-P05-DRAFT — L'œuvre n'est pas mon intention
proposition originale Atlas V3a. 10–15 min.
Une proposition de 20–30 secondes, écrite, dessinée ou jouée ; observateur volontaire facultatif.
1. Élaborer une courte forme à partir d'une situation entièrement fictive.
2. Demander un retour séparant description, interprétation et qualité éprouvée ; si seul, relire avec un autre cadrage.
3. Comparer intention et réception sans corriger automatiquement les écarts.
Observer : Quels effets semblent provenir de la composition et quels effets ne sont pas déterminés ?
Variante : Aucun dévoilement d'association personnelle ; possibilité de refuser un commentaire.
Audit : choix, arrêt, fiction, retour descriptif ; non expérimentée.

### GR-P06-DRAFT — Faire place sans fusion
proposition originale Atlas V3a. 5–8 min.
Deux personnes peuvent réaliser chacune une activité calme dans un lieu partagé ; seul, choisir une activité avec un élément du milieu.
1. Choisir une activité et des limites convenues, sans synchronisation requise.
2. Remarquer, si souhaité, ce qui change lorsque l'autre agit ou que le milieu varie.
3. Noter une observation sur le rapport à l'espace, sans évaluer la personne.
Observer : Distinguer expérience personnelle, fait observable et hypothèse sur autrui.
Variante : Distance, silence, pause et retrait possibles sans justification ; pas de rite ni de recherche de transe.
Audit : choix, arrêt, fiction, retour descriptif ; non expérimentée.

Les textes originaux des sections VI et X ont été vérifiés dans atlas3-fondations.js et conservés intégralement dans le JSON et le HTML. Les quatre nouvelles propositions gardent leurs ID DRAFT et ne sont pas déclarées validées empiriquement. Les deux reprises ajoutent un mode solo/écrit et un temps indicatif.

## Contrôle statique
- GR-M57 : étiquette micro-actions déplacée sous les subdivisions.
- GR-M21 : légende éditoriale rédigée pour le lecteur.
- GR-M58 : suppression des flèches directionnelles, pour ne pas postuler de succession.
- 462 identifiants HTML uniques, 980 liens internes contrôlés, zéro cible manquante. Les liens externes ne sont pas revalidés.
- SVG à largeur minimale et zone défilable sur petit écran ; descriptions et titres présents ; aucune vérification effective dans un navigateur.
- Le HTML autonome ouvre les sections details lors d'un clic sur une notion. Aucun stockage de récit ou score.

## Préparation V4
Le blob de atlas3-fondations.js est 5e8b15489df591149d9013c2d2388fc11c6d8c2b, identique au dossier historique. Le document Grotowski a les clés title, edition, source, html, terms. Les huit entrées historiques et les deux pratiques sont conservées. index.html renvoie un contenu vide au connecteur, y compris via plage de lignes ; le moteur de rendu (sanitisation HTML, gestion SVG/details, glossaire et navigation) ne peut donc pas être certifié. Aucun remplacement n'est effectué. Avant intégration : lire le moteur réel, adapter le candidat à ses conventions, vérifier sur mobile et desktop, préserver l'ancien blob et comparer tous les autres dossiers, tester Atlas 1/2. Les dettes documentaires V2b4 et V3c demeurent.
