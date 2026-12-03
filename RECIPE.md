# Vice

Herdr dressed as a neon sunset crime caper, inspired by the look of GTA VI: a hand-drawn beach sunset with palms and a skyline over the sidebar, a live radar with wanted stars and a route to the agent that needs you, token limit bars, job money, mission-style status tags, and deep purple terminals that stay easy to read. Fan-made. Not affiliated with or endorsed by Rockstar Games or Take-Two; it contains none of their logos, artwork or screenshots.

![Vice](preview.png)

(The preview shows made-up demo data.)

## What you see

- **Sidebar** (268px, `#22103f`), top to bottom:
  - A 190px header: sunset art (sky from `#22103f` through magenta and orange to gold, striped sun, lit skyline, sea, palms), "VICE" 46px in Anton, white with a `#ff2f92` offset copy as drop shadow, "H E R D R · L E O N I D A" in a dark chip, and search and sidebar buttons top right. The sky is 480px wide (the sidebar's maximum) and stays centred; the palm groups (96px and 86px) hug the left and right edges.
  - **TURF** (cyan Anton heading): the spaces list. The selected space has a 3px `#fff1f8` left bar.
  - **CREW** (white Anton heading, 1px rule above): agents in two-line rows: name, then a status tag and the tab or agent title.
  - **Radar** (168px block): a 112px map with 12px corners: translucent grey-beige ground, blocks, thick cream roads, water on the right, a white arrow for you, a 10px dot per agent at a road junction (12 at most, blocked first). Chips on the map: five wanted stars top right, "N" bottom left, and while an agent is blocked its waiting time top left with a 3px magenta `#ff2f92` route along the roads to its dot. Under the map three 7px bars in 10.5px Anton: `5H` (green `#6fdc7a`, with the reset countdown), `7D` (cyan), `CTX` (gold); each turns red `#ff3b4e` from 90%. The numbers are what is used.
  - Footer: SETTINGS and ADD MACHINE in Anton.
- **Tab bar:** uppercase Anton tabs. The active one is dark glass `#00000099` with white text and a 3px white underline. A 1px rule below the bar.
- **Panes:** background `#1a0d33`, text `#fff1f8`, 1px `#ffffffaa` border on the focused pane.
- **Status bar:** a VICE tag, the money in green `#6fdc7a` (`$12,000`), machine, branch, "N ON JOB" in cyan, and "★ N WANTED" in pink when any agent is blocked.
- **Notifications:** a 5px colored left edge. An agent's notification gets a 21px Anton banner, WANTED (pink) or MISSION PASSED (gold), over the original text.

Palette: night `#160b2e`, chrome `#22103f`, purple `#43206f`, pink `#ff4fa3`, orange `#ff9a56`, cyan `#4fe3ff`, gold `#ffd45e`.

## How it behaves

| Agent status | Tag | Look |
|---|---|---|
| blocked | WANTED | solid pink; adds a star (5 at most) |
| done | MISSION PASSED | solid gold |
| working | ON JOB | cyan, tinted, with a spinning ring |
| idle | LAYING LOW | muted purple, tinted |

- Stars fill from the right, on the radar.
- Clicking a radar dot runs `agent.focus` for that agent. The route goes to the blocked agent whose status changed longest ago.
- Limits: every 15 seconds, and within a second of focusing another agent, the radar reads the bottom lines of a Claude Code terminal (working ones first) and looks for `5h N%`, `↺XhYm`, `7d N%` and a 10-cell `▬▭` context bar followed by `N%`. If nothing matches it says NO SIGNAL.
- Money: +$1,000 each time an agent goes from working to done or idle, counted while this layout is shown, kept in shared state `vice.cash`.
- "★ N WANTED" in the status bar focuses the first blocked agent.
- Clicks, menus, pinning, sorting, dragging spaces and tabs work as in Herdr's own panels.
- Sidebar narrower than 160px: the header becomes a small sun and a star count, the radar one round blocked count (click: focus that agent); the lists become Herdr's compact rail.
- The only motion is the working ring.

## Built from

- `layouts/vice.json`: a clone of Herdr's `main` with theme `vice`, `terminal_opacity` 1, root `toast: "vice-toast"`, a 190px `brand` block and a 168px `radar` block above the sidebar footer.
- `themes/vice.json`: terminal and panel colors. Copy it to `themes/` along with the layout and mods.
- `layouts/vice.svg`: the picture in Settings.
- Mods, each a clone of a shipped one:
  - `vice-hud` (from `workspace-chrome`): header and footer (`props.footer`). Holds `art/`, `fonts/` (Anton, SIL OFL, license beside it), `hud.js` and its test (`node --test mods/vice-hud/hud.test.mjs`).
  - `vice-radar` (new): the radar and limit bars. `radar.js` is the pure logic with its test (`node --test mods/vice-radar/radar.test.mjs`); `art/` holds the map, arrow and stars. Calls `agents`, `layout`, `hc read`, `run("agent.focus")`.
  - `vice-agents` (from `agents`), `vice-spaces` (from `spaces`), `vice-tabs` (from `tabs`), `vice-status` (from `workspace-status`), `vice-toast` (from `toast`).
- `hud.js` holds `wantedStars`, `statusLabel` and `bannerFor`, with identical copies in `vice-agents`, `vice-toast` and `vice-radar`; `vice-status` has a copy of `radar.js` for the money. A mod cannot import from another mod.
- `vice-spaces` runs `git` in each space's folder and `hc machine` commands, and watches repo folders, as Herdr's `spaces` does. `vice-radar` runs `hc read` on your Claude Code terminals: it reads their screens, keeps only the three percentages and the countdown, and sends nothing anywhere. No mod fetches from the network or reads login tokens.
- Uses shipped mods and their icons: `files`, `changes`, `pane` (header), `menu`, `new-menu`, `picker`, `machine-add`, `workspace-chrome`.

## Watch out

- `bg()` in a mod rejects gradients; put gradients in the SVG art.
- The limit bars depend on a custom Claude Code status line printing `5h N%`, `7d N%` and the `▬▭` bar; with the default status line, or for other agents, they show NO SIGNAL.
- A terminal's numbers are only as fresh as its last redraw.
- The radar is a drawn map: dot places mean nothing beyond telling agents apart.
- The radar takes 168px from the two lists.
- No image fit option exists, so the art is drawn oversize and clipped.
- The first time the art is drawn it can take about ten seconds to appear.
- The rail's star count stops at 5; the status bar shows the real number.
- The blocked dot on the active tab is pink on pink and hard to see.
- A long branch name in the status bar is cut without an ellipsis.
- In a short window the 190px header and the radar squeeze the two lists.
- The banner depends on the notification's action naming the agent's terminal.
- The theme is dark only.
- Built on Herdr 0.1.18.

## Done when

- `herdr-app check` passes for all seven mods and `node --test mods/vice-hud/hud.test.mjs mods/vice-radar/radar.test.mjs` passes.
- `layout.switch {"name":"vice"}` shows the sunset header and `herdr-app status` lists no errors.
- A blocked agent fills one star on the radar, draws the route, shows a WANTED tag and posts a WANTED notification.
- With the sidebar at 170px and at 480px the header and radar fill its width.
- Resizing the sidebar to 76px shows the compact rail.
