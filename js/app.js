// ===== Catalogue des entretiens génériques =====
const ENTRETIEN_CATEGORIES = {
    controls: 'Contrôles réguliers',
    periodic: 'Entretien périodique',
    wear: 'Pièces d\'usure et sécurité',
    thermal: 'Spécificités thermiques / hybrides',
    electric: 'Spécificités électriques / hybrides rechargeables',
    other: 'Autres'
};

const ENTRETIEN_TYPES = {
    // Contrôles réguliers (toutes énergies)
    pneus_pression: { label: 'Pression et état des pneus', category: 'controls', energies: 'all', generic: true },
    niveaux_liquides: { label: 'Niveaux de liquides (lave-glace, refroidissement, frein)', category: 'controls', energies: 'all', generic: true },
    eclairage: { label: 'Éclairage et signalisation', category: 'controls', energies: 'all', generic: true },
    essuie_glaces_controle: { label: 'Contrôle des essuie-glaces', category: 'controls', energies: 'all', generic: true },
    // Entretien périodique (toutes énergies)
    filtre_habitacle: { label: 'Filtre d\'habitacle', category: 'periodic', energies: 'all', generic: true },
    climatisation: { label: 'Climatisation / pompe à chaleur', category: 'periodic', energies: 'all', generic: true },
    liquide_frein: { label: 'Liquide de frein (purge et remplacement)', category: 'periodic', energies: 'all', generic: true },
    liquide_refroidissement: { label: 'Liquide de refroidissement', category: 'periodic', energies: 'all', generic: true },
    batterie_12v: { label: 'Batterie 12 V', category: 'periodic', energies: 'all', generic: true },
    diagnostic_electronique: { label: 'Diagnostic électronique', category: 'periodic', energies: 'all', generic: true },
    // Pièces d'usure et organes de sécurité (toutes énergies)
    pneumatiques: { label: 'Pneumatiques (remplacement, géométrie)', category: 'wear', energies: 'all', generic: true },
    freinage: { label: 'Freinage (plaquettes et disques)', category: 'wear', energies: 'all', generic: true },
    suspensions: { label: 'Suspensions et direction', category: 'wear', energies: 'all', generic: true },
    balais_essuie_glaces: { label: 'Balais d\'essuie-glaces', category: 'wear', energies: 'all', generic: true },
    carrosserie: { label: 'Carrosserie, joints et châssis', category: 'wear', energies: 'all', generic: true },
    // Spécificités thermiques et hybrides
    vidange: { label: 'Vidange + filtre à huile', category: 'thermal', energies: 'thermal', generic: true },
    filtre_air: { label: 'Filtre à air', category: 'thermal', energies: 'thermal', generic: true },
    filtre_carburant: { label: 'Filtre carburant', category: 'thermal', energies: 'thermal', generic: true },
    bougies: { label: 'Bougies / préchauffage', category: 'thermal', energies: 'thermal', generic: true },
    distribution: { label: 'Distribution (courroie ou chaîne)', category: 'thermal', energies: 'thermal', generic: true },
    echappement_fap: { label: 'Échappement, catalyseur, FAP et AdBlue', category: 'thermal', energies: 'thermal', generic: true },
    boite_embrayage: { label: 'Boîte de vitesses / embrayage', category: 'thermal', energies: 'thermal', generic: true },
    // Spécificités électriques et hybrides rechargeables
    cables_recharge: { label: 'Câbles de recharge et prise', category: 'electric', energies: 'electric', generic: true },
    soh_batterie: { label: 'SOH batterie haute tension et refroidissement', category: 'electric', energies: 'electric', generic: true },
    reducteur: { label: 'Réducteur (vidange éventuelle)', category: 'electric', energies: 'electric', generic: true },
    // Types supplémentaires (entretiens personnalisés, non créés automatiquement)
    adblue: { label: 'AdBlue', category: 'thermal', energies: 'thermal' },
    amortisseurs: { label: 'Amortisseurs', category: 'wear', energies: 'all' },
    boite_auto: { label: 'Boîte automatique', category: 'thermal', energies: 'thermal' },
    vanne_egr: { label: 'Vanne EGR', category: 'thermal', energies: 'thermal' },
    courroie: { label: 'Courroie de distribution', category: 'thermal', energies: 'thermal' },
    autre: { label: 'Autre', category: 'other', energies: 'all' }
};

// ===== État global =====
const APP_VERSION = '1.21';
let vehicles = [];
let entretiens = [];
let factures = [];
let fillups = [];
let currentVehicleId = null;
let fillupFormVisible = false;
let returnToDetail = false;
let limitsUserEdited = false;

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', async () => {
    await initDB();
    await loadData();
    setupEventListeners();
    renderAll();
    renderSettings();
    registerServiceWorker();
    startAutoRefresh();
});

async function loadData() {
    vehicles = await dbGetAll(DB_STORES.VEHICLES);
    entretiens = await dbGetAll(DB_STORES.ENTRETIENS);
    factures = await dbGetAll(DB_STORES.FACTURES);
    fillups = await dbGetAll(DB_STORES.FILLUPS);
}

let autoRefreshTimer = null;
function startAutoRefresh() {
    if (autoRefreshTimer) clearInterval(autoRefreshTimer);
    autoRefreshTimer = setInterval(async () => {
        if (getDataMode() === 'supabase' && isCloudConnected()) {
            try {
                await loadData();
                renderAll();
                renderSettings();
            } catch (e) { /* erreur réseau temporaires ignorée */ }
        }
    }, 30000);
}

function setupEventListeners() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Modal close: délégation d'événements pour fonctionner aussi sur les contenus dynamiques
    document.addEventListener('click', (e) => {
        if (e.target.closest('.modal-close, .modal-close-btn')) closeAllModals();
    });

    // Close modal on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAllModals();
        });
    });

    // Settings gear
    document.getElementById('btn-settings').addEventListener('click', () => switchTab('reglages'));

    // Forced reload: clear caches and service workers to get latest version
    document.getElementById('btn-hard-reload').addEventListener('click', hardReload);

    // Add buttons
    document.getElementById('btn-add-vehicle').addEventListener('click', () => openVehicleModal());

    // Forms
    document.getElementById('form-vehicle').addEventListener('submit', handleVehicleSubmit);
    document.getElementById('form-entretien').addEventListener('submit', handleEntretienSubmit);
    document.getElementById('form-facture').addEventListener('submit', handleFactureSubmit);

    // Entretien frequency type change
    document.getElementById('entretien-frequency-type').addEventListener('change', toggleEntretienFields);

    // ===== Réglages / Sync =====
    document.getElementById('btn-refresh').addEventListener('click', async () => {
        await refreshData();
    });
    document.getElementById('btn-supabase-save').addEventListener('click', handleSaveSupabaseConfig);
    document.getElementById('btn-supabase-clear').addEventListener('click', handleClearSupabaseConfig);
    document.getElementById('btn-copy-sql').addEventListener('click', copySchemaSql);
    document.getElementById('btn-signin').addEventListener('click', handleSignIn);
    document.getElementById('btn-signup').addEventListener('click', handleSignUp);
    document.getElementById('btn-signout').addEventListener('click', handleSignOut);
    document.getElementById('btn-migrate').addEventListener('click', handleMigrate);

    // ===== Pleins d'essence =====
    document.getElementById('form-quick-fillup').addEventListener('submit', handleQuickFillup);
    document.getElementById('form-fillup').addEventListener('submit', handleFillupSubmit);
    document.getElementById('btn-add-fillup').addEventListener('click', () => openFillupModal());
    document.getElementById('essence-vehicle-filter').addEventListener('change', renderFillups);
    document.getElementById('qf-vehicle').addEventListener('change', () => {
        const v = vehicles.find(x => x.id === parseInt(document.getElementById('qf-vehicle').value));
        if (v) document.getElementById('qf-km').value = v.mileage;
    });
    document.getElementById('fillup-vehicle').addEventListener('change', () => {
        const v = vehicles.find(x => x.id === parseInt(document.getElementById('fillup-vehicle').value));
        if (v) document.getElementById('fillup-km').value = v.mileage;
    });
    document.getElementById('btn-toggle-fillup').addEventListener('click', toggleFillupForm);
    document.getElementById('facture-vehicle').addEventListener('change', updateFactureEntretiensInfo);
    // Dropdowns personnalisés marque/modèle (HTML/JS, fonctionnels sur tout navigateur)
    setupDropdown('vehicle-brand-toggle', 'vehicle-brand-menu', (value, label) => {
        document.getElementById('vehicle-brand').value = value;
        if (value === OTHER_VALUE) {
            document.getElementById('vehicle-brand-other').value = '';
            document.getElementById('vehicle-brand-toggle').textContent = 'Autre marque...';
        } else {
            document.getElementById('vehicle-brand-toggle').textContent = label;
        }
        toggleOtherFields();
        populateModelDropdown();
        maybeRefreshLimits();
    });
    setupDropdown('vehicle-model-toggle', 'vehicle-model-menu', (value, label) => {
        document.getElementById('vehicle-model').value = value;
        if (value === OTHER_VALUE) {
            document.getElementById('vehicle-model-other').value = '';
            document.getElementById('vehicle-model-toggle').textContent = 'Autre modèle...';
        } else {
            document.getElementById('vehicle-model-toggle').textContent = label;
        }
        toggleOtherFields();
        maybeRefreshLimits();
    });
    document.addEventListener('click', () => {
        document.querySelectorAll('.dd-menu').forEach(m => { m.style.display = 'none'; });
    });
    ['vehicle-fuel', 'vehicle-mileage', 'vehicle-first-registration', 'vehicle-brand-other', 'vehicle-model-other'].forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('change', maybeRefreshLimits);
        el.addEventListener('input', maybeRefreshLimits);
    });
    document.getElementById('vehicle-limits-list').addEventListener('input', () => {
        limitsUserEdited = true;
    });
    document.getElementById('btn-recalc-limits').addEventListener('click', recalcLimitsFormInputs);
}

