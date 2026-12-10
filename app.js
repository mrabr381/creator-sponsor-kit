// DOM wiring only — all maths and copy live in sponsor.js.
'use strict';

var S = window.SponsorKit;
var FIELDS = ['channelName', 'niche', 'subscribers', 'avgViews', 'engagementRate',
  'geoUS', 'geoUK', 'geoDE', 'geoOther', 'integrationType', 'nicheIntent',
  'uploadFrequency', 'contactEmail', 'brandFit'];
var trackerRows = S.sampleTracker();
var activeEmail = 'cold';
var lastEmails = null;
var lastKit = null;

function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function readInput() {
  var input = {};
  FIELDS.forEach(function (f) { input[f] = $(f).value; });
  return input;
}
function writeInput(input) {
  FIELDS.forEach(function (f) { $(f).value = input[f]; });
}

function rateRows(card, selectedType) {
  return card.map(function (r) {
    var cls = r.type === selectedType ? ' class="sel"' : '';
    return '<tr' + cls + '><td>' + esc(r.label) + '</td><td class="num">' + S.formatMoney(r.low)
      + '</td><td class="num">' + S.formatMoney(r.target) + '</td><td class="num">'
      + S.formatMoney(r.stretch) + '</td></tr>';
  }).join('');
}

function render() {
  var input = readInput();
  var kit = S.buildMediaKit(input);
  lastKit = kit;
  var r = kit.rates;

  $('rateLow').textContent = S.formatMoney(r.low);
  $('rateTarget').textContent = S.formatMoney(r.target);
  $('rateStretch').textContent = S.formatMoney(r.stretch);
  $('rateIntro').textContent = kit.integrationLabel + ' on ' + kit.channelName
    + ' — from ' + S.formatNumber(r.expectedViews) + ' expected views.';
  $('rateCardBody').innerHTML = rateRows(kit.rateCard, input.integrationType);
  $('kitRateBody').innerHTML = rateRows(kit.rateCard, input.integrationType);

  $('formulaBox').textContent = 'rate = (views ÷ 1,000) × CPM × engagement × niche × format = ('
    + S.formatNumber(r.expectedViews) + ' ÷ 1,000) × CPM × ' + r.engagementAdjustment
    + ' × ' + r.nicheMultiplier + ' × ' + r.integrationMultiplier
    + '. Target: ' + (r.expectedViews / 1000) + ' × $25 × ' + r.engagementAdjustment
    + ' × ' + r.nicheMultiplier + ' × ' + r.integrationMultiplier + ' = '
    + S.formatMoney(r.target) + ' (rounded to nearest $5).';

  var geoTotal = ['geoUS', 'geoUK', 'geoDE', 'geoOther'].reduce(function (s, f) { return s + (Number(input[f]) || 0); }, 0);
  $('geoHint').textContent = 'Split currently totals ' + geoTotal + '%' + (geoTotal === 100 ? ' ✓' : ' — aim for 100%.');

  $('kitName').textContent = kit.channelName;
  $('kitHeadline').textContent = kit.headline;
  $('kitSubs').textContent = S.formatNumber(kit.subscribers);
  $('kitViews').textContent = S.formatNumber(kit.avgViews);
  $('kitEng').textContent = kit.engagementRate + '%';
  $('kitTarget').textContent = S.formatMoney(r.target);
  $('kitTargetLbl').textContent = kit.integrationLabel + ' (target)';
  $('kitNiche').textContent = kit.niche || '—';
  $('kitGeo').textContent = kit.geography;
  $('kitFreq').textContent = kit.uploadFrequency || '—';
  $('kitFit').textContent = kit.brandFit || '—';
  $('kitWhy').innerHTML = kit.whySponsor.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
  $('kitContact').textContent = kit.contactEmail ? 'Contact: ' + kit.contactEmail + '.' : '';

  lastEmails = S.buildEmails(input, $('brandName').value);
  renderEmail();
}

function renderEmail() {
  if (!lastEmails) return;
  var e = lastEmails[activeEmail];
  $('emailSubject').textContent = 'Subject: ' + e.subject;
  $('emailBody').textContent = e.body;
  document.querySelectorAll('[data-email]').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-email') === activeEmail);
  });
}

