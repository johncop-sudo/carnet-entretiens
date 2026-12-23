// ===== Types d'entretien =====
const ENTRETIEN_TYPES = {
    vidange: { label: 'Vidange + filtre à huile', defaultKm: 15000, defaultMonths: 12 },
    filtre_air: { label: 'Filtre à air', defaultKm: 30000, defaultMonths: 24 },
    filtre_habitacle: { label: 'Filtre habitacle', defaultKm: 15000, defaultMonths: 12 },
    filtre_carburant: { label: 'Filtre carburant', defaultKm: 60000, defaultMonths: 24 },
    liquide_frein: { label: 'Liquide de frein', defaultKm: 60000, defaultMonths: 24 },
    liquide_refroidissement: { label: 'Liquide de refroidissement', defaultKm: 100000, defaultMonths: 60 },
    adblue: { label: 'AdBlue', defaultKm: 20000, defaultMonths: 12 },
    amortisseurs: { label: 'Amortisseurs', defaultKm: 80000, defaultMonths: 60 },
    boite_auto: { label: 'Boîte automatique', defaultKm: 60000, defaultMonths: 60 },
    vanne_egr: { label: 'Vanne EGR', defaultKm: 100000, defaultMonths: 60 },
    bougies: { label: 'Bougies', defaultKm: 30000, defaultMonths: 24 },
    boite_embrayage: { label: 'Boîte et embrayage', defaultKm: 150000, defaultMonths: 120 },
    courroie: { label: 'Courroie de distribution', defaultKm: 120000, defaultMonths: 60 },
    autre: { label: 'Autre', defaultKm: null, defaultMonths: null }
};

// ===== État global =====
let vehicles = [];
let entretiens = [];
let factures = [];
let fillups = [];
let currentVehicleId = null;
let fillupFormVisible = false;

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

    // Modal close buttons
    document.querySelectorAll('.modal-close, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    // Close modal on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAllModals();
        });
    });

    // Add buttons
    document.getElementById('btn-add-vehicle').addEventListener('click', () => openVehicleModal());
    document.getElementById('btn-add-entretien').addEventListener('click', () => openEntretienModal());
    document.getElementById('btn-add-facture').addEventListener('click', () => openFactureModal());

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
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `tab-${tabName}`);
    });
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
}

function openVehicleModal(vehicleId = null) {
    const form = document.getElementById('form-vehicle');
    form.reset();
    document.getElementById('vehicle-id').value = vehicleId || '';
    document.getElementById('modal-vehicle-title').textContent = vehicleId ? 'Modifier le véhicule' : 'Ajouter un véhicule';

    if (vehicleId) {
        const vehicle = vehicles.find(v => v.id === vehicleId);
        if (vehicle) {
            document.getElementById('vehicle-name').value = vehicle.name || '';
            document.getElementById('vehicle-plate').value = vehicle.plate || '';
            document.getElementById('vehicle-brand').value = vehicle.brand || '';
            document.getElementById('vehicle-model').value = vehicle.model || '';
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
        }
    }
    openModal('modal-vehicle');
}

function openEntretienModal(entretienId = null, preselectedVehicleId = null) {
    const form = document.getElementById('form-entretien');
    form.reset();
    document.getElementById('entretien-id').value = entretienId || '';
    document.getElementById('modal-entretien-title').textContent = entretienId ? "Modifier l'entretien" : 'Planifier un entretien';

    // Populate vehicle select
    populateVehicleSelect('entretien-vehicle', preselectedVehicleId);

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

    // Auto-fill defaults based on type
    const typeKey = document.getElementById('entretien-type').value;
    if (typeKey && ENTRETIEN_TYPES[typeKey] && !document.getElementById('entretien-id').value) {
        if (freqType === 'km' || freqType === 'both') {
            const defaultKm = ENTRETIEN_TYPES[typeKey].defaultKm;
            if (defaultKm && !document.getElementById('entretien-interval-km').value) {
                document.getElementById('entretien-interval-km').value = defaultKm;
            }
        }
        if (freqType === 'time' || freqType === 'both') {
            const defaultMonths = ENTRETIEN_TYPES[typeKey].defaultMonths;
            if (defaultMonths && !document.getElementById('entretien-interval-months').value) {
                document.getElementById('entretien-interval-months').value = defaultMonths;
            }
        }
    }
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
    const id = document.getElementById('vehicle-id').value;
    const vehicle = {
        name: document.getElementById('vehicle-name').value,
        plate: document.getElementById('vehicle-plate').value.toUpperCase(),
        brand: document.getElementById('vehicle-brand').value,
        model: document.getElementById('vehicle-model').value,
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
        if (id) {
            vehicle.id = parseInt(id);
            await dbPut(DB_STORES.VEHICLES, vehicle);
        } else {
            await dbAdd(DB_STORES.VEHICLES, vehicle);
        }
        await loadData();
        renderAll();
        closeAllModals();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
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
        closeAllModals();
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
        closeAllModals();
    } catch (err) {
        alert('Erreur : ' + err.message);
    }
}

