const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTaskKey } = require('../task-keys');

test('transliterates the Cyrillic PM project prefix', () => {
  assert.equal(buildTaskKey('ПМ', 145), 'PM-145');
});

test('keeps Latin project prefixes and uses the internal ID', () => {
  assert.equal(buildTaskKey('SB', 27), 'SB-27');
  assert.equal(buildTaskKey('TT', 903), 'TT-903');
});

test('rejects unknown projects and invalid IDs', () => {
  assert.throws(() => buildTaskKey('UNKNOWN', 1), TypeError);
  assert.throws(() => buildTaskKey('ПМ', 0), TypeError);
  assert.throws(() => buildTaskKey('ПМ', 1.5), TypeError);
});
