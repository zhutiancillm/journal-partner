import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

// Only construct the timeline controls. No vault or editor is needed.
class Menu {
  items = [];
  addSeparator() {}
  addItem(buildItem) {
    const item = {
      setTitle(title) { this.title = title; return this; },
      setIcon(icon) { this.icon = icon; return this; },
      onClick(run) { this.run = run; return this; },
    };
    buildItem(item);
    this.items.push(item);
  }
  showAtPosition(position) { host.menu = this; this.position = position; }
  showAtMouseEvent(event) { host.menu = this; this.event = event; }
}

const host = globalThis.__jpEntryActions = {
  MarkdownRenderer: { async render(app, text, bubble) { bubble.rendered = text; } },
  Menu, Platform: { isMobile: false }, Component: class {}, ItemView: class {}, Modal: class {},
  setIcon(el, icon) { el.icon = icon; },
};
const { outputFiles } = await build({
  entryPoints: [new URL('../src/capture-view.ts', import.meta.url).pathname],
  bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'silent',
  plugins: [{
    name: 'timeline-host',
    setup(build) {
      build.onResolve({ filter: /^obsidian(-daily-notes-interface)?$/ }, args => ({ path: args.path, namespace: 'host' }));
      build.onLoad({ filter: /.*/, namespace: 'host' }, () => ({ contents: 'module.exports = globalThis.__jpEntryActions' }));
    },
  }],
});
const { JournalCaptureView } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

class Element {
  children = [];
  dataset = {};
  constructor({ cls = '', attr = {} } = {}) {
    this.classes = new Set(cls.split(' '));
    this.attr = attr;
  }
  createEl(tag, options) {
    const child = new Element(options);
    this.children.push(child);
    return child;
  }
  createDiv(options) { return this.createEl('div', options); }
  createSpan(options) { return this.createEl('span', options); }
  addEventListener(name, fn) { this[name] = () => fn({ stopPropagation() {} }); }
  setAttr(name, value) { this.attr[name] = value; }
  toggleClass(cls, on) { if (on) this.classes.add(cls); else this.classes.delete(cls); }
  hasClass(cls) { return this.classes.has(cls); }
  getBoundingClientRect() { return { left: 100, bottom: 75 }; }
}

function render(mobile, text = 'Example') {
  host.Platform.isMobile = mobile;
  const view = Object.create(JournalCaptureView.prototype);
  view.plugin = { settings: { favorites: [] } };
  const day = { filePath: 'test.md' }, entry = { type: 'memo', text, lineIndex: 5 };
  const head = new Element();
  view.addEntryActions(head, day, entry);
  const buttons = head.children[0].children;
  view.containerEl = { querySelectorAll: () => buttons.filter(b => b.dataset.jpFavLine) };
  view.toggleFavorite = (targetDay, targetEntry) => {
    assert.equal(targetDay, day);
    assert.equal(targetEntry, entry);
    const settings = view.plugin.settings;
    settings.favorites = settings.favorites.length ? [] : [{ filePath: day.filePath, lineIndex: entry.lineIndex }];
    view.refreshFavoriteHearts();
  };
  return { view, day, entry, buttons };
}

test('desktop exposes a direct heart and the same actions via menu button and right-click', () => {
  const { view, day, entry, buttons } = render(false, 'Recording ![[test.m4a]]');
  assert.deepEqual(buttons.map(b => b.icon), ['heart', 'more-horizontal']);
  const [heart, more] = buttons;
  heart.click();
  assert.equal(heart.attr['aria-pressed'], 'true');
  more.click();
  assert.deepEqual(host.menu.position, { x: 100, y: 75 });
  const icons = host.menu.items.map(item => item.icon);
  assert.deepEqual(icons, ['copy', 'share-2', 'pencil', 'trash-2', 'mic-off']);
  const event = {};
  view.openEntryMenu(event, day, entry);
  assert.equal(host.menu.event, event);
  assert.deepEqual(host.menu.items.map(item => item.icon), icons);
});

test('mobile keeps a single menu button and updates the favorite indicator in place', () => {
  const { buttons } = render(true);
  assert.equal(buttons.length, 1);
  const [more] = buttons;
  assert.equal(more.attr['aria-haspopup'], 'menu');
  assert.equal(more.children[0].icon, 'heart');
  more.click();
  assert.deepEqual(host.menu.items.map(item => item.icon), ['heart', 'copy', 'share-2', 'pencil', 'trash-2']);
  host.menu.items[0].run();
  assert.ok(more.hasClass('has-favorite'));
  more.click();
  assert.equal(host.menu.items[0].icon, 'heart-off');
  host.menu.items[0].run();
  assert.ok(!more.hasClass('has-favorite'));
});

test('historical checkbox entries and notes share the same journal controls in daily, tag and search views', async () => {
  const entries = [
    { timestamp: '10:00', lineIndex: 0, type: 'memo', text: '#walk morning' },
    { timestamp: '10:01', lineIndex: 1, type: 'task', completed: false, text: '#walk noon' },
    { timestamp: '10:02', lineIndex: 2, type: 'task', completed: true, text: '#walk evening' },
  ];
  for (const query of [undefined, '', 'walk']) {
    const { view, day } = render(false);
    day.el = new Element();
    view.plugin.settings.sortOrder = 'asc';
    view.renderDayHeader = () => {};
    view.finishEntryRender = () => {};
    view.highlightKeyword = (bubble, term) => { bubble.highlight = term; };
    view.renderDayContent(day, entries, query);
    await Promise.resolve();
    assert.equal(day.el.children.length, 3);
    for (const [i, row] of day.el.children.entries()) {
      assert.deepEqual([...row.classes], ['jp-timeline-entry']);
      assert.equal(row.attr['data-tags'], 'walk');
      const [, head, bubble] = row.children;
      assert.equal(head.children.length, 2);
      assert.ok(head.children[0].hasClass('jp-timestamp'));
      assert.deepEqual(head.children[1].children.map(b => b.icon), ['heart', 'more-horizontal']);
      assert.equal(bubble.rendered, entries[i].text);
      assert.equal(bubble.highlight, query || undefined);
    }
  }
});
