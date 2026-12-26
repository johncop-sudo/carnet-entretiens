// ===== Listes Renault : Clio III et Kadjar =====
// Motorisations sourcées : Wikipédia (Renault Clio III), AUTODOC,
// bymycar.fr, aramisauto.com, L'Argus.
// Les limites d'entretien sont saisies manuellement par l'utilisateur.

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

