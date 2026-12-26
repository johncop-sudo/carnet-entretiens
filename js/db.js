// ===== Database Layer : local (IndexedDB) + cloud (Supabase) =====

const DB_NAME = 'CarnetEntretiensDB';
const DB_VERSION = 2;

const DB_STORES = {
    VEHICLES: 'vehicles',
    ENTRETIENS: 'entretiens',
    FACTURES: 'factures',
    FILLUPS: 'fillups'
};

let db = null;
let dataMode = 'local'; // 'local' ou 'supabase'

// ============================================================
// Configuration Supabase (stockée localement dans le navigateur)
// ============================================================

function getSupabaseConfig() {
    const url = localStorage.getItem('supabase_url');
    const key = localStorage.getItem('supabase_anon_key');
    if (url && key) return { url: url.replace(/\/+$/, ''), key };
    return null;
}

function saveSupabaseConfig(url, key) {
    localStorage.setItem('supabase_url', url.trim().replace(/\/+$/, ''));
    localStorage.setItem('supabase_anon_key', key.trim());
}

function clearSupabaseConfig() {
    localStorage.removeItem('supabase_url');
    localStorage.removeItem('supabase_anon_key');
    localStorage.removeItem('supabase_token');
    localStorage.removeItem('supabase_refresh_token');
    localStorage.removeItem('supabase_user');
    dataMode = 'local';
}

function getSupabaseSession() {
    const cfg = getSupabaseConfig();
    const token = localStorage.getItem('supabase_token');
    if (!cfg || !token) return null;
    let user = null;
    try { user = JSON.parse(localStorage.getItem('supabase_user')); } catch (e) { /* ignore */ }
    return { ...cfg, token, user };
}

function getSupabaseRefreshToken() {
    return localStorage.getItem('supabase_refresh_token');
}

function saveSupabaseSession(token, user, refreshToken) {
    localStorage.setItem('supabase_token', token);
    localStorage.setItem('supabase_user', JSON.stringify(user || {}));
    if (refreshToken) localStorage.setItem('supabase_refresh_token', refreshToken);
}

function isSupabaseTokenValid() {
    const token = localStorage.getItem('supabase_token');
    if (!token) return false;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 > Date.now();
    } catch (e) {
        return false;
    }
}

function isCloudConfigured() {
    return getSupabaseConfig() !== null;
}

function isCloudConnected() {
    if (!isCloudConfigured()) return false;
    if (isSupabaseTokenValid()) return true;
    // Token expiré mais refresh token présent : la session sera rafraîchie
    // automatiquement à la première requête, sans redemander le mot de passe.
    return !!getSupabaseRefreshToken();
}

// ============================================================
// Authentification Supabase (REST Auth)
// ============================================================

async function sbSignUp(email, password) {
    const cfg = getSupabaseConfig();
    if (!cfg) throw new Error('Configurez d\'abord l\'URL et la clé Supabase.');
    const res = await fetch(`${cfg.url}/auth/v1/signup`, {
        method: 'POST',
        headers: { 'apikey': cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.msg || data.message || data.error_description || `Erreur ${res.status}`);
    }
    if (data.access_token) {
        saveSupabaseSession(data.access_token, data.user, data.refresh_token);
        dataMode = 'supabase';
        return { confirmed: true };
    }
    return { confirmed: false };
}

async function sbSignIn(email, password) {
    const cfg = getSupabaseConfig();
    if (!cfg) throw new Error('Configurez d\'abord l\'URL et la clé Supabase.');
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { 'apikey': cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error_description || data.msg || 'Email ou mot de passe incorrect.');
    }
    saveSupabaseSession(data.access_token, data.user, data.refresh_token);
    dataMode = 'supabase';
}

// Rafraîchit la session via le refresh token, sans redemander le mot de passe.
async function sbRefreshToken() {
    const cfg = getSupabaseConfig();
    const refreshToken = getSupabaseRefreshToken();
    if (!cfg || !refreshToken) throw new Error('Session expirée, reconnectez-vous.');
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { 'apikey': cfg.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
        await sbSignOut();
        throw new Error('Session expirée, reconnectez-vous.');
    }
    saveSupabaseSession(data.access_token, data.user, data.refresh_token);
    dataMode = 'supabase';
    return data.access_token;
}

