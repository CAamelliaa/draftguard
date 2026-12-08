# DraftGuard — Fearless Draft Organizer

**Cloud9 × JetBrains: Sky's The Limit Hackathon 2026** — Category 2 (LoL Macro Scouting & Draft Management).

Live demo (after Pages): see repo Settings → Pages, or open `public/index.html` via any static server.

Official hackathon: https://cloud9.devpost.com/

## What it does

DraftGuard is a browser draft board for **Fearless Draft** series prep:

- Bo1 / Bo3 / Bo5 series tracking
- Per-game bans & picks for Blue / Red
- Automatic **Fearless lockout** of champions already picked earlier in the series
- Role filter + search
- Lightweight coach hints (damage mix, engage, role coverage)
- One-click **series brief** export

GRID esports data is optional per rules; this MVP uses a compact text-only champion catalog (no Riot artwork).

## JetBrains tools used

Open this repository in **WebStorm** (or IntelliJ IDEA with web support). The committed `.idea/` project files document IDE usage required by the hackathon. Optional: JetBrains AI Assistant / Junie for iteration notes in `docs/AI_WORKFLOW.md`.

## Quick start

```bash
# from repo root
python3 -m http.server 8765 --directory public
# open http://127.0.0.1:8765/
```

Or: `npx --yes serve public`

## Methodology

Fearless Draft removes every champion **picked** (not merely banned) in prior games of the same series. DraftGuard keeps series state client-side, computes the cumulative pick set when you switch the game index, and disables those champions on the grid. Hints are deterministic heuristics for coaching conversations, not ML predictions.

## License

MIT
