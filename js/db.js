// ===== Database Layer (IndexedDB) =====
const DB_NAME = 'CarnetEntretiensDB';
const DB_VERSION = 1;

const DB_STORES = {
    VEHICLES: 'vehicles',
    ENTRETIENS: 'entretiens',
    FACTURES: 'factures'
};

let db = null;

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

            // Vehicles store
            if (!database.objectStoreNames.contains(DB_STORES.VEHICLES)) {
                const vehicleStore = database.createObjectStore(DB_STORES.VEHICLES, { keyPath: 'id', autoIncrement: true });
                vehicleStore.createIndex('plate', 'plate', { unique: true });
            }

            // Entretiens store
            if (!database.objectStoreNames.contains(DB_STORES.ENTRETIENS)) {
                const entretienStore = database.createObjectStore(DB_STORES.ENTRETIENS, { keyPath: 'id', autoIncrement: true });
                entretienStore.createIndex('vehicleId', 'vehicleId', { unique: false });
                entretienStore.createIndex('type', 'type', { unique: false });
            }

            // Factures store
            if (!database.objectStoreNames.contains(DB_STORES.FACTURES)) {
                const factureStore = database.createObjectStore(DB_STORES.FACTURES, { keyPath: 'id', autoIncrement: true });
                factureStore.createIndex('vehicleId', 'vehicleId', { unique: false });
                factureStore.createIndex('date', 'date', { unique: false });
            }
        };
    });
}

// ===== Generic CRUD =====
function getAll(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function getById(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function add(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.add(data);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function put(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.put(data);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function remove(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

function getByIndex(storeName, indexName, value) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index(indexName);
        const request = index.getAll(value);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// ===== Init =====
async function initDB() {
    await openDB();
    console.log('Database initialized');
}