async function hardReload() {
    const btn = document.getElementById('btn-hard-reload');
    btn.disabled = true;
    try {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
        if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map(r => r.unregister()));
        }
    } catch (e) { /* continuer malgré tout */ }
    // Timestamp anti-cache HTTP pour forcer une requête réseau fraîche
    const url = new URL(window.location.href);
    url.searchParams.set('_reload', Date.now().toString());
    window.location.href = url.toString();
}

function maybeRefreshLimits() {
    if (!document.getElementById('vehicle-id').value && !limitsUserEdited) renderVehicleLimitsSection(null);
}

const OTHER_VALUE = '__other__';

function setupDropdown(toggleId, menuId, onSelect) {
    const toggle = document.getElementById(toggleId);
    const menu = document.getElementById(menuId);
    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = menu.style.display === 'block';
        document.querySelectorAll('.dd-menu').forEach(m => { m.style.display = 'none'; });
        menu.style.display = isOpen ? 'none' : 'block';
    });
    menu.addEventListener('click', (e) => {
        const item = e.target.closest('.dd-item');
        if (!item) return;
        e.stopPropagation();
        menu.style.display = 'none';
        onSelect(item.dataset.value, item.textContent);
    });
}

function fillDropdownMenu(menuId, items) {
    document.getElementById(menuId).innerHTML = items
        .map(it => `<button type="button" class="dd-item" data-value="${escapeHTML(it.value)}">${escapeHTML(it.label)}</button>`)
        .join('');
}

function populateBrandDropdown(selected) {
    fillDropdownMenu('vehicle-brand-menu',
        VEHICLE_BRANDS.map(b => ({ value: b, label: b }))
        .concat([{ value: OTHER_VALUE, label: 'Autre...' }]));
    setVehicleBrandValue(selected || '');
}

function setVehicleBrandValue(value) {
    const hidden = document.getElementById('vehicle-brand');
    const otherInput = document.getElementById('vehicle-brand-other');
    const toggle = document.getElementById('vehicle-brand-toggle');
    if (value && !VEHICLE_BRANDS.includes(value)) {
        hidden.value = OTHER_VALUE;
        otherInput.value = value;
        toggle.textContent = value;
    } else {
        hidden.value = value || '';
        otherInput.value = '';
        toggle.textContent = value || 'Sélectionner la marque...';
    }
    toggleOtherFields();
}

function getVehicleBrandValue() {
    const hidden = document.getElementById('vehicle-brand');
    return hidden.value === OTHER_VALUE ? document.getElementById('vehicle-brand-other').value : hidden.value;
}

function populateModelDropdown(selected) {
    const brand = getVehicleBrandValue();
    const models = VEHICLE_MODELS[normalizeText(brand)] || [...new Set(Object.values(VEHICLE_MODELS).flat())];
    fillDropdownMenu('vehicle-model-menu',
        models.map(m => ({ value: m, label: m }))
        .concat([{ value: OTHER_VALUE, label: 'Autre...' }]));
    setVehicleModelValue(selected || '');
}

function setVehicleModelValue(value) {
    const hidden = document.getElementById('vehicle-model');
    const otherInput = document.getElementById('vehicle-model-other');
    const toggle = document.getElementById('vehicle-model-toggle');
    const knownModels = [...new Set(Object.values(VEHICLE_MODELS).flat())];
    if (value && !knownModels.includes(value)) {
        hidden.value = OTHER_VALUE;
        otherInput.value = value;
        toggle.textContent = value;
    } else {
        hidden.value = value || '';
        otherInput.value = '';
        toggle.textContent = value || 'Sélectionner le modèle...';
    }
    toggleOtherFields();
}

function getVehicleModelValue() {
    const hidden = document.getElementById('vehicle-model');
    return hidden.value === OTHER_VALUE ? document.getElementById('vehicle-model-other').value : hidden.value;
}

function toggleOtherFields() {
    const brandOther = document.getElementById('vehicle-brand-other');
    const brandOtherVisible = document.getElementById('vehicle-brand').value === OTHER_VALUE;
    brandOther.style.display = brandOtherVisible ? 'block' : 'none';
    brandOther.required = brandOtherVisible;
    const modelOther = document.getElementById('vehicle-model-other');
    const modelOtherVisible = document.getElementById('vehicle-model').value === OTHER_VALUE;
    modelOther.style.display = modelOtherVisible ? 'block' : 'none';
    modelOther.required = modelOtherVisible;
}

// Au moment de l'enregistrement d'un nouveau véhicule, complète les limites
// laissées vides avec le barème constructeur (filet de sécurité).
function applyScheduleToEmptyLimits() {
    const brand = getVehicleBrandValue();
    const model = getVehicleModelValue();
    const fuel = document.getElementById('vehicle-fuel').value;
    const mileage = parseInt(document.getElementById('vehicle-mileage').value);
    const firstRegistration = document.getElementById('vehicle-first-registration').value;
    const schedule = findMaintenanceSchedule(brand, model, fuel);
    if (!schedule) return;
    genericTypesForFuel(fuel).forEach(type => {
        const limits = computeScheduleLimits(schedule, type, firstRegistration, mileage);
        const dateInput = document.querySelector(`#vehicle-limits-list input[data-entretien-type="${type}"][data-limit="nextDate"]`);
        const kmInput = document.querySelector(`#vehicle-limits-list input[data-entretien-type="${type}"][data-limit="nextKm"]`);
        if (dateInput && !dateInput.value && limits.nextDate) dateInput.value = limits.nextDate;
        if (kmInput && !kmInput.value && limits.nextKm) kmInput.value = limits.nextKm;
    });
}

function toggleFillupForm() {
    if (!vehicles.length) {
        alert('Ajoutez d\'abord un véhicule dans l\'onglet Véhicules.');
        return;
    }
    fillupFormVisible = !fillupFormVisible;
    document.getElementById('quick-fillup-card').style.display = fillupFormVisible ? 'block' : 'none';
    document.getElementById('btn-toggle-fillup').textContent = fillupFormVisible ? 'Fermer' : 'Station essence';
}

// ===== Navigation =====
function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.getElementById('btn-settings').classList.toggle('active', tabName === 'reglages');
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `tab-${tabName}`);
    });
    if (tabName === 'reglages') renderSettings();
    renderAll();
}

// ===== Modals =====
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    returnToDetail = false;
}

function refreshVehicleDetailIfOpen() {
    const modal = document.getElementById('modal-vehicle-detail');
    if (modal.classList.contains('active') && currentVehicleId && vehicles.some(v => v.id === currentVehicleId)) {
        showVehicleDetail(currentVehicleId);
    }
}

function closeModalsAndRefreshDetail() {
    const detailWasOpen = document.getElementById('modal-vehicle-detail').classList.contains('active') || returnToDetail;
    closeAllModals();
    if (detailWasOpen && currentVehicleId && vehicles.some(v => v.id === currentVehicleId)) {
        showVehicleDetail(currentVehicleId);
    }
}

// Ouverture d'une modale depuis la fiche véhicule :
// la fiche se ferme d'abord (sinon elle masquerait la modale), et on mémorise le retour.
function detailOpenVehicle(vehicleId) {
    returnToDetail = true;
    document.getElementById('modal-vehicle-detail').classList.remove('active');
    openVehicleModal(vehicleId);
}

function detailOpenEntretien(entretienId, vehicleId) {
    returnToDetail = true;
    document.getElementById('modal-vehicle-detail').classList.remove('active');
    openEntretienModal(entretienId, vehicleId);
}

function detailOpenFacture(factureId, vehicleId) {
    returnToDetail = true;
    document.getElementById('modal-vehicle-detail').classList.remove('active');
    openFactureModal(factureId, vehicleId);
}

