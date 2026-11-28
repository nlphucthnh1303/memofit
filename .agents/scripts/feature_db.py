import argparse
import datetime
import json
import os
import re
import sys

DB_RELATIVE_PATH = "docs/features/features-db.json"

def get_workspace_root():
    current_dir = os.path.abspath(os.getcwd())
    while current_dir != os.path.dirname(current_dir):
        if any(os.path.exists(os.path.join(current_dir, marker)) for marker in ["AGENTS.md", "CLAUDE.md", "WORKSPACE.md", ".agents", ".git"]):
            return current_dir
        current_dir = os.path.dirname(current_dir)
    return os.path.abspath(os.getcwd())

def get_db_path():
    return os.path.join(get_workspace_root(), DB_RELATIVE_PATH)

def load_db():
    path = get_db_path()
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        initial_data = {"features": []}
        with open(path, "w", encoding="utf-8") as f:
            json.dump(initial_data, f, indent=2, ensure_ascii=False)
        return initial_data
    with open(path, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except Exception:
            return {"features": []}

def save_db(data):
    path = get_db_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    compact_path = os.path.join(get_workspace_root(), "docs/features/features-compact.json")
    compact = {}
    for feat in data.get("features", []):
        code = feat.get("featureCode")
        if not code:
            continue
        compact[code] = {
            "title": feat.get("title", ""),
            "module": feat.get("module", ""),
            "status": feat.get("status", ""),
            "plan": feat.get("planPath", ""),
            "doc": feat.get("docPath", ""),
            "test": feat.get("testPath", ""),
            "log": feat.get("changelogPath", "")
        }
    with open(compact_path, "w", encoding="utf-8") as f:
        json.dump(compact, f, indent=2, ensure_ascii=False)

def slugify(text):
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    return text.strip("-")

def get_next_feature_code(module_name):
    module_upper = module_name.upper().replace("-", "").strip()
    db = load_db()
    highest_num = 0
    pattern = re.compile(rf"^FEAT-{re.escape(module_upper)}-(\d+)$")
    for item in db.get("features", []):
        code = item.get("featureCode", "")
        match = pattern.match(code)
        if match:
            num = int(match.group(1))
            if num > highest_num:
                highest_num = num
    next_num = highest_num + 1
    return f"FEAT-{module_upper}-{next_num:03d}"

def cmd_list(args):
    db = load_db()
    features = db.get("features", [])
    if args.json:
        print(json.dumps(features, indent=2, ensure_ascii=False))
        return
    if not features:
        print("No features recorded in Local DB.")
        return
    header = f"{'CODE':<16} | {'STATUS':<12} | {'MODULE':<10} | {'TITLE'}"
    print(header)
    print("-" * len(header))
    for feat in features:
        print(f"{feat.get('featureCode', ''):<16} | {feat.get('status', ''):<12} | {feat.get('module', ''):<10} | {feat.get('title', '')}")

def cmd_get(args):
    db = load_db()
    code_target = args.code.upper().strip()
    for feat in db.get("features", []):
        if feat.get("featureCode", "").upper() == code_target:
            print(json.dumps(feat, indent=2, ensure_ascii=False))
            return
    sys.exit(1)

def cmd_next_code(args):
    print(get_next_feature_code(args.module))

def cmd_create(args):
    db = load_db()
    module = args.module.upper().replace("-", "").strip()
    code = get_next_feature_code(module)
    slug = args.slug if args.slug else slugify(args.title)
    module_folder = module.lower()
    folder_name = f"{code.lower()}-{slug}"
    feature_dir = os.path.join(get_workspace_root(), "docs", "features", module_folder, folder_name)
    os.makedirs(feature_dir, exist_ok=True)
    
    plan_path = f"docs/features/{module_folder}/{folder_name}/plan.md"
    doc_path = f"docs/features/{module_folder}/{folder_name}/technical-spec.md"
    changelog_path = f"docs/features/{module_folder}/{folder_name}/changelog.md"
    
    now = datetime.datetime.now().astimezone().isoformat()
    record = {
        "featureCode": code,
        "title": args.title,
        "module": module,
        "status": args.status if args.status else "Planned",
        "planPath": plan_path,
        "docPath": doc_path,
        "changelogPath": changelog_path,
        "createdAt": now,
        "updatedAt": now
    }
    
    db.setdefault("features", []).append(record)
    save_db(db)
    
    full_plan_path = os.path.join(get_workspace_root(), plan_path)
    if not os.path.exists(full_plan_path):
        with open(full_plan_path, "w", encoding="utf-8") as f:
            f.write(f"# Implementation Plan: {code} - {args.title}\n\n- Mã tính năng: [{code}]\n- Mục tiêu tính năng: {args.title}\n- Trạng thái: Planned\n\n## Danh sách file cần chỉnh sửa/tạo mới\n\n| Repository | Đường dẫn file | Loại thao tác | Mục đích |\n|---|---|---|---|\n\n## Chi tiết API\n\n### API tạo mới\n- Method: \n- Route: \n- Request Body: \n- Response Schema: \n\n### API chỉnh sửa\n- Thay đổi: \n\n## Phương án giải quyết & Từng bước thực hiện\n\n1. Tầng dữ liệu & Database\n2. Tầng logic nghiệp vụ & Service\n3. Tầng giao diện người dùng (UI)\n")
            
    full_doc_path = os.path.join(get_workspace_root(), doc_path)
    if not os.path.exists(full_doc_path):
        with open(full_doc_path, "w", encoding="utf-8") as f:
            f.write(f"# Technical Specification: {code} - {args.title}\n\n- Mã tính năng: [{code}]\n- Trạng thái: Planned\n\n## Kiến Trúc & Luồng Dữ Liệu\n\n## DTOs & Schema\n")
            
    full_changelog_path = os.path.join(get_workspace_root(), changelog_path)
    if not os.path.exists(full_changelog_path):
        with open(full_changelog_path, "w", encoding="utf-8") as f:
            f.write(f"# Changelog: {code} - {args.title}\n\n## [{now[:10]}] Khởi tạo kế hoạch tính năng\n- Khởi tạo mã tính năng {code}\n")
            
    if args.code_only:
        print(code)
    else:
        print(json.dumps(record, indent=2, ensure_ascii=False))

def cmd_update_status(args):
    db = load_db()
    code_target = args.code.upper().strip()
    found = False
    for feat in db.get("features", []):
        if feat.get("featureCode", "").upper() == code_target:
            feat["status"] = args.status
            feat["updatedAt"] = datetime.datetime.now().astimezone().isoformat()
            found = True
            break
    if not found:
        sys.exit(1)
    save_db(db)
    print(f"Updated {code_target} status to {args.status}")

def cmd_search(args):
    db = load_db()
    query = args.query.lower().strip()
    matched = []
    for feat in db.get("features", []):
        code = feat.get("featureCode", "").lower()
        title = feat.get("title", "").lower()
        module = feat.get("module", "").lower()
        plan = feat.get("planPath", "").lower()
        doc = feat.get("docPath", "").lower()
        if query in code or query in title or query in module or query in plan or query in doc:
            matched.append(feat)
    if args.code_only:
        if matched:
            print(matched[0].get("featureCode", ""))
        else:
            print("")
        return
    print(json.dumps(matched, indent=2, ensure_ascii=False))

def cmd_stats(args):
    db = load_db()
    features = db.get("features", [])
    total = len(features)
    by_status = {}
    by_module = {}
    for f in features:
        st = f.get("status", "Unknown")
        mod = f.get("module", "Unknown")
        by_status[st] = by_status.get(st, 0) + 1
        by_module[mod] = by_module.get(mod, 0) + 1
    res = {
        "total": total,
        "by_status": by_status,
        "by_module": by_module
    }
    print(json.dumps(res, indent=2, ensure_ascii=False))

def cmd_sync_compact(args):
    db = load_db()
    save_db(db)
    print("Synchronized docs/features/features-compact.json")

def main():
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command")

    list_p = subparsers.add_parser("list")
    list_p.add_argument("--json", action="store_true")

    get_p = subparsers.add_parser("get")
    get_p.add_argument("code")

    next_p = subparsers.add_parser("next-code")
    next_p.add_argument("module")

    create_p = subparsers.add_parser("create")
    create_p.add_argument("--module", required=True)
    create_p.add_argument("--title", required=True)
    create_p.add_argument("--slug")
    create_p.add_argument("--status", default="Planned")
    create_p.add_argument("--code-only", action="store_true")

    status_p = subparsers.add_parser("update-status")
    status_p.add_argument("code")
    status_p.add_argument("status")

    search_p = subparsers.add_parser("search")
    search_p.add_argument("query")
    search_p.add_argument("--code-only", action="store_true")

    subparsers.add_parser("stats")
    subparsers.add_parser("sync-compact")

    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        sys.exit(1)

    if args.command == "list":
        cmd_list(args)
    elif args.command == "get":
        cmd_get(args)
    elif args.command == "next-code":
        cmd_next_code(args)
    elif args.command == "create":
        cmd_create(args)
    elif args.command == "update-status":
        cmd_update_status(args)
    elif args.command == "search":
        cmd_search(args)
    elif args.command == "stats":
        cmd_stats(args)
    elif args.command == "sync-compact":
        cmd_sync_compact(args)

if __name__ == "__main__":
    main()
