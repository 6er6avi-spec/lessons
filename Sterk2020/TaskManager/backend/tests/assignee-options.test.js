const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const htmlPath = path.join(__dirname, '../../frontend/index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const match = html.match(/function assigneeOptions\\(current\\)\\s*\\{[\\s\\S]*?\\n\\}/);
assert.ok(match, 'assigneeOptions must exist in the task form');
const assigneeOptions = vm.runInNewContext('(' + match[0] + ')');

const team = ['Андрей', 'Никита', 'Михаил', 'Артём', 'Валентин'];

test('empty assignee keeps the standard choices without selecting a person', () => {
  assert.deepEqual(Array.from(assigneeOptions('')), team);
  assert.deepEqual(Array.from(assigneeOptions(null)), team);
  assert.deepEqual(Array.from(assigneeOptions(undefined)), team);
});

test('existing team assignee remains in the standard choices', () => {
  assert.deepEqual(Array.from(assigneeOptions('Михаил')), team);
});

test('custom existing assignee is preserved as an additional choice', () => {
  assert.deepEqual(Array.from(assigneeOptions('Новый исполнитель')), [...team, 'Новый исполнитель']);
});
