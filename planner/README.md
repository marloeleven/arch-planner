# House Planner

2D plan editor with a 3D view (three.js). Plans are saved in `data/`.

- **Local:** double-click `start-planner.bat` (needs Python) → http://localhost:8790
- **Docker:** `docker compose up -d --build` → http://localhost:8790. It restarts whenever Docker starts, until `docker compose down`.
- Both use port 8790, so run only one at a time (or set `PLANNER_PORT` for Docker).
- Projects: use the project menu at the top left to switch, **＋ New project** to start another (blank, our lot, Option A or D, or a copy), Rename and Delete. Each project is a file in `data/projects/`; deleted ones go to `data/trash/`.
- Save with the **Save** button or Ctrl+S. Auto-save to disk is on by default. A dated backup of the previous version goes to `data/backups/<project>/` at most every 10 minutes.
- The 3D view loads three.js from a CDN, so it needs internet the first time.

## GitHub Pages (static hosting)

- `web/` is a fully static site; `.github/workflows/pages.yml` (repo root) publishes it. In the GitHub repo: **Settings → Pages → Source: GitHub Actions**, then push to `main` or `master`.
- On a static host there is no server, so projects are saved **in the visitor's browser** (IndexedDB, falling back to LocalStorage). Data is per browser and per site address; **Export → JSON** is the backup, **Import** restores it.
- First visit seeds a project from `web/default-project.json` (the Apartment design). **New project → Apartment (default project)** makes another copy of it.
- To refresh the default after changing the design locally: `copy data\projects\apartment-v5-61e6.json web\default-project.json`, then push.
- Running locally with `start-planner.bat` / Docker is unchanged (saves to `data/`).
