// Tests for the Sign in link: src/lib/members-app.mjs, rendered by the header
// (src/components/layout/Navbar.tsx), the footer
// (src/components/layout/Footer.tsx) and the /members page, and the /login,
// /signin and /sign-in redirects in next.config.mjs. Run with the rest: npm test
//
// The address and redirect checks need no dependencies. The header, footer and
// /members checks render the real components with React, so they need the
// site's own dependencies (npm install) and are skipped without them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as membersApp from "../src/lib/members-app.mjs";

const { MEMBERS_APP_URL, signInLink } = membersApp;
const ADDRESS = "https://members.example.com/app";

test("no address set means no Sign in link", () => {
  for (const unset of ["", "   ", null, undefined]) {
    assert.equal(signInLink(unset), null, JSON.stringify(unset));
  }
});

test("a set address is the link, exactly", () => {
  assert.deepEqual(signInLink(ADDRESS), { label: "Sign in", href: ADDRESS });
  assert.deepEqual(signInLink(` ${ADDRESS}\n`), { label: "Sign in", href: ADDRESS }, "spaces around it are dropped");
  assert.equal(signInLink(`${ADDRESS}?from=bstc`).href, `${ADDRESS}?from=bstc`);
});

test("an address that isn't a full https one fails loudly instead of hiding the link", () => {
  for (const bad of ["members.example.com/app", "/app", "http://members.example.com/app", "javascript:alert(1)", "mailto:hello@example.com"]) {
    assert.throws(() => signInLink(bad), /must be a full https:\/\/ address/, bad);
  }
});

test("the value the site ships with is empty or a full https address", () => {
  assert.doesNotThrow(() => signInLink(MEMBERS_APP_URL));
});

// On since 30 Nov 2026: the members' area's sign-in page, one sign-in for both
// communities. Changing or removing it is its own PR, which changes this test
// too, so the link never moves as a side effect of some other change.
const SHIPPED = "https://members.remotebuilders.io/app/signin";
test("it ships on: MEMBERS_APP_URL is the members' area's sign-in page", () => {
  assert.equal(
    MEMBERS_APP_URL,
    SHIPPED,
    "Sign in has moved. That's its own PR, which changes this test to expect the new address.",
  );
});

// The addresses members type (30 Nov 2026): /login, /signin and /sign-in go to
// the same sign-in page as the link, with a temporary 307. This site drops a
// trailing slash (trailingSlash is off), so each fires in one hop; /login/ gets
// Next's 308 to /login first.
const DOORS = ["/login", "/signin", "/sign-in"];
test("/login, /signin and /sign-in are temporary redirects to the sign-in page", async () => {
  const { default: config } = await import("../next.config.mjs");
  assert.notEqual(config.trailingSlash, true, "with a trailing slash on, these sources would cost a second hop");
  const rules = (await config.redirects()).filter((r) => DOORS.includes(r.source));
  assert.deepEqual(rules, DOORS.map((source) => ({ source, destination: SHIPPED, permanent: false })));
  const rewrites = await config.rewrites();
  assert.ok(!rewrites.some((r) => DOORS.some((door) => r.source.startsWith(door))), "no rewrite takes them");
  for (const door of DOORS) {
    assert.equal(existsSync(fileURLToPath(new URL(`../src/app${door}`, import.meta.url))), false, `src/app${door}: a page there would sit behind the redirect`);
  }
});

// The header checks.
const require = createRequire(import.meta.url);
const optional = (name) => {
  try {
    return require(name);
  } catch {
    return null;
  }
};
const ts = optional("typescript");
const React = optional("react");
const jsxRuntime = optional("react/jsx-runtime");
const server = optional("react-dom/server");
const skip = ts && React && jsxRuntime && server ? false : "needs the site's dependencies (npm install)";
const source = (path) => fileURLToPath(new URL(path, import.meta.url));

