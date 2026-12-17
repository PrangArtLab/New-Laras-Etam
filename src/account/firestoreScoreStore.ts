import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { migrateScoreToCurrentVersion } from '../model/migration';
import { Score } from '../model/types';
import {
  getFirebaseAuthSafe,
  getFirebaseFirestoreSafe,
} from './firebaseClient';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = getFirebaseAuthSafe();
  const currentUser = auth?.currentUser ?? null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirestoreErrorForUi(
  error: unknown,
  fallback = 'Terjadi kendala saat menyinkronkan data ke Cloud Firestore.'
): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      if (/permission|insufficient/i.test(parsed.error)) {
        return 'Izin Cloud Firestore memerlukan akun Google/Email terverifikasi yang sesuai.';
      }
      if (/offline|network/i.test(parsed.error)) {
        return 'Koneksi ke Cloud Firestore sedang terputus. Perubahan tetap aman di perangkat.';
      }
      return parsed.error;
    }
  } catch {
    // Bukan payload JSON terstruktur
  }
  return raw || fallback;
}

const MAX_DOCUMENT_BYTES = 700 * 1024;
const pendingScoreWrites = new Map<string, Promise<void>>();

// Cache daftar partitur Firestore untuk menghemat kuota pembacaan saat refresh
interface FirestoreListCache {
  uid: string;
  timestamp: number;
  scores: Score[];
}
let memoryListCache: FirestoreListCache | null = null;
const CACHE_TTL_MS = 90_000; // 90 detik

// Catatan partitur yang disimpan inline tanpa subkoleksi (menghemat operasi baca tiap simpan)
const knownInlineProjectIds = new Set<string>();

export function invalidateFirestoreScoresCache(): void {
  memoryListCache = null;
}

function getFirestoreDb(): Firestore {
  const db = getFirebaseFirestoreSafe();
  if (!db) {
    throw new Error('Layanan Cloud Firestore tidak dapat diinisialisasi.');
  }
  return db;
}

function assertValidDocumentId(id: string): void {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    throw new Error('ID partitur tidak valid untuk disimpan di Firebase.');
  }
}

function byteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

function getProjectRef(uid: string, scoreId: string) {
  assertValidDocumentId(uid);
  assertValidDocumentId(scoreId);
  return doc(getFirestoreDb(), 'users', uid, 'projects', scoreId);
}

function normalizeProjectMetadata(score: Score): {
  judul: string;
  versi: number;
  notasi: string;
  laras: string;
  pathet: string;
} {
  const judul = (score.judul || '').trim().slice(0, 200) || 'Partitur Tanpa Judul';
  const versi =
    typeof score.versi === 'number' && Number.isFinite(score.versi) && score.versi >= 1 && score.versi <= 10
      ? score.versi
      : 1;
  const notasi = (score.notasi || 'kepatihan').slice(0, 40);
  const laras = (score.laras || 'pelog').slice(0, 40);
  const pathet = (score.pathet ?? '').slice(0, 40);
  return { judul, versi, notasi, laras, pathet };
}

export async function ensureUserProfileInFirestore(user: User): Promise<void> {
  if (!user.uid || !user.emailVerified) return;
  assertValidDocumentId(user.uid);
  const db = getFirestoreDb();
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = (user.displayName ?? '').trim().slice(0, 120);
  const email = (user.email ?? '').trim().slice(0, 200);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        ...(displayName ? { displayName } : {}),
        ...(email ? { email } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      const needsUpdate =
        (displayName && data.displayName !== displayName) ||
        (email && data.email !== email);
      if (needsUpdate) {
        await updateDoc(userRef, {
          ...(displayName ? { displayName } : {}),
          ...(email ? { email } : {}),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

async function persistScore(uid: string, score: Score): Promise<void> {
  const projectRef = getProjectRef(uid, score.id);
  const projectPath = `users/${uid}/projects/${score.id}`;
  const serializedScore = JSON.parse(JSON.stringify(score)) as Score;
  const meta = normalizeProjectMetadata(serializedScore);
  const inline = byteLength(serializedScore) <= MAX_DOCUMENT_BYTES;
  const { bagian: scoreSections, ...scoreWithoutSections } = serializedScore;
  const bagian = inline ? [] : scoreSections;
  const isi = inline ? serializedScore : scoreWithoutSections;

  if (byteLength(isi) > MAX_DOCUMENT_BYTES) {
    throw new Error('Metadata partitur terlalu besar untuk disimpan di Firestore.');
  }
  if (bagian.some((section) => byteLength(section) > MAX_DOCUMENT_BYTES)) {
    throw new Error('Salah satu bagian partitur melebihi batas ukuran dokumen Firestore.');
  }
  if (bagian.length > 100) {
    throw new Error('Firestore hanya dapat menyimpan maksimal 100 bagian per partitur.');
  }

  const bagianIds = bagian.map((section) => section.id);
  bagianIds.forEach(assertValidDocumentId);

  // Jalur cepat hemat kuota: jika partitur inline & sudah terverifikasi ada di server,
  // gunakan updateDoc agar createdAt tidak tersentuh. Jika dokumen hilang di server,
  // jatuhkan ke jalur create penuh di bawah.
  if (inline && knownInlineProjectIds.has(score.id)) {
    try {
      await updateDoc(projectRef, {
        ...meta,
        isi,
        updatedAt: serverTimestamp(),
      });

      if (memoryListCache && memoryListCache.uid === uid) {
        const existingIdx = memoryListCache.scores.findIndex((s) => s.id === score.id);
        if (existingIdx >= 0) {
          memoryListCache.scores[existingIdx] = score;
        } else {
          memoryListCache.scores.unshift(score);
        }
      }
      return;
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'not-found') {
        knownInlineProjectIds.delete(score.id);
      } else {
        handleFirestoreError(error, OperationType.UPDATE, projectPath);
      }
    }
  }

  let existingProject;
  try {
    existingProject = await getDoc(projectRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, projectPath);
  }
  const existingData = existingProject.data();

  try {
    if (existingProject.exists()) {
      await updateDoc(projectRef, {
        ...meta,
        isi,
        ...(inline ? {} : { chunkedBagian: true, bagianIds }),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(projectRef, {
        ...meta,
        isi,
        ...(inline ? {} : { chunkedBagian: true, bagianIds }),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existingProject.exists() ? OperationType.UPDATE : OperationType.CREATE,
      projectPath
    );
  }

  if (inline) {
    knownInlineProjectIds.add(score.id);
  } else {
    knownInlineProjectIds.delete(score.id);
  }

  // Hanya periksa subkoleksi bagian jika sebelumnya chunked atau sekarang chunked
  if (existingData?.chunkedBagian === true || !inline) {
    const sectionCollectionPath = `${projectPath}/bagian`;
    const sectionCollection = collection(projectRef, 'bagian');
    let existingSections;
    try {
      existingSections = await getDocs(query(sectionCollection, limit(200)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, sectionCollectionPath);
    }
    const currentIds = new Set(bagianIds);
    const batch = writeBatch(getFirestoreDb());

    for (const sectionDoc of existingSections.docs) {
      if (!currentIds.has(sectionDoc.id)) batch.delete(sectionDoc.ref);
    }

    bagian.forEach((section, index) => {
      const sectionRef = doc(sectionCollection, section.id);
      batch.set(sectionRef, {
        projectId: score.id,
        bagianId: section.id,
        urutan: index,
        data: section,
        updatedAt: serverTimestamp(),
      });
    });

    if (bagian.length > 0 || existingSections.size > 0) {
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, sectionCollectionPath);
      }
    }
  }

  if (memoryListCache && memoryListCache.uid === uid) {
    const existingIdx = memoryListCache.scores.findIndex((s) => s.id === score.id);
    if (existingIdx >= 0) {
      memoryListCache.scores[existingIdx] = score;
    } else {
      memoryListCache.scores.unshift(score);
    }
  }
}

export async function saveScoreToFirestore(uid: string, score: Score): Promise<void> {
  const projectKey = `${uid}/${score.id}`;
  const previousWrite = pendingScoreWrites.get(projectKey);
  const currentWrite = (previousWrite ?? Promise.resolve())
    .catch(() => undefined)
    .then(() => persistScore(uid, score));
  pendingScoreWrites.set(projectKey, currentWrite);

  try {
    await currentWrite;
  } finally {
    if (pendingScoreWrites.get(projectKey) === currentWrite) {
      pendingScoreWrites.delete(projectKey);
    }
  }
}

export async function listScoresFromFirestore(uid: string, forceFresh = false): Promise<Score[]> {
  assertValidDocumentId(uid);
  const now = Date.now();
  if (
    !forceFresh &&
    memoryListCache &&
    memoryListCache.uid === uid &&
    now - memoryListCache.timestamp < CACHE_TTL_MS
  ) {
    return memoryListCache.scores;
  }

  const projectsPath = `users/${uid}/projects`;
  let projects;
  try {
    projects = await getDocs(
      query(collection(getFirestoreDb(), 'users', uid, 'projects'), limit(200))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, projectsPath);
  }

  const scores = await Promise.all(
    projects.docs.map(async (projectDoc) => {
      const data = projectDoc.data();
      const projectData = data.isi as Record<string, unknown>;
      let rawScore: Record<string, unknown>;

      if (data.chunkedBagian === true) {
        knownInlineProjectIds.delete(projectDoc.id);
        const sectionsPath = `${projectsPath}/${projectDoc.id}/bagian`;
        let sectionsSnapshot;
        try {
          sectionsSnapshot = await getDocs(
            query(collection(projectDoc.ref, 'bagian'), limit(200))
          );
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, sectionsPath);
        }
        const sectionById = new Map(
          sectionsSnapshot.docs.map((sectionDoc) => [
            sectionDoc.id,
            sectionDoc.data().data as Score['bagian'][number],
          ])
        );
        const orderedIds = Array.isArray(data.bagianIds)
          ? (data.bagianIds as string[])
          : [];
        rawScore = {
          ...projectData,
          bagian: orderedIds
            .map((id) => sectionById.get(id))
            .filter((section): section is Score['bagian'][number] => Boolean(section)),
        };
      } else {
        knownInlineProjectIds.add(projectDoc.id);
        rawScore = projectData;
      }

      const updatedAt =
        typeof data.updatedAt?.toDate === 'function'
          ? data.updatedAt.toDate().toISOString()
          : undefined;
      const score = migrateScoreToCurrentVersion({
        ...rawScore,
        id: projectDoc.id,
        ...(updatedAt ? { diperbarui: updatedAt } : {}),
      });
      return score;
    })
  );

  memoryListCache = { uid, timestamp: now, scores };
  return scores;
}

export async function deleteScoreFromFirestore(uid: string, scoreId: string): Promise<void> {
  await pendingScoreWrites.get(`${uid}/${scoreId}`)?.catch(() => undefined);
  const wasInline = knownInlineProjectIds.has(scoreId);
  knownInlineProjectIds.delete(scoreId);
  const projectRef = getProjectRef(uid, scoreId);
  const projectPath = `users/${uid}/projects/${scoreId}`;

  if (!wasInline) {
    let sections;
    try {
      sections = await getDocs(query(collection(projectRef, 'bagian'), limit(200)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `${projectPath}/bagian`);
    }
    if (sections.size > 0) {
      const batch = writeBatch(getFirestoreDb());
      sections.docs.forEach((sectionDoc) => batch.delete(sectionDoc.ref));
      batch.delete(projectRef);
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, projectPath);
      }
      if (memoryListCache && memoryListCache.uid === uid) {
        memoryListCache.scores = memoryListCache.scores.filter((s) => s.id !== scoreId);
      }
      return;
    }
  }

  try {
    await deleteDoc(projectRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, projectPath);
  }
  if (memoryListCache && memoryListCache.uid === uid) {
    memoryListCache.scores = memoryListCache.scores.filter((s) => s.id !== scoreId);
  }
}

export async function deleteUserScoresFromFirestore(uid: string): Promise<void> {
  assertValidDocumentId(uid);
  invalidateFirestoreScoresCache();
  knownInlineProjectIds.clear();
  const pendingWrites = [...pendingScoreWrites.entries()]
    .filter(([key]) => key.startsWith(`${uid}/`))
    .map(([, write]) => write.catch(() => undefined));
  await Promise.all(pendingWrites);
  const db = getFirestoreDb();
  const projectsPath = `users/${uid}/projects`;
  let projects;
  try {
    projects = await getDocs(query(collection(db, 'users', uid, 'projects'), limit(200)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, projectsPath);
  }
  for (const projectDoc of projects.docs) {
    await deleteScoreFromFirestore(uid, projectDoc.id);
  }

  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  try {
    if ((await getDoc(userRef)).exists()) {
      await deleteDoc(userRef);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, userPath);
  }
}
