// Sign in to the members' area, from the site header (desktop and the phone
// menu). Off until MEMBERS_APP_URL holds the members' area's full https
// address: while it's "", the header has no Sign in link and renders exactly
// as it did before (11 Nov 2026). Joining never needs it: /join stays open to
// everyone, with no account.
//
// Plain JavaScript, so scripts/sign-in-link.test.mjs can import it with no
// build step.

// Switching it on is its own PR: set this, and change the "it ships" test in
// scripts/sign-in-link.test.mjs to expect the same address. Open the address
// first: only the https check below runs on it, so a wrong host still builds.
//
// On since 30 Nov 2026: the members' area's sign-in page, one sign-in for
// both communities. The link goes straight there, with no redirect on the
// way. The address people type is remotebuilders.io/login, which leads to the
// same page. The footer's Connect list carries the same link, beside Join.
/** @type {string} */
export const MEMBERS_APP_URL = "https://members.remotebuilders.io/app/signin";

export const SIGN_IN_LABEL = "Sign in";

// The footer's Connect list names where the same link goes: the member
// portal, the one name for the members' place on both sites (30 Nov 2026).
// The header and /members keep "Sign in", a short link beside its context.
export const PORTAL_LABEL = "Member portal";

/**
 * The header's Sign in link, or null while no address is set. A value that
 * isn't a full https address throws, so a typo fails the build instead of
 * quietly hiding the link or sending people somewhere else.
 * @param {string | null | undefined} value
 * @returns {{ label: string, href: string } | null}
 */
export function signInLink(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  let url = null;
  try {
    url = new URL(raw);
  } catch {
    // Not a full address: refused below.
  }
  if (url?.protocol !== "https:") {
    throw new Error(
      `MEMBERS_APP_URL in src/lib/members-app.mjs must be a full https:// address, or "" for no Sign in link. It is "${raw}".`,
    );
  }
  return { label: SIGN_IN_LABEL, href: url.href };
}
