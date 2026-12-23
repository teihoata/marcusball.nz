// The address the status checker asks for each project. GitHub being up says nothing about a project
// that only links there, so those need a `health` address of their own or get no status.
export const statusTargets = (projects) => Object.fromEntries(projects
  .map((p) => [p.id, p.health || (/^https:\/\/github\.com\//.test(p.url) ? null : p.url)])
  .filter(([, url]) => url));
