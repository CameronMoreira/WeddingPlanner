# Wedding Planner

A personal, local wedding-planning app: timeline, vendor guide + tracker, budget, guest list, and bulk personalized email outreach.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5317. Your plan is saved to `data/plan.json` (gitignored) and mirrored in the browser.

## Sending email

Choose on the Outreach tab:

1. **Send all via Gmail** (recommended): copy `.env.example` to `.env`, add a Gmail app password, restart `npm run dev`. One personalized email per recipient from your own address, about one per second. Personal Gmail allows roughly 500 recipients per 24 hours; the app tracks this.
2. **Send all via Resend**: needs a domain verified in Resend (Resend can't send "from" a @gmail.com address). Add `RESEND_API_KEY` and `RESEND_FROM` to `.env`; replies go to the reply-to address in Settings.
3. **Open each in Gmail**: works with no setup. Personalized drafts open one per click; you press Send.
4. **One email, everyone BCC'd**: opens your mail app with the same text for everyone (good for guests).

Templates for churches (with cross-diocese marriage-prep questions), venue date checks, venue packages and catering are built in. Vendors can be tagged by region (e.g. Ottawa / GTA) and emailed per region.

## Venue map

The Map tab shows every row of `docs/Venue Costs.xlsx`. Edit that file and push: the deploy rebuilds the map from it. To update your local copy, run `npm run sync:venues`. New addresses are located with OpenStreetMap (no API key); to move a pin by hand, edit its entry in `src/data/geocodes.json` and set `"precision": "manual"`.

## Where the numbers come from

See the header of `src/data/knowledge.ts`: The Knot 2026 Real Weddings Study, Zola's 2026 cost guide, Joy and Bridebook Canada timelines, David's Bridal and WeddingWire for dress lead times, Ontario.ca and city clerks for marriage licences, and Archdiocese of Toronto parish guidance for Catholic requirements.
