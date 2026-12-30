import assert from 'node:assert/strict';
import test from 'node:test';
import { figureFlags } from './figure-flags.mjs';

test('does not mistake rupiah or other prices for member figures', () => {
  assert.deepEqual(figureFlags('Rp2,700,000 and Rp2,858,000'), []);
  assert.deepEqual(figureFlags('Rp 2,700, IDR 3,900+, USD 2,500 and $1,200+ value'), []);
});

test('does not match the start of a longer comma-separated number', () => {
  assert.deepEqual(figureFlags('2,700,000 and 2,858,000 and 2,100,000 and 12,700'), []);
});

test('flags the unowned resources member claim without flagging a price', () => {
  assert.deepEqual(figureFlags('Where our 2,100+ members discover events.'), ['retired-2100-members']);
  assert.deepEqual(figureFlags('Rp 2,100 for entry and $2,100 monthly.'), []);
});

test('keeps real retired member figures alongside prices', () => {
  assert.deepEqual(
    figureFlags('Rp2,700,000 was the price. The page said 2,700+ members and 2,858 members.'),
    ['retired-2700', 'retired-2858'],
  );
  assert.deepEqual(figureFlags('4,500 members on Meetup and +315 new members'), [
    'retired-4500-members', 'unapproved-new-member-count',
  ]);
  assert.deepEqual(figureFlags('+322 new members in the last 30 days'), ['unapproved-new-member-count']);
  assert.deepEqual(figureFlags('Rp 322 for entry and 322 new members'), ['unapproved-new-member-count']);
});
