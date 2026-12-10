import React from 'react';
import type { AdvancedFilterState, DataTableLabels } from '../types';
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
export declare const AdvancedFilterModal: React.FC<AdvancedFilterModalProps>;
//# sourceMappingURL=AdvancedFilterModal.d.ts.map