// ===== Rendering =====
function renderAll() {
    renderDashboard();
    renderVehicles();
    renderEntretiens();
    renderFactures();
    renderFillups();
    populateQuickFillupSelect();
}

function renderDashboard() {
    const alertsContainer = document.getElementById('alerts-container');
    const overviewContainer = document.getElementById('vehicles-overview');
    const quickCard = document.getElementById('quick-fillup-card');

    quickCard.style.display = (vehicles.length && fillupFormVisible) ? 'block' : 'none';

    const alerts = computeAllAlerts();

    // Render alerts
    if (alerts.length === 0) {
        alertsContainer.innerHTML = `
            <div class="alert" style="background: var(--success-light); border-left-color: var(--success);">
                <div class="alert-content">
                    <h4>Aucune alerte</h4>
                    <p>Tous vos entretiens sont à jour.</p>
                </div>
            </div>`;
    } else {
        alertsContainer.innerHTML = alerts.map(alert => `
            <div class="alert alert-${alert.level}">
                <div class="alert-content">
                    <h4>${alert.vehicleName} — ${alert.typeLabel}</h4>
                    <p>${alert.message}</p>
                </div>
            </div>
        `).join('');
    }

    // Render vehicles overview
    if (vehicles.length === 0) {
        overviewContainer.innerHTML = `
            <div class="empty-state">
                <p>Vous n'avez pas encore de véhicule.</p>
                <button class="btn btn-primary" onclick="openVehicleModal()">+ Ajouter votre premier véhicule</button>
            </div>`;
    } else {
        overviewContainer.innerHTML = `<div class="vehicles-grid">${vehicles.map(v => vehicleCardHTML(v, true)).join('')}</div>`;
    }
}

function renderVehicles() {
    const container = document.getElementById('vehicles-list');

    if (vehicles.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Vous n'avez pas encore de véhicule.</p>
                <button class="btn btn-primary" onclick="openVehicleModal()">+ Ajouter votre premier véhicule</button>
            </div>`;
        return;
    }

    container.innerHTML = `<div class="vehicles-grid">${vehicles.map(v => vehicleCardHTML(v, false)).join('')}</div>`;
}

function vehicleCardHTML(vehicle, isDashboard) {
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
    } else {
        badge = `<span class="vehicle-badge badge-success">À jour</span>`;
    }

    const actions = isDashboard ? '' : `
        <div class="card-actions">
            <button class="btn btn-sm btn-secondary" onclick="showVehicleDetail(${vehicle.id})">Détails</button>
            <button class="btn btn-sm btn-secondary" onclick="openVehicleModal(${vehicle.id})">Modifier</button>
            <button class="btn btn-sm btn-danger" onclick="deleteVehicle(${vehicle.id})">Supprimer</button>
        </div>`;

    return `
        <div class="${cardClass}" ${isDashboard ? `onclick="showVehicleDetail(${vehicle.id})"` : ''}>
            <div class="card-header">
                <div>
                    <div class="vehicle-name">${escapeHTML(vehicle.name)}</div>
                    <div class="vehicle-info">${escapeHTML(vehicle.brand)} ${escapeHTML(vehicle.model)} · ${escapeHTML(vehicle.plate)}</div>
                </div>
            </div>
            <div class="vehicle-info">
                ${vehicle.engine ? `Motorisation: ${escapeHTML(vehicle.engine)}<br>` : ''}
                Kilométrage: ${vehicle.mileage.toLocaleString('fr-FR')} km
            </div>
            ${badge}
            ${actions}
        </div>
    `;
}

function renderEntretiens() {
    const container = document.getElementById('entretiens-list');

    if (entretiens.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Aucun entretien planifié.</p>
                <button class="btn btn-primary" onclick="openEntretienModal()">+ Planifier un entretien</button>
            </div>`;
        return;
    }

    // Group by vehicle
    const grouped = {};
    entretiens.forEach(e => {
        if (!grouped[e.vehicleId]) grouped[e.vehicleId] = [];
        grouped[e.vehicleId].push(e);
    });

    let html = '';
    Object.entries(grouped).forEach(([vehicleId, items]) => {
        const vehicle = vehicles.find(v => v.id === parseInt(vehicleId));
        if (!vehicle) return;

        html += `
            <div class="card">
                <div class="card-header">
                    <div>
                        <div class="card-title">${escapeHTML(vehicle.name)}</div>
                        <div class="card-subtitle">${escapeHTML(vehicle.plate)}</div>
                    </div>
                    <button class="btn btn-sm btn-primary" onclick="openEntretienModal(null, ${vehicle.id})">+ Ajouter</button>
                </div>
                ${items.map(e => entretienItemHTML(e, vehicle)).join('')}
            </div>
        `;
    });

    container.innerHTML = html;
}

