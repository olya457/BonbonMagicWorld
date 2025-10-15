import { getItem, setItem } from './storage';

export type CollectionEntry = {
  key: string;      
  dateISO: string;   
};

const K_COLL = 'bbmw.collection.v1';
const K_LAST = 'bbmw.last_claim_date.v1';

function todayISO(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export async function getCollection(): Promise<CollectionEntry[]> {
  const raw = await getItem(K_COLL);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw) as CollectionEntry[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export async function saveCollection(entries: CollectionEntry[]) {
  try {
    await setItem(K_COLL, JSON.stringify(entries));
  } catch {}
}

export async function getLastClaimDate(): Promise<string | null> {
  return (await getItem(K_LAST)) as string | null;
}

export async function setLastClaimDate(dateISO: string) {
  await setItem(K_LAST, dateISO);
}
export async function addToCollectionOncePerDay(key: string): Promise<{ added: boolean; dateISO: string }> {
  const today = todayISO();
  const last = await getLastClaimDate();
  if (last === today) {
    return { added: false, dateISO: today };
  }
  const coll = await getCollection();
  coll.unshift({ key, dateISO: today }); 
  await saveCollection(coll);
  await setLastClaimDate(today);
  return { added: true, dateISO: today };
}
