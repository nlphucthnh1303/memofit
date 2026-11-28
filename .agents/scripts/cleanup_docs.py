import os
import shutil
import glob
import re

files_to_delete = [
    # 1. Archive legacy notes & index
    "docs/archive/legacy-notes/2026-10-29.md",
    "docs/archive/legacy-notes/API_ENDPOINTS.md",
    "docs/archive/legacy-notes/BANG_PHAN_BO_TASK_NGHIEP_VU.md",
    "docs/archive/legacy-notes/Chưa đặt tên 1.md",
    "docs/archive/legacy-notes/Chưa đặt tên.md",
    "docs/archive/legacy-notes/Feedback-Update-2026-11-09.md",
    "docs/archive/legacy-notes/QUẢN LÝ LỚP HỌC & CHỐT DANH SÁCH.md",
    "docs/archive/legacy-notes/Quy-chuan-He-thong-Ma-v3-0.md",
    "docs/archive/legacy-notes/Quy-trinh-Don-dang-ky-va-Thanh-toan.md",
    "docs/archive/legacy-notes/project-checkpoint.md",
    "docs/archive/master-archive-index.md",
    
    # 2. Extra redundant subplan in FEAT-EMAIL-007
    "docs/features/email/feat-email-007-tích-hợp-cấu-hình-mailer-động-cho-toàn-bộ-email-giao-dịch/email-tab-redesign-plan.md",
    
    # 3. Obsolete / redundant flow checks in architecture (11 files)
    "docs/architecture/database-export-20261020.md",
    "docs/architecture/system-flows/auth-account-settings-flow-check.md",
    "docs/architecture/system-flows/feat-cert-qr-verification-flow-check.md",
    "docs/architecture/system-flows/feat-email-007-smtp-default-flow-check.md",
    "docs/architecture/system-flows/feat-instructor-001-flow.md",
    "docs/architecture/system-flows/feat-reg-004-registration-detail-and-edit-flow.md",
    "docs/architecture/system-flows/feat-student-001-class-status-flow.md",
    "docs/architecture/system-flows/feat-student-001-mandatory-fields-and-email-exempt-flow.md",
    "docs/architecture/system-flows/code-system-v3-flow-check.md",
    "docs/architecture/system-flows/orders-and-certificates-flow-check.md",
    "docs/architecture/system-flows/README.md",
    
    # 4. Duplicate session summaries (4 files)
    "docs/summaries/2026-11-01-08f0c693-6147-4167-ad5b-226ca7042cef.md",
    "docs/summaries/2026-11-02-b5ddcb4f-7081-4a75-8668-72f8f29b8cd1.md",
    "docs/summaries/2026-11-05-cc43d53e.md",
    "docs/summaries/2026-11-10-55f76e2a.md"
]

deleted_count = 0
for f in files_to_delete:
    if os.path.exists(f):
        os.remove(f)
        deleted_count += 1
        print(f"Deleted: {f}")

# Remove empty legacy-notes and archive dirs
if os.path.exists("docs/archive/legacy-notes"):
    try:
        shutil.rmtree("docs/archive")
        print("Removed docs/archive directory.")
    except Exception as e:
        print("Error removing archive dir:", e)

# 2. Clean up FEAT-EMAIL-007 plan.md
email_plan = "docs/features/email/feat-email-007-tích-hợp-cấu-hình-mailer-động-cho-toàn-bộ-email-giao-dịch/plan.md"
if os.path.exists(email_plan):
    content = open(email_plan, "r", encoding="utf-8").read()
    # remove link to email-tab-redesign-plan
    content = re.sub(r"\n\s*-\s*📐 Thiết kế Tab Email:[^\n]+", "", content)
    with open(email_plan, "w", encoding="utf-8") as f:
        f.write(content)

