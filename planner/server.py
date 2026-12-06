"""House Planner server: serves ./web and stores the plan on disk. Standard library only.

GET    /api/projects        -> [{id, name, updated}]
POST   /api/projects        -> create a project from a plan (JSON body) -> {id}
GET    /api/projects/<id>   -> the plan
PUT    /api/projects/<id>   -> save the plan
DELETE /api/projects/<id>   -> move it to data/trash

Environment: HOST (default 127.0.0.1), PORT (8790), PLANNER_DATA (./data).
"""
import json
import os
import re
import secrets
import shutil
import sys
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
WEB = HERE / "web"
DATA = Path(os.environ.get("PLANNER_DATA", HERE / "data")).resolve()
PROJECTS = DATA / "projects"
BACKUPS = DATA / "backups"
TRASH = DATA / "trash"
LEGACY = DATA / "plan.json"      # single-plan file from the first version
MAX_BYTES = 5 * 1024 * 1024
BACKUP_EVERY_S = 600          # keep a dated copy of the previous plan at most every 10 minutes
KEEP_BACKUPS = 30
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,47}$")


def valid_plan(p):
    return (isinstance(p, dict) and isinstance(p.get("lot"), list)
            and isinstance(p.get("floors"), list) and 1 <= len(p["floors"]) <= 12)


def migrate_legacy():
    """The first version saved one plan in data/plan.json: it becomes the project "my-house"."""
    if LEGACY.exists() and not any(PROJECTS.glob("*.json")):
        PROJECTS.mkdir(parents=True, exist_ok=True)
        try:
            plan = json.loads(LEGACY.read_bytes())
            plan.setdefault("name", "My house")
            (PROJECTS / "my-house.json").write_text(json.dumps(plan), encoding="utf-8")
            LEGACY.rename(DATA / "plan.migrated.json")
        except ValueError:
            pass


def backup_previous(pid):
    path = PROJECTS / (pid + ".json")
    if not path.exists():
        return
    folder = BACKUPS / pid
    folder.mkdir(parents=True, exist_ok=True)
    existing = sorted(folder.glob("plan-*.json"))
    if existing and time.time() - existing[-1].stat().st_mtime < BACKUP_EVERY_S:
        return
    shutil.copy2(path, folder / time.strftime("plan-%Y%m%d-%H%M%S.json"))
    for old in sorted(folder.glob("plan-*.json"))[:-KEEP_BACKUPS]:
        old.unlink()


def list_projects():
    out = []
    for f in sorted(PROJECTS.glob("*.json")):
        try:
            name = json.loads(f.read_bytes()).get("name") or f.stem
        except ValueError:
            continue
        out.append({"id": f.stem, "name": str(name)[:80], "updated": int(f.stat().st_mtime)})
    return sorted(out, key=lambda p: p["name"].lower())


def new_id(name):
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:30] or "project"
    return f"{slug}-{secrets.token_hex(2)}"


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def route(self):
        """-> (is_api, project id or None). Rejects unsafe ids."""
        path = self.path.split("?")[0]
        if path == "/api/projects":
            return True, None
        if path.startswith("/api/projects/"):
            pid = path[len("/api/projects/"):]
            return True, pid if ID_RE.match(pid) else False
        return False, None

    def read_plan(self):
        if not self.headers.get("Content-Type", "").startswith("application/json"):
            self.send_json(415, {"error": "send application/json"}); return None
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "bad length"}); return None
        if length <= 0 or length > MAX_BYTES:
            self.send_json(413, {"error": "plan too large or empty"}); return None
        raw = self.rfile.read(length)
        try:
            plan = json.loads(raw)
        except ValueError:
            self.send_json(400, {"error": "invalid JSON"}); return None
        if not valid_plan(plan):
            self.send_json(400, {"error": "not a House Planner plan"}); return None
        return raw

    def write(self, pid, raw):
        PROJECTS.mkdir(parents=True, exist_ok=True)
        backup_previous(pid)
        tmp = PROJECTS / (pid + ".tmp")
        tmp.write_bytes(raw)
        os.replace(tmp, PROJECTS / (pid + ".json"))      # atomic: a crash never leaves a half-written plan

    def do_GET(self):
        api, pid = self.route()
        if not api:
            return super().do_GET()
        if pid is False:
            return self.send_json(400, {"error": "bad project id"})
        if pid is None:
            return self.send_json(200, list_projects())
        f = PROJECTS / (pid + ".json")
        if not f.exists():
            return self.send_json(404, {"error": "no such project"})
        body = f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):                     # create a project
        api, pid = self.route()
        if not api or pid is not None:
            return self.send_json(404, {"error": "not found"})
        raw = self.read_plan()
        if raw is None:
            return
        name = json.loads(raw).get("name") or "Untitled"
        pid = new_id(str(name))
        self.write(pid, raw)
        self.send_json(201, {"id": pid})

    def do_PUT(self):                      # save a project
        api, pid = self.route()
        if not api or not pid:
            return self.send_json(404, {"error": "not found"})
        if not (PROJECTS / (pid + ".json")).exists():
            return self.send_json(404, {"error": "no such project"})
        raw = self.read_plan()
        if raw is None:
            return
        self.write(pid, raw)
        self.send_json(200, {"saved": True, "bytes": len(raw)})

    def do_DELETE(self):                   # move to data/trash, never destroy
        api, pid = self.route()
        if not api or not pid:
            return self.send_json(404, {"error": "not found"})
        f = PROJECTS / (pid + ".json")
        if not f.exists():
            return self.send_json(404, {"error": "no such project"})
        TRASH.mkdir(parents=True, exist_ok=True)
        shutil.move(str(f), TRASH / time.strftime(f"{pid}-%Y%m%d-%H%M%S.json"))
        self.send_json(200, {"deleted": True})

    def log_message(self, fmt, *args):
        if "/api/" not in str(args[0] if args else ""):
            sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8790"))
    migrate_legacy()
    server = ThreadingHTTPServer((host, port), partial(Handler, directory=str(WEB)))
    print(f"House Planner on http://{host}:{port}  (projects: {PROJECTS})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
