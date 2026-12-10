import type { ReactNode } from 'react';
export type SortDirection = 'asc' | 'desc' | null;
export interface SortConfig {
    key: string;
    direction: 'asc' | 'desc';
}
export type FilterOperator = 'equals' | 'not_equals' | 'contains' | 'greater' | 'less' | 'greater_equal' | 'less_equal';
export interface FilterCondition {
    operator: FilterOperator;
    value: string;
}
export interface AdvancedFilterState {
    condition1: FilterCondition;
    operator: 'AND' | 'OR';
    condition2: FilterCondition;
}
export interface FilterState {
    columnId: string;
    selectedValues: string[];
}
export interface ContextMenuPosition {
    x: number;
    y: number;
}
export type GroupedRow<T = any> = {
    type: 'group' | 'data';
    level: number;
    expanded?: boolean;
    groupKey?: string;
    groupValue?: string;
    columnName?: string;
    itemCount?: number;
    data?: T;
};
export interface Column<T> {
    id?: string;
    header: string;
    accessor: keyof T | ((row: T) => ReactNode);
    className?: string;
    render?: (row: T) => ReactNode;
    sortValue?: (row: T) => string | number | Date | boolean | null | undefined;
    filterValue?: (row: T) => string | number | boolean | null | undefined;
    width?: number;
    minWidth?: number;
    sortable?: boolean;
    filterable?: boolean;
    groupable?: boolean;
    resizable?: boolean;
    draggable?: boolean;
    dataType?: 'text' | 'number' | 'date' | 'boolean';
    filterType?: 'text' | 'number' | 'date';
    disableTruncate?: boolean;
    isVisible?: boolean;
    hiddenMobile?: boolean;
    filterOptions?: string[];
}
export interface TableState {
    columnOrder: string[];
    columnWidths: Record<string, number>;
    hiddenColumns: string[];
    grouping: string[];
    sorting: {
        key: string;
        direction: SortDirection;
    }[];
}
export interface DataTablePagination {
    serverSide: boolean;
    totalItems: number;
    currentPage: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    onSearchChange?: (search: string) => void;
    onFiltersChange?: (filters: Record<string, string[]>) => void;
    onSortChange?: (sort: SortConfig | null) => void;
    searchTerm?: string;
    filters?: Record<string, string[]>;
    sort?: SortConfig | null;
}
export interface DataTableLabels {
    newButton: string;
    searchPlaceholder: string;
    groupingZoneText: string;
    actionsHeader: string;
    editAction: string;
    deleteAction: string;
    loading: string;
    noData: string;
    noRecords: string;
    showingAll: string;
    showingRange: string;
    previousPage: string;
    nextPage: string;
    booleanTrue: string;
    booleanFalse: string;
    emptyValue: string;
    filterTooltip: string;
    filterTitleSuffix: string;
    filterSearchPlaceholder: string;
    selectAll: string;
    noFilterResults: string;
    advancedFilterButton: string;
    clear: string;
    apply: string;
    cancel: string;
    advancedFilterTitle: string;
    advancedFilterSubtitle: string;
    advancedFilterValuePlaceholder: string;
    advancedFilterAnd: string;
    advancedFilterOr: string;
    advancedFilterApply: string;
    advancedFilterClear: string;
    opEquals: string;
    opNotEquals: string;
    opContains: string;
    opGreater: string;
    opLess: string;
    opGreaterEqual: string;
    opLessEqual: string;
    sortAsc: string;
    sortDesc: string;
    resetSort: string;
    hideColumn: string;
    columnSelector: string;
    pageSizeTitle: string;
    clearAllFilters: string;
    resetLayout: string;
    columnSelectorSearchPlaceholder: string;
    showAllColumns: string;
    hideAllColumns: string;
    close: string;
    exportCsv: string;
}
export interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    isLoading?: boolean;
    onRowClick?: (row: T) => void;
    onRowDoubleClick?: (row: T) => void;
    selectedRowId?: string | number | null;
    rowKey?: keyof T | ((row: T) => string | number);
    tableId?: string;
    enableColumnReorder?: boolean;
    enableColumnResizing?: boolean;
    enableGrouping?: boolean;
    enableColumnVisibility?: boolean;
    enableKeyboardShortcuts?: boolean;
    enableSearch?: boolean;
    enablePagination?: boolean;
    enableExport?: boolean;
    exportFileName?: string;
    groupingZoneText?: string;
    onGroupChange?: (groupedColumns: string[]) => void;
    onVisibilityChange?: (visibleColumns: Record<string, boolean>) => void;
    onRowEdit?: (row: T) => void;
    onRowDelete?: (row: T) => void;
    onNew?: () => void;
    newButtonLabel?: string;
    toolbarExtra?: ReactNode;
    pagination?: DataTablePagination;
    defaultPageSize?: number;
    pageSizeOptions?: number[];
    locale?: string;
    labels?: Partial<DataTableLabels>;
    emptyMessage?: string;
    className?: string;
    maxHeight?: string;
}
//# sourceMappingURL=types.d.ts.map