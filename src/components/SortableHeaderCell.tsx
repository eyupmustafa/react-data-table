import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

export interface SortableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
    id: string;
    children: React.ReactNode;
    disabled?: boolean;
    onHeaderContextMenu?: (e: React.MouseEvent) => void;
}

export function SortableHeaderCell({
    id,
    children,
    className,
    style,
    disabled = false,
    onHeaderContextMenu,
    ...props
}: SortableHeaderCellProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id, disabled });

    const combinedStyle: React.CSSProperties = {
        ...style,
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        position: 'sticky',
        top: 0,
        zIndex: isDragging ? 1000 : 10,
    };

    return (
        <th
            ref={setNodeRef}
            style={combinedStyle}
            className={`group relative select-none ${className || ''}`}
            onContextMenu={onHeaderContextMenu}
            {...props}
        >
            <div className="flex items-center h-full">
                {!disabled && (
                    <div
                        {...attributes}
                        {...listeners}
                        className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-50 hover:!opacity-100 transition-opacity mr-1 flex-shrink-0"
                    >
                        <GripVertical size={14} className="text-gray-400" />
                    </div>
                )}

                <div className="flex-1 min-w-0">
                    {children}
                </div>
            </div>
        </th>
    );
}
