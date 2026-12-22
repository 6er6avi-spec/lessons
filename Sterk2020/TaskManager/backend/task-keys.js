const PROJECT_CODES = Object.freeze({ 'ПМ': 'PM', SB: 'SB', TT: 'TT' });

function buildTaskKey(project, id) {
  const code = PROJECT_CODES[project];
  const numericId = Number(id);
  if (!code) throw new TypeError('Unsupported project for task key');
  if (!Number.isSafeInteger(numericId) || numericId < 1) {
    throw new TypeError('Task ID must be a positive safe integer');
  }
  return code + '-' + numericId;
}

module.exports = { PROJECT_CODES, buildTaskKey };
