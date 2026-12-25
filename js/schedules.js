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

// Normalise un texte : minuscules, sans accents (pour les correspondances).
function normalizeText(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

// Trouve le barème applicable à un véhicule (modèle prioritaire sur la marque).
function findMaintenanceSchedule(brand, model, fuel) {
    const b = normalizeText(brand);
    const m = normalizeText(model);
    if (!b) return null;

    for (const s of MAINTENANCE_SCHEDULES) {
        if (s.brand !== b) continue;
        if (s.models && !s.models.some(key => m.includes(key))) continue;
        return s.intervals;
    }
    return null;
}

// ===== Listes pour l'autocomplétion du formulaire véhicule =====
const VEHICLE_BRANDS = [
    'Audi', 'BMW', 'Citroën', 'Dacia', 'Ford', 'Hyundai', 'Kia',
    'Mercedes-Benz', 'Nissan', 'Opel', 'Peugeot', 'Renault', 'Seat',
    'Skoda', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'
];

const VEHICLE_MODELS = {
    renault: ['Clio', 'Captur', 'Mégane', 'Austral', 'Arkana', 'Symbioz', 'Twingo', 'Espace', 'Kadjar'],
    peugeot: ['208', '2008', '308', '3008', '5008', '508', '108'],
    citroen: ['C3', 'C3 Aircross', 'C4', 'C4 Cactus', 'C5 Aircross', 'Berlingo'],
    volkswagen: ['Polo', 'Golf', 'T-Roc', 'Tiguan', 'Passat', 'Taigo', 'T-Roc Cabriolet'],
    toyota: ['Yaris', 'Yaris Hybrid', 'Corolla', 'C-HR', 'RAV4', 'Aygo X'],
    dacia: ['Sandero', 'Duster', 'Jogger', 'Logan'],
    audi: ['A1', 'A3', 'A4', 'Q2', 'Q3', 'Q5'],
    bmw: ['Série 1', 'Série 3', 'X1', 'X3', 'X5'],
    'mercedes-benz': ['Classe A', 'Classe C', 'GLA', 'GLC', 'B-Class'],
    ford: ['Fiesta', 'Focus', 'Kuga', 'Puma', 'Tourneo'],
    hyundai: ['i10', 'i20', 'Tucson', 'Kona'],
    kia: ['Picanto', 'Rio', 'Sportage', 'Niro'],
    nissan: ['Micra', 'Juke', 'Qashqai', 'Leaf'],
    opel: ['Corsa', 'Astra', 'Mokka', 'Crossland'],
    seat: ['Ibiza', 'Leon', 'Arona', 'Ateca'],
    skoda: ['Fabia', 'Octavia', 'Karoq', 'Kodiaq'],
    tesla: ['Model 3', 'Model Y'],
    volvo: ['XC40', 'XC60', 'V60']
};
