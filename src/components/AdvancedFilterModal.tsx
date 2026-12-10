import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { AdvancedFilterState, FilterCondition, FilterOperator, DataTableLabels } from '../types';
import { DEFAULT_LABELS } from '../constants/defaultLabels';

export interface AdvancedFilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (filter: AdvancedFilterState) => void;
    onClear?: () => void;
    currentFilter: AdvancedFilterState | null;
    columnHeader: string;
    columnType?: 'text' | 'number' | 'date';
    labels?: Partial<DataTableLabels>;
}

export const AdvancedFilterModal: React.FC<AdvancedFilterModalProps> = ({
    isOpen,
    onClose,
    onApply,
    onClear,
    currentFilter,
    columnHeader,
    columnType = 'text',
    labels: customLabels,
}) => {
    const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...customLabels }), [customLabels]);

    const operatorOptions: { value: FilterOperator; label: string }[] = useMemo(
        () => [
            { value: 'equals', label: labels.opEquals },
            { value: 'not_equals', label: labels.opNotEquals },
            { value: 'contains', label: labels.opContains },
            { value: 'greater', label: labels.opGreater },
            { value: 'less', label: labels.opLess },
            { value: 'greater_equal', label: labels.opGreaterEqual },
            { value: 'less_equal', label: labels.opLessEqual },
        ],
        [labels]
    );

    const [condition1, setCondition1] = useState<FilterCondition>({ operator: 'equals', value: '' });
    const [logicOperator, setLogicOperator] = useState<'AND' | 'OR'>('AND');
    const [condition2, setCondition2] = useState<FilterCondition>({ operator: 'equals', value: '' });

    useEffect(() => {
        if (isOpen) {
            if (currentFilter) {
                setCondition1(currentFilter.condition1);
                setLogicOperator(currentFilter.operator);
                setCondition2(currentFilter.condition2);
            } else {
                setCondition1({ operator: 'equals', value: '' });
                setLogicOperator('AND');
                setCondition2({ operator: 'equals', value: '' });
            }
        }
    }, [isOpen, currentFilter]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || typeof document === 'undefined') return null;

    const inputType = columnType === 'date' ? 'date' : columnType === 'number' ? 'number' : 'text';
    const subtitle = labels.advancedFilterSubtitle.replace('{column}', columnHeader);

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/25 backdrop-blur-sm overflow-y-auto overflow-x-hidden p-4"
            onClick={onClose}
        >
            <div className="relative w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <div className="relative bg-white rounded-xl shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
                    {/* Header */}
                    <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-800">{labels.advancedFilterTitle}</h3>
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-6 space-y-6">
                        <div className="text-sm text-gray-600">{subtitle}</div>

                        <div className="space-y-4">
                            {/* First Condition */}
                            <div className="flex gap-3">
                                <div className="w-1/3">
                                    <select
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white"
                                        value={condition1.operator}
                                        onChange={(e) =>
                                            setCondition1({ ...condition1, operator: e.target.value as FilterOperator })
                                        }
                                    >
                                        {operatorOptions.map((op) => (
                                            <option key={op.value} value={op.value}>
                                                {op.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <input
                                        type={inputType}
                                        placeholder={labels.advancedFilterValuePlaceholder}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={condition1.value}
                                        onChange={(e) => setCondition1({ ...condition1, value: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Logic Operator Radio */}
                            <div className="flex items-center justify-center gap-6 py-2">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <div
                                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                                            logicOperator === 'AND'
                                                ? 'border-primary bg-primary'
                                                : 'border-gray-300 bg-white group-hover:border-primary/50'
                                        }`}
                                    >
                                        {logicOperator === 'AND' && <div className="w-2 h-2 bg-white rounded-full" />}
                                    </div>
                                    <input
                                        type="radio"
                                        name="logicOperator"
                                        value="AND"
                                        checked={logicOperator === 'AND'}
                                        onChange={() => setLogicOperator('AND')}
                                        className="hidden"
                                    />
                                    <span
                                        className={`text-sm font-medium transition-colors ${
                                            logicOperator === 'AND' ? 'text-primary' : 'text-gray-600'
                                        }`}
                                    >
                                        {labels.advancedFilterAnd}
                                    </span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <div
                                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                                            logicOperator === 'OR'
                                                ? 'border-primary bg-primary'
                                                : 'border-gray-300 bg-white group-hover:border-primary/50'
                                        }`}
                                    >
                                        {logicOperator === 'OR' && <div className="w-2 h-2 bg-white rounded-full" />}
                                    </div>
                                    <input
                                        type="radio"
                                        name="logicOperator"
                                        value="OR"
                                        checked={logicOperator === 'OR'}
                                        onChange={() => setLogicOperator('OR')}
                                        className="hidden"
                                    />
                                    <span
                                        className={`text-sm font-medium transition-colors ${
                                            logicOperator === 'OR' ? 'text-primary' : 'text-gray-600'
                                        }`}
                                    >
                                        {labels.advancedFilterOr}
                                    </span>
                                </label>
                            </div>

                            {/* Second Condition */}
                            <div className="flex gap-3">
                                <div className="w-1/3">
                                    <select
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white"
                                        value={condition2.operator}
                                        onChange={(e) =>
                                            setCondition2({ ...condition2, operator: e.target.value as FilterOperator })
                                        }
                                    >
                                        {operatorOptions.map((op) => (
                                            <option key={op.value} value={op.value}>
                                                {op.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1">
                                    <input
                                        type={inputType}
                                        placeholder={labels.advancedFilterValuePlaceholder}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        value={condition2.value}
                                        onChange={(e) => setCondition2({ ...condition2, value: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between items-center gap-3 px-5 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
                        <div>
                            {onClear && currentFilter && (
                                <button
                                    type="button"
                                    onClick={onClear}
                                    className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    {labels.advancedFilterClear}
                                </button>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm"
                            >
                                {labels.cancel}
                            </button>
                            <button
                                type="button"
                                onClick={() => onApply({ condition1, operator: logicOperator, condition2 })}
                                className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors ring-offset-2 focus:ring-2 focus:ring-primary"
                            >
                                {labels.advancedFilterApply}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};
