import type { AdvancedFilterState, Column, FilterCondition, DataTableLabels } from '../types';

export function getColumnId<T>(col: Column<T>, index: number): string {
    if (col.id) return col.id;
    if (typeof col.accessor === 'string') return col.accessor;
    if (col.header) return col.header;
    return `col-${index}`;
}

export function getRowId<T>(
    row: T,
    index: number,
    rowKey?: keyof T | ((row: T) => string | number)
): string | number {
    if (typeof rowKey === 'function') {
        const key = rowKey(row);
        if (key !== undefined && key !== null) return key;
    } else if (rowKey && row && typeof row === 'object') {
        const val = row[rowKey];
        if (typeof val === 'string' || typeof val === 'number') return val;
    } else if (row && typeof row === 'object' && 'id' in row) {
        const val = (row as Record<string, unknown>).id;
        if (typeof val === 'string' || typeof val === 'number') return val;
    }
    return `row-${index}`;
}

function getNestedValue(obj: unknown, path: string): unknown {
    if (!obj || typeof obj !== 'object') return undefined;
    const record = obj as Record<string, unknown>;
    if (path in record) return record[path];
    if (!path.includes('.')) return undefined;

    let current: unknown = record;
    for (const segment of path.split('.')) {
        if (current === null || current === undefined || typeof current !== 'object') {
            return undefined;
        }
        current = (current as Record<string, unknown>)[segment];
    }
    return current;
}

export function getRawAccessorValue<T>(row: T, col: Column<T>): unknown {
    if (typeof col.accessor === 'function') {
        return col.accessor(row);
    }
    if (typeof col.accessor === 'string') {
        return getNestedValue(row, col.accessor);
    }
    return undefined;
}

/**
 * Extracts a comparable primitive value (string/number/boolean/Date) for sorting, filtering, and auto-fit.
 */
export function getCellFilterValue<T>(row: T, col: Column<T>): unknown {
    if (col.filterValue) return col.filterValue(row);
    if (col.sortValue) return col.sortValue(row);
    const val = getRawAccessorValue(row, col);
    if (
        val === null ||
        val === undefined ||
        typeof val === 'string' ||
        typeof val === 'number' ||
        typeof val === 'boolean' ||
        val instanceof Date
    ) {
        return val;
    }
    return undefined;
}

export function getCellSortValue<T>(row: T, col: Column<T>): unknown {
    if (col.sortValue) return col.sortValue(row);
    return getCellFilterValue(row, col);
}

export function formatCellString<T>(
    row: T,
    col: Column<T>,
    labels?: Pick<DataTableLabels, 'booleanTrue' | 'booleanFalse'>
): string {
    const val = getCellFilterValue(row, col);
    if (val === null || val === undefined) return '';
    if (col.dataType === 'boolean' || typeof val === 'boolean') {
        const truthy = val === true || val === 'true' || val === 1 || val === '1';
        return truthy ? (labels?.booleanTrue ?? 'Evet') : (labels?.booleanFalse ?? 'Hayır');
    }
    if (val instanceof Date) {
        return isNaN(val.getTime()) ? '' : val.toISOString();
    }
    return String(val);
}

export function escapeRegExp(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parses ISO dates, timestamps, YYYY-MM-DD, and DD.MM.YYYY into a timestamp (ms), or null if invalid.
 */
export function parseDateTimestamp(val: unknown): number | null {
    if (val === null || val === undefined || val === '') return null;
    if (val instanceof Date) {
        return isNaN(val.getTime()) ? null : val.getTime();
    }
    const str = String(val).trim();
    if (!str) return null;

    // Turkish format: DD.MM.YYYY (with optional HH:mm[:ss])
    const trMatch = str.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (trMatch) {
        const day = Number(trMatch[1]);
        const month = Number(trMatch[2]) - 1;
        const year = Number(trMatch[3]);
        const hour = Number(trMatch[4] || 0);
        const min = Number(trMatch[5] || 0);
        const sec = Number(trMatch[6] || 0);
        const dt = new Date(year, month, day, hour, min, sec);
        if (dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() === day) {
            return dt.getTime();
        }
        return null;
    }

    // YYYY-MM-DD (avoid timezone offset shifting day when comparing dates)
    const isoDateOnly = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoDateOnly) {
        const year = Number(isoDateOnly[1]);
        const month = Number(isoDateOnly[2]) - 1;
        const day = Number(isoDateOnly[3]);
        const dt = new Date(year, month, day);
        return isNaN(dt.getTime()) ? null : dt.getTime();
    }

    const parsed = Date.parse(str);
    return isNaN(parsed) ? null : parsed;
}