function openVehicleModal(vehicleId = null) {
    const form = document.getElementById('form-vehicle');
    form.reset();
    document.getElementById('vehicle-id').value = vehicleId || '';
    document.getElementById('modal-vehicle-title').textContent = vehicleId ? 'Modifier le véhicule' : 'Ajouter un véhicule';

    populateBrandDropdown();
    populateModelDropdown();

    if (vehicleId) {
        const vehicle = vehicles.find(v => v.id === vehicleId);
        if (vehicle) {
            document.getElementById('vehicle-name').value = vehicle.name || '';
            document.getElementById('vehicle-plate').value = vehicle.plate || '';
            document.getElementById('vehicle-serial').value = vehicle.serial || '';
            document.getElementById('vehicle-first-registration').value = vehicle.firstRegistration || '';
            document.getElementById('vehicle-engine').value = vehicle.engine || '';
            document.getElementById('vehicle-power').value = vehicle.power || '';
            document.getElementById('vehicle-timing').value = vehicle.timing || 'courroie';
            document.getElementById('vehicle-fuel').value = vehicle.fuel || 'essence';
            document.getElementById('vehicle-oil').value = vehicle.oil || '';
            document.getElementById('vehicle-dpf').value = vehicle.dpf || 'no';
            document.getElementById('vehicle-adblue').value = vehicle.adblue || 'no';
            document.getElementById('vehicle-mileage').value = vehicle.mileage || '';
            setVehicleBrandValue(vehicle.brand || '');
            populateModelDropdown();
            setVehicleModelValue(vehicle.model || '');
        }
    }
    limitsUserEdited = false;
    renderVehicleLimitsSection(vehicleId);
    openModal('modal-vehicle');
}

function openEntretienModal(entretienId = null, preselectedVehicleId = null) {
    const form = document.getElementById('form-entretien');
    form.reset();
    document.getElementById('entretien-id').value = entretienId || '';
    document.getElementById('modal-entretien-title').textContent = entretienId ? "Modifier l'entretien" : 'Planifier un entretien';

    // Populate vehicle select
    populateVehicleSelect('entretien-vehicle', preselectedVehicleId);
    populateEntretienTypeSelect();

    if (entretienId) {
        const entretien = entretiens.find(e => e.id === entretienId);
        if (entretien) {
            document.getElementById('entretien-vehicle').value = entretien.vehicleId;
            document.getElementById('entretien-type').value = entretien.type;
            document.getElementById('entretien-frequency-type').value = entretien.frequencyType || 'km';
            document.getElementById('entretien-interval-km').value = entretien.intervalKm || '';
            document.getElementById('entretien-interval-months').value = entretien.intervalMonths || '';
            document.getElementById('entretien-last-date').value = entretien.lastDate || '';
            document.getElementById('entretien-last-km').value = entretien.lastKm || '';
            document.getElementById('entretien-notes').value = entretien.notes || '';
            toggleEntretienFields();
        }
    } else {
        toggleEntretienFields();
    }
    openModal('modal-entretien');
}

function openFactureModal(factureId = null, preselectedVehicleId = null) {
    const form = document.getElementById('form-facture');
    form.reset();
    document.getElementById('facture-id').value = factureId || '';
    document.getElementById('modal-facture-title').textContent = factureId ? 'Modifier la facture' : 'Nouvelle facture';

    // Set default date to today
    document.getElementById('facture-date').value = new Date().toISOString().split('T')[0];

    populateVehicleSelect('facture-vehicle', preselectedVehicleId);
    populateFactureTypeCheckboxes();
    updateFactureEntretiensInfo();

    if (factureId) {
        const facture = factures.find(f => f.id === factureId);
        if (facture) {
            document.getElementById('facture-vehicle').value = facture.vehicleId;
            document.getElementById('facture-date').value = facture.date;
            document.getElementById('facture-km').value = facture.km;
            document.getElementById('facture-garage').value = facture.garage || '';
            document.getElementById('facture-montant').value = facture.montant || '';
            document.getElementById('facture-notes').value = facture.notes || '';

            // Check the right checkboxes
            document.querySelectorAll('#facture-types-checkboxes input[type="checkbox"]').forEach(cb => {
                cb.checked = facture.types.includes(cb.value);
            });
        }
    }
    openModal('modal-facture');
}

function populateVehicleSelect(selectId, selectedId = null) {
    const select = document.getElementById(selectId);
    select.innerHTML = '<option value="">Sélectionner un véhicule...</option>';
    vehicles.forEach(v => {
        const option = document.createElement('option');
        option.value = v.id;
        option.textContent = `${v.name} (${v.plate})`;
        if (selectedId && v.id === selectedId) option.selected = true;
        select.appendChild(option);
    });
}

function populateFactureTypeCheckboxes() {
    const container = document.getElementById('facture-types-checkboxes');
    container.innerHTML = '';
    Object.entries(ENTRETIEN_TYPES).forEach(([key, type]) => {
        const label = document.createElement('label');
        label.className = 'checkbox-item';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = key;
        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(type.label));
        container.appendChild(label);
    });
}

function updateFactureEntretiensInfo() {
    const vehicleId = parseInt(document.getElementById('facture-vehicle').value);
    const container = document.getElementById('facture-entretiens-info');
    const vehicleEntretiens = entretiens.filter(e => e.vehicleId === vehicleId);
    if (!vehicleId || !vehicleEntretiens.length) {
        container.style.display = 'none';
        return;
    }
    container.style.display = 'block';
    container.innerHTML =
        '<strong>Entretiens planifiés pour ce véhicule :</strong><br>' +
        vehicleEntretiens.map(e => {
            const t = ENTRETIEN_TYPES[e.type] || { label: e.type };
            const last = e.lastDate ? `dernier le ${formatDate(e.lastDate)}` : 'jamais réalisé';
            return `${t.label} — ${last}`;
        }).join('<br>') +
        '<br><span class="text-muted">En enregistrant la facture, les types d\'entretien cochés mettront à jour la date et le kilométrage de ces entretiens.</span>';
}

function toggleEntretienFields() {
    const freqType = document.getElementById('entretien-frequency-type').value;
    const kmGroup = document.getElementById('group-interval-km');
    const monthsGroup = document.getElementById('group-interval-months');

    kmGroup.style.display = (freqType === 'km' || freqType === 'both') ? 'flex' : 'none';
    monthsGroup.style.display = (freqType === 'time' || freqType === 'both') ? 'flex' : 'none';
}

// Auto-fill defaults when type changes
document.addEventListener('change', (e) => {
    if (e.target.id === 'entretien-type') {
        toggleEntretienFields();
    }
});

// ===== Form Handlers =====
async function handleVehicleSubmit(e) {
    e.preventDefault();
    if (!getVehicleBrandValue().trim() || !getVehicleModelValue().trim()) {
        alert('Veuillez renseigner la marque et le modèle du véhicule.');
        return;
    }
    const id = document.getElementById('vehicle-id').value;
    const vehicle = {
        name: document.getElementById('vehicle-name').value,
        plate: document.getElementById('vehicle-plate').value.toUpperCase(),
        brand: getVehicleBrandValue(),
        model: getVehicleModelValue(),
        serial: document.getElementById('vehicle-serial').value,
        firstRegistration: document.getElementById('vehicle-first-registration').value,
        engine: document.getElementById('vehicle-engine').value,
        power: document.getElementById('vehicle-power').value ? parseInt(document.getElementById('vehicle-power').value) : null,
        timing: document.getElementById('vehicle-timing').value,
        fuel: document.getElementById('vehicle-fuel').value,
        oil: document.getElementById('vehicle-oil').value,
        dpf: document.getElementById('vehicle-dpf').value,
        adblue: document.getElementById('vehicle-adblue').value,
        mileage: parseInt(document.getElementById('vehicle-mileage').value)
    };

    try {
        const isNew = !id;
        if (isNew) applyScheduleToEmptyLimits();
        if (id) {
            vehicle.id = parseInt(id);
            await dbPut(DB_STORES.VEHICLES, vehicle);
        } else {
            const newId = await dbAdd(DB_STORES.VEHICLES, vehicle);
            vehicle.id = newId;
        }
        await saveVehicleLimits(vehicle.id, isNew);
        await loadData();
        renderAll();
        closeModalsAndRefreshDetail();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

function genericTypesForFuel(fuel) {
    const isThermal = ['essence', 'diesel', 'gpl', 'hybride'].includes(fuel);
    const isElectric = ['electrique', 'hybride'].includes(fuel);
    return Object.entries(ENTRETIEN_TYPES)
        .filter(([, t]) => {
            if (!t.generic) return false;
            if (t.energies === 'all') return true;
            if (t.energies === 'thermal') return isThermal;
            if (t.energies === 'electric') return isElectric;
            return false;
        })
        .map(([key]) => key);
}

async function createGenericEntretiens(vehicle) {
    const existing = entretiens.filter(e => e.vehicleId === vehicle.id).map(e => e.type);
    const typesToCreate = genericTypesForFuel(vehicle.fuel).filter(t => !existing.includes(t));
    for (const type of typesToCreate) {
        await dbAdd(DB_STORES.ENTRETIENS, {
            vehicleId: vehicle.id,
            type,
            frequencyType: 'na',
            intervalKm: null,
            intervalMonths: null,
            nextDate: null,
            nextKm: null,
            lastDate: null,
            lastKm: null,
            notes: ''
        });
    }
    return typesToCreate.length;
}

async function addGenericEntretiens(vehicleId) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;
    const count = await createGenericEntretiens(vehicle);
    await loadData();
    renderAll();
    refreshVehicleDetailIfOpen();
    alert(count > 0 ? `${count} entretien(s) générique(s) ajouté(s).` : 'Tous les entretiens génériques sont déjà présents.');
}

function recalcLimitsFormInputs() {
    const vehicleId = document.getElementById('vehicle-id').value;
    if (!vehicleId) return;
    const vehicle = vehicles.find(v => v.id === parseInt(vehicleId));
    if (!vehicle) return;
    const schedule = findMaintenanceSchedule(vehicle.brand, vehicle.model, vehicle.fuel);
    if (!schedule) {
        alert('Aucun barème constructeur disponible pour cette marque/modèle.');
        return;
    }
    document.querySelectorAll('#vehicle-limits-list [data-entretien-type]').forEach(input => {
        const limits = computeScheduleLimits(schedule, input.dataset.entretienType, vehicle.firstRegistration, vehicle.mileage);
        if (input.dataset.limit === 'nextDate' && limits.nextDate) input.value = limits.nextDate;
        if (input.dataset.limit === 'nextKm' && limits.nextKm) input.value = limits.nextKm;
    });
    limitsUserEdited = true;
    alert('Limites recalculées selon le barème constructeur. Vérifiez puis enregistrez le véhicule pour appliquer.');
}

async function applyScheduleToVehicle(vehicleId) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;
    const schedule = findMaintenanceSchedule(vehicle.brand, vehicle.model, vehicle.fuel);
    if (!schedule) {
        alert('Aucun barème constructeur disponible pour cette marque/modèle. Vous pouvez renseigner les limites manuellement via « Modifier le véhicule ».');
        return;
    }
    if (!confirm('Recalculer les limites de tous les entretiens de ce véhicule selon le barème constructeur ?\n\nLes valeurs actuelles seront remplacées.')) return;
    const vehicleEntretiens = entretiens.filter(e => e.vehicleId === vehicleId);
    let updated = 0;
    for (const e of vehicleEntretiens) {
        const limits = computeScheduleLimits(schedule, e.type, vehicle.firstRegistration, vehicle.mileage);
        if (!limits.nextDate && !limits.nextKm) continue;
        e.nextDate = limits.nextDate || null;
        e.nextKm = limits.nextKm || null;
        await dbPut(DB_STORES.ENTRETIENS, e);
        updated++;
    }
    await loadData();
    renderAll();
    refreshVehicleDetailIfOpen();
    alert(`${updated} entretien(s) mis à jour selon le barème constructeur.`);
}

