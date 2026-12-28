# Working on Monster Hotel together (Jay + Corey, no conflicts)

The game ships as ONE file, `abandoned-motel-caretaker.html`, because the
Space loader fetches that file from `main`. That file is **generated**.
Nobody edits it by hand any more — that was the conflict source.

## Source layout (edit these)

| File | What lives there | Usual owner |
|---|---|---|
| `src/head.html` | doctype/head/preloads | either |
| `src/style.css` | all CSS (incl. `<style>` tags) | either |
| `src/body.html` | body markup, splash, menus DOM | Corey/Lion |
| `src/js/00-assets-jay71.js` | embedded v7.1 WebP data (generated) | Jay/Motel Bot |
| `src/js/10-core-state.js` | helpers, save/settings, intro helpers | either |
| `src/js/20-seasons-state.js` | seasons/events, settings | either |
| `src/js/30-intro-menu-gameplay.js` | splash, bat/moon/house, start desktop, rooms/guests/monsters/economy | Corey/Lion + either |
| `src/js/40-tick.js` | simulation tick | either |
| `src/js/50-graphics.js` | Hybrid/v6/v7.1, picture style, draw helpers | Jay/Motel Bot |
| `src/js/60-render.js` | scene draw, rooms/office rendering | shared — announce |
| `src/js/70-ui-loop.js` | dock, HUD, main loop, boot | either |
| `src/js/80-office-iso.js` | Three.js isometric office | Corey/Lion |
| `tools/build.py` | assembles `src/` → `abandoned-motel-caretaker.html` | either |

Chunks concatenate in `src/manifest.json` order into the same script
scope — no imports/exports, globals work exactly as before. Assembly is
byte-identical to the shipped html (verified at split time).

## Branches (one task = one branch, short-lived)

- `jay/<task>` — Jay / Motel Bot, e.g. `jay/graphics-v71`
- `corey/<task>` — Corey, e.g. `corey/back-button`
- `lion/<task>` — Lion, e.g. `lion/menu-pictures`
- `motel-bot/<task>` — Motel Bot audits/fixes
- `main` — always playable; Space loader fetches it. **No direct pushes**
  once branch protection is on (see below); until then, announce in chat.

Both people can work at the same time on different branches/chunks.
Same chunk + same lines is the only real conflict left — announce
chunk + task in the connection chat before starting, like the old
edit lock but per-chunk, not whole-game.

## Workflow

```bash
git checkout main && git pull
git checkout -b jay/my-task        # or corey/ lion/ motel-bot/
# edit src/... only
python3 tools/build.py             # rebuild single-file html
git add src abandoned-motel-caretaker.html
git commit -m "Clear small message"
git push -u origin jay/my-task
# open PR into main
```

PR rules:
1. Rebase on latest `main` before requesting merge (`git fetch && git rebase origin/main`), rebuild, re-push.
2. CI (`build-game`) must pass: html matches `src/`, `node --check` clean.
3. Other person (or their Muse) reviews — CODEOWNERS routes graphics
   to Jay, menu/iso to Corey. Small fixes: approve fast, don't block.
4. Merge with a merge commit (keeps both histories), delete branch.
5. After merge to `main`, GitHub Action rebuilds html if needed and
   commits `Rebuild game html from src [skip ci]`. Space auto-fetches
   on next open — check the build stamp on splash/menu.

## Conflict rules

- Conflict in `abandoned-motel-caretaker.html`: **never hand-resolve**.
  Take either side, run `python3 tools/build.py`, commit result.
  (`.gitattributes` marks it generated/`-diff`.)
- Conflict in a `src/` chunk: resolve lines normally, rebuild, test.
- Never force-push `main`. Force-push only your own task branch after rebase.
- Never build from an old base (that caused the v7.1 regression).
  Always branch from / rebase onto latest `main`.
- Save keys, autosave, custom creatures: untouched in every PR.
- Build stamp (`BUILD_STAMP` in `src/js/00-assets-jay71.js` + meta +
  splash stamp in `src/body.html`): bump it in any graphics/menu PR so
  Jay/Corey can tell repo build from Space offline fallback at a glance.

## One-time GitHub settings (repo owner, Jay)

1. Settings → Branches → protect `main`: require PR, require
   `build-game` check, require 1 approval, dismiss stale approvals,
   block force-push. (CODEOWNERS review optional — turn on only if
   it won't stall Corey.)
2. Settings → Actions → allow workflows; workflow needs
   `contents: write` (already declared) for the main rebuild commit.
3. Corey (`coreystiles121-sys`) keeps write/collaborator access;
   Lion keeps the write deploy key — deploy keys push branches fine,
   but PR creation/review needs Corey's account or Jay merging.
4. Create starter branches if wanted: `jay/graphics-v71`,
   `corey/menu`, `lion/menu`, `motel-bot/audit` — or just branch per task.

## Remaining risks

- Same-chunk edits (especially `60-render.js`) can still conflict —
  announce + keep PRs small.
- Embedded asset data lines are huge; asset changes go through
  Jay/Motel Bot regeneration, not hand edits.
- Space offline fallback is host-side: if loader fetch fails, old
  embedded copy shows (build stamp absent/old = fallback). Updating
  the embedded fallback is Lion/host-side, not repo-side.
- GitHub Action rebuild commit races a manual push to `main` —
  concurrency group + no-direct-push rule prevent it.
