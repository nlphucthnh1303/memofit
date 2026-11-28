import os
import glob
import re
import shutil

def main():
    root = "/home/thnh/Documents/Projects/memofit"
    docs_dir = os.path.join(root, "docs")

    # 1. Delete docs/.obsidian/
    obsidian_dir = os.path.join(docs_dir, ".obsidian")
    if os.path.exists(obsidian_dir):
        shutil.rmtree(obsidian_dir)
        print("✓ Removed docs/.obsidian/")
    else:
        print("- docs/.obsidian/ does not exist")

    # 2. Clean plan.md & 01-plan.md
    plan_files = glob.glob(os.path.join(docs_dir, "**/plan.md"), recursive=True) + \
                 glob.glob(os.path.join(docs_dir, "**/01-plan.md"), recursive=True)
    plan_pattern = re.compile(r"## 🔗 MẠNG NƠ-RON LIÊN KẾT.*?\n---\n?", re.DOTALL)
    plan_cleaned = 0
    for p in plan_files:
        with open(p, "r", encoding="utf-8") as f:
            content = f.read()
        cleaned = plan_pattern.sub("", content)
        cleaned = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", cleaned)
        if cleaned != content:
            with open(p, "w", encoding="utf-8") as f:
                f.write(cleaned)
            plan_cleaned += 1
    print(f"✓ Cleaned {plan_cleaned} plan files")

    # 3. Clean technical-spec.md & 02-flow.md
    spec_files = glob.glob(os.path.join(docs_dir, "**/technical-spec.md"), recursive=True) + \
                 glob.glob(os.path.join(docs_dir, "**/02-flow.md"), recursive=True)
    spec_block_pattern = re.compile(r"\n+## 🔗 MẠNG NƠ-RON & HỢP ĐỒNG KẾ THỪA.*", re.DOTALL)
    spec_cleaned = 0
    for s in spec_files:
        with open(s, "r", encoding="utf-8") as f:
            content = f.read()
        cleaned = spec_block_pattern.sub("\n", content)
        cleaned = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", cleaned)
        if cleaned != content:
            with open(s, "w", encoding="utf-8") as f:
                f.write(cleaned)
            spec_cleaned += 1
    print(f"✓ Cleaned {spec_cleaned} technical-spec files")

    # 4. Clean test-spec.md
    test_files = glob.glob(os.path.join(docs_dir, "**/test-spec.md"), recursive=True)
    test_block_pattern = re.compile(r"\n+## 🧪 KIỂM THỬ TÍCH HỢP LIÊN TÍNH NĂNG.*", re.DOTALL)
    test_header_pattern = re.compile(r"> \*\*Bộ 4 tài liệu liên kết\*\*: .*")
    test_cleaned = 0
    for t in test_files:
        with open(t, "r", encoding="utf-8") as f:
            content = f.read()
        cleaned = test_block_pattern.sub("\n", content)
        if "02-features" in t:
            cleaned = test_header_pattern.sub(
                r"> **Bộ 4 tài liệu**: [Kế hoạch Triển khai (plan.md)](./01-plan.md) · [Đặc tả Kỹ thuật (technical-spec.md)](./02-flow.md) · [Nhật ký Cập nhật (changelog.md)](./03-changelog.md)",
                cleaned
            )
        else:
            cleaned = test_header_pattern.sub(
                r"> **Bộ 4 tài liệu**: [Kế hoạch Triển khai (plan.md)](./plan.md) · [Đặc tả Kỹ thuật (technical-spec.md)](./technical-spec.md) · [Nhật ký Cập nhật (changelog.md)](./changelog.md)",
                cleaned
            )
        cleaned = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", cleaned)
        if cleaned != content:
            with open(t, "w", encoding="utf-8") as f:
                f.write(cleaned)
            test_cleaned += 1
    print(f"✓ Cleaned {test_cleaned} test-spec files")

    # 5. Clean changelog.md & 03-changelog.md
    cl_files = glob.glob(os.path.join(docs_dir, "**/changelog.md"), recursive=True) + \
               glob.glob(os.path.join(docs_dir, "**/03-changelog.md"), recursive=True)
    cl_block_pattern = re.compile(r"\s*## 📚 BỘ 4 TÀI LIỆU.*", re.DOTALL)
    cl_cleaned = 0
    for c in cl_files:
        with open(c, "r", encoding="utf-8") as f:
            content = f.read()
        if "03-changelog" in c:
            rep = """
- Xuất bản bộ 4 tài liệu đặc tả chuẩn hóa:
  - [`plan.md`](./01-plan.md)
  - [`technical-spec.md`](./02-flow.md)
  - [`test-spec.md`](./test-spec.md)
  - [`changelog.md`](./03-changelog.md)
"""
        else:
            rep = """
  - [`plan.md`](./plan.md)
  - [`technical-spec.md`](./technical-spec.md)
  - [`test-spec.md`](./test-spec.md)
  - [`changelog.md`](./changelog.md)
"""
        cleaned = cl_block_pattern.sub(rep, content)
        cleaned = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", cleaned)
        if cleaned != content:
            with open(c, "w", encoding="utf-8") as f:
                f.write(cleaned)
            cl_cleaned += 1
    print(f"✓ Cleaned {cl_cleaned} changelog files")

    # 6. Clean master-feature-index.md
    master_index_file = os.path.join(docs_dir, "features/master-feature-index.md")
    if os.path.exists(master_index_file):
        with open(master_index_file, "r", encoding="utf-8") as f:
            m_text = f.read()

        m_text = m_text.replace("| Bộ Tài Liệu Mạng Nơ-ron (Obsidian Links) |", "| Bộ Tài Liệu Quy Chuẩn |")
        m_text = re.sub(r"\[\[architecture/project-wbs-master-roadmap\|.*?\]\]", "[Bản đồ Lộ trình WBS & Hệ Thống](../architecture/project-wbs-master-roadmap.md)", m_text)
        m_text = re.sub(r"\[\[architecture/system-flows/system-architecture-and-data-flows\|(.*?)\]\]", r"[\1](../architecture/system-flows/system-architecture-and-data-flows.md)", m_text)
        m_text = re.sub(r"\[\[architecture/api-standards\|(.*?)\]\]", r"[\1](../architecture/api-standards.md)", m_text)
        m_text = re.sub(r"\[\[architecture/environment-variables-dictionary\|(.*?)\]\]", r"[\1](../architecture/environment-variables-dictionary.md)", m_text)

        def repl_feature(m):
            p = m.group(1)
            label = m.group(2)
            if p.startswith("features/"):
                p = p[len("features/"):]
                return f"[{label}](./{p}.md)"
            elif p.startswith("02-features/"):
                return f"[{label}](../{p}.md)"
            return f"[{label}](./{p}.md)"

        m_text = re.sub(r"\[\[(.*?\bfeatures/.*?)\|(.*?)\]\]", repl_feature, m_text)
        m_text = re.sub(r"\[\[(02-features/.*?)\|(.*?)\]\]", repl_feature, m_text)
        m_text = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", m_text)

        with open(master_index_file, "w", encoding="utf-8") as f:
            f.write(m_text)
        print("✓ Cleaned master-feature-index.md")

    # 7. Clean project-wbs-master-roadmap.md
    wbs_file = os.path.join(docs_dir, "architecture/project-wbs-master-roadmap.md")
    if os.path.exists(wbs_file):
        with open(wbs_file, "r", encoding="utf-8") as f:
            w_text = f.read()

        w_text = re.sub(r"\[\[architecture/system-flows/system-architecture-and-data-flows\|(.*?)\]\]", r"[\1](./system-flows/system-architecture-and-data-flows.md)", w_text)
        w_text = re.sub(r"\[\[architecture/api-standards\|(.*?)\]\]", r"[\1](./api-standards.md)", w_text)
        w_text = re.sub(r"\[\[architecture/environment-variables-dictionary\|(.*?)\]\]", r"[\1](./environment-variables-dictionary.md)", w_text)
        w_text = re.sub(r"\[\[features/master-feature-index\|(.*?)\]\]", r"[\1](../features/master-feature-index.md)", w_text)

        def repl_wbs(m):
            p = m.group(1)
            label = m.group(2)
            if p.startswith("features/"):
                return f"[{label}](../{p}.md)"
            elif p.startswith("02-features/"):
                return f"[{label}](../{p}.md)"
            return f"[{label}](./{p}.md)"

        w_text = re.sub(r"\[\[(.*?\bfeatures/.*?)\|(.*?)\]\]", repl_wbs, w_text)
        w_text = re.sub(r"\[\[(02-features/.*?)\|(.*?)\]\]", repl_wbs, w_text)
        w_text = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", w_text)

        with open(wbs_file, "w", encoding="utf-8") as f:
            f.write(w_text)
        print("✓ Cleaned project-wbs-master-roadmap.md")

    # 8. Clean architecture overview docs
    arch_files = [
        os.path.join(docs_dir, "architecture/environment-variables-dictionary.md"),
        os.path.join(docs_dir, "architecture/api-standards.md"),
        os.path.join(docs_dir, "architecture/system-flows/system-architecture-and-data-flows.md")
    ]
    for af in arch_files:
        if os.path.exists(af):
            with open(af, "r", encoding="utf-8") as f:
                text = f.read()

            text = re.sub(
                r"> \*\*Obsidian Links\*\*: .*",
                lambda m: re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", m.group(0)).replace("> **Obsidian Links**:", "> **Tài liệu liên quan**:"),
                text
            )
            text = re.sub(
                r"\[\[architecture/project-wbs-master-roadmap\|(.*?)\]\]",
                r"[\1](../project-wbs-master-roadmap.md)" if "system-flows" in af else r"[\1](./project-wbs-master-roadmap.md)",
                text
            )
            text = re.sub(r"\[\[.*?\|(.*?)\]\]", r"\1", text)

            with open(af, "w", encoding="utf-8") as f:
                f.write(text)
            print(f"✓ Cleaned {os.path.basename(af)}")

    # 9. Verification
    all_md = glob.glob(os.path.join(docs_dir, "**/*.md"), recursive=True)
    remaining_count = 0
    remaining_files = []
    for f in all_md:
        with open(f, "r", encoding="utf-8") as fp:
            c = fp.read()
            if "[[" in c:
                remaining_count += 1
                remaining_files.append(f)

    print("\n--- KẾT QUẢ KIỂM TRA TOÀN VẸN ---")
    print(f"Số file markdown còn chứa [[...]] trong docs: {remaining_count}")
    if remaining_files:
        for rf in remaining_files[:10]:
            print(f"  - {rf}")

if __name__ == "__main__":
    main()
