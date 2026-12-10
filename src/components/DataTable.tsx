import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronDown,
    ChevronRight,
    Download,
    Search,
    Plus,
    X,
} from 'lucide-react';
import {
    DndContext,
    rectIntersection,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    horizontalListSortingStrategy,
} from '@dnd-kit/sortable';

import { FilterDropdown } from './FilterDropdown';
import { AdvancedFilterModal } from './AdvancedFilterModal';
import { SortableHeaderCell } from './SortableHeaderCell';
import { ColumnResizer } from './ColumnResizer';
import TableContextMenu from './TableContextMenu';
import { ColumnSelectorPanel } from './ColumnSelectorPanel';
import { ColumnVisibilityMenu } from './ColumnVisibilityMenu';
import { GroupingZone } from './GroupingZone';
import { TableActions } from './TableActions';
import { useGroupedRows } from '../hooks/useGroupedRows';
import { DEFAULT_LABELS } from '../constants/defaultLabels';
import {
    getStorageKey,
    readStorage,
    readStorageJson,
    writeStorage,
    writeStorageJson,
    clearTableStorage,
} from '../utils/storage';
import {
    getColumnId,
    getRowId,
    getRawAccessorValue,
    getCellFilterValue,
    getCellSortValue,
    formatCellString,
    escapeRegExp,
    evaluateAdvancedFilter,
    compareCellValues,
    formatDateDisplay,
    formatNumberDisplay,
    exportRowsToCsv,
} from '../utils/valueUtils';
import type {
    Column,
    DataTableProps,
    AdvancedFilterState,
    GroupedRow,
    SortConfig,
} from '../types';

