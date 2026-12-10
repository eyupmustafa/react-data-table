import type { ContextMenuPosition, DataTableLabels } from '../types';
export interface TableContextMenuProps {
    position: ContextMenuPosition | null;
    columnId: string | null;
    columnLabel: string | null;
    sortable?: boolean;
    isSorted?: boolean;
    sortDirection?: 'asc' | 'desc' | null;
    onSort: (direction: 'asc' | 'desc') => void;
    onResetSort: () => void;
    onHide: () => void;
    onOpenColumnSelector: () => void;
    onClose: () => void;
    enableColumnVisibility?: boolean;
    pageSize?: number;
    pageSizeOptions?: number[];
    onPageSizeChange?: (size: number) => void;
    onClearFilters?: () => void;
    onResetLayout?: () => void;
    labels?: Partial<DataTableLabels>;
}
export default function TableContextMenu({ position, columnId, columnLabel, sortable, isSorted, sortDirection, onSort, onResetSort, onHide, onOpenColumnSelector, onClose, enableColumnVisibility, pageSize, pageSizeOptions, onPageSizeChange, onClearFilters, onResetLayout, labels: customLabels, }: TableContextMenuProps): import("react").ReactPortal | null;
//# sourceMappingURL=TableContextMenu.d.ts.map