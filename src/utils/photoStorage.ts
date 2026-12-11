/**
 * IndexedDB Photo Storage Vault for KK Café Treat Studio
 * Provides high-capacity, permanent persistence for high-resolution recipe photos,
 * completed treat cards, and bake albums without hitting browser localStorage limits.
 */
import { CompletedBakeCard } from '../types/treat';

const DB_NAME = 'kk_cafe_photo_vault_v2';
const DB_VERSION = 2;
const STORE_TREAT_PHOTOS = 'treat_photos';
const STORE_COMPLETED_CARDS = 'completed_bake_cards';

interface VaultRecord {
  treatId: string;
  coverPhoto: string;
  uploadedPhotos?: string[];
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

const getDB = (): Promise<IDBDatabase> => {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.reject(new Error('IndexedDB is not available'));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_TREAT_PHOTOS)) {
        db.createObjectStore(STORE_TREAT_PHOTOS, { keyPath: 'treatId' });
      }
      if (!db.objectStoreNames.contains(STORE_COMPLETED_CARDS)) {
        db.createObjectStore(STORE_COMPLETED_CARDS, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onerror = (event) => {
      console.error('IndexedDB open error:', (event.target as IDBOpenDBRequest).error);
      reject((event.target as IDBOpenDBRequest).error);
    };
  });

  return dbPromise;
};

/**
 * Persist a photo and optional batch of photos for a treat in IndexedDB
 */
export const persistPhotoToVault = async (
  treatId: string,
  coverPhoto: string,
  uploadedPhotos?: string[]
): Promise<void> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TREAT_PHOTOS, 'readwrite');
      const store = tx.objectStore(STORE_TREAT_PHOTOS);

      const record: VaultRecord = {
        treatId,
        coverPhoto,
        uploadedPhotos: uploadedPhotos || [coverPhoto],
        updatedAt: Date.now(),
      };

      const putReq = store.put(record);
      putReq.onsuccess = () => resolve();
      putReq.onerror = (e) => reject((e.target as IDBRequest).error);
    });
  } catch (err) {
    console.warn('Could not persist photo to IndexedDB vault:', err);
  }
};

/**
 * Retrieve saved photo for a treat from IndexedDB
 */
export const getPhotoFromVault = async (
  treatId: string
): Promise<{ coverPhoto: string; uploadedPhotos?: string[] } | null> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TREAT_PHOTOS, 'readonly');
      const store = tx.objectStore(STORE_TREAT_PHOTOS);
      const getReq = store.get(treatId);

      getReq.onsuccess = () => {
        const result = getReq.result as VaultRecord | undefined;
        if (result) {
          resolve({
            coverPhoto: result.coverPhoto,
            uploadedPhotos: result.uploadedPhotos,
          });
        } else {
          resolve(null);
        }
      };

      getReq.onerror = (e) => reject((e.target as IDBRequest).error);
    });
  } catch (err) {
    console.warn('Could not read photo from IndexedDB vault:', err);
    return null;
  }
};

/**
 * Get all stored recipe photos from IndexedDB
 */
export const getAllVaultPhotos = async (): Promise<
  Record<string, { coverPhoto: string; uploadedPhotos?: string[] }>
> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_TREAT_PHOTOS, 'readonly');
      const store = tx.objectStore(STORE_TREAT_PHOTOS);
      const getAllReq = store.getAll();

      getAllReq.onsuccess = () => {
        const results = getAllReq.result as VaultRecord[];
        const map: Record<string, { coverPhoto: string; uploadedPhotos?: string[] }> = {};
        for (const item of results) {
          map[item.treatId] = {
            coverPhoto: item.coverPhoto,
            uploadedPhotos: item.uploadedPhotos,
          };
        }
        resolve(map);
      };

      getAllReq.onerror = (e) => reject((e.target as IDBRequest).error);
    });
  } catch (err) {
    console.warn('Could not get all vault photos:', err);
    return {};
  }
};

/**
 * COMPLETED BAKE CARDS VAULT METHODS
 */

/**
 * Save a Completed Bake Card to IndexedDB (with full photo)
 */
export const persistCompletedCardToVault = async (card: CompletedBakeCard): Promise<void> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_COMPLETED_CARDS, 'readwrite');
      const store = tx.objectStore(STORE_COMPLETED_CARDS);
      const putReq = store.put(card);
      putReq.onsuccess = () => resolve();
      putReq.onerror = (e) => reject((e.target as IDBRequest).error);
    });
  } catch (err) {
    console.warn('Could not persist completed card to vault:', err);
  }
};

/**
 * Retrieve all Completed Bake Cards from IndexedDB
 */
export const getAllCompletedCardsFromVault = async (): Promise<CompletedBakeCard[]> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_COMPLETED_CARDS, 'readonly');
      const store = tx.objectStore(STORE_COMPLETED_CARDS);
      const getAllReq = store.getAll();

      getAllReq.onsuccess = () => {
        resolve((getAllReq.result as CompletedBakeCard[]) || []);
      };

      getAllReq.onerror = (e) => reject((e.target as IDBRequest).error);
    });
  } catch (err) {
    console.warn('Could not load completed cards from vault:', err);
    return [];
  }
};

/**
 * Delete a Completed Bake Card from IndexedDB
 */
export const deleteCompletedCardFromVault = async (id: string): Promise<void> => {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_COMPLETED_CARDS, 'readwrite');
      const store = tx.objectStore(STORE_COMPLETED_CARDS);
      const delReq = store.delete(id);
      delReq.onsuccess = () => resolve();
      delReq.onerror = (e) => reject((e.target as IDBRequest).error);
    });
  } catch (err) {
    console.warn('Could not delete completed card from vault:', err);
  }
};
