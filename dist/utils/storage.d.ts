declare const STORAGE_SUFFIXES: readonly ["page_size", "column_widths", "column_order", "hidden_columns", "grouped_columns", "expanded_groups"];
export type StorageSuffix = (typeof STORAGE_SUFFIXES)[number];
export declare function getStorageKey(tableId: string | undefined, suffix: StorageSuffix): string | null;
export declare function readStorage(key: string | null): string | null;
export declare function readStorageJson<T>(key: string | null): T | null;
export declare function writeStorage(key: string | null, value: string): void;
export declare function writeStorageJson(key: string | null, value: unknown): void;
export declare function clearTableStorage(tableId: string | undefined): void;
export {};
//# sourceMappingURL=storage.d.ts.map