function entretienItemHTML(entretien, vehicle) {
    const status = computeEntretienStatus(entretien, vehicle);
    const typeInfo = ENTRETIEN_TYPES[entretien.type] || { label: entretien.type };

    let statusClass = 'status-ok';
    let statusText = 'OK';
    if (status.status === 'na') { statusClass = 'status-na'; statusText = 'N/A'; }
    else if (status.status === 'danger') { statusClass = 'status-danger'; statusText = 'En retard'; }
    else if (status.status === 'warning') { statusClass = 'status-warning'; statusText = 'Bientôt'; }

    let nextInfo = '';
    if (status.status !== 'na') {
        const parts = [];
        if (status.nextKm) parts.push(`≈ ${status.nextKm.toLocaleString('fr-FR')} km`);
        if (status.nextDate) parts.push(`≈ ${formatDate(status.nextDate)}`);
        nextInfo = parts.length ? `Prochain: ${parts.join(' ou ')}` : '';
    }

    return `
        <div class="entretien-item">
            <div class="entretien-info">
                <h4>${typeInfo.label}</h4>
                <p>
                    ${entretien.lastKm ? `Dernier: ${entretien.lastKm.toLocaleString('fr-FR')} km` : ''}
                    ${entretien.lastDate ? ` · ${formatDate(entretien.lastDate)}` : ''}
                    ${nextInfo ? `<br>${nextInfo}` : ''}
                </p>
            </div>
            <div style="display:flex; gap:0.5rem; align-items:center;">
                <span class="entretien-status ${statusClass}">${statusText}</span>
                <button class="btn btn-sm btn-secondary" onclick="openEntretienModal(${entretien.id})">Modifier</button>
                <button class="btn btn-sm btn-danger" onclick="deleteEntretien(${entretien.id})">×</button>
            </div>
        </div>
    `;
}

