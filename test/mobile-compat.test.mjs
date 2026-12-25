import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

class Menu {
  items = [];
  separators = 0;
  addSeparator() { this.separators++; return this; }
  addItem(buildItem) {
    const item = {
      setTitle(title) { this.title = title; return this; },
      setIcon(icon) { this.icon = icon; return this; },
      onClick(run) { this.run = run; return this; },
    };
    buildItem(item);
    this.items.push(item);
    return this;
  }
}

class ItemView {
  onPaneMenu(menu, source) {
    host.superCalls.push({ menu, source });
  }
}

const host = globalThis.__jpMobileCompat = {
  Menu,
  Platform: { isMobile: false },
  Component: class {},
  ItemView,
  Modal: class {},
  Notice: class {},
  TFile: class {},
  MarkdownRenderer: {},
  MarkdownView: class {},
  moment: () => ({ format: () => '2026-12-25' }),
  requestUrl: async () => ({ status: 200, text: '' }),
  setIcon() {},
  superCalls: [],
};

const { outputFiles } = await build({
  entryPoints: [new URL('../src/capture-view.ts', import.meta.url).pathname],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent',
  plugins: [{
    name: 'mobile-compat-host',
    setup(build) {
      build.onResolve({ filter: /^obsidian(-daily-notes-interface)?$/ }, args => ({ path: args.path, namespace: 'host' }));
      build.onLoad({ filter: /.*/, namespace: 'host' }, () => ({ contents: 'module.exports = globalThis.__jpMobileCompat' }));
    },
  }],
});

const { JournalCaptureView } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

function makeView({ mobile, inSidebar = false, tab = 'capture' }) {
  host.Platform.isMobile = mobile;
  host.superCalls = [];
  const rootSplit = { kind: 'root' };
  const rightSplit = { kind: 'right' };
  const calls = { openToday: 0, rebuild: 0, stats: 0, settingsOpen: 0, settingsTab: null, detached: 0 };

  const view = Object.create(JournalCaptureView.prototype);
  view.currentTab = tab;
  view.plugin = { manifest: { id: 'journal-partner' } };
  view.app = {
    workspace: { rootSplit },
    setting: {
      open() { calls.settingsOpen++; },
      openTabById(id) { calls.settingsTab = id; },
    },
  };
  view.leaf = {
    getRoot: () => (inSidebar ? rightSplit : rootSplit),
    detach: () => { calls.detached++; },
  };
  view.openDailyNoteByDate = async () => { calls.openToday++; };
  view.fullRebuild = async () => { calls.rebuild++; };
  view.loadAllStats = async () => { calls.stats++; };
  return { view, calls };
}

test('onPaneMenu populates more-options on mobile main tab including Close tab', () => {
  const { view, calls } = makeView({ mobile: true, inSidebar: false, tab: 'capture' });
  const menu = new Menu();
  view.onPaneMenu(menu, 'more-options');

  assert.equal(host.superCalls.length, 1);
  assert.deepEqual(menu.items.map(i => i.icon), ['calendar', 'refresh-cw', 'settings', 'x']);
  assert.equal(menu.separators, 1);

  menu.items[0].run();
  menu.items[1].run();
  menu.items[2].run();
  menu.items[3].run();
  assert.equal(calls.openToday, 1);
  assert.equal(calls.rebuild, 1);
  assert.equal(calls.stats, 0);
  assert.equal(calls.settingsOpen, 1);
  assert.equal(calls.settingsTab, 'journal-partner');
  assert.equal(calls.detached, 1);
});

test('onPaneMenu omits Close tab on desktop and mobile sidebar, and refreshes stats on stats tab', () => {
  for (const opts of [{ mobile: false, inSidebar: false, tab: 'stats' }, { mobile: true, inSidebar: true, tab: 'stats' }]) {
    const { view, calls } = makeView(opts);
    const menu = new Menu();
    view.onPaneMenu(menu, 'more-options');

    assert.deepEqual(menu.items.map(i => i.icon), ['calendar', 'refresh-cw', 'settings']);
    assert.equal(menu.separators, 0);
    menu.items[1].run();
    assert.equal(calls.stats, 1);
    assert.equal(calls.rebuild, 0);
  }
});

test('onPaneMenu ignores non-more-options sources after forwarding to super', () => {
  const { view } = makeView({ mobile: true, inSidebar: false });
  const menu = new Menu();
  view.onPaneMenu(menu, 'tab-header');

  assert.equal(host.superCalls.length, 1);
  assert.equal(menu.items.length, 0);
});

test('styles.css preserves Obsidian 1.16 native mobile header and safe-area insets', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(
    css,
    /body\.is-mobile:not\(\.has-native-chrome\):not\(\.is-sidebar-web-view\)\s+\.view-content\.jp-capture-root\s*\{\s*padding-top:\s*0;\s*\}/,
  );
  assert.doesNotMatch(
    css,
    /body\.is-mobile\s+\.view-content\.jp-capture-root\s*\{\s*padding-top:\s*0;\s*\}/,
  );
  assert.match(css, /body\.is-mobile\.has-native-chrome\s+:is\(\.jp-pane-capture,\s*\.jp-pane-stats\)/);
  assert.match(css, /body\.is-mobile\.has-native-chrome\s+\.jp-scroll-top-btn/);
  assert.match(css, /\.jp-image-lightbox-toolbar\s*\{[^}]*--safe-area-inset-top/);
});
