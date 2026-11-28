# Wedding Planner

A personal, local wedding-planning app: timeline, vendor guide + tracker, budget, guest list, and bulk personalized email outreach.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5317. Your plan is saved to `data/plan.json` (gitignored) and mirrored in the browser.

## Sending email

Three ways, chosen on the Outreach tab:

1. **Open each in Gmail** (works out of the box) — personalized drafts open one per click; you press Send.
2. **One email, everyone BCC'd** — opens your mail app; same text for everyone (good for guests).
3. **Send all directly** — copy `.env.example` to `.env`, add a Gmail app password, restart `npm run dev`. Sends one personalized email per recipient, about one per second.

## Where the numbers come from

See the header of `src/data/knowledge.ts`: The Knot 2026 Real Weddings Study, Zola's 2026 cost guide, Joy and Bridebook Canada timelines, David's Bridal and WeddingWire for dress lead times, Ontario.ca and city clerks for marriage licences, and Archdiocese of Toronto parish guidance for Catholic requirements.
