const STORAGE_SUFFIXES = [
    'page_size',
    'column_widths',
    'column_order',
    'hidden_columns',
    'grouped_columns',
    'expanded_groups',
] as const;

export type StorageSuffix = (typeof STORAGE_SUFFIXES)[number];

export function getStorageKey(tableId: string | undefined, suffix: StorageSuffix): string | null {
    if (!tableId) return null;
    return `datatable_${tableId}_${suffix}`;
}

export function readStorage(key: string | null): string | null {
    if (!key || typeof window === 'undefined') return null;
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function readStorageJson<T>(key: string | null): T | null {
    const raw = readStorage(key);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function writeStorage(key: string | null, value: string): void {
    if (!key || typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(key, value);
    } catch {
        // Ignore quota / private browsing errors
    }
}

export function writeStorageJson(key: string | null, value: unknown): void {
    try {
        writeStorage(key, JSON.stringify(value));
    } catch {
        // Ignore serialization errors
    }
}

export function clearTableStorage(tableId: string | undefined): void {
    if (!tableId || typeof window === 'undefined') return;
    for (const suffix of STORAGE_SUFFIXES) {
        const key = getStorageKey(tableId, suffix);
        if (key) {
            try {
                window.localStorage.removeItem(key);
            } catch {
                // Ignore
            }
        }
    }
}
