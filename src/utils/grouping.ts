import type { Column, GroupedRow } from '../types';
import { getCellFilterValue } from './valueUtils';

const GROUP_PATH_SEP = '\u0000';

export const groupDataByColumns = <T,>(
    data: T[],
    groupedColumns: string[],
    allColumns: Column<T>[],
    emptyLabel = '(Boş)'
): GroupedRow<T>[] => {
    if (!groupedColumns || groupedColumns.length === 0) {
        return data.map((item) => ({
            type: 'data' as const,
            level: 0,
            expanded: true,
            data: item,
        }));
    }

    const groups = new Map<string, T[]>();
    const currentGroupColId = groupedColumns[0];
    const column = allColumns.find((c) => c.id === currentGroupColId);
    const header = column?.header || currentGroupColId;

    // 1. Group items by the current column
    data.forEach((item) => {
        let rawVal: unknown = '';
        if (column) {
            rawVal = getCellFilterValue(item, column);
        } else if (item && typeof item === 'object') {
            rawVal = (item as Record<string, unknown>)[currentGroupColId];
        }

        const key =
            rawVal === null || rawVal === undefined || rawVal === ''
                ? emptyLabel
                : String(rawVal);

        const bucket = groups.get(key);
        if (bucket) {
            bucket.push(item);
        } else {
            groups.set(key, [item]);
        }
    });

    // 2. Process groups recursively or finalize
    const result: GroupedRow<T>[] = [];
    const remainingColumns = groupedColumns.slice(1);

    groups.forEach((groupItems, key) => {
        const groupRow: GroupedRow<T> = {
            type: 'group',
            level: 0,
            expanded: true,
            groupKey: `${currentGroupColId}=${key}`,
            groupValue: key,
            columnName: header,
            itemCount: groupItems.length,
        };

        result.push(groupRow);

        let children: GroupedRow<T>[] = [];
        if (remainingColumns.length > 0) {
            children = groupDataByColumns(groupItems, remainingColumns, allColumns, emptyLabel);
        } else {
            children = groupItems.map((item) => ({
                type: 'data' as const,
                level: 0,
                expanded: true,
                data: item,
            }));
        }

        children.forEach((child) => {
            child.level = (child.level || 0) + 1;
            if (child.type === 'group' && child.groupKey) {
                child.groupKey = `${currentGroupColId}=${key}${GROUP_PATH_SEP}${child.groupKey}`;
            }
        });

        result.push(...children);
    });

    return result;
};

export const getVisibleRows = <T,>(
    allRows: GroupedRow<T>[],
    expandedGroups: Set<string>
): GroupedRow<T>[] => {
    const visibleLines: GroupedRow<T>[] = [];
    let skipLevel = -1;

    for (const row of allRows) {
        if (skipLevel > -1) {
            if (row.level > skipLevel) {
                continue;
            } else {
                skipLevel = -1;
            }
        }

        visibleLines.push(row);

        if (row.type === 'group' && row.groupKey && !expandedGroups.has(row.groupKey)) {
            skipLevel = row.level;
        }
    }

    return visibleLines;
};
