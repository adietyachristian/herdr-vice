import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { spaces, agents, theme, run, window, keys, shared, setShared, checking } from "herdr";
import { payJobs } from "./radar.js";

export default class WorkspaceStatus extends View {
  // The palette key as actually bound, not a hardcoded one; without a
  // binding the hint stays useful ("commands") instead of lying.
  hint(t) {
    const mac = window()?.platform === "macos";
    const mod = { cmd: mac ? "⌘" : "Ctrl+", ctrl: mac ? "⌃" : "Ctrl+", shift: mac ? "⇧" : "Shift+", alt: mac ? "⌥" : "Alt+", option: mac ? "⌥" : "Alt+" };
    const b = keys().find((k) => k.section === "global" && k.action === "app.palette");
    const parts = b && b.keys.endsWith("--") ? [...b.keys.slice(0, -2).split("-"), "-"] : b?.keys.split("-");
    const key = parts && parts.map((p) => mod[p.toLowerCase()] ?? p.toUpperCase()).join("");
    return key ? `${key}  commands` : "commands";
  }

  init(_props, cx) {
    if (checking()) return;
    const pay = () => {
      const prev = shared("vice.cash");
      const next = payJobs(prev, agents());
      if (JSON.stringify(next) !== JSON.stringify(prev)) setShared("vice.cash", next);
    };
    cx.timer.every(2000, pay);
    pay();
  }

  render() {
    const t = theme();
    const space = spaces().find(s => s.active);
    const list = agents();
    const needs = list.filter(a => a.status === "blocked").length;
    const jobs = list.filter(a => a.status === "working").length;
    const label = (icon, text) => h_flex().gap(6).items_center().child(svg(`mods/workspace-chrome/${icon}.svg`).size(13)).child(text);
    const tag = (text, bg, color) => h_flex().h(18).px(7).rounded(3).flex_none().items_center().bg(bg).text_color(color).font_family("Anton").text_size(11.5).child(text);
    return h_flex().size_full().px(10).gap(14).items_center().bg(t.chrome).border_t(1).border_color(t.border).text_size(11.8).text_color(t.muted)
      .child(tag("VICE", t.raised, t.foreground))
      .child(div().flex_none().font_family("Anton").text_size(13).text_color("#6fdc7a").child(`$${String(shared("vice.cash")?.total ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`))
      .child(label(space?.machine ? "server" : "monitor", space?.machine ?? "This computer"))
      .when(Boolean(space?.branch), el => el.child(div().min_w(0).truncate().child(label("branch", space.branch))))
      .child(tag(`${jobs} ON JOB`, t.raised, t.working))
      .when(needs > 0, el => el.child(tag(`★ ${needs} WANTED`, t.blocked, t.accent_foreground).id("wanted").cursor_pointer().on_click(() => run("agent.focus", { terminal: list.find(a => a.status === "blocked").address }))))
      .child(div().flex_1())
      .child(div().id("palette").text_color(t.dim).hover(s => s.text_color(t.foreground)).on_click(() => run("app.palette")).child(this.hint(t)));
  }
}
