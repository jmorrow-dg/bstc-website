// Checks community-offer classification against src/data. Does not refresh
// the open-programme feed and does not write files.
import { readFileSync } from "node:fs";

const perks = JSON.parse(readFileSync(new URL("../src/data/perks.json", import.meta.url), "utf8"));
const members = JSON.parse(
  readFileSync(new URL("../src/data/member-offers.json", import.meta.url), "utf8")
);
const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/app/perks/page.tsx", import.meta.url), "utf8");
const home = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const refresh = readFileSync(new URL("./refresh-perks.mjs", import.meta.url), "utf8");

const errors = [];
const fail = (message) => errors.push(message);

const expected = {
  available_now: [
    "zendesk-partner",
    "apollo-community",
    "circleback",
    "carta-referral",
    "beehiiv",
    "close-crm",
    "sendpulse",
    "monday",
    "granola-community",
  ],
  coming_soon: ["riverside", "jepto", "transferchain", "pictory"],
  in_discussion: [
    "clevertap",
    "slack-community",
    "fraudblocker",
    "airwallex-community",
    "algolia-community",
    "worldfirst",
    "jam-doughnut",
    "gumlet",
  ],
};

const publicClaimUrls = new Set([
  "https://sendpulse.com/startup",
  "https://monday.com/gp/startups-partners",
  "https://go.granola.ai/josh-morrow",
]);

