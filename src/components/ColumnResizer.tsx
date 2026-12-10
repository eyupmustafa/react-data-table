import React from 'react';

export interface ColumnResizerProps {
    header: string;
    onResizeStart: () => void;
    onResize: (delta: number) => void;
    onResizeEnd: (delta: number) => void;
    onDoubleClick?: () => void;
    isResizing?: boolean;
}

export function ColumnResizer({ onResizeStart, onResize, onResizeEnd, onDoubleClick }: ColumnResizerProps) {
    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        onResizeStart();

        const startX = e.clientX;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const delta = moveEvent.clientX - startX;
            onResize(delta);
        };

        const handleMouseUp = (upEvent: MouseEvent) => {
            const delta = upEvent.clientX - startX;
            onResizeEnd(delta);

            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    };

    return (
        <div
            className="absolute top-0 h-full w-4 cursor-col-resize z-50 select-none touch-none flex justify-center items-center group outline-none"
            style={{ touchAction: 'none', right: '-8px' }}
            onMouseDown={handleMouseDown}
            onDoubleClick={onDoubleClick}
            onClick={(e) => e.stopPropagation()}
        >
            <div className="w-[3px] h-full rounded-full bg-primary/0 group-hover:bg-primary/50 transition-colors duration-150" />
        </div>
    );
}
