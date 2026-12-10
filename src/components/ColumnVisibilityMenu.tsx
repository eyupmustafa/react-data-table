import { useState, useEffect, useRef, useMemo } from 'react';
import { Settings, Check, Search } from 'lucide-react';
import type { Column, DataTableLabels } from '../types';
import { DEFAULT_LABELS } from '../constants/defaultLabels';

export interface ColumnVisibilityMenuProps<T> {
    columns: Column<T>[];
    hiddenColumns: string[];
    onToggleColumn: (id: string) => void;
    onShowAll: () => void;
    onHideAll: () => void;
    labels?: Partial<DataTableLabels>;
}

export function ColumnVisibilityMenu<T>({
    columns,
    hiddenColumns,
    onToggleColumn,
    onShowAll,
    onHideAll,
    labels: customLabels,
}: ColumnVisibilityMenuProps<T>) {
    const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...customLabels }), [customLabels]);
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredColumns = columns.filter(
        (col) => col.id !== 'actions' && col.header.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                title={labels.columnSelector}
                aria-label={labels.columnSelector}
            >
                <Settings size={18} />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 flex flex-col max-h-[400px]">
                    <div className="p-3 border-b border-gray-200">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder={labels.columnSelectorSearchPlaceholder}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-primary/50 outline-none"
                            />
                            <Search className="absolute left-2.5 top-2 text-gray-400" size={14} />
                        </div>
                    </div>

                    <div className="flex gap-2 p-2 border-b border-gray-200 bg-gray-50">
                        <button
                            type="button"
                            onClick={onShowAll}
                            className="flex-1 text-xs px-2 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700"
                        >
                            {labels.showAllColumns}
                        </button>
                        <button
                            type="button"
                            onClick={onHideAll}
                            className="flex-1 text-xs px-2 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700"
                        >
                            {labels.hideAllColumns}
                        </button>
                    </div>

                    <div className="overflow-y-auto flex-1 p-2 space-y-1">
                        {filteredColumns.map((col) => {
                            const isVisible = !hiddenColumns.includes(col.id as string);

                            return (
                                <label
                                    key={col.id}
                                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded cursor-pointer select-none"
                                >
                                    <div
                                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                            isVisible
                                                ? 'bg-primary border-primary text-white'
                                                : 'border-gray-300 bg-white'
                                        }`}
                                    >
                                        {isVisible && <Check size={12} />}
                                    </div>
                                    <input
                                        type="checkbox"
                                        className="hidden"
                                        checked={isVisible}
                                        onChange={() => onToggleColumn(col.id as string)}
                                    />
                                    <span className="text-sm text-gray-700 truncate">{col.header}</span>
                                </label>
                            );
                        })}
                        {filteredColumns.length === 0 && (
                            <div className="p-4 text-center text-sm text-gray-500">{labels.noFilterResults}</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
