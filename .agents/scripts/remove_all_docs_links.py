import os
import glob
import re
import json

def main():
    root = "/home/thnh/Documents/Projects/memofit"
    docs_dir = os.path.join(root, "docs")

    # 1. Clean features-db.json
    db_path = os.path.join(docs_dir, "features/features-db.json")
    with open(db_path, "r", encoding="utf-8") as f:
        db = json.load(f)

    allowed_keys = {
        "featureCode", "module", "number", "title", "slug",
        "status", "planPath", "docPath", "testPath", "changelogPath",
        "createdAt", "updatedAt"
    }

    cleaned_features = []
    for feat in db.get("features", []):
        new_feat = {k: v for k, v in feat.items() if k in allowed_keys}
        cleaned_features.append(new_feat)

    db["features"] = cleaned_features
    with open(db_path, "w", encoding="utf-8") as f:
        json.dump(db, f, indent=2, ensure_ascii=False)
    print("✓ Unlinked all feature relationships in features-db.json (removed predecessors, successors, contracts, chainTest)")

    # 2. Clean test-spec.md files
    test_files = glob.glob(os.path.join(docs_dir, "**/test-spec.md"), recursive=True)
    for tf in test_files:
        with open(tf, "r", encoding="utf-8") as f:
            content = f.read()

        # Remove markdown link in header
        content = re.sub(
            r"> \*\*Bộ 4 tài liệu\*\*: \[Kế hoạch Triển khai \(plan\.md\)\]\(.*?\) · \[Đặc tả Kỹ thuật \(technical-spec\.md\)\]\(.*?\) · \[Nhật ký Cập nhật \(changelog\.md\)\]\(.*?\)",
            "> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)",
            content
        )
        content = re.sub(
            r"> \*\*Bộ 4 tài liệu liên kết\*\*: .*",
            "> **Bộ 4 tài liệu**: Kế hoạch Triển khai (plan.md) · Đặc tả Kỹ thuật (technical-spec.md) · Nhật ký Cập nhật (changelog.md)",
            content
        )

        # Remove chain test lineage requirement
        content = re.sub(r"- 🔗 \*\*Chuỗi kiểm thử tiền đề bắt buộc\*\*: .*\n?", "", content)
        content = content.replace("### 5.1. Khớp Thần Kinh Kiểm Thử Chuỗi (Integration Chain Lineage)", "### 5.1. Kịch Bản Kiểm Thử Độc Lập")
        content = content.replace("## 5. KIỂM THỬ TÍCH HỢP LIÊN TÍNH NĂNG & CHỐNG GIAN LẬN", "## 5. KIỂM THỬ ĐỘC LẬP TÍNH NĂNG & CHỐNG GIAN LẬN")

        # Clean any remaining markdown links [label](path) inside test-spec
        # Only replace links to md files
        content = re.sub(r"\[([^\]]+)\]\((?:\./|\.\./|file:///)[^)]+\.md\)", r"\1", content)

        with open(tf, "w", encoding="utf-8") as f:
            f.write(content)
    print(f"✓ Cleaned {len(test_files)} test-spec files (unlinked suite links and chain dependencies)")

    # 3. Clean changelog.md & 03-changelog.md
    cl_files = glob.glob(os.path.join(docs_dir, "**/changelog.md"), recursive=True) + \
               glob.glob(os.path.join(docs_dir, "**/03-changelog.md"), recursive=True)
    for cf in cl_files:
        with open(cf, "r", encoding="utf-8") as f:
            content = f.read()

        # Replace markdown link list with clean inline text
        cl_rep = "- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa: `plan.md`, `technical-spec.md`, `test-spec.md`, `changelog.md`.\n"
        content = re.sub(r"- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa:\s*(?:- \[`.*?`\]\(.*?\)\s*)+", cl_rep, content)
        content = re.sub(r"- Kế hoạch thực thi: \[plan\.md\]\(.*?\)\s*- Đặc tả kỹ thuật: \[technical-spec\.md\]\(.*?\)\s*- Kiến trúc tổng thể: \[multi-project-ecosystem-specification\.md\]\(.*?\)",
                         "- Xuất bản bộ tài liệu đặc tả: `plan.md`, `technical-spec.md`, `multi-project-ecosystem-specification.md`", content)
        content = re.sub(r"\[([^\]]+)\]\((?:\./|\.\./|file:///)[^)]+\.md\)", r"\1", content)

        with open(cf, "w", encoding="utf-8") as f:
            f.write(content)
    print(f"✓ Cleaned {len(cl_files)} changelog files (converted links to plain text)")

    # 4. Clean master-feature-index.md
    m_path = os.path.join(docs_dir, "features/master-feature-index.md")
    if os.path.exists(m_path):
        with open(m_path, "r", encoding="utf-8") as f:
            m_text = f.read()

        m_text = m_text.replace(
            "> 🗺️ **Kế hoạch Phân rã Công việc (WBS) & Mạng Nơ-ron Lộ Trình Thực Thi**: [Bản đồ Lộ trình WBS & Hệ Thống](../architecture/project-wbs-master-roadmap.md).",
            "> 🗺️ **Kế hoạch Phân rã Công việc (WBS)**: Bản đồ Lộ trình WBS Hệ Thống (project-wbs-master-roadmap.md)."
        )
        m_text = m_text.replace(
            "> - [1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)](../architecture/system-flows/system-architecture-and-data-flows.md)",
            "> - 1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)"
        )
        m_text = m_text.replace(
            "> - [2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)](../architecture/api-standards.md)",
            "> - 2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)"
        )
        m_text = m_text.replace(
            "> - [3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)](../architecture/environment-variables-dictionary.md)",
            "> - 3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)"
        )

        # Replace all table links [Plan](...) · [Spec](...) · [Test](...) · [Log](...) with plain text
        m_text = re.sub(r"\[Plan\]\(.*?\) · \[Spec\]\(.*?\) · \[Test\]\(.*?\) · \[Log\]\(.*?\)", "Plan · Spec · Test · Log", m_text)
        m_text = re.sub(r"\[([^\]]+)\]\([^)]+\.md\)", r"\1", m_text)

        with open(m_path, "w", encoding="utf-8") as f:
            f.write(m_text)
        print("✓ Cleaned master-feature-index.md (converted all table and header links to plain text)")

    # 5. Clean project-wbs-master-roadmap.md
    wbs_path = os.path.join(docs_dir, "architecture/project-wbs-master-roadmap.md")
    if os.path.exists(wbs_path):
        with open(wbs_path, "r", encoding="utf-8") as f:
            w_text = f.read()

        w_text = w_text.replace(
            "# KẾ HOẠCH PHÂN RÃ CÔNG VIỆC (WBS) & MẠNG NƠ-RON LIÊN KẾT TOÀN HỆ THỐNG MEMOFIT",
            "# KẾ HOẠCH PHÂN RÃ CÔNG VIỆC (WBS) TOÀN HỆ THỐNG MEMOFIT"
        )
        w_text = re.sub(r"> \*\*Đặc tả liên kết\*\*: .*\n", "", w_text)
        w_text = w_text.replace(
            "> - [1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)](./system-flows/system-architecture-and-data-flows.md)",
            "> - 1. Sơ Đồ Luồng Dữ Liệu Toàn Cục (System Architecture & Flows)"
        )
        w_text = w_text.replace(
            "> - [2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)](./api-standards.md)",
            "> - 2. Chuẩn Hóa API RESTful & Swagger UI (API Standards & Swagger Guide)"
        )
        w_text = w_text.replace(
            "> - [3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)](./environment-variables-dictionary.md)",
            "> - 3. Từ Điển Biến Môi Trường Toàn Cục (Environment Variables Dictionary)"
        )
        w_text = w_text.replace(
            "> 📑 **Danh Mục Tính Năng Tổng Thể**: [Master Feature Index (111 Tính Năng & Màn Hình)](../features/master-feature-index.md)",
            "> 📑 **Danh Mục Tính Năng Tổng Thể**: Master Feature Index (111 Tính Năng & Màn Hình)"
        )

        # In table rows: replace [Plan](...) · [Test](...) with Plan · Test
        w_text = re.sub(r"\[Plan\]\(.*?\) · \[Test\]\(.*?\)", "Plan · Test", w_text)
        w_text = re.sub(r"\[([^\]]+)\]\([^)]+\.md\)", r"\1", w_text)

        with open(wbs_path, "w", encoding="utf-8") as f:
            f.write(w_text)
        print("✓ Cleaned project-wbs-master-roadmap.md (unlinked all table and header links)")

    # 6. Clean plan.md files from any remaining markdown links
    plan_files = glob.glob(os.path.join(docs_dir, "**/plan.md"), recursive=True) + \
                 glob.glob(os.path.join(docs_dir, "**/01-plan.md"), recursive=True)
    for pf in plan_files:
        with open(pf, "r", encoding="utf-8") as f:
            content = f.read()
        cleaned = re.sub(r"\[([^\]]+)\]\((?:\./|\.\./|file:///)[^)]+\.md\)", r"\1", content)
        if cleaned != content:
            with open(pf, "w", encoding="utf-8") as f:
                f.write(cleaned)
    print("✓ Cleaned plan files from links")

    # 7. Clean architecture overview docs
    arch_files = glob.glob(os.path.join(docs_dir, "architecture/**/*.md"), recursive=True) + \
                 glob.glob(os.path.join(docs_dir, "01-architecture/**/*.md"), recursive=True)
    for af in arch_files:
        with open(af, "r", encoding="utf-8") as f:
            text = f.read()
        cleaned = re.sub(r"\[([^\]]+)\]\((?:\./|\.\./|file:///)[^)]+\.md\)", r"\1", text)
        if cleaned != text:
            with open(af, "w", encoding="utf-8") as f:
                f.write(cleaned)
    print("✓ Cleaned architecture overview files from links")

if __name__ == "__main__":
    main()
