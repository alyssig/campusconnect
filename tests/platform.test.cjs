const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// A small DOM fixture exercises the actual prototype handlers without a browser.
// It does not replace manual keyboard, layout, or browser compatibility checks.
function loadPlatform() {
  const nodes = new Map();
  function element() {
    const classes = new Set();
    return {
      value: '', innerHTML: '', textContent: '', style: {}, dataset: {},
      classList: {
        add: (...names) => names.forEach(name => classes.add(name)),
        remove: (...names) => names.forEach(name => classes.delete(name)),
        contains: name => classes.has(name),
        toggle(name) { if (classes.has(name)) { classes.delete(name); return false; } classes.add(name); return true; },
      },
      addEventListener() {}, appendChild() {}, setAttribute() {}, focus() {},
      querySelectorAll: () => [], querySelector: () => element(),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    };
  }
  const get = id => { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); };
  const document = {
    getElementById: get, querySelectorAll: () => [], querySelector: () => element(),
    createElement: element, addEventListener() {}, body: element(),
    documentElement: { scrollTop: 0, scrollHeight: 100, clientHeight: 100 },
  };
  const context = vm.createContext({
    document, window: { addEventListener() {} }, navigator: {}, console,
    setInterval() {}, setTimeout() {}, clearTimeout() {}, alert() {}, confirm: () => true,
  });
  vm.runInContext(readFileSync(join(__dirname, '../platform/app.js'), 'utf8'), context);
  return { get, run: script => vm.runInContext(script, context), document };
}

test('initial render produces feed, groups, events and dining content', () => {
  const app = loadPlatform();
  for (const id of ['postGrid', 'groupList', 'eventsList', 'diningGrid']) {
    assert.ok(app.get(id).innerHTML.length > 0, `${id} should render`);
  }
});

test('new post and comments render user input as text, including in search and editing', () => {
  const app = loadPlatform();
  const text = '<b>Study & coffee</b>';
  app.get('postInput').value = text;
  app.get('postTag').value = 'general';
  app.run('addPost()');
  assert.match(app.get('postGrid').innerHTML, /&lt;b&gt;Study &amp; coffee&lt;\/b&gt;/);
  assert.ok(!app.get('postGrid').innerHTML.includes(text));
  assert.equal(app.get('postInput').value, '');
  app.run("runGlobalSearch('Study & coffee')");
  assert.ok(!app.get('globalSearchResults').innerHTML.includes(text));
  app.run('startEditPost(7)');
  assert.ok(!app.get('postView-7').innerHTML.includes(text));
  app.get('commentInput-7').value = '<em>Meet at 3 & bring notes</em>';
  app.run('addComment(7)');
  assert.match(app.get('postGrid').innerHTML, /&lt;em&gt;Meet at 3 &amp; bring notes&lt;\/em&gt;/);
});

test('group names, descriptions and messages preserve literal markup characters', () => {
  const app = loadPlatform();
  app.get('newGroupName').value = 'Math < CS';
  app.get('newGroupType').value = 'Club';
  app.get('newGroupDesc').value = 'Bring <notes> & questions';
  app.run('submitCreateGroup()');
  assert.match(app.get('groupList').innerHTML, /Math &lt; CS/);
  assert.match(app.get('groupChat').innerHTML, /Bring &lt;notes&gt; &amp; questions/);
  app.get('groupChatInput').value = 'Meet by <door> & wait';
  app.run('sendGroupMessage()');
  assert.match(app.get('groupChat').innerHTML, /Meet by &lt;door&gt; &amp; wait/);
});

test('post pagination stays within bounds after repeated navigation', () => {
  const app = loadPlatform();
  app.run('pagePosts(-100)');
  assert.equal(app.get('pageArrowLeft').disabled, true);
  app.run('pagePosts(100)');
  assert.equal(app.get('pageArrowRight').disabled, true);
  assert.ok(app.get('postGrid').innerHTML.length > 0);
});
