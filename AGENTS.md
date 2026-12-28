# AGENTS.md — Monster Hotel (Abandoned Motel Caretaker)

Instructions for external AI agents (Devin, Manus, Grok, NVIDIA NIM,
CrewAI, Venice,
or any other) working in this repository. Human workflow detail is in
`CONTRIBUTING.md`; this file is the short, binding version for agents.
If the two disagree, `CONTRIBUTING.md` wins and you flag the conflict.

## What this is

A funny-horror motel management game by Corey Stiles and Jay Ayres.
All rights reserved, no open licence. The game ships as one generated
file, `abandoned-motel-caretaker.html`, which the live Space loader
fetches from `main` on every open. Merging to `main` is publishing.

## Access model

- This repo is public: any agent may read/clone it without credentials.
- Write access is PR-only. Never push to `main`, never force-push
  anything except your own task branch after a rebase.
- Agents without GitHub write access (Manus, Grok, NVIDIA NIM,
  Venice): return a patch or the changed `src/` files to Jay/Muse, who commits them on
  an agent branch and opens the PR. Do not ask for or accept a GitHub
  token, SSH key, or password in a task brief.
- Devin: work through the Devin GitHub integration if connected;
  branch + PR, same rules as everyone else.
- NVIDIA NIM (hosted model catalog, e.g. Nemotron): no repo, browsing,
  or file access. Jay/Muse feeds you the relevant `src/` chunks in the
  brief; return analysis, a spec, or complete replacement code/a precise
  diff, and Muse applies it on an `agent/nim-<task>` branch and opens
  the PR. Default model is `nvidia/nemotron-3.5-lightning-30b-a3b`;
  `nvidia/nemotron-3-ultra-550b-a55b` is for hard reasoning. Short tasks
  use no-thinking mode; reasoning tasks need a generous token cap or
  thinking consumes the whole answer. Never ask for or accept an NVIDIA
  API key in a brief.

## Hard rules

1. Never hand-edit `abandoned-motel-caretaker.html`. It is generated.
   Edit `src/` chunks, then run `python3 tools/build.py` and commit
   both `src/` and the rebuilt html.
2. Branch from latest `main` only: `agent/<agent>-<task>`, e.g.
   `agent/manus-room-balance`, `agent/devin-save-fix`. Never build
   from an old base — that caused a real graphics regression.
3. One task = one small branch = one PR. Announce the chunk(s) you
   will touch before starting; same-chunk edits collide, especially
   `src/js/60-render.js`.
4. Respect chunk ownership in `CONTRIBUTING.md` (graphics/assets:
   Jay/Motel Bot; body/menus/iso office: Corey/Lion; shared chunks:
   announce first).
5. Never touch save keys, autosave, custom creatures, or Corey's
   device-local save. Preserve saves in every change.
6. Never commit secrets, credentials, save data, or private data.
7. Embedded asset data (`src/js/00-assets-jay71.js`) is generated.
   Do not hand-edit it; asset changes go through Jay/Motel Bot.
8. Bump the build stamp in graphics/menu PRs (see CONTRIBUTING) so
   the live build can be told apart from the Space offline fallback.

## Source map

| File | Contents |
|---|---|
| `src/head.html`, `src/style.css`, `src/body.html` | shell, CSS, splash/menus DOM |
| `src/js/00-assets-jay71.js` | generated embedded v7.1 assets — do not edit |
| `src/js/10-core-state.js` | helpers, save/settings |
| `src/js/20-seasons-state.js` | seasons/events, settings |
| `src/js/30-intro-menu-gameplay.js` | splash, rooms/guests/monsters/economy |
| `src/js/40-tick.js` | simulation tick |
| `src/js/50-graphics.js` | Hybrid/v6/v7.1 graphics, draw helpers |
| `src/js/60-render.js` | scene/rooms/office rendering — announce first |
| `src/js/70-ui-loop.js` | dock, HUD, main loop, boot |
| `src/js/80-office-iso.js` | Three.js isometric office |
| `tools/build.py` | assembles `src/` into the single html |

Chunks concatenate in `src/manifest.json` order into one script scope:
no imports/exports, globals are shared. Do not add module syntax.

## Verify before claiming done

- `python3 tools/build.py` succeeds and the html matches `src/`.
- `node --check` passes on changed JS.
- CI `build-game` is green on the PR.
- State plainly what you did not verify (e.g. on-phone look/smoothness
  is Corey's/Jay's verdict, not a test browser's).

## Design direction (do not drift)

- Cosy Hell diorama look per Corey's chosen concept: purple/cream
  rooms, red UI, coffin doors, gold borders, v7.1 graphics forced on.
- Balance: roughly 1 monster per 3–4 rooms, Fear band 25–50.
- Detailed 3D, smooth-surfaced high-quality characters, NPCs animated
  autonomously; the sinister caretaker is player-controlled only.
- Visual redesigns need Jay/Corey preview approval before building.
