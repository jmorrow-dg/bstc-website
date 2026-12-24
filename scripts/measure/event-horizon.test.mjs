import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { eventHorizon } from './event-horizon.mjs';

test('buckets every dated event by calendar day and lists events beyond 90 days', async () => {
  const root = await mkdtemp(join(tmpdir(), 'bstc-event-horizon-'));
  try {
    await mkdir(join(root, 'nested'));
    const samples = [
      ['past', '2026-12-03'],
      ['today', '2026-12-04'],
      ['week', '2026-12-11'],
      ['month', '2027-01-03'],
      ['quarter', '2027-03-04'],
      ['future', '2027-03-05'],
    ];
    for (const [slug, date] of samples) {
      const path = join(root, slug === 'future' ? 'nested' : '', `${slug}.md`);
      await writeFile(path, `---\nslug: ${slug}\ndate: "${date}"\n---\nEvent text\n`);
    }
    await writeFile(join(root, 'ignored.md'), '# no frontmatter\n');

    const report = await eventHorizon({ eventsDir: root, today: '2026-12-04' });
    assert.deepEqual(report.counts, { past: 1, '0-7': 2, '8-30': 1, '31-90': 1, over90: 1 });
    assert.deepEqual(report.buckets.over90.map(event => event.url), ['/events/future']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('rejects invalid reference dates', async () => {
  await assert.rejects(eventHorizon({ eventsDir: tmpdir(), today: '2026-02-30' }), /Invalid date/);
});
