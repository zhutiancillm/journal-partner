import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

async function measureTimeline(html) {
  const directory = await mkdtemp(path.join(tmpdir(), 'jp-timeline-layout-'));
  try {
    const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
    const fixture = path.join(directory, 'fixture.html');
    await writeFile(fixture, `<!doctype html><meta charset="utf-8"><style>${css}</style>${html}`);
    const { stdout } = await promisify(execFile)(chrome, [
      '--headless', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${path.join(directory, 'profile')}`, '--dump-dom', pathToFileURL(fixture).href,
    ], { timeout: 30000, maxBuffer: 2 * 1024 * 1024 });
    const match = stdout.match(/<output id="measurements">([^<]+)<\/output>/);
    assert.ok(match, 'Browser must report layout measurements');
    return JSON.parse(match[1]);
  } finally {
    // mkdtemp creates this exact directory; never remove a user-supplied path.
    assert.ok(directory.startsWith(path.join(tmpdir(), 'jp-timeline-layout-')));
    await rm(directory, { recursive: true, force: true });
  }
}

test('rendered Markdown lists do not turn HTML formatting newlines into blank lines', {
  skip: !existsSync(chrome) && 'Set CHROME_BIN to run the browser layout regression',
}, async () => {
  // Markdown renderers emit newline text nodes between block elements. They
  // are HTML formatting, distinct from explicit Markdown hard-break <br>s.
  const markup = '<p>#log/thinking Some thoughts:</p>\n<ul>\n<li>First point about writing software.</li>\n<li>Second point that wraps onto another line with some more details to read.</li>\n<li>Third point about deciding what matters.</li>\n<li>Fourth point with a <a href="#">reference</a>.</li>\n</ul>\n';
  const measured = await measureTimeline(`<style>
    :root { --background-primary: white; --text-normal: #222; --jp-tl-dot: #7c3aed; }
    body { width: 560px; font-family: sans-serif; }
  </style><div id="actual" class="jp-timeline-bubble">${markup}</div>
  <div id="reference" class="jp-timeline-bubble" style="white-space:normal">${markup}</div>
  <div class="jp-timeline-bubble"><pre id="code">first\n  indented</pre><p id="hardbreak">one<br>two</p></div>
  <script>
    const actual = document.querySelector('#actual');
    const reference = document.querySelector('#reference');
    const gap = node => node.querySelector('li:nth-child(2)').getBoundingClientRect().top - node.querySelector('li:first-child').getBoundingClientRect().bottom;
    const result = {
      height: actual.getBoundingClientRect().height,
      normalHeight: reference.getBoundingClientRect().height,
      gap: gap(actual), normalGap: gap(reference),
      codeWhitespace: getComputedStyle(document.querySelector('#code')).whiteSpace,
      hardBreakHeight: document.querySelector('#hardbreak').getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(actual).lineHeight)
    };
    const out = document.createElement('output'); out.id = 'measurements'; out.textContent = JSON.stringify(result); document.body.append(out);
  </script>`);
  console.log('Timeline layout:', measured);
  assert.ok(measured.height <= measured.normalHeight + 1,
    `HTML newlines inflate bubble height: ${measured.height}px vs ${measured.normalHeight}px`);
  assert.ok(measured.gap <= measured.normalGap + 1, 'List rows must not gain blank lines');
  assert.ok(['pre', 'pre-wrap', 'break-spaces'].includes(measured.codeWhitespace), 'Code indentation must remain preserved');
  assert.ok(measured.hardBreakHeight >= measured.lineHeight * 1.9, 'Explicit hard breaks must remain visible');
});

test('timestamps stay vertically centered beside single-line and multiline journal text', {
  skip: !existsSync(chrome) && 'Set CHROME_BIN to run the browser layout regression',
}, async () => {
  const row = (time, favorite, text, mobile) => `<div class="jp-timeline-entry">
    <div class="jp-timeline-dot"></div>
    <div class="jp-timeline-entry-head">
      <span class="jp-timestamp">${time}</span>
      <div class="jp-entry-actions">
        ${mobile ? '' : '<button class="jp-entry-action jp-fav-icon"></button>'}
        <button class="jp-entry-action jp-entry-more${favorite ? ' has-favorite' : ''}">
          ${mobile ? '<span class="jp-entry-saved"><svg></svg></span>' : ''}
        </button>
      </div>
    </div>
    <div class="jp-timeline-bubble"><p>${text}</p></div>
  </div>`;
  const day = mobile => `<div class="jp-timeline-day">
    ${row('08:20', false, 'One line', mobile)}
  </div><div class="jp-timeline-day">
    ${row('10:30:20', true, 'First line<br>Another line', mobile)}
    ${row('21:30', false, 'Long string '.repeat(15), mobile)}
  </div>`;
  const results = await measureTimeline(`
    <style>* { box-sizing: border-box; } :root { --background-primary: white; }</style>
    <div class="jp-layout-wide jp-capture-root" style="width:700px;display:block;padding:0"><div class="jp-timeline">${day(false)}</div></div>
    <div class="is-mobile jp-timeline-theme-card" style="width:320px"><div class="jp-timeline">${day(true)}</div></div>
    <script>
      const results = Array.from(document.querySelectorAll('.jp-timeline'), timeline =>
        Array.from(timeline.querySelectorAll('.jp-timeline-entry'), row => {
          const rect = sel => row.querySelector(sel).getBoundingClientRect();
          const time = rect('.jp-timestamp'), body = rect('p'), actions = rect('.jp-entry-actions');
          const bubble = rect('.jp-timeline-bubble');
          return {
            left:body.left, gap:body.left-time.right, height:row.offsetHeight,
            actionsWidth:actions.width, actionsOffset:actions.top-bubble.top,
            marker:!!row.querySelector('.jp-entry-saved')?.getClientRects().length,
            offset:time.top+time.height/2-body.top-body.height/2,
            overflow:row.scrollWidth-row.clientWidth,
            overlaps:actions.left < body.right && actions.top < body.bottom - 1
          };
        }));
      const out = document.createElement('output'); out.id = 'measurements'; out.textContent = JSON.stringify(results); document.body.append(out);
    </script>`);
  assert.ok(results[0][0].actionsWidth <= 64);
  assert.ok(results[1][0].actionsWidth <= 36);
  assert.deepEqual(results[1].map(row => row.marker), [false, true, false]);
  for (const rows of results) {
    assert.ok(rows[0].height < 50, 'Single-line entries stay compact');
    for (const row of rows) {
      assert.ok(Math.abs(row.actionsOffset) <= 3, 'Actions stay beside the first line');
      assert.equal(row.left, rows[0].left, 'Bodies align across days and timestamp formats');
      assert.ok(row.gap >= 6 && Math.abs(row.offset) < 1, JSON.stringify(row));
      assert.ok(row.overflow <= 1 && !row.overlaps, JSON.stringify(row));
    }
  }
});
