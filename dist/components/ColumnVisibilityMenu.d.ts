import type { Column, DataTableLabels } from '../types';
export interface ColumnVisibilityMenuProps<T> {
    columns: Column<T>[];
    hiddenColumns: string[];
    onToggleColumn: (id: string) => void;
    onShowAll: () => void;
    onHideAll: () => void;
    labels?: Partial<DataTableLabels>;
}
export declare function ColumnVisibilityMenu<T>({ columns, hiddenColumns, onToggleColumn, onShowAll, onHideAll, labels: customLabels, }: ColumnVisibilityMenuProps<T>): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=ColumnVisibilityMenu.d.ts.map