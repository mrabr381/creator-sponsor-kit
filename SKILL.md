---
name: creator-sponsor-kit
description: Build a sponsor-ready media kit, rate card, outreach emails and deal tracker for a small YouTube creator from their real channel stats. Use when a creator asks what to charge sponsors, how to pitch brands, or for a media kit / rate card. Prices from expected views, never subscriber count alone.
license: MIT
---

# Creator Sponsor Kit

Turn a small creator's real numbers into a sendable sponsor kit: one-page
media kit, a low/target/stretch rate card, three outreach emails, fit and
disclosure checklists, and a deal tracker. The browser tool in this repo
(`index.html` + `sponsor.js`) does the same workflow; this skill teaches an
AI assistant to run it in conversation. Both use the identical formula.

## Workflow

1. **Gather the stats** (ask only for what is missing; never invent numbers):
   - Channel name and niche (one line)
   - Subscribers (context only — not used in pricing)
   - Average views per video (last 10–20 videos is the honest basis)
   - Engagement rate % — (likes + comments + shares) ÷ views × 100
   - Audience geography split (top countries, %)
   - Integration type wanted: mention (15–30s), 60-second integration, or dedicated video
   - Niche buying-intent: low / medium / high / premium (see multipliers)
   - Upload frequency, best-fit brand categories, contact email for the kit
2. **Compute the rates** with the formula below. Show the arithmetic.
3. **Draft the one-page media kit**: channel name, one-line headline
   ("X reaches N viewers per video in [niche]"), the four stat tiles
   (subscribers, avg views, engagement, target rate), niche / audience /
   upload frequency / best-fit brands, 3–4 "why sponsor" bullets, and the
   full rate-card table (all three formats × low/target/stretch).
4. **Write 3 outreach emails**: cold pitch, warm pitch, follow-up. Each
   names the channel, the brand, real stats, and the target rate. Keep them
   short, specific, and easy to say no to.
5. **Give the sponsor-fit and disclosure checklists** (below).
6. **Start the deal tracker** as a table with columns:
   Brand, Contact, Status, Integration, Quoted (USD), Follow-up date, Notes.
   Offer it as CSV text the creator can save.

## The rate formula (identical to `sponsor.js`)

```
rate = (avgViews ÷ 1,000) × CPM × engagementAdjustment × nicheMultiplier × integrationMultiplier
```

- **CPM bands (USD):** low $15 · target $25 · stretch $40
- **Engagement adjustment:** `clamp(1 + (engagement% − 4) × 0.05, 0.7, 1.5)`
  (4% is the 1.0× baseline; each point above/below moves price 5%)
- **Niche buying-intent multiplier:** low 0.8× · medium 1.0× ·
  high 1.3× (gear/product buyers) · premium 1.6× (finance / B2B / software)
- **Integration multiplier:** mention 0.4× · 60-second integration 1.0× ·
  dedicated video 2.5×
- Round each rate to the nearest $5. Quote **target** first; low is for a
  first deal or small brand, stretch for premium scope/usage rights.

Worked example (the repo's sample channel, "Desk Setup Lab"):
42,000 views, 6.1% engagement, high intent, 60s integration →
engagement adjustment = 1 + (6.1 − 4) × 0.05 = 1.105.
Target = 42 × $25 × 1.105 × 1.3 × 1.0 = $1,508.33 → **$1,510**.
Low = 42 × $15 × 1.105 × 1.3 = **$905**. Stretch = 42 × $40 × 1.105 × 1.3 = **$2,415**.

## Honesty rules (non-negotiable)

- Rates are **estimates for negotiation**, not market guarantees. Say so.
- Price from **expected views**, not subscriber count. If a creator wants
  to price on subscribers alone, show both numbers and explain why brands
  buy views.
- Never invent stats, past sponsors, or audience data. Mark anything the
  creator has not confirmed as "to confirm".
- Never promise a deal, a reply, sales, or views. Emails must not contain
  "guarantee" language.
- No email scraping and no fake brand database. The creator supplies the
  brands; the skill drafts the pitch.
- Disclosure reminders are general information, **not legal advice** —
  point the creator to their country's advertising rules (e.g. FTC / ASA)
  and YouTube's paid-promotion disclosure.
- If average views are 0 or unknown, say a rate cannot be computed yet
  and help the creator estimate views from their last 10–20 videos first.

## Sponsor-fit checklist

- Brand sells to the same audience that watches the channel.
- Product is something the creator would genuinely use on camera.
- Expected views support the quoted rate.
- No exclusivity clash with a recent/upcoming sponsor in the category.
- Brand can supply a sample/access before the script deadline.
- Deliverables written down: format, length, placement, revisions, usage, payment terms.
- Timeline leaves room for filming, brand review, one revision round.
- Payment method, currency and invoice details agreed before publishing.

## Disclosure checklist

- Say the sponsorship out loud early, in plain language.
- Tick YouTube Studio's paid-promotion disclosure.
- Put a clear disclosure in the first lines of the description.
- Use #ad / #sponsored where platform or local rules require it.
- Keep claims honest; separate observed results from opinion.
- Disclose free products too, even without cash payment.
- Keep contract, brief and payment record with the video file.

## Output format

Deliver, in order: (1) the rate maths with numbers shown, (2) the media
kit as clean Markdown/HTML the creator can send, (3) the 3 emails with
subject lines, (4) both checklists, (5) the tracker table + CSV. End by
asking which brands to pitch first — do not send anything yourself.
