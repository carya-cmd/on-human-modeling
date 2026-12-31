// Verify decisions against explicit examples and an independent decision table.
const assert = require('node:assert/strict');
const { outcome } = require('../docs/rules.js');
let cases = 0;
function check(id, state, choice) {
  const result = outcome(id, state);
  assert.equal(result.answer, choice, id + ' ' + JSON.stringify(state));
  assert.ok(result.reason && result.insight);
  cases++;
  return result;
}
for (const [delay, latest] of [8, 6, 4].entries()) {
  for (let notice = 0; notice < 10; notice++) {
    check('intervention', { notice, delay }, notice <= latest ? 0 : 1);
  }
}
for (const person of [0, 1]) {
  for (const advice of [0, 1]) check('authority', { person, advice }, person);
}
for (const contract of [0, 1]) check('evidence', { contract }, contract);
assert.deepEqual(check('association', { match: 0 }, 0).paid, [8000,4000]);
assert.deepEqual(check('association', { match: 1 }, 1).paid, [4000,8000]);
assert.equal(check('capacity', { lock: 0 }, 0).second, true);
assert.equal(check('capacity', { lock: 1 }, 1).second, false);
for (const source of [0,1,2]) check('independence', { source }, source);
assert.equal(cases, 43);
console.log('Passed all ' + cases + ' configurations across six exercises.');
