# Blog Topics Backlog (BSTC AEO/SEO Content Engine)

How this works: two queues.

1. **Evergreen queue (`## Queue` below).** The scheduled content agent picks the **topmost unchecked topic**, drafts the post, commits and pushes it. When picked, the line is checked off so the next run picks the next one. Always keep 20+ topics queued. Evergreen SEO/AEO posts on SEA founder topics.

2. **Signals queue (`## Signals queue` at bottom).** Weekly timely news-react posts. The automated agent does NOT pick from this queue. Triggered by a human (or a separate signal run) when a news event lands. These refill the "This Week's Signal" slot on the homepage and feed BSTC Weekly.

## Editorial rules (the agent must follow)

- 1,200 to 2,200 words. Real depth, not fluff.
- Target a specific long-tail SEO query and one AEO question (a clear question with a clear, scannable answer in the first 200 words).
- Frontmatter must include: title, slug, date (today's date in YYYY-MM-DD), author "Josh Morrow", authorRole "Founder, BSTC", category, readTime, tags, excerpt, seo.title, seo.description, seo.keywords (6-10 keywords).
- Use H2 and H3 generously. Tables and bullet lists where the data fits.
- Include a TL;DR section near the top.
- End with an internal-link CTA to /events, /community, or /join, and link to 1-2 related posts on the BSTC blog.
- No em dashes anywhere. Use colons or commas.
- No emojis. No "in this article" preamble. Get to the point.
- British/international English (organisation, optimise, behaviour).
- Filename: `<slug>.md` in `content/blog/`.
- Slug is kebab-case, lowercase, no year unless the topic is dated.
- Before creating a page, check the current blog, event and city owners plus open PRs for the same search intent. Upgrade an existing owner in place when it already answers the question. Use dated primary sources for legal, tax, grant, price and programme facts; leave unsupported claims out and record `source needed`.

## Queue (top of list runs next)

- [x] How much does it cost to live in Bali as a founder in 2026 (real numbers from BSTC members)
- [x] Bali vs Chiang Mai vs Lisbon for founders: an honest comparison
- [x] The Bali founder's tax guide: residency, NHR alternatives, and how to stay compliant
- [x] How to find a technical co-founder in Bali
- [x] Setting up a PT PMA in Indonesia: the real founder playbook
- [x] Best Bali villas for founder retreats and team offsites
- [x] How to run a hackathon in Bali: lessons from BSTC Hackathon Edition #1
- [x] Bali angel investors: who's actually writing cheques in 2026
- [x] The SEA founder's guide to Singapore VCs: who invests, cheque sizes, how to pitch
- [x] Jakarta vs Bali for founders in 2026: capital, talent, and lifestyle compared
- [x] Bangkok for tech founders: the honest 2026 guide (cost, visas, ecosystem)
- [x] Manila vs Cebu: where should English-speaking founders build in the Philippines
- [x] Kuala Lumpur for founders: the underrated SEA hub (MDEC, tax, visas) (existing `/bali-vs/kuala-lumpur` owns this; lane 2 source review requested)
- [x] Ho Chi Minh City vs Hanoi: two founder hubs, two very different plays
- [x] Da Nang for founders: Vietnam's quiet builder city (existing `/bali-vs/da-nang` owns this; lane 2 source review requested)
- [x] How to hire engineers in Vietnam in 2026 (salaries, channels, EOR vs entity)
- [x] How to hire engineers in the Philippines in 2026 (Cebu, Manila, remote)
- [x] Tax residency playbook for SEA founders: Indonesia, Singapore, Thailand compared
- [x] The state of Southeast Asia VC: who's deploying, what stage, what thesis
- [x] Pre-seed to Series A in Southeast Asia: a 2026 founder's playbook
- [x] Cross-border team setup in Southeast Asia: PT PMA vs Singapore Pte Ltd vs EOR
- [x] The state of crypto and Web3 in Bali (2026)
- [x] How to raise a pre-seed round from Southeast Asia (covered in the pre-seed to Series A owner guide)
- [x] Building an AI agency in Bali: the BSTC operator playbook (expanded the existing AI agency owner guide)
- [x] Why Singapore founders are relocating to Bali in 2026 (unverified trend; bounded decision section added to existing Bali owner guide)
- [x] Best cafes in Canggu for founder deep work (expanded the existing Canggu owner guide with sourced cafe conditions)
- [x] How to hire your first 5 employees as a solo founder in Bali (source-led first-five guide and role worksheet, 14 Dec 2026)
- [x] How to build distribution from Bali when your customers are in the US (buyer and channel experiment guide, 14 Dec 2026)
- [x] B2B SaaS pricing strategies for founders in emerging markets (buyer-led metric, packaging and cross-border payment guide, 14 Dec 2026)
- [x] Visa runs are dead: the new reality of staying in Bali long-term (absolute claim unsupported; current visa-run decision section added to existing visa owner guide)
- [x] How to get Indonesian press coverage for your startup (verified newsroom routes and source-led pitch workflow, 14 Dec 2026)
- [x] How to host a tech event in Bali: venues, sponsors, logistics (distinct meetup-hosting checklist and venue worksheet, 14 Dec 2026)
- [x] Indonesia's e-commerce founder boom: who's winning in 2026 (bounded 2026 market map; no unsupported all-platform winner ranking)
- [x] The Bali founder's guide to mental health and avoiding burnout (WHO and health-authority sourced work-and-support guide, 14 Dec 2026)
- [x] How to find a co-working space that matches your work style (decision sheet added to existing coworking owner guide, 14 Dec 2026)
- [x] Building a Discord vs WhatsApp community in Southeast Asia (current platform-source comparison and opt-in pilot guide, 14 Dec 2026)
- [x] How to write a technical job post that actually attracts senior engineers (senior-role post template added to existing developer hiring owner guide, 14 Dec 2026)

- [x] Customer discovery across Indonesia, the Philippines and Vietnam: a country-by-country interview plan (source-led interview and paid-pilot guide, 14 Dec 2026)
- [x] Selling a first B2B pilot to a Southeast Asian enterprise: procurement and evidence checklist (buyer map, vendor evidence and paid end decision, 14 Dec 2026)
- [x] Indonesian-language user research for a startup product: recruitment, consent and testing (task and language research plan, 14 Dec 2026)
- [x] Hiring software engineers in Thailand: role, pay-source and employer checks (current Jobsdb and ministry sources, 14 Dec 2026)
- [x] Hiring software engineers in Malaysia: role, pay-source and employer checks (Jobstreet, EPF, PERKESO and 2026 pass distinction, 14 Dec 2026)
- [x] Hiring software engineers in Singapore: role, pay-source and employer checks (Jobstreet, CPF and MOM pass distinction, 14 Dec 2026)
- [x] Vietnam founder visa and company setup: official routes and adviser questions (current e-visa and March 2026 investment-law distinction, 14 Dec 2026)
- [x] Philippine company options for overseas founders: official registration and adviser questions (SEC and BOI source-led guide, 14 Dec 2026)
- [x] Singapore startup grants and programmes: current eligibility and application routes (Startup SG and September 2026 EDGE transition, 14 Dec 2026)
- [x] Indonesian startup grants and programmes: current official routes and limits (BRIN, P2MW and Komdigi route/status checks, 14 Dec 2026)
- [x] Philippine startup support programmes: current official routes and limits (November 2026 DICT rules and dated DOST calls, 14 Dec 2026)
- [x] Thailand startup support programmes: current official routes and limits (December 2026 NIA/depa windows and ownership checks, 14 Dec 2026)
- [x] Vietnam startup support programmes: current official routes and limits (2026 strategy, NATEC and closed NIC cohort, 14 Dec 2026)
- [x] Product analytics for a pre-seed Southeast Asian startup: a small-team measurement plan (event dictionary, cohort and privacy checks, 14 Dec 2026)
- [x] Evaluating an AI customer-support workflow in Indonesian: quality and human review (review-first test set and escalation rubric, 14 Dec 2026)
- [x] Cloud-cost controls for an early-stage AI startup: usage and margin worksheet
- [x] Cybersecurity basics for a remote founder team: access, backup and recovery plan
- [x] Multilingual onboarding for a Southeast Asian SaaS product: research and test plan
- [x] Accessibility checks for a Southeast Asian startup website: practical launch checklist
- [x] Cross-border B2B contract questions for a Southeast Asian founder: scope, data and payment
- [x] Building a partner channel in Southeast Asia from Bali: a measured pilot
- [x] Email versus messaging support for Southeast Asian SaaS customers: channel test
- [x] Launching a new product in Southeast Asia: a source-led market-entry experiment
- [x] Customer interview synthesis for AI founders: evidence, consent and decision log

## Next evergreen questions (source check and owner-page check required)

- [x] How does an Indonesian startup search and file a trademark? Use the current DGIP route and separate search, filing and approval.
- [x] When should a founder register software copyright in Indonesia? Check DGIP's current process and distinguish registration from ownership.
- [x] What should an Indonesian SaaS founder verify before accepting QRIS payments? Check Bank Indonesia rules and provider terms, without promising eligibility.
- [x] How should a Bali-based SaaS team collect payments from overseas business customers? Compare actual provider terms, currency and tax questions with the existing pricing and contract owners.
- [x] What data-transfer questions should an Indonesian startup ask before using an overseas cloud service? Check current PDP rules and the security owner before a new page.
- [x] What BIR registration steps apply to a new Philippine digital startup? Use current BIR guidance and separate company formation from tax registration.
- [x] How does a Philippine startup verify a benefit under the Innovative Startup Act? Use the current implementing agencies and live application notices, not the act alone.
- [x] What is the difference between Vietnam's investment registration and enterprise registration certificates? Use current official investment and business-registration sources.
- [x] What personal-data obligations should a Vietnam startup check before collecting user research? Use current official rules and the existing user-research owner.
- [x] How do Thailand BOI digital incentives differ from startup grants? Compare the current BOI and NIA/depa routes without adding programme ceilings together.
- [x] What are the Singapore ACRA annual-return and company-secretary checks for a new founder company? Use current ACRA guidance and check the cross-border structure owner.
- [x] How should a Singapore SaaS startup document consent and notice under the PDPA? Use PDPC guidance and check the existing contract and onboarding owners (purpose-by-purpose record added to product-analytics owner, 14 Dec 2026).
- [x] Which tax questions arise when a Southeast Asian SaaS startup sells cross-border subscriptions? Use each relevant tax authority; do not imply one regional VAT or GST rule (country-source questions added to contract owner, 14 Dec 2026).
- [x] How should an early SaaS team compare cards and local payment methods in one Southeast Asian market? Check current payment-provider and central-bank terms for that country (Indonesia card-versus-QRIS buyer test added to QRIS owner, 14 Dec 2026).
- [x] What should a founder test before launching a low-bandwidth mobile product in Southeast Asia? Use official performance and accessibility guidance plus a real user test (mobile task protocol added to multilingual-onboarding owner, 14 Dec 2026).
- [x] What should a founder ask counsel before agreeing to equity vesting across borders? Explain the diligence questions without asserting one jurisdiction's default terms (cross-border vesting brief added to co-founder owner, 14 Dec 2026).
- [x] How can a startup request a customer reference without exposing confidential data? Check contract and consent boundaries and the first-enterprise-pilot owner (reference approval workflow added to pilot owner, 14 Dec 2026).
- [x] How should a multilingual SaaS team test onboarding messages in Indonesian, Filipino and Vietnamese? Expand the existing multilingual-onboarding owner if it already covers the task (three-locale comprehension protocol added, 14 Dec 2026).
- [x] What evidence should a small vendor keep for a first enterprise security questionnaire? Check the first-pilot and remote-team-security owners before drafting (dated evidence register added to pilot owner, 14 Dec 2026).
- [x] How should a SaaS founder set support hours and an escalation promise across time zones? Check the email-versus-messaging support owner first (staffed-window and escalation protocol added, 14 Dec 2026).
- [x] How should an AI support team record consent and retention for an evaluation set? Check the existing Indonesian-language AI-support owner first (case-provenance and deletion record added, 14 Dec 2026).
- [x] Which payment, FX and renewal clauses deserve a founder's review in a cross-border B2B contract? Expand the contract owner if it already answers the question (full-invoice scenario added to contract owner, 14 Dec 2026).
- [x] How should a Bali event organiser plan accessibility and photo consent before publishing a listing? Check the event-hosting owner and current venue conditions first (venue-verification and photo-choice protocol added; no unverified venue claim, 14 Dec 2026).
- [x] What is a source-backed way to compare founder coworking day passes in Canggu? Refresh the existing coworking owner with dated first-party prices and access terms (existing coworking owner already has BWork and PUCO first-party pass prices, access terms and 14 Dec 2026 source dates; owner retained).

## Next evergreen questions to research

Each item needs a current owner-page and primary-source check before drafting. Upgrade an existing owner when it can answer the question; do not create a duplicate page or imply that an event, price, grant, investor or venue is confirmed without a dated source.

- [x] How can a Bali founder compare a coworking day pass with a café work session for calls? Check live first-party access and minimum-spend terms, then expand the coworking owner (neighbourhood owner now compares dated day-pass/focus-room terms with cafe access; no unlisted cafe minimum spend asserted, 14 Dec 2026).
- [x] What should a Canggu founder verify before booking a coworking meeting room for a buyer call? Check the venue's current booking, cancellation and privacy terms (first-party room listings and unknown cancellation/privacy terms added to neighbourhood owner, 14 Dec 2026).
- [x] How should a founder plan a first visit to a BSTC event from a coworking space? Use only current event listings and actual travel details; check the event and coworking owners (live-status and real-route checklist added to networking owner, 14 Dec 2026).
- [x] What evidence should a founder record after a community introduction before calling it a lead? Use the owned-signup definition and the networking owner; do not infer conversion from attendance (permission-based follow-up and owned-signup distinction added, 14 Dec 2026).
- [x] How can a founder compare a Bali founder meetup and an investor event without promising access to capital? Check current listings and the investor guide (angel owner already separates free founder conversation from formal network submission and pitch-day selection; no new claim, 14 Dec 2026).
- [x] What should a Bali founder put in a two-minute investor introduction? Check the investor-readiness owner and source any claims about the audience or outcome (invited-conversation outline added to investor-readiness owner without new audience or outcome claims, 14 Dec 2026).
- [x] How should a first-time guest ask permission before sharing an event photo or contact? Check the event-hosting and networking owners and applicable privacy guidance (event-hosting owner covers photo choices; networking owner covers permission before sharing contacts, 14 Dec 2026).
- [ ] What should a founder verify before taking a remote-work call from a Bali villa? The Canggu guide now gives a property-specific trial-call and backup checklist with an exact FAQ (22 Dec 2026); actual property and connectivity evidence is still source needed, so no villa is ranked or claimed reliable.
- [ ] How should a founder plan a rainy-season backup for a Bali team offsite? Use current venue terms and weather authority data; check the retreat owner.
- [x] What should an overseas founder ask before using a Bali registered address for a company? Check current official registration rules and the PT PMA owner (OSS address-change source and adviser checklist added to PT PMA owner, 14 Dec 2026).
- [x] How should an Indonesian startup prepare a trademark class list before filing? Check current DGIP class guidance and the trademark owner (DJKI classification-system worksheet added to trademark owner, 14 Dec 2026).
- [x] What should a startup retain as evidence of original software authorship? Check DGIP copyright guidance and the software-recordal owner (existing recordal owner already lists repository/release, creators, assignments, third-party licences, receipt and exact submitted version; no duplicate copy, 14 Dec 2026).
- [ ] How should a small Indonesian SaaS team reconcile QRIS payments with invoices? Check current provider reports and the QRIS owner (owner covers the method; a live merchant report still needs a permitted check before this item is complete).
- [x] How can a first enterprise pilot define a support boundary before procurement? The pilot owner now has a support-boundary worksheet and exact FAQ, linked to the support and contract owners; no unmeasured service-level promise was added (14 Dec 2026).
- [ ] What should a founder ask a buyer before proposing usage-based SaaS pricing? Check the pricing owner and test a real invoice scenario.
- [x] How should a startup calculate the staff cost of manual support before adding AI drafts? The Indonesian AI-support owner now has a same-issue cost-per-correct-resolution worksheet and exact FAQ linked to the support-channel owner; no unmeasured savings claim was added (14 Dec 2026).
- [x] What should a pre-seed founder do when an activation event changes definition mid-test? The product-analytics owner now has a versioned cohort-break process and exact FAQ; it forbids an unsupported before-and-after lift (14 Dec 2026).
- [x] How can a team ask users about a translated error message without leading them? The multilingual onboarding owner now uses neutral prompts after a triggered error, with W3C form-check guidance and locale-by-locale retest (14 Dec 2026).
- [x] What should an Indonesian-language research plan do with participant recordings after synthesis? The research owner now has a retention-and-deletion review, copy inventory and exact FAQ, tied to the official PDP Law and qualified case-specific review (14 Dec 2026).
- [x] What should a remote founder team test in a backup-restore drill? The security owner now includes a coordinated data, application and settings restore, task check and runbook test, citing current ACSC guidance (14 Dec 2026).
- [x] How should a founder separate partner introductions from paid referrals in a channel pilot? The existing partner-channel owner already separates permitted introductions, fee triggers, lead registration and buyer consent, and links the contract owner; no duplicate page or copy was needed (14 Dec 2026).
- [x] What should a Southeast Asian startup verify before citing a public grant as available? The existing Thailand grant owner records official NIA/depa windows, entity/shareholding tests, programme mechanisms and a live-notice recheck; both issuer pages were rechecked 14 Dec 2026. Other markets still require their own agency check before a current claim.
- [x] How should a founder record the date and source of a market-size claim in an investor deck? The investor-readiness owner now has a source-row method and exact FAQ, citing World Bank DataBank metadata without inventing a market total (14 Dec 2026).
- [x] What should a startup ask a customer before publishing an anonymised pilot result? The first-pilot owner already distinguishes a private reference, anonymous result, named quote, logo and case study; it asks the authorised buyer to approve the exact claim and checks contract, confidentiality and privacy terms (14 Dec 2026).
- [ ] How should a founder verify an event that appears differently on two organiser platforms? The How I AI history guide now uses Edition 24's archived cancellation and replacement as a comparison method with an exact FAQ (22 Dec 2026); current live listings and organiser confirmation are still needed before suggesting travel or RSVP.
- [x] What can an event recap say when no attendee count or photo permission has been recorded? The How I AI history owner now labels elapsed listings as archives, limits them to sourced date/venue/planned format and withholds actual recap, count and photo claims pending evidence (14 Dec 2026).
- [x] How can a founder test whether a coworking room's advertised WiFi supports a real call? The existing Canggu founder guide now gives a booked-room trial call with the actual laptop, app and headset at the planned hour, plus a tested mobile-data fallback; it makes no speed or reliability ranking (27 Dec 2026).
- [x] What should a founder check before putting a public investor name in a fundraising guide? The existing angel-investor owner requires current identity, mandate and application-route evidence, keeps unverified Bali angels out, and says a community encounter cannot imply BSTC endorsement (14 Dec 2026).
- [ ] How should a product team set a multilingual support handoff for an urgent account issue? The onboarding owner now gives a test-account exercise for each language and the support owner covers staffed hours and escalation. A product team must still exercise its real support route and record the result before this is complete (27 Dec 2026).
- [x] How should a startup record which legal entity issued each cross-border SaaS invoice? The existing contract and pricing owners distinguish legal seller, invoice issuer, buyer, payment and settlement currencies, and require market-specific tax review; no duplicate page was needed (14 Dec 2026).

## Evidence needed or owned by another PR

These remain editorial candidates, but the scheduled agent must not treat the claims as verified or pick them without the missing records or overlap clearance.

- How BSTC vetted 12 dev shops in Indonesia: needs the vetting record and permission to name firms.
- Indonesian banking comparison: `banking-in-bali-for-foreigners` is in flight with #71 and #51; no competing page until those PRs resolve.
- Community-led growth from BSTC's first 2,500 members: the figure is retired and there is no measured lessons record.
- BSTC monthly event open books: needs actual budgets and permission to publish them.
- Bali solo-founder economy trends report: needs a defined Bali sample and methodology.
- Twelve months of How I Build with AI lessons: needs session transcripts or organiser notes and consent.

## Recently published (auto-appended by the agent)

- 2026-04-08 - best-coworking-spaces-bali-founders-2026
- 2026-04-08 - hiring-developers-indonesia-founders-guide-2026
- 2026-04-08 - cost-of-living-bali-founder-2026
- 2026-04-08 - bali-vs-chiang-mai-vs-lisbon-founders-2026
- 2026-04-09 - bali-founder-tax-guide-2026
- 2026-04-10 - find-technical-cofounder-bali
- 2026-04-14 - pt-pma-indonesia-founder-playbook-2026
- 2026-04-15 - best-bali-villas-founder-retreats-team-offsites-2026
- 2026-04-16 - how-to-run-tech-hackathon-bali-operator-playbook
- 2026-04-20 - bali-vs-jakarta-for-founders-2026
- 2026-04-20 - singapore-vcs-guide-southeast-asia-founders-2026
- 2026-04-23 - end-of-subsidised-ai-claude-code-pricing-sea-founders-2026

## Signals queue (weekly timely posts)

Signals are news-react posts tied to a specific triggering event. They refill the "This Week's Signal" slot on the homepage and feed BSTC Weekly. The automated agent does NOT pick from this queue. A human (or a separately triggered signal run) picks the best-fit item when the triggering event happens.

Signal editorial rules:

- 800 to 1,500 words. Shorter than evergreen. Punchy.
- Publish within 48 hours of the triggering event. Stale signals are worthless.
- Category must be "thought-leadership" (the homepage signal module filters on this).
- Frontmatter otherwise identical to evergreen rules above.
- Structure in this order: news lede (what happened in 2 paragraphs), TL;DR bullets, why it happened, why it matters, what it specifically means for Southeast Asia founders, 3-5 step actionable takeaway, 1-sentence close.
- If you cannot tie the signal to the SEA founder lens in the first third of the post, it is not a BSTC signal. Skip it.
- Include a comparison table or stat callout near the top. Signals get screenshotted and shared; give the reader something to screenshot.
- Reference primary sources (Anthropic docs, GitHub changelog, research PDFs, etc.) not aggregator commentary.
- Same style constraints: no em dashes, no emojis, British English, no preamble.

Candidate signals (top runs next when the trigger fires):

- [ ] GitHub Copilot moves agent mode to token-based billing: the parallel signal to Claude Code leaving Pro
- [ ] Mozilla Thunderbolt for SEA teams: why self-hosted enterprise AI just became viable in Jakarta, Bangkok, HCMC
- [ ] Chinese frontier coding models for SEA founders in 2026: GLM-4.6 vs Kimi K2 vs Qwen 3.x compared on real tasks
- [ ] What BSTC members actually pay for AI in 2026: community survey on tools, spend, and pricing trajectory
- [ ] OpenAI Codex rate-limit tightening: the third data point in the AI subsidy unwind
- [ ] The PwC 2026 AI Performance Study read for SEA founders: where the 74% of gains are actually landing

## Recently published signals (auto-appended)

- 2026-04-23 - end-of-subsidised-ai-claude-code-pricing-sea-founders-2026

## Held tracked-question answers, 21 December 2026 (needs-josh)

These are editorial drafts for existing owner pages, not topics for the scheduled writer and not approved site copy. Josh's typed SHIP in the main Grok Bot chat is required before any visible copy merge. Keep frontmatter FAQ answers identical to the visible answers if applied, and give each new `/join` placement a distinct `src` token. Do not create a second page for these questions.

The source snapshot is `origin/main` at `bc0bee7193524ff241eda4accf9b45d1794758a8` and draft #39 at `3ce39d9f140241943b4d3b2a91dc465d186d5927`. Main's #113 cancelled How I AI Editions 25 to 28 and Drinks & Dinner #41 on 21 December, redirecting their routes; its next scheduled pages are Edition 29 on 3 February 2027 and dinner #42 on 11 February. Draft #39 still contains the cancelled January files and is conflicting with main. The 20 December B4 candidate that names Edition 25 on 6 January is superseded for event dates. This was checked from source and the merged PR record only; no live listing was opened under the static-only machine guard.

### B4 owner: `/blog/digital-nomad-community-bali` after #102 and #51 release it

Place the direct answer near the top, then include the same answer in frontmatter FAQ and a visible FAQ section. These exact questions are missing from both the main source and #39. Wording below is **needs-josh** and date-neutral until the next first-party listing check.

| Tracked question | Held direct answer draft |
| --- | --- |
| Q09: Where do digital nomads network in Bali? | Digital nomads building a business can meet founders at BSTC's free Canggu builder nights and networking dinners. Check the current `/events` calendar for a dated gathering and its RSVP route before travelling. A coworking desk is a place to work, not a reservation for a founder event. Guests order and pay for their own food and drinks. |
| Q10: I'm a remote founder moving to Bali. How do I meet other founders? | Choose a dated BSTC event in Canggu, follow its current RSVP instructions, say what you are building without a hard pitch, and follow up with people who want to stay in touch. Join through `/join` for the community chat. Check immigration and work conditions separately for your own activities. |
| Q11: Which coworking spaces in Canggu have founder events? | At the 14 December 2026 source check, BWork's calendar showed a founder mastermind for 2 December, already past. That listing does not establish a future event at BWork or any other workspace. Check each space's current calendar for a dated session. BSTC's free Canggu builder gatherings have their own listings on `/events`; a desk pass is not an event RSVP. |
| Q12: What's the best community for remote entrepreneurs in Bali? | No verified comparison establishes one best community for every remote entrepreneur. If you are building a business and want in-person founder conversations in Canggu, check BSTC's dated, free event listings and its community format. Compare those with other groups' current calendars and your own goals before choosing where to return. |

### B5 owner: `/blog/bali-angel-investors-2026`

Draft #39 already contains the three exact questions below in frontmatter FAQ and visible H2 answer sections. The blog template emits FAQPage from that frontmatter; the answers match the visible wording in the static source check. Main has no FAQ entries on this page. Keep these entries as the **needs-josh** draft, and bring Q13 closer to the top: its visible question starts about 339 body words in, while Q15 and Q14 start about 127 and 242 words in. No claim of a verified Bali angel directory, guaranteed investor attendance or a current BSTC pitch slot should be added.

| Tracked question | Held FAQ answer already in #39 |
| --- | --- |
| Q13: How can I meet angel investors in Bali? | Start with founder conversations at a current event, then verify any investor's identity, mandate and interest before sharing a deck. BSTC does not publish a verified directory of Bali-based angels or promise investor attendance at a given night. |
| Q14: Are there VCs or investor events in Bali? | Check current event listings and the organiser's published programme for a named investor or a pitch slot. BSTC's Canggu events are community gatherings, not investment meetings. A regional investor network may offer a separate application process. |
| Q15: Where can I pitch my startup in Bali? | BSTC events in Canggu are for conversations, not formal pitch slots, and the rule is no hard selling. Check the BSTC events calendar for the next free gathering. For a formal pitch process, check a network's own application and selection criteria. |

### Main #113 integration record, 22 December 2026

Draft #39 merged `origin/main` normally at `231c7a1694fbe16c3732fdf37143a4be2766a663`. The five cancelled January source files stayed deleted, and main's redirects stayed in `next.config.mjs`. The content corrections below were committed at `989892d3fee23ea3cf3b7ac69027befa60d8c803`. This is a source-level reconciliation; the exact-head rendered route gate remains unrun under the swap restriction. No merge to main is authorised without Josh's typed SHIP.

| File or owner path | Proposed resolution |
| --- | --- |
| `content/events/how-i-ai-edition-25.md` through `how-i-ai-edition-28.md` | Resolved all four modify/delete conflicts in favour of main #113's cancellations. Their old routes keep main's redirects to `/how-i-build-with-ai`. |
| `content/events/networking-drinks-dinner-canggu-41.md` | Resolved the fifth modify/delete conflict in favour of main #113's cancellation. Its old route keeps main's redirect to `/drinks-and-dinner`. |
| `content/blog/how-i-ai-editions-history.md` | Replaced the four January upcoming links with a dated cancellation table, kept their former dates for context, and named Edition 29 on 3 February as the next confirmed listing. No elapsed night is described as a verified recap. |
| `content/events/networking-drinks-dinner-canggu-40.md` | Replaced the link calling cancelled #41 the next dinner with a cancellation note and a link to the current dinner calendar. |
| `content/blog/digital-nomad-community-bali.md` | The saved B4 owner candidate mentions Edition 25 on 6 January. That example is superseded; use current dated listings after #102/#51 set the merge order and a source recheck is allowed. |
| `content/blog/best-tech-events-bali.md`, `meet-founders-in-bali.md`, `tech-communities-in-bali.md` | #102 owns overlapping date language. Replace fixed Wednesday or expired December examples with a date-bound current calendar path; resolve #102's seven content conflicts without copying retired counts. |
| `src/app/events/page.tsx`, `src/app/how-i-build-with-ai/page.tsx` | Lane 2 schema owner: the static `every Wednesday` text is inaccurate during the announced January break. Preserve dynamic next-event selection, and update metadata and answer wording through that owner. |
