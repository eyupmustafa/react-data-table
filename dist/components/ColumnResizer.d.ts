export interface ColumnResizerProps {
    header: string;
    onResizeStart: () => void;
    onResize: (delta: number) => void;
    onResizeEnd: (delta: number) => void;
    onDoubleClick?: () => void;
    isResizing?: boolean;
}
export declare function ColumnResizer({ onResizeStart, onResize, onResizeEnd, onDoubleClick }: ColumnResizerProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=ColumnResizer.d.ts.map