export function DataTable<T extends Record<string, any> = Record<string, any>>({
    data,
    columns: rawColumns,
    isLoading = false,
    onRowClick,
    onRowDoubleClick,
    selectedRowId,
    rowKey,
    tableId,
    enableColumnReorder = true,
    enableColumnResizing = true,
    enableGrouping = true,
    enableColumnVisibility = true,
    enableKeyboardShortcuts = true,
    enableSearch = true,
    enablePagination = true,
    enableExport = false,
    exportFileName = 'export.csv',
    groupingZoneText,
    onGroupChange,
    onVisibilityChange,
    onRowEdit,
    onRowDelete,
    onNew,
    newButtonLabel,
    toolbarExtra,
    pagination,
    defaultPageSize = 50,
    pageSizeOptions = [50, 100, 200, 500],
    locale = 'tr-TR',
    labels: customLabels,
    emptyMessage,
    className = '',
    maxHeight = 'calc(100vh - 280px)',
}: DataTableProps<T>) {
    const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...customLabels }), [customLabels]);

    // --- Initialization: Ensure IDs exist ---
    const columns = useMemo(() => {
        const processedCols: (Column<T> & { id: string })[] = rawColumns.map((col, index) => ({
            ...col,
            id: getColumnId(col, index),
        }));

        if (onRowEdit || onRowDelete) {
            processedCols.push({
                header: labels.actionsHeader,
                id: 'actions',
                accessor: 'id' as any,
                minWidth: 90,
                width: 100,
                className: 'text-center',
                sortable: false,
                filterable: false,
                resizable: false,
                draggable: false,
                groupable: false,
                render: (row: T) => (
                    <TableActions
                        onEdit={onRowEdit ? () => onRowEdit(row) : undefined}
                        onDelete={onRowDelete ? () => onRowDelete(row) : undefined}
                        editLabel={labels.editAction}
                        deleteLabel={labels.deleteAction}
                    />
                ),
            });
        }

        return processedCols;
    }, [rawColumns, onRowEdit, onRowDelete, labels.actionsHeader, labels.editAction, labels.deleteAction]);

    const defaultHiddenColumns = useMemo(
        () => columns.filter((c) => c.isVisible === false).map((c) => c.id),
        [columns]
    );

    // --- State ---
    const [globalSearch, setGlobalSearch] = useState(pagination?.searchTerm || '');
    const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
    const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>(pagination?.filters || {});
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(pagination?.sort || null);
    const [advancedFilters, setAdvancedFilters] = useState<Record<string, AdvancedFilterState>>({});
    const [activeAdvancedFilterColumnId, setActiveAdvancedFilterColumnId] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState(pagination?.currentPage || 1);
    const [pageSize, setPageSize] = useState<number>(() => {
        const saved = readStorage(getStorageKey(tableId, 'page_size'));
        if (saved) {
            const parsed = parseInt(saved, 10);
            if (!isNaN(parsed) && parsed > 0 && parsed <= 2000) return parsed;
        }
        return defaultPageSize;
    });

    const [columnOrder, setColumnOrder] = useState<string[]>(() => {
        const savedOrder = readStorageJson<string[]>(getStorageKey(tableId, 'column_order'));
        const currentIds = columns.map((c) => c.id);
        if (Array.isArray(savedOrder) && savedOrder.length > 0) {
            const validSaved = savedOrder.filter((id) => currentIds.includes(id));
            const missing = currentIds.filter((id) => !validSaved.includes(id));
            return [...validSaved, ...missing];
        }
        return currentIds;
    });

    const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
        return readStorageJson<Record<string, number>>(getStorageKey(tableId, 'column_widths')) || {};
    });

    const [hiddenColumns, setHiddenColumns] = useState<string[]>(() => {
        const saved = readStorageJson<string[]>(getStorageKey(tableId, 'hidden_columns'));
        return Array.isArray(saved) ? saved : defaultHiddenColumns;
    });

    const [groupedColumns, setGroupedColumns] = useState<string[]>(() => {
        const saved = readStorageJson<string[]>(getStorageKey(tableId, 'grouped_columns'));
        return Array.isArray(saved) ? saved : [];
    });

    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
        const saved = readStorageJson<unknown>(getStorageKey(tableId, 'expanded_groups'));
        if (Array.isArray(saved)) return new Set(saved.map(String));
        if (saved && typeof saved === 'object') return new Set(Object.keys(saved));
        return new Set();
    });

    const tableContainerRef = useRef<HTMLDivElement>(null);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; columnId: string } | null>(null);
    const [showColumnSelector, setShowColumnSelector] = useState(false);
    const [columnSelectorPosition, setColumnSelectorPosition] = useState<{ x: number; y: number } | undefined>(
        undefined
    );

    // Sync external pagination props if updated by parent
    useEffect(() => {
        if (pagination?.serverSide && pagination.searchTerm !== undefined && pagination.searchTerm !== globalSearch) {
            setGlobalSearch(pagination.searchTerm);
        }
    }, [pagination?.serverSide, pagination?.searchTerm]);

    useEffect(() => {
        if (pagination?.serverSide && pagination.filters !== undefined) {
            setColumnFilters(pagination.filters);
        }
    }, [pagination?.serverSide, pagination?.filters]);

    useEffect(() => {
        if (pagination?.serverSide && pagination.sort !== undefined) {
            setSortConfig(pagination.sort);
        }
    }, [pagination?.serverSide, pagination?.sort]);

    // Server-side search debounce (skip initial mount fire)
    const didMountSearchRef = useRef(false);
    const onSearchChangeRef = useRef(pagination?.onSearchChange);
    onSearchChangeRef.current = pagination?.onSearchChange;

    useEffect(() => {
        if (!pagination?.serverSide || !onSearchChangeRef.current) return;
        if (!didMountSearchRef.current) {
            didMountSearchRef.current = true;
            return;
        }
        const handler = setTimeout(() => {
            onSearchChangeRef.current?.(globalSearch);
        }, 300);
        return () => clearTimeout(handler);
    }, [globalSearch, pagination?.serverSide]);

    // Sync columnOrder cleanly when columns change (preserve user's existing order!)
    useEffect(() => {
        const currentIds = columns.map((c) => c.id);
        setColumnOrder((prev) => {
            const filtered = prev.filter((id) => currentIds.includes(id));
            const missing = currentIds.filter((id) => !filtered.includes(id));
            const next = [...filtered, ...missing];
            if (next.length === prev.length && next.every((id, idx) => id === prev[idx])) {
                return prev;
            }
            return next;
        });
    }, [columns]);

    // Reload persisted state only if tableId actually changes after mount
    const loadedTableIdRef = useRef<string | undefined>(tableId);
    useEffect(() => {
        if (loadedTableIdRef.current === tableId) return;
        loadedTableIdRef.current = tableId;

        const savedWidths = readStorageJson<Record<string, number>>(getStorageKey(tableId, 'column_widths'));
        setColumnWidths(savedWidths || {});

        const savedOrder = readStorageJson<string[]>(getStorageKey(tableId, 'column_order'));
        const currentIds = columns.map((c) => c.id);
        if (Array.isArray(savedOrder) && savedOrder.length > 0) {
            const validSaved = savedOrder.filter((id) => currentIds.includes(id));
            const missing = currentIds.filter((id) => !validSaved.includes(id));
            setColumnOrder([...validSaved, ...missing]);
        } else {
            setColumnOrder(currentIds);
        }

        const savedHidden = readStorageJson<string[]>(getStorageKey(tableId, 'hidden_columns'));
        setHiddenColumns(Array.isArray(savedHidden) ? savedHidden : defaultHiddenColumns);

        const savedGrouping = readStorageJson<string[]>(getStorageKey(tableId, 'grouped_columns'));
        setGroupedColumns(Array.isArray(savedGrouping) ? savedGrouping : []);

        const savedExpanded = readStorageJson<unknown>(getStorageKey(tableId, 'expanded_groups'));
        if (Array.isArray(savedExpanded)) {
            setExpandedGroups(new Set(savedExpanded.map(String)));
        } else if (savedExpanded && typeof savedExpanded === 'object') {
            setExpandedGroups(new Set(Object.keys(savedExpanded)));
        } else {
            setExpandedGroups(new Set());
        }

        const savedPageSize = readStorage(getStorageKey(tableId, 'page_size'));
        if (savedPageSize) {
            const parsed = parseInt(savedPageSize, 10);
            setPageSize(!isNaN(parsed) && parsed > 0 && parsed <= 2000 ? parsed : defaultPageSize);
        } else {
            setPageSize(defaultPageSize);
        }
    }, [tableId, columns, defaultHiddenColumns, defaultPageSize]);

    // Save helpers
    const saveColumnWidths = useCallback(
        (widths: Record<string, number>) => {
            writeStorageJson(getStorageKey(tableId, 'column_widths'), widths);
        },
        [tableId]
    );

    const saveColumnOrder = useCallback(
        (nextOrder: string[]) => {
            setColumnOrder(nextOrder);
            writeStorageJson(getStorageKey(tableId, 'column_order'), nextOrder);
        },
        [tableId]
    );

    useEffect(() => {
        writeStorage(getStorageKey(tableId, 'page_size'), String(pageSize));
    }, [pageSize, tableId]);

    useEffect(() => {
        writeStorageJson(getStorageKey(tableId, 'expanded_groups'), Array.from(expandedGroups));
    }, [expandedGroups, tableId]);

    const saveHiddenColumns = useCallback(
        (hidden: string[]) => {
            setHiddenColumns(hidden);
            writeStorageJson(getStorageKey(tableId, 'hidden_columns'), hidden);

            if (onVisibilityChange) {
                const visibleMap: Record<string, boolean> = {};
                columns.forEach((c) => {
                    visibleMap[c.id] = !hidden.includes(c.id);
                });
                onVisibilityChange(visibleMap);
            }
        },
        [tableId, onVisibilityChange, columns]
    );

    const saveGroupedColumns = useCallback(
        (groups: string[]) => {
            setGroupedColumns(groups);
            setExpandedGroups(new Set());
            writeStorageJson(getStorageKey(tableId, 'grouped_columns'), groups);
            onGroupChange?.(groups);
        },
        [tableId, onGroupChange]
    );

    const handleResetLayout = useCallback(() => {
        clearTableStorage(tableId);
        setColumnWidths({});
        setColumnOrder(columns.map((c) => c.id));
        setHiddenColumns(defaultHiddenColumns);
        setGroupedColumns([]);
        setExpandedGroups(new Set());
        setPageSize(defaultPageSize);
        onGroupChange?.([]);
        if (onVisibilityChange) {
            const visibleMap: Record<string, boolean> = {};
            columns.forEach((c) => {
                visibleMap[c.id] = !defaultHiddenColumns.includes(c.id);
            });
            onVisibilityChange(visibleMap);
        }
    }, [tableId, columns, defaultHiddenColumns, defaultPageSize, onGroupChange, onVisibilityChange]);

    // DnD Sensors
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Derived Ordered & Visible Columns
    const orderedColumns = useMemo(() => {
        const colMap = new Map(columns.map((c) => [c.id, c]));
        return columnOrder.map((id) => colMap.get(id)).filter(Boolean) as (Column<T> & { id: string })[];
    }, [columnOrder, columns]);

    const visibleColumns = useMemo(() => {
        if (!enableColumnVisibility) return orderedColumns;
        return orderedColumns.filter((c) => !hiddenColumns.includes(c.id));
    }, [orderedColumns, hiddenColumns, enableColumnVisibility]);

    // Visibility & Filter Handlers
    const handleClearAllFilters = useCallback(() => {
        setGlobalSearch('');
        setColumnFilters({});
        setAdvancedFilters({});
        setActiveColumnId(null);
        if (pagination?.serverSide) {
            pagination.onSearchChange?.('');
            pagination.onFiltersChange?.({});
        }
    }, [pagination]);

    const toggleColumnVisibility = useCallback(
        (id: string) => {
            const isHidden = hiddenColumns.includes(id);
            if (isHidden) {
                saveHiddenColumns(hiddenColumns.filter((colId) => colId !== id));
            } else {
                // Prevent hiding the last visible non-actions column
                const remainingVisible = columns.filter(
                    (c) => c.id !== 'actions' && c.id !== id && !hiddenColumns.includes(c.id)
                );
                if (remainingVisible.length === 0) return;
                saveHiddenColumns([...hiddenColumns, id]);
            }
        },
        [hiddenColumns, saveHiddenColumns, columns]
    );

    const showAllColumns = useCallback(() => {
        saveHiddenColumns([]);
    }, [saveHiddenColumns]);

    const hideAllColumns = useCallback(() => {
        const dataCols = columns.filter((c) => c.id !== 'actions');
        if (dataCols.length > 0) {
            saveHiddenColumns(dataCols.slice(1).map((c) => c.id));
        }
    }, [columns, saveHiddenColumns]);

    const toggleGroup = useCallback((groupKey: string) => {
        setExpandedGroups((prev) => {
            const next = new Set(prev);
            if (next.has(groupKey)) {
                next.delete(groupKey);
            } else {
                next.add(groupKey);
            }
            return next;
        });
    }, []);

    // Reset client pagination when filters/grouping change
    useEffect(() => {
        if (!pagination?.serverSide) {
            setCurrentPage(1);
        }
    }, [globalSearch, columnFilters, advancedFilters, pageSize, groupedColumns, pagination?.serverSide]);

    // 1. Unique values per column (supports function accessors returning primitives too)
    const uniqueValuesMap = useMemo(() => {
        const map: Record<string, string[]> = {};
        if (!data) return map;

        columns.forEach((col) => {
            if (col.filterOptions) {
                map[col.id] = col.filterOptions;
                return;
            }
            if (col.id === 'actions') return;
            if (col.filterable || !!col.dataType || !!col.filterType || !!col.filterValue) {
                const values = new Set<string>();
                data.forEach((row) => {
                    values.add(formatCellString(row, col, labels));
                });
                map[col.id] = Array.from(values).sort((a, b) => a.localeCompare(b, locale));
            }
        });
        return map;
    }, [data, columns, labels, locale]);

    // 2. Client-side Filter & Sort
    const filteredAndSortedData = useMemo(() => {
        if (!data) return [];
        if (pagination?.serverSide) return data;

        const searchLower = globalSearch.toLocaleLowerCase(locale);

        const result = data.filter((row) => {
            // A. Global search (or active-column incremental search)
            if (globalSearch) {
                const matchesGlobal = columns.some((col) => {
                    if (col.id === 'actions') return false;
                    if (activeColumnId && col.id !== activeColumnId) return false;
                    const valStr = formatCellString(row, col, labels);
                    return valStr.toLocaleLowerCase(locale).includes(searchLower);
                });
                if (!matchesGlobal) return false;
            }

            // B. Column Dropdown Filters (keyed by col.id!)
            for (const [colId, selectedVals] of Object.entries(columnFilters)) {
                if (!selectedVals || selectedVals.length === 0) continue;
                const col = columns.find((c) => c.id === colId);
                if (!col) continue;
                const valStr = formatCellString(row, col, labels);
                if (!selectedVals.includes(valStr)) return false;
            }

            // C. Advanced Filters (keyed by col.id!)
            for (const [colId, filterState] of Object.entries(advancedFilters)) {
                const col = columns.find((c) => c.id === colId);
                if (!col) continue;
                const rawVal = getCellFilterValue(row, col);
                const type = (col.filterType || (col.dataType === 'boolean' ? 'text' : col.dataType) || 'text') as
                    | 'text'
                    | 'number'
                    | 'date';
                if (!evaluateAdvancedFilter(rawVal, filterState, type, locale)) {
                    return false;
                }
            }

            return true;
        });

        // D. Sorting (keyed by col.id!)
        if (sortConfig) {
            const sortCol = columns.find((c) => c.id === sortConfig.key || c.header === sortConfig.key);
            if (sortCol) {
                result.sort((a, b) => {
                    const valA = getCellSortValue(a, sortCol);
                    const valB = getCellSortValue(b, sortCol);
                    return compareCellValues(valA, valB, sortConfig.direction, sortCol.dataType, locale);
                });
            }
        }

        return result;
    }, [
        data,
        pagination?.serverSide,
        globalSearch,
        activeColumnId,
        columnFilters,
        advancedFilters,
        sortConfig,
        columns,
        labels,
        locale,
    ]);

    // 3. Grouping
    const processedData: GroupedRow<T>[] = useGroupedRows(
        filteredAndSortedData,
        columns,
        groupedColumns,
        expandedGroups,
        labels.emptyValue
    );

    // 4. Paginate
    const isServerSide = !!pagination?.serverSide;
    const totalItems = isServerSide ? pagination!.totalItems : processedData.length;
    const pageSizeVal = isServerSide ? pagination!.pageSize : pageSize;
    const activePage = isServerSide ? pagination!.currentPage : currentPage;
    const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSizeVal)));

    const startIndex = (activePage - 1) * pageSizeVal;
    const endIndex = Math.min(startIndex + pageSizeVal, totalItems);

    const currentData = useMemo(() => {
        if (!enablePagination || isServerSide) return processedData;
        return processedData.slice(startIndex, endIndex);
    }, [enablePagination, isServerSide, processedData, startIndex, endIndex]);

    // Selection & Keyboard Navigation
    const lastEnterPressRef = useRef<number>(0);
    const selectedRowIndexRef = useRef<number>(-1);

    useEffect(() => {
        if (selectedRowId !== undefined && selectedRowId !== null) {
            const index = currentData.findIndex(
                (row, idx) => row.data && getRowId(row.data, idx, rowKey) === selectedRowId
            );
            if (index !== -1) {
                selectedRowIndexRef.current = index;
            }
        }
    }, [selectedRowId, currentData, rowKey]);

    useEffect(() => {
        if (selectedRowId !== undefined && selectedRowId !== null && currentData.length > 0 && onRowClick) {
            const exists = currentData.some(
                (row, idx) => row.data && getRowId(row.data, idx, rowKey) === selectedRowId
            );
            if (!exists) {
                let targetIndex = selectedRowIndexRef.current;
                if (targetIndex >= currentData.length) {
                    targetIndex = currentData.length - 1;
                }
                if (targetIndex >= 0) {
                    const rowToSelect = currentData[targetIndex];
                    if (rowToSelect.type !== 'group' && rowToSelect.data) {
                        onRowClick(rowToSelect.data);
                    } else {
                        const firstData = currentData.find((r) => r.type !== 'group' && r.data);
                        if (firstData?.data) onRowClick(firstData.data);
                    }
                }
            }
        }
    }, [currentData, selectedRowId, onRowClick, rowKey]);

    useEffect(() => {
        if (selectedRowId !== undefined && selectedRowId !== null && tableContainerRef.current) {
            const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(String(selectedRowId)) : String(selectedRowId);
            const selectedRowElement = tableContainerRef.current.querySelector(`tr[data-row-id="${escapedId}"]`);
            if (selectedRowElement) {
                selectedRowElement.scrollIntoView({
                    block: 'nearest',
                    behavior: 'auto',
                });
            }
        }
    }, [selectedRowId]);

    useEffect(() => {
        if (!enableKeyboardShortcuts) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            const isInput = !!target?.matches('input, textarea, select, [contenteditable="true"]');
            const hasModalOpen =
                !!activeAdvancedFilterColumnId ||
                showColumnSelector ||
                (typeof document !== 'undefined' && !!document.querySelector('[role="dialog"]'));

            if (hasModalOpen) return;

            if (event.key === 'Insert' && onNew && !isInput) {
                event.preventDefault();
                onNew();
                return;
            }

            if (isInput) return;

            if (event.ctrlKey && event.key === 'Delete' && selectedRowId !== undefined && selectedRowId !== null && onRowDelete) {
                event.preventDefault();
                const rowToDelete = data?.find((item, idx) => getRowId(item, idx, rowKey) === selectedRowId);
                if (rowToDelete) onRowDelete(rowToDelete);
            } else if (event.key === 'ArrowDown' && onRowClick) {
                event.preventDefault();
                const dataRows = currentData.filter((row) => row.type !== 'group' && row.data);
                if (dataRows.length === 0) return;

                const currentIndex = dataRows.findIndex(
                    (row, idx) => getRowId(row.data!, idx, rowKey) === selectedRowId
                );
                if (currentIndex === -1) {
                    onRowClick(dataRows[0].data!);
                } else if (currentIndex < dataRows.length - 1) {
                    onRowClick(dataRows[currentIndex + 1].data!);
                }
            } else if (event.key === 'ArrowUp' && onRowClick) {
                event.preventDefault();
                const dataRows = currentData.filter((row) => row.type !== 'group' && row.data);
                if (dataRows.length === 0) return;

                const currentIndex = dataRows.findIndex(
                    (row, idx) => getRowId(row.data!, idx, rowKey) === selectedRowId
                );
                if (currentIndex === -1) {
                    onRowClick(dataRows[dataRows.length - 1].data!);
                } else if (currentIndex > 0) {
                    onRowClick(dataRows[currentIndex - 1].data!);
                }
            } else if (event.key === 'Enter' && selectedRowId !== undefined && selectedRowId !== null && onRowEdit) {
                event.preventDefault();
                const now = Date.now();
                if (now - lastEnterPressRef.current < 300) {
                    const rowToEdit = data?.find((item, idx) => getRowId(item, idx, rowKey) === selectedRowId);
                    if (rowToEdit) onRowEdit(rowToEdit);
                    lastEnterPressRef.current = 0;
                } else {
                    lastEnterPressRef.current = now;
                }
            } else if (
                selectedRowId !== undefined &&
                selectedRowId !== null &&
                event.key.length === 1 &&
                !event.ctrlKey &&
                !event.altKey &&
                !event.metaKey
            ) {
                setGlobalSearch((prev) => prev + event.key);
            } else if (selectedRowId !== undefined && selectedRowId !== null && event.key === 'Backspace') {
                setGlobalSearch((prev) => (prev ? prev.slice(0, -1) : prev));
            } else if (selectedRowId !== undefined && selectedRowId !== null && event.key === 'Escape') {
                setGlobalSearch('');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        enableKeyboardShortcuts,
        activeAdvancedFilterColumnId,
        showColumnSelector,
        onNew,
        onRowDelete,
        onRowEdit,
        selectedRowId,
        data,
        currentData,
        onRowClick,
        rowKey,
    ]);

    // --- Handlers ---
    const handleColumnFilterChange = (colId: string, selectedValues: string[]) => {
        const nextFilters = { ...columnFilters, [colId]: selectedValues };
        if (selectedValues.length === 0) {
            delete nextFilters[colId];
        }
        setColumnFilters(nextFilters);

        if (pagination?.serverSide && pagination.onFiltersChange) {
            pagination.onFiltersChange(nextFilters);
        }
    };

    const handleSort = (colId: string) => {
        setSortConfig((current) => {
            let next: SortConfig | null;
            if (current?.key === colId) {
                next = current.direction === 'asc' ? { key: colId, direction: 'desc' } : null;
            } else {
                next = { key: colId, direction: 'asc' };
            }
            if (pagination?.serverSide && pagination.onSortChange) {
                pagination.onSortChange(next);
            }
            return next;
        });
    };

    const handleAdvancedFilterApply = (colId: string, filter: AdvancedFilterState) => {
        setAdvancedFilters((prev) => ({
            ...prev,
            [colId]: filter,
        }));
        setActiveAdvancedFilterColumnId(null);
    };

    const handleAdvancedFilterClear = (colId: string) => {
        setAdvancedFilters((prev) => {
            const next = { ...prev };
            delete next[colId];
            return next;
        });
        setActiveAdvancedFilterColumnId(null);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            if (isServerSide && pagination?.onPageChange) {
                pagination.onPageChange(newPage);
            } else {
                setCurrentPage(newPage);
            }
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = String(active.id);
        const overId = String(over.id);

        if (overId === 'grouping-zone') {
            const col = columns.find((c) => c.id === activeId);
            if (col?.groupable === false) return;
            if (!groupedColumns.includes(activeId)) {
                saveGroupedColumns([...groupedColumns, activeId]);
            }
            return;
        }

        if (groupedColumns.includes(activeId) && groupedColumns.includes(overId)) {
            const oldIndex = groupedColumns.indexOf(activeId);
            const newIndex = groupedColumns.indexOf(overId);
            saveGroupedColumns(arrayMove(groupedColumns, oldIndex, newIndex));
            return;
        }

        if (activeId !== overId && !groupedColumns.includes(activeId) && !groupedColumns.includes(overId)) {
            const oldIndex = columnOrder.indexOf(activeId);
            const newIndex = columnOrder.indexOf(overId);
            if (oldIndex !== -1 && newIndex !== -1) {
                saveColumnOrder(arrayMove(columnOrder, oldIndex, newIndex));
            }
        }
    };

    // Resize Handlers
    const resizingStateRef = useRef<{ colId: string; startWidth: number; minWidth: number } | null>(null);

    const handleColumnResizeStart = (colId: string) => {
        const col = columns.find((c) => c.id === colId);
        const currentWidth = columnWidths[colId] || col?.width || 150;
        const minWidth = col?.minWidth ?? 40;
        resizingStateRef.current = { colId, startWidth: currentWidth, minWidth };
    };

    const handleColumnResize = (colId: string, delta: number) => {
        if (!resizingStateRef.current || resizingStateRef.current.colId !== colId) return;
        const { startWidth, minWidth } = resizingStateRef.current;
        const newWidth = Math.max(minWidth, startWidth + delta);
        setColumnWidths((prev) => ({ ...prev, [colId]: newWidth }));
    };

    const handleColumnResizeEnd = (colId: string, delta: number) => {
        if (resizingStateRef.current && resizingStateRef.current.colId === colId) {
            const { startWidth, minWidth } = resizingStateRef.current;
            const newWidth = Math.max(minWidth, startWidth + delta);
            const nextWidths = { ...columnWidths, [colId]: newWidth };
            setColumnWidths(nextWidths);
            saveColumnWidths(nextWidths);
            resizingStateRef.current = null;
        }
    };

    const handleAutoFit = (colId: string) => {
        const col = columns.find((c) => c.id === colId);
        if (!col || !data?.length) return;

        let maxLen = col.header.length;
        data.slice(0, 20).forEach((row) => {
            const val = formatCellString(row, col, labels);
            maxLen = Math.max(maxLen, val.length);
        });

        const minWidth = col.minWidth ?? 40;
        const estimatedWidth = Math.min(420, Math.max(minWidth, maxLen * 9 + 44));
        const nextWidths = { ...columnWidths, [colId]: estimatedWidth };
        setColumnWidths(nextWidths);
        saveColumnWidths(nextWidths);
    };

    const handleHeaderContextMenu = (e: React.MouseEvent, columnId: string) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY, columnId });
    };

    const handleRemoveGroup = (colId: string) => {
        saveGroupedColumns(groupedColumns.filter((id) => id !== colId));
    };

    const activeAdvCol = activeAdvancedFilterColumnId
        ? columns.find((c) => c.id === activeAdvancedFilterColumnId)
        : undefined;

    const contextCol = contextMenu ? columns.find((c) => c.id === contextMenu.columnId) : undefined;

    const paginationSummary = useMemo(() => {
        if (totalItems === 0) return labels.noRecords;
        if (!enablePagination || pageSizeVal >= totalItems) {
            return labels.showingAll.replace('{total}', String(totalItems));
        }
        return labels.showingRange
            .replace('{total}', String(totalItems))
            .replace('{start}', String(startIndex + 1))
            .replace('{end}', String(endIndex));
    }, [totalItems, enablePagination, pageSizeVal, startIndex, endIndex, labels]);

    return (
        <DndContext sensors={sensors} collisionDetection={rectIntersection} onDragEnd={handleDragEnd}>
            <div className={`space-y-4 ${className}`}>
                {/* Grouping Zone */}
                {enableGrouping && (
                    <GroupingZone
                        groupedColumns={groupedColumns}
                        allColumns={columns}
                        onRemoveGroup={handleRemoveGroup}
                        placeholderText={groupingZoneText || labels.groupingZoneText}
                    />
                )}

                {/* Advanced Filter Modal */}
                {activeAdvCol && (
                    <AdvancedFilterModal
                        isOpen={!!activeAdvCol}
                        onClose={() => setActiveAdvancedFilterColumnId(null)}
                        onApply={(filter) => handleAdvancedFilterApply(activeAdvCol.id, filter)}
                        onClear={() => handleAdvancedFilterClear(activeAdvCol.id)}
                        currentFilter={advancedFilters[activeAdvCol.id] || null}
                        columnHeader={activeAdvCol.header}
                        columnType={
                            (activeAdvCol.filterType ||
                                (activeAdvCol.dataType === 'boolean' ? 'text' : activeAdvCol.dataType) ||
                                'text') as 'text' | 'number' | 'date'
                        }
                        labels={labels}
                    />
                )}

                {/* Top Controls Toolbar */}
                {(onNew || enableSearch || enableColumnVisibility || enableExport || toolbarExtra) && (
                    <div className="flex flex-col lg:flex-row justify-between items-center gap-4 mb-4">
                        <div className="flex items-center gap-3 w-full lg:w-auto flex-wrap">
                            {onNew && (
                                <button
                                    type="button"
                                    onClick={onNew}
                                    className="flex items-center gap-2 bg-primary text-white px-4 py-1.5 rounded-md hover:bg-primary/90 transition-all text-sm font-bold shadow-sm active:scale-95"
                                >
                                    <Plus size={16} />
                                    {newButtonLabel || labels.newButton}
                                </button>
                            )}
                            {toolbarExtra}
                        </div>

                        <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
                            {enableSearch && (
                                <div className="relative group flex-1 lg:flex-none lg:w-64">
                                    <input
                                        type="text"
                                        placeholder={labels.searchPlaceholder}
                                        value={globalSearch}
                                        onChange={(e) => setGlobalSearch(e.target.value)}
                                        className="w-full pl-9 pr-8 py-1.5 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm group-hover:bg-white"
                                    />
                                    <Search
                                        className="absolute left-3 top-2 text-gray-400 group-hover:text-primary transition-colors"
                                        size={16}
                                    />
                                    {isLoading ? (
                                        <div className="absolute right-2.5 top-2">
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                                        </div>
                                    ) : (
                                        globalSearch && (
                                            <button
                                                type="button"
                                                onClick={() => setGlobalSearch('')}
                                                className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600"
                                                title={labels.clear}
                                            >
                                                <X size={15} />
                                            </button>
                                        )
                                    )}
                                </div>
                            )}

                            {enableExport && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        exportRowsToCsv(filteredAndSortedData, visibleColumns, exportFileName, labels)
                                    }
                                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                                    title={labels.exportCsv}
                                    aria-label={labels.exportCsv}
                                >
                                    <Download size={18} />
                                </button>
                            )}

                            {enableColumnVisibility && (
                                <ColumnVisibilityMenu
                                    columns={columns}
                                    hiddenColumns={hiddenColumns}
                                    onToggleColumn={toggleColumnVisibility}
                                    onShowAll={showAllColumns}
                                    onHideAll={hideAllColumns}
                                    labels={labels}
                                />
                            )}
                        </div>
                    </div>
                )}

                <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
                    <div ref={tableContainerRef} className="overflow-x-auto overflow-y-auto" style={{ maxHeight }}>
                        <table
                            className="min-w-full divide-y divide-gray-200"
                            style={{
                                tableLayout: 'fixed',
                                width: `${Math.max(
                                    100,
                                    visibleColumns.reduce(
                                        (sum, col) => sum + (columnWidths[col.id] || col.width || 150),
                                        0
                                    )
                                )}px`,
                            }}
                        >
                            <thead className="bg-[#f8f9fa]">
                                <SortableContext
                                    items={visibleColumns.map((c) => c.id)}
                                    strategy={horizontalListSortingStrategy}
                                    disabled={!enableColumnReorder}
                                >
                                    <tr>
                                        {visibleColumns.map((col) => {
                                            const isSortable =
                                                col.sortable !== undefined ? col.sortable : !!col.dataType;
                                            const isFilterable =
                                                col.filterable !== undefined
                                                    ? col.filterable
                                                    : !!col.dataType || !!col.filterOptions;
                                            const effectiveFilterType =
                                                col.filterType || (col.dataType === 'boolean' ? 'text' : col.dataType);
                                            const width = columnWidths[col.id] || col.width || 150;
                                            const isDragDisabled =
                                                !enableColumnReorder || col.draggable === false || col.id === 'actions';

                                            return (
                                                <SortableHeaderCell
                                                    key={col.id}
                                                    id={col.id}
                                                    disabled={isDragDisabled}
                                                    className={`px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-300 last:border-r-0 select-none bg-gray-50 ${
                                                        col.hiddenMobile ? 'hidden md:table-cell' : ''
                                                    } ${col.className || ''}`}
                                                    onHeaderContextMenu={(e) => handleHeaderContextMenu(e, col.id)}
                                                    style={{
                                                        width: `${width}px`,
                                                        minWidth: `${width}px`,
                                                        maxWidth: `${width}px`,
                                                    }}
                                                >
                                                    <div className="flex items-center justify-between gap-1 group w-full">
                                                        <div
                                                            className={`flex items-center gap-1 truncate ${
                                                                isSortable ? 'cursor-pointer hover:text-gray-900' : ''
                                                            }`}
                                                            onClick={() => isSortable && handleSort(col.id)}
                                                        >
                                                            <span>{col.header}</span>
                                                            {isSortable && (
                                                                <span className="text-gray-400">
                                                                    {sortConfig?.key === col.id ? (
                                                                        sortConfig.direction === 'asc' ? (
                                                                            <ArrowUp size={14} className="text-primary" />
                                                                        ) : (
                                                                            <ArrowDown size={14} className="text-primary" />
                                                                        )
                                                                    ) : (
                                                                        <ArrowUpDown
                                                                            size={14}
                                                                            className="opacity-0 group-hover:opacity-50"
                                                                        />
                                                                    )}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {(isFilterable || effectiveFilterType) && col.id !== 'actions' && (
                                                            <FilterDropdown
                                                                columnHeader={col.header}
                                                                uniqueValues={uniqueValuesMap[col.id] || []}
                                                                selectedValues={columnFilters[col.id] || []}
                                                                onFilterChange={(values) =>
                                                                    handleColumnFilterChange(col.id, values)
                                                                }
                                                                onOpenAdvancedFilter={
                                                                    effectiveFilterType
                                                                        ? () => setActiveAdvancedFilterColumnId(col.id)
                                                                        : undefined
                                                                }
                                                                hasAdvancedFilter={!!advancedFilters[col.id]}
                                                                labels={labels}
                                                            />
                                                        )}
                                                    </div>

                                                    {col.resizable !== false && enableColumnResizing && (
                                                        <ColumnResizer
                                                            header={col.header}
                                                            onResizeStart={() => handleColumnResizeStart(col.id)}
                                                            onResize={(delta) => handleColumnResize(col.id, delta)}
                                                            onResizeEnd={(delta) => handleColumnResizeEnd(col.id, delta)}
                                                            onDoubleClick={() => handleAutoFit(col.id)}
                                                        />
                                                    )}
                                                </SortableHeaderCell>
                                            );
                                        })}
                                    </tr>
                                </SortableContext>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentData.length > 0 ? (
                                    currentData.map((row, index) => {
                                        if (row.type === 'group') {
                                            const groupRow = row as GroupedRow<T>;
                                            const isExpanded = groupRow.groupKey
                                                ? expandedGroups.has(groupRow.groupKey)
                                                : false;

                                            return (
                                                <tr
                                                    key={groupRow.groupKey || `group-${index}`}
                                                    className="bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors"
                                                    onClick={() => groupRow.groupKey && toggleGroup(groupRow.groupKey)}
                                                >
                                                    <td
                                                        colSpan={visibleColumns.length}
                                                        className="px-3 py-2 text-sm font-medium text-gray-800 border-none bg-gray-100/50"
                                                    >
                                                        <div
                                                            className="flex items-center"
                                                            style={{ marginLeft: `${(groupRow.level || 0) * 20}px` }}
                                                        >
                                                            <span className="mr-2 text-gray-500 w-4 h-4 flex items-center justify-center">
                                                                {isExpanded ? (
                                                                    <ChevronDown size={14} />
                                                                ) : (
                                                                    <ChevronRight size={14} />
                                                                )}
                                                            </span>
                                                            <span className="font-semibold mr-2 text-primary">
                                                                {groupRow.columnName}:
                                                            </span>
                                                            <span className="font-medium mr-2">
                                                                {groupRow.groupValue}
                                                            </span>
                                                            <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
                                                                {groupRow.itemCount}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        }

                                        const item = row.data;
                                        if (!item) return null;

                                        const rowId = getRowId(item, index, rowKey);
                                        const rowLevel = row.level || 0;
                                        const isSelected =
                                            selectedRowId !== undefined &&
                                            selectedRowId !== null &&
                                            selectedRowId === rowId;

                                        return (
                                            <tr
                                                key={rowId}
                                                data-row-id={rowId}
                                                onClick={() => onRowClick?.(item)}
                                                onDoubleClick={() => onRowDoubleClick?.(item)}
                                                className={`hover:bg-blue-50/50 transition-colors ${
                                                    onRowClick || onRowDoubleClick ? 'cursor-pointer' : ''
                                                } ${
                                                    isSelected ? 'bg-blue-100 ring-1 ring-inset ring-blue-500/30' : ''
                                                }`}
                                            >
                                                {visibleColumns.map((col, colIndex) => {
                                                    const width = columnWidths[col.id] || col.width || 150;
                                                    const indent = colIndex === 0 ? rowLevel * 20 : 0;
                                                    const isActiveColumn = activeColumnId === col.id;
                                                    const shouldTruncate =
                                                        !col.disableTruncate && col.id !== 'actions';

                                                    return (
                                                        <td
                                                            key={`${rowId}-${col.id}`}
                                                            onMouseDown={() => setActiveColumnId(col.id)}
                                                            className={`px-3 py-1.5 whitespace-nowrap text-sm text-gray-700 border-r border-gray-200 last:border-r-0 ${
                                                                col.hiddenMobile ? 'hidden md:table-cell' : ''
                                                            } ${col.className || ''} ${
                                                                isActiveColumn && isSelected
                                                                    ? 'relative after:absolute after:inset-0 after:border-2 after:border-dotted after:border-slate-400 after:pointer-events-none'
                                                                    : ''
                                                            }`}
                                                            style={{
                                                                width: `${width}px`,
                                                                minWidth: `${width}px`,
                                                                maxWidth: `${width}px`,
                                                                overflow: shouldTruncate ? 'hidden' : 'visible',
                                                                textOverflow: shouldTruncate ? 'ellipsis' : 'clip',
                                                                height: '32px',
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    marginLeft: `${indent}px`,
                                                                    overflow: shouldTruncate ? 'hidden' : 'visible',
                                                                    textOverflow: shouldTruncate ? 'ellipsis' : 'clip',
                                                                }}
                                                            >
                                                                {col.render
                                                                    ? col.render(item)
                                                                    : (() => {
                                                                          const rawVal = getRawAccessorValue(item, col);

                                                                          if (
                                                                              React.isValidElement(rawVal)
                                                                          ) {
                                                                              return rawVal;
                                                                          }

                                                                          if (col.dataType === 'number') {
                                                                              const formatted = formatNumberDisplay(
                                                                                  rawVal,
                                                                                  locale
                                                                              );
                                                                              if (formatted !== null) {
                                                                                  return (
                                                                                      <span
                                                                                          title={String(rawVal)}
                                                                                          className="font-mono tabular-nums text-gray-700"
                                                                                      >
                                                                                          {formatted}
                                                                                      </span>
                                                                                  );
                                                                              }
                                                                          }

                                                                          if (col.dataType === 'date') {
                                                                              const formatted = formatDateDisplay(
                                                                                  rawVal,
                                                                                  locale
                                                                              );
                                                                              if (formatted !== null) {
                                                                                  return (
                                                                                      <span
                                                                                          title={String(rawVal)}
                                                                                          className="text-gray-700"
                                                                                      >
                                                                                          {formatted}
                                                                                      </span>
                                                                                  );
                                                                              }
                                                                          }

                                                                          if (col.dataType === 'boolean') {
                                                                              const strBool = formatCellString(
                                                                                  item,
                                                                                  col,
                                                                                  labels
                                                                              );
                                                                              return (
                                                                                  <span title={strBool}>
                                                                                      {strBool}
                                                                                  </span>
                                                                              );
                                                                          }

                                                                          const strVal =
                                                                              rawVal === null || rawVal === undefined
                                                                                  ? ''
                                                                                  : String(rawVal);

                                                                          if (
                                                                              globalSearch &&
                                                                              isActiveColumn &&
                                                                              strVal
                                                                                  .toLocaleLowerCase(locale)
                                                                                  .includes(
                                                                                      globalSearch.toLocaleLowerCase(
                                                                                          locale
                                                                                      )
                                                                                  )
                                                                          ) {
                                                                              const safePattern = escapeRegExp(
                                                                                  globalSearch
                                                                              );
                                                                              const parts = strVal.split(
                                                                                  new RegExp(`(${safePattern})`, 'gi')
                                                                              );
                                                                              return (
                                                                                  <span title={strVal}>
                                                                                      {parts.map((part, i) =>
                                                                                          part.toLocaleLowerCase(
                                                                                              locale
                                                                                          ) ===
                                                                                          globalSearch.toLocaleLowerCase(
                                                                                              locale
                                                                                          ) ? (
                                                                                              <span
                                                                                                  key={i}
                                                                                                  className="bg-yellow-300 text-black px-0.5 rounded-sm font-bold"
                                                                                              >
                                                                                                  {part}
                                                                                              </span>
                                                                                          ) : (
                                                                                              <span key={i}>{part}</span>
                                                                                          )
                                                                                      )}
                                                                                  </span>
                                                                              );
                                                                          }

                                                                          return <span title={strVal}>{strVal}</span>;
                                                                      })()}
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={visibleColumns.length}
                                            className="px-6 py-10 text-center text-gray-500"
                                        >
                                            {isLoading ? (
                                                <div className="flex flex-col items-center gap-2">
                                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                                                    <span>{labels.loading}</span>
                                                </div>
                                            ) : (
                                                emptyMessage || labels.noData
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {enablePagination && (
                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-600">
                            <div>{paginationSummary}</div>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => handlePageChange(activePage - 1)}
                                    disabled={activePage <= 1}
                                    className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                >
                                    {labels.previousPage}
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .slice(Math.max(0, activePage - 3), Math.min(totalPages, activePage + 2))
                                    .map((page) => (
                                        <button
                                            key={page}
                                            type="button"
                                            onClick={() => handlePageChange(page)}
                                            className={`px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 ${
                                                activePage === page
                                                    ? 'bg-primary text-white border-primary hover:bg-primary'
                                                    : ''
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                <button
                                    type="button"
                                    onClick={() => handlePageChange(activePage + 1)}
                                    disabled={activePage >= totalPages || totalItems === 0}
                                    className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                >
                                    {labels.nextPage}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Context Menu */}
            <TableContextMenu
                position={contextMenu}
                columnId={contextMenu?.columnId || null}
                columnLabel={contextCol?.header || null}
                sortable={contextCol ? contextCol.sortable !== false : false}
                isSorted={!!contextCol && sortConfig?.key === contextCol.id}
                sortDirection={sortConfig?.direction || null}
                onSort={(dir) => {
                    if (contextCol) {
                        const nextSort: SortConfig = { key: contextCol.id, direction: dir };
                        setSortConfig(nextSort);
                        if (pagination?.serverSide && pagination.onSortChange) {
                            pagination.onSortChange(nextSort);
                        }
                    }
                }}
                onResetSort={() => {
                    setSortConfig(null);
                    if (pagination?.serverSide && pagination.onSortChange) {
                        pagination.onSortChange(null);
                    }
                }}
                onHide={() => contextMenu && toggleColumnVisibility(contextMenu.columnId)}
                onOpenColumnSelector={() => {
                    if (contextMenu) {
                        setColumnSelectorPosition({ x: contextMenu.x, y: contextMenu.y });
                        setShowColumnSelector(true);
                    }
                }}
                onClose={() => setContextMenu(null)}
                enableColumnVisibility={enableColumnVisibility}
                pageSize={pageSizeVal}
                pageSizeOptions={pageSizeOptions}
                onPageSizeChange={(newSize) => {
                    if (pagination?.serverSide && pagination.onPageSizeChange) {
                        pagination.onPageSizeChange(newSize);
                    }
                    setPageSize(newSize);
                }}
                onClearFilters={handleClearAllFilters}
                onResetLayout={tableId ? handleResetLayout : undefined}
                labels={labels}
            />

            {/* Column Selector Panel */}
            {enableColumnVisibility && (
                <ColumnSelectorPanel
                    isOpen={showColumnSelector}
                    onClose={() => setShowColumnSelector(false)}
                    columns={columns}
                    hiddenColumns={hiddenColumns}
                    onToggleColumn={toggleColumnVisibility}
                    onShowAll={showAllColumns}
                    onHideAll={hideAllColumns}
                    columnOrder={columnOrder}
                    onColumnOrderChange={saveColumnOrder}
                    position={columnSelectorPosition}
                    locale={locale}
                    labels={labels}
                />
            )}
        </DndContext>
    );
}
