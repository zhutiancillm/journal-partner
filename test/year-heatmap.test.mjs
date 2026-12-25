import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = fileURLToPath(new URL('../', import.meta.url));

test('year heatmap aligns weekdays, month starts and square cells across widths', {
  skip: !existsSync(chrome) && 'Set CHROME_BIN to run the browser layout regression',
}, async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'jp-heatmap-'));
  try {
    await writeFile(path.join(directory, 'obsidian.js'), `
      export { default as moment } from 'moment';
      export const setIcon = () => {};
    `);
    await build({
      stdin: {
        contents: `export { renderYearHeatmap } from './src/stats-charts';
          export { setLanguage, heatmapWeekdayLabel } from './src/i18n';
          export { default as moment } from 'moment';`,
        resolveDir: root,
      },
      alias: { obsidian: path.join(directory, 'obsidian.js') },
      nodePaths: [path.join(root, 'node_modules')],
      outfile: path.join(directory, 'chart.js'), bundle: true, globalName: 'chart',
    });
    const css = await readFile(path.join(root, 'styles.css'), 'utf8');
    const fixture = path.join(directory, 'fixture.html');
    await writeFile(fixture, `<!doctype html><meta charset="utf-8"><style>
      ${css}
      body { font-family: sans-serif; --jp-stats-accent: purple; }
    </style><script src="chart.js"></script><body><output></output><script>
      HTMLElement.prototype.createDiv = function({ cls, text }) {
        const child = document.createElement('div');
        child.className = cls;
        child.textContent = text || '';
        this.append(child);
        return child;
      };
      HTMLElement.prototype.addClass = function(cls) { this.classList.add(cls); };
      HTMLElement.prototype.setAttr = HTMLElement.prototype.setAttribute;
      const results = [];
      for (const [lang, year, width] of [['zh', 2026, 662], ['en', 2012, 320], ['zh', 2024, 1080]]) {
        chart.setLanguage(lang);
        const host = document.body.createDiv({ cls: 'host' });
        host.style.width = width + 'px';
        const today = chart.moment([year, 11, 21]);
        const wrap = chart.renderYearHeatmap(host, { year, today, dailyMap: new Map() }, () => {});
        const all = cls => [...wrap.querySelectorAll('.jp-stats-' + cls)];
        const cells = all('cell'), labels = all('daylabel'), months = all('monthlabel');
        const rect = el => el.getBoundingClientRect();
        const gap = (a, b) => rect(b).top - rect(a).bottom;
        const monday = cells.findIndex(cell => cell.style.gridRow === '2');
        const week = cells.slice(monday, monday + 7);
        const xGap = rect(cells[monday + 7]).left - rect(week[0]).right;
        results.push({
          labels: labels.map(el => el.textContent),
          sunday: chart.heatmapWeekdayLabel(6),
          rows: labels.map(el => el.style.gridRow),
          todayRow: wrap.querySelector('.is-today').style.gridRow,
          count: cells.length,
          months: months.length,
          aligned: months.every((el, month) => {
            const first = chart.moment([year, month, 1]).dayOfYear() - 1;
            return rect(el).left === rect(cells[first]).left;
          }),
          uniform: week.slice(1).every((cell, i) => Math.abs(gap(week[i], cell) - xGap) < 0.05),
          scroll: wrap.scrollWidth > wrap.clientWidth,
        });
      }
      document.querySelector('output').textContent = JSON.stringify(results);
    </script>`);
    const { stdout } = await promisify(execFile)(chrome, [
      '--headless', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${path.join(directory, 'profile')}`, '--dump-dom', pathToFileURL(fixture).href,
    ], { timeout: 30000, maxBuffer: 2 * 1024 * 1024 });
    const results = JSON.parse(stdout.match(/<output>([^<]+)<\/output>/)[1]);
    for (const [i, result] of results.entries()) {
      assert.deepEqual(result.labels, i === 1 ? ['Mon', 'Wed', 'Fri'] : ['一', '三', '五']);
      assert.equal(result.sunday, i === 1 ? 'Sun' : '日');
      assert.deepEqual(result.rows, ['2', '4', '6']);
      assert.equal(result.todayRow, ['2', '6', '7'][i]);
      assert.equal(result.count, i === 0 ? 365 : 366);
      assert.equal(result.months, 12);
      assert.ok(result.aligned);
      assert.ok(result.uniform);
      assert.equal(result.scroll, i === 1);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
