// Pure sponsor maths + copy generation — no DOM, no storage, no network.
// Shared by the browser (window.SponsorKit) and Node tests.
'use strict';

// Sponsor CPM bands (USD per 1,000 expected views). These are the tool's
// transparent planning bands, not a market guarantee.
var CPM_BANDS = { low: 15, target: 25, stretch: 40 };

// How much of the video the sponsor gets. A 60-second integration is the
// baseline (1.0x); a short mention is worth less, a dedicated video more.
var INTEGRATION_MULTIPLIERS = { mention: 0.4, integration: 1.0, dedicated: 2.5 };
var INTEGRATION_LABELS = {
  mention: 'Mention (15–30s)',
  integration: '60-second integration',
  dedicated: 'Dedicated video'
};

// How likely the audience is to buy. A finance / B2B-software audience is
// worth more to a sponsor than a general entertainment audience.
var NICHE_MULTIPLIERS = { low: 0.8, medium: 1.0, high: 1.3, premium: 1.6 };
var NICHE_LABELS = {
  low: 'Low — general entertainment',
  medium: 'Medium — hobby / interest',
  high: 'High — gear & product buyers',
  premium: 'Premium — finance / B2B / software buyers'
};

var SAMPLE = {
  channelName: 'Desk Setup Lab',
  niche: 'Desk setups, monitors and workspace gear',
  subscribers: 18400,
  avgViews: 42000,
  engagementRate: 6.1,
  geoUS: 48,
  geoUK: 22,
  geoDE: 14,
  geoOther: 16,
  integrationType: 'integration',
  nicheIntent: 'high',
  uploadFrequency: '2 videos / week',
  contactEmail: 'hello@desksetuplab.example',
  brandFit: 'Monitors, desks, chairs, lighting and desk accessories'
};

function num(v, fallback) {
  var n = Number(v);
  return Number.isFinite(n) ? n : (fallback || 0);
}
function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

// Baseline engagement is 4% = 1.0x. Every point above/below moves the
// rate by 5%, clamped to [0.7, 1.5] so one odd stat cannot explode a price.
function engagementAdjustment(engagementRate) {
  var e = num(engagementRate, 0);
  return clamp(1 + (e - 4) * 0.05, 0.7, 1.5);
}

function nicheMultiplier(nicheIntent) {
  return NICHE_MULTIPLIERS[String(nicheIntent || 'medium').toLowerCase()] || 1.0;
}
function integrationMultiplier(integrationType) {
  var v = INTEGRATION_MULTIPLIERS[String(integrationType || 'integration').toLowerCase()];
  return v === undefined ? 1.0 : v;
}

// Round to the nearest $5 so a rate card reads like a real rate card.
function roundRate(n) { return Math.round((num(n, 0) + 1e-9) / 5) * 5; }

// Core formula (price from expected views, NOT subscriber count):
//   rate = (avgViews / 1000) x CPM x engagementAdjustment
//          x nicheMultiplier x integrationMultiplier
function rateFor(input, band) {
  var views = Math.max(0, num(input && input.avgViews, 0));
  var cpm = CPM_BANDS[band] || CPM_BANDS.target;
  var raw = (views / 1000) * cpm
    * engagementAdjustment(input && input.engagementRate)
    * nicheMultiplier(input && input.nicheIntent)
    * integrationMultiplier(input && input.integrationType);
  return roundRate(raw);
}

function calculateRates(input) {
  var low = rateFor(input, 'low');
  var target = rateFor(input, 'target');
  var stretch = rateFor(input, 'stretch');
  // Ordering guard for tiny/zero inputs after rounding.
  if (target < low) target = low;
  if (stretch < target) stretch = target;
  return {
    low: low, target: target, stretch: stretch,
    cpm: { low: CPM_BANDS.low, target: CPM_BANDS.target, stretch: CPM_BANDS.stretch },
    engagementAdjustment: Math.round(engagementAdjustment(input && input.engagementRate) * 1000) / 1000,
    nicheMultiplier: nicheMultiplier(input && input.nicheIntent),
    integrationMultiplier: integrationMultiplier(input && input.integrationType),
    expectedViews: Math.max(0, num(input && input.avgViews, 0))
  };
}

// Full card: every integration type at every band, for the media kit table.
function rateCard(input) {
  return ['mention', 'integration', 'dedicated'].map(function (type) {
    var copy = Object.assign({}, input, { integrationType: type });
    var r = calculateRates(copy);
    return { type: type, label: INTEGRATION_LABELS[type], low: r.low, target: r.target, stretch: r.stretch };
  });
}

