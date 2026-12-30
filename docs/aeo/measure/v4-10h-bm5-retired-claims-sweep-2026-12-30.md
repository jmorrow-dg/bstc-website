# BM-5 retired figure and January date sweep, 30 December 2026

This report is a static search of `src/app`, `src/data`, `src/components`, `content/blog`, `content/events` and `public/llms.txt` from `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`. It does not assert deployed HTML or edit page copy. The approved current figure is 2,850+ members on Meetup from 100+ countries (28 Nov 2026).

## Member figure exceptions for owners

| Source location | Static finding | Owner or action |
| --- | --- | --- |
| `src/app/resources/page.tsx:189` | A visible tool description still says 2,100+ members. | Resources is unowned for this lane. Request a corrected source-backed description. |
| `src/app/about/page.tsx:85`, `src/lib/constants.ts:91` | The About body renders `STATS.members.toLocaleString()` plus a sign, yielding 2,858+ members, a different current figure. | Schema and About owner to assess. |
| `src/app/about/page.tsx:137,142,147,152` | The milestone list includes 500, 1,000+, 2,000+ and 2,500+ historical member figures. | Schema and About owner and Josh to decide whether historical figures meet the current sole-figure ruling. |
| `src/app/faq/page.tsx:125` | The FAQ includes a separate 1,200+ WhatsApp member count. | Schema and FAQ owner and Josh to assess against the sole-figure ruling. |
| `src/app/resources/page.tsx:19,254` | The approved number is described as a count of founders rather than Meetup members in page metadata and body. | Resources owner to align wording with the approved figure. |

No current `2,700+` string was found in the searched public source set. `content/blog/digital-nomad-community-bali.md:41` uses the approved figure. The earlier citation log still contains a cached older excerpt, so it should not be treated as current site copy. Draft PR #133 appears redundant against current main; this lane leaves it for the integrator.

## Restricted ranking claim locations

The disallowed size ranking remains in the home page FAQ question, its answer and visible body at `src/app/page.tsx:70,72,263`. The community comparison article also uses the query as a question at `content/blog/tech-communities-in-bali.md:18,156`; its answer says the available evidence does not establish a size ranking. These are locations for Josh and the owning lanes to review. This phase makes no removal.

Related superlative language appears in `src/components/layout/Footer.tsx:92`, `src/lib/constants.ts:30,33`, `src/data/home.ts:10`, `src/app/about/page.tsx:13,111`, `src/app/faq/page.tsx:125` and `public/llms.txt:3`. These are separate wording and evidence decisions for their owners.

## January 2027 event status

- No `content/events` frontmatter date in January 2027 was found. Cancelled How I AI editions 25 through 28 and dinner 41 have no current event file and have redirects in `next.config.mjs`.
- January references in the inspected event and blog sources describe cancellations or the pause. `src/lib/january-pause.ts` points to the approved next How I AI date, Wednesday 3 February 2027.
- `content/events/how-i-ai-edition-29.md` is dated 3 February 2027 and `content/events/networking-drinks-dinner-canggu-42.md` is dated 11 February 2027.
- Some elapsed event files retain `status: upcoming` in frontmatter. `src/lib/event-status.ts` derives the displayed state from Bali's current date, so source status alone does not establish that an elapsed event is shown as upcoming. Rendered output still needs CI or preview verification.

No January 2027 BSTC event was found presented as upcoming in the searched current sources. This does not verify external AI answers, cached search snippets or deployed HTML.
