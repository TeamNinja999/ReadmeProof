const test = require('node:test');
const assert = require('node:assert/strict');
const check = require('./check');
test('headings, repeated slugs and broken anchors', () => {
  const {issues} = check('# A B\n# A B\n[a](#a-b) [b](#a-b-1) [c](#missing)');
  assert.deepEqual(issues.map(i=>i.line), [3]);
});
test('case, missing images, HTML and encoded filenames', () => {
  const {issues} = check('![x](x.png)\n<img src="logo.svg" alt="">\n[a](file%20name)',
    p => ({'logo.svg':'Logo.svg','file name':'file name'})[p]);
  assert.deepEqual(issues.map(i=>i.line), [1,2]);
  assert.match(issues[1].message, /Logo/);
});
test('ignore examples and skip remote or parent paths', () => {
  const r = check('~~~\n[x]()\n~~~\n`[x]()` [a](../x) [b](https://example.org)', () => assert.fail());
  assert.equal(r.skipped, 2);
  assert.equal(r.issues.length, 0);
});
test('warnings and empty destinations', () => {
  const r = check('![](a.png) YOUR_USERNAME [x]()');
  assert.deepEqual(r.issues.map(i=>i.warning), [true,true,false]);
});