function formatMoney(n) {
  return '$' + Math.round(num(n, 0)).toLocaleString('en-US');
}
function formatNumber(n) {
  return Math.round(num(n, 0)).toLocaleString('en-US');
}

function geoSummary(input) {
  var parts = [
    ['United States', num(input.geoUS, 0)],
    ['United Kingdom', num(input.geoUK, 0)],
    ['Germany', num(input.geoDE, 0)],
    ['Other', num(input.geoOther, 0)]
  ].filter(function (p) { return p[1] > 0; });
  if (!parts.length) return 'Audience geography not provided';
  return parts.map(function (p) { return p[0] + ' ' + p[1] + '%'; }).join(' · ');
}

function buildMediaKit(input) {
  var rates = calculateRates(input);
  var name = String((input && input.channelName) || 'Your Channel').trim() || 'Your Channel';
  return {
    channelName: name,
    niche: String(input.niche || '').trim(),
    subscribers: Math.max(0, num(input.subscribers, 0)),
    avgViews: rates.expectedViews,
    engagementRate: num(input.engagementRate, 0),
    geography: geoSummary(input || {}),
    uploadFrequency: String(input.uploadFrequency || '').trim(),
    contactEmail: String(input.contactEmail || '').trim(),
    brandFit: String(input.brandFit || '').trim(),
    integrationLabel: INTEGRATION_LABELS[String(input.integrationType || 'integration').toLowerCase()] || INTEGRATION_LABELS.integration,
    nicheIntentLabel: NICHE_LABELS[String(input.nicheIntent || 'medium').toLowerCase()] || NICHE_LABELS.medium,
    rates: rates,
    rateCard: rateCard(input || {}),
    headline: name + ' reaches ' + formatNumber(rates.expectedViews) + ' viewers per video in ' + (String(input.niche || 'its niche').trim() || 'its niche') + '.',
    whySponsor: [
      formatNumber(rates.expectedViews) + ' average views per video — priced on expected views, not subscriber vanity.',
      num(input.engagementRate, 0) + '% engagement rate (' + rates.engagementAdjustment + 'x rate adjustment).',
      'Audience: ' + geoSummary(input || {}) + '.',
      'Best fit: ' + (String(input.brandFit || 'brands in this niche').trim() || 'brands in this niche') + '.'
    ]
  };
}

function buildEmails(input, brandName) {
  var kit = buildMediaKit(input);
  var brand = String(brandName || '[Brand]').trim() || '[Brand]';
  var rate = formatMoney(kit.rates.target);
  var stats = formatNumber(kit.avgViews) + ' average views per video, ' + kit.engagementRate + '% engagement, ' + formatNumber(kit.subscribers) + ' subscribers';
  var cold = {
    subject: kit.channelName + ' × ' + brand + ' — ' + kit.integrationLabel.toLowerCase() + ' idea',
    body: 'Hi ' + brand + ' team,\n\nI run ' + kit.channelName + ', a YouTube channel about ' + (kit.niche || 'our niche') + ' (' + stats + '). Our audience is ' + kit.geography + '.\n\nI would love to feature ' + brand + ' in an upcoming video as a ' + kit.integrationLabel.toLowerCase() + '. My rate for this format is ' + rate + ', based on expected views rather than subscriber count. I am happy to share a one-page media kit with the full rate card.\n\nWould a short call this week work to see if it is a fit?\n\nBest,\n' + kit.channelName + (kit.contactEmail ? '\n' + kit.contactEmail : '')
  };
  var warm = {
    subject: 'Following up — ' + kit.channelName + ' sponsorship',
    body: 'Hi ' + brand + ' team,\n\nGreat connecting earlier. As mentioned, ' + kit.channelName + ' reaches ' + formatNumber(kit.avgViews) + ' viewers per video (' + kit.engagementRate + '% engagement) and I think ' + brand + ' is a strong fit for our audience.\n\nFor a ' + kit.integrationLabel.toLowerCase() + ', my target rate is ' + rate + ' (low–stretch range ' + formatMoney(kit.rates.low) + '–' + formatMoney(kit.rates.stretch) + ' depending on scope and usage). The attached media kit has the full breakdown.\n\nHappy to tailor the concept to a product launch or a specific campaign goal — just say the word.\n\nBest,\n' + kit.channelName + (kit.contactEmail ? '\n' + kit.contactEmail : '')
  };
  var followUp = {
    subject: 'Quick follow-up: ' + kit.channelName + ' × ' + brand,
    body: 'Hi ' + brand + ' team,\n\nJust floating this back to the top of your inbox. ' + kit.channelName + ' averages ' + formatNumber(kit.avgViews) + ' views per video and I am booking sponsor slots for the next few weeks.\n\nIf a ' + kit.integrationLabel.toLowerCase() + ' at ' + rate + ' could work for ' + brand + ', I can send concepts and hold a slot. If the timing is not right, no worries at all — happy to reconnect next quarter.\n\nThanks for your time,\n' + kit.channelName + (kit.contactEmail ? '\n' + kit.contactEmail : '')
  };
  return { cold: cold, warm: warm, followUp: followUp };
}

