import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeTab, filterRows } from '../src/lib/projectFilter.js';

const tabs = ['tous', 'voirie', 'habitat'];

test('the query picks a known tab, anything else shows all', () => {
  assert.equal(activeTab('?tab=voirie', tabs), 'voirie');
  assert.equal(activeTab('', tabs), 'tous');
  assert.equal(activeTab('?tab=inconnu', tabs), 'tous');
});

test('filtering keeps one year heading per visible year', () => {
  const rows = [
    { tag: 'voirie', year: '2024' },
    { tag: 'habitat', year: '2024' },
    { tag: 'habitat', year: '2023' },
    { tag: 'voirie', year: '2023' },
  ];
  assert.deepEqual(filterRows(rows, 'habitat'), [
    { visible: false, firstOfYear: false },
    { visible: true, firstOfYear: true },
    { visible: true, firstOfYear: true },
    { visible: false, firstOfYear: false },
  ]);
  assert.deepEqual(filterRows(rows, 'tous').map((row) => row.firstOfYear), [true, false, true, false]);
});
