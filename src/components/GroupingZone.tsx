import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { X } from 'lucide-react';
import type { Column } from '../types';

export interface GroupingZoneProps {
    groupedColumns: string[];
    allColumns: Column<any>[];
    onRemoveGroup: (colId: string) => void;
    placeholderText?: string;
}

export const GroupingZone: React.FC<GroupingZoneProps> = ({
    groupedColumns,
    allColumns,
    onRemoveGroup,
    placeholderText = 'Gruplamak için sütun başlığını buraya sürükleyin',
}) => {
    const { setNodeRef, isOver } = useDroppable({
        id: 'grouping-zone',
    });

    return (
        <div
            ref={setNodeRef}
            className={`flex flex-wrap items-center gap-2 p-3 rounded-lg border-2 border-dashed transition-colors min-h-[52px] ${
                isOver ? 'border-primary bg-primary/5' : 'border-gray-300 bg-gray-50'
            }`}
        >
            {groupedColumns.length === 0 && (
                <span className="text-sm font-medium text-gray-500 mr-2">
                    {placeholderText}
                </span>
            )}

            {groupedColumns.map((colId) => {
                const col = allColumns.find((c) => c.id === colId);
                const label = col?.header || colId;

                return (
                    <div
                        key={colId}
                        className="flex items-center bg-white border border-gray-300 shadow-sm rounded-full px-3 py-1 text-sm text-gray-700 animate-in fade-in zoom-in duration-200"
                    >
                        <span className="font-medium mr-2">{label}</span>
                        <button
                            type="button"
                            onClick={() => onRemoveGroup(colId)}
                            className="p-0.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};
