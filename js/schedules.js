// ===== Base de barèmes d'entretien constructeur (indicative) =====
// Valeurs usuelles constatées sur les carnets d'entretien constructeurs.
// À vérifier dans votre carnet constructeur et à mettre à jour annuellement.
// Structure : brand (minuscules), models (sous-chaînes du modèle, optionnel),
// intervals par type d'entretien : { km: intervalle en km, months: intervalle en mois }.
// Si models est absent, le barème s'applique à toute la marque (fallback).

const MAINTENANCE_SCHEDULES = [
    {
        brand: 'renault',
        models: ['clio', 'captur', 'megane', 'austral', 'arkana', 'symbioz', 'rafale'],
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 60000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'renault',
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 60000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'peugeot',
        models: ['208', '308', '3008', '5008', '2008', '508'],
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 40000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'peugeot',
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 40000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'citroen',
        models: ['c3', 'c4', 'c5', 'c3 aircross', 'c5 aircross'],
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 40000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'citroen',
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 40000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'volkswagen',
        models: ['golf', 'polo', 't-roc', 'tiguan', 'passat', 'taigo'],
        intervals: {
            vidange: { km: 30000, months: 24 },
            filtre_habitacle: { km: 30000, months: 24 },
            filtre_air: { km: 60000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 180000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'volkswagen',
        intervals: {
            vidange: { km: 30000, months: 24 },
            filtre_habitacle: { km: 30000, months: 24 },
            filtre_air: { km: 60000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 180000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'toyota',
        models: ['yaris', 'corolla', 'c-hr', 'raving'],
        intervals: {
            vidange: { km: 15000, months: 12 },
            filtre_habitacle: { km: 15000, months: 12 },
            filtre_air: { km: 40000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 40000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 100000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'toyota',
        intervals: {
            vidange: { km: 15000, months: 12 },
            filtre_habitacle: { km: 15000, months: 12 },
            filtre_air: { km: 40000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 40000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 100000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'dacia',
        models: ['sandero', 'duster', 'jogger', 'logan'],
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 60000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    },
    {
        brand: 'dacia',
        intervals: {
            vidange: { km: 20000, months: 12 },
            filtre_habitacle: { km: 20000, months: 12 },
            filtre_air: { km: 60000, months: 24 },
            filtre_carburant: { km: 60000, months: 24 },
            liquide_frein: { km: 60000, months: 24 },
            liquide_refroidissement: { km: 100000, months: 60 },
            bougies: { km: 60000, months: 48 },
            distribution: { km: 120000, months: 60 },
            batterie_12v: { km: 60000, months: 48 },
            balais_essuie_glaces: { km: 20000, months: 12 }
        }
    }
];

// Trouve le barème applicable à un véhicule (modèle prioritaire sur la marque).
function findMaintenanceSchedule(brand, model, fuel) {
    const b = (brand || '').toLowerCase().trim();
    const m = (model || '').toLowerCase();
    if (!b) return null;

    for (const s of MAINTENANCE_SCHEDULES) {
        if (s.brand !== b) continue;
        if (s.models && !s.models.some(key => m.includes(key))) continue;
        return s.intervals;
    }
    return null;
}
