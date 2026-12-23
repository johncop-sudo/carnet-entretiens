# 🚗 Carnet d'Entretiens

Application web (PWA) pour gérer l'entretien de vos véhicules : kilométrage, factures, alertes d'entretien.

## ✨ Fonctionnalités

- **Gestion multi-véhicules** : nom personnalisé, immatriculation, marque, modèle, VIN, motorisation, énergie, huile préconisée, FAP, AdBlue, etc.
- **Planification des entretiens** : vidange, filtres, liquides, courroie de distribution, bougies... avec fréquence en km et/ou en mois, ou N/A
- **Suivi des factures** : date, kilométrage, garage, montant, types d'entretien réalisés
- **Alertes visuelles** :
  - 🟠 Orange : entretien à prévoir dans les 3 prochains mois
  - 🔴 Rouge : entretien en retard ou à faire dans la semaine
- **100% hors-ligne** : les données sont stockées localement (IndexedDB)
- **Installable** : utilisable comme une application native sur mobile et ordinateur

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

> ⚠️ La PWA (service worker) nécessite HTTPS ou localhost pour fonctionner.

## 🗂️ Structure

```
├── index.html          # Application principale (SPA)
├── manifest.json       # Manifest PWA
├── sw.js               # Service Worker (hors-ligne)
├── css/
│   └── styles.css      # Styles
├── js/
│   ├── db.js           # Couche base de données (IndexedDB)
│   └── app.js          # Logique applicative
└── icons/              # Icônes PWA
```

## 🔒 Données

Toutes les données sont stockées **localement** dans votre navigateur (IndexedDB). Aucune donnée n'est envoyée à un serveur. Pensez à exporter régulièrement vos données si vous changez d'appareil ou de navigateur.

## 📄 Licence

Libre d'utilisation.