async function updateEntretienLimit(id, field, value) {
    const entretien = entretiens.find(e => e.id === id);
    if (!entretien) return;
    if (field === 'nextKm') {
        entretien.nextKm = value ? parseInt(value) : null;
    } else {
        entretien.nextDate = value || null;
    }
    try {
        await dbPut(DB_STORES.ENTRETIENS, entretien);
        await loadData();
        renderAll();
        refreshVehicleDetailIfOpen();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

// Prochaine échéance en km : premier multiple de l'intervalle strictement
// au-dessus du kilométrage actuel (ex. intervalle 20000, 45000 km -> 60000).
function computeNextKm(mileage, intervalKm) {
    if (!intervalKm || intervalKm <= 0) return null;
    if (!mileage || mileage <= 0) return intervalKm;
    return (Math.floor(mileage / intervalKm) + 1) * intervalKm;
}

// Prochaine échéance en date : premier anniversaire de la mise en circulation
// + intervalle de mois qui est dans le futur. Sans date de mise en circulation,
// on part d'aujourd'hui + intervalle.
function computeNextDate(firstRegistration, intervalMonths) {
    if (!intervalMonths || intervalMonths <= 0) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!firstRegistration) {
        const d = new Date(today);
        d.setMonth(d.getMonth() + intervalMonths);
        return d;
    }
    const next = new Date(firstRegistration);
    let guard = 0;
    while (next <= today && guard < 1200) {
        next.setMonth(next.getMonth() + intervalMonths);
        guard++;
    }
    return next;
}

// Calcule les limites pré-remplies pour un type d'entretien à partir du barème,
// en tenant compte de la mise en circulation et du kilométrage actuel.
function computeScheduleLimits(schedule, type, firstRegistration, mileage) {
    const interval = schedule ? schedule[type] : null;
    if (!interval) return { nextDate: '', nextKm: '' };
    const nextKm = computeNextKm(mileage, interval.km);
    const nextDate = computeNextDate(firstRegistration, interval.months);
    return {
        nextDate: nextDate ? nextDate.toISOString().split('T')[0] : '',
        nextKm: nextKm || ''
    };
}

function renderVehicleLimitsSection(vehicleId) {
    const section = document.getElementById('vehicle-limits-section');
    const list = document.getElementById('vehicle-limits-list');
    let items = [];

    if (vehicleId) {
        // Édition : tous les entretiens existants du véhicule avec leurs limites
        items = entretiens
            .filter(e => e.vehicleId === vehicleId)
            .map(e => ({
                type: e.type,
                label: (ENTRETIEN_TYPES[e.type] || { label: e.type }).label,
                nextDate: e.nextDate || '',
                nextKm: e.nextKm !== null && e.nextKm !== undefined ? e.nextKm : ''
            }));
    } else {
        // Nouveau véhicule : entretiens génériques selon l'énergie choisie,
        // pré-remplis avec le barème constructeur en tenant compte de la
        // date de première mise en circulation et du kilométrage actuel
        const fuel = document.getElementById('vehicle-fuel').value;
        const brand = getVehicleBrandValue();
        const model = getVehicleModelValue();
        const mileage = parseInt(document.getElementById('vehicle-mileage').value);
        const firstRegistration = document.getElementById('vehicle-first-registration').value;
        const schedule = findMaintenanceSchedule(brand, model, fuel);
        items = genericTypesForFuel(fuel).map(type => {
            const limits = computeScheduleLimits(schedule, type, firstRegistration, mileage);
            return { type, label: ENTRETIEN_TYPES[type].label, nextDate: limits.nextDate, nextKm: limits.nextKm };
        });
    }

    if (!items.length) {
        section.style.display = 'none';
        return;
    }
    section.style.display = 'block';
    list.innerHTML = items.map(item => `
        <div class="vehicle-limit-row">
            <span class="vehicle-limit-label">${escapeHTML(item.label)}</span>
            <input type="date" title="Date limite" data-entretien-type="${item.type}" data-limit="nextDate" value="${item.nextDate}">
            <input type="number" placeholder="Km limite" title="Kilométrage limite" data-entretien-type="${item.type}" data-limit="nextKm" value="${item.nextKm}">
        </div>
    `).join('');
}

async function saveVehicleLimits(vehicleId, isNew) {
    const inputs = document.querySelectorAll('#vehicle-limits-list [data-entretien-type]');
    const limitsByType = {};
    inputs.forEach(input => {
        const type = input.dataset.entretienType;
        if (!limitsByType[type]) limitsByType[type] = {};
        limitsByType[type][input.dataset.limit] = input.value;
    });

    for (const [type, limits] of Object.entries(limitsByType)) {
        const nextDate = limits.nextDate || null;
        const nextKm = limits.nextKm ? parseInt(limits.nextKm) : null;
        if (isNew) {
            await dbAdd(DB_STORES.ENTRETIENS, {
                vehicleId,
                type,
                frequencyType: 'na',
                intervalKm: null,
                intervalMonths: null,
                nextDate,
                nextKm,
                lastDate: null,
                lastKm: null,
                notes: ''
            });
        } else {
            const existing = entretiens.find(e => e.vehicleId === vehicleId && e.type === type);
            if (existing) {
                existing.nextDate = nextDate;
                existing.nextKm = nextKm;
                await dbPut(DB_STORES.ENTRETIENS, existing);
            }
        }
    }
}

function populateEntretienTypeSelect(selected) {
    const select = document.getElementById('entretien-type');
    select.innerHTML = '';
    const groups = {};
    Object.entries(ENTRETIEN_TYPES).forEach(([key, t]) => {
        const cat = t.category || 'other';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push({ key, label: t.label });
    });
    Object.entries(groups).forEach(([cat, items]) => {
        const optgroup = document.createElement('optgroup');
        optgroup.label = ENTRETIEN_CATEGORIES[cat] || 'Autres';
        items.forEach(({ key, label }) => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = label;
            if (selected === key) opt.selected = true;
            optgroup.appendChild(opt);
        });
        select.appendChild(optgroup);
    });
}

