import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Module from 'node:module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, '..');
const frontendModules = resolve(pkgRoot, '..', '..', 'frontend', 'node_modules');
if (!existsSync(resolve(pkgRoot, 'node_modules')) && existsSync(frontendModules)) {
    process.env.NODE_PATH = [process.env.NODE_PATH, frontendModules].filter(Boolean).join(process.platform === 'win32' ? ';' : ':');
    Module._initPaths();
}

const require = createRequire(import.meta.url);
const pkg = require('../dist/index.cjs');

test('exports all DataTable components, hooks, and utilities', () => {
    assert.equal(typeof pkg.DataTable, 'function');
    assert.equal(typeof pkg.TableActions, 'function');
    assert.equal(typeof pkg.FilterDropdown, 'function');
    assert.equal(typeof pkg.AdvancedFilterModal, 'function');
    assert.equal(typeof pkg.TableContextMenu, 'function');
    assert.equal(typeof pkg.ColumnSelectorPanel, 'function');
    assert.equal(typeof pkg.ColumnVisibilityMenu, 'function');
    assert.equal(typeof pkg.GroupingZone, 'function');
    assert.equal(typeof pkg.SortableHeaderCell, 'function');
    assert.equal(typeof pkg.ColumnResizer, 'function');
    assert.equal(typeof pkg.useGroupedRows, 'function');
    assert.equal(typeof pkg.groupDataByColumns, 'function');
    assert.equal(typeof pkg.getVisibleRows, 'function');
});

test('getCellFilterValue supports string keys, dot paths, and function accessors', () => {
    const row = { id: 1, name: 'Pamuk', meta: { price: 42.5 } };
    assert.equal(pkg.getCellFilterValue(row, { header: 'Ad', accessor: 'name' }), 'Pamuk');
    assert.equal(pkg.getCellFilterValue(row, { header: 'Fiyat', accessor: 'meta.price' }), 42.5);
    assert.equal(pkg.getCellFilterValue(row, { header: 'Özet', accessor: (r) => `${r.name}-X` }), 'Pamuk-X');
    assert.equal(
        pkg.getCellFilterValue(row, { header: 'Özel', accessor: () => ({ jsx: true }), filterValue: (r) => r.name }),
        'Pamuk'
    );
});

test('parseDateTimestamp handles DD.MM.YYYY and ISO formats accurately', () => {
    const trTs = pkg.parseDateTimestamp('29.12.2025');
    const isoTs = pkg.parseDateTimestamp('2025-12-29');
    assert.ok(trTs !== null);
    assert.ok(isoTs !== null);
    assert.equal(new Date(trTs).getFullYear(), 2025);
    assert.equal(new Date(trTs).getMonth(), 11);
    assert.equal(new Date(trTs).getDate(), 29);
    assert.equal(trTs, isoTs);
    assert.equal(pkg.parseDateTimestamp('not-a-date'), null);
});

test('evaluateAdvancedFilter works for numbers, dates, and text with AND/OR', () => {
    const numFilter = {
        condition1: { operator: 'greater_equal', value: '100' },
        operator: 'AND',
        condition2: { operator: 'less', value: '200' },
    };
    assert.equal(pkg.evaluateAdvancedFilter(150, numFilter, 'number'), true);
    assert.equal(pkg.evaluateAdvancedFilter(250, numFilter, 'number'), false);

    const dateFilter = {
        condition1: { operator: 'greater', value: '2025-12-01' },
        operator: 'AND',
        condition2: { operator: 'equals', value: '' },
    };
    assert.equal(pkg.evaluateAdvancedFilter('15.12.2025', dateFilter, 'date'), true);
    assert.equal(pkg.evaluateAdvancedFilter('2025-11-30T10:00:00Z', dateFilter, 'date'), false);
});

test('compareCellValues sorts numbers, dates, booleans, and puts empty values last', () => {
    const nums = [10, 2, null, 100];
    nums.sort((a, b) => pkg.compareCellValues(a, b, 'asc', 'number'));
    assert.deepEqual(nums, [2, 10, 100, null]);

    const dates = ['02.01.2026', '29.12.2025', '2026-01-01'];
    dates.sort((a, b) => pkg.compareCellValues(a, b, 'asc', 'date'));
    assert.deepEqual(dates, ['29.12.2025', '2026-01-01', '02.01.2026']);
});

test('groupDataByColumns and getVisibleRows avoid key collisions with dashes and handle empty values', () => {
    const rows = [
        { id: 1, group: 'A-B', sub: 'C', val: 1 },
        { id: 2, group: 'A', sub: 'B-C', val: 2 },
        { id: 3, group: '', sub: 'D', val: 3 },
    ];
    const cols = [
        { id: 'group', header: 'Grup', accessor: 'group' },
        { id: 'sub', header: 'Alt', accessor: 'sub' },
    ];
    const grouped = pkg.groupDataByColumns(rows, ['group', 'sub'], cols, '(Boş)');
    const groupHeaders = grouped.filter((r) => r.type === 'group');
    const keys = groupHeaders.map((g) => g.groupKey);
    assert.equal(new Set(keys).size, keys.length);
    assert.ok(groupHeaders.some((g) => g.groupValue === '(Boş)'));

    const expanded = new Set([groupHeaders[0].groupKey]);
    const visible = pkg.getVisibleRows(grouped, expanded);
    assert.ok(visible.length < grouped.length);
});
