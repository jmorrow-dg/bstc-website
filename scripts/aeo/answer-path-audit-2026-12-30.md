# BSTC AI answer path audit, 30 December 2026

Static source inspection of `origin/main` at `7c8aca49f3885be5520779a8eed0e42819359cec`. The cached 26 December baseline misses L160 (apply to sponsor BSTC), L155 (sponsor cost) and Q14 (investor events).

| Question | Current source path | Gap for PR owners |
| --- | --- | --- |
| L160 sponsor application | `/sponsors` has a visible application FAQ and FAQPage JSON-LD from the same data. It links to `/sponsors/apply`, which has its own canonical. | `public/llms.txt` links to `/sponsors` but does not link directly to `/sponsors/apply`. Add a direct application path after overlap resolution. |
| L155 sponsor cost | `/sponsors` has visible prices and an FAQ answer generated from `SPONSOR_CONFIG.tiers`, dated 27 December 2026. | `/faq` says there are three tiers but gives no price path or direct cost question. Prefer a link to the current `/sponsors` prices over copying amounts into other pages. |
| Q14 investor events | `/faq#meet-investors-bali` has a visible answer and FAQPage JSON-LD. `public/llms.txt` links to that anchor and to `/blog/investor-events-in-bali`. | The FAQ answer includes a weekly room size claim that needs a source check. PR #135 edits the investor event guide. |

The sponsor FAQ in `/faq` uses the acronym in its question without expanding Bali Startup & Tech Community. The `/sponsors` questions already use the full name. PR #80 owns `/faq`; PRs #51, #69 and #80 overlap `public/llms.txt`. No sponsor, application, FAQ or llms file was edited in this phase.
