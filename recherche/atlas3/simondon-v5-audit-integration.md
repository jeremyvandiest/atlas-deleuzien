# T03 Simondon V5 — intégration candidate
29 novembre 2026. Branche atlas3-t03-simondon-v5, base main 318266f. Dossier V4 inchangé ; pas de nouvelle lecture.
## Intégration
- Lecteur commun : registre Simondon, neuf chapitres et neuf approfondissements, 42 notices (16 essentielles, 14 approfondissements, 12 explorations), 17 SVG effectivement générés, 50 liens dans les paragraphes, 20 repères documentaires. Généralisation des catégories de lexique et des phrases cliquables dans les approfondissements ; Schmitz et Stern conservés.
- Renvois vers les 22 notices canoniques de l'eidogonie : neuf boutons dans les modales SI, trois sur la figure SI-M16. Navigation d'une modale vers la page EID via go après fermeture. Trois partitions existantes (Le Seuil, Un espace qui change de fonction, La Clé) accessibles par leur route originale ; liens réciproques. Le JSON eidogonie du lecteur est identique octet pour octet à main ; aucun doublon de notice ou partition.
- Troisième entrée sous « Approfondir une question », passerelles depuis orientation, Schmitz, Stern, fondations, Chekhov, cinq chapitres et eidogonie. CSS localisée ; cache candidat atlas-v10-69-t03-simondon-candidat-20261129.
## Contrôles effectués
- Compilation JavaScript du lecteur et du service worker. Exécution avec atlas3-content.js, atlas3-v15.js et atlas3-fondations.js réels, shell/DOM et navigation simulés.
- 9 chapitres, 9 approfondissements, 17 figures, 282 renvois SI résolus, 50 liens inline après correction, hiérarchie 16/14/12, 20 liens sources.
- 120 modales des trois auteurs (42+46+32), retours de focus simulés, retours internes SI/ST/SCH ; 13 SVG Stern et 8 Schmitz conservés. 23 destinations uniques des chapitres Simondon rendues sans page introuvable ; trois partitions originales rendues avec lien retour ; navigation simulée SI40→EID01 ; 3 entrées accueil.
- Comparaison main/branche avant audit : seulement atlas3-reader.js, atlas3.css et service-worker.js modifiés. Atlas 1/2 inchangés.
## Limites et prochaine étape
Aucun contrôle visuel Chromium des nouvelles cartes effectué à ce stade, aucune vérification Safari/iPhone, shell complet, cache PWA réel ni publication Pages. Les exemples et légendes des cartes devront être vérifiés et ajustés à 320/390/540/768/1024 px en V6, notamment largeur des textes et non-chevauchements. Le dossier est en branche candidate, non fusionné. Aucune lecture nouvelle ni monographie intégrale ; dette de la section objet esthétique II p.178 maintenue. T04 Von Franz en attente de clôture T03. Ne pas recommencer Simondon.
