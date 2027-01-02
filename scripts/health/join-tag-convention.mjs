import { createHash } from "node:crypto";

const MAX_LENGTH = 60;
const TOKEN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function proposedJoinTag(route, position) {
  if (route !== "/" && !/^\/[a-z0-9]+(?:[a-z0-9/-]*[a-z0-9])?$/.test(route)) {
    throw new Error(`Invalid route: ${route}`);
  }
  if (!TOKEN.test(position)) throw new Error(`Invalid position: ${position}`);
  const page = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  if (!TOKEN.test(page)) throw new Error(`Invalid page slug: ${page}`);
  const full = `${page}-${position}`;
  if (full.length <= MAX_LENGTH) return full;
  const digest = createHash("sha256").update(`${route}\n${position}`).digest("hex").slice(0, 12);
  const suffix = `-${position}-${digest}`;
  const prefix = page.slice(0, MAX_LENGTH - suffix.length).replace(/-+$/, "");
  if (prefix.length < 8) throw new Error(`Position leaves no page prefix: ${position}`);
  return `${prefix}${suffix}`;
}

export function joinTagCollisions(entries) {
  const seen = new Map();
  const collisions = [];
  for (const { route, position } of entries) {
    const tag = proposedJoinTag(route, position);
    const key = `${route}\n${position}`;
    const previous = seen.get(tag);
    if (previous && previous !== key) collisions.push({ tag, first: previous, second: key });
    seen.set(tag, key);
  }
  return collisions;
}
