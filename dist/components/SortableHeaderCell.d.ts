import React from 'react';
export interface SortableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
    id: string;
    children: React.ReactNode;
    disabled?: boolean;
    onHeaderContextMenu?: (e: React.MouseEvent) => void;
}
export declare function SortableHeaderCell({ id, children, className, style, disabled, onHeaderContextMenu, ...props }: SortableHeaderCellProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=SortableHeaderCell.d.ts.map