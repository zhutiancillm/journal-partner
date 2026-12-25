import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import moment from 'moment';

const today = '2026-12-20';
class TFile {
  constructor(date, empty) { this.date = date; this.empty = empty; }
}
const host = globalThis.__jpScroll = {
  Component: class {}, ItemView: class {}, Modal: class {}, TFile,
  moment: () => moment(today),
  appHasDailyNotesPluginLoaded: () => true,
  getAllDailyNotes: () => host.notes,
  getDailyNote: (date, notes) => notes[date.format('YYYY-MM-DD')] ?? null,
  getDateFromFile: file => moment(file.date),
};
const { outputFiles } = await build({
  entryPoints: [new URL('../src/capture-view.ts', import.meta.url).pathname],
  bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'silent',
  plugins: [{
    name: 'timeline-host',
    setup(build) {
      build.onResolve({ filter: /^obsidian(-daily-notes-interface)?$/ }, args => ({ path: args.path, namespace: 'host' }));
      build.onLoad({ filter: /.*/, namespace: 'host' }, () => ({ contents: 'module.exports = globalThis.__jpScroll' }));
    },
  }],
});
const { JournalCaptureView } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

function setup(dates, empty = []) {
  host.notes = Object.fromEntries([...dates, ...empty].map(d => [d, new TFile(d, empty.includes(d))]));
  const noop = () => {};
  const view = Object.assign(Object.create(JournalCaptureView.prototype), {
    containerEl: { children: [] }, days: [], searchDebounceTimer: null,
    syncReviewChrome: noop, updateTabBtnStates: noop, syncFilterUi: noop,
    inlineSearchBarEl: { hide: noop }, renderHabitBar: noop,
    timelineEl: { empty: noop, appendChild: noop, removeClass: noop },
    restoreSentinel() { this.end = false; },
    markEndOfTimeline() { this.end = true; },
    intersectionObs: { observe() { view.observed = true; }, unobserve: noop },
    async buildDaySection(date, allowEmpty, file) {
      if (!allowEmpty && (!file || file.empty)) return null;
      return { date: date.format('YYYY-MM-DD'), scope: { unload: noop } };
    },
  });
  return view;
}

test('daily timeline crosses sparse years, skips empty notes and excludes future dates', async () => {
  const empty = Array.from({ length: 65 }, (_, i) => moment('2025-01-01').add(i, 'days').format('YYYY-MM-DD'));
  const view = setup(['2022-01-19', '2026-08-20', today, '2027-01-01', '2026-06-14'], empty);
  await view.fullRebuild();
  assert.deepEqual(view.days.map(d => d.date), [today, '2026-08-20', '2026-06-14', '2022-01-19']);
  assert.equal(view.end, true);
});

test('scroll pages re-arm the observer and reach the oldest day exactly once after a rebuild', async () => {
  const view = setup([]);
  await view.fullRebuild();
  assert.equal(view.end, true);
  const dates = Array.from({ length: 45 }, (_, i) => moment(today).subtract(i + 1, 'months').format('YYYY-MM-DD'));
  for (const d of dates) host.notes[d] = new TFile(d);
  await view.fullRebuild();
  assert.equal(view.end, false);
  assert.equal(view.observed, true);
  for (let i = 0; i < dates.length && !view.exhausted; i++) await view.loadMore();
  await view.loadMore();
  assert.equal(view.end, true);
  assert.deepEqual(view.days.map(d => d.date), [today, ...dates]);
});

test('leaving the timeline while a note is being read discards its rendered day', async () => {
  const view = setup(['2022-01-19']);
  const buildDay = view.buildDaySection;
  let unloaded = false;
  view.buildDaySection = async (...args) => {
    if (args[1]) return buildDay(...args);
    view.disposeDays();
    view.timelineMode = 'date';
    return { scope: { unload() { unloaded = true; } } };
  };
  await view.fullRebuild();
  assert.equal(unloaded, true);
  assert.deepEqual(view.days, []);
  assert.equal(view.end, false);
});
