type Store = Record<string, string | undefined>;
const mem: Store = {};

let AS: any | null = null;
try {
  AS = require('@react-native-async-storage/async-storage').default || null;
} catch (_) {
  AS = null;
}

const hasNative = !!AS;

export async function getItem(key: string): Promise<string | null> {
  try {
    if (hasNative) return await AS.getItem(key);
    return mem[key] ?? null;
  } catch {
    return null;
  }
}

export async function setItem(key: string, value: string): Promise<void> {
  try {
    if (hasNative) return await AS.setItem(key, value);
    mem[key] = value;
  } catch {}
}

export async function removeItem(key: string): Promise<void> {
  try {
    if (hasNative) return await AS.removeItem(key);
    delete mem[key];
  } catch {}
}
