import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Filter, Search, ChevronRight } from 'lucide-react';
import type { DataTableLabels } from '../types';
import { DEFAULT_LABELS } from '../constants/defaultLabels';

export interface FilterDropdownProps {
    columnHeader: string;
    uniqueValues: string[];
    selectedValues: string[];
    onFilterChange: (values: string[]) => void;
    onOpenAdvancedFilter?: () => void;
    hasAdvancedFilter?: boolean;
    labels?: Partial<DataTableLabels>;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
    columnHeader,
    uniqueValues,
    selectedValues,
    onFilterChange,
    onOpenAdvancedFilter,
    hasAdvancedFilter = false,
    labels: customLabels,
}) => {
    const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...customLabels }), [customLabels]);
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [tempSelected, setTempSelected] = useState<string[]>([]);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

    const updatePosition = useCallback(() => {
        if (triggerRef.current && typeof window !== 'undefined') {
            const rect = triggerRef.current.getBoundingClientRect();
            const width = 260;
            const left = Math.max(10, Math.min(rect.right - width, window.innerWidth - width - 10));
            const maxAvailableBelow = window.innerHeight - rect.bottom - 16;
            const top = maxAvailableBelow < 220 && rect.top > 280
                ? Math.max(10, rect.top - Math.min(400, rect.top - 16))
                : rect.bottom + 8;

            setDropdownStyle({
                position: 'fixed',
                top: `${top}px`,
                left: `${left}px`,
                width: `${width}px`,
                zIndex: 99999,
            });
        }
    }, []);

    const toggleDropdown = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isOpen) {
            updatePosition();
            setTempSelected(selectedValues);
            setSearchTerm('');
        }
        setIsOpen(!isOpen);
    };

    useEffect(() => {
        if (!isOpen) return;

        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
        const timer = setTimeout(updatePosition, 0);

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        window.addEventListener('keydown', handleEsc);

        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('keydown', handleEsc);
            clearTimeout(timer);
        };
    }, [isOpen, updatePosition]);

    const filteredValues = useMemo(() => {
        if (!searchTerm) return uniqueValues;
        const needle = searchTerm.toLowerCase();
        return uniqueValues.filter((v) => String(v).toLowerCase().includes(needle));
    }, [uniqueValues, searchTerm]);

    const toggleValue = (val: string) => {
        setTempSelected((prev) =>
            prev.includes(val) ? prev.filter((p) => p !== val) : [...prev, val]
        );
    };

    const toggleAll = (shouldSelect: boolean) => {
        if (shouldSelect) {
            const visibleAndSelected = new Set([...tempSelected, ...filteredValues.map((v) => String(v))]);
            setTempSelected(Array.from(visibleAndSelected));
        } else {
            const visibleStrings = filteredValues.map((v) => String(v));
            setTempSelected((prev) => prev.filter((p) => !visibleStrings.includes(p)));
        }
    };

    const isAllVisibleSelected =
        filteredValues.length > 0 && filteredValues.every((v) => tempSelected.includes(String(v)));

    const handleApply = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onFilterChange(tempSelected);
        setIsOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setTempSelected([]);
    };

    const isFilterActive = selectedValues.length > 0 || hasAdvancedFilter;

    return (
        <div className="inline-block" onClick={(e) => e.stopPropagation()}>
            <button
                ref={triggerRef}
                type="button"
                onClick={toggleDropdown}
                onPointerDown={(e) => e.stopPropagation()}
                className={`transition-colors p-1 rounded-md hover:bg-slate-100 ${
                    isFilterActive ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-600'
                }`}
                title={labels.filterTooltip}
            >
                <Filter size={14} className={isFilterActive ? 'fill-current' : ''} />
            </button>

            {isOpen &&
                typeof document !== 'undefined' &&
                createPortal(
                    <>
                        <div
                            className="fixed inset-0 z-[99998] bg-black/5"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsOpen(false);
                            }}
                        />
                        <div
                            style={dropdownStyle}
                            onPointerDown={(e) => e.stopPropagation()}
                            className="bg-white rounded-lg shadow-2xl border border-slate-200 flex flex-col max-h-[400px] animate-in fade-in zoom-in duration-150"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50 rounded-t-lg">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    {columnHeader} {labels.filterTitleSuffix}
                                </span>
                            </div>

                            {/* Search Input */}
                            <div className="p-2 border-b border-slate-100">
                                <div className="relative">
                                    <Search size={14} className="absolute left-2 top-2.5 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder={labels.filterSearchPlaceholder}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-8 pr-2 py-1.5 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Checkbox List */}
                            <div className="overflow-y-auto flex-1 p-2 custom-scrollbar">
                                <label className="flex items-center gap-2 px-2 py-2 hover:bg-slate-50 rounded-md cursor-pointer mb-1 border-b border-slate-50 group">
                                    <input
                                        type="checkbox"
                                        checked={isAllVisibleSelected}
                                        onChange={(e) => toggleAll(e.target.checked)}
                                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition-all"
                                    />
                                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">
                                        {labels.selectAll}
                                    </span>
                                </label>

                                <div className="space-y-0.5 mt-1">
                                    {filteredValues.map((val) => (
                                        <label
                                            key={String(val)}
                                            className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer group transition-colors"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={tempSelected.includes(String(val))}
                                                onChange={() => toggleValue(String(val))}
                                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-slate-600 group-hover:text-slate-900 truncate">
                                                {val === '' || val === null || val === undefined ? (
                                                    <em className="text-slate-400 italic">{labels.emptyValue}</em>
                                                ) : (
                                                    String(val)
                                                )}
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                {filteredValues.length === 0 && (
                                    <div className="text-xs text-slate-500 text-center py-6">
                                        {labels.noFilterResults}
                                    </div>
                                )}
                            </div>

                            {/* Footer Buttons */}
                            <div className="p-3 border-t border-slate-100 flex flex-col gap-2 bg-slate-50/80 rounded-b-lg">
                                {onOpenAdvancedFilter && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setIsOpen(false);
                                            onOpenAdvancedFilter();
                                        }}
                                        className={`flex items-center justify-between w-full px-3 py-1.5 text-[11px] font-bold rounded-md transition-colors group ${
                                            hasAdvancedFilter
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'text-blue-600 hover:bg-blue-50'
                                        }`}
                                    >
                                        <span>{labels.advancedFilterButton}</span>
                                        <ChevronRight
                                            size={14}
                                            className="group-hover:translate-x-0.5 transition-transform"
                                        />
                                    </button>
                                )}

                                <div className="flex justify-between w-full">
                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-all active:scale-95"
                                    >
                                        {labels.clear}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleApply}
                                        className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm shadow-blue-200 transition-all active:scale-95"
                                    >
                                        {labels.apply}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>,
                    document.body
                )}
        </div>
    );
};
