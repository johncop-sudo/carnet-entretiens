// ===== Base Renault : Clio III et Kadjar =====
// Motorisations et limites constructeur sourcées :
// - Motorisations Clio III : Wikipédia (Renault Clio III), AUTODOC
// - Motorisations Kadjar : bymycar.fr, aramisauto.com, L'Argus
// - Intervalles Clio III : odopass.fr (vidange 15 000 km/1 an essence
//   atmosphérique, bougies 60 000 km, courroie 120 000 km), auto-doc.fr
//   (courroie ~120 000 km essence, ~160 000 km diesels 1.5 dCi)
// - Liquide de frein : tous les 2 ans (Feu Vert)
// - Amortisseurs : ~80 000 km (ad.fr, auto-doc.fr, vroomly.com ; odopass.fr
//   indique remplacement à 100 000 km, contrôle tous les 20 000 km)
// - Embrayage : 120 000 à 200 000 km selon usage, retenu 150 000 km
//   (auto-doc.fr, iracing.fr, mycar83.fr, turbo-tendances.fr)
// - Vidange huile de boîte (poste "Vidange boîte de vitesses") :
//   * Boîte AUTOMATIQUE (EDC) : 60 000 km (Getrag/Magna, specialists)
//     (autocopilot.fr, piecesetpneus.com, shiftech.eu, garage-best-auto.fr)
//   * Boîte MANUELLE : Renault indique "à vie", experts recommandent
//     100 000 km ou 8 ans (60 000 km en usage intensif)
//     (auto-doc.fr, piecesetpneus.com)
// Les motorisations à chaîne de distribution (Kadjar TCe) n'ont pas
// d'échéance de courroie.
// Valeurs indicatives : le carnet constructeur prime. À revérifier annuellement.

// ===== Groupes de limites par type de motorisation =====
const RENAULT_INTERVAL_GROUPS = {
    // Clio III essence atmosphérique et 1.2 TCe (courroie de distribution)
    clio3_essence: {
        vidange: { km: 15000, months: 12 },
        filtre_air: { km: 40000, months: 24 },
        filtre_habitacle: { km: 15000, months: 12 },
        filtre_carburant: { km: 60000, months: 24 },
        distribution: { km: 120000, months: 60 },
        liquide_frein: { months: 24 },
        liquide_refroidissement: { km: 100000, months: 60 },
        bougies: { km: 60000, months: 48 },
        // Sources : ad.fr, auto-doc.fr, vroomly.com -> amortisseurs ~80 000 km
        amortisseurs: { km: 80000 },
        // Sources : auto-doc.fr, iracing.fr, mycar83.fr -> embrayage 120 000 à 200 000 km
        // Vidange huile de boîte recommandée tous les 60 000 km (surtout boîte EDC)
        embrayage: { km: 150000 }
    },
    // Clio III diesel 1.2 dCi / 1.5 dCi (courroie)
    clio3_diesel: {
        vidange: { km: 20000, months: 12 },
        filtre_air: { km: 40000, months: 24 },
        filtre_habitacle: { km: 15000, months: 12 },
        filtre_carburant: { km: 60000, months: 24 },
        distribution: { km: 160000, months: 60 },
        liquide_frein: { months: 24 },
        liquide_refroidissement: { km: 100000, months: 60 },
        amortisseurs: { km: 80000 },
        embrayage: { km: 150000 }
    },
    // Kadjar essence TCe (chaîne de distribution : pas d'échéance courroie)
    kadjar_essence: {
        vidange: { km: 20000, months: 12 },
        filtre_air: { km: 40000, months: 24 },
        filtre_habitacle: { km: 15000, months: 12 },
        filtre_carburant: { km: 60000, months: 24 },
        liquide_frein: { months: 24 },
        liquide_refroidissement: { km: 100000, months: 60 },
        bougies: { km: 60000, months: 48 },
        amortisseurs: { km: 80000 },
        embrayage: { km: 150000 }
    },
    // Kadjar diesel 1.5 dCi / 1.6 dCi / 1.7 Blue dCi (courroie)
    kadjar_diesel: {
        vidange: { km: 20000, months: 12 },
        filtre_air: { km: 40000, months: 24 },
        filtre_habitacle: { km: 15000, months: 12 },
        filtre_carburant: { km: 60000, months: 24 },
        distribution: { km: 160000, months: 60 },
        liquide_frein: { months: 24 },
        liquide_refroidissement: { km: 100000, months: 60 },
        amortisseurs: { km: 80000 },
        embrayage: { km: 150000 }
    }
};

