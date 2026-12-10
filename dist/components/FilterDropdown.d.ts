import React from 'react';
import type { DataTableLabels } from '../types';
export interface FilterDropdownProps {
    columnHeader: string;
    uniqueValues: string[];
    selectedValues: string[];
    onFilterChange: (values: string[]) => void;
    onOpenAdvancedFilter?: () => void;
    hasAdvancedFilter?: boolean;
    labels?: Partial<DataTableLabels>;
}
export declare const FilterDropdown: React.FC<FilterDropdownProps>;
//# sourceMappingURL=FilterDropdown.d.ts.map