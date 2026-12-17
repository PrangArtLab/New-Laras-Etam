import { getApps, initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let connectionValidated = false;

function hasValidFirebaseConfig(): boolean {
  return Boolean(
    firebaseConfig &&
      typeof firebaseConfig.apiKey === 'string' &&
      firebaseConfig.apiKey.trim().length > 0 &&
      typeof firebaseConfig.projectId === 'string' &&
      firebaseConfig.projectId.trim().length > 0
  );
}

export function getFirebaseAppSafe(): FirebaseApp | null {
  if (cachedApp) return cachedApp;
  if (!hasValidFirebaseConfig()) return null;
  try {
    cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    return cachedApp;
  } catch {
    return null;
  }
}

export function getFirebaseApp(): FirebaseApp {
  const app = getFirebaseAppSafe();
  if (!app) {
    throw new Error('Konfigurasi atau layanan Firebase tidak dapat diinisialisasi di lingkungan ini.');
  }
  return app;
}

export function getFirebaseAuthSafe(): Auth | null {
  if (cachedAuth) return cachedAuth;
  const app = getFirebaseAppSafe();
  if (!app) return null;
  try {
    cachedAuth = getAuth(app);
    return cachedAuth;
  } catch {
    return null;
  }
}

export function getFirebaseAuth(): Auth {
  const auth = getFirebaseAuthSafe();
  if (!auth) {
    throw new Error('Layanan autentikasi Firebase tidak tersedia di peramban ini.');
  }
  return auth;
}

export function getFirebaseFirestoreSafe(): Firestore | null {
  if (cachedDb) return cachedDb;
  const app = getFirebaseAppSafe();
  if (!app) return null;
  try {
    const dbId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
    try {
      cachedDb = dbId
        ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, dbId)
        : initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
    } catch {
      cachedDb = dbId ? getFirestore(app, dbId) : getFirestore(app);
    }
    return cachedDb;
  } catch {
    return null;
  }
}

export async function testConnection(): Promise<void> {
  if (connectionValidated) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const handleOnline = () => {
      window.removeEventListener('online', handleOnline);
      void testConnection();
    };
    window.addEventListener('online', handleOnline);
    return;
  }
  connectionValidated = true;
  const db = getFirebaseFirestoreSafe();
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export const validateFirestoreConnection = testConnection;