async function sbSignOut() {
    localStorage.removeItem('supabase_token');
    localStorage.removeItem('supabase_refresh_token');
    localStorage.removeItem('supabase_user');
    dataMode = 'local';
    await openDB();
}

// ============================================================
// Requêtes REST Supabase (PostgREST)
// ============================================================

async function sbRequest(table, { method = 'GET', query = '', body = null, prefer = null, _retried = false } = {}) {
    const session = getSupabaseSession();
    if (!session) throw new Error('Non connecté au cloud.');
    const headers = {
        'apikey': session.key,
        'Authorization': `Bearer ${session.token}`,
        'Content-Type': 'application/json'
    };
    if (prefer) headers['Prefer'] = prefer;
    const url = `${session.url}/rest/v1/${table}${query ? '?' + query : ''}`;
    const res = await fetch(url, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : null
    });
    // Token expiré (401) : rafraîchir la session puis réessayer une fois
    if (res.status === 401 && !_retried && getSupabaseRefreshToken()) {
        try {
            await sbRefreshToken();
            return sbRequest(table, { method, query, body, prefer, _retried: true });
        } catch (e) {
            throw e;
        }
    }
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Supabase ${res.status}: ${text}`);
    }
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
}

// ============================================================
// Mapping des champs app (camelCase) <-> base (snake_case)
// ============================================================

const FIELD_MAPS = {
    vehicles: { firstRegistration: 'first_registration' },
    entretiens: {
        vehicleId: 'vehicle_id',
        frequencyType: 'frequency_type',
        intervalKm: 'interval_km',
        intervalMonths: 'interval_months',
        lastDate: 'last_date',
        lastKm: 'last_km',
        nextDate: 'next_date',
        nextKm: 'next_km'
    },
    factures: { vehicleId: 'vehicle_id' },
    fillups: {
        vehicleId: 'vehicle_id',
        totalCost: 'total_cost',
        pricePerLiter: 'price_per_liter'
    }
};

const REVERSE_FIELD_MAPS = {};
Object.entries(FIELD_MAPS).forEach(([store, map]) => {
    REVERSE_FIELD_MAPS[store] = {};
    Object.entries(map).forEach(([app, db]) => { REVERSE_FIELD_MAPS[store][db] = app; });
});

function toDbRow(store, obj) {
    const map = FIELD_MAPS[store] || {};
    const row = {};
    Object.entries(obj).forEach(([key, value]) => {
        // id est une colonne IDENTITY GENERATED ALWAYS côté Supabase :
        // ne jamais l'envoyer dans un body INSERT/UPDATE (erreur 428C9).
        if (key === 'id') return;
        row[map[key] || key] = value;
    });
    return row;
}

function fromDbRow(store, row) {
    const map = REVERSE_FIELD_MAPS[store] || {};
    const obj = {};
    Object.entries(row).forEach(([key, value]) => {
        if (key === 'created_at') return;
        obj[map[key] || key] = value;
    });
    return obj;
}

// ============================================================
// Mode local : IndexedDB
// ============================================================

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };
        request.onupgradeneeded = (event) => {
            const database = event.target.result;
            if (!database.objectStoreNames.contains(DB_STORES.VEHICLES)) {
                const vehicleStore = database.createObjectStore(DB_STORES.VEHICLES, { keyPath: 'id', autoIncrement: true });
                vehicleStore.createIndex('plate', 'plate', { unique: true });
            }
            if (!database.objectStoreNames.contains(DB_STORES.ENTRETIENS)) {
                const entretienStore = database.createObjectStore(DB_STORES.ENTRETIENS, { keyPath: 'id', autoIncrement: true });
                entretienStore.createIndex('vehicleId', 'vehicleId', { unique: false });
            }
            if (!database.objectStoreNames.contains(DB_STORES.FACTURES)) {
                const factureStore = database.createObjectStore(DB_STORES.FACTURES, { keyPath: 'id', autoIncrement: true });
                factureStore.createIndex('vehicleId', 'vehicleId', { unique: false });
            }
            if (!database.objectStoreNames.contains(DB_STORES.FILLUPS)) {
                const fillupStore = database.createObjectStore(DB_STORES.FILLUPS, { keyPath: 'id', autoIncrement: true });
                fillupStore.createIndex('vehicleId', 'vehicleId', { unique: false });
            }
        };
    });
}

function localGetAll(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const request = transaction.objectStore(storeName).getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function localAdd(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const request = transaction.objectStore(storeName).add(data);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function localPut(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const request = transaction.objectStore(storeName).put(data);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function localRemove(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const request = transaction.objectStore(storeName).delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// ============================================================
// API uniforme (utilisée par l'app)
// ============================================================

async function initDB() {
    if (isCloudConnected()) {
        dataMode = 'supabase';
    } else {
        await openDB();
        dataMode = 'local';
    }
}

function getDataMode() {
    return dataMode;
}

async function dbGetAll(store) {
    if (dataMode === 'supabase') {
        const rows = await sbRequest(store, { query: 'select=*&order=id.asc' });
        return (rows || []).map(r => fromDbRow(store, r));
    }
    return localGetAll(store);
}

async function dbAdd(store, data) {
    if (dataMode === 'supabase') {
        const clean = { ...data };
        delete clean.id;
        const rows = await sbRequest(store, {
            method: 'POST',
            body: toDbRow(store, clean),
            prefer: 'return=representation'
        });
        return rows[0].id;
    }
    return localAdd(store, data);
}

async function dbPut(store, data) {
    if (dataMode === 'supabase') {
        const clean = { ...data };
        delete clean.id;
        await sbRequest(store, {
            method: 'PATCH',
            query: `id=eq.${data.id}`,
            body: toDbRow(store, clean),
            prefer: 'return=minimal'
        });
        return data.id;
    }
    return localPut(store, data);
}

async function dbRemove(store, id) {
    if (dataMode === 'supabase') {
        await sbRequest(store, { method: 'DELETE', query: `id=eq.${id}` });
        return;
    }
    return localRemove(store, id);
}

// ============================================================
// Migration local -> cloud
// ============================================================

async function migrateLocalToCloud() {
    if (!isCloudConnected()) throw new Error('Connectez-vous au cloud d\'abord.');
    await openDB();
    const localVehicles = await localGetAll(DB_STORES.VEHICLES);
    const localEntretiens = await localGetAll(DB_STORES.ENTRETIENS);
    const localFactures = await localGetAll(DB_STORES.FACTURES);
    const localFillups = await localGetAll(DB_STORES.FILLUPS);

    const idMap = {}; // ancien id local -> nouvel id cloud

    for (const v of localVehicles) {
        const oldId = v.id;
        const clean = { ...v };
        delete clean.id;
        const rows = await sbRequest(DB_STORES.VEHICLES, {
            method: 'POST',
            body: toDbRow(DB_STORES.VEHICLES, clean),
            prefer: 'return=representation'
        });
        idMap[oldId] = rows[0].id;
    }

    for (const e of localEntretiens) {
        if (!idMap[e.vehicleId]) continue;
        const clean = { ...e, vehicleId: idMap[e.vehicleId] };
        delete clean.id;
        await sbRequest(DB_STORES.ENTRETIENS, {
            method: 'POST',
            body: toDbRow(DB_STORES.ENTRETIENS, clean),
            prefer: 'return=minimal'
        });
    }

    for (const f of localFactures) {
        if (!idMap[f.vehicleId]) continue;
        const clean = { ...f, vehicleId: idMap[f.vehicleId] };
        delete clean.id;
        await sbRequest(DB_STORES.FACTURES, {
            method: 'POST',
            body: toDbRow(DB_STORES.FACTURES, clean),
            prefer: 'return=minimal'
        });
    }

    for (const p of localFillups) {
        if (!idMap[p.vehicleId]) continue;
        const clean = { ...p, vehicleId: idMap[p.vehicleId] };
        delete clean.id;
        await sbRequest(DB_STORES.FILLUPS, {
            method: 'POST',
            body: toDbRow(DB_STORES.FILLUPS, clean),
            prefer: 'return=minimal'
        });
    }

    dataMode = 'supabase';
    return { vehicles: localVehicles.length, entretiens: localEntretiens.length, factures: localFactures.length, fillups: localFillups.length };
}