// Compiles a .ts or .tsx file to CommonJS and runs it with only the imports given.
function run(file, imports) {
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const compiled = { exports: {} };
  const importer = (id) => {
    if (!(id in imports)) throw new Error(`${file} imports ${id}, which this test doesn't provide`);
    return imports[id];
  };
  new Function("require", "module", "exports", outputText)(importer, compiled, compiled.exports);
  return compiled.exports;
}

// next/link, rendered with a mark, so a plain <a> (DESKTOP, PHONE, FOOTER) is
// told apart from it: Sign in links another site, with no prefetch.
const Link = ({ href, children, ...rest }) => React.createElement("a", { href, "data-next-link": "", ...rest }, children);

// The real Navbar as HTML, with MEMBERS_APP_URL set to `address`. menuOpen
// renders the phone menu open: it's the header's only state, and starts false.
function header(address, { menuOpen = false } = {}) {
  const react = menuOpen
    ? { ...React, useState: (initial) => React.useState(initial === false ? true : initial) }
    : React;
  const { default: Navbar } = run(source("../src/components/layout/Navbar.tsx"), {
    react,
    "react/jsx-runtime": jsxRuntime,
    "next/link": { __esModule: true, default: Link },
    "next/navigation": { usePathname: () => "/" },
    "lucide-react": { Menu: () => null, X: () => null },
    "@/lib/constants": run(source("../src/lib/constants.ts"), {}),
    "@/lib/members-app.mjs": { ...membersApp, MEMBERS_APP_URL: address },
  });
  return server.renderToStaticMarkup(React.createElement(Navbar));
}

// The real Footer as HTML, with MEMBERS_APP_URL set to `address`.
function footer(address) {
  const { default: Footer } = run(source("../src/components/layout/Footer.tsx"), {
    "react/jsx-runtime": jsxRuntime,
    "next/link": { __esModule: true, default: Link },
    "@/lib/constants": run(source("../src/lib/constants.ts"), {}),
    "@/lib/members-app.mjs": { ...membersApp, MEMBERS_APP_URL: address },
    "./NewsletterSignup": { __esModule: true, default: () => null },
  });
  return server.renderToStaticMarkup(React.createElement(Footer));
}

// The real /members page as HTML, with MEMBERS_APP_URL set to `address` and an
// empty member list.
async function membersPage(address) {
  const { default: MembersPage } = run(source("../src/app/members/page.tsx"), {
    "react/jsx-runtime": jsxRuntime,
    "@/lib/schema": { getBreadcrumbSchema: () => ({}) },
    "@/lib/og": { withShareCard: (metadata) => metadata },
    "@/lib/rb-directory": {
      MIN_INDEXABLE_MEMBERS: 1,
      RB_DIRECTORY_URL: "https://remotebuilders.io/directory/",
      getBaliMembers: async () => ({ ok: true, members: [] }),
    },
    "@/lib/members-app.mjs": { ...membersApp, MEMBERS_APP_URL: address },
  });
  return server.renderToStaticMarkup(await MembersPage());
}

const DESKTOP = `<a href="${ADDRESS}" class="gl-top-signin">Sign in</a>`;
const PHONE = `<a href="${ADDRESS}" class="gl-btn gl-btn-line">Sign in</a>`;
// The footer names the place it opens (30 Nov 2026): the member portal.
const FOOTER = `<li><a href="${ADDRESS}" target="_blank" rel="noopener noreferrer">Member portal</a></li>`;
const MEMBERS = `<p class="gl-head-signin">Already a member? <a class="gl-link" href="${ADDRESS}">Sign in</a></p>`;
const count = (html, part) => html.split(part).length - 1;
const connect = (html) => html.slice(html.indexOf('aria-labelledby="fc-connect"'), html.indexOf("</nav>", html.indexOf('aria-labelledby="fc-connect"')));

