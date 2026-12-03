# Vice

Herdr dressed as a neon sunset crime caper, inspired by the look of GTA VI: a hand-drawn beach sunset with palms and a skyline over the sidebar, wanted stars for agents that need you, mission-style status tags, and deep purple terminals that stay easy to read. Fan-made. Not affiliated with or endorsed by Rockstar Games or Take-Two; it contains none of their logos, artwork or screenshots.

![Vice](preview.png)

(The preview shows made-up demo data.)

## What you see

- **Sidebar** (268px, `#22103f`), top to bottom:
  - A 190px header: sunset art (sky from `#22103f` through magenta and orange to gold, striped sun, lit skyline, sea, palms), "VICE" 46px in Anton, white with a `#ff2f92` offset copy as drop shadow, "H E R D R · L E O N I D A" in a dark chip, five stars along the bottom, and search and sidebar buttons top right.
  - **TURF** (cyan Anton heading): the spaces list. The selected space has a 3px pink left bar.
  - **CREW** (pink Anton heading, 2px pink rule above): agents in two-line rows: name, then a status tag and the tab or agent title.
  - Footer: SETTINGS and ADD MACHINE in Anton.
- **Tab bar:** uppercase Anton tabs. The active one is solid pink `#ff4fa3` with a 3px gold `#ffd45e` underline. A 2px pink rule below the bar.
- **Panes:** background `#1a0d33`, text `#fff1f8`, 2px pink border on the focused pane.
- **Status bar:** a pink VICE tag, machine, branch, "N ON JOB" in cyan, and "★ N WANTED" in pink when any agent is blocked.
- **Notifications:** a 5px colored left edge. An agent's notification gets a 21px Anton banner, WANTED (pink) or MISSION PASSED (gold), over the original text.

Palette: night `#160b2e`, chrome `#22103f`, purple `#43206f`, pink `#ff4fa3`, orange `#ff9a56`, cyan `#4fe3ff`, gold `#ffd45e`.

## How it behaves

| Agent status | Tag | Look |
|---|---|---|
| blocked | WANTED | solid pink; adds a star (5 at most) |
| done | MISSION PASSED | solid gold |
| working | ON JOB | cyan, tinted, with a spinning ring |
| idle | LAYING LOW | muted purple, tinted |

- Stars fill from the right.
- "★ N WANTED" in the status bar focuses the first blocked agent.
- Clicks, menus, pinning, sorting, dragging spaces and tabs work as in Herdr's own panels.
- Sidebar narrower than 160px: the header becomes a small sun and a star count; the lists become Herdr's compact rail.
- The only motion is the working ring.

## Built from

- `layouts/vice.json`: a clone of Herdr's `main` with theme `vice`, `terminal_opacity` 1, root `toast: "vice-toast"`, a 190px `brand` block.
- `themes/vice.json`: terminal and panel colors. Copy it to `themes/` along with the layout and mods.
- `layouts/vice.svg`: the picture in Settings.
- Mods, each a clone of a shipped one:
  - `vice-hud` (from `workspace-chrome`): header and footer (`props.footer`). Holds `art/`, `fonts/` (Anton, SIL OFL, license beside it), `hud.js` and its test (`node --test mods/vice-hud/hud.test.mjs`).
  - `vice-agents` (from `agents`), `vice-spaces` (from `spaces`), `vice-tabs` (from `tabs`), `vice-status` (from `workspace-status`), `vice-toast` (from `toast`).
- `hud.js` holds `wantedStars`, `statusLabel` and `bannerFor`. It has identical copies in `vice-agents` and `vice-toast`, because a mod cannot import from another mod.
- `vice-spaces` runs `git` in each space's folder and `hc machine` commands, and watches repo folders, as Herdr's `spaces` does. No mod fetches from the network.
- Uses shipped mods and their icons: `files`, `changes`, `pane` (header), `menu`, `new-menu`, `picker`, `machine-add`, `workspace-chrome`.

## Watch out

- `bg()` in a mod rejects gradients; put gradients in the SVG art.
- The art is a fixed 268×190. A wider sidebar leaves a blank strip; a narrower one (160 to 225px) crowds the stars.
- The first time the art is drawn it can take about ten seconds to appear.
- The rail's star count stops at 5; the status bar shows the real number.
- The blocked dot on the active tab is pink on pink and hard to see.
- A long branch name in the status bar is cut without an ellipsis.
- In a short window the 190px header squeezes the two lists.
- The banner depends on the notification's action naming the agent's terminal.
- The theme is dark only.
- Built on Herdr 0.1.18.

## Done when

- `herdr-app check` passes for all six mods and `node --test mods/vice-hud/hud.test.mjs` passes.
- `layout.switch {"name":"vice"}` shows the sunset header and `herdr-app status` lists no errors.
- A blocked agent fills one star, shows a WANTED tag and posts a WANTED notification.
- Resizing the sidebar to 76px shows the compact rail.
