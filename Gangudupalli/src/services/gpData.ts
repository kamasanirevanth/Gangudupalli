import { INITIAL_SARPANCH_RECORDS, type SarpanchRecord } from '../data/sarpanchRecords';
import { loadFirebase } from '../lib/firebaseClient';

export interface NavigationItem {
  id: string;
  to: string;
  labelEn: string;
  labelTe: string;
  icon: string;
  enabled: boolean;
  order: number;
}

export const DEFAULT_NAV_ITEMS: NavigationItem[] = [
  { id: 'funds', to: '/', labelTe: 'నిధులు', labelEn: 'Funds', icon: 'IndianRupee', enabled: true, order: 0 },
  { id: 'staff', to: '/staff', labelTe: 'సచివాలయం', labelEn: 'GP Staff', icon: 'Building2', enabled: true, order: 1 },
  { id: 'representatives', to: '/representatives', labelTe: 'ప్రతినిధులు', labelEn: 'Leaders', icon: 'Users', enabled: true, order: 2 },
  { id: 'heritage', to: '/heritage', labelTe: 'మా గ్రామం', labelEn: 'Heritage', icon: 'Landmark', enabled: true, order: 3 },
  { id: 'sarpanches', to: '/sarpanches', labelTe: 'మాజీ సర్పంచులు', labelEn: 'Sarpanches', icon: 'ScrollText', enabled: true, order: 4 }
];

export type WhatsNewDisplayType = 'ticker' | 'dialog';
export interface WhatsNewItem { id: string; titleEn: string; titleTe: string; messageEn: string; messageTe: string; displayType: WhatsNewDisplayType; enabled: boolean; updatedAt?: Date | null; }

export interface VisitorStats {
  totalVisits: number;
  lastVisit: Date | null;
}

function mapRecord(id: string, data: Record<string, any>): SarpanchRecord {
  return {
    id,
    year: Number(data.year),
    name: String(data.name ?? ''),
    reservationCategory: data.reservationCategory ? String(data.reservationCategory) : null,
    milestones: Array.isArray(data.milestones) ? data.milestones.map(String) : []
  };
}

export async function fetchSarpanchRecords(): Promise<SarpanchRecord[] | null> {
  try {
    const { db, dbSdk } = await loadFirebase();
    const snapshot = await dbSdk.getDocs(dbSdk.collection(db, 'sarpanchRecords'));
    if (snapshot.empty) return null;
    return snapshot.docs.map((entry: any) => mapRecord(entry.id, entry.data()))
      .filter((entry: SarpanchRecord) => entry.name && Number.isFinite(entry.year))
      .sort((a: SarpanchRecord, b: SarpanchRecord) => a.year - b.year);
  } catch {
    return null;
  }
}

