import React from 'react';
import type { Column, DataTableLabels } from '../types';
export interface ColumnSelectorPanelProps<T> {
    isOpen: boolean;
    onClose: () => void;
    columns: Column<T>[];
    hiddenColumns: string[];
    onToggleColumn: (id: string) => void;
    onShowAll: () => void;
    onHideAll: () => void;
    columnOrder: string[];
    onColumnOrderChange: (newOrder: string[]) => void;
    anchorRef?: React.RefObject<HTMLElement | null>;
    position?: {
        x: number;
        y: number;
    };
    locale?: string;
    labels?: Partial<DataTableLabels>;
}
export declare function ColumnSelectorPanel<T>({ isOpen, onClose, columns, hiddenColumns, onToggleColumn, onShowAll, onHideAll, columnOrder, onColumnOrderChange, anchorRef, position, locale, labels: customLabels, }: ColumnSelectorPanelProps<T>): import("react/jsx-runtime").JSX.Element | null;
//# sourceMappingURL=ColumnSelectorPanel.d.ts.map