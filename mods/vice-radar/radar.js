// Pure radar logic: no imports from "herdr", so node can test it.

// Only the bottom of the screen: the conversation above may quote the same words.
export function parseLimits(screen) {
  const tail = String(screen).split("\n").filter((l) => l.trim()).slice(-6).join("\n");
  const five = tail.match(/5h (\d+)%(?:\s*↺\s*(\w+))?/);
  const week = tail.match(/7d (\d+)%/);
  if (!five && !week) return null;
  const ctx = tail.match(/[▬▭]{10} (\d+)%/);
  return { h5: five ? Number(five[1]) : null, h5Reset: five?.[2] ?? null, d7: week ? Number(week[1]) : null, ctx: ctx ? Number(ctx[1]) : null };
}

// Whose screen has the freshest numbers: a working agent redraws its status line, an idle one keeps an old one.
export const readOrder = (agents) => agents.filter((a) => a.app?.startsWith("claude"))
  .sort((a, b) => (b.status === "working") - (a.status === "working") || b.seq - a.seq);

// Junctions of the roads in art/map.svg (map coordinates). The player stands at the bottom middle.
export const PLAYER = { x: 240, y: 84 };
const SPOTS = [[208, 56], [272, 28], [208, 28], [272, 56], [176, 56], [304, 56], [240, 28], [176, 84], [304, 28], [208, 84], [272, 84], [176, 28]];
const RANK = { blocked: 0, working: 1, done: 2 };

export const placeDots = (agents) => [...agents]
  .sort((a, b) => (RANK[a.status] ?? 3) - (RANK[b.status] ?? 3))
  .slice(0, SPOTS.length)
  .sort((a, b) => a.address.localeCompare(b.address))
  .map((a, i) => ({ address: a.address, status: a.status, x: SPOTS[i][0], y: SPOTS[i][1] }));

// seq grows with every change, so the smallest blocked one has waited longest.
export const routeTarget = (agents) => agents.filter((a) => a.status === "blocked").sort((a, b) => a.seq - b.seq)[0] ?? null;

// Up the player's road, then along the target's, as two 3px bars.
export const route = (from, to) => [
  { x: from.x - 1.5, y: Math.min(from.y, to.y) - 1.5, w: 3, h: Math.abs(from.y - to.y) + 3 },
  { x: Math.min(from.x, to.x) - 1.5, y: to.y - 1.5, w: Math.abs(from.x - to.x) + 3, h: 3 },
];

// A job is paid when an agent goes from working to finished; "idle" when you watched it finish.
export function payJobs(prev, agents) {
  const paid = agents.filter((a) => prev?.last[a.address] === "working" && (a.status === "done" || a.status === "idle")).length;
  return { total: (prev?.total ?? 0) + paid * 1000, last: Object.fromEntries(agents.map((a) => [a.address, a.status])) };
}

export const elapsed = (ms) => ms < 60000 ? "<1m" : ms < 3600000 ? `${Math.floor(ms / 60000)}m` : `${Math.floor(ms / 3600000)}h`;
