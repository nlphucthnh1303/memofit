---
name: docs
description: Cập nhật và đồng bộ tài liệu dự án vào thư mục tài liệu gốc docs/. Tham chiếu đến quy chuẩn cây tài liệu /write-docs. Dùng khi người dùng gõ /docs hoặc yêu cầu cập nhật tài liệu.
---

# Skill `/docs` — Cập Nhật & Đồng Bộ Tài Liệu (Documentation Management)

Lệnh `/docs` là cổng đồng bộ tài liệu toàn diện của dự án, tuân thủ cấu trúc cây thư mục tài liệu chuẩn tại `docs/`.

> 💡 **Khuyến nghị**: Đối với tài liệu gắn với từng tính năng cụ thể hoặc chuẩn hóa hệ thống, ưu tiên sử dụng cú pháp chuẩn:
> ```bash
> /write-docs [feature-code | system]
> ```
> Tham chiếu quy chuẩn: .agents/skills/write-docs/SKILL.md.

---

## 1. Cấu Trúc Thư Mục Tài Liệu Chuẩn (`/docs`)

```
docs/
├── architecture/
│   └── system-flows/
├── features/
│   └── [module-name]/
│       └── [feature-code]-[feature-slug]/
│           ├── plan.md
│           ├── technical-spec.md
│           └── changelog.md
├── rules/
│   └── active-rules.md
└── summaries/
    └── [session-date]-[session-id].md
```

## 2. Quy Trình Đồng Bộ
1. Xác định nội dung thay đổi (`git status`, `git diff`).
2. Định vị file tài liệu tương ứng theo cấu trúc chuẩn.
3. Cập nhật nội dung có cấu trúc rõ ràng, giữ nguyên lịch sử cũ.
4. Báo cáo kết quả kèm Markdown hyperlink `file://`.
