import { test } from "node:test";
import assert from "node:assert/strict";
import { wantedStars, statusLabel, bannerFor } from "./hud.js";

const a = (status, address = "t1") => ({ status, address });

test("stars count blocked agents, capped at 5", () => {
  assert.equal(wantedStars([]), 0);
  assert.equal(wantedStars(Array.from({ length: 7 }, () => a("blocked"))), 5);
  assert.equal(wantedStars([a("blocked"), a("done"), a("working")]), 1);
});

test("status labels", () => {
  assert.equal(statusLabel("blocked"), "WANTED");
  assert.equal(statusLabel("done"), "MISSION PASSED");
  assert.equal(statusLabel("working"), "ON JOB");
  assert.equal(statusLabel("idle"), "LAYING LOW");
  assert.equal(statusLabel("unknown"), "");
});

test("banner only for a toast that points at a done or blocked agent", () => {
  assert.equal(bannerFor({}, []), null);
  const toast = { action: { name: "agent.focus", args: { terminal: "t1" } } };
  assert.equal(bannerFor(toast, [a("done")]), "MISSION PASSED");
  assert.equal(bannerFor(toast, [a("blocked")]), "WANTED");
  assert.equal(bannerFor(toast, [a("working")]), null);
  assert.equal(bannerFor(toast, [a("done", "t2")]), null);
});
