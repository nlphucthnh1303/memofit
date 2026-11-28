import json
import os
import re

def to_vault_path(rel_path):
    if not rel_path:
        return ""
    p = rel_path
    if p.startswith("docs/"):
        p = p[5:]
    if p.endswith(".md"):
        p = p[:-3]
    return p

def main():
    root = "/home/thnh/Documents/Projects/memofit"
    docs_dir = os.path.join(root, "docs")
    db_path = os.path.join(docs_dir, "features/features-db.json")

    with open(db_path, "r", encoding="utf-8") as f:
        db = json.load(f)

    features = db.get("features", [])
    features_by_code = {f["featureCode"]: f for f in features}

    feature_vault_paths = {}
    for f in features:
        code = f["featureCode"]
        plan_p = to_vault_path(f.get("planPath", ""))
        doc_p = to_vault_path(f.get("docPath", ""))
        test_p = to_vault_path(f.get("testPath", ""))
        cl_p = to_vault_path(f.get("changelogPath", ""))

        if not doc_p and plan_p:
            doc_p = os.path.join(os.path.dirname(plan_p), "technical-spec")
        if not test_p and plan_p:
            test_p = os.path.join(os.path.dirname(plan_p), "test-spec")
        if not cl_p and plan_p:
            cl_p = os.path.join(os.path.dirname(plan_p), "changelog")

        feature_vault_paths[code] = {
            "plan": plan_p,
            "spec": doc_p,
            "test": test_p,
            "changelog": cl_p,
            "title": f.get("title", ""),
            "predecessors": f.get("predecessors", []),
            "successors": f.get("successors", []),
            "critical": f.get("criticalPath", False),
            "blast": f.get("blastRadius", "LOW"),
            "sprint": f.get("sprint", "Sprint 0"),
            "contracts": f.get("contracts", "Hợp đồng tiêu chuẩn"),
            "chain_test": f.get("chainTest", "Kiểm thử chuỗi thực tế")
        }

    updated_plans = 0
    updated_specs = 0
    updated_tests = 0
    updated_cls = 0

    for code, info in feature_vault_paths.items():
        plan_file = os.path.join(docs_dir, info["plan"] + ".md")
        spec_file = os.path.join(docs_dir, info["spec"] + ".md")
        test_file = os.path.join(docs_dir, info["test"] + ".md")
        cl_file = os.path.join(docs_dir, info["changelog"] + ".md")

        if os.path.exists(plan_file):
            with open(plan_file, "r", encoding="utf-8") as pf:
                p_text = pf.read()

            pred_wikis = []
            for p in info["predecessors"]:
                p_info = feature_vault_paths.get(p)
                if p_info and p_info["plan"]:
                    pred_wikis.append(f"[[{p_info['plan']}|{p}: {p_info['title']}]]")
                else:
                    pred_wikis.append(f"`{p}`")
            pred_str = ", ".join(pred_wikis) if pred_wikis else "*Khởi nguyên (Root Task)*"

            succ_wikis = []
            for s in info["successors"]:
                s_info = feature_vault_paths.get(s)
                if s_info and s_info["plan"]:
                    succ_wikis.append(f"[[{s_info['plan']}|{s}: {s_info['title']}]]")
                else:
                    succ_wikis.append(f"`{s}`")
            succ_str = ", ".join(succ_wikis) if succ_wikis else "*Điểm kết thúc luồng (Leaf Task)*"

            neural_block = f"""## 🔗 MẠNG NƠ-RON LIÊN KẾT & PHÂN TÍCH TÁC ĐỘNG (NEURAL DEPENDENCY & BLAST RADIUS)

### 1. Khớp Thần Kinh Tiến Trình (Lineage Predecessors & Successors)
- **Tiền đề bắt buộc (Predecessors)**: {pred_str}
- **Hệ quả kích hoạt (Successors)**: {succ_str}
- **Đường găng (Critical Path)**: {'🔴 **[CRITICAL PATH]** (Bắt buộc hoàn thành đúng hạn, ảnh hưởng toàn hệ thống)' if info['critical'] else '🟢 **[STANDARD]**'}
- **Sprint vận hành**: `{info['sprint']}`

### 2. Bộ 4 Tài Liệu Tính Năng Chuẩn Hóa (Feature Suite Lineage)
- 📑 **Đặc tả Kỹ thuật**: [[{info['spec']}|Technical Spec: {code}]]
- 🧪 **Kịch bản Kiểm thử**: [[{info['test']}|Test Spec: {code}]]
- 📝 **Nhật ký Thay đổi**: [[{info['changelog']}|Changelog: {code}]]

### 3. Hợp Đồng Dữ Liệu Kế Thừa (Shared Contracts & Data Lineage)
- **Hợp đồng DTO / API / CSDL**: `{info['contracts']}`
- **Nguyên tắc luồng dữ liệu**: Dữ liệu phải kế thừa trực tiếp từ các task tiền đề, cấm tự tạo dữ liệu độc lập.

### 4. Đánh Giá Bán Kính Tác Động (Impact Blast Radius)
- **Mức độ ảnh hưởng khi thay đổi**: **`{info['blast']}`**
- **Phạm vi lan truyền**: Mọi thay đổi về contract hay logic của `{code}` sẽ kích hoạt kiểm tra lại toàn bộ danh sách Successors: {succ_str}.

---
"""
            pattern = r"## 🔗 MẠNG NƠ-RON LIÊN KẾT.*?(?=\n## |\Z)"
            if re.search(pattern, p_text, re.DOTALL):
                p_text = re.sub(pattern, neural_block.strip(), p_text, flags=re.DOTALL)
            else:
                target = "## 2. Phân Rã 5 Tầng"
                if target in p_text:
                    p_text = p_text.replace(target, neural_block + "\n" + target)
                else:
                    p_text += "\n\n" + neural_block

            with open(plan_file, "w", encoding="utf-8") as pf:
                pf.write(p_text)
            updated_plans += 1

        if os.path.exists(spec_file):
            with open(spec_file, "r", encoding="utf-8") as sf:
                s_text = sf.read()

            pred_spec_wikis = []
            for p in info["predecessors"]:
                p_info = feature_vault_paths.get(p)
                if p_info and p_info["spec"]:
                    pred_spec_wikis.append(f"[[{p_info['spec']}|Hợp đồng {p}: {p_info['title']}]]")
            pred_spec_str = ", ".join(pred_spec_wikis) if pred_spec_wikis else "*Khởi nguyên*"

            spec_lineage_block = f"""## 🔗 MẠNG NƠ-RON & HỢP ĐỒNG KẾ THỪA (CONTRACT LINEAGE)
- 📋 **Kế hoạch Thực thi**: [[{info['plan']}|Plan: {code}]]
- 🧪 **Kịch bản Kiểm thử**: [[{info['test']}|Test Spec: {code}]]
- 📌 **Hợp đồng API Tiền đề kế thừa**: {pred_spec_str}
- 📑 **Hợp đồng DTO hiện tại**: `{info['contracts']}`

---
"""
            s_pattern = r"## 🔗 MẠNG NƠ-RON & HỢP ĐỒNG KẾ THỪA.*?(?=\n## |\Z)"
            if re.search(s_pattern, s_text, re.DOTALL):
                s_text = re.sub(s_pattern, spec_lineage_block.strip(), s_text, flags=re.DOTALL)
            else:
                s_text += "\n\n" + spec_lineage_block

            with open(spec_file, "w", encoding="utf-8") as sf:
                sf.write(s_text)
            updated_specs += 1

        if os.path.exists(test_file):
            with open(test_file, "r", encoding="utf-8") as tf:
                t_text = tf.read()

            pred_test_wikis = []
            for p in info["predecessors"]:
                p_info = feature_vault_paths.get(p)
                if p_info and p_info["test"]:
                    pred_test_wikis.append(f"[[{p_info['test']}|Test {p}: {p_info['title']}]]")
            pred_test_str = ", ".join(pred_test_wikis) if pred_test_wikis else "*Khởi nguyên*"

            test_lineage_block = f"""## 🧪 KIỂM THỬ TÍCH HỢP LIÊN TÍNH NĂNG (CROSS-FEATURE INTEGRATION TEST)

### 1. Khớp Thần Kinh Kiểm Thử (Integration Chain Lineage)
- 📋 **Kế hoạch Tính năng**: [[{info['plan']}|Plan: {code}]]
- 📑 **Đặc tả Kỹ thuật**: [[{info['spec']}|Technical Spec: {code}]]
- 🔗 **Chuỗi kiểm thử tiền đề bắt buộc**: {pred_test_str}

### 2. Kịch Bản Tích Hợp Chuỗi Thực Tế
- **Kịch bản kiểm thử luồng thực tế**: `{info['chain_test']}`
- **Chống Mock Tích Hợp (Zero-Mock Integration)**: Tuyệt đối không giả lập phản hồi của các tiền đề. Toàn bộ dữ liệu phải được gọi và phản hồi từ môi trường API và Database thực tế.

---
"""
            t_pattern = r"## 🧪 KIỂM THỬ TÍCH HỢP.*?(?=\n## |\Z)"
            if re.search(t_pattern, t_text, re.DOTALL):
                t_text = re.sub(t_pattern, test_lineage_block.strip(), t_text, flags=re.DOTALL)
            else:
                t_text += "\n\n" + test_lineage_block

            with open(test_file, "w", encoding="utf-8") as tf:
                tf.write(t_text)
            updated_tests += 1

        if os.path.exists(cl_file):
            with open(cl_file, "r", encoding="utf-8") as cf:
                c_text = cf.read()

            suite_links = f"""## 📚 BỘ 4 TÀI LIỆU CHUẨN HÓA
- [[{info['plan']}|Kế hoạch Triển khai (plan.md)]]
- [[{info['spec']}|Đặc tả Kỹ thuật (technical-spec.md)]]
- [[{info['test']}|Kịch bản Kiểm thử (test-spec.md)]]
- [[{info['changelog']}|Nhật ký Cập nhật (changelog.md)]]
"""
            c_pattern = r"## 📚 BỘ 4 TÀI LIỆU.*?(?=\n## |\Z)"
            if re.search(c_pattern, c_text, re.DOTALL):
                c_text = re.sub(c_pattern, suite_links.strip(), c_text, flags=re.DOTALL)
            else:
                c_text = re.sub(r"- \[`plan\.md`\].*?- \[`changelog\.md`\].*?\n", suite_links, c_text, flags=re.DOTALL)
                if suite_links not in c_text:
                    c_text += "\n\n" + suite_links

            with open(cl_file, "w", encoding="utf-8") as cf:
                cf.write(c_text)
            updated_cls += 1

    master_index_file = os.path.join(docs_dir, "features/master-feature-index.md")
    if os.path.exists(master_index_file):
        with open(master_index_file, "r", encoding="utf-8") as mf:
            m_text = mf.read()

        for code, info in feature_vault_paths.items():
            old_pattern = rf"\[Plan\]\(file://docs/.*?\)\s*·\s*\[Spec\]\(file://docs/.*?\)\s*·\s*\[Test\]\(file://docs/.*?\)"
            replacement = f"[[{info['plan']}|Plan]] · [[{info['spec']}|Spec]] · [[{info['test']}|Test]] · [[{info['changelog']}|Log]]"
            m_text = re.sub(rf"(`{code}`.*?)\|.*?", rf"\1| {replacement} |", m_text)

        wbs_wikilink = "[[architecture/project-wbs-master-roadmap|Bản đồ Lộ trình WBS & Mạng Nơ-ron Hệ Thống]]"
        m_text = re.sub(r"\[\*\*`docs/architecture/project-wbs-master-roadmap\.md`\*\*\].*?\)", wbs_wikilink, m_text)

        with open(master_index_file, "w", encoding="utf-8") as mf:
            mf.write(m_text)
        print("Updated master-feature-index.md with Obsidian Wikilinks!")

    wbs_roadmap_file = os.path.join(docs_dir, "architecture/project-wbs-master-roadmap.md")
    if os.path.exists(wbs_roadmap_file):
        with open(wbs_roadmap_file, "r", encoding="utf-8") as wf:
            w_text = wf.read()

        for code, info in feature_vault_paths.items():
            w_pattern = rf"\[Plan\]\(file:///.*?/{code}.*?/plan\.md\)\s*·\s*\[Test\]\(file:///.*?/{code}.*?/test-spec\.md\)"
            w_rep = f"[[{info['plan']}|Plan]] · [[{info['test']}|Test]]"
            w_text = re.sub(w_pattern, w_rep, w_text)

        with open(wbs_roadmap_file, "w", encoding="utf-8") as wf:
            wf.write(w_text)
        print("Updated project-wbs-master-roadmap.md with Obsidian Wikilinks!")

    print(f"Summary: {updated_plans} plans, {updated_specs} specs, {updated_tests} tests, {updated_cls} changelogs interconnected with Obsidian Wikilinks!")

main()
