import json

def regenerate_wbs_doc():
    with open("/home/thnh/Documents/Projects/memofit/docs/features/features-db.json", "r", encoding="utf-8") as f:
        db = json.load(f)
    
    features = db.get("features", [])
    
    sprints = {}
    for feat in features:
        sprint_name = feat.get("sprint", "Sprint 0: Nền Tảng Kỹ Thuật & Design System")
        sprints.setdefault(sprint_name, []).append(feat)

    doc = """# KẾ HOẠCH PHÂN RÃ CÔNG VIỆC (WBS) & MẠNG NƠ-RON LIÊN KẾT TOÀN HỆ THỐNG MEMOFIT

> **Phương pháp luận**: Work Breakdown Structure (WBS), Neural Docs Knowledge Graph (Mạng nơ-ron tài liệu), Bi-directional Dependency Lineage, Impact Blast Radius & Cross-Feature Integration Testing.  
> **Quy mô tích hợp**: **111 Nhiệm vụ chuẩn hóa** bao gồm:  
> - **10 Nhiệm vụ Nền tảng (Sprint 0)**: Monorepo Architecture, PostgreSQL 28 Tables Schema, 8 Bộ Design System Primitives.  
> - **48 Nhiệm vụ Backend & Logic Engines**: Express 5, Prisma ORM, SM-2, Gemini AI, PayOS Gateway, Crons, Aggregation Engines.  
> - **53 Nhiệm vụ Màn hình UI Thực tế**: 28 màn hình Học viên (`memofit-web`) và 25 màn hình Quản trị CMS (`memofit-admin`).  
> **Đặc tả liên kết**: 100% các file `plan.md` và `test-spec.md` đã được liên kết hai chiều (Predecessors ⬌ Successors) và có kịch bản Integration Test chuỗi không dùng Mock data.

---

## 🧭 SƠ ĐỒ ĐẠI HỆ QUAN HỆ & LUỒNG THỰC THI TUẦN TỰ (CRITICAL DEPENDENCY FLOW)

```mermaid
flowchart TD
    classDef foundation fill:#1e293b,stroke:#475569,stroke-width:2px,color:#f8fafc;
    classDef backend fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#93c5fd;
    classDef web fill:#022c22,stroke:#10b981,stroke-width:2px,color:#a7f3d0;
    classDef admin fill:#450a0a,stroke:#ef4444,stroke-width:2px,color:#fca5a5;

    subgraph S0["Sprint 0: Nền Tảng Kỹ Thuật & Design System"]
        SYS["FEAT-SYSTEM-001<br/>Monorepo Setup"]:::foundation --> DB["FEAT-CORE-001<br/>PostgreSQL 28 Tables"]:::foundation
        DB --> DS_WEB["FEAT-UI-001..005<br/>Design System Web"]:::foundation
        DB --> DS_ADM["FEAT-UI-006..008<br/>Design System Admin"]:::foundation
    end

    subgraph S1["Sprint 1: Định Danh, Bảo Mật & Cấu Hình Toàn Cục"]
        DB --> AUTH_API["FEAT-AUTH-002 / 003<br/>OTP & JWT Stateless"]:::backend
        AUTH_API --> RBAC_API["FEAT-RBAC-001<br/>Dynamic RBAC Guard"]:::backend
        AUTH_API --> CFG_API["FEAT-CONFIG-001<br/>System Config API"]:::backend
        
        AUTH_API --> UI_LAND["FEAT-UIWEB-001<br/>Landing Hero"]:::web
        UI_LAND --> UI_REG["FEAT-UIWEB-002<br/>Register View"]:::web
        UI_REG --> UI_OTP["FEAT-UIWEB-003<br/>OTP Modal"]:::web
        UI_OTP --> UI_LOGIN["FEAT-UIWEB-004<br/>Login View"]:::web
        UI_LOGIN --> UI_RESET["FEAT-UIWEB-005<br/>Reset Pass"]:::web
        UI_LOGIN --> UI_ONB["FEAT-UIWEB-006<br/>Onboarding Survey"]:::web

        RBAC_API --> ADM_LOGIN["FEAT-UIADM-001<br/>Admin Login"]:::admin
        ADM_LOGIN --> ADM_RBAC["FEAT-UIADM-023<br/>RBAC Matrix"]:::admin
        CFG_API --> ADM_CFG["FEAT-UIADM-024<br/>Global Config UI"]:::admin
    end

    subgraph S2["Sprint 2: Khung Lộ Trình CEFR & Kho Tri Thức Từ Vựng"]
        DB --> CUR_API["FEAT-CURRICULUM-001<br/>CEFR & Unit API"]:::backend
        DB --> VOC_API["FEAT-VOCABULARY-001<br/>Vocab & Topic API"]:::backend
        
        CUR_API --> ADM_PATH["FEAT-UIADM-002<br/>CEFR Paths Table"]:::admin
        ADM_PATH --> ADM_LVL["FEAT-UIADM-003<br/>Level Editor"]:::admin
        ADM_LVL --> ADM_UNT["FEAT-UIADM-004<br/>Units Sequence"]:::admin
        ADM_UNT --> ADM_PAS["FEAT-UIADM-005<br/>Passage Editor"]:::admin

        VOC_API --> ADM_VOC["FEAT-UIADM-006<br/>Dictionary Table"]:::admin
        ADM_VOC --> ADM_VOC_ED["FEAT-UIADM-007<br/>Word Form"]:::admin
        VOC_API --> ADM_TOPIC["FEAT-UIADM-008<br/>Topics Table"]:::admin
        ADM_VOC --> ADM_IMP["FEAT-UIADM-009<br/>Batch Import Excel"]:::admin

        CUR_API --> WEB_MAP["FEAT-UIWEB-007<br/>Saga Map Roadmap"]:::web
    end

    subgraph S3["Sprint 3: AI Studio Soạn Thảo & Kiểm Duyệt Câu Hỏi"]
        VOC_API --> AI_GEN_API["FEAT-AI-001<br/>Gemini Content Gen"]:::backend
        AI_GEN_API --> ADM_AI_PAS["FEAT-UIADM-010<br/>AI Reading Studio"]:::admin
        AI_GEN_API --> ADM_AI_QUE["FEAT-UIADM-011<br/>AI Question Gen"]:::admin
        ADM_AI_QUE --> ADM_AI_PRM["FEAT-UIADM-012<br/>Prompt Settings"]:::admin
        ADM_AI_QUE --> ADM_AI_BNK["FEAT-UIADM-013<br/>Question Moderation"]:::admin
    end

    subgraph S4["Sprint 4: Cỗ Máy Học 3 Bước & Phản Hồi Gia Sư AI"]
        CUR_API & VOC_API & ADM_AI_BNK --> LRN_API["FEAT-LEARNING-001<br/>Unit Session Engine"]:::backend
        LRN_API --> WEB_SHL["FEAT-UIWEB-008<br/>Unit Shell Layout"]:::web
        WEB_SHL --> WEB_STP1["FEAT-UIWEB-009<br/>Step 1: 3D Flashcard"]:::web
        WEB_STP1 --> WEB_STP2["FEAT-UIWEB-010<br/>Step 2: Interactive Reading"]:::web
        WEB_STP2 --> WEB_STP3A["FEAT-UIWEB-011<br/>Step 3a: Word Scramble"]:::web
        WEB_STP3A --> WEB_STP3B["FEAT-UIWEB-012<br/>Step 3b: Translation"]:::web
        
        DB --> AI_ERR_API["FEAT-AI-004<br/>Grammar Error API"]:::backend
        WEB_STP3B -.->|"Làm sai"| WEB_AI_DRW["FEAT-UIWEB-013<br/>AI Tutor Drawer"]:::web
        AI_ERR_API --> WEB_AI_DRW
        WEB_STP3B --> WEB_VIC["FEAT-UIWEB-014<br/>Victory Screen"]:::web
    end

    subgraph S5["Sprint 5: Cỗ Máy Trí Nhớ SM-2 & Sổ Tay Từ Vựng"]
        LRN_API --> SRS_API["FEAT-SRS-001<br/>SM-2 Spaced Rep Engine"]:::backend
        SRS_API --> WEB_SRS_Q["FEAT-UIWEB-015<br/>SRS Due Queue"]:::web
        WEB_SRS_Q --> WEB_SRS_BAR["FEAT-UIWEB-016<br/>Rating Action Bar"]:::web
        VOC_API --> WEB_NOTE["FEAT-UIWEB-017<br/>Personal Notebook"]:::web
        WEB_NOTE --> WEB_WORD_MDL["FEAT-UIWEB-018<br/>Word Detail Modal"]:::web
    end

    subgraph S6["Sprint 6: Đánh Giá Xếp Lớp & Video Bài Giảng Tương Tác"]
        DB --> EXAM_API["FEAT-EXAM-001<br/>Exam & Score Engine"]:::backend
        EXAM_API --> ADM_EXAM["FEAT-UIADM-016<br/>Exam Bank CMS"]:::admin
        ADM_EXAM --> ADM_EXAM_ED["FEAT-UIADM-017<br/>Exam Paper Editor"]:::admin
        EXAM_API --> WEB_EXAM_INT["FEAT-UIWEB-020<br/>Placement Intro"]:::web
        WEB_EXAM_INT --> WEB_EXAM["FEAT-UIWEB-021<br/>Placement Exam"]:::web
        WEB_EXAM --> WEB_EXAM_RES["FEAT-UIWEB-022<br/>Score & Level Result"]:::web

        DB --> MED_API["FEAT-MEDIA-001<br/>Video & Subtitle API"]:::backend
        MED_API --> ADM_VID["FEAT-UIADM-014<br/>Video CMS Table"]:::admin
        ADM_VID --> ADM_VID_ED["FEAT-UIADM-015<br/>Subtitle Sync Editor"]:::admin
        MED_API --> WEB_VID_LIB["FEAT-UIWEB-018<br/>Video Library"]:::web
        WEB_VID_LIB --> WEB_VID["FEAT-UIWEB-019<br/>Interactive Video"]:::web
    end

    subgraph S7["Sprint 7: Phân Tích Thói Quen & Cá Nhân Hóa Học Tập"]
        LRN_API --> STAT_API["FEAT-ANALYTICS-001<br/>Streak Analytics Engine"]:::backend
        STAT_API --> WEB_STRK["FEAT-UIWEB-024<br/>Streak 365 Heatmap"]:::web
        DB --> WEB_PROF["FEAT-UIWEB-023<br/>User Profile View"]:::web
        WEB_PROF --> WEB_GOAL["FEAT-UIWEB-025<br/>Study Goals Modal"]:::web
    end

    subgraph S8["Sprint 8: Thương Mại Hóa, VietQR PayOS & Quản Trị Thuê Bao"]
        DB --> BIL_API["FEAT-BILLING-001<br/>PRO Plans & Subs API"]:::backend
        BIL_API --> ADM_PLN["FEAT-UIADM-020<br/>Plans Management"]:::admin
        BIL_API --> WEB_PRC["FEAT-UIWEB-026<br/>PRO Pricing Table"]:::web
        
        BIL_API --> PAY_API["FEAT-PAYMENT-001<br/>VietQR PayOS Init"]:::backend
        WEB_PRC --> WEB_PAY["FEAT-UIWEB-027<br/>VietQR Checkout Modal"]:::web
        PAY_API --> WEB_PAY
        
        PAY_API --> WH_API["FEAT-PAYMENT-002<br/>PayOS Webhook HMAC"]:::backend
        WH_API --> ADM_PAY_REC["FEAT-UIADM-022<br/>Reconciliation Table"]:::admin
        WH_API --> WEB_HIST["FEAT-UIWEB-028<br/>Order History View"]:::web
        
        BIL_API --> ADM_SUB["FEAT-UIADM-021<br/>Active Subscriptions"]:::admin
        BIL_API --> CRON_SUB["FEAT-BILLING-003<br/>Auto-Downgrade Cron"]:::backend
    end

    subgraph S9["Sprint 9: CRM Vận Hành & Dashboard Ra Quyết Định"]
        AUTH_API & LRN_API & BIL_API --> CRM_API["FEAT-CRM-001<br/>Learner CRM Engine"]:::backend
        CRM_API --> ADM_CRM["FEAT-UIADM-018<br/>Learners CRM Table"]:::admin
        ADM_CRM --> ADM_CRM_360["FEAT-UIADM-019<br/>360 Degree Profile"]:::admin

        STAT_API & WH_API --> EXEC_API["FEAT-ANALYTICS-003<br/>Executive Analytics Engine"]:::backend
        EXEC_API --> ADM_EXEC["FEAT-UIADM-025<br/>Executive Dashboard"]:::admin
    end
```

---

## 📋 MA TRẬN 10 SPRINTS MẠNG NƠ-RON & TÁC ĐỘNG LAN TRUYỀN
"""

    sorted_sprints = sorted(sprints.keys())
    for s_name in sorted_sprints:
        feat_list = sprints[s_name]
        doc += f"\n### {s_name.upper()}\n"
        doc += "| Mã Task | Tên Nhiệm Vụ | Phân Hệ | Tiền Đề (Predecessors) | Hệ Quả (Successors) | Bán Kính Tác Động | Đường Găng | Kế Hoạch / Kiểm Thử |\n"
        doc += "| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |\n"
        for f in feat_list:
            code = f["featureCode"]
            title = f["title"]
            mod = f.get("module", "")
            preds = ", ".join(f.get("predecessors", [])) or "*Khởi nguyên*"
            succs = ", ".join(f.get("successors", [])) or "*Kết thúc luồng*"
            blast = f.get("blastRadius", "LOW")
            crit = "🔴 **CP**" if f.get("criticalPath") else "🟢 Std"
            plan_link = f"[Plan](file:///home/thnh/Documents/Projects/memofit/{f['planPath']})"
            test_link = f"[Test](file:///home/thnh/Documents/Projects/memofit/{f.get('testPath', '')})" if f.get('testPath') else ""
            doc += f"| `{code}` | {title} | `{mod}` | {preds} | {succs} | **{blast}** | {crit} | {plan_link} · {test_link} |\n"

    doc += """
---

## 🎯 NGUYÊN TẮC VẬN HÀNH MẠNG NƠ-RON TÀI LIỆU (KNOWLEDGE GRAPH INTEGRITY)

1. **Khớp nối hai chiều bất biến (Bi-directional Traceability)**:
   - Khi bất kỳ một task nào sửa đổi logic hoặc interface DTO, toàn bộ danh sách `Successors` trong file `plan.md` của task đó phải được AI duyệt lại để cập nhật tương thích.
2. **Kiểm thử tích hợp chuỗi thực tế (No-Mock Chain Test)**:
   - Trước khi đánh dấu task hoàn tất (`Completed`), AI phải thực thi kịch bản kiểm thử tích hợp liên module được định nghĩa trong `test-spec.md` kết nối trực tiếp với các task Tiền đề (`Predecessors`), cấm dùng dữ liệu giả lập (No-Mock).
3. **Phân tích bán kính nổ (Impact Blast Radius)**:
   - Task có bán kính tác động `HIGH` (như `FEAT-CORE-001`, `FEAT-AUTH-003`, `FEAT-LEARNING-001`, `FEAT-PAYMENT-001`) nếu bị lỗi sẽ làm sập toàn bộ các phân hệ con. Mọi thay đổi ở các task này phải được kiểm tra qua `test-spec.md` nghiêm ngặt nhất.
"""

    with open("/home/thnh/Documents/Projects/memofit/docs/architecture/project-wbs-master-roadmap.md", "w", encoding="utf-8") as f:
        f.write(doc)
    print("Regenerated docs/architecture/project-wbs-master-roadmap.md successfully!")

regenerate_wbs_doc()
