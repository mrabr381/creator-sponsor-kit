const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sponsor.js');

const SAMPLE = S.SAMPLE; // Desk Setup Lab: 42,000 views, 6.1% eng, high intent, 60s integration

test('engagement adjustment: 4% baseline = 1.0, 6.1% = 1.105, clamps at 0.7/1.5', () => {
  assert.equal(S.engagementAdjustment(4), 1);
  assert.equal(S.engagementAdjustment(6.1), 1.105);
  assert.equal(S.engagementAdjustment(2), 0.9);
  assert.equal(S.engagementAdjustment(0), 0.8);
  assert.equal(S.engagementAdjustment(50), 1.5);
  assert.equal(S.engagementAdjustment(-10), 0.7);
});

test('multipliers: integration mention 0.4 / integration 1.0 / dedicated 2.5', () => {
  assert.equal(S.integrationMultiplier('mention'), 0.4);
  assert.equal(S.integrationMultiplier('integration'), 1.0);
  assert.equal(S.integrationMultiplier('dedicated'), 2.5);
  assert.equal(S.integrationMultiplier('nonsense'), 1.0);
});

test('multipliers: niche low 0.8 / medium 1.0 / high 1.3 / premium 1.6', () => {
  assert.equal(S.nicheMultiplier('low'), 0.8);
  assert.equal(S.nicheMultiplier('medium'), 1.0);
  assert.equal(S.nicheMultiplier('high'), 1.3);
  assert.equal(S.nicheMultiplier('premium'), 1.6);
  assert.equal(S.nicheMultiplier(''), 1.0);
});

test('known answer — sample target: 42 x $25 x 1.105 x 1.3 x 1.0 = $1,508.33 -> $1,510', () => {
  assert.equal(S.rateFor(SAMPLE, 'target'), 1510);
});

test('known answer — sample low: 42 x $15 x 1.105 x 1.3 = $905.00 -> $905', () => {
  assert.equal(S.rateFor(SAMPLE, 'low'), 905);
});

test('known answer — sample stretch: 42 x $40 x 1.105 x 1.3 = $2,413.32 -> $2,415', () => {
  assert.equal(S.rateFor(SAMPLE, 'stretch'), 2415);
});

test('calculateRates returns the full sample breakdown', () => {
  const r = S.calculateRates(SAMPLE);
  assert.deepEqual(
    { low: r.low, target: r.target, stretch: r.stretch },
    { low: 905, target: 1510, stretch: 2415 }
  );
  assert.equal(r.engagementAdjustment, 1.105);
  assert.equal(r.nicheMultiplier, 1.3);
  assert.equal(r.integrationMultiplier, 1.0);
  assert.equal(r.expectedViews, 42000);
});

test('ordering: low < target < stretch for a normal channel', () => {
  const r = S.calculateRates(SAMPLE);
  assert.ok(r.low < r.target && r.target < r.stretch);
});

test('rates move with views: doubling views roughly doubles the target rate', () => {
  const base = S.calculateRates(SAMPLE).target;
  const doubled = S.calculateRates({ ...SAMPLE, avgViews: 84000 }).target;
  assert.ok(doubled > base * 1.9 && doubled < base * 2.1, `${base} -> ${doubled}`);
});

test('rates move with engagement: 10% engagement beats 2% at same views', () => {
  const low = S.calculateRates({ ...SAMPLE, engagementRate: 2 }).target;
  const high = S.calculateRates({ ...SAMPLE, engagementRate: 10 }).target;
  assert.ok(high > low);
});

test('rates move with niche intent: premium beats low at same views', () => {
  const low = S.calculateRates({ ...SAMPLE, nicheIntent: 'low' }).target;
  const premium = S.calculateRates({ ...SAMPLE, nicheIntent: 'premium' }).target;
  assert.equal(premium, 1855); // 42*25*1.105*1.6 = 1856.4 -> 1855 (nearest $5)
  assert.ok(premium > low);
});

test('subscriber count does NOT change the rate (priced on views)', () => {
  const a = S.calculateRates(SAMPLE).target;
  const b = S.calculateRates({ ...SAMPLE, subscribers: 999999 }).target;
  assert.equal(a, b);
});

test('rate card: dedicated = 2.5x integration, mention = 0.4x (sample)', () => {
  const card = S.rateCard(SAMPLE);
  const byType = Object.fromEntries(card.map(r => [r.type, r]));
  assert.equal(byType.integration.target, 1510);
  assert.equal(byType.dedicated.target, 3770); // 1508.33*2.5=3770.8 -> 3770
  assert.equal(byType.mention.target, 605);    // 1508.33*0.4=603.3 -> 605
  assert.ok(byType.mention.target < byType.integration.target);
  assert.ok(byType.integration.target < byType.dedicated.target);
});

