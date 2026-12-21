// La voix de la personne : gardée sur l'appareil (IndexedDB), jamais envoyée.
const open = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('pom', 1); r.onupgradeneeded = () => r.result.createObjectStore('voice'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
const run = async <T,>(mode: IDBTransactionMode, f: (o: IDBObjectStore) => IDBRequest<T>) => { const db = await open(); return new Promise<T>((ok, no) => { const r = f(db.transaction('voice', mode).objectStore('voice')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) }) }
export const saveVoice = (id: string, b: Blob) => run('readwrite', (o) => o.put(b, id))
export const loadVoice = async (id: string): Promise<Blob | null> => { try { return ((await run('readonly', (o) => o.get(id))) as Blob) ?? null } catch { return null } }
export const dropVoice = (id: string) => run('readwrite', (o) => o.delete(id)).catch(() => {})
export const clearVoices = () => run('readwrite', (o) => o.clear()).catch(() => {})
