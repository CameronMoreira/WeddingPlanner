/**
 * "Need to know": a one-week reading plan, one 5–10 minute article per day, in priority order for
 * a Catholic wedding in October 2027, deciding between Ottawa and the GTA, ~$20k and 60–80 guests.
 * Written for this app from the research gathered for it (see knowledge.ts and venues.ts sources).
 */

export interface ArticleSection {
  h: string
  p?: string[]
  list?: string[]
}

export interface Article {
  id: string
  day: number
  title: string
  why: string
  sections: ArticleSection[]
  actions: string[]
}

export const READING: Article[] = [
  {
    id: 'catholic-roadmap',
    day: 1,
    title: 'The Catholic wedding roadmap: what the Church needs from you, and when',
    why: 'Your church date and paperwork set the pace for everything else, and you\'re starting marriage prep this week.',
    sections: [
      {
        h: 'The big picture',
        p: [
          'A Catholic wedding has two tracks running side by side: the Church track (preparation, paperwork and the sacrament itself) and the civil track (the provincial marriage registration). In Ontario the priest is authorized to marry you, so one ceremony covers both, but each track has its own requirements.',
          'The Church track is the one with the longest lead time. Many dioceses, including the Archdiocese of Toronto, ask couples to meet a priest about a year before the wedding. You are under a year out, which is common and workable, but it means you should treat this week\'s steps as urgent rather than optional.',
        ],
      },
      {
        h: 'Your home parish does the preparation, wherever you marry',
        p: [
          'The Church generally places marriage preparation with the parish where you live. For you that\'s your Ottawa parish, even if the wedding ends up in the GTA. Your Ottawa priest (or a priest he delegates) runs the pre-nuptial interviews, collects your documents and builds what\'s called the prenuptial file.',
          'If you marry in another diocese, the file doesn\'t go straight from parish to parish. It goes from your Ottawa parish to the Archdiocese of Ottawa-Cornwall chancery, which reviews it and adds its approval (often called a "visum"), then to the chancery of the diocese where you marry, which forwards it to the wedding parish. This is routine, but it takes time, so ask the wedding parish how far ahead they need the file.',
        ],
      },
      {
        h: 'The marriage preparation course',
        p: [
          'Every diocese requires a marriage preparation program, often called Pre-Cana. Formats vary: a weekend retreat, several evening sessions, or an online program with a mentor couple. You receive a certificate of completion, which goes into your file.',
          'The one thing to verify: the Archdiocese of Toronto requires an "approved" program for weddings in its parishes. Parishes commonly accept a course taken elsewhere if you provide the certificate, but the final say belongs to the pastor of the church where you marry. Before you commit to a GTA church, get a short email from them confirming they\'ll accept your Ottawa course. The church template in Outreach asks exactly this.',
        ],
      },
      {
        h: 'Documents you\'ll be asked for',
        list: [
          'Recent baptismal certificates for each Catholic, usually issued within about 6 months of the wedding. Request them from the parish where you were baptized; it can take weeks, so ask around 4–6 months before.',
          'Confirmation and First Communion records are often noted on the baptismal certificate. If not, your parish will tell you what they need.',
          'A marriage preparation completion certificate.',
          'Pre-nuptial questionnaires, completed with the priest.',
          'Sometimes, statements from a parent or friend affirming you\'re free to marry ("affidavits of freedom").',
          'If either of you is not Catholic or not baptized, or was married before, tell the priest at the first meeting. There are standard permissions or processes for these situations, and some take months.',
        ],
      },
      {
        h: 'Choosing the church',
        p: [
          'Not every church will marry couples who aren\'t parishioners. Some cathedrals and popular churches only marry people who live in their diocese, and some ask non-parishioners for a higher fee or offering. Ask about this before you fall in love with a building.',
          'Think about geography too. In the GTA, Toronto, Peel (Mississauga, Brampton), York (Vaughan, Markham) and Durham are in the Archdiocese of Toronto. Halton (Oakville, Burlington, Milton) and Hamilton are in the Diocese of Hamilton. Pick a church within about 20–30 minutes of your reception venue.',
        ],
      },
      {
        h: 'Mass or ceremony outside Mass?',
        p: [
          'If you\'re both Catholic you can marry within a Nuptial Mass (about an hour) or in a ceremony outside Mass (about 30–40 minutes). If one of you isn\'t Catholic, a ceremony outside Mass is often recommended. The choice affects timing, music, readings, and how long guests sit, so decide early with your priest.',
          'Saturday weddings usually happen in the late morning or early afternoon, because many parishes have a Saturday evening Vigil Mass. That creates a gap before an evening reception. You\'ll plan around it on Day 6.',
        ],
      },
      {
        h: 'A realistic Church timeline from now to October',
        list: [
          'This month: register for marriage prep, meet your Ottawa priest, and start contacting churches.',
          'Within 4–6 weeks: confirm the church and date in writing, then book the reception venue around the ceremony time.',
          'Winter: complete the marriage preparation course. Many programs run over several weeks or a single weekend, and popular sessions fill up.',
          'Spring (about 6 months out): pre-nuptial interviews with your priest. Choose readings and talk through the ceremony.',
          'Around May–June (4–6 months out): request new baptismal certificates.',
          'Summer (2–3 months out): your Ottawa parish completes the file and sends it through the chancery if you marry outside the archdiocese. Confirm the wedding parish has received it.',
          'September: meet the wedding parish\'s coordinator or musician, and book the rehearsal.',
          'A week or two before: rehearsal, and confession if you wish. Many couples find it a meaningful part of preparing.',
        ],
      },
      {
        h: 'What it costs on the Church side',
        p: [
          'Parishes usually ask for a fee or a suggested offering for the use of the church. Non-parishioners are often asked for more than registered parishioners. The organist, cantor or choir is usually paid separately, and many couples give the priest a personal gift or honorarium. The marriage preparation course has its own registration fee. None of these is huge on its own, but together they can add up to several hundred dollars or more, so ask each church for its numbers in the first email. The church template does.',
        ],
      },
      {
        h: 'Questions for your first meeting with the priest',
        list: [
          'We may marry in the GTA where our family lives. Will you prepare our file and send it on?',
          'Which marriage preparation programs do you recommend, and when do they start?',
          'What documents do you need from us, and by when?',
          'Should we plan a Nuptial Mass or a ceremony outside Mass?',
          'Would you be willing to celebrate the wedding if we marry elsewhere, and what would that involve?',
        ],
        p: ['Bring both of your baptismal parishes and dates if you know them. It saves a follow-up.'],
      },
      {
        h: 'If one of you isn\'t Catholic, or isn\'t baptized',
        p: [
          'This is common, and the Church has a standard process for it. When a Catholic marries a baptized Christian of another denomination, the priest requests permission for the marriage. When a Catholic marries someone who isn\'t baptized, the priest requests a dispensation. Your priest handles the paperwork through the chancery, but it adds a step, so mention it at your first meeting.',
          'The non-Catholic partner is welcome in marriage preparation and usually finds it useful. You may also be advised to have a ceremony outside Mass, so guests from different backgrounds can take part fully.',
        ],
      },
    ],
    actions: [
      'Register for your Ottawa parish\'s marriage prep this week and ask when the next session starts.',
      'Book your first meeting with your Ottawa priest. Tell him you may marry in the GTA.',
      'Add your home parish name in Settings so church emails include it.',
      'Shortlist 5–10 churches (in both regions if you\'re still deciding) and email them using the church template.',
    ],
  },
  {
    id: 'ottawa-vs-gta',
    day: 2,
    title: 'Ottawa or the GTA? A three-week way to decide',
    why: 'Every booking depends on this choice, and dragging it out costs you dates.',
    sections: [
      {
        h: 'Why you need to decide fast',
        p: [
          'Until you pick a region you can\'t book a church, a venue, or any vendor. October is the most popular wedding month, so dates disappear while you deliberate. The fix isn\'t to rush the decision. It\'s to give it a short, fixed window and collect real information in both places at the same time.',
        ],
      },
      {
        h: 'The questions that actually decide it',
        list: [
          'Who has to travel? Most of your family is in the GTA. Count how many of your 60–80 guests would need a hotel for an Ottawa wedding versus a GTA wedding. Elderly relatives and families with kids weigh more than friends who\'d enjoy a road trip.',
          'Who has to plan? You live in Ottawa. A GTA wedding means planning visits by car or train (roughly 4.5 hours each way by road). Budget at least 2–3 weekend trips: church and venue visits, a tasting, and the rehearsal.',
          'Where is the church you want? For a Catholic couple, the church often anchors the decision. If there\'s a GTA parish that matters to your family, that may settle it.',
          'What does it cost? GTA venues and caterers usually price higher than Ottawa for the same thing. In the venue browser, compare the estimates for your top picks in each region.',
          'What will the day feel like? A wedding near family often feels bigger and warmer. A wedding near your own community and parish can feel more personal to the two of you.',
        ],
      },
      {
        h: 'A simple three-week plan',
        list: [
          'Week 1: email 5–10 churches and 5–10 venues in each region, asking about your candidate dates. Star the venues you like in the venue browser.',
          'Week 2: as replies arrive, record availability on each venue\'s card. Drop anything that has none of your dates or is clearly over budget.',
          'Week 3: compare your Favourites side by side. Visit your top one or two in each region (in person or by video tour). Decide.',
        ],
      },
      {
        h: 'A tie-breaker that works',
        p: [
          'If it\'s still close, score each region from 1 to 5 on four things: guest travel, your planning effort, cost, and how the day will feel. Each of you scores separately, then compare. The point isn\'t the arithmetic. Seeing where you disagree tells you what actually matters to each of you.',
          'Whichever you choose, a hybrid can soften the trade-off. Marry where it makes sense and host a casual dinner for the other side\'s family later, or offer a shuttle or group train booking so travel feels taken care of.',
        ],
      },
      {
        h: 'What the money difference looks like',
        p: [
          'Using the venue browser\'s estimates for about 70 guests (including service and HST): Sala San Marco in Ottawa comes out at roughly $7,000–$9,300 all-in, and Paradise Banquet Hall in Vaughan at roughly $8,600–$12,600. Both are banquet halls with packages. The GTA option isn\'t wildly more expensive, but it uses more of your $10,000 venue-and-food share and leaves less room for surprises.',
          'Look beyond the venue too. GTA photographers, DJs and florists often charge a little more, and for a GTA wedding you\'d add your own travel: gas or train fares and maybe a hotel for planning trips and the wedding weekend. For an Ottawa wedding, the travel cost moves to your guests instead, and some may not come. That trade-off is the real question.',
        ],
      },
      {
        h: 'If you choose the GTA: making long-distance planning easy',
        list: [
          'Do as much as you can by email and video first. Use the venue browser and Outreach to narrow things down before you drive.',
          'Group your in-person visits: see 3–4 venues and 2–3 churches in one weekend, booked back-to-back by area.',
          'Hire a GTA-based day-of coordinator. They can attend walkthroughs you can\'t, and they know local vendors.',
          'Ask a trusted family member in the GTA to be your local point person for small errands like dropping off decor or collecting deliveries.',
          'Pick vendors who are comfortable working remotely and sending video walkthroughs.',
        ],
      },
      {
        h: 'If you choose Ottawa: making it easy for your family',
        list: [
          'Send save-the-dates early, with travel information.',
          'Reserve a hotel room block near the venue (a courtesy block with no penalty is best).',
          'Look into a group booking on the train, or organize car-pools from the GTA.',
          'Consider a casual welcome gathering the night before, or a brunch the morning after, so the trip feels worth it.',
          'Pick a date away from Thanksgiving weekend if many guests have family commitments that weekend.',
        ],
      },
      {
        h: 'Talking it through with your families',
        p: [
          'Parents often have strong feelings about location, especially when one side would travel and the other wouldn\'t. Share your reasoning (cost, guest travel, your planning time) rather than just the decision. If someone is helping pay, ask what matters most to them before you decide, not after. Most families can accept a choice they disagree with if they feel they were heard.',
        ],
      },
      {
        h: 'A scorecard example',
        p: [
          'Here\'s how the tie-breaker might look. Guest travel: GTA 5, Ottawa 2, because most family would need hotels for Ottawa. Your planning effort: Ottawa 5, GTA 2. Cost: Ottawa 4, GTA 3. How the day feels: both 4. The totals come out close: Ottawa 15, GTA 14. That\'s the useful part. When totals are close, the decision comes down to the one row you each care about most. If guest travel matters most to you both, the GTA wins even though it scored lower overall.',
          'Do it separately first, then compare. Couples are often surprised by which row the other person weighted most.',
        ],
      },
      {
        h: 'Seeing venues without driving 4.5 hours',
        list: [
          'Ask for a live video walkthrough on a weekday. Most venues will do it.',
          'Ask for photos of the room set up for a wedding of 60–80 guests, not just their biggest events.',
          'Ask for a sample floor plan and a full package or price list as a PDF.',
          'Read recent reviews that mention the coordinator by name. That tells you who you\'ll actually work with.',
          'Save the in-person visit for your final two choices, and do them on the same weekend.',
        ],
      },
    ],
    actions: [
      'Pick 3–5 candidate dates in Settings (include at least one Friday or Sunday).',
      'Tag every vendor you add as Ottawa or GTA.',
      'Put a decision date on your calendar about three weeks from today.',
    ],
  },
  {
    id: 'budget-20k',
    day: 3,
    title: 'Making $20,000 work for 70 guests',
    why: 'Knowing your real per-guest number stops you wasting time on venues you can\'t afford.',
    sections: [
      {
        h: 'Start with per-guest math',
        p: [
          'Your budget of $20,000 for about 70 guests works out to roughly $285 per guest for everything: venue, food, drinks, photos, attire, flowers, music and the rest. Typically about half of a wedding budget goes to the venue, food, drink and rentals. For you that\'s about $10,000, or roughly $140 per guest all-in.',
          'The trap is that venue price lists are almost never "all-in". Most add a service charge (often 15–20%), and in Ontario 13% HST goes on top of that. Together that\'s about 33% extra. So a $105-per-person package really costs about $140 per guest. That\'s the number the venue browser uses.',
        ],
      },
      {
        h: 'Where the rest goes',
        list: [
          'Photography (and possibly video): the thing couples most often wish they\'d spent more on. Expect a meaningful share.',
          'Attire and alterations: alterations alone can add 10–20% of the dress price.',
          'Music: a DJ with ceremony sound or MC services, plus church musicians.',
          'Flowers and decor: re-use ceremony arrangements at the reception, and lean on candles and seasonal greenery in October.',
          'Church offering or fee, officiant gift, marriage licence (about $140–$180 in Ontario).',
          'A 5% buffer for things you didn\'t plan for: tips, postage, vendor meals, a forgotten rental.',
        ],
      },
      {
        h: 'The levers that make the biggest difference',
        list: [
          'Guest count. It\'s the biggest lever by far. Every 10 guests you cut saves about $1,400 on food and drink alone, plus a share of everything priced per head.',
          'Day of the week. Fridays and Sundays are often 20–30% cheaper than Saturdays in peak season.',
          'Time of day. A lunch or brunch reception after a morning Mass can cost far less than a plated dinner with an open bar.',
          'All-inclusive venues. One price for food, staff, tables, linens and setup removes a dozen line items you\'d otherwise forget.',
          'Bar choices. Beer, wine and a signature cocktail cost much less than a full open bar.',
        ],
      },
      {
        h: 'Cash flow: when the money goes out',
        p: [
          'You won\'t pay $20,000 at once. Most vendors take a deposit at booking (often 25–50% for venues, a fixed retainer for photographers), then instalments, with the balance due 1–4 weeks before the wedding. List every deposit and due date in one place. The Budget tab tracks what you\'ve committed. Add the dates to your calendar too.',
        ],
      },
      {
        h: 'A sample $20,000 split',
        p: ['This is the default split the Budget tab starts with, based on The Knot\'s 2026 Real Weddings Study plus a 5% buffer. It\'s a starting point, not a rule:'],
        list: [
          'Reception venue $4,800, catering and bar $4,400, rentals $800: about $10,000 together.',
          'Photographer $1,400 and videographer $600.',
          'Florist $1,200 and music $1,200.',
          'Dress and alterations $800, suits $300, hair and makeup $400.',
          'Ceremony (church fee, musicians) $400, officiant and licence $300.',
          'Stationery $400, rings $400, cake $400, transport $300, favours and gifts $300.',
          'Planner or coordinator $600, contingency $1,000.',
        ],
      },
      {
        h: 'Where the default split is too low',
        p: [
          'Two lines are tight for Ottawa and Toronto prices. Experienced wedding photographers commonly charge several thousand dollars for a full day, more than the $1,400 the default allows. A day-of coordinator usually costs more than $600 too. If photos and a smooth day are priorities, and for most couples they are, move money into them from lines you care less about: video, flowers, favours, or a smaller cake with a sheet cake in the kitchen.',
          'This is why the Settings page asks for your top 3 priorities. Spend on those and be deliberately plain everywhere else.',
        ],
      },
      {
        h: 'Where couples commonly overspend',
        list: [
          'Small extras that add up: upgraded linens, chair covers, extra decor packages, welcome bags.',
          'Bar upgrades: premium spirits and late-night bar extensions.',
          'Stationery: printed save-the-dates, menus, place cards and programs. Digital save-the-dates are free.',
          'Rush fees, from ordering the dress or invitations late.',
          'Overtime: photographers, DJs and venues charge by the hour if the day runs late.',
        ],
      },
      {
        h: 'Money from family',
        p: [
          'If parents are contributing, have one clear conversation early: how much, when, and whether it comes with expectations (a bigger guest list, a particular church or venue). A gift for a specific item, such as "we\'ll pay for the photographer", is often easier for everyone than a general contribution. Write down what was agreed so nobody has to remember it later.',
        ],
      },
      {
        h: 'When the money actually goes out',
        p: [
          'Here\'s a rough sense of timing for an October 2027 wedding. In the next two months you\'ll pay the big deposits: the venue (often 25–50%), the church offering or deposit, and retainers for the photographer and coordinator. That could be $3,000–$6,000 up front. Over the winter come the dress deposit and other vendor retainers. Spring and summer bring smaller deposits for flowers, cake, hair and makeup, and rings. Most final balances land in the last 2–4 weeks before the wedding, and that\'s usually the biggest single month.',
          'If you\'re saving as you go, work backwards: whatever isn\'t covered by savings or family contributions now needs to be set aside each month until September 2027. Ten months to save a gap of $8,000 means about $800 a month.',
        ],
      },
      {
        h: 'Keep the money in one place',
        list: [
          'Open a separate savings account for the wedding. It makes it obvious what\'s left.',
          'Use one credit card for wedding deposits if you pay it off monthly. It keeps a record and may add purchase protection.',
          'Update the Budget tab whenever you sign something, not at the end.',
          'Agree on a spending limit each of you can approve alone, say $200, and talk about anything above it.',
        ],
      },
    ],
    actions: [
      'Open Budget and adjust each line to your priorities. The total should still equal $20,000.',
      'In Venues, tick "Within budget or a stretch" and star the ones you like.',
      'Decide together: what would you cut first if you go over?',
    ],
  },
  {
    id: 'venue-quote',
    day: 4,
    title: 'How to read a venue quote and contract',
    why: 'Your venue will be your biggest contract, and the expensive surprises hide in the fine print.',
    sections: [
      {
        h: 'Turn every quote into one comparable number',
        p: [
          'Venues price in different ways: a room fee plus catering, a per-person package, or a food and beverage minimum. To compare fairly, ask each venue for an estimated total for your guest count on your date, including service charges and HST. Write that number into the venue\'s card and your Favourites table.',
        ],
      },
      {
        h: 'Terms you\'ll see',
        list: [
          'Food & beverage minimum: the least you must spend on food and drink. If you have fewer guests than expected, you still pay the minimum.',
          'Minimum guest count: you pay for that many guests even if fewer come. Kortright, for example, lists a 100-guest minimum.',
          'Service charge vs. gratuity: often 15–20%, and it may or may not go to the staff. Ask whether tipping is expected on top.',
          'Admin or event fee: a separate percentage some venues add on top of service.',
          'Cake-cutting or plating fee: charged when you bring an outside cake.',
          'Music licence fees: some Ontario venues pass on SOCAN and Re:Sound music licensing fees. They\'re small, but ask.',
          'Exclusivity: whether you must use their caterer, bar or rental suppliers.',
        ],
      },
      {
        h: 'Alcohol',
        p: [
          'Licensed venues serve alcohol themselves. If a venue isn\'t licensed (some halls, barns and parks), you\'ll usually need a Special Occasion Permit from the AGCO, plus trained (Smart Serve) bartenders and liquor liability insurance. Ask which applies before you assume the bar is simple.',
        ],
      },
      {
        h: 'Read the contract for these five things',
        list: [
          'Date, start and end times, and the exact rooms or spaces included (and the rain plan for any outdoor space).',
          'Everything that\'s included, listed item by item. If it isn\'t in writing, it isn\'t included.',
          'The total price with all fees and tax, and how it changes if your guest count changes.',
          'Payment schedule: deposit, instalments and due dates, and whether the deposit is refundable.',
          'Cancellation and postponement: what happens if you cancel, if they cancel, or if something outside anyone\'s control happens.',
        ],
      },
      {
        h: 'Insurance',
        p: [
          'Many venues require you to carry event liability insurance, usually a few hundred dollars for a wedding policy that also covers vendor no-shows and some cancellations. Buy it when you pay your first big deposit.',
        ],
      },
      {
        h: 'Questions to ask on a venue tour',
        list: [
          'Which room would we have for 70 guests, and can we see it set up for a similar event?',
          'Is anyone else having an event at the same time, and will we share entrances, washrooms or noise?',
          'How early can our vendors get in, and when must everything be out?',
          'Is there a quiet room for the couple, and space for photos inside if it rains?',
          'Is there enough parking? Is it accessible for older guests and wheelchairs?',
          'Who will be our contact on the day, and will they be there the whole time?',
          'What does the menu tasting include, and when does it happen?',
        ],
      },
      {
        h: 'What you can often negotiate',
        list: [
          'A lower minimum or price for a Friday, Sunday, or a date they haven\'t filled.',
          'Including small extras: a welcome drink, late-night snack, cake cutting, or upgraded linens.',
          'A smaller room for a smaller guest count, so you aren\'t paying for empty space.',
          'A deposit schedule spread over more instalments.',
          'Bringing your own cake or a specific vendor, with the fee waived.',
        ],
        p: ['Ask politely and in writing, and ask for any agreed change to be added to the contract. "Is there any flexibility on…" is a fair question, especially for dates less than a year away that they still need to fill.'],
      },
      {
        h: 'Comparing two quotes: a worked example',
        p: [
          'Say Venue A quotes $95 per person and Venue B quotes $110 per person, both for 70 guests. Venue A adds an 18% service charge and HST, a $1,000 room fee and a $3 per guest cake-cutting fee. Venue B\'s price already includes service, room and cake cutting, and only adds HST.',
          'Venue A: 70 × $95 = $6,650, plus 18% service ($1,197), plus the room fee ($1,000) and cake cutting ($210), then 13% HST on all of it, comes to about $10,236. Venue B: 70 × $110 = $7,700 plus 13% HST comes to about $8,701. The "more expensive" venue is about $1,500 cheaper. This is why you ask every venue for an all-in total.',
        ],
      },
      {
        h: 'Red flags in a venue contract',
        list: [
          'Price "to be confirmed" closer to the date, or the right to raise prices without a cap.',
          'A deposit described only as "non-refundable" with no mention of what happens if they cancel.',
          'No guaranteed room. Watch for wording like "a suitable space will be provided".',
          'A required vendor list with no prices shown.',
          'A short window to give your final guest count, with no way to reduce it after.',
          'Overtime rates that aren\'t stated, or a hard end time earlier than you expected.',
        ],
        p: ['None of these means you must walk away, but each is worth a polite question and, ideally, a change written into the contract.'],
      },
      {
        h: 'After you sign',
        list: [
          'Save the signed contract and receipts in one shared folder.',
          'Add every payment due date to the Budget tab and your calendar.',
          'Mark the venue "booked" in the Vendors tab. That ticks off the timeline task and updates your budget.',
          'Send a short thank-you to the other venues you were talking to. The "polite no" template does this.',
          'Buy event insurance now, and send the certificate to the venue if they ask for it.',
          'Tell the church your confirmed reception time so the ceremony time lines up.',
        ],
      },
    ],
    actions: [
      'Send "Venue — wedding packages & pricing" to your starred venues.',
      'For each reply, record the all-in quote on the venue card.',
      'Before signing, check the contract against the five points above.',
    ],
  },
  {
    id: 'vendor-order',
    day: 5,
    title: 'Booking the rest of your team, in the right order',
    why: 'Once the church and venue are set, the best vendors for October go quickly.',
    sections: [
      {
        h: 'The order that works with under a year',
        list: [
          '1. Church and reception venue: they set your date and times.',
          '2. Day-of or month-of coordinator: with little planning experience, this is the most useful money you\'ll spend. They also know which local vendors still have dates.',
          '3. Photographer (and videographer, if you want one): they can only shoot one wedding a day, and October Saturdays fill early.',
          '4. Caterer and bar, if the venue isn\'t all-inclusive.',
          '5. DJ or band, plus church musicians.',
          '6. Wedding dress: order by about February 2027, because made-to-order gowns take 4–6 months to make, plus 2–3 months of fittings.',
          '7. Florist, hair and makeup, cake, rentals.',
          '8. Suits, rings, transportation, favours: these can wait until spring.',
        ],
      },
      {
        h: 'Vetting a vendor in 20 minutes',
        list: [
          'Look at full galleries or full event examples, not just highlights.',
          'Read recent reviews on Google and WeddingWire, especially how they handled problems.',
          'Hop on a short video call. Do they listen? Do they ask about your day?',
          'Ask what happens if they\'re sick on your wedding day.',
          'Get the quote in writing with everything included.',
        ],
      },
      {
        h: 'Red flags',
        list: [
          'No written contract, or pressure to pay before you\'ve seen one.',
          'Cash-only, or a deposit that\'s large and non-refundable with nothing booked in return.',
          'Vague answers about what\'s included or what overtime costs.',
          'Slow, careless replies before you\'ve paid. It rarely gets better after.',
        ],
      },
      {
        h: 'Use the app to batch your outreach',
        p: [
          'Add every vendor you\'re considering to a category in the Vendors tab, tagged by region. Then send one personalized email to all of them from Outreach in a single sitting. Each email names the vendor, your dates and guest range, and the right questions for that kind of vendor. Send follow-ups after 5–7 days to anyone who hasn\'t answered.',
        ],
      },
      {
        h: 'Photographer: what to ask',
        list: [
          'How many hours of coverage do we need? For a church ceremony plus reception, usually 8–10 hours, or fewer if you skip getting-ready shots.',
          'Is a second photographer included? It helps for church ceremonies, where one person can\'t be at the front and back at once.',
          'Have you photographed in a Catholic church before? Many churches restrict movement and flash during the ceremony.',
          'How many edited photos, and how soon? Is an album or print credit included?',
          'Can we see two or three complete galleries, ideally from fall weddings?',
        ],
      },
      {
        h: 'Coordinators: three different jobs',
        list: [
          'Full planner: helps from the start, finds vendors and manages the budget. The most expensive option.',
          'Partial planner: joins partway, often after the venue is booked, and helps with vendors and design.',
          'Month-of or day-of coordinator: takes over your plans a few weeks before and runs the day. The best value for most couples on your budget.',
        ],
        p: ['A venue\'s own coordinator looks after the venue\'s part of the day, not yours. They won\'t chase your photographer, cue your DJ for speeches, or make sure Grandma has a ride. That\'s the coordinator\'s job.'],
      },
      {
        h: 'Contracts and deposits for vendors',
        p: [
          'Every vendor should give you a written agreement with the date, hours, what\'s included, total price, deposit, payment dates, and what happens if either side cancels. Pay by a traceable method (e-transfer, cheque or credit card, not cash) and keep receipts. Credit cards can offer extra protection if a vendor disappears.',
          'Write every deposit and balance due date into the Budget tab and your calendar. Missing a final payment date can give a vendor grounds to cancel under the contract.',
        ],
      },
      {
        h: 'Keeping track as replies come in',
        list: [
          'Update each vendor\'s status in the Vendors tab: contacted, replied, quoted, booked or declined.',
          'Write the quote in the vendor row so the Budget tab reflects what you\'ve committed.',
          'Send the "polite no" template to anyone you won\'t book. Vendors appreciate it, and it keeps your inbox clean.',
          'Once a vendor is booked, move on. Second-guessing after signing costs time you don\'t have.',
        ],
      },
      {
        h: 'Dress shopping on a short timeline',
        list: [
          'Book 2–3 bridal appointments within the same week or two in January, so you can compare while it\'s fresh.',
          'Set your budget before you walk in, including alterations, and tell the consultant up front.',
          'Ask each shop for its order deadline for an October wedding, and whether rush fees apply.',
          'Look at sample sales and off-the-rack options. They need no production time and are often discounted.',
          'Book your seamstress early. Fall is their busiest season.',
        ],
      },
      {
        h: 'Music: DJ, band and church musicians',
        p: [
          'For 60–80 guests, a good DJ who also acts as MC is usually the best value. Ask whether they provide a microphone and speakers for speeches, and for an outdoor cocktail hour if you have one. Church music is separate: the parish usually has an organist or cantor and its own guidelines, so book them through the parish.',
          'Give your DJ a short must-play list, a do-not-play list, and the names of anyone making speeches, with how to pronounce them.',
        ],
      },
      {
        h: 'Flowers on a budget',
        p: [
          'Tell your florist your budget first and ask what it can do, rather than starting from photos. October has lovely seasonal options: dahlias, chrysanthemums, greenery and autumn foliage. Spend on the bouquet, which appears in nearly every photo, and keep table arrangements simple with candles. Ask whether ceremony arrangements can be moved to the reception, and check the church\'s rules about flowers and decorations first.',
        ],
      },
    ],
    actions: [
      'Add 3–5 photographers and 2–3 coordinators in your likely region.',
      'Book dress appointments for January.',
      'Send your first batch of photographer and coordinator inquiries.',
    ],
  },
  {
    id: 'day-design',
    day: 6,
    title: 'Designing the day: from church to reception',
    why: 'Your church time and October daylight shape the whole day, including photos and the venue booking.',
    sections: [
      {
        h: 'A sample Saturday',
        list: [
          '9:00 — Getting ready (hair and makeup take longer than everyone expects).',
          '12:30 — Arrive at the church; guests seated.',
          '1:00 — Wedding Mass (about an hour) or ceremony outside Mass (30–40 minutes).',
          '2:15 — Receiving line or family photos at the church.',
          '3:00–4:30 — Couple and wedding party photos at a nearby park or the venue.',
          '5:00 — Cocktail hour at the reception.',
          '6:00 — Dinner, speeches, first dance.',
          '8:00–11:00 — Dancing; late-night snack around 9:30.',
        ],
      },
      {
        h: 'The gap between church and reception',
        p: [
          'Many parishes hold Saturday weddings in the late morning or early afternoon, before the evening Vigil Mass, so there\'s often a 2–4 hour gap before an evening reception. Plan for it: photos for you, and somewhere for guests to go (a hotel lounge, a family home, a light lunch). Out-of-town guests appreciate a printed or website itinerary.',
          'You can also shrink the gap: a lunch or early-afternoon reception, or a venue willing to start cocktails at 3–4 pm. That can also save money.',
        ],
      },
      {
        h: 'October light and weather',
        p: [
          'Sunset in Ottawa and Toronto is roughly 6:45–7:00 pm at the start of October and about 6 pm by the end of the month. Golden hour, the best light for portraits, is the hour before. Schedule outdoor photos before cocktail hour, and pick a date earlier in the month if photos outside matter to you.',
          'Plan for anything from warm sunshine to cold rain. Have an indoor photo backup, umbrellas, and wraps or shawls for the wedding party.',
        ],
      },
      {
        h: 'Keep travel times short',
        p: [
          'Choose a church and reception venue within about 20–30 minutes of each other, and check Saturday traffic. In the GTA, a highway crossing can turn 20 minutes into 50. Note it on your shortlist when you compare venues.',
        ],
      },
      {
        h: 'Planning the ceremony',
        p: [
          'In a Catholic wedding, you usually choose the readings with your priest: an Old Testament reading, a Psalm, a New Testament reading, and the Gospel, which is read by the priest or deacon. Choose people you love to do the first readings. Parishes have guidelines for music during the liturgy, and secular songs are usually kept for the reception, so check with the parish musician before promising a relative a solo.',
          'You\'ll also decide on the processional order, who brings up the gifts if it\'s a Mass, and whether you\'d like a program for guests. Programs help guests who aren\'t Catholic follow along and know when to sit and stand.',
        ],
      },
      {
        h: 'Rehearsal and rehearsal dinner',
        p: ['The rehearsal is usually the evening before, at the church, with the priest or parish coordinator. It takes 30–60 minutes and covers walking in and out, where everyone stands, and the order of the ceremony. Invite the wedding party, readers, parents, and anyone with a role. A simple dinner afterward is traditional but optional. It can be as small as pizza at a parent\'s home.'],
      },
      {
        h: 'Guest comfort in October',
        list: [
          'Plan an indoor or covered option for cocktail hour if any of it is outdoors.',
          'If the venue is outside the city, arrange a shuttle or share a list of taxi and rideshare options.',
          'Serve something warm during the gap: coffee and tea at the venue, or a hot drink station.',
          'Make sure older guests have seats near the action and away from the speakers.',
        ],
      },
      {
        h: 'Choose one point person for the day',
        p: ['Your coordinator, or a calm and organized friend if you don\'t hire one, should hold the timeline, vendor phone numbers, the marriage licence (if you\'re using one), payment envelopes and the emergency kit. Your job on the day is to get married and enjoy it, not to answer the DJ\'s questions.'],
      },
      {
        h: 'The reception, in order',
        list: [
          'Guests arrive for cocktails; the couple joins after photos.',
          'Grand entrance, then grace before the meal. Many Catholic couples ask the priest, a family member or a grandparent to lead it.',
          'Dinner. Plated takes longer than a buffet but keeps everyone seated.',
          'Speeches between courses. Ask each speaker to keep it to 3–5 minutes, and limit the number of speakers.',
          'First dance, then parent dances, then open dancing.',
          'Cake cutting and late-night snack.',
          'Last song and send-off.',
        ],
      },
      {
        h: 'Build in breaks for vendors',
        p: [
          'Photographers, videographers, DJs and coordinators work long days and need a meal. Most contracts require one. Tell your caterer how many vendor meals to plan, and seat vendors near the action so they don\'t miss the first dance while eating.',
        ],
      },
      {
        h: 'A small emergency kit',
        list: [
          'Safety pins, sewing kit, stain remover pen, tape.',
          'Pain reliever, antacids, bandages, tissues.',
          'Phone chargers, a printed timeline and vendor phone numbers.',
          'Snacks and water for the couple and wedding party. Many couples barely eat on the day.',
          'An umbrella or two, and comfortable shoes for later.',
        ],
      },
      {
        h: 'Photos: make a shot list, keep it short',
        p: [
          'Family photos are where wedding days lose the most time. Write a list of the groupings you actually want (for example: couple with each set of parents, each side\'s immediate family, grandparents, wedding party) and give it to your photographer and to one relative on each side who knows everyone. That person gathers people so the photographer isn\'t calling out names. Ten to twelve groupings take about 20–30 minutes.',
          'Ask the church whether photos are allowed inside after the ceremony, and for how long. Many parishes allow a few minutes at the altar before the next event, but some don\'t, so you may need to move outside.',
          'If you want couple portraits in fall colours, pick the location in advance with your photographer and check how long it takes to get there from the church on a Saturday afternoon.',
        ],
      },
    ],
    actions: [
      'Ask each church what ceremony times are possible on your dates.',
      'When comparing venues, note driving time from your top church.',
      'Draft a rough day timeline and share it with your photographer and coordinator once booked.',
    ],
  },
  {
    id: 'guests-paperwork',
    day: 7,
    title: 'Guests, invitations and the legal paperwork',
    why: 'Your guest list decides your budget, and the legal steps are easy to forget until they\'re urgent.',
    sections: [
      {
        h: 'Building a 60–80 guest list',
        list: [
          'Start with must-invite family on both sides, then close friends, then everyone else. Keep an A-list and a B-list.',
          'Set rules together before you look at names: plus-ones (only for long-term partners?), children (family only?), coworkers (none?). Clear rules make hard conversations easier with parents.',
          'Expect roughly 10–20% of invited guests to decline, more for a destination or out-of-town wedding. If you invite 85 you may get 70.',
          'Add guests to the Guests tab with emails so you can send save-the-dates from Outreach.',
        ],
      },
      {
        h: 'Save-the-dates, website and hotel block',
        p: [
          'For an October wedding, send save-the-dates as soon as your date and city are confirmed. October has competing plans (Thanksgiving weekend falls on October 9–11, 2027). A free wedding website (Zola, Joy, The Knot) holds the details, travel info and later the RSVP.',
          'If many guests travel, ask a nearby hotel for a "courtesy block": discounted rooms with no penalty if they aren\'t booked. Formal invitations go out 6–8 weeks before, with RSVPs due about 4 weeks before.',
        ],
      },
      {
        h: 'The marriage licence (Ontario)',
        list: [
          'Apply at a municipal office (or online in many cities). Bring government ID for both of you.',
          'Fees vary by city, roughly $140–$180.',
          'The licence is valid for 3 months (90 days), so apply about 1–3 months before the wedding.',
          'There is no waiting period in Ontario.',
          'A church can sometimes publish banns instead of using a licence. Ask your priest which your parish uses.',
        ],
      },
      {
        h: 'After the wedding',
        p: [
          'The officiant submits your registration to the province. Afterwards, order your official marriage certificate from ServiceOntario; you\'ll need it for any name change on government ID, bank accounts and insurance. Check ServiceOntario\'s current guidance on name changes after marriage before you start, since requirements differ by document.',
          'Finally: thank-you cards within about three months, and a final payment and review for every vendor who did a great job.',
        ],
      },
      {
        h: 'Managing RSVPs',
        list: [
          'Ask for a reply by a fixed date, about 4 weeks before the wedding. Your caterer will need final numbers soon after.',
          'Collect meal choices and dietary needs with the RSVP, not later.',
          'Track replies in the Guests tab as they come in.',
          'A week after the deadline, follow up with everyone who hasn\'t replied. The "RSVP reminder" template in Outreach does this in one go.',
        ],
      },
      {
        h: 'The seating plan',
        p: ['Start the seating plan once most RSVPs are in. Seat immediate family close to you, put older guests away from the speakers, and keep groups who know each other together. Round tables of 8–10 are common. For 70 guests that\'s roughly 8 tables plus yours. Keep it simple: assign tables, not seats, unless you\'re doing a plated dinner with several meal choices. Then place cards help servers know who ordered what.'],
      },
      {
        h: 'Tricky situations',
        list: [
          'Divorced parents: plan seating and photo groupings ahead, and tell your photographer and coordinator quietly.',
          'Requests to add guests: point to your agreed rules and your venue capacity rather than making it personal.',
          'Children: if you\'re not inviting them, say so kindly on the invitation and website, and be consistent.',
          'Guests who don\'t RSVP: count them as "no" after one follow-up, and tell them so politely.',
        ],
      },
      {
        h: 'Registry and gifts',
        p: ['A registry helps guests who want to give you something useful. Keep it to a range of price points, and include a few items under $50. Many couples add a honeymoon or home fund. Put the registry link on your wedding website, not on the invitation itself. Keep a running list of who gave what, so thank-you cards are easy to write.'],
      },
      {
        h: 'What goes on the invitation',
        list: [
          'Who\'s hosting (you, or your parents), and both of your full names.',
          'Date, ceremony time and the church\'s name and address.',
          'Reception venue and start time, if guests are invited to both.',
          'How to RSVP (website, email or card) and the RSVP date.',
          'Your wedding website for details like dress code, hotels and registry.',
        ],
        p: ['If some guests are invited only to the ceremony, or only to the reception, send separate versions so nobody is confused.'],
      },
      {
        h: 'Information for travelling guests',
        p: [
          'Whichever city you choose, some of your 60–80 guests will travel. On your website, list the hotel block and its booking deadline, parking at the church and venue, drive times between the two, and the plan for the gap between ceremony and reception. If you arrange a shuttle, give exact pickup times. Out-of-town guests appreciate a simple welcome note in the hotel or a group chat for updates.',
        ],
      },
      {
        h: 'The week after',
        list: [
          'Return rentals and settle any final vendor balances or tips.',
          'Write reviews for vendors who did well. It helps small businesses more than you\'d expect.',
          'Order your marriage certificate once the registration has been processed.',
          'Start thank-you cards while you still remember who gave what.',
          'Back up your photos when they arrive, in at least two places.',
        ],
      },
      {
        h: 'Your wedding website, step by step',
        list: [
          'Home: your names, date, city, and a short welcome.',
          'Schedule: ceremony and reception times and addresses, with a note about the gap in between.',
          'Travel: the hotel block, parking, and directions between the church and venue.',
          'RSVP: meal choices and dietary needs, once invitations go out.',
          'Registry and FAQ: dress code, whether children are invited, and who to contact with questions.',
        ],
        p: ['Most free wedding sites let you send an email or text with the link, so updating the site and pointing guests to it saves dozens of individual questions in the final month.'],
      },
    ],
    actions: [
      'Each of you writes a first draft guest list, then merge them.',
      'Agree on your rules for plus-ones and children.',
      'Set up a free wedding website once your date and city are confirmed.',
    ],
  },
]

const wordCount = (a: Article) =>
  [a.title, a.why, ...a.sections.flatMap((x) => [x.h, ...(x.p ?? []), ...(x.list ?? [])]), ...a.actions].join(' ').split(/\s+/).length

/** reading time at a comfortable ~200 words per minute */
export const readMinutes = (a: Article) => Math.max(1, Math.round(wordCount(a) / 200))
