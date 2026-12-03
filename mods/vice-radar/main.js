import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, theme, run, layout, hc, window, checking } from "herdr";
import { wantedStars } from "./hud.js";
import { parseLimits, readOrder, placeDots, routeTarget, route, elapsed, PLAYER } from "./radar.js";

const find = (node, id) => node?.id === id ? node : (node?.children ?? []).map((c) => find(c, id)).find(Boolean);
const narrow = () => (find(layout(), "sidebar")?.size?.px ?? Infinity) < 160;

export default class ViceRadar extends View {
  init(_props, cx) {
    this.limits = null;
    this.ctx = null;
    this.ctxOf = null;
    this.since = new Map();
    if (checking()) return;
    cx.timer.every(15000, (cx) => { if (window()?.visible !== false) this.refresh(cx); });
    // Another agent in focus: its context is read at once, not at the next poll.
    cx.timer.every(1000, (cx) => { if (this.focusedClaude() !== this.ctxOf) this.refresh(cx); });
    this.refresh(cx);
  }

  focusedClaude() {
    return readOrder(agents()).find((a) => a.focused)?.address ?? null;
  }

  async read(address) {
    try {
      const r = await hc(["read", address]);
      return r.code === 0 ? parseLimits(r.stdout) : null;
    } catch {
      return null;
    }
  }

  refresh(cx) {
    const focus = this.focusedClaude();
    this.ctxOf = focus;
    cx.spawn(async (cx) => {
      let found = null, from = null;
      for (const a of readOrder(agents()).slice(0, 3)) {
        found = await this.read(a.address);
        if (found) { from = a.address; break; }
      }
      // Context belongs to one agent: the focused one when it reports it.
      const own = focus && focus !== from ? await this.read(focus) : null;
      this.limits = found;
      // A later focus change has its own read coming.
      if (focus !== this.ctxOf) return;
      this.ctx = focus && focus !== from ? own?.ctx ?? null : found?.ctx ?? null;
      cx.notify();
    });
  }

  waited(list) {
    const now = Date.now();
    for (const a of list) if (a.status === "blocked" && !this.since.has(a.address)) this.since.set(a.address, now);
    for (const key of [...this.since.keys()]) if (!list.some((a) => a.address === key && a.status === "blocked")) this.since.delete(key);
  }

  bar(label, pct, color, note) {
    const t = theme();
    const fill = pct >= 90 ? "#ff3b4e" : color;
    return h_flex().h(13).gap(6).items_center().font_family("Anton").text_size(10.5)
      .child(div().w(24).flex_none().text_color(t.muted).child(label))
      .child(div().flex_1().h(7).rounded(2).bg("#00000073").overflow_hidden()
        .when(pct != null, (el) => el.child(div().h(7).bg(fill).w(`${Math.min(100, pct)}%`))))
      .child(div().flex_none().text_color(pct == null ? t.dim : t.foreground).child(pct == null ? "--" : `${pct}%`))
      .when(Boolean(note), (el) => el.child(div().flex_none().text_color(t.dim).child(note)));
  }

  render() {
    const t = theme();
    const list = agents();
    this.waited(list);
    const target = routeTarget(list);
    if (narrow()) {
      const n = list.filter((a) => a.status === "blocked").length;
      return v_flex().size_full().bg(t.chrome).items_center().justify_center()
        .child(div().id("rail").size(26).rounded_full().flex().items_center().justify_center().font_family("Anton").text_size(13)
          .bg(n ? t.blocked : "#00000073").text_color(n ? t.accent_foreground : t.dim).tooltip(`${n} wanted`)
          .when(n > 0, (el) => el.cursor_pointer().on_click(() => run("agent.focus", { terminal: target.address })))
          .child(String(n)));
    }
    const dots = placeDots(list);
    const goal = target && dots.find((d) => d.address === target.address);
    const color = { blocked: t.blocked, working: t.working, done: t.done };
    const stars = wantedStars(list);
    const map = div().relative().flex_none().w(480).h(112)
      .child(image("mods/vice-radar/art/map.svg").absolute().top(0).left(0).w(480).h(112))
      .children(goal ? route(PLAYER, goal).map((s) => div().absolute().left(s.x).top(s.y).w(s.w).h(s.h).rounded(2).bg("#ff2f92")) : [])
      .child(image("mods/vice-radar/art/player.svg").absolute().left(PLAYER.x - 8).top(PLAYER.y - 8).size(16))
      .children(dots.map((d) => div().id(`dot-${d.address}`).absolute().left(d.x - 8).top(d.y - 8).size(16).flex().items_center().justify_center().cursor_pointer()
        .tooltip(list.find((a) => a.address === d.address)?.space_name ?? d.address)
        .on_click(() => run("agent.focus", { terminal: d.address }))
        .child(div().size(10).rounded_full().border(2).border_color("#14072a").bg(color[d.status] ?? t.idle))));
    const chip = () => h_flex().absolute().px(6).h(18).items_center().rounded(5).bg("#14072acc").font_family("Anton").text_size(11).text_color("#fff1f8");
    return v_flex().size_full().bg(t.chrome).px(8).pt(6).pb(4).gap(4)
      .child(div().relative().w_full().h(112).rounded(12).overflow_hidden().bg("#3a2f55")
        .child(h_flex().absolute().top(0).left(0).right(0).h(112).justify_center().child(map))
        .when(Boolean(target), (el) => el.child(chip().top(5).left(5).child(elapsed(Date.now() - this.since.get(target.address)))))
        .child(chip().top(5).right(5).gap(2).children([0, 1, 2, 3, 4].map((i) => {
          const on = i >= 5 - stars;
          return svg(`mods/vice-radar/art/${on ? "star" : "star-empty"}.svg`).size(11).text_color(on ? "#ffffff" : "#ffffff66");
        })))
        .child(chip().bottom(5).left(5).child("N")))
      .when(this.limits != null, (el) => el
        .child(this.bar("5H", this.limits.h5, "#6fdc7a", this.limits.h5Reset && `↺${this.limits.h5Reset}`))
        .child(this.bar("7D", this.limits.d7, "#4fe3ff"))
        .child(this.bar("CTX", this.focusedClaude() === this.ctxOf ? this.ctx : null, "#ffd45e")))
      .when(this.limits == null, (el) => el.child(div().h(39).flex().items_center().justify_center().font_family("Anton").text_size(11).text_color(t.dim).child("NO SIGNAL")));
  }
}