test('zero / edge inputs: zero views = $0, no NaN, ordering still holds', () => {
  const r = S.calculateRates({ avgViews: 0, engagementRate: 0, nicheIntent: 'high', integrationType: 'integration' });
  assert.deepEqual({ low: r.low, target: r.target, stretch: r.stretch }, { low: 0, target: 0, stretch: 0 });
  const empty = S.calculateRates({});
  assert.ok(Number.isFinite(empty.target));
  assert.ok(empty.low <= empty.target && empty.target <= empty.stretch);
  const negative = S.calculateRates({ avgViews: -5000, engagementRate: 5 });
  assert.equal(negative.target, 0);
});

test('roundRate rounds to nearest $5', () => {
  assert.equal(S.roundRate(1508.33), 1510);
  assert.equal(S.roundRate(904.99), 905);
  assert.equal(S.roundRate(0), 0);
  assert.equal(S.roundRate(12), 10);
});

test('media kit data is complete for the sample channel', () => {
  const kit = S.buildMediaKit(SAMPLE);
  assert.equal(kit.channelName, 'Desk Setup Lab');
  assert.equal(kit.subscribers, 18400);
  assert.equal(kit.avgViews, 42000);
  assert.equal(kit.engagementRate, 6.1);
  assert.match(kit.geography, /United States 48%/);
  assert.match(kit.geography, /United Kingdom 22%/);
  assert.match(kit.geography, /Germany 14%/);
  assert.equal(kit.rateCard.length, 3);
  assert.ok(kit.whySponsor.length >= 3);
  assert.ok(kit.headline.includes('Desk Setup Lab'));
  assert.ok(kit.headline.includes('42,000'));
});

test('emails contain channel name, brand and the target rate', () => {
  const emails = S.buildEmails(SAMPLE, 'Example Monitor Co');
  for (const key of ['cold', 'warm', 'followUp']) {
    assert.ok(emails[key].subject.length > 0, key + ' subject');
    assert.ok(emails[key].body.includes('Desk Setup Lab'), key + ' channel');
    assert.ok(emails[key].body.includes('$1,510'), key + ' rate');
  }
  assert.ok(emails.cold.body.includes('Example Monitor Co'));
  assert.ok(emails.warm.body.includes('$905'));
  assert.ok(emails.warm.body.includes('$2,415'));
});

test('emails never promise a deal or guaranteed results', () => {
  const emails = S.buildEmails(SAMPLE, 'Brand');
  const all = (emails.cold.body + emails.warm.body + emails.followUp.body).toLowerCase();
  assert.ok(!all.includes('guarantee'));
  assert.ok(!all.includes('guaranteed'));
});

test('checklists are present and non-trivial', () => {
  assert.ok(S.SPONSOR_FIT_CHECKLIST.length >= 6);
  assert.ok(S.DISCLOSURE_CHECKLIST.length >= 6);
  assert.ok(S.DISCLOSURE_CHECKLIST.some(c => c.toLowerCase().includes('not legal advice')));
});

test('tracker CSV shape: header + rows, quoted cells escaped', () => {
  const csv = S.trackerToCsv([
    { brand: 'Acme, Inc', contact: 'a@b.example', status: 'Pitched', integration: '60-second integration', quoted: 1510, followUpDate: '2026-12-15', notes: 'Said "maybe"' }
  ]);
  const lines = csv.trimEnd().split('\n');
  assert.equal(lines[0], 'Brand,Contact,Status,Integration,Quoted (USD),Follow-up date,Notes');
  assert.equal(lines[1], '"Acme, Inc",a@b.example,Pitched,60-second integration,1510,2026-12-15,"Said ""maybe"""');
  assert.equal(lines.length, 2);
});

test('tracker CSV of empty rows is just the header', () => {
  assert.equal(S.trackerToCsv([]), 'Brand,Contact,Status,Integration,Quoted (USD),Follow-up date,Notes\n');
});

test('sample tracker rows use valid statuses', () => {
  for (const row of S.sampleTracker()) {
    assert.ok(S.TRACKER_STATUSES.includes(row.status));
    assert.ok(row.brand.length > 0);
  }
});

test('money formatting', () => {
  assert.equal(S.formatMoney(1510), '$1,510');
  assert.equal(S.formatMoney(0), '$0');
  assert.equal(S.formatNumber(42000), '42,000');
});
