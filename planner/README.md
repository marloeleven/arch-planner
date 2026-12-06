# House Planner

2D plan editor with a 3D view (three.js). Plans are saved in `data/`.

- **Local:** double-click `start-planner.bat` (needs Python) → http://localhost:8790
- **Docker:** `docker compose up -d --build` → http://localhost:8790. It restarts whenever Docker starts, until `docker compose down`.
- Both use port 8790, so run only one at a time (or set `PLANNER_PORT` for Docker).
- Projects: use the project menu at the top left to switch, **＋ New project** to start another (blank, our lot, Option A or D, or a copy), Rename and Delete. Each project is a file in `data/projects/`; deleted ones go to `data/trash/`.
- Save with the **Save** button or Ctrl+S. Auto-save to disk is on by default. A dated backup of the previous version goes to `data/backups/<project>/` at most every 10 minutes.
- The 3D view loads three.js from a CDN, so it needs internet the first time.