// ===== Motorisations par modèle =====
const RENAULT_MODELS = {
    'clio iii': [
        { id: 'clio3-12-16v-75', label: '1.2 16V 75 ch', fuel: 'essence', timing: 'courroie', group: 'clio3_essence' },
        { id: 'clio3-12-tce-100', label: '1.2 TCe 100 ch', fuel: 'essence', timing: 'courroie', group: 'clio3_essence' },
        { id: 'clio3-14-16v-98', label: '1.4 16V 98 ch', fuel: 'essence', timing: 'courroie', group: 'clio3_essence' },
        { id: 'clio3-16-16v-110', label: '1.6 16V 110 ch', fuel: 'essence', timing: 'courroie', group: 'clio3_essence' },
        { id: 'clio3-16-16v-128', label: '1.6 16V 128 ch', fuel: 'essence', timing: 'courroie', group: 'clio3_essence' },
        { id: 'clio3-20-16v-140', label: '2.0 16V 140 ch', fuel: 'essence', timing: 'courroie', group: 'clio3_essence' },
        { id: 'clio3-12-dci-75', label: '1.2 dCi 75 ch', fuel: 'diesel', timing: 'courroie', group: 'clio3_diesel' },
        { id: 'clio3-15-dci-65', label: '1.5 dCi 65 ch', fuel: 'diesel', timing: 'courroie', group: 'clio3_diesel' },
        { id: 'clio3-15-dci-90', label: '1.5 dCi 90 ch', fuel: 'diesel', timing: 'courroie', group: 'clio3_diesel' },
        { id: 'clio3-15-dci-106', label: '1.5 dCi 106 ch', fuel: 'diesel', timing: 'courroie', group: 'clio3_diesel' }
    ],
    'kadjar': [
        { id: 'kadjar-12-tce-130', label: '1.2 TCe 130 ch', fuel: 'essence', timing: 'chaine', group: 'kadjar_essence' },
        { id: 'kadjar-13-tce-140', label: '1.3 TCe 140 ch', fuel: 'essence', timing: 'chaine', group: 'kadjar_essence' },
        { id: 'kadjar-13-tce-160', label: '1.3 TCe 160 ch', fuel: 'essence', timing: 'chaine', group: 'kadjar_essence' },
        { id: 'kadjar-16-tce-165', label: '1.6 TCe 165 ch', fuel: 'essence', timing: 'chaine', group: 'kadjar_essence' },
        { id: 'kadjar-15-dci-110', label: '1.5 dCi 110 ch', fuel: 'diesel', timing: 'courroie', group: 'kadjar_diesel' },
        { id: 'kadjar-15-blue-dci-115', label: '1.5 Blue dCi 115 ch', fuel: 'diesel', timing: 'courroie', group: 'kadjar_diesel' },
        { id: 'kadjar-16-dci-130', label: '1.6 dCi 130 ch', fuel: 'diesel', timing: 'courroie', group: 'kadjar_diesel' },
        { id: 'kadjar-16-dci-160', label: '1.6 dCi 160 ch', fuel: 'diesel', timing: 'courroie', group: 'kadjar_diesel' },
        { id: 'kadjar-17-blue-dci-150', label: '1.7 Blue dCi 150 ch', fuel: 'diesel', timing: 'courroie', group: 'kadjar_diesel' }
    ]
};

// ===== Listes pour les listes déroulantes du formulaire véhicule =====
const VEHICLE_BRANDS = ['Renault'];
const VEHICLE_MODELS = { renault: ['Clio III', 'Kadjar'] };

// Normalise un texte : minuscules, sans accents.
function normalizeText(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

// Motorisations disponibles pour un modèle donné.
function getMotorizationsForModel(model) {
    return RENAULT_MODELS[normalizeText(model)] || [];
}

// Retrouve une motorisation par son identifiant, son libellé exact,
// ou une saisie partielle (ex. "1.5 dCi 90" sans "ch").
function findMotorization(model, engine) {
    const list = getMotorizationsForModel(model);
    const e = normalizeText(engine);
    if (!e) return null;
    const exact = list.find(m => m.id === engine || normalizeText(m.label) === e);
    if (exact) return exact;
    return list.find(m => normalizeText(m.label).includes(e)) || null;
}

// Retrouve une motorisation Renault dans tous les modèles (fallback global).
function findMotorizationAnywhere(engine) {
    const all = [...getMotorizationsForModel('Clio III'), ...getMotorizationsForModel('Kadjar')];
    const e = normalizeText(engine);
    if (!e) return null;
    const exact = all.find(m => m.id === engine || normalizeText(m.label) === e);
    if (exact) return exact;
    return all.find(m => normalizeText(m.label).includes(e)) || null;
}

// Barème d'entretien d'une motorisation (ou null si inconnue).
function findMaintenanceSchedule(brand, model, engine) {
    if (normalizeText(brand) !== 'renault') return null;
    const motorization = findMotorization(model, engine);
    if (!motorization) return null;
    return RENAULT_INTERVAL_GROUPS[motorization.group] || null;
}
