import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import moment from 'moment';

const { outputFiles } = await build({
  entryPoints: [new URL('../src/timeline-color.ts', import.meta.url).pathname],
  bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'silent',
});
const { timelineDayHue } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`);

test('the local calendar date determines the hue regardless of time and offset', () => {
  const morning = moment.parseZone('2026-12-18T00:01:00+08:00');
  const night = moment.parseZone('2026-12-18T23:59:00-07:00');
  assert.equal(timelineDayHue(morning), timelineDayHue(night));
});

function hueDistance(a, b) {
  const difference = Math.abs(a - b);
  return Math.min(difference, 360 - difference);
}

test('the seven daily colors are spread across the hue circle', () => {
  const hues = Array.from({ length: 7 }, (_, i) => timelineDayHue(moment('2026-12-14').add(i, 'day')));
  for (const [i, hue] of hues.entries()) {
    for (const other of hues.slice(i + 1)) assert.ok(hueDistance(hue, other) >= 35);
  }
});

test('neighboring dates use distinct hues across leap days, year boundaries and palette cycles', () => {
  for (const start of ['1969-12-20', '2024-02-20', '2026-12-23']) {
    const date = moment(start);
    const hues = Array.from({ length: 24 }, () => {
      const hue = timelineDayHue(date);
      date.add(1, 'day');
      return hue;
    });
    assert.equal(new Set(hues).size, 7);
    assert.deepEqual(hues.slice(0, 7), hues.slice(7, 14));
    for (let i = 1; i < hues.length; i++) {
      assert.ok(hueDistance(hues[i], hues[i - 1]) >= 100);
    }
  }
});
