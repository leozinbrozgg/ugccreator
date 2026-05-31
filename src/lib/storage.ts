import type {
  AppStorage,
  LibraryItem,
  HistoryItem,
  GroqUsage,
  GroqUsageEntry,
  UserSettings,
  ItemType,
} from '../types';

const DEFAULTS: AppStorage = {
  groq_api_key: '',
  groq_usage: { tokens_used: 0, limit: 100000, history: [] },
  user: { name: '', theme: 'dark' },
  library: { models: [], products: [], environments: [] },
  history: [],
};

// ---- Root ----
export function getStorage(): AppStorage {
  try {
    const raw = localStorage.getItem('ugc_creator_ai');
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveStorage(data: AppStorage): void {
  localStorage.setItem('ugc_creator_ai', JSON.stringify(data));
}

// ---- API Key ----
export function getApiKey(): string {
  return getStorage().groq_api_key;
}

export function saveApiKey(key: string): void {
  const store = getStorage();
  store.groq_api_key = key;
  saveStorage(store);
}

// ---- Usage ----
export function getUsage(): GroqUsage {
  return getStorage().groq_usage;
}

export function addUsage(action: string, tokens: number): void {
  const store = getStorage();
  store.groq_usage.tokens_used += tokens;
  const entry: GroqUsageEntry = { action, tokens, date: new Date().toISOString() };
  store.groq_usage.history = [entry, ...store.groq_usage.history].slice(0, 200);
  saveStorage(store);
}

export function setUsageLimit(limit: number): void {
  const store = getStorage();
  store.groq_usage.limit = limit;
  saveStorage(store);
}

export function resetUsage(): void {
  const store = getStorage();
  store.groq_usage = { tokens_used: 0, limit: store.groq_usage.limit, history: [] };
  saveStorage(store);
}

// ---- User ----
export function getUserSettings(): UserSettings {
  return getStorage().user;
}

export function saveUserSettings(user: Partial<UserSettings>): void {
  const store = getStorage();
  store.user = { ...store.user, ...user };
  saveStorage(store);
}

// ---- Library ----
function getLibraryKey(tipo: ItemType): 'models' | 'products' | 'environments' {
  if (tipo === 'modelo') return 'models';
  if (tipo === 'produto') return 'products';
  return 'environments';
}

export function getLibraryItems(tipo: ItemType): LibraryItem[] {
  const store = getStorage();
  return store.library[getLibraryKey(tipo)];
}

export function saveLibraryItem(item: LibraryItem): void {
  const store = getStorage();
  const key = getLibraryKey(item.tipo);
  const existing = store.library[key].findIndex((i) => i.id === item.id);
  if (existing >= 0) {
    store.library[key][existing] = item;
  } else {
    store.library[key] = [item, ...store.library[key]];
  }
  saveStorage(store);
}

export function updateLibraryItemName(id: string, tipo: ItemType, nome: string): void {
  const store = getStorage();
  const key = getLibraryKey(tipo);
  const idx = store.library[key].findIndex((i) => i.id === id);
  if (idx >= 0) {
    store.library[key][idx].nome = nome;
    saveStorage(store);
  }
}

export function deleteLibraryItem(id: string, tipo: ItemType): void {
  const store = getStorage();
  const key = getLibraryKey(tipo);
  store.library[key] = store.library[key].filter((i) => i.id !== id);
  saveStorage(store);
}

export function clearLibrary(): void {
  const store = getStorage();
  store.library = { models: [], products: [], environments: [] };
  saveStorage(store);
}

// ---- History ----
export function getHistory(): HistoryItem[] {
  return getStorage().history;
}

export function saveHistoryItem(item: HistoryItem): void {
  const store = getStorage();
  store.history = [item, ...store.history];
  saveStorage(store);
}

export function deleteHistoryItem(id: string): void {
  const store = getStorage();
  store.history = store.history.filter((i) => i.id !== id);
  saveStorage(store);
}

export function clearHistory(): void {
  const store = getStorage();
  store.history = [];
  saveStorage(store);
}

// ---- Export ----
export function exportAllData(): void {
  const store = getStorage();
  const json = JSON.stringify(store, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ugc-creator-ai-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ---- UUID ----
export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---- Image helpers ----
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getBase64Size(base64: string): number {
  const base64Data = base64.split(',')[1] || base64;
  return Math.ceil((base64Data.length * 3) / 4);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatTokens(n: number): string {
  return n.toLocaleString('pt-BR');
}
