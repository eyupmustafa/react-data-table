import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Search, X, Settings2, Eye, EyeOff } from 'lucide-react';
import type { Column, DataTableLabels } from '../types';
import { DEFAULT_LABELS } from '../constants/defaultLabels';

const SortableColumnItem: React.FC<{
    columnId: string;
    columnLabel: string;
    isVisible: boolean;
    emptyValueLabel: string;
    onToggle: (id: string) => void;
}> = ({ columnId, columnLabel, isVisible, emptyValueLabel, onToggle }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: `sel-${columnId}`,
    });

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : 'auto',
    };

    if (columnId === 'actions') return null;

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors ${
                isDragging ? 'bg-blue-50 shadow' : 'hover:bg-gray-50'
            }`}
        >
            <span
                className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 flex-shrink-0"
                {...attributes}
                {...listeners}
            >
                <GripVertical size={14} />
            </span>

            <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0 select-none">
                <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={() => onToggle(columnId)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer accent-blue-600"
                />
                <span className={`truncate ${isVisible ? 'text-gray-800 font-medium' : 'text-gray-400 line-through'}`}>
                    {columnLabel || emptyValueLabel}
                </span>
            </label>

            {isVisible ? (
                <Eye size={12} className="text-blue-500 flex-shrink-0" />
            ) : (
                <EyeOff size={12} className="text-gray-300 flex-shrink-0" />
            )}
        </div>
    );
};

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
    position?: { x: number; y: number };
    locale?: string;
    labels?: Partial<DataTableLabels>;
}

export function ColumnSelectorPanel<T>({
    isOpen,
    onClose,
    columns,
    hiddenColumns,
    onToggleColumn,
    onShowAll,
    onHideAll,
    columnOrder,
    onColumnOrderChange,
    anchorRef,
    position,
    locale = 'tr-TR',
    labels: customLabels,
}: ColumnSelectorPanelProps<T>) {
    const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...customLabels }), [customLabels]);
    const [search, setSearch] = useState('');
    const [panelPosition, setPanelPosition] = useState<{ x: number; y: number } | null>(null);
    const [isMoving, setIsMoving] = useState(false);

    const panelRef = useRef<HTMLDivElement>(null);
    const dragStartRef = useRef<{
        startX: number;
        startY: number;
        initialPanelX: number;
        initialPanelY: number;
    } | null>(null);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 3 } }));

    useEffect(() => {
        if (isOpen && position && typeof window !== 'undefined') {
            setPanelPosition({
                x: Math.max(12, Math.min(position.x, window.innerWidth - 320)),
                y: Math.max(20, Math.min(position.y, window.innerHeight - 480)),
            });
        } else if (!isOpen) {
            setPanelPosition(null);
            setIsMoving(false);
        }
    }, [isOpen, position]);

    const handleGlobalMouseMove = useCallback((e: MouseEvent) => {
        if (!dragStartRef.current) return;
        const dx = e.clientX - dragStartRef.current.startX;
        const dy = e.clientY - dragStartRef.current.startY;
        setPanelPosition({
            x: dragStartRef.current.initialPanelX + dx,
            y: dragStartRef.current.initialPanelY + dy,
        });
    }, []);

    const handleGlobalMouseUp = useCallback(() => {
        dragStartRef.current = null;
        setIsMoving(false);
        window.removeEventListener('mousemove', handleGlobalMouseMove);
        window.removeEventListener('mouseup', handleGlobalMouseUp);
        document.body.style.userSelect = '';
    }, [handleGlobalMouseMove]);

    const handleHeaderMouseDown = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input')) return;
        if (!panelPosition) return;

        e.preventDefault();
        setIsMoving(true);
        dragStartRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            initialPanelX: panelPosition.x,
            initialPanelY: panelPosition.y,
        };

        window.addEventListener('mousemove', handleGlobalMouseMove);
        window.addEventListener('mouseup', handleGlobalMouseUp);
        document.body.style.userSelect = 'none';
    };

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (isMoving) return;
            if (
                panelRef.current &&
                !panelRef.current.contains(e.target as Node) &&
                (!anchorRef?.current || !anchorRef.current.contains(e.target as Node))
            ) {
                onClose();
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('keydown', handleEsc);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleEsc);
            window.removeEventListener('mousemove', handleGlobalMouseMove);
            window.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [isOpen, onClose, anchorRef, isMoving, handleGlobalMouseMove, handleGlobalMouseUp]);

    useEffect(() => {
        if (isOpen) {
            setSearch('');
        }
    }, [isOpen]);

    const sortedColumns = useMemo(() => {
        return [...columnOrder]
            .map((id) => columns.find((c) => c.id === id))
            .filter((c): c is Column<T> => !!c);
    }, [columns, columnOrder]);

    const displayColumns = useMemo(() => {
        return sortedColumns.filter((c) => {
            if (c.id === 'actions') return false;
            if (!search) return true;
            const headerText = (c.header || '').toString().toLocaleLowerCase(locale);
            return headerText.includes(search.toLocaleLowerCase(locale));
        });
    }, [sortedColumns, search, locale]);

    const sortableIds = useMemo(() => displayColumns.map((c) => `sel-${c.id}`), [displayColumns]);

    const handleDragEnd = useCallback(
        (event: DragEndEvent) => {
            const { active, over } = event;
            if (!over || active.id === over.id) return;

            const activeId = String(active.id).replace('sel-', '');
            const overId = String(over.id).replace('sel-', '');

            const oldIdx = columnOrder.indexOf(activeId);
            const newIdx = columnOrder.indexOf(overId);
            if (oldIdx !== -1 && newIdx !== -1) {
                onColumnOrderChange(arrayMove(columnOrder, oldIdx, newIdx));
            }
        },
        [columnOrder, onColumnOrderChange]
    );

    const visibleCount = columns.filter((c) => !hiddenColumns.includes(c.id as string) && c.id !== 'actions').length;
    const totalCount = columns.filter((c) => c.id !== 'actions').length;

    if (!isOpen) return null;

    const style: React.CSSProperties = panelPosition
        ? {
              position: 'fixed',
              top: panelPosition.y,
              left: panelPosition.x,
              zIndex: 99995,
          }
        : {
              position: 'absolute',
              right: 0,
              top: '100%',
              zIndex: 99995,
          };

    const panelContent = (
        <div
            ref={panelRef}
            onMouseDown={(e) => e.stopPropagation()}
            className={`bg-white rounded-xl shadow-2xl border border-gray-200 w-[300px] flex flex-col overflow-hidden ${
                isMoving ? 'shadow-blue-200/50 scale-[1.01]' : 'animate-in fade-in zoom-in duration-200'
            } transition-transform`}
            style={{ ...style, maxHeight: '85vh' }}
        >
            {/* Header */}
            <div
                onMouseDown={handleHeaderMouseDown}
                className={`flex items-center justify-between px-3 py-2.5 border-b border-gray-100 select-none ${
                    isMoving ? 'bg-blue-50' : 'bg-gray-50'
                } ${panelPosition ? 'cursor-grab active:cursor-grabbing' : ''} transition-colors`}
            >
                <div className="flex items-center gap-2 pointer-events-none">
                    <Settings2 size={15} className={isMoving ? 'text-blue-600 animate-pulse' : 'text-blue-600'} />
                    <span className="text-xs font-bold text-gray-800 tracking-tight">{labels.columnSelector}</span>
                    <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-bold">
                        {visibleCount}/{totalCount}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors bg-white border border-transparent hover:border-gray-200 p-1 rounded-md"
                >
                    <X size={14} />
                </button>
            </div>

            <div className="overflow-y-auto custom-scrollbar flex-1 flex flex-col min-h-0 bg-white">
                <div className="p-1 flex flex-col">
                    {/* Search */}
                    <div className="px-2 py-1.5">
                        <div className="relative">
                            <Search
                                size={13}
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={labels.columnSelectorSearchPlaceholder}
                                className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-md outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 placeholder:text-gray-400"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    <X size={12} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    {!search && (
                        <div className="flex gap-2 px-2 py-1 mb-1">
                            <button
                                type="button"
                                onClick={onShowAll}
                                className="flex-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-md hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors text-gray-600"
                            >
                                {labels.showAllColumns}
                            </button>
                            <button
                                type="button"
                                onClick={onHideAll}
                                className="flex-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-md hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors text-gray-600"
                            >
                                {labels.hideAllColumns}
                            </button>
                        </div>
                    )}

                    {/* Column List */}
                    <div className="px-1 py-1">
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                            <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
                                {displayColumns.map((col) => (
                                    <SortableColumnItem
                                        key={col.id}
                                        columnId={col.id as string}
                                        columnLabel={col.header}
                                        isVisible={!hiddenColumns.includes(col.id as string)}
                                        emptyValueLabel={labels.emptyValue}
                                        onToggle={onToggleColumn}
                                    />
                                ))}
                            </SortableContext>
                        </DndContext>

                        {displayColumns.length === 0 && (
                            <div className="text-center text-gray-400 text-xs py-10 italic border border-dashed border-gray-200 rounded-lg mx-2 my-2">
                                {labels.noFilterResults}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="p-2 border-t border-gray-100 bg-gray-50 flex justify-center">
                <button
                    type="button"
                    onClick={onClose}
                    className="text-[10px] font-bold text-gray-500 hover:text-gray-700 uppercase tracking-wider"
                >
                    {labels.close}
                </button>
            </div>
        </div>
    );

    if (panelPosition && typeof document !== 'undefined') {
        return createPortal(panelContent, document.body);
    }

    return panelContent;
}
