import './styles.css';

// Main component
export { DataTable } from './components/DataTable';

// Sub-components
export { TableActions } from './components/TableActions';
export type { TableActionsProps } from './components/TableActions';
export { FilterDropdown } from './components/FilterDropdown';
export type { FilterDropdownProps } from './components/FilterDropdown';
export { AdvancedFilterModal } from './components/AdvancedFilterModal';
export type { AdvancedFilterModalProps } from './components/AdvancedFilterModal';
export { default as TableContextMenu } from './components/TableContextMenu';
export type { TableContextMenuProps } from './components/TableContextMenu';
export { ColumnSelectorPanel } from './components/ColumnSelectorPanel';
export type { ColumnSelectorPanelProps } from './components/ColumnSelectorPanel';
export { ColumnVisibilityMenu } from './components/ColumnVisibilityMenu';
export type { ColumnVisibilityMenuProps } from './components/ColumnVisibilityMenu';
export { GroupingZone } from './components/GroupingZone';
export type { GroupingZoneProps } from './components/GroupingZone';
export { SortableHeaderCell } from './components/SortableHeaderCell';
export type { SortableHeaderCellProps } from './components/SortableHeaderCell';
export { ColumnResizer } from './components/ColumnResizer';
export type { ColumnResizerProps } from './components/ColumnResizer';

// Hooks & Utilities
export { useGroupedRows } from './hooks/useGroupedRows';
export { groupDataByColumns, getVisibleRows } from './utils/grouping';
export {
    getColumnId,
    getRowId,
    getCellFilterValue,
    getCellSortValue,
    formatCellString,
    parseDateTimestamp,
    formatDateDisplay,
    formatNumberDisplay,
    checkCondition,
    evaluateAdvancedFilter,
    compareCellValues,
    exportRowsToCsv,
} from './utils/valueUtils';
export { DEFAULT_LABELS, mergeLabels } from './constants/defaultLabels';

// Types
export type {
    Column,
    DataTableProps,
    DataTablePagination,
    DataTableLabels,
    TableState,
    SortDirection,
    SortConfig,
    FilterOperator,
    FilterCondition,
    AdvancedFilterState,
    FilterState,
    ContextMenuPosition,
    GroupedRow,
} from './types';