# 3. Regenerate master-architecture-index.md with remaining active architecture files
arch_files = sorted(glob.glob("docs/architecture/**/*.md", recursive=True))
arch_lines = [
    "# Danh Mục Tài Liệu Kiến Trúc & Luồng Hệ Thống (Master Architecture Index)",
    "",
    "> **Bản đồ tra cứu toàn bộ các tài liệu kiến trúc, luồng xử lý và đặc tả kỹ thuật chuyên sâu của hệ thống.**",
    "> Kết nối mạng nơ-ron: `[[features/master-feature-index|Master Feature Index]]` · `[[architecture/project-wbs-master-roadmap|Bản Đồ Lộ Trình WBS]]` · `[[architecture/system-flows/system-architecture-and-data-flows|Sơ Đồ Luồng Toàn Cục]]`",
    "",
    "---",
    "",
    "## Danh Sách Toàn Bộ Tài Liệu Kiến Trúc (Architecture Catalog)",
    "",
    "| Tên Tập Tin | Phân Loại | Tiêu Đề / Mục Đích | Liên Kết Mạng Nơ-ron (Obsidian Wikilink) |",
    "|---|---|---|---|"
]

for af in arch_files:
    if "master-architecture-index.md" in af:
        continue
    rel = af.replace("docs/", "").replace(".md", "")
    base = os.path.basename(af)
    content = open(af, "r", encoding="utf-8").read()
    
    if "system-flows" in af:
        cat = "System Flows"
    elif "ui-ux" in af:
        cat = "UI/UX Specs"
    else:
        cat = "Core Architecture"
        
    m_title = re.search(r"^#\s+(.+)$", content, re.M)
    title = m_title.group(1).strip() if m_title else base.replace(".md", "")
    arch_lines.append(f"| `{base}` | `{cat}` | {title[:55]} | `[[{rel}|{base.replace('.md', '')}]]` |")

with open("docs/architecture/master-architecture-index.md", "w", encoding="utf-8") as f:
    f.write("\n".join(arch_lines) + "\n")

# 4. Regenerate master-summary-index.md with unique summaries
sum_files = sorted(glob.glob("docs/summaries/*.md"))
sum_lines = [
    "# Danh Mục Tổng Hợp Nhật Ký Phiên Hội Thoại (Master Summary Index)",
    "",
    "> **Tổng hợp các bản tóm tắt phiên làm việc, tiến độ triển khai và lịch sử trao đổi.**",
    "> Kết nối mạng nơ-ron: `[[features/master-feature-index|Master Feature Index]]` · `[[architecture/project-wbs-master-roadmap|Bản Đồ Lộ Trình WBS]]`",
    "",
    "---",
    "",
    "## Danh Sách Phiên Làm Việc (Session Logs)",
    "",
    "| Tên Tập Tin | Ngày Thực Hiện | Tiêu Đề / Tóm Lược Phiên | Liên Kết Mạng Nơ-ron (Obsidian Wikilink) |",
    "|---|---|---|---|"
]

for sf in sum_files:
    if "master-summary-index.md" in sf:
        continue
    rel = sf.replace("docs/", "").replace(".md", "")
    base = os.path.basename(sf)
    content = open(sf, "r", encoding="utf-8").read()
    m_date = re.search(r"(\d{4}-\d{2}-\d{2})", base)
    date_str = m_date.group(1) if m_date else "N/A"
    m_title = re.search(r"^#\s+(.+)$", content, re.M)
    title = m_title.group(1).strip() if m_title else base.replace(".md", "")
    sum_lines.append(f"| `{base}` | `{date_str}` | {title[:55]} | `[[{rel}|{base.replace('.md', '')}]]` |")

with open("docs/summaries/master-summary-index.md", "w", encoding="utf-8") as f:
    f.write("\n".join(sum_lines) + "\n")

# 5. Clean up master-feature-index.md (remove archive link)
mfi_path = "docs/features/master-feature-index.md"
if os.path.exists(mfi_path):
    mfi_content = open(mfi_path, "r", encoding="utf-8").read()
    mfi_content = re.sub(r"\n-\s*📦\s*\*\*Kho Lưu Trữ[^\n]+", "", mfi_content)
    with open(mfi_path, "w", encoding="utf-8") as f:
        f.write(mfi_content)

print(f"Cleanup complete! Deleted {deleted_count} obsolete/duplicate files.")