async function handleEntretienSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('entretien-id').value;
    const freqType = document.getElementById('entretien-frequency-type').value;
    const entretien = {
        vehicleId: parseInt(document.getElementById('entretien-vehicle').value),
        type: document.getElementById('entretien-type').value,
        frequencyType: freqType,
        intervalKm: (freqType === 'km' || freqType === 'both') && document.getElementById('entretien-interval-km').value
            ? parseInt(document.getElementById('entretien-interval-km').value) : null,
        intervalMonths: (freqType === 'time' || freqType === 'both') && document.getElementById('entretien-interval-months').value
            ? parseInt(document.getElementById('entretien-interval-months').value) : null,
        lastDate: document.getElementById('entretien-last-date').value || null,
        lastKm: document.getElementById('entretien-last-km').value ? parseInt(document.getElementById('entretien-last-km').value) : null,
        notes: document.getElementById('entretien-notes').value
    };

    try {
        if (id) {
            entretien.id = parseInt(id);
            await dbPut(DB_STORES.ENTRETIENS, entretien);
        } else {
            await dbAdd(DB_STORES.ENTRETIENS, entretien);
        }
        await loadData();
        renderAll();
        closeModalsAndRefreshDetail();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

async function handleFactureSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('facture-id').value;
    const types = Array.from(document.querySelectorAll('#facture-types-checkboxes input[type="checkbox"]:checked'))
        .map(cb => cb.value);

    const facture = {
        vehicleId: parseInt(document.getElementById('facture-vehicle').value),
        date: document.getElementById('facture-date').value,
        km: parseInt(document.getElementById('facture-km').value),
        types: types,
        garage: document.getElementById('facture-garage').value,
        montant: document.getElementById('facture-montant').value ? parseFloat(document.getElementById('facture-montant').value) : null,
        notes: document.getElementById('facture-notes').value
    };

    try {
        if (id) {
            facture.id = parseInt(id);
            await dbPut(DB_STORES.FACTURES, facture);
        } else {
            await dbAdd(DB_STORES.FACTURES, facture);
        }

        // Update vehicle mileage if this_km is higher
        const vehicle = vehicles.find(v => v.id === facture.vehicleId);
        if (vehicle && facture.km > vehicle.mileage) {
            vehicle.mileage = facture.km;
            await dbPut(DB_STORES.VEHICLES, vehicle);
        }

        // Synchroniser les entretiens planifiés avec la facture :
        // les types cochés sont marqués comme réalisés à cette date et ce kilométrage
        for (const type of types) {
            const entretien = entretiens.find(e => e.vehicleId === facture.vehicleId && e.type === type);
            if (entretien) {
                entretien.lastDate = facture.date;
                entretien.lastKm = facture.km;
                await dbPut(DB_STORES.ENTRETIENS, entretien);
            }
        }

        await loadData();
        renderAll();
        closeModalsAndRefreshDetail();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

// ===== Rendering =====
function renderAll() {
    renderDashboard();
    renderFillups();
    populateQuickFillupSelect();
}

function renderDashboard() {
    const overviewContainer = document.getElementById('vehicles-overview');
    const quickCard = document.getElementById('quick-fillup-card');

    quickCard.style.display = (vehicles.length && fillupFormVisible) ? 'block' : 'none';

    if (vehicles.length === 0) {
        overviewContainer.innerHTML = `
            <div class="empty-state">
                <p>Vous n'avez pas encore de véhicule.</p>
                <button class="btn btn-primary" onclick="openVehicleModal()">+ Ajouter votre premier véhicule</button>
            </div>`;
    } else {
        overviewContainer.innerHTML = `<div class="vehicles-grid">${vehicles.map(v => vehicleCardHTML(v)).join('')}</div>`;
    }
}

function vehicleCardHTML(vehicle) {
    const vehicleAlerts = computeVehicleAlerts(vehicle.id);
    const hasDanger = vehicleAlerts.some(a => a.level === 'danger');
    const hasWarning = vehicleAlerts.some(a => a.level === 'warning');

    let cardClass = 'vehicle-card';
    const vehicleEntretiens = entretiens.filter(e => e.vehicleId === vehicle.id);
    if (!vehicleEntretiens.length) cardClass += ' status-neutral';
    else if (hasDanger) cardClass += ' status-danger';
    else if (hasWarning) cardClass += ' status-warning';
    else cardClass += ' status-ok';

    let badge = '';
    if (hasDanger) {
        const count = vehicleAlerts.filter(a => a.level === 'danger').length;
        badge = `<span class="vehicle-badge badge-danger">${count} entretien(s) en retard</span>`;
    } else if (hasWarning) {
        const count = vehicleAlerts.filter(a => a.level === 'warning').length;
        badge = `<span class="vehicle-badge badge-warning">${count} entretien(s) bientôt</span>`;
    } else if (vehicleEntretiens.length) {
        badge = `<span class="vehicle-badge badge-success">À jour</span>`;
    }

    return `
        <div class="${cardClass}" onclick="showVehicleDetail(${vehicle.id})">
            <div class="vehicle-card-main">
                <div style="min-width:0;">
                    <div class="vehicle-name">${escapeHTML(vehicle.name)}</div>
                    <div class="vehicle-info">${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)} · ${escapeHTML(vehicle.plate)}</div>
                    <div class="vehicle-info">
                        ${vehicle.engine ? `Motorisation: ${escapeHTML(vehicle.engine)}<br>` : ''}
                        Kilométrage: ${Number(vehicle.mileage).toLocaleString('fr-FR')} km
                    </div>
                    ${badge}
                </div>
                <div class="vehicle-quick-actions">
                    <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); openFillupModal(${vehicle.id})" title="Enregistrer un plein d'essence">⛽</button>
                    <button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); openFactureModal(null, ${vehicle.id})" title="Enregistrer une facture">📄</button>
                </div>
            </div>
        </div>
    `;
}

// ===== Pleins d'essence =====

function populateQuickFillupSelect() {
    const select = document.getElementById('qf-vehicle');
    const currentValue = select.value;
    select.innerHTML = '<option value="">Véhicule...</option>';
    vehicles.forEach(v => {
        const option = document.createElement('option');
        option.value = v.id;
        option.textContent = v.name;
        select.appendChild(option);
    });
    if (currentValue && vehicles.some(v => v.id === parseInt(currentValue))) {
        select.value = currentValue;
    } else if (vehicles.length === 1) {
        select.value = vehicles[0].id;
        select.dispatchEvent(new Event('change'));
    }
    const dateInput = document.getElementById('qf-date');
    if (!dateInput.value) dateInput.value = new Date().toISOString().split('T')[0];
}

async function handleQuickFillup(e) {
    e.preventDefault();
    const vehicleId = parseInt(document.getElementById('qf-vehicle').value);
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle) { alert('Sélectionnez un véhicule.'); return; }

    const totalCost = parseFloat(document.getElementById('qf-cost').value);
    const pricePerLiter = document.getElementById('qf-price').value ? parseFloat(document.getElementById('qf-price').value) : null;
    const km = parseInt(document.getElementById('qf-km').value);

    const fillup = {
        vehicleId,
        date: document.getElementById('qf-date').value,
        km,
        totalCost,
        pricePerLiter,
        liters: pricePerLiter ? Math.round((totalCost / pricePerLiter) * 100) / 100 : null,
        notes: ''
    };

    try {
        await dbAdd(DB_STORES.FILLUPS, fillup);
        if (km > vehicle.mileage) {
            vehicle.mileage = km;
            await dbPut(DB_STORES.VEHICLES, vehicle);
        }
        await loadData();
        renderAll();
        document.getElementById('qf-km').value = '';
        document.getElementById('qf-cost').value = '';
        document.getElementById('qf-price').value = '';
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

function openFillupModal(preselectedVehicleId = null) {
    const form = document.getElementById('form-fillup');
    form.reset();
    document.getElementById('fillup-date').value = new Date().toISOString().split('T')[0];
    populateVehicleSelect('fillup-vehicle', preselectedVehicleId);
    if (preselectedVehicleId) {
        const v = vehicles.find(x => x.id === preselectedVehicleId);
        if (v) document.getElementById('fillup-km').value = v.mileage;
    }
    openModal('modal-fillup');
}

async function handleFillupSubmit(e) {
    e.preventDefault();
    const vehicleId = parseInt(document.getElementById('fillup-vehicle').value);
    const vehicle = vehicles.find(v => v.id === vehicleId);
    const totalCost = parseFloat(document.getElementById('fillup-cost').value);
    const pricePerLiter = document.getElementById('fillup-price').value ? parseFloat(document.getElementById('fillup-price').value) : null;
    let liters = document.getElementById('fillup-liters').value ? parseFloat(document.getElementById('fillup-liters').value) : null;
    if (!liters && pricePerLiter) liters = Math.round((totalCost / pricePerLiter) * 100) / 100;
    const km = parseInt(document.getElementById('fillup-km').value);

    const fillup = {
        vehicleId,
        date: document.getElementById('fillup-date').value,
        km,
        totalCost,
        pricePerLiter,
        liters,
        notes: document.getElementById('fillup-notes').value
    };

    try {
        await dbAdd(DB_STORES.FILLUPS, fillup);
        if (vehicle && km > vehicle.mileage) {
            vehicle.mileage = km;
            await dbPut(DB_STORES.VEHICLES, vehicle);
        }
        await loadData();
        renderAll();
        closeModalsAndRefreshDetail();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

async function deleteFillup(id) {
    if (!confirm('Supprimer ce plein d\'essence ?')) return;
    await dbRemove(DB_STORES.FILLUPS, id);
    await loadData();
    renderAll();
}

function computeConsumptionMap() {
    const map = {};
    const byVehicle = {};
    fillups.forEach(f => {
        if (!byVehicle[f.vehicleId]) byVehicle[f.vehicleId] = [];
        byVehicle[f.vehicleId].push(f);
    });
    Object.values(byVehicle).forEach(list => {
        list.sort((a, b) => Number(a.km) - Number(b.km));
        let prev = null;
        list.forEach(f => {
            const km = Number(f.km);
            const liters = Number(f.liters);
            if (prev && liters > 0 && km > Number(prev.km)) {
                map[f.id] = {
                    conso: (liters / (km - Number(prev.km))) * 100,
                    distance: km - Number(prev.km),
                    liters
                };
            } else {
                map[f.id] = null;
            }
            prev = f;
        });
    });
    return map;
}

function renderFillups() {
    const filter = document.getElementById('essence-vehicle-filter');
    const currentFilter = filter.value || 'all';
    filter.innerHTML = '<option value="all">Tous les véhicules</option>';
    vehicles.forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.id;
        opt.textContent = v.name;
        filter.appendChild(opt);
    });
    filter.value = vehicles.some(v => v.id === parseInt(currentFilter)) ? currentFilter : 'all';

    const consumptionMap = computeConsumptionMap();
    const filtered = filter.value === 'all' ? fillups : fillups.filter(f => f.vehicleId === parseInt(filter.value));

    renderFuelStats(filtered, consumptionMap);
    renderConsumptionChart(filtered, consumptionMap);

    const list = document.getElementById('fillups-list');
    if (!filtered.length) {
        list.innerHTML = `
            <div class="empty-state">
                <p>Aucun plein enregistré.</p>
                <button class="btn btn-primary" onclick="openFillupModal()">+ Enregistrer un plein</button>
            </div>`;
        return;
    }
    const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date) || Number(b.km) - Number(a.km));
    list.innerHTML = sorted.map(f => {
        const vehicle = vehicles.find(v => v.id === f.vehicleId);
        const c = consumptionMap[f.id];
        const litersText = f.liters ? `${Number(f.liters).toFixed(2)} L` : 'Litres non renseignés';
        const priceText = f.pricePerLiter ? `${Number(f.pricePerLiter).toFixed(3)} €/L` : '';
        return `
            <div class="fillup-item">
                <div class="fillup-info">
                    <h4>${escapeHTML(vehicle ? vehicle.name : 'Véhicule supprimé')}</h4>
                    <p>
                        ${formatDate(f.date)} · ${Number(f.km).toLocaleString('fr-FR')} km · ${litersText}
                        ${priceText ? ' · ' + priceText : ''}
                    </p>
                    ${f.notes ? `<p>${escapeHTML(f.notes)}</p>` : ''}
                </div>
                <div style="text-align:right;">
                    ${c ? `<div class="fillup-conso">${c.conso.toFixed(1)} L/100</div>` : ''}
                    <div style="font-weight:600;">${Number(f.totalCost).toFixed(2)} €</div>
                    <button class="btn btn-sm btn-danger" onclick="deleteFillup(${f.id})">Supprimer</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderFuelStats(filtered, consumptionMap) {
    const totalCost = filtered.reduce((s, f) => s + Number(f.totalCost || 0), 0);
    const monthPrefix = new Date().toISOString().split('T')[0].slice(0, 7);
    const monthCost = filtered
        .filter(f => f.date && f.date.startsWith(monthPrefix))
        .reduce((s, f) => s + Number(f.totalCost || 0), 0);

    const totalLiters = filtered.reduce((s, f) => s + Number(f.liters || 0), 0);
    const avgPrice = totalLiters > 0 ? totalCost / totalLiters : null;

    let sumLiters = 0;
    let sumDistance = 0;
    filtered.forEach(f => {
        const c = consumptionMap[f.id];
        if (c) { sumLiters += c.liters; sumDistance += c.distance; }
    });
    const avgConso = sumDistance > 0 ? (sumLiters / sumDistance) * 100 : null;

    document.getElementById('fuel-stats').innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-value">${totalCost.toFixed(2)} €</div>
                <div class="stat-label">Budget total essence</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${monthCost.toFixed(2)} €</div>
                <div class="stat-label">Dépensé ce mois-ci</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${avgConso !== null ? avgConso.toFixed(1) + ' L/100' : '—'}</div>
                <div class="stat-label">Consommation moyenne</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${avgPrice !== null ? avgPrice.toFixed(3) + ' €' : '—'}</div>
                <div class="stat-label">Prix moyen au litre</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${filtered.length}</div>
                <div class="stat-label">Plein(s) enregistré(s)</div>
            </div>
        </div>
    `;
}

function renderConsumptionChart(filtered, consumptionMap) {
    const container = document.getElementById('consumption-chart');
    const entries = filtered
        .filter(f => consumptionMap[f.id])
        .sort((a, b) => Number(a.km) - Number(b.km))
        .slice(-12);

    if (!entries.length) {
        container.innerHTML = '<p class="text-muted" style="padding:1rem;">Pas encore assez de données. Enregistrez au moins deux pleins avec les litres (ou le prix au litre) pour voir votre consommation.</p>';
        return;
    }
    const maxConso = Math.max(...entries.map(f => consumptionMap[f.id].conso));
    container.innerHTML = `<div class="chart-container">${entries.map(f => {
        const c = consumptionMap[f.id];
        const height = Math.max(4, (c.conso / maxConso) * 130);
        const d = new Date(f.date);
        const label = d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        return `
            <div class="chart-bar-wrapper">
                <div class="chart-bar-value">${c.conso.toFixed(1)}</div>
                <div class="chart-bar" style="height:${height}px;" title="${formatDate(f.date)} : ${c.conso.toFixed(2)} L/100km sur ${c.distance} km"></div>
                <div class="chart-bar-label">${label}</div>
            </div>
        `;
    }).join('')}</div>`;
}

// ===== Vehicle Detail =====
function showVehicleDetail(vehicleId) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;

    currentVehicleId = vehicleId;
    const vehicleEntretiens = entretiens.filter(e => e.vehicleId === vehicleId);
    const vehicleFactures = factures.filter(f => f.vehicleId === vehicleId).sort((a, b) => new Date(b.date) - new Date(a.date));
    const vehicleFillups = fillups.filter(f => f.vehicleId === vehicleId);
    const consumptionMap = computeConsumptionMap();
    let sumLiters = 0;
    let sumDistance = 0;
    let totalFuelCost = 0;
    let totalLiters = 0;
    vehicleFillups.forEach(f => {
        totalFuelCost += Number(f.totalCost || 0);
        totalLiters += Number(f.liters || 0);
        const c = consumptionMap[f.id];
        if (c) { sumLiters += c.liters; sumDistance += c.distance; }
    });
    const avgConso = sumDistance > 0 ? (sumLiters / sumDistance) * 100 : null;
    const avgFuelPrice = totalLiters > 0 ? totalFuelCost / totalLiters : null;
    const lastFillup = [...vehicleFillups].sort((a, b) => Number(b.km) - Number(a.km))[0];

    // Liste des entretiens AU FORMAT des informations générales (label / valeur),
    // triés par catégorie. Seuls les entretiens avec une échéance définie
    // (date ou kilométrage) sont affichés. La gestion se fait via le formulaire véhicule.
    const categoriesOrder = ['controls', 'periodic', 'wear', 'thermal', 'electric', 'other'];
    const sortedEntretiens = [...vehicleEntretiens]
        .filter(e => e.nextDate || (e.nextKm !== null && e.nextKm !== undefined))
        .sort((a, b) => {
        const ca = categoriesOrder.indexOf((ENTRETIEN_TYPES[a.type] || {}).category || 'other');
        const cb = categoriesOrder.indexOf((ENTRETIEN_TYPES[b.type] || {}).category || 'other');
        if (ca !== cb) return ca - cb;
        return ((ENTRETIEN_TYPES[a.type] || {}).label || a.type).localeCompare((ENTRETIEN_TYPES[b.type] || {}).label || b.type);
    });
    const entretiensHtml = sortedEntretiens.map(e => {
        const status = computeEntretienStatus(e, vehicle);
        const typeInfo = ENTRETIEN_TYPES[e.type] || { label: e.type };
        let colorClass = 'text-success';
        if (status.status === 'na') colorClass = 'text-muted';
        else if (status.status === 'danger') colorClass = 'text-danger';
        else if (status.status === 'warning') colorClass = 'text-warning';
        const parts = [];
        if (e.nextDate) parts.push(formatDate(e.nextDate));
        if (e.nextKm !== null && e.nextKm !== undefined) parts.push(`${Number(e.nextKm).toLocaleString('fr-FR')} km`);
        const valueHtml = parts.length ? parts.join('<br>') : 'Non défini';
        return `
            <div class="detail-row">
                <span class="detail-label">${typeInfo.label}</span>
                <span class="detail-value ${colorClass}">${valueHtml}</span>
            </div>
        `;
    }).join('');

    const content = `
        <h2>${escapeHTML(vehicle.name)}</h2>
        <p class="text-muted mb-2">${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)} · ${escapeHTML(vehicle.plate)}</p>

        <div class="detail-section">
            <h3>Informations générales</h3>
            ${detailRow('Immatriculation', vehicle.plate)}
            ${detailRow('Marque', vehicle.brand)}
            ${detailRow('Modèle', vehicle.model)}
            ${vehicle.serial ? detailRow('N° de série', vehicle.serial) : ''}
            ${vehicle.firstRegistration ? detailRow('Mise en circulation', formatDate(vehicle.firstRegistration)) : ''}
            ${vehicle.engine ? detailRow('Motorisation', vehicle.engine) : ''}
            ${vehicle.power ? detailRow('Puissance', `${vehicle.power} ch`) : ''}
            ${vehicle.timing ? detailRow('Distribution', vehicle.timing === 'courroie' ? 'Courroie' : 'Chaîne') : ''}
            ${vehicle.fuel ? detailRow('Énergie', fuelLabel(vehicle.fuel)) : ''}
            ${vehicle.oil ? detailRow('Huile préconisée', vehicle.oil) : ''}
            ${detailRow('Filtre à particules', vehicle.dpf === 'yes' ? 'Oui' : 'Non')}
            ${detailRow('AdBlue', vehicle.adblue === 'yes' ? 'Oui' : 'Non')}
            ${detailRow('Kilométrage actuel', `${vehicle.mileage.toLocaleString('fr-FR')} km`)}
        </div>

        <div class="detail-section">
            <h3>Entretiens planifiés</h3>
            ${entretiensHtml || '<p class="text-muted">Aucun entretien avec échéance définie.</p>'}
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                <button class="btn btn-sm btn-secondary mt-1" onclick="applyScheduleToVehicle(${vehicle.id})">Recalculer les limites (barème)</button>
            </div>
        </div>

        <div class="detail-section">
            <h3>Consommation</h3>
            ${detailRow('Consommation moyenne', avgConso !== null ? `${avgConso.toFixed(1)} L/100 km` : 'Données insuffisantes')}
            ${detailRow('Dernier plein', lastFillup ? `${formatDate(lastFillup.date)} · ${Number(lastFillup.km).toLocaleString('fr-FR')} km` : 'Aucun')}
            ${lastFillup && lastFillup.liters ? detailRow('Dernier plein (volume)', `${Number(lastFillup.liters).toFixed(2)} L`) : ''}
            ${detailRow('Budget essence total', `${totalFuelCost.toFixed(2)} €`)}
            ${avgFuelPrice !== null ? detailRow('Prix moyen au litre', `${avgFuelPrice.toFixed(3)} €`) : ''}
            ${detailRow('Nombre de pleins', vehicleFillups.length)}
        </div>

        <div class="detail-section">
            <h3>Historique (${vehicleFactures.length} facture(s))</h3>
            ${vehicleFactures.length ? vehicleFactures.map(f => {
                const typesLabels = f.types.map(t => ENTRETIEN_TYPES[t]?.label || t);
                return `
                    <div class="detail-row">
                        <div>
                            <span class="detail-value">${formatDate(f.date)}</span>
                            <span class="detail-label"> · ${Number(f.km).toLocaleString('fr-FR')} km</span>
                            ${f.montant ? `<span class="detail-value text-primary"> · ${Number(f.montant).toFixed(2)} €</span>` : ''}
                            ${typesLabels.length ? `<br><span class="detail-label">${typesLabels.join(', ')}</span>` : ''}
                        </div>
                        <div style="display:flex; gap:0.25rem; flex-shrink:0;">
                            <button class="btn btn-sm btn-secondary" onclick="detailOpenFacture(${f.id}, ${vehicle.id})">Modifier</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteFacture(${f.id})">Supprimer</button>
                        </div>
                    </div>
                `;
            }).join('') : '<p class="text-muted">Aucune facture.</p>'}
            <button class="btn btn-sm btn-primary mt-1" onclick="detailOpenFacture(null, ${vehicle.id})">+ Ajouter une facture</button>
        </div>

        <div class="form-actions">
            <button class="btn btn-danger btn-xs" onclick="deleteVehicle(${vehicle.id})" style="margin-right:auto;">Supprimer le véhicule</button>
            <button class="btn btn-secondary btn-xs" onclick="closeAllModals()">Fermer</button>
            <button class="btn btn-primary btn-xs" onclick="detailOpenVehicle(${vehicle.id})">Modifier le véhicule</button>
        </div>
    `;

    document.getElementById('vehicle-detail-content').innerHTML = content;
    openModal('modal-vehicle-detail');
}

function detailRow(label, value) {
    return `<div class="detail-row"><span class="detail-label">${label}</span><span class="detail-value">${escapeHTML(String(value))}</span></div>`;
}

function fuelLabel(fuel) {
    const labels = { essence: 'Essence', diesel: 'Diesel', electrique: 'Électrique', hybride: 'Hybride', gpl: 'GPL' };
    return labels[fuel] || fuel;
}

// ===== Alerts Computation =====
function computeEntretienStatus(entretien, vehicle) {
    // Échéances directes paramétrées dans la fiche (prioritaires sur les intervalles)
    const hasDirectKm = entretien.nextKm !== null && entretien.nextKm !== undefined;
    const hasDirectDate = !!entretien.nextDate;
    if (hasDirectKm || hasDirectDate) {
        const today = new Date();
        const threeMonthsFromNow = new Date(today);
        threeMonthsFromNow.setMonth(today.getMonth() + 3);
        const nextKm = hasDirectKm ? Number(entretien.nextKm) : null;
        const nextDate = hasDirectDate ? new Date(entretien.nextDate) : null;
        let isOverdue = false;
        let isSoon = false;
        if (nextKm !== null && vehicle.mileage !== null && vehicle.mileage !== undefined) {
            if (Number(vehicle.mileage) >= nextKm) isOverdue = true;
            else if (nextKm - Number(vehicle.mileage) <= 1000) isSoon = true;
        }
        if (nextDate) {
            if (today >= nextDate) isOverdue = true;
            else if (nextDate <= threeMonthsFromNow) isSoon = true;
        }
        let status = 'ok';
        if (isOverdue) status = 'danger';
        else if (isSoon) status = 'warning';
        return { status, nextKm, nextDate };
    }

    if (entretien.frequencyType === 'na') {
        return { status: 'na' };
    }

    const today = new Date();
    const threeMonthsFromNow = new Date(today);
    threeMonthsFromNow.setMonth(today.getMonth() + 3);
    const oneWeekFromNow = new Date(today);
    oneWeekFromNow.setDate(today.getDate() + 7);

    let nextKm = null;
    let nextDate = null;
    let isOverdue = false;
    let isSoon = false;

    // Check km-based
    if (entretien.intervalKm && vehicle.mileage !== null) {
        const lastKm = entretien.lastKm || 0;
        nextKm = lastKm + entretien.intervalKm;
        if (vehicle.mileage >= nextKm) {
            isOverdue = true;
        } else if (nextKm - vehicle.mileage <= 1000) {
            isSoon = true;
        }
    }

    // Check time-based
    if (entretien.intervalMonths && entretien.lastDate) {
        const lastDate = new Date(entretien.lastDate);
        nextDate = new Date(lastDate);
        nextDate.setMonth(lastDate.getMonth() + entretien.intervalMonths);
        if (today >= nextDate) {
            isOverdue = true;
        } else if (nextDate <= threeMonthsFromNow) {
            isSoon = true;
        }
    }

    // If no lastDate but has intervalMonths, assume from vehicle firstRegistration
    if (entretien.intervalMonths && !entretien.lastDate && vehicle.firstRegistration) {
        const regDate = new Date(vehicle.firstRegistration);
        nextDate = new Date(regDate);
        nextDate.setMonth(regDate.getMonth() + entretien.intervalMonths);
        // Find the next occurrence after today
        while (nextDate < today) {
            nextDate.setMonth(nextDate.getMonth() + entretien.intervalMonths);
        }
        if (nextDate <= threeMonthsFromNow) {
            isSoon = true;
        }
    }

    let status = 'ok';
    if (isOverdue) status = 'danger';
    else if (isSoon) status = 'warning';

    return { status, nextKm, nextDate };
}

function computeVehicleAlerts(vehicleId) {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return [];

    const vehicleEntretiens = entretiens.filter(e => e.vehicleId === vehicleId);
    const alerts = [];

    vehicleEntretiens.forEach(e => {
        const status = computeEntretienStatus(e, vehicle);
        if (status.status === 'danger' || status.status === 'warning') {
            const typeInfo = ENTRETIEN_TYPES[e.type] || { label: e.type };
            let message = '';
            if (status.status === 'danger') {
                const parts = [];
                if (status.nextKm && vehicle.mileage >= status.nextKm) {
                    parts.push(`dépassé de ${(vehicle.mileage - status.nextKm).toLocaleString('fr-FR')} km`);
                }
                if (status.nextDate && new Date() >= status.nextDate) {
                    const days = Math.floor((new Date() - status.nextDate) / (1000 * 60 * 60 * 24));
                    parts.push(`en retard de ${days} jour(s)`);
                }
                message = parts.length ? `Entretien ${parts.join(' et ')}.` : 'Entretien dépassé.';
            } else {
                const parts = [];
                if (status.nextKm) {
                    const remaining = status.nextKm - vehicle.mileage;
                    if (remaining > 0 && remaining <= 1000) parts.push(`dans ${remaining.toLocaleString('fr-FR')} km`);
                }
                if (status.nextDate) {
                    const days = Math.floor((status.nextDate - new Date()) / (1000 * 60 * 60 * 24));
                    if (days >= 0 && days <= 90) parts.push(`dans ${days} jour(s)`);
                }
                message = parts.length ? `À prévoir ${parts.join(' ou ')}.` : 'À prévoir prochainement.';
            }

            alerts.push({
                level: status.status,
                vehicleId,
                vehicleName: vehicle.name,
                type: e.type,
                typeLabel: typeInfo.label,
                message
            });
        }
    });

    return alerts;
}

// ===== Delete operations =====
async function deleteVehicle(id) {
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return;
    if (!confirm(`Supprimer le véhicule "${vehicle.name}" ?\n\nCela supprimera aussi tous ses entretiens et factures.`)) return;

    await dbRemove(DB_STORES.VEHICLES, id);
    const vEntretiens = entretiens.filter(e => e.vehicleId === id);
    for (const e of vEntretiens) await dbRemove(DB_STORES.ENTRETIENS, e.id);
    const vFactures = factures.filter(f => f.vehicleId === id);
    for (const f of vFactures) await dbRemove(DB_STORES.FACTURES, f.id);
    const vFillups = fillups.filter(f => f.vehicleId === id);
    for (const f of vFillups) await dbRemove(DB_STORES.FILLUPS, f.id);

    await loadData();
    closeAllModals();
    renderAll();
}

async function deleteEntretien(id) {
    if (!confirm('Supprimer cet entretien ?')) return;
    await dbRemove(DB_STORES.ENTRETIENS, id);
    await loadData();
    renderAll();
    refreshVehicleDetailIfOpen();
}

async function deleteFacture(id) {
    if (!confirm('Supprimer cette facture ?')) return;
    await dbRemove(DB_STORES.FACTURES, id);
    await loadData();
    renderAll();
    refreshVehicleDetailIfOpen();
}

// ===== Settings & Cloud Sync =====

async function refreshData() {
    const btn = document.getElementById('btn-refresh');
    btn.disabled = true;
    try {
        await loadData();
        renderAll();
        renderSettings();
    } catch (err) {
        alert('Erreur de synchronisation : ' + err.message);
    } finally {
        btn.disabled = false;
    }
}

function renderSettings() {
    document.getElementById('app-version').textContent = `Version de l'application : ${APP_VERSION}`;
    const configured = isCloudConfigured();
    const connected = isCloudConnected();
    const mode = getDataMode();

    // Bandeau de synchro
    const banner = document.getElementById('sync-banner');
    if (connected) {
        banner.style.display = 'block';
        banner.className = 'sync-banner sync-ok';
        banner.textContent = 'Synchronisation cloud active — les données sont partagées entre vos appareils';
    } else if (configured) {
        banner.style.display = 'block';
        banner.className = 'sync-banner sync-warning';
        banner.textContent = 'Backend configuré mais non connecté — rendez-vous dans Réglages';
    } else {
        banner.style.display = 'none';
    }

    // Statut
    const statusText = document.getElementById('sync-status-text');
    const statusDetail = document.getElementById('sync-status-detail');
    if (connected) {
        const session = getSupabaseSession();
        statusText.textContent = 'Mode cloud (Supabase)';
        statusText.className = 'card-title text-success';
        statusDetail.textContent = `Connecté ${session.user && session.user.email ? 'en tant que ' + session.user.email : ''}. Les données se synchronisent automatiquement toutes les 30 secondes.`;
    } else if (configured) {
        statusText.textContent = 'Configuré, non connecté';
        statusText.className = 'card-title text-warning';
        statusDetail.textContent = 'Entrez vos identifiants ci-dessous pour vous connecter ou créer un compte.';
    } else {
        statusText.textContent = 'Mode local (sur cet appareil uniquement)';
        statusText.className = 'card-title';
        statusDetail.textContent = 'Configurez un backend Supabase gratuit pour partager le carnet entre plusieurs téléphones.';
    }

    // Champ config
    const cfg = getSupabaseConfig();
    if (cfg && !document.getElementById('supabase-url').value) {
        document.getElementById('supabase-url').value = cfg.url;
        document.getElementById('supabase-key').value = cfg.key;
    }

    // Section auth
    const cardAuth = document.getElementById('card-auth');
    cardAuth.style.display = configured ? 'block' : 'none';
    if (configured) {
        const session = getSupabaseSession();
        const loggedIn = connected && session;
        document.getElementById('auth-logged-in').style.display = loggedIn ? 'block' : 'none';
        document.getElementById('auth-logged-out').style.display = loggedIn ? 'none' : 'block';
        document.getElementById('auth-status').textContent = loggedIn
            ? 'Vous êtes connecté au cloud.'
            : 'Connectez-vous ou créez un compte pour activer la synchro.';
        if (loggedIn && session.user && session.user.email) {
            document.getElementById('auth-email').textContent = session.user.email;
        }
    }

    // Script SQL
    loadSchemaSql();
}

let schemaSqlLoaded = false;
async function loadSchemaSql() {
    const pre = document.getElementById('supabase-schema-sql');
    if (schemaSqlLoaded || !pre || pre.textContent !== 'Chargement...') return;
    try {
        const res = await fetch('supabase/schema.sql');
        if (!res.ok) throw new Error('introuvable');
        pre.textContent = await res.text();
        schemaSqlLoaded = true;
    } catch (e) {
        pre.textContent = 'Impossible de charger le script SQL. Voir le fichier supabase/schema.sql dans le dépôt.';
    }
}

function handleSaveSupabaseConfig() {
    const url = document.getElementById('supabase-url').value.trim();
    const key = document.getElementById('supabase-key').value.trim();
    if (!url || !key) {
        alert('Veuillez renseigner l\'URL du projet et la clé anon.');
        return;
    }
    if (!url.startsWith('https://')) {
        alert('L\'URL doit commencer par https://');
        return;
    }
    saveSupabaseConfig(url, key);
    renderSettings();
    alert('Configuration enregistrée. Vous pouvez maintenant vous connecter ou créer un compte ci-dessous.');
}

function handleClearSupabaseConfig() {
    if (!confirm('Effacer la configuration Supabase ? Les données cloud ne seront plus accessibles depuis cet appareil.')) return;
    clearSupabaseConfig();
    document.getElementById('supabase-url').value = '';
    document.getElementById('supabase-key').value = '';
    loadData().then(() => { renderAll(); renderSettings(); startAutoRefresh(); });
}

async function copySchemaSql() {
    const pre = document.getElementById('supabase-schema-sql');
    try {
        await navigator.clipboard.writeText(pre.textContent);
        alert('Script SQL copié ! Collez-le dans le SQL Editor de Supabase.');
    } catch (e) {
        alert('Copie impossible. Sélectionnez le texte manuellement.');
    }
}

async function handleSignIn() {
    const email = document.getElementById('auth-email-input').value.trim();
    const password = document.getElementById('auth-password-input').value;
    if (!email || !password) { alert('Email et mot de passe requis.'); return; }
    try {
        await sbSignIn(email, password);
        await loadData();
        renderAll();
        renderSettings();
        startAutoRefresh();
    } catch (err) {
        alert('Connexion impossible : ' + err.message);
    }
}

async function handleSignUp() {
    const email = document.getElementById('auth-email-input').value.trim();
    const password = document.getElementById('auth-password-input').value;
    if (!email || !password) { alert('Email et mot de passe requis.'); return; }
    if (password.length < 6) { alert('Le mot de passe doit contenir au moins 6 caractères.'); return; }
    try {
        const result = await sbSignUp(email, password);
        if (result.confirmed) {
            await loadData();
            renderAll();
            renderSettings();
            startAutoRefresh();
        } else {
            alert('Un email de confirmation a été envoyé. Cliquez sur le lien, puis reconnectez-vous.');
        }
    } catch (err) {
        alert('Inscription impossible : ' + err.message);
    }
}

async function handleSignOut() {
    await sbSignOut();
    await loadData();
    renderAll();
    renderSettings();
    startAutoRefresh();
}

async function handleMigrate() {
    if (!confirm('Importer les véhicules, entretiens et factures actuellement stockés sur cet appareil vers le cloud ?\n\nCette opération ne supprime pas les données locales.')) return;
    try {
        const result = await migrateLocalToCloud();
        await loadData();
        renderAll();
        renderSettings();
        alert(`Migration terminée : ${result.vehicles} véhicule(s), ${result.entretiens} entretien(s), ${result.factures} facture(s) importés.`);
    } catch (err) {
        alert('Migration impossible : ' + err.message);
    }
}

// ===== Utils =====
function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ===== Service Worker : désactivé =====
// Le service worker causait des blocages de mise à jour (versions figées en
// cache). On le désenregistre et on vide les caches pour forcer le réseau
// à chaque chargement, garantissant toujours la dernière version.
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(regs =>
            regs.forEach(r => r.unregister())
        );
    }
    if ('caches' in window) {
        caches.keys().then(keys => keys.forEach(k => caches.delete(k)));
    }
}