test("unset, the header has no Sign in link, on desktop or in the phone menu", { skip }, () => {
  for (const menuOpen of [false, true]) {
    const html = header("", { menuOpen });
    assert.match(html, /Join the community/, "the header rendered");
    assert.equal(html.includes('id="mobile-menu"'), menuOpen, "the phone menu is open only when asked");
    assert.doesNotMatch(html, /\bsign ?in/i, "no link, class or anything else of it");
  }
});

test("set, the desktop header and the phone menu both link the address", { skip }, () => {
  const closed = header(ADDRESS);
  assert.equal(count(closed, ADDRESS), 1, "with the phone menu closed, only the desktop link");
  assert.ok(closed.includes(`${DESKTOP}<a href="/join?src=nav" `), "just before Join the community");

  const open = header(ADDRESS, { menuOpen: true });
  const menu = open.slice(open.indexOf('id="mobile-menu"'));
  assert.equal(count(menu, PHONE), 1);
  assert.ok(menu.includes(`>Join the community</a>${PHONE}`), "under the menu's Join the community");
});

test("set, the link is all that changes in the header", { skip }, () => {
  for (const menuOpen of [false, true]) {
    const on = header(ADDRESS, { menuOpen });
    const off = header("", { menuOpen });
    assert.equal(on.replace(DESKTOP, "").replace(PHONE, "").replace(" gl-top-row--signin", ""), off);
  }
});

test("a mistyped address stops the header rendering, so the build fails", { skip }, () => {
  assert.throws(() => header("members.example.com/app"), /must be a full https:\/\/ address/);
});

test("unset, the footer has no member portal link", { skip }, () => {
  const html = footer("");
  assert.match(html, /aria-labelledby="fc-connect"/, "the footer rendered");
  assert.doesNotMatch(html, /\bsign ?in|member portal/i);
});

test("set, the footer's Connect list links the address right after Join, as a plain <a> named Member portal", { skip }, () => {
  const html = footer(ADDRESS);
  assert.equal(count(html, ADDRESS), 1, "once in the footer");
  assert.equal(count(connect(html), FOOTER), 1, "in Connect");
  assert.ok(connect(html).includes(`>Join</a></li>${FOOTER}`), "just after Join");
});

test("set, the link is all that changes in the footer", { skip }, () => {
  assert.equal(footer(ADDRESS).replace(FOOTER, ""), footer(""));
});

// "Members" in the menu opens /members, a page about the Bali members: members
// coming back get one line there, under the head's buttons.
test("unset, /members has no sign-in line", { skip }, async () => {
  const html = await membersPage("");
  assert.match(html, /Join and get your profile/, "the page rendered");
  assert.doesNotMatch(html, /Already a member|\bsign ?in/i);
});

test("set, /members says \"Already a member? Sign in\" under the head's buttons, as a plain <a>", { skip }, async () => {
  const html = await membersPage(ADDRESS);
  assert.equal(count(html, ADDRESS), 1);
  assert.ok(html.includes(`See the full member directory</a></div>${MEMBERS}`), "straight after the head's buttons, in the head");
  assert.ok(html.indexOf(MEMBERS) < html.indexOf('id="mem-title"'), "above the member list");
  assert.equal((await membersPage(ADDRESS)).replace(MEMBERS, ""), await membersPage(""), "the line is all that changes");
});

test("as shipped, the header, the phone menu, the footer and /members all link the sign-in page directly", { skip }, async () => {
  const at = (part) => part.split(ADDRESS).join(SHIPPED);
  assert.ok(header(MEMBERS_APP_URL).includes(at(DESKTOP)), "desktop header");
  assert.ok(header(MEMBERS_APP_URL, { menuOpen: true }).includes(at(PHONE)), "phone menu");
  assert.ok(connect(footer(MEMBERS_APP_URL)).includes(at(FOOTER)), "footer");
  assert.ok((await membersPage(MEMBERS_APP_URL)).includes(at(MEMBERS)), "/members");
});
