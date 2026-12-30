# Orée — architecture technique

Système personnel de gestion de vie. PWA installable, pensée d'abord pour téléphone et tablette Android.

## 1. Choix techniques

| Besoin | Choix | Pourquoi |
|---|---|---|
| Hébergement | GitHub Pages (dépôt `oree`) | Gratuit, aucun nouveau compte, déjà utilisé pour Cap et Ligne du jour |
| Code | HTML + CSS + JavaScript (modules ES), sans framework ni étape de build | Chargement rapide, aucune dépendance à maintenir, fonctionne hors ligne |
| Installation | Manifest + service worker (cache de l'appli) | Icône sur l'écran d'accueil, ouverture plein écran, hors ligne |
| Stockage local | IndexedDB | Plus de capacité que localStorage, nécessaire pour les images du vision board |
| Synchronisation (phase 6) | Dépôt GitHub **privé** `oree-data`, fichier chiffré | Aucun nouveau compte ; GitHub ne voit que des données illisibles |
| Polices | Newsreader (titres, chiffres clés) + Hanken Grotesk (texte) | Hébergées dans l'appli, pas d'appel à Google Fonts |
| Graphiques | SVG dessinés à la main | Légers, nets sur tous les écrans, aux couleurs de l'appli |

Le code de l'appli est public (exigence de GitHub Pages gratuit), mais il ne contient **aucune donnée ni aucun secret** : tes données restent sur tes appareils et, chiffrées, dans le dépôt privé.

## 2. Structure du code

```
index.html            coquille de l'appli
manifest.webmanifest  installation PWA
sw.js                 cache hors ligne
css/app.css           système de design (thèmes, typographie, composants)
js/app.js             démarrage, navigation, thème, langue
js/store.js           données : IndexedDB + événements de mise à jour
js/i18n.js            textes français / anglais
js/icons.js           jeu d'icônes dessiné pour Orée
js/ui.js              feuilles (modales), formulaires, utilitaires
js/calc.js            tous les calculs (progression, finances, séries…)
js/views/*.js         une page par section
```

## 3. Modèle de données

Chaque enregistrement porte : `id` (UUID), `createdAt`, `updatedAt`, `deletedAt` (suppression douce, utile à la synchro) et `demo` (vrai pour les données de démonstration, toujours signalées).

| Collection | Champs principaux | Section |
|---|---|---|
| `tasks` | titre, date d'échéance, projet, priorité, fait le | Travail, Planning |
| `priorities` | titre, jour, fait | Accueil |
| `habits` / `habitLogs` | nom, fréquence / habitude, jour | Personnel |
| `events` | titre, date, heure de début et de fin, lieu, catégorie | Planning |
| `reminders` | texte, date et heure, fait | Planning |
| `transactions` | type (revenu/dépense), montant en centimes, date, catégorie, libellé | Finances |
| `budgets`, `savingsGoals`, `assets` | catégorie et plafond / cible / valeur | Finances |
| `goals` / `steps` | titre, horizon, domaine, échéance, priorité / étapes cochées | Objectifs |
| `health` | type (eau, sommeil, poids, mensuration, séance), valeur métrique, jour | Santé |
| `journal`, `moods` | texte, humeur 1 à 5, jour | Personnel |
| `vision`, `books`, `trips`, `reviews` | … | Phases 4 et 5 |
| `settings` | prénom, langue, thème, widgets (ordre, visibilité, taille) | Réglages |

Les montants sont stockés en **centimes entiers** pour éviter les erreurs d'arrondi. Toutes les mesures sont métriques (ml, h, kg, cm).

## 4. Mises à jour automatiques

`store.js` est la seule porte d'entrée des données. Chaque ajout ou modification émet un événement ; la page affichée se recalcule à partir de `calc.js`. Cocher une tâche met donc à jour, sans action de ta part, la liste, les statistiques et la progression du jour.

## 5. Sécurité, synchronisation et sauvegarde

- **Code PIN** (phase 6) : verrouille l'appli à l'ouverture.
- **Chiffrement** : AES-GCM 256 bits via l'API Web Crypto du navigateur. La clé est dérivée (PBKDF2, 600 000 itérations) d'une **phrase secrète d'au moins 12 caractères**, distincte du PIN : un PIN à 6 chiffres se casse en quelques minutes si le fichier fuit, une phrase longue non.
- **Synchro** : un jeton GitHub à portée limitée (accès en écriture au seul dépôt `oree-data`) est saisi une fois par appareil et stocké uniquement sur cet appareil. Jamais dans le code.
- **Fusion** : enregistrement par enregistrement, le plus récent (`updatedAt`) l'emporte.
- **Sauvegarde** : export / import JSON disponible dès la phase 1 dans Réglages.

## 6. Intégrations (phase 5, facultatives)

| Intégration | Faisabilité | Configuration nécessaire |
|---|---|---|
| Google Agenda (lecture) | Oui, OAuth Google côté navigateur | Créer un identifiant OAuth dans Google Cloud avec ton compte Google |
| Gmail (lecture des derniers mails) | Oui, même mécanisme | Idem |
| Notifications appli ouverte | Oui | Autorisation du navigateur |
| Notifications appli fermée | Limité : Android ne déclenche pas de rappel programmé sans serveur d'envoi | À étudier (GitHub Actions + Web Push) |

## 7. Système de design

- **Couleurs (sombre)** : nuit de sous-bois `#0D1410`, surface `#141C17`, surface haute `#1B2520`, filet `#26322B`, forêt `#2F6B4F`, mousse `#8DB89F`, laiton `#C4A464`, ivoire `#E9E4D6`.
- **Couleurs (clair)** : papier lichen `#EDEFE8`, carte `#F8F9F5`, encre forêt `#13261C`, forêt `#245640`, laiton `#9A7A35`.
- **Typographie** : Newsreader pour la date, les titres et les grands chiffres ; Hanken Grotesk pour le texte, chiffres tabulaires pour les montants.
- **Espacements** : échelle de 4 px (4, 8, 12, 16, 24, 32, 48).
- **Mise en page** : téléphone < 760 px une colonne + barre d'onglets en bas ; tablette 760–1099 px rail latéral d'icônes + grille 2 colonnes ; ≥ 1100 px barre latérale complète.
- **Tactile** : zones de toucher de 44 px minimum, champs en 16 px (pas de zoom), marges de sécurité des écrans à encoche.
- **Mouvement** : transitions de 160–220 ms uniquement en réponse à une action ; désactivées si le système demande moins d'animations.

## 8. Phases

1. Identité visuelle, navigation, tableau de bord ← **livrée**
2. Personnel, planning, tâches
3. Finances, santé, objectifs
4. Vision board, apprentissage, voyages
5. Automatisations, intégrations, notifications
6. Synchro cloud chiffrée, PIN, sauvegardes automatiques
7. Tests, optimisation, finitions
