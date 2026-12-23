# 🚗 Carnet d'Entretiens

Application web (PWA) pour gérer l'entretien de vos véhicules : kilométrage, factures, alertes d'entretien.
Avec synchronisation cloud optionnelle (Supabase) pour partager le même carnet entre plusieurs téléphones.

## ✨ Fonctionnalités

- **Gestion multi-véhicules** : nom personnalisé, immatriculation, marque, modèle, VIN, motorisation, énergie, huile préconisée, FAP, AdBlue, etc.
- **Planification des entretiens** : vidange, filtres, liquides, courroie de distribution, bougies... avec fréquence en km et/ou en mois, ou N/A
- **Suivi des factures** : date, kilométrage, garage, montant, types d'entretien réalisés
- **Pleins d'essence** : saisie rapide depuis le tableau de bord (véhicule, date, km, coût, prix au litre optionnel)
- **Suivi carburant** : consommations L/100 km calculées entre deux pleins, graphique, budget total et mensuel, prix moyen au litre — le tout dans un onglet dédié avec filtre par véhicule
- **Alertes visuelles** :
  - 🟠 Orange : entretien à prévoir dans les 3 prochains mois
  - 🔴 Rouge : entretien en retard ou à faire dans la semaine
- **Hors-ligne** : les données sont stockées localement (IndexedDB) par défaut
- **Synchronisation cloud (optionnelle)** : backend Supabase gratuit pour partager le carnet entre téléphones, avec authentification par email
- **Installable** : utilisable comme une application native sur mobile et ordinateur

## ☁️ Synchronisation entre téléphones (Supabase)

Par défaut, l'application fonctionne en **mode local** : les données restent sur l'appareil.
Pour partager le carnet (ex. vous et votre épouse sur vos téléphones respectifs) :

1. Créez un compte gratuit sur [supabase.com](https://supabase.com) et un nouveau projet
2. Dans **SQL Editor**, exécutez le script `supabase/schema.sql` (bouton "Copier" disponible dans l'app, onglet Réglages)
3. Dans **Authentication > Settings**, désactivez "Confirm email" pour simplifier la connexion
4. Récupérez l'**URL du projet** et la **clé anon** (Settings > API)
5. Dans l'app, onglet **Réglages** : collez l'URL et la clé, puis enregistrez
6. Créez un compte (ou connectez-vous) avec votre email
7. Si vous aviez des données en local, cliquez sur **« Importer les données locales »**
8. Sur l'autre téléphone : répétez les étapes 5 et 6 avec votre propre compte

Les données se synchronisent automatiquement toutes les 30 secondes et à chaque modification.

> Les données sont partagées entre tous les comptes configurés sur votre projet Supabase.
> La grille de sécurité (RLS) autorise la lecture/écriture pour tout utilisateur connecté : c'est un carnet familial partagé.

## 📱 Installation

### Sur ordinateur (Chrome, Edge)
1. Ouvrez l'application dans votre navigateur
2. Cliquez sur l'icône d'installation dans la barre d'adresse (ou menu → "Installer l'application")

### Sur Android (Chrome)
1. Ouvrez l'application dans Chrome
2. Menu → "Ajouter à l'écran d'accueil" ou "Installer l'application"

### Sur iOS (Safari)
1. Ouvrez l'application dans Safari
2. Bouton Partager → "Sur l'écran d'accueil"

## 🚀 Développement local

Pour tester en local, servez le dossier avec un serveur HTTP :

```bash
# Avec Python
python3 -m http.server 8000

# Ou avec Node.js (npx)
npx serve .
```

Puis ouvrez http://localhost:8000

> ⚠️ La PWA (service worker) et la synchro cloud nécessitent HTTPS ou localhost.

## 🗂️ Structure

```
├── index.html              # Application principale (SPA)
├── manifest.json           # Manifest PWA
├── sw.js                   # Service Worker (hors-ligne)
├── css/
│   └── styles.css          # Styles
├── js/
│   ├── db.js               # Couche données : IndexedDB local + Supabase cloud
│   └── app.js              # Logique applicative
├── supabase/
│   └── schema.sql          # Script de création des tables Supabase
└── icons/                  # Icônes PWA
```

## 🔒 Données

- **Mode local** : données stockées dans le navigateur (IndexedDB), aucun envoi vers un serveur.
- **Mode cloud** : données stockées dans votre projet Supabase (PostgreSQL), accessibles depuis vos appareils connectés avec votre compte.

Pensez à exporter régulièrement vos données si vous changez d'appareil ou de navigateur en mode local.

## 📄 Licence

Libre d'utilisation.
