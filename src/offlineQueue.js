const DB_NAME = '3x-field-offline';
const DB_VERSION = 1;
const QUEUE_STORE = 'operations';
const WORK_ORDER_STORE = 'workOrders';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(QUEUE_STORE)) {
        database.createObjectStore(QUEUE_STORE, { keyPath: 'operationId' });
      }
      if (!database.objectStoreNames.contains(WORK_ORDER_STORE)) {
        database.createObjectStore(WORK_ORDER_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Unable to open offline storage'));
  });
}

async function transaction(storeName, mode, action) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const request = action(store);
    let result;
    if (request) {
      request.addEventListener('success', () => { result = request.result; });
      request.addEventListener('error', () => reject(request.error || new Error('Offline storage operation failed')));
    }
    tx.oncomplete = () => { database.close(); resolve(result); };
    tx.onerror = () => { database.close(); reject(tx.error || new Error('Offline storage transaction failed')); };
    tx.onabort = () => { database.close(); reject(tx.error || new Error('Offline storage transaction aborted')); };
  });
}

export const queueOfflineOperation = (ownerId, operation) =>
  transaction(QUEUE_STORE, 'readwrite', (store) => store.put({ ...operation, ownerId }));

export const getOfflineOperations = async (ownerId) =>
  (await transaction(QUEUE_STORE, 'readonly', (store) => store.getAll()))
    .filter((operation) => operation.ownerId === ownerId)
    .sort((a, b) => new Date(a.clientCreatedAt) - new Date(b.clientCreatedAt));

export const removeOfflineOperation = async (ownerId, operationId) =>
  transaction(QUEUE_STORE, 'readwrite', (store) => {
    const request = store.get(operationId);
    request.onsuccess = () => {
      if (request.result?.ownerId === ownerId) store.delete(operationId);
    };
    return request;
  });

export const markOfflineOperationError = async (ownerId, operation, syncError) =>
  transaction(QUEUE_STORE, 'readwrite', (store) => {
    const request = store.get(operation.operationId);
    request.onsuccess = () => {
      if (request.result?.ownerId === ownerId) store.put({ ...request.result, syncError });
    };
    return request;
  });

export const cacheWorkOrders = (ownerId, items) =>
  transaction(WORK_ORDER_STORE, 'readwrite', (store) => {
    items.forEach((item) => store.put({ id: `${ownerId}:${item._id}`, ownerId, item, cachedAt: new Date().toISOString() }));
  });

export const getCachedWorkOrders = async (ownerId) =>
  (await transaction(WORK_ORDER_STORE, 'readonly', (store) => store.getAll()))
    .filter((entry) => entry.ownerId === ownerId).map((entry) => entry.item);
