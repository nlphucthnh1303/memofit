import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
QUEUE_PATH = ROOT / "docs" / "features" / "execution-queue.json"
DB_PATH = ROOT / "docs" / "features" / "features-db.json"


def load_data():
    with open(QUEUE_PATH, "r", encoding="utf-8") as f:
        queue = json.load(f)
    with open(DB_PATH, "r", encoding="utf-8") as f:
        db_raw = json.load(f)
    features_map = {item["featureCode"]: item for item in db_raw.get("features", [])}
    return queue, features_map


def flatten_queue(queue):
    items = []
    for wave in queue.get("waves", []):
        for feat in wave.get("features", []):
            items.append({**feat, "wave": wave["wave"], "waveName": wave["name"]})
    return sorted(items, key=lambda x: x["order"])


def unmet_dependencies(feat, features_map):
    unmet = []
    for dep in feat.get("dependsOn", []):
        dep_info = features_map.get(dep)
        if not dep_info or dep_info.get("status") != "Completed":
            unmet.append(dep)
    return unmet


def cmd_list(args):
    queue, features_map = load_data()
    items = flatten_queue(queue)
    current_wave = None
    for item in items:
        if item["wave"] != current_wave:
            current_wave = item["wave"]
            print(f"\n=== WAVE {current_wave}: {item['waveName']} ===")
        code = item["featureCode"]
        info = features_map.get(code, {})
        status = info.get("status", "Unknown")
        deps = item.get("dependsOn", [])
        unmet = unmet_dependencies(item, features_map)
        ready = "DONE" if status == "Completed" else ("READY" if not unmet else f"BLOCKED({','.join(unmet)})")
        title = info.get("title", "")
        print(f"#{item['order']:02d} [STT {item['stt']:02d}] {code:19s} | {status:10s} | {ready:28s} | {title}")


def cmd_next(args):
    queue, features_map = load_data()
    items = flatten_queue(queue)
    for item in items:
        code = item["featureCode"]
        info = features_map.get(code, {})
        if info.get("status") == "Completed":
            continue
        unmet = unmet_dependencies(item, features_map)
        if not unmet:
            print(f"NEXT UNBLOCKED FEATURE: #{item['order']:02d} (STT {item['stt']}) {code}")
            print(f"Title     : {info.get('title', '')}")
            print(f"Wave      : {item['wave']} - {item['waveName']}")
            print(f"Projects  : {', '.join(item.get('projects', []))}")
            print(f"Status    : {info.get('status')}")
            print(f"Plan      : {info.get('planPath')}")
            print(f"TechSpec  : {info.get('docPath')}")
            print(f"TestSpec  : {info.get('testPath')}")
            return 0
    print("All queued features are Completed or blocked.")
    return 0


def run_step(name, cmd, cwd):
    print(f"[VERIFY] {name}: {cmd} (cwd={cwd})")
    proc = subprocess.run(cmd, cwd=str(cwd), shell=True)
    if proc.returncode != 0:
        print(f"[FAIL] {name} exited with {proc.returncode}")
        return False
    print(f"[PASS] {name}")
    return True


def cmd_verify(args):
    queue, features_map = load_data()
    items = {x["featureCode"]: x for x in flatten_queue(queue)}
    code = args.code.upper()
    if code not in items:
        print(f"Feature {code} not found in execution-queue.json", file=sys.stderr)
        return 1
    item = items[code]
    unmet = unmet_dependencies(item, features_map)
    if unmet:
        print(f"Cannot verify/pass {code}: unmet dependencies: {', '.join(unmet)}", file=sys.stderr)
        return 1

    projects = set(item.get("projects", []))
    checks = []
    if "memofit-api" in projects:
        checks.append(("API Prisma Validate", "npx prisma validate", ROOT / "memofit-api"))
        checks.append(("API Integration Tests", "npm test", ROOT / "memofit-api"))
        checks.append(("API Swagger Coverage", "node src/docs/check-coverage.js", ROOT / "memofit-api"))
    if "memofit-web" in projects:
        checks.append(("Web TypeCheck", "npx tsc -p tsconfig.app.json --noEmit", ROOT / "memofit-web"))
        checks.append(("Web Vite Build", "npm run build", ROOT / "memofit-web"))
    if "memofit-admin" in projects:
        checks.append(("Admin TypeCheck", "npx tsc -p tsconfig.app.json --noEmit", ROOT / "memofit-admin"))
        checks.append(("Admin Angular Build", "npm run build", ROOT / "memofit-admin"))

    for name, cmd, cwd in checks:
        if not run_step(name, cmd, cwd):
            return 1

    if args.mark_pass:
        res = subprocess.run(
            ["python3", str(ROOT / ".agents" / "scripts" / "feature_db.py"), "update-status", code, "Completed"],
            cwd=str(ROOT),
        )
        if res.returncode != 0:
            return res.returncode
        print(f"[PASS] {code} verified and marked Completed in features-db.json")
    return 0


def cmd_status(args):
    queue, features_map = load_data()
    items = flatten_queue(queue)
    total = len(items)
    completed = sum(1 for x in items if features_map.get(x["featureCode"], {}).get("status") == "Completed")
    ready = sum(
        1
        for x in items
        if features_map.get(x["featureCode"], {}).get("status") != "Completed"
        and not unmet_dependencies(x, features_map)
    )
    print(f"Total: {total} | Completed: {completed} | Remaining: {total - completed} | Currently Ready: {ready}")


def main():
    parser = argparse.ArgumentParser(description="Dependency-ordered Memofit feature queue runner")
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("list").set_defaults(func=cmd_list)
    sub.add_parser("next").set_defaults(func=cmd_next)
    sub.add_parser("status").set_defaults(func=cmd_status)

    p_verify = sub.add_parser("verify")
    p_verify.add_argument("code")
    p_verify.add_argument("--mark-pass", action="store_true")
    p_verify.set_defaults(func=cmd_verify)

    args = parser.parse_args()
    sys.exit(args.func(args) or 0)


if __name__ == "__main__":
    main()