/**
 * Normalizes a date value to YYYY-MM-DD for date-only comparisons.
 */
function toDateDayKey(val: unknown): string | null {
    const ts = parseDateTimestamp(val);
    if (ts === null) return null;
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export function formatDateDisplay(val: unknown, locale = 'tr-TR'): string | null {
    const ts = parseDateTimestamp(val);
    if (ts === null) return null;
    return new Date(ts).toLocaleDateString(locale);
}

export function formatNumberDisplay(val: unknown, locale = 'tr-TR'): string | null {
    if (val === null || val === undefined || val === '') return null;
    const num = typeof val === 'number' ? val : parseFloat(String(val));
    if (isNaN(num)) return null;
    return new Intl.NumberFormat(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
}

export function checkCondition(
    value: unknown,
    condition: FilterCondition,
    type: 'text' | 'number' | 'date' = 'text',
    locale = 'tr-TR'
): boolean {
    const condValRaw = condition.value ?? '';
    const op = condition.operator;

    if (!condValRaw && op !== 'not_equals' && op !== 'equals') return true;
    if (!condValRaw && (op === 'equals' || op === 'not_equals')) {
        // Allow checking for empty/non-empty explicitly only when user enters empty? Keep existing behavior:
        // If condition2 is left empty, don't reject unless condition1 is evaluated cleanly.
        if (op === 'equals') return true;
    }

    if (type === 'number') {
        const numRow = typeof value === 'number' ? value : parseFloat(String(value ?? '').replace(',', '.'));
        const numCond = parseFloat(condValRaw.replace(',', '.'));
        if (isNaN(numRow) || isNaN(numCond)) return false;

        switch (op) {
            case 'equals': return numRow === numCond;
            case 'not_equals': return numRow !== numCond;
            case 'greater': return numRow > numCond;
            case 'less': return numRow < numCond;
            case 'greater_equal': return numRow >= numCond;
            case 'less_equal': return numRow <= numCond;
            case 'contains': return String(numRow).includes(condValRaw);
            default: return true;
        }
    }

    if (type === 'date') {
        const dRow = toDateDayKey(value);
        const dCond = toDateDayKey(condValRaw);
        if (!dRow || !dCond) {
            if (op === 'contains') {
                return String(value ?? '').toLocaleLowerCase(locale).includes(condValRaw.toLocaleLowerCase(locale));
            }
            return op === 'not_equals';
        }

        switch (op) {
            case 'equals': return dRow === dCond;
            case 'not_equals': return dRow !== dCond;
            case 'greater': return dRow > dCond;
            case 'less': return dRow < dCond;
            case 'greater_equal': return dRow >= dCond;
            case 'less_equal': return dRow <= dCond;
            case 'contains': return dRow.includes(dCond);
            default: return true;
        }
    }

    const rowVal = String(value ?? '').toLocaleLowerCase(locale);
    const condVal = condValRaw.toLocaleLowerCase(locale);

    switch (op) {
        case 'equals': return rowVal === condVal;
        case 'not_equals': return rowVal !== condVal;
        case 'contains': return rowVal.includes(condVal);
        case 'greater': return rowVal.localeCompare(condVal, locale) > 0;
        case 'less': return rowVal.localeCompare(condVal, locale) < 0;
        case 'greater_equal': return rowVal.localeCompare(condVal, locale) >= 0;
        case 'less_equal': return rowVal.localeCompare(condVal, locale) <= 0;
        default: return true;
    }
}

export function evaluateAdvancedFilter(
    value: unknown,
    filterState: AdvancedFilterState,
    type: 'text' | 'number' | 'date' = 'text',
    locale = 'tr-TR'
): boolean {
    const hasCond1 = filterState.condition1.value !== '' || filterState.condition1.operator === 'not_equals';
    const hasCond2 = filterState.condition2.value !== '';

    if (!hasCond1 && !hasCond2) return true;
    if (hasCond1 && !hasCond2) return checkCondition(value, filterState.condition1, type, locale);
    if (!hasCond1 && hasCond2) return checkCondition(value, filterState.condition2, type, locale);

    const match1 = checkCondition(value, filterState.condition1, type, locale);
    const match2 = checkCondition(value, filterState.condition2, type, locale);

    return filterState.operator === 'AND' ? match1 && match2 : match1 || match2;
}

export function compareCellValues(
    valA: unknown,
    valB: unknown,
    direction: 'asc' | 'desc',
    dataType?: 'text' | 'number' | 'date' | 'boolean',
    locale = 'tr-TR'
): number {
    const dir = direction === 'asc' ? 1 : -1;

    const emptyA = valA === null || valA === undefined || valA === '';
    const emptyB = valB === null || valB === undefined || valB === '';
    if (emptyA && emptyB) return 0;
    if (emptyA) return 1; // Always push empty values to end
    if (emptyB) return -1;

    if (dataType === 'number' || (typeof valA === 'number' && typeof valB === 'number')) {
        const numA = typeof valA === 'number' ? valA : parseFloat(String(valA));
        const numB = typeof valB === 'number' ? valB : parseFloat(String(valB));
        if (!isNaN(numA) && !isNaN(numB)) {
            return (numA - numB) * dir;
        }
    }

    if (dataType === 'date') {
        const tsA = parseDateTimestamp(valA);
        const tsB = parseDateTimestamp(valB);
        if (tsA !== null && tsB !== null) {
            return (tsA - tsB) * dir;
        }
    }

    if (dataType === 'boolean') {
        const bA = valA === true || valA === 'true' || valA === 1 || valA === '1' ? 1 : 0;
        const bB = valB === true || valB === 'true' || valB === 1 || valB === '1' ? 1 : 0;
        return (bA - bB) * dir;
    }

    // Auto-detect numeric strings or DD.MM.YYYY strings when dataType isn't specified
    const strA = String(valA).trim();
    const strB = String(valB).trim();
    const numA = Number(strA);
    const numB = Number(strB);
    if (strA !== '' && strB !== '' && !isNaN(numA) && !isNaN(numB)) {
        return (numA - numB) * dir;
    }

    const isTrDate = (v: string) => /^\d{2}\.\d{2}\.\d{4}$/.test(v);
    if (isTrDate(strA) && isTrDate(strB)) {
        const toIso = (d: string) => d.split('.').reverse().join('-');
        return toIso(strA).localeCompare(toIso(strB)) * dir;
    }

    return strA.localeCompare(strB, locale, { sensitivity: 'base' }) * dir;
}

export function exportRowsToCsv<T>(
    rows: T[],
    columns: Column<T>[],
    fileName = 'export.csv',
    labels?: Pick<DataTableLabels, 'booleanTrue' | 'booleanFalse'>
): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const exportableColumns = columns.filter((col) => col.id !== 'actions');

    const escapeCsvCell = (val: string) => {
        const needsQuotes = /[;"\n\r,]/.test(val);
        const escaped = val.replace(/"/g, '""');
        return needsQuotes ? `"${escaped}"` : escaped;
    };

    const headerLine = exportableColumns.map((col) => escapeCsvCell(col.header)).join(';');
    const bodyLines = rows.map((row) =>
        exportableColumns.map((col) => escapeCsvCell(formatCellString(row, col, labels))).join(';')
    );

    const csvContent = '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