export async function recordVisitorOncePerDay(): Promise<void> {
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  const storageKey = 'gp_visitor_last_counted_day';
  try {
    if (window.localStorage.getItem(storageKey) === today) return;
    // Mark synchronously before awaiting Firebase so React StrictMode and parallel
    // route effects cannot submit duplicate increments for the same browser/day.
    window.localStorage.setItem(storageKey, today);
    const { db, dbSdk } = await loadFirebase();
    const statsRef = dbSdk.doc(db, 'publicStats', 'visitors');
    await dbSdk.runTransaction(db, async (transaction: any) => {
      const snapshot = await transaction.get(statsRef);
      if (snapshot.exists()) {
        const current = Number(snapshot.data().totalVisits) || 0;
        transaction.update(statsRef, { totalVisits: current + 1, lastVisit: dbSdk.serverTimestamp() });
      } else {
        transaction.set(statsRef, { totalVisits: 1, lastVisit: dbSdk.serverTimestamp() });
      }
    });
  } catch {
    try { if (window.localStorage.getItem(storageKey) === today) window.localStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
    // Best-effort analytics must never block the public page.
  }
}

export async function fetchPublicVisitorStats(): Promise<number | null> {
  try {
    const { db, dbSdk } = await loadFirebase();
    const snapshot = await dbSdk.getDoc(dbSdk.doc(db, 'publicStats', 'visitors'));
    return snapshot.exists() ? Number(snapshot.data().totalVisits) || 0 : 0;
  } catch {
    return null;
  }
}

async function writeAudit(db: any, dbSdk: Record<string, any>, actor: string, action: string, entity: string, entityId: string, before: unknown, after: unknown) {
  await dbSdk.addDoc(dbSdk.collection(db, 'auditLogs'), {
    actor, action, entity, entityId, before: before ?? null, after: after ?? null,
    createdAt: dbSdk.serverTimestamp()
  });
}

export async function fetchNavigationItems(): Promise<NavigationItem[]> {
  try {
    const { db, dbSdk } = await loadFirebase();
    const snapshot = await dbSdk.getDocs(dbSdk.collection(db, 'siteNavigation'));
    if (snapshot.empty) return DEFAULT_NAV_ITEMS;
    return snapshot.docs.map((entry: any) => ({ ...entry.data(), id: entry.id } as NavigationItem))
      .filter((item: NavigationItem) => item.enabled && item.to?.startsWith('/') && !item.to.startsWith('//'))
      .sort((a: NavigationItem, b: NavigationItem) => a.order - b.order);
  } catch {
    return DEFAULT_NAV_ITEMS;
  }
}

export async function loadAdminData() {
  const { db, dbSdk } = await loadFirebase();
  const [recordSnapshot, navSnapshot, statsSnapshot, auditSnapshot, whatsNewSnapshot] = await Promise.all([
    dbSdk.getDocs(dbSdk.collection(db, 'sarpanchRecords')),
    dbSdk.getDocs(dbSdk.collection(db, 'siteNavigation')),
    dbSdk.getDoc(dbSdk.doc(db, 'publicStats', 'visitors')),
    dbSdk.getDocs(dbSdk.query(dbSdk.collection(db, 'auditLogs'), dbSdk.orderBy('createdAt', 'desc'), dbSdk.limit(12))),
    dbSdk.getDocs(dbSdk.collection(db, 'whatsNew'))
  ]);
  const records = recordSnapshot.docs.map((entry: any) => mapRecord(entry.id, entry.data()))
    .sort((a: SarpanchRecord, b: SarpanchRecord) => a.year - b.year);
  const navigation = navSnapshot.empty ? DEFAULT_NAV_ITEMS : navSnapshot.docs.map((entry: any) => ({ ...entry.data(), id: entry.id } as NavigationItem))
    .sort((a: NavigationItem, b: NavigationItem) => a.order - b.order);
  const statsData = statsSnapshot.exists() ? statsSnapshot.data() : {};
  const whatsNew = whatsNewSnapshot.docs.map((entry: any) => ({ id: entry.id, ...entry.data(), updatedAt: entry.data().updatedAt?.toDate?.() ?? null } as WhatsNewItem))
    .sort((a: WhatsNewItem, b: WhatsNewItem) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0));
  const audits = auditSnapshot.docs.map((entry: any) => {
    const data = entry.data();
    return { id: entry.id, ...data, createdAt: data.createdAt?.toDate?.() ?? null };
  });
  return {
    records,
    navigation,
    whatsNew,
    stats: { totalVisits: Number(statsData.totalVisits) || 0, lastVisit: statsData.lastVisit?.toDate?.() ?? null } as VisitorStats,
    audits
  };
}

export async function saveSarpanchRecord(record: SarpanchRecord, actor: string) {
  const { db, dbSdk } = await loadFirebase();
  const recordsCollection = dbSdk.collection(db, 'sarpanchRecords');
  const existingRecords = await dbSdk.getDocs(recordsCollection);
  if (existingRecords.empty) {
    const seedBatch = dbSdk.writeBatch(db);
    INITIAL_SARPANCH_RECORDS.forEach((initialRecord) => {
      seedBatch.set(dbSdk.doc(db, 'sarpanchRecords', initialRecord.id), {
        year: initialRecord.year, name: initialRecord.name, reservationCategory: null, milestones: [],
        updatedAt: dbSdk.serverTimestamp(), updatedBy: actor
      });
    });
    await seedBatch.commit();
  }
  const id = String(record.year);
  const ref = dbSdk.doc(db, 'sarpanchRecords', id);
  const oldSnapshot = await dbSdk.getDoc(ref);
  const before = oldSnapshot.exists() ? oldSnapshot.data() : null;
  const after = {
    year: record.year, name: record.name.trim(),
    reservationCategory: record.reservationCategory?.trim() || null,
    milestones: record.milestones.map((item) => item.trim()).filter(Boolean),
    updatedAt: dbSdk.serverTimestamp(), updatedBy: actor
  };
  await dbSdk.setDoc(ref, after);
  await writeAudit(db, dbSdk, actor, before ? 'update' : 'create', 'sarpanchRecord', id, before, { ...after, updatedAt: new Date().toISOString() });
}

export async function removeSarpanchRecord(id: string, actor: string) {
  const { db, dbSdk } = await loadFirebase();
  const ref = dbSdk.doc(db, 'sarpanchRecords', id);
  const snapshot = await dbSdk.getDoc(ref);
  const before = snapshot.exists() ? snapshot.data() : null;
  await dbSdk.deleteDoc(ref);
  await writeAudit(db, dbSdk, actor, 'delete', 'sarpanchRecord', id, before, null);
}

export async function seedInitialSarpanchRecords(actor: string) {
  const { db, dbSdk } = await loadFirebase();
  const snapshot = await dbSdk.getDocs(dbSdk.collection(db, 'sarpanchRecords'));
  if (!snapshot.empty) return;
  const batch = dbSdk.writeBatch(db);
  INITIAL_SARPANCH_RECORDS.forEach((record) => {
    batch.set(dbSdk.doc(db, 'sarpanchRecords', record.id), {
      year: record.year, name: record.name, reservationCategory: null, milestones: [],
      updatedAt: dbSdk.serverTimestamp(), updatedBy: actor
    });
  });
  batch.set(dbSdk.doc(db, 'auditLogs', 'seed-' + Date.now()), {
    actor, action: 'seed', entity: 'sarpanchRecords', entityId: 'initial-six-records',
    before: null, after: { count: INITIAL_SARPANCH_RECORDS.length }, createdAt: dbSdk.serverTimestamp()
  });
  await batch.commit();
}

export async function saveNavigationItem(item: NavigationItem, actor: string) {
  const { db, dbSdk } = await loadFirebase();
  if (!item.to.startsWith('/') || item.to.startsWith('//')) throw new Error('Navigation paths must be internal site paths.');
  const navCollection = dbSdk.collection(db, 'siteNavigation');
  const navSnapshot = await dbSdk.getDocs(navCollection);
  if (navSnapshot.empty) {
    const defaultsBatch = dbSdk.writeBatch(db);
    DEFAULT_NAV_ITEMS.forEach((defaultItem) => {
      defaultsBatch.set(dbSdk.doc(db, 'siteNavigation', defaultItem.id), {
        to: defaultItem.to, labelEn: defaultItem.labelEn, labelTe: defaultItem.labelTe,
        icon: defaultItem.icon, enabled: defaultItem.enabled, order: defaultItem.order
      });
    });
    await defaultsBatch.commit();
  }
  const ref = dbSdk.doc(db, 'siteNavigation', item.id);
  const old = await dbSdk.getDoc(ref);
  const before = old.exists() ? old.data() : null;
  const after = { to: item.to, labelEn: item.labelEn.trim(), labelTe: item.labelTe.trim(), icon: item.icon, enabled: item.enabled, order: item.order, updatedAt: dbSdk.serverTimestamp() };
  await dbSdk.setDoc(ref, after);
  await writeAudit(db, dbSdk, actor, before ? 'update' : 'create', 'navigationItem', item.id, before, { ...after, updatedAt: new Date().toISOString() });
}

export async function removeNavigationItem(id: string, actor: string) {
  const { db, dbSdk } = await loadFirebase();
  const collectionRef = dbSdk.collection(db, 'siteNavigation');
  const navSnapshot = await dbSdk.getDocs(collectionRef);
  if (navSnapshot.empty) {
    const defaultsBatch = dbSdk.writeBatch(db);
    DEFAULT_NAV_ITEMS.forEach((defaultItem) => {
      defaultsBatch.set(dbSdk.doc(db, 'siteNavigation', defaultItem.id), {
        to: defaultItem.to, labelEn: defaultItem.labelEn, labelTe: defaultItem.labelTe,
        icon: defaultItem.icon, enabled: defaultItem.enabled, order: defaultItem.order
      });
    });
    await defaultsBatch.commit();
  }
  const ref = dbSdk.doc(db, 'siteNavigation', id);
  const old = await dbSdk.getDoc(ref);
  const before = old.exists() ? old.data() : null;
  await dbSdk.deleteDoc(ref);
  await writeAudit(db, dbSdk, actor, 'delete', 'navigationItem', id, before, null);
}


export async function fetchWhatsNewItems(): Promise<WhatsNewItem[]> {
  try {
    const { db, dbSdk } = await loadFirebase();
    const snapshot = await dbSdk.getDocs(dbSdk.collection(db, 'whatsNew'));
    return snapshot.docs.map((entry: any) => ({ id: entry.id, ...entry.data(), updatedAt: entry.data().updatedAt?.toDate?.() ?? null } as WhatsNewItem))
      .filter((item: WhatsNewItem) => item.enabled && ['ticker', 'dialog'].includes(item.displayType))
      .sort((a: WhatsNewItem, b: WhatsNewItem) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0));
  } catch { return []; }
}

export async function saveWhatsNewItem(item: Omit<WhatsNewItem, 'updatedAt'>, actor: string) {
  const { db, dbSdk } = await loadFirebase();
  const ref = dbSdk.doc(db, 'whatsNew', item.id);
  const old = await dbSdk.getDoc(ref);
  const before = old.exists() ? old.data() : null;
  const after = { titleEn: item.titleEn.trim(), titleTe: item.titleTe.trim(), messageEn: item.messageEn.trim(), messageTe: item.messageTe.trim(), displayType: item.displayType, enabled: item.enabled, updatedAt: dbSdk.serverTimestamp(), updatedBy: actor };
  await dbSdk.setDoc(ref, after);
  await writeAudit(db, dbSdk, actor, before ? 'update' : 'create', 'whatsNew', item.id, before, { ...after, updatedAt: new Date().toISOString() });
}

export async function removeWhatsNewItem(id: string, actor: string) {
  const { db, dbSdk } = await loadFirebase();
  const ref = dbSdk.doc(db, 'whatsNew', id);
  const old = await dbSdk.getDoc(ref);
  const before = old.exists() ? old.data() : null;
  await dbSdk.deleteDoc(ref);
  await writeAudit(db, dbSdk, actor, 'delete', 'whatsNew', id, before, null);
}