function renderChecklists() {
  $('fitList').innerHTML = S.SPONSOR_FIT_CHECKLIST.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
  $('disclosureList').innerHTML = S.DISCLOSURE_CHECKLIST.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
}

function renderTracker() {
  $('trackerBody').innerHTML = trackerRows.map(function (row, i) {
    var statusOptions = S.TRACKER_STATUSES.map(function (st) {
      return '<option' + (st === row.status ? ' selected' : '') + '>' + esc(st) + '</option>';
    }).join('');
    return '<tr>'
      + '<td class="wide"><input data-i="' + i + '" data-k="brand" value="' + esc(row.brand) + '"></td>'
      + '<td><input data-i="' + i + '" data-k="contact" value="' + esc(row.contact) + '"></td>'
      + '<td><select data-i="' + i + '" data-k="status">' + statusOptions + '</select></td>'
      + '<td><input data-i="' + i + '" data-k="integration" value="' + esc(row.integration) + '"></td>'
      + '<td><input data-i="' + i + '" data-k="quoted" type="number" value="' + esc(row.quoted) + '"></td>'
      + '<td><input data-i="' + i + '" data-k="followUpDate" type="date" value="' + esc(row.followUpDate) + '"></td>'
      + '<td class="wide"><input data-i="' + i + '" data-k="notes" value="' + esc(row.notes) + '"></td>'
      + '<td class="act"><button type="button" class="btn-danger" title="Delete row" data-del="' + i + '">✕</button></td></tr>';
  }).join('');
  $('trackerBody').querySelectorAll('[data-k]').forEach(function (el) {
    el.addEventListener('input', function () {
      trackerRows[Number(el.getAttribute('data-i'))][el.getAttribute('data-k')] = el.value;
    });
  });
  $('trackerBody').querySelectorAll('[data-del]').forEach(function (el) {
    el.addEventListener('click', function () {
      trackerRows.splice(Number(el.getAttribute('data-del')), 1);
      renderTracker();
    });
  });
}

function copyText(text, btn) {
  var done = function () { var old = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = old; }, 1600); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, done);
  } else { done(); }
}

FIELDS.concat(['brandName']).forEach(function (f) {
  $(f).addEventListener('input', render);
  $(f).addEventListener('change', render);
});
document.querySelectorAll('[data-email]').forEach(function (b) {
  b.addEventListener('click', function () { activeEmail = b.getAttribute('data-email'); renderEmail(); });
});
$('resetSample').addEventListener('click', function () {
  writeInput(S.SAMPLE); $('brandName').value = ''; trackerRows = S.sampleTracker(); renderTracker(); render();
});
$('printKit').addEventListener('click', function () { window.print(); });
$('copyEmail').addEventListener('click', function () {
  var e = lastEmails[activeEmail];
  copyText('Subject: ' + e.subject + '\n\n' + e.body, this);
});
$('copyKit').addEventListener('click', function () {
  var k = lastKit;
  var lines = [k.channelName + ' — Media Kit', k.headline, '',
    'Subscribers: ' + S.formatNumber(k.subscribers) + ' | Avg views: ' + S.formatNumber(k.avgViews)
    + ' | Engagement: ' + k.engagementRate + '%',
    'Niche: ' + k.niche, 'Audience: ' + k.geography, 'Uploads: ' + k.uploadFrequency,
    'Best-fit brands: ' + k.brandFit, '', 'Rate card (USD):'];
  k.rateCard.forEach(function (r) {
    lines.push('- ' + r.label + ': low ' + S.formatMoney(r.low) + ' / target ' + S.formatMoney(r.target) + ' / stretch ' + S.formatMoney(r.stretch));
  });
  if (k.contactEmail) lines.push('', 'Contact: ' + k.contactEmail);
  copyText(lines.join('\n'), this);
});
$('addRow').addEventListener('click', function () {
  trackerRows.push({ brand: '', contact: '', status: 'Prospect', integration: S.INTEGRATION_LABELS[readInput().integrationType], quoted: lastKit.rates.target, followUpDate: '', notes: '' });
  renderTracker();
});
$('exportCsv').addEventListener('click', function () {
  var blob = new Blob([S.trackerToCsv(trackerRows)], { type: 'text/csv' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'sponsor-deal-tracker.csv';
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
});

writeInput(S.SAMPLE);
renderChecklists();
renderTracker();
render();
