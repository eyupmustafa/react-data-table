import type { AdvancedFilterState, Column, FilterCondition, DataTableLabels } from '../types';
export declare function getColumnId<T>(col: Column<T>, index: number): string;
export declare function getRowId<T>(row: T, index: number, rowKey?: keyof T | ((row: T) => string | number)): string | number;
export declare function getRawAccessorValue<T>(row: T, col: Column<T>): unknown;
/**
 * Extracts a comparable primitive value (string/number/boolean/Date) for sorting, filtering, and auto-fit.
 */
export declare function getCellFilterValue<T>(row: T, col: Column<T>): unknown;
export declare function getCellSortValue<T>(row: T, col: Column<T>): unknown;
export declare function formatCellString<T>(row: T, col: Column<T>, labels?: Pick<DataTableLabels, 'booleanTrue' | 'booleanFalse'>): string;
export declare function escapeRegExp(str: string): string;
/**
 * Parses ISO dates, timestamps, YYYY-MM-DD, and DD.MM.YYYY into a timestamp (ms), or null if invalid.
 */
export declare function parseDateTimestamp(val: unknown): number | null;
export declare function formatDateDisplay(val: unknown, locale?: string): string | null;
export declare function formatNumberDisplay(val: unknown, locale?: string): string | null;
export declare function checkCondition(value: unknown, condition: FilterCondition, type?: 'text' | 'number' | 'date', locale?: string): boolean;
export declare function evaluateAdvancedFilter(value: unknown, filterState: AdvancedFilterState, type?: 'text' | 'number' | 'date', locale?: string): boolean;
export declare function compareCellValues(valA: unknown, valB: unknown, direction: 'asc' | 'desc', dataType?: 'text' | 'number' | 'date' | 'boolean', locale?: string): number;
export declare function exportRowsToCsv<T>(rows: T[], columns: Column<T>[], fileName?: string, labels?: Pick<DataTableLabels, 'booleanTrue' | 'booleanFalse'>): void;
//# sourceMappingURL=valueUtils.d.ts.map