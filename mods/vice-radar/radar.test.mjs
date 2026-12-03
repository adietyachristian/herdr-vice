import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLimits, readOrder, placeDots, routeTarget, route, payJobs, elapsed } from "./radar.js";

const screen = "some output\n❯\n────\n  ◆ Sonnet 5.5  ·  ⚡ medium  ·  ▬▬▭▭▭▭▭▭▭▭ 21%\n  ⏱ 5h 5% ↺4h10m  ·  ▦ 7d 82%  ·  $6.60\n  ⏵⏵ auto mode on\n";

test("parseLimits reads the status line", () => {
  assert.deepEqual(parseLimits(screen), { h5: 5, h5Reset: "4h10m", d7: 82, ctx: 21 });
});

test("parseLimits ignores limits quoted higher up in the conversation", () => {
  assert.equal(parseLimits("5h 99% · 7d 99%\n" + "x\n".repeat(20)), null);
});

test("readOrder reads working claude agents first, newest next, others never", () => {
  const list = [
    { address: "a", app: "claude-code", status: "idle", seq: 9 },
    { address: "b", app: "claude-code", status: "working", seq: 1 },
    { address: "c", app: "codex", status: "working", seq: 20 },
    { address: "d", app: "claude-code", status: "idle", seq: 12 },
  ];
  assert.deepEqual(readOrder(list).map((a) => a.address), ["b", "d", "a"]);
});

test("placeDots gives distinct spots and keeps blocked agents when the map is full", () => {
  const list = Array.from({ length: 20 }, (_, i) => ({ address: `t${i}`, status: i === 19 ? "blocked" : "idle" }));
  const dots = placeDots(list);
  assert.equal(dots.length, 12);
  assert.ok(dots.some((d) => d.address === "t19"));
  assert.equal(new Set(dots.map((d) => `${d.x},${d.y}`)).size, 12);
});

test("routeTarget is the blocked agent waiting longest", () => {
  const list = [{ address: "a", status: "blocked", seq: 8 }, { address: "b", status: "blocked", seq: 3 }, { address: "c", status: "working", seq: 1 }];
  assert.equal(routeTarget(list).address, "b");
  assert.equal(routeTarget([]), null);
});

test("route runs up then across from the player to the target", () => {
  assert.deepEqual(route({ x: 240, y: 84 }, { x: 200, y: 28 }), [
    { x: 238.5, y: 26.5, w: 3, h: 59 },
    { x: 198.5, y: 26.5, w: 43, h: 3 },
  ]);
});

test("payJobs pays once per finished job and nothing for what it first sees", () => {
  let cash = payJobs(null, [{ address: "a", status: "done" }, { address: "b", status: "working" }]);
  assert.equal(cash.total, 0);
  cash = payJobs(cash, [{ address: "a", status: "done" }, { address: "b", status: "done" }]);
  assert.equal(cash.total, 1000);
  cash = payJobs(cash, [{ address: "a", status: "idle" }, { address: "b", status: "done" }]);
  assert.equal(cash.total, 1000);
  // Watched jobs finish straight to idle.
  cash = payJobs(payJobs(cash, [{ address: "c", status: "working" }]), [{ address: "c", status: "idle" }]);
  assert.equal(cash.total, 2000);
});

test("elapsed is short", () => {
  assert.equal(elapsed(5000), "<1m");
  assert.equal(elapsed(5 * 60000), "5m");
  assert.equal(elapsed(125 * 60000), "2h");
});
