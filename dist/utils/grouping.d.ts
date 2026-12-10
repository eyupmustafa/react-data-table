import type { Column, GroupedRow } from '../types';
export declare const groupDataByColumns: <T>(data: T[], groupedColumns: string[], allColumns: Column<T>[], emptyLabel?: string) => GroupedRow<T>[];
export declare const getVisibleRows: <T>(allRows: GroupedRow<T>[], expandedGroups: Set<string>) => GroupedRow<T>[];
//# sourceMappingURL=grouping.d.ts.map