var SPONSOR_FIT_CHECKLIST = [
  'Brand sells to the same audience that watches the channel (niche fit, not just budget).',
  'Product is something you would genuinely use on camera — you can demo it honestly.',
  'Expected views (last 10–20 videos) support the quoted rate; do not price on subscribers alone.',
  'No exclusivity clash with a recent or upcoming sponsor in the same category.',
  'Brand can supply a working sample / access before the script deadline.',
  'Deliverables are written down: format, length, placement, revisions, usage rights, payment terms.',
  'Timeline leaves room for filming, brand review, and one revision round.',
  'Payment method, currency, and invoice details agreed before publishing.'
];

var DISCLOSURE_CHECKLIST = [
  'Say the sponsorship out loud early in the video, in plain language (e.g. "This video is sponsored by…").',
  'Tick YouTube Studio\'s "paid promotion" disclosure so the built-in label appears.',
  'Put a clear disclosure in the first lines of the description (not buried below the fold).',
  'Use #ad / #sponsored where the platform or local rules require it.',
  'Keep claims honest: only state results you actually observed; separate opinion from fact.',
  'Check your country\'s advertising rules (e.g. FTC in the US, ASA in the UK) — this list is not legal advice.',
  'If the brand gave a free product, disclose that too, even without a cash payment.',
  'Keep the contract, brief, and payment record with the video file for your records.'
];

var TRACKER_COLUMNS = ['Brand', 'Contact', 'Status', 'Integration', 'Quoted (USD)', 'Follow-up date', 'Notes'];
var TRACKER_STATUSES = ['Prospect', 'Pitched', 'Follow-up', 'Negotiating', 'Booked', 'Live', 'Paid', 'Passed'];

function csvCell(v) {
  var s = String(v === undefined || v === null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function trackerToCsv(rows) {
  var lines = [TRACKER_COLUMNS.map(csvCell).join(',')];
  (rows || []).forEach(function (r) {
    lines.push([r.brand, r.contact, r.status, r.integration, r.quoted, r.followUpDate, r.notes].map(csvCell).join(','));
  });
  return lines.join('\n') + '\n';
}

function sampleTracker() {
  return [
    { brand: 'Example Monitor Co', contact: 'partnerships@example.com', status: 'Pitched', integration: '60-second integration', quoted: 1510, followUpDate: '', notes: 'Sent media kit (sample row — replace with real brands)' },
    { brand: 'Example Chair Co', contact: '', status: 'Prospect', integration: 'Mention (15–30s)', quoted: 605, followUpDate: '', notes: 'Sample row' }
  ];
}

var api = {
  CPM_BANDS: CPM_BANDS,
  INTEGRATION_MULTIPLIERS: INTEGRATION_MULTIPLIERS,
  INTEGRATION_LABELS: INTEGRATION_LABELS,
  NICHE_MULTIPLIERS: NICHE_MULTIPLIERS,
  NICHE_LABELS: NICHE_LABELS,
  SAMPLE: SAMPLE,
  engagementAdjustment: engagementAdjustment,
  nicheMultiplier: nicheMultiplier,
  integrationMultiplier: integrationMultiplier,
  roundRate: roundRate,
  rateFor: rateFor,
  calculateRates: calculateRates,
  rateCard: rateCard,
  formatMoney: formatMoney,
  formatNumber: formatNumber,
  geoSummary: geoSummary,
  buildMediaKit: buildMediaKit,
  buildEmails: buildEmails,
  SPONSOR_FIT_CHECKLIST: SPONSOR_FIT_CHECKLIST,
  DISCLOSURE_CHECKLIST: DISCLOSURE_CHECKLIST,
  TRACKER_COLUMNS: TRACKER_COLUMNS,
  TRACKER_STATUSES: TRACKER_STATUSES,
  trackerToCsv: trackerToCsv,
  sampleTracker: sampleTracker
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = api;
} else if (typeof window !== 'undefined') {
  window.SponsorKit = api;
}
