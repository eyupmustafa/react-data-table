import React from 'react';
import type { Column } from '../types';
export interface GroupingZoneProps {
    groupedColumns: string[];
    allColumns: Column<any>[];
    onRemoveGroup: (colId: string) => void;
    placeholderText?: string;
}
export declare const GroupingZone: React.FC<GroupingZoneProps>;
//# sourceMappingURL=GroupingZone.d.ts.map