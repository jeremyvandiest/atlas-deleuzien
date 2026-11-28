# Atlas 3 V1.7.1 — contrôle technique
28 novembre 2026. Base 2f059b131983de97800e50644b8e954b5121ece9.

Corrections : restitution du focus d'origine après enchaînement de notices, Escape, ouverture des sections parentes et focus du titre lors d'un saut, dix boutons Winnicott raccordés au lecteur commun ; repli réseau/HTTP pour scripts et CSS Atlas 3, y compris URL versionnée. Autres chemins du service worker inchangés. Aucun changement du corpus.

Simulation exécutée :
```json
{
  "pages": 93,
  "links": 886,
  "anchors": 747,
  "notices": 252,
  "aliases": 2,
  "chapterNotions": 105,
  "svgs": 43,
  "keyboardChecks": 3,
  "winnicottButtons": 10,
  "worker": [
    {
      "mode": "fresh",
      "pass": true
    },
    {
      "mode": "offline",
      "pass": true
    },
    {
      "mode": "404",
      "pass": true
    },
    {
      "mode": "404 no cache",
      "pass": true
    },
    {
      "mode": "offline no cache",
      "pass": true
    }
  ],
  "errors": []
}
```

Limites : DOM et URL simulés, aucun CSS/layout, pas de vrai navigateur, TreeWalker, tactile iOS ni CacheStorage réel. Accès réseau direct au dépôt depuis le navigateur local indisponible. Les tests valident le moteur et les interactions simulées, pas le déploiement. Main inchangé.
