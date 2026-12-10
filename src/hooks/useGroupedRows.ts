import { useMemo } from 'react';
import type { Column, GroupedRow } from '../types';
import { groupDataByColumns, getVisibleRows } from '../utils/grouping';

export function useGroupedRows<T>(
    rawData: T[] | undefined,
    columns: Column<T>[],
    groupedColumns: string[],
    expandedGroups: Set<string>,
    emptyLabel = '(Boş)'
): GroupedRow<T>[] {
    return useMemo(() => {
        if (!rawData || rawData.length === 0) {
            return [];
        }

        if (!groupedColumns || groupedColumns.length === 0) {
            return rawData.map((item) => ({
                type: 'data' as const,
                level: 0,
                expanded: true,
                data: item,
            }));
        }

        const grouped = groupDataByColumns(rawData, groupedColumns, columns, emptyLabel);
        return getVisibleRows(grouped, expandedGroups);
    }, [rawData, columns, groupedColumns, expandedGroups, emptyLabel]);
}
