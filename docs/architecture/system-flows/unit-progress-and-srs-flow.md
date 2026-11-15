---
id: architecture-system-flows-unit-progress-and-srs-flow
layer: 2-spoke
keywords: ["sm-2", "srs", "flow", "unit-progress-and-srs-flow", "quiz_results", "user_path_progress", "user_vocabulary_progress"]
related_code: []
ai_links: []
---

# LUỒNG DỮ LIỆU ĐỒNG BỘ TIẾN ĐỘ HỌC & THUẬT TOÁN SM-2 (SM-2 SRS & UNIT PROGRESS FLOW)

---

## 1. SƠ ĐỒ LUỒNG DỮ LIỆU TỔNG THỂ (END-TO-END FLOW) · SM-2 SRS Flow

```mermaid
sequenceDiagram
    autonumber
    actor HọcViên as Học viên (memofit-web)
    participant UI as Giao diện Bài tập (Framer Motion)
    participant API as Controller/Service (memofit-api)
    participant SM2 as Thuật toán SM-2 Engine
    participant DB as PostgreSQL Database

    HọcViên->>UI: Hoàn thành câu hỏi từ vựng (chọn độ nhớ 0..5 hoặc trả lời trắc nghiệm)
    UI->>API: POST /api/user-vocabulary-progress/review { vocabulary_id, q_score, response_time_ms }
    
    activate API
    API->>DB: Lấy bản ghi tiến độ hiện tại (repetitions, interval_days, ease_factor)
    DB-->>API: Tiến độ cũ
    
    API->>SM2: Tính toán chu kỳ mới: calculateNextReview(currentData, q_score)
    Note over SM2: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))<br/>Cập nhật interval_days & next_review_date
    SM2-->>API: Dữ liệu mới (ease_factor', interval_days', next_review_date)
    
    API->>DB: UPSERT user_vocabulary_progress
    API->>DB: INSERT quiz_results (Lưu lịch sử chi tiết)
    API-->>UI: 200 OK { next_review_date, status: 'learning' | 'mastered' }
    deactivate API

    UI-->>HọcViên: Hiệu ứng cộng EXP, cập nhật trạng thái thẻ từ
```

---

## 2. QUY TRÌNH HỌC VÀ LƯU TRỮ UNIT 3 BƯỚC · SM-2 SRS Flow

```mermaid
stateDiagram-v2
    [*] --> Step1_Vocab: Khởi tạo Unit
    
    state Step1_Vocab {
        [*] --> Flashcards: Xem từ, IPA, Nghĩa, Ví dụ
        Flashcards --> QuickCheck: Làm Cloze Test / Ghép từ
        QuickCheck --> Step1_Done
    }

    Step1_Vocab --> Step2_Reading: Đạt yêu cầu Bước 1
    
    state Step2_Reading {
        [*] --> MiniPassage: Đọc đoạn văn chứa từ vựng Bước 1
        MiniPassage --> ComprehensionQuiz: Trả lời 1-2 câu hỏi nội dung
        ComprehensionQuiz --> Step2_Done
    }

    Step2_Reading --> Step3_Writing: Đạt yêu cầu Bước 2

    state Step3_Writing {
        [*] --> ScrambledSentence: Kéo thả / click ghép từ thành câu
        ScrambledSentence --> GuidedWriting: Điền/dịch câu có từ khóa
        GuidedWriting --> Step3_Done
    }

    Step3_Writing --> UnitCompleted: Submit kết quả toàn Unit
    
    state UnitCompleted {
        [*] --> UpdateUnitProgress: Ghi nhận user_path_progress
        UpdateUnitProgress --> AddRewards: Cộng EXP, Tăng Streak, Kiểm tra Tim
        AddRewards --> PushToSRSQueue: Nạp từ mới vào kho SM-2
    }

    UnitCompleted --> [*]
```

---

## Smart Links · SM-2 SRS Flow

- Bảng tiến trình: `user_vocabulary_progress`, `user_path_progress`, `quiz_sessions` thuộc phân hệ 7 ([AUTO-SKIP] [[architecture/enterprise-crm-billing-database-spec|enterprise-crm-billing-database-spec]]).