function renderFactures() {
    const container = document.getElementById('factures-list');

    if (factures.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Aucune facture enregistrée.</p>
                <button class="btn btn-primary" onclick="openFactureModal()">+ Ajouter une facture</button>
            </div>`;
        return;
    }

    // Sort by date descending
    const sorted = [...factures].sort((a, b) => new Date(b.date) - new Date(a.date));

    container.innerHTML = sorted.map(f => {
        const vehicle = vehicles.find(v => v.id === f.vehicleId);
        const vehicleName = vehicle ? vehicle.name : 'Véhicule supprimé';
        const typesLabels = f.types.map(t => ENTRETIEN_TYPES[t]?.label || t);

        return `
            <div class="facture-item">
                <div class="facture-header">
                    <div>
                        <div class="facture-date">${formatDate(f.date)}</div>
                        <div class="facture-details">${escapeHTML(vehicleName)} · ${f.km.toLocaleString('fr-FR')} km</div>
                    </div>
                    ${f.montant ? `<div class="facture-montant">${f.montant.toFixed(2)} €</div>` : ''}
                </div>
                ${f.garage ? `<div class="facture-details">Garage: ${escapeHTML(f.garage)}</div>` : ''}
                ${typesLabels.length ? `<div class="facture-types">${typesLabels.map(t => `<span class="type-tag">${t}</span>`).join('')}</div>` : ''}
                ${f.notes ? `<div class="facture-details mt-1">${escapeHTML(f.notes)}</div>` : ''}
                <div class="card-actions mt-1">
                    <button class="btn btn-sm btn-secondary" onclick="openFactureModal(${f.id})">Modifier</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteFacture(${f.id})">Supprimer</button>
                </div>
            </div>
        `;
    }).join('');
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
        closeAllModals();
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
            ${vehicleEntretiens.length ? vehicleEntretiens.map(e => {
                const status = computeEntretienStatus(e, vehicle);
                const typeInfo = ENTRETIEN_TYPES[e.type] || { label: e.type };
                let statusClass = 'status-ok';
                let statusText = 'OK';
                if (status.status === 'na') { statusClass = 'status-na'; statusText = 'N/A'; }
                else if (status.status === 'danger') { statusClass = 'status-danger'; statusText = 'En retard'; }
                else if (status.status === 'warning') { statusClass = 'status-warning'; statusText = 'Bientôt'; }
                return `
                    <div class="entretien-item">
                        <div class="entretien-info">
                            <h4>${typeInfo.label}</h4>
                            <p>${e.lastKm ? `${e.lastKm.toLocaleString('fr-FR')} km` : ''} ${e.lastDate ? `· ${formatDate(e.lastDate)}` : ''}</p>
                        </div>
                        <span class="entretien-status ${statusClass}">${statusText}</span>
                    </div>
                `;
            }).join('') : '<p class="text-muted">Aucun entretien planifié.</p>'}
            <button class="btn btn-sm btn-primary mt-1" onclick="openEntretienModal(null, ${vehicle.id})">+ Planifier un entretien</button>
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
            ${vehicleFactures.length ? vehicleFactures.slice(0, 5).map(f => {
                const typesLabels = f.types.map(t => ENTRETIEN_TYPES[t]?.label || t);
                return `
                    <div class="detail-row">
                        <div>
                            <span class="detail-value">${formatDate(f.date)}</span>
                            <span class="detail-label"> · ${f.km.toLocaleString('fr-FR')} km</span>
                            ${f.montant ? `<span class="detail-value text-primary"> · ${f.montant.toFixed(2)} €</span>` : ''}
                            ${typesLabels.length ? `<br><span class="detail-label">${typesLabels.join(', ')}</span>` : ''}
                        </div>
                    </div>
                `;
            }).join('') : '<p class="text-muted">Aucune facture.</p>'}
            <button class="btn btn-sm btn-primary mt-1" onclick="openFactureModal(null, ${vehicle.id})">+ Ajouter une facture</button>
        </div>

        <div class="form-actions">
            <button class="btn btn-secondary modal-close-btn">Fermer</button>
            <button class="btn btn-primary" onclick="openVehicleModal(${vehicle.id})">Modifier le véhicule</button>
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

function computeAllAlerts() {
    let allAlerts = [];
    vehicles.forEach(v => {
        allAlerts = allAlerts.concat(computeVehicleAlerts(v.id));
    });
    // Sort: danger first, then by vehicle name
    return allAlerts.sort((a, b) => {
        if (a.level === 'danger' && b.level !== 'danger') return -1;
        if (a.level !== 'danger' && b.level === 'danger') return 1;
        return a.vehicleName.localeCompare(b.vehicleName);
    });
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
    renderAll();
}

async function deleteEntretien(id) {
    if (!confirm('Supprimer cet entretien ?')) return;
    await dbRemove(DB_STORES.ENTRETIENS, id);
    await loadData();
    renderAll();
}

async function deleteFacture(id) {
    if (!confirm('Supprimer cette facture ?')) return;
    await dbRemove(DB_STORES.FACTURES, id);
    await loadData();
    renderAll();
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

// ===== Service Worker =====
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed:', err));
    }
}
