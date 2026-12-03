// Pure HUD rules, no "herdr" import, so node can test them.
export const wantedStars = (agents) => Math.min(5, agents.filter((a) => a.status === "blocked").length);

const LABELS = { blocked: "WANTED", done: "MISSION PASSED", working: "ON JOB", idle: "LAYING LOW" };
export const statusLabel = (status) => LABELS[status] ?? "";

export function bannerFor(toast, agents) {
  const target = toast?.action?.args?.terminal;
  const status = target && agents.find((a) => a.address === target)?.status;
  return status === "done" || status === "blocked" ? LABELS[status] : null;
}