const byStatus = Object.fromEntries(Object.keys(expected).map((status) => [status, []]));
for (const perk of members.perks) {
  if (!byStatus[perk.member_status]) fail(`${perk.id} has unexpected member_status ${perk.member_status}`);
  else byStatus[perk.member_status].push(perk.id);
  if (perk.type !== "member") fail(`${perk.id} is not type member`);
  if (perk.code || perk.member_code || perk.coupon) fail(`${perk.id} publishes a code field`);
  if (perk.claim_url && !publicClaimUrls.has(perk.claim_url)) {
    fail(`${perk.id} publishes a claim URL that is not a public application page`);
  }
  const blob = JSON.stringify(perk);
  if (/[—–]/.test(blob)) fail(`${perk.id} contains an em or en dash`);
  if (/partner_account|zendesk\.com\/lp|dub\.co|dashboard/i.test(blob)) {
    fail(`${perk.id} publishes a private or partner application URL`);
  }
  if (/@/.test(blob)) fail(`${perk.id} contains an email address`);
  const blobForNames = [...publicClaimUrls].reduce(
    (text, url) => text.replaceAll(url, ""),
    blob
  );
  if (/\bJosh\b|D&G|davidandgoliath|Areebi|FounderPass|David & Goliath/i.test(blobForNames)) {
    fail(`${perk.id} contains a private name`);
  }
  if (/#B8860B/i.test(blob)) fail(`${perk.id} uses the gold colour`);
}
for (const [status, ids] of Object.entries(expected)) {
  const got = byStatus[status] || [];
  if (got.join() !== ids.join()) fail(`${status}: expected ${ids.join(", ")} but got ${got.join(", ")}`);
}

const text = (id) => JSON.stringify(members.perks.find((p) => p.id === id) || null);
const circle = text("circleback");
if (/Remote Builders/.test(circle)) fail("Circleback must not claim Remote Builders coverage");
if (!/first six months/.test(circle)) fail("Circleback must say first six months");
if (!/first-time/.test(circle)) fail("Circleback must be limited to first-time customers");
if (!/No funding required/.test(circle)) fail("Circleback must say no funding is required");
if (!/not open/.test(circle)) fail("Circleback claiming must stay closed");

const zendesk = text("zendesk-partner");
if (!/up to \$25k/.test(zendesk)) fail("Zendesk must say up to $25k");
if (/US\$/.test(zendesk)) fail("Zendesk must not assert US dollars");
if (!/Remote Builders and BSTC/.test(zendesk)) fail("Zendesk must name Remote Builders and BSTC");
if (!/not open on this page/.test(zendesk)) fail("Zendesk link must stay unpublished");
if (!/five help centres/.test(zendesk)) fail("Zendesk must keep the help centre term");

const riverside = text("riverside");
if (!/riverside\.com/.test(riverside) || /riverside\.fm/.test(riverside)) {
  fail("Riverside must use riverside.com and not riverside.fm");
}
if (!/first payment/.test(riverside)) fail("Riverside must be the first payment only");
if (!/Business plan is not included/.test(riverside)) fail("Riverside must exclude the Business plan");
if (!/Remote Builders coverage is not confirmed/.test(riverside)) {
  fail("Riverside must say Remote Builders coverage is not confirmed");
}
if (!/not published here/.test(riverside)) fail("Riverside claim route must stay unpublished");
if (!/"member_status":"coming_soon"/.test(riverside)) fail("Riverside must be coming soon");

const apollo = text("apollo-community");
if (!/annual plans/.test(apollo)) fail("Apollo must be limited to annual plans");
if (!/up to 5 seats/.test(apollo)) fail("Apollo must keep the 5 seat cap");
if (!/20 or fewer employees/.test(apollo)) fail("Apollo eligibility must stay at 20 or fewer employees");
if (!/including Remote Builders/.test(apollo)) fail("Apollo must record Remote Builders coverage");
if (!/not published here/.test(apollo)) fail("Apollo application link must stay unpublished");

const carta = text("carta-referral");
if (!/Request an introduction through the community before you sign/.test(carta)) {
  fail("Carta must ask for an introduction through the community before signing");
}
if (/route is pending/.test(carta)) fail("Carta must not say the route is pending");
if (!/not apply retroactively/.test(carta)) fail("Carta must say the offer is not retroactive");
if (!/under \$1 million/.test(carta) || !/under 25 stakeholders/.test(carta)) {
  fail("Carta Launch threshold must say under 25 stakeholders");
}
if (/25 or fewer|25 stakeholders or fewer/.test(carta)) fail("Carta must not keep the old stakeholder cutoff");
if (!/Remote Builders coverage was confirmed/.test(carta)) fail("Carta must record Remote Builders coverage");

const beehiiv = text("beehiiv");
if (!/20% off their first 3 months/.test(beehiiv)) fail("beehiiv benefit is missing");
if (/trial|commission|Dub/i.test(beehiiv)) fail("beehiiv copy includes an unsourced or non-member term");
if (!/not a BSTC-exclusive deal/.test(beehiiv)) fail("beehiiv must stay a standard partner programme");
if (!/Apply through the community partner link/.test(beehiiv)) fail("beehiiv must use the generic partner-link status");
if (!/not a member benefit/.test(beehiiv)) fail("beehiiv must keep the partner reward off the member benefit");

if (members.perks.some((p) => p.id === "apify" || p.company === "Apify")) fail("Apify must be removed from BSTC");

const close = text("close-crm");
if (!/30% off for 12 months/.test(close)) fail("Close must say 30% off for 12 months");
if (/35%/.test(close)) fail("Close must not keep the 35% example");
if (!/Message us to claim/.test(close)) fail("Close must be claimed by messaging us");
if (/"claim_url"/.test(close)) fail("Close must not publish a code or claim URL");

const sendpulse = text("sendpulse");
if (!/\$5,000 Startup Grant for 1 year/.test(sendpulse)) fail("SendPulse grant is missing");
if (!/under 3 years old/.test(sendpulse)) fail("SendPulse must say under 3 years old");
if (!/not ecommerce/.test(sendpulse)) fail("SendPulse must exclude ecommerce");
if (!/No prior paid plan/.test(sendpulse)) fail("SendPulse must require no prior paid plan");
if (!/https:\/\/sendpulse\.com\/startup/.test(sendpulse)) fail("SendPulse must link the public startup page");
if (!/\$20 bonus/.test(sendpulse)) fail("SendPulse must mention the $20 bonus");
if (!/messaging us/.test(sendpulse)) fail("SendPulse bonus must be claimed by messaging us");
if (/https?:\/\/\S*coupon/i.test(sendpulse)) fail("SendPulse must not publish the coupon URL");

const monday = text("monday");
if (!/6 months free/.test(monday)) fail("Monday.com must say 6 months free");
if (/18%/.test(monday)) fail("Monday.com must not keep the 18% example");
if (!/venture-backed startups only/.test(monday)) fail("Monday.com must say venture-backed startups only");
if (!/https:\/\/monday\.com\/gp\/startups-partners/.test(monday)) fail("Monday.com must link the public startups page");
if (!/"bootstrapped_ok":false/.test(monday)) fail("Monday.com must not be marked bootstrapped OK");

const granola = text("granola-community");
if (!/1 month free/.test(granola)) fail("Granola must say 1 month free");
if (/Message us to claim/.test(granola)) fail("Granola must not still say message us to claim");
if (!/https:\/\/go\.granola\.ai\/josh-morrow/.test(granola)) {
  fail("Granola must use the approved referral claim link");
}
if (!/"claim_route":"direct"/.test(granola)) fail("Granola claim route must be direct");
if (/Granola Business|1 year free/.test(granola)) fail("Granola must not keep the example offer");

const jepto = text("jepto");
if (!/Six months free/.test(jepto)) fail("Jepto must say six months free");
if (!/provided when members ask/.test(jepto)) fail("Jepto must say the code is provided when members ask");
if (!/not published/.test(jepto)) fail("Jepto code must stay unpublished");

const transfer = text("transferchain");
if (!/60% off Drive Teams/.test(transfer)) fail("TransferChain must say 60% off Drive Teams");
const pictory = text("pictory");
if (!/20% off monthly and annual plans/.test(pictory)) fail("Pictory must say 20% off monthly and annual plans");

for (const id of expected.in_discussion) {
  const blob = text(id);
  if (/\d+\s*%|\$\s?\d|£\s?\d|€\s?\d|US\$/.test(blob)) fail(`${id} states a discount figure`);
  if (/"claim_url"/.test(blob)) fail(`${id} publishes a claim URL`);
}
const jam = text("jam-doughnut");
if (!/UK only/.test(jam)) fail("Jam Doughnut must be labelled UK only");

const amplitude = perks.perks.find((p) => p.id === "amplitude");
if (!amplitude) fail("Amplitude was removed");
if (!/40% off the annual Plus plan/.test(amplitude?.offer || "")) {
  fail("Amplitude year 2 must name the annual Plus plan");
}
if (amplitude?.member_status !== "available_now") fail("Amplitude must be available now");

const cartaLaunch = perks.perks.find((p) => p.id === "carta");
if (!/under 25 stakeholders/.test(cartaLaunch?.eligibility || "")) {
  fail("Carta Launch eligibility must say under 25 stakeholders");
}
if (/25 stakeholders or fewer|25 or fewer/.test(cartaLaunch?.eligibility || "")) {
  fail("Carta Launch must not keep the old cutoff");
}
if (cartaLaunch?.member_status !== "available_now") fail("Carta Launch must be available now");

const fibery = perks.perks.find((p) => p.id === "fibery");
if (!fibery || fibery.type !== "open") fail("Fibery must be an open programme");
if (!/six months of Fibery Pro free/.test(fibery?.offer || "")) fail("Fibery offer wording is missing");
if (fibery?.claim_url !== "https://fibery.com/startup-program") fail("Fibery must link its startup programme page");
if (fibery?.member_status !== "available_now") fail("Fibery must be available now");
if (typeof fibery?.value_usd === "number") fail("Fibery must not invent a dollar value");

for (const id of ["granola", "close-crm", "monday", "worldfirst"]) {
  const row = perks.perks.find((p) => p.id === id);
  if (row && (row.type === "exclusive" || row.type === "local")) {
    fail(`${id} example card is still in perks.json`);
  }
}
if (perks.perks.some((p) => p.company === "Apify")) fail("Apify is still in perks.json");

const openai = perks.perks.find((p) => p.id === "openai");
if (!openai) fail("OpenAI example was removed");
if (openai?.status !== "unavailable") fail("OpenAI must be unavailable");
if (openai?.offer !== "2 Years Business Free") fail("OpenAI example offer was thinned");
if (!/declined on 4 Nov 2026/.test(openai?.status_note || "")) fail("OpenAI decline note is missing");
if (/negotiat/i.test(openai?.status_note || "")) fail("OpenAI note must not say we are negotiating");

const open = perks.perks.filter((p) => p.type === "open");
const examples = perks.perks.filter((p) => p.type === "exclusive" || p.type === "local");
const partner = open.filter((p) => p.claim_route === "partner").length;
if (open.length !== 146) fail(`open programmes changed: ${open.length}`);
if (examples.length !== 58) fail(`example listings changed: ${examples.length}`);
if (partner !== 18) fail(`partner routes changed: ${partner}`);
for (const [id, headline] of [
  ["zendesk", "6 months free Zendesk Suite"],
  ["apollo", "50% off Apollo for 12 months"],
  ["carta", "Free cap table and SAFEs"],
]) {
  const row = open.find((p) => p.id === id);
  if (!row) fail(`open programme ${id} was removed`);
  else if (row.headline !== headline) fail(`open programme ${id} was thinned`);
}

const ids = [...perks.perks, ...members.perks].map((p) => p.id);
const dup = ids.filter((id, index) => ids.indexOf(id) !== index);
if (dup.length) fail(`duplicate ids: ${dup.join(", ")}`);

if (/none are agreed/i.test(perks.note + refresh + llms + page + home)) {
  fail("a public source still says none are agreed");
}
if (/None are live yet/.test(home)) fail("home still says no member deals are live");
if (/35% off Annual Plans/.test(JSON.stringify(perks) + JSON.stringify(members))) {
  fail("the Close 35% example copy is still present");
}
if (/18% off annual subscriptions/.test(JSON.stringify(perks) + JSON.stringify(members))) {
  fail("the Monday.com 18% example copy is still present");
}

function noun(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const [y, m, d] = perks.checked.split("-").map(Number);
const checked = `${d} ${months[m - 1]} ${y}`;
const negotiating = examples.filter((p) => p.status !== "unavailable").length;
const unavailable = examples.filter((p) => p.status === "unavailable").length;
const sentence = [
  `${open.length} open startup programmes (each checked on the vendor's own page by ${checked}; ${open.length - partner} you apply for direct, ${partner} through a partner referral).`,
  `12 available now (9 community offers and 3 public programmes), 4 coming soon and 8 in discussion.`,
  "Private codes and unique coupon links stay off this page.",
  `${noun(negotiating, "example listing is", "example listings are")} still being negotiated, each labelled Example, and ${noun(unavailable, "example is", "examples are")} not currently available.`,
].join(" ");
if (!llms.includes(sentence)) fail(`llms.txt is missing the derived perks sentence:\n${sentence}`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(sentence);
console.log("member offer checks passed");
