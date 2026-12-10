import { useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
    ArrowDownAZ,
    ArrowUpZA,
    EyeOff,
    LayoutList,
    RotateCcw,
    FilterX,
    ListOrdered,
    RotateCw,
} from 'lucide-react';
import type { ContextMenuPosition, DataTableLabels } from '../types';
import { DEFAULT_LABELS } from '../constants/defaultLabels';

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

export default function TableContextMenu({
    position,
    columnId,
    columnLabel,
    sortable = true,
    isSorted = false,
    sortDirection = null,
    onSort,
    onResetSort,
    onHide,
    onOpenColumnSelector,
    onClose,
    enableColumnVisibility = true,
    pageSize,
    pageSizeOptions = [50, 100, 200, 500],
    onPageSizeChange,
    onClearFilters,
    onResetLayout,
    labels: customLabels,
}: TableContextMenuProps) {
    const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...customLabels }), [customLabels]);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!position) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleEsc);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [position, onClose]);

    useEffect(() => {
        if (position && menuRef.current && typeof window !== 'undefined') {
            const rect = menuRef.current.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;

            let x = position.x;
            let y = position.y;

            if (rect.right > vw) x = vw - rect.width - 8;
            if (rect.bottom > vh) y = vh - rect.height - 16;
            if (x < 0) x = 8;
            if (y < 0) y = 8;

            menuRef.current.style.left = `${x}px`;
            menuRef.current.style.top = `${y}px`;
        }
    }, [position]);

    if (!position || !columnId || typeof document === 'undefined') return null;

    return createPortal(
        <div
            ref={menuRef}
            className="fixed z-[99990] bg-white rounded-lg shadow-2xl border border-gray-200 py-1 min-w-[220px] animate-in fade-in zoom-in-95 duration-100"
            style={{
                top: position.y,
                left: position.x,
            }}
        >
            {/* Column Name Header */}
            <div className="px-3 py-2 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <span className="text-xs font-bold text-gray-800 block truncate">{columnLabel || 'Sütun'}</span>
            </div>

            {/* Sort Options */}
            {sortable && (
                <div className="py-1">
                    <button
                        type="button"
                        onClick={() => {
                            onSort('asc');
                            onClose();
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 transition-colors ${
                            isSorted && sortDirection === 'asc'
                                ? 'bg-blue-50 text-blue-700 font-semibold'
                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                    >
                        <ArrowDownAZ
                            size={15}
                            className={isSorted && sortDirection === 'asc' ? 'text-blue-500' : 'text-gray-400'}
                        />
                        {labels.sortAsc}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onSort('desc');
                            onClose();
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 transition-colors ${
                            isSorted && sortDirection === 'desc'
                                ? 'bg-blue-50 text-blue-700 font-semibold'
                                : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                    >
                        <ArrowUpZA
                            size={15}
                            className={isSorted && sortDirection === 'desc' ? 'text-blue-500' : 'text-gray-400'}
                        />
                        {labels.sortDesc}
                    </button>

                    {isSorted && (
                        <button
                            type="button"
                            onClick={() => {
                                onResetSort();
                                onClose();
                            }}
                            className="w-full text-left px-3 py-2 text-xs text-orange-600 hover:bg-orange-50 flex items-center gap-2.5 transition-colors"
                        >
                            <RotateCcw size={15} className="text-orange-400" />
                            {labels.resetSort}
                        </button>
                    )}
                </div>
            )}

            {enableColumnVisibility && (
                <>
                    {sortable && <div className="my-1 border-t border-gray-100" />}
                    <div className="py-1">
                        <button
                            type="button"
                            onClick={() => {
                                onHide();
                                onClose();
                            }}
                            className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-red-50 hover:text-red-700 flex items-center gap-2.5 transition-colors"
                        >
                            <EyeOff size={15} className="text-gray-400" />
                            {labels.hideColumn}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                onOpenColumnSelector();
                                onClose();
                            }}
                            className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2.5 transition-colors"
                        >
                            <LayoutList size={15} className="text-gray-400" />
                            {labels.columnSelector}
                        </button>
                    </div>
                </>
            )}

            {/* General Settings */}
            {(onPageSizeChange || onClearFilters || onResetLayout) && (
                <>
                    <div className="my-1 border-t border-gray-100" />
                    <div className="py-1">
                        {onPageSizeChange && (
                            <div className="px-3 py-2">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                                    <ListOrdered size={12} className="text-gray-300" /> {labels.pageSizeTitle}
                                </span>
                                <div className="grid grid-cols-4 gap-1">
                                    {pageSizeOptions.map((size) => (
                                        <button
                                            key={size}
                                            type="button"
                                            onClick={() => {
                                                onPageSizeChange(size);
                                                onClose();
                                            }}
                                            className={`py-1 text-[10px] font-bold rounded border transition-colors ${
                                                pageSize === size
                                                    ? 'bg-blue-600 border-blue-600 text-white'
                                                    : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                                            }`}
                                        >
                                            {size >= 2000 ? 'MAX' : size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {onClearFilters && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClearFilters();
                                    onClose();
                                }}
                                className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors font-medium border-t border-gray-50 mt-1"
                            >
                                <FilterX size={15} className="text-red-400" />
                                {labels.clearAllFilters}
                            </button>
                        )}

                        {onResetLayout && (
                            <button
                                type="button"
                                onClick={() => {
                                    onResetLayout();
                                    onClose();
                                }}
                                className="w-full text-left px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center gap-2.5 transition-colors font-medium"
                            >
                                <RotateCw size={15} className="text-gray-400" />
                                {labels.resetLayout}
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>,
        document.body
    );
}
