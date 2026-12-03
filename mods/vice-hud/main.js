import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { theme, run, props, window, shared, setShared, updates, layout, agents } from "herdr";
import { wantedStars } from "./hud.js";

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

// The sidebar's rail goes by its width, not a flag: dragging its edge narrows it too.
const narrow = () => (find(layout(), "sidebar")?.size?.px ?? Infinity) < 160;

// To the rail (on macOS wide enough for the traffic lights), or back to the width it had.
function toggleSidebar() {
  const width = find(layout(), "sidebar")?.size?.px;
  if (!narrow()) setShared("sidebar.width", width);
  // Mods edited before the rail went by width still read the flag.
  setShared("sidebar.collapsed", !narrow());
  run("layout.resize", { id: "sidebar", px: narrow() ? (shared("sidebar.width") ?? 268) : window()?.platform === "macos" ? 76 : 44 });
}

export default class ViceHud extends View {
  button(id, label, action) {
    const t = theme();
    return div().id(id).size(26).flex_none().flex().items_center().justify_center().rounded(6).text_color(t.muted).hover(s => s.bg(t.hover).text_color(t.foreground))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(label);
  }
  render() {
    const t = theme();
    const collapsed = narrow();
    if (props()?.footer) {
      const row = (id, icon, label, dim, action) => h_flex().id(id).h(28).px(8).gap(9).items_center().rounded(8)
        .when(collapsed, el => el.relative().w(32).px(0).justify_center().tooltip(label))
        .text_color(dim ? t.dim : t.muted).font_family("Anton").hover(s => s.bg(t.accent).text_color(t.accent_foreground)).cursor_pointer()
        .on_click(action).child(svg(`mods/vice-hud/${icon}.svg`).size(14))
        .when(!collapsed, el => el.child(label.toUpperCase()));
      const ready = div().size(6).rounded_full().bg(t.accent);
      return v_flex().size_full().bg(t.chrome).border_t(1).border_color(t.border).px(8).pt(4).pb(8).text_size(13)
        .when(collapsed, el => el.px(0).items_center())
        .child(row("settings", "settings", "Settings", false, () => run("app.settings"))
          .when(Boolean(updates().app.ready), el => el.child(collapsed ? ready.absolute().top(5).right(6) : ready)))
        .child(row("machine", "plus", "Add machine", true, () => run("mod.open", { name: "machine-add" })));
    }
    const stars = wantedStars(agents());
    if (collapsed) {
      const mac = window()?.platform === "macos";
      return v_flex().size_full().bg(t.chrome).items_center().justify_end().gap(8).pb(10)
        .child(div().size(34).rounded_full().bg(t.done).border(3).border_color(t.accent))
        .child(h_flex().gap(3).items_center().tooltip(`${stars} wanted`)
          .child(svg(`mods/vice-hud/art/${stars ? "star" : "star-empty"}.svg`).size(13).text_color(stars ? "#ffffff" : t.dim))
          .child(div().font_family("Anton").text_size(14).text_color(t.foreground).child(String(stars))))
        .when(!mac, el => el.child(this.button("sidebar-toggle", svg("mods/vice-hud/sidebar.svg").size(15), toggleSidebar)));
    }
    const chip = (id, icon, action) => div().id(id).size(24).flex_none().flex().items_center().justify_center().rounded(5).bg("#14072a99").text_color("#fff1f8")
      .hover(s => s.bg("#ff4fa3").text_color("#14072a"))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(svg(`mods/vice-hud/${icon}.svg`).size(14));
    // Anton has no outline: the offset copy behind is the poster drop shadow.
    const title = (text, size) => div().relative().font_family("Anton").text_size(size)
      .child(div().absolute().left(3).top(3).text_color("#ff2f92").child(text))
      .child(div().relative().text_color("#ffffff").child(text));
    return div().relative().size_full().bg(t.chrome).overflow_hidden()
      // The sky is as wide as the sidebar can get and stays centred; the palms hug its edges.
      .child(h_flex().absolute().top(0).left(0).right(0).h(190).justify_center()
        .child(image("mods/vice-hud/art/sky.svg").flex_none().w(480).h(190)))
      .child(image("mods/vice-hud/art/palms-left.svg").absolute().bottom(0).left(0).w(96).h(190))
      .child(image("mods/vice-hud/art/palms-right.svg").absolute().bottom(0).right(0).w(86).h(190))
      .child(h_flex().absolute().top(10).right(10).gap(5)
        .child(chip("search", "search", () => run("mod.open", { name: "picker" })))
        .child(chip("sidebar-toggle", "sidebar", toggleSidebar)))
      .child(v_flex().absolute().top(38).left(0).right(0).items_center()
        .child(title("VICE", 46))
        .child(div().px(7).rounded(3).bg("#14072acc").font_family("Anton").text_size(11).text_color("#fff1f8").child("H E R D R   ·   L E O N I D A")));
  }
}
