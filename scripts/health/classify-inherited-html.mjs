// A dated capture is an owner-routing baseline, not a release exemption.
// Match each recorded issue at most once so added duplicates stay new.
export function classifyInheritedHtmlIssues(issues, recorded) {
  const remaining = new Map();
  for (const issue of recorded) remaining.set(issue, (remaining.get(issue) ?? 0) + 1);
  const inherited = [];
  const newIssues = [];
  for (const issue of issues) {
    const count = remaining.get(issue) ?? 0;
    if (count) {
      inherited.push(issue);
      remaining.set(issue, count - 1);
    } else {
      newIssues.push(issue);
    }
  }
  return { inherited, newIssues };
}
