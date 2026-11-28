import json
import os

def clean_vault_p(p):
    if not p: return ''
    if p.startswith('docs/'): p = p[5:]
    if p.endswith('.md'): p = p[:-3]
    return p

def main():
    root = "/home/thnh/Documents/Projects/memofit"
    with open(os.path.join(root, "docs/features/features-db.json"), "r", encoding="utf-8") as f:
        db = json.load(f)

    features = db.get("features", [])
    
    uiweb = [f for f in features if f.get("module") == "UIWEB"]
    uiadm = [f for f in features if f.get("module") == "UIADM"]
    uifound = [f for f in features if f.get("module") == "UI"]
    backend = [f for f in features if f.get("module") not in ["UIWEB", "UIADM", "UI"]]

    doc = """# DANH MỤC TỔNG HỢP TOÀN BỘ TÍNH NĂNG & MÀN HÌNH GIAO DIỆN HỆ SINH THÁI MEMOFIT

> **Quy mô dự án**: 111 Tính năng & Màn hình giao diện chuẩn hóa  
> **Phân hệ**: `memofit-web` (Học viên - React), `memofit-admin` (Quản trị CMS - Angular 21), `memofit-api` (Backend Express 5 + PostgreSQL 28 bảng).  
> **Chuẩn tài liệu**: Bộ 4 tài liệu (`plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`), tuân thủ 100% Zero-Comment Policy, Anti-Shortcut & Strict UI Guardrails.  
> 🗺️ **Kế hoạch Phân rã Công việc (WBS) & Mạng Nơ-ron Lộ Trình Thực Thi**: [[architecture/project-wbs-master-roadmap|Bản đồ Lộ trình WBS & Mạng Nơ-ron Hệ Thống]].  
> 🌐 **Bộ Tài Liệu Kiến Trúc & Vận Hành Toàn Cục**:  
> - [[architecture/system-flows/system-architecture-and-data-flows|1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)]]  
> - [[architecture/api-standards|2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)]]  
> - [[architecture/environment-variables-dictionary|3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)]]  

---

## 📱 PHẦN A: 28 MÀN HÌNH GIAO DIỆN HỌC VIÊN (`memofit-web` — React + Tailwind v4 + Framer Motion)

| Mã Tính Năng | Task ID | Tên Màn Hình Giao Diện Thực Tế | Bộ Tài Liệu Mạng Nơ-ron (Obsidian Links) |
| :--- | :--- | :--- | :--- |
"""
    for f in uiweb:
        code = f["featureCode"]
        tid = f"TASK-UIWEB-{f.get('number', 1):02d}"
        title = f["title"]
        plan = clean_vault_p(f.get("planPath", ""))
        spec = clean_vault_p(f.get("docPath", "")) or plan.replace("/plan", "/technical-spec")
        test = clean_vault_p(f.get("testPath", "")) or plan.replace("/plan", "/test-spec")
        cl = clean_vault_p(f.get("changelogPath", "")) or plan.replace("/plan", "/changelog")
        links = f"[[{plan}|Plan]] · [[{spec}|Spec]] · [[{test}|Test]] · [[{cl}|Log]]"
        doc += f"| `{code}` | `{tid}` | {title} | {links} |\n"

    doc += """
---

## 🏢 PHẦN B: 25 MÀN HÌNH QUẢN TRỊ CMS DOANH NGHIỆP (`memofit-admin` — Angular 21 + Material + Tailwind)

| Mã Tính Năng | Task ID | Tên Màn Hình Quản Trị CMS | Bộ Tài Liệu Mạng Nơ-ron (Obsidian Links) |
| :--- | :--- | :--- | :--- |
"""
    for f in uiadm:
        code = f["featureCode"]
        tid = f"TASK-UIADM-{f.get('number', 1):02d}"
        title = f["title"]
        plan = clean_vault_p(f.get("planPath", ""))
        spec = clean_vault_p(f.get("docPath", "")) or plan.replace("/plan", "/technical-spec")
        test = clean_vault_p(f.get("testPath", "")) or plan.replace("/plan", "/test-spec")
        cl = clean_vault_p(f.get("changelogPath", "")) or plan.replace("/plan", "/changelog")
        links = f"[[{plan}|Plan]] · [[{spec}|Spec]] · [[{test}|Test]] · [[{cl}|Log]]"
        doc += f"| `{code}` | `{tid}` | {title} | {links} |\n"

    doc += """
---

## 🎨 PHẦN C: NỀN TẢNG UI & DESIGN SYSTEM DÙNG CHUNG (8 Features)

| Mã Tính Năng | Task ID | Tên Nền Tảng Design System | Bộ Tài Liệu Mạng Nơ-ron (Obsidian Links) |
| :--- | :--- | :--- | :--- |
"""
    for f in uifound:
        code = f["featureCode"]
        tid = f"TASK-UI-DS-{f.get('number', 1):02d}"
        title = f["title"]
        plan = clean_vault_p(f.get("planPath", ""))
        spec = clean_vault_p(f.get("docPath", "")) or plan.replace("/plan", "/technical-spec")
        test = clean_vault_p(f.get("testPath", "")) or plan.replace("/plan", "/test-spec")
        cl = clean_vault_p(f.get("changelogPath", "")) or plan.replace("/plan", "/changelog")
        links = f"[[{plan}|Plan]] · [[{spec}|Spec]] · [[{test}|Test]] · [[{cl}|Log]]"
        doc += f"| `{code}` | `{tid}` | {title} | {links} |\n"

    doc += """
---

## ⚙️ PHẦN D: BACKEND SERVICES, DATABASE & LOGIC ENGINES (50 Features)

| Mã Tính Năng | Phân Hệ | Tên Dịch Vụ Backend / CSDL | Bộ Tài Liệu Mạng Nơ-ron (Obsidian Links) |
| :--- | :---: | :--- | :--- |
"""
    for f in backend:
        code = f["featureCode"]
        mod = f.get("module", "CORE")
        title = f["title"]
        plan = clean_vault_p(f.get("planPath", ""))
        spec = clean_vault_p(f.get("docPath", "")) or plan.replace("/plan", "/technical-spec")
        test = clean_vault_p(f.get("testPath", "")) or plan.replace("/plan", "/test-spec")
        cl = clean_vault_p(f.get("changelogPath", "")) or plan.replace("/plan", "/changelog")
        links = f"[[{plan}|Plan]] · [[{spec}|Spec]] · [[{test}|Test]] · [[{cl}|Log]]"
        doc += f"| `{code}` | `{mod}` | {title} | {links} |\n"

    with open(os.path.join(root, "docs/features/master-feature-index.md"), "w", encoding="utf-8") as f:
        f.write(doc)
    print("Master feature index regenerated cleanly with exact 4-column Wikilink tables!")

main()
