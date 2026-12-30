import assert from 'node:assert/strict';
import test from 'node:test';
import { hasZoneDateTime, inspect } from './check-jsonld.mjs';

const page = (schema, visible = '') =>
  `<main>${visible}</main><script type="application/ld+json">${JSON.stringify(schema)}</script>`;

test('FAQ answer must appear in visible page text', () => {
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [{
      '@type': 'Question',
      name: 'Is BSTC free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Joining Bali Startup & Tech Community (BSTC) is free.',
      },
    }],
  };
  const visible = inspect(page(faq, '<p>Yes. Joining Bali Startup &amp; Tech Community (BSTC) is free.</p>'));
  assert.equal(visible.answers, 1);
  assert.deepEqual(visible.errors, []);
  assert.match(inspect(page(faq, '<p>Ask us about membership.</p>')).errors.join(' '), /FAQ answer absent/);
});

test('duplicate BreadcrumbLists on one page are rejected', () => {
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.balistartupandtech.com' }],
  };
  const result = inspect(page([breadcrumb, breadcrumb]));
  assert.equal(result.breadcrumbs, 2);
  assert.ok(result.errors.includes('2 BreadcrumbLists'));
});

test('review and rating nodes are rejected', () => {
  const result = inspect(page({ '@context': 'https://schema.org', '@type': 'AggregateRating', ratingValue: 5 }));
  assert.ok(result.errors.includes('Forbidden Review/AggregateRating'));
});

test('Event offers report missing zone and a start date before availability', () => {
  const event = {
    '@context': 'https://schema.org', '@type': 'Event', '@id': 'https://www.balistartupandtech.com/events/example#event',
    startDate: '2027-02-03T18:00:00+08:00', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', validFrom: '2027-02-04T18:00:00+08:00' },
  };
  const result = inspect(page(event));
  assert.equal(result.events[0].free, true);
  assert.equal(result.events[0].priceZero, true);
  assert.equal(result.events[0].offerValidFromBeforeStart, false);
  assert.equal(hasZoneDateTime('2027-02-30T18:00:00+08:00'), false);
  assert.equal(hasZoneDateTime('2027-02-03T18:00:00'), false);
});
