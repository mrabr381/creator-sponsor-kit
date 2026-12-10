![Creator Sponsor Kit](assets/hero.svg)

[![CI](https://github.com/mrabr381/creator-sponsor-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/mrabr381/creator-sponsor-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/mrabr381/creator-sponsor-kit?style=social)](https://github.com/mrabr381/creator-sponsor-kit)
[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/muhammadabubakar)

# Creator Sponsor Kit — YouTube Media Kit + Sponsor Rate Calculator

**Turn your channel stats into a sponsor-ready media kit, rate card and pitch emails in minutes — priced on expected views, not subscriber vanity.**

**Live demo:** https://mrabr381.github.io/creator-sponsor-kit/

![Demo — changing average views and engagement moves the sponsor rates live](assets/demo.gif)

## What it is

Small and faceless YouTube creators (roughly 1k–100k subscribers) usually
have no agent, no rate card, and no idea what to charge a sponsor. This
tool takes the numbers you already have — average views, engagement,
audience geography, niche — and produces the actual sendable kit:

1. **One-page media kit** — a clean page with your stats, audience and
   rate card. Print it to PDF from the browser and send it to brands.
2. **Rate card** — low / target / stretch prices for a mention, a
   60-second integration, and a dedicated video.
3. **3 outreach emails** — cold pitch, warm pitch, and follow-up, written
   with your real stats and target rate. Copy, personalise, send.
4. **Sponsor-fit checklist** — before you say yes to a brand.
5. **Disclosure checklist** — paid-promotion basics for every sponsored video.
6. **Deal tracker** — an editable table of brands, statuses and quotes,
   with CSV export.

Everything runs locally in your browser. No account, no upload, no
server, no email scraping, no fake brand database.

## What you get — real sample output

The demo preloads a fictional sample channel, **Desk Setup Lab**:
18,400 subscribers, 42,000 average views, 6.1% engagement, audience
US 48% / UK 22% / DE 14% / Other 16%, high buying-intent niche.

Its generated rate card (USD):

| Format | Low | Target | Stretch |
|---|---:|---:|---:|
| Mention (15–30s) | $360 | $605 | $965 |
| 60-second integration | $905 | **$1,510** | $2,415 |
| Dedicated video | $2,260 | $3,770 | $6,035 |

Change average views, engagement, niche intent or format in the demo and
every price, the media kit, and all three emails update instantly. The
cold email it generates opens:

> Subject: Desk Setup Lab × [Brand] — 60-second integration idea
>
> Hi [Brand] team, I run Desk Setup Lab, a YouTube channel about desk
> setups, monitors and workspace gear (42,000 average views per video,
> 6.1% engagement, 18,400 subscribers)… My rate for this format is
> $1,510, based on expected views rather than subscriber count.

## How it works — the rate formula

Brands buy expected views, so subscriber count is shown on the kit for
context but is **not** in the price:

```
rate = (avgViews ÷ 1,000) × CPM × engagementAdjustment × nicheMultiplier × integrationMultiplier
```

- **CPM bands:** low $15 · target $25 · stretch $40 (quote target first)
- **Engagement adjustment:** `1 + (engagement% − 4) × 0.05`, clamped to
  0.7–1.5 (4% engagement is the 1.0× baseline)
- **Niche buying-intent:** low 0.8× · medium 1.0× · high 1.3× ·
  premium 1.6× (finance / B2B / software audiences)
- **Integration type:** mention 0.4× · 60-second integration 1.0× ·
  dedicated video 2.5×
- Each rate is rounded to the nearest $5.

Worked example (the sample above): engagement adjustment
= 1 + (6.1 − 4) × 0.05 = 1.105. Target
= 42 × $25 × 1.105 × 1.3 × 1.0 = $1,508.33 → **$1,510**.
Low = 42 × $15 × 1.105 × 1.3 = **$905**. Stretch
= 42 × $40 × 1.105 × 1.3 = **$2,415**.

## How to use it

1. Open the demo link above (or open `index.html` in any browser).
2. Replace the sample stats with your channel's real numbers — use your
   average views from your last 10–20 videos.
3. Pick your integration type and niche buying-intent level; watch the
   rate card move.
4. Click **Print / Save PDF** to save the one-page media kit.
5. Add a brand name, copy the cold email, personalise it, and send it
   from your own email.
6. Track every pitch in the deal tracker and export the CSV.

## Use it with an AI assistant

[`SKILL.md`](SKILL.md) teaches an AI assistant the same workflow: gather
stats → compute rates with the identical formula → draft the media kit,
emails and tracker — with the same honesty rules (no invented stats, no
promised deals, no scraped emails).

## Honest limits

- Rates are **planning estimates for negotiation, not a market guarantee**.
  What a brand actually pays depends on fit, scope, usage rights,
  exclusivity and timing. No output here promises you a deal.
- The CPM bands and multipliers are this tool's transparent assumptions,
  shown in the open so you can sanity-check them — they are not a live
  market feed.
- The disclosure checklist is general information, **not legal advice**.
  Check your country's advertising rules (e.g. FTC in the US, ASA in
  the UK) and YouTube's paid-promotion disclosure before publishing.
- The tool does not find brand contacts, scrape emails, or send mail.
  You supply the brands; it drafts the pitch.
- Sample channel "Desk Setup Lab" and its sample tracker rows are
  fictional, for demo purposes only.
- The PDF is made through your browser's Print → Save as PDF, so the
  exact look depends on your browser's print settings.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No build step, no server, no keys, no dependencies to install.

## Tests

```bash
npm test
```

Node tests (`tests/sponsor.test.js`, `node:test`, 23 tests) cover the
rate maths with known-answer fixtures (views × CPM band, engagement
adjustment, niche and integration multipliers, low < target < stretch
ordering, zero/edge inputs), email generation, media-kit completeness,
and tracker CSV shape. CI runs them on every push
(`.github/workflows/ci.yml`).

## Files

- `index.html` — the whole tool (inputs, rate card, media kit, emails, checklists, tracker)
- `sponsor.js` — pure rate maths + media-kit/email/CSV generation, shared by the page and tests
- `app.js` — form wiring and live rendering
- `SKILL.md` — the same workflow as an AI-assistant skill
- `sample.json` — the fictional Desk Setup Lab sample data
- `assets/hero.svg`, `assets/demo.gif` — banner and real-run demo capture
- `tests/sponsor.test.js` — test suite

## License

MIT.

---

⭐ **Star this repo** if it helps you price your first sponsorship — it
helps other small creators find it.

☕ [Buy me a coffee](https://www.buymeacoffee.com/muhammadabubakar)
