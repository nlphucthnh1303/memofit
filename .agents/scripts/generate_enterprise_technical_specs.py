import json
import os

def clean_vault_p(p):
    if not p:
        return ""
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

    domain_configs = {
        "AUTH": {
            "arch_pattern": "Factory Pattern (Email Templates), Service Pattern, Time-based Verification Token, Stateless JWT Guard",
            "repo": "memofit-api",
            "actor": "Học Viên / User",
            "client_comp": "React Auth Component (memofit-web)",
            "service_name": "AuthService & OTPService",
            "primary_table": "users, verification_tokens",
            "endpoint": "POST /api/v1/auth/otp/verify",
            "req_dto": "VerifyOtpRequestDTO",
            "res_dto": "AuthTokenResponseDTO",
            "req_fields": "email: string (format email, required); otpCode: string (6 digits, required); type: 'REGISTER' | 'RESET_PASSWORD'",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",\n      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",\n      "user": {\n        "id": "usr_991823",\n        "email": "learner@memofit.vn",\n        "role": "LEARNER",\n        "isVerified": true\n      }\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/otp-expired",
            "err_title": "Mã xác thực OTP đã hết hạn hoặc không tồn tại",
            "err_status": 400,
            "err_detail": "Mã OTP đã hết hiệu lực sau 300 giây. Vui lòng yêu cầu mã xác nhận mới.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Chuỗi kết nối CSDL PostgreSQL truy vấn bảng users và verification_tokens"),
                ("JWT_SECRET", "memofit-api", "String", "Có (Secret)", "memofit_ultra_secret_key_32chars", "Khóa bí mật ký phát Access Token (HMAC SHA256)"),
                ("JWT_EXPIRES_IN", "memofit-api", "String", "Không", "1d", "Thời hạn hiệu lực của Access Token"),
                ("REFRESH_TOKEN_SECRET", "memofit-api", "String", "Có (Secret)", "memofit_refresh_secret_key_32chars", "Khóa ký phát Refresh Token độc lập"),
                ("EMAIL_USER", "memofit-api", "Email", "Có (Secret)", "noreply.memofit@gmail.com", "Tài khoản hòm thư gửi mã OTP"),
                ("EMAIL_PASS", "memofit-api", "String", "Có (Secret)", "xxxx yyyy zzzz wwww", "Mật khẩu ứng dụng SMTP Nodemailer")
            ],
            "configs": [
                ("OTP_EXPIRATION_SECONDS", "Integer", "300", "Thời hạn tồn tại của mã OTP xác thực (5 phút)"),
                ("OTP_MAX_RETRY_ATTEMPTS", "Integer", "3", "Số lần nhập sai OTP tối đa trước khi khóa tạm thời")
            ]
        },
        "CURRICULUM": {
            "arch_pattern": "Hierarchical Composite Pattern (Course -> Level -> Topic -> Unit), Stage Progression State Machine",
            "repo": "memofit-api",
            "actor": "Học Viên / Content Editor",
            "client_comp": "Curriculum Stage View (memofit-web / memofit-admin)",
            "service_name": "CurriculumService",
            "primary_table": "courses, levels, topics, learning_units",
            "endpoint": "GET /api/v1/curriculum/units/:unitId",
            "req_dto": "GetUnitDetailQueryDTO",
            "res_dto": "UnitDetailResponseDTO",
            "req_fields": "unitId: string (UUID / CUID, required, route param); includeVocabularies: boolean (optional)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "unitId": "unit_001_intro",\n      "title": "Daily Routine & Habits",\n      "stageNumber": 1,\n      "cefrLevel": "A1",\n      "isUnlocked": true,\n      "vocabularyCount": 15,\n      "estimatedDurationMinutes": 15\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/unit-locked",
            "err_title": "Bài học hiện đang bị khóa",
            "err_status": 403,
            "err_detail": "Bạn cần hoàn thành bài học tiền đề trước khi mở khóa bài học này.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Truy vấn danh mục khóa học, chặng học và bài học CEFR")
            ],
            "configs": [
                ("FREE_TIER_DAILY_VOCAB_LIMIT", "Integer", "20", "Số lượng từ vựng học viên gói Free được truy cập tối đa mỗi ngày")
            ]
        },
        "VOCABULARY": {
            "arch_pattern": "Repository Pattern, Stream Excel Parser (xlsx), Audio CDN Caching Layer",
            "repo": "memofit-api",
            "actor": "Admin Quản Trị / Học Viên",
            "client_comp": "Vocabulary Manager View (memofit-admin)",
            "service_name": "VocabularyService & ExcelImportService",
            "primary_table": "vocabularies, vocabulary_definitions, personal_notebooks",
            "endpoint": "POST /api/v1/vocabularies",
            "req_dto": "CreateVocabularyDTO",
            "res_dto": "VocabularyEntityResponseDTO",
            "req_fields": "word: string (min 1, max 100, required); phonetic: string (IPA standard); partOfSpeech: 'noun' | 'verb' | 'adj'; definitionVi: string; exampleSentence: string",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "id": "voc_90218",\n      "word": "perseverance",\n      "phonetic": "/ˌpɜː.sɪˈvɪə.rəns/",\n      "partOfSpeech": "noun",\n      "definitionVi": "Sự kiên trì, bền chí",\n      "audioUrl": "https://cdn.memofit.vn/audio/perseverance.mp3",\n      "cefrLevel": "B2"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/duplicate-word",
            "err_title": "Từ vựng đã tồn tại trong từ điển hệ thống",
            "err_status": 409,
            "err_detail": "Từ 'perseverance' với từ loại 'noun' đã được định nghĩa trong từ điển.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu trữ ngân hàng 10,000+ từ vựng và bảng phiên âm IPA"),
                ("UPLOAD_DIR", "memofit-api", "String", "Không", "uploads/", "Thư mục lưu trữ file Excel mẫu và audio phát âm cục bộ"),
                ("MAX_FILE_SIZE_MB", "memofit-api", "Number", "Không", "10", "Dung lượng tối đa file Excel import")
            ],
            "configs": [
                ("FREE_TIER_DAILY_VOCAB_LIMIT", "Integer", "20", "Giới hạn số lượng từ mới nạp vào sổ tay mỗi ngày cho tài khoản Free")
            ]
        },
        "AI": {
            "arch_pattern": "Gemini AI Integration Adapter, Prompt Engineering Strategy Pattern, Token Bucket Rate Limiter",
            "repo": "memofit-api",
            "actor": "Hệ Thống / Học Viên",
            "client_comp": "AI Tutor Assistant Drawer (memofit-web)",
            "service_name": "AIService & GeminiAdapter",
            "primary_table": "questions, ai_generation_logs",
            "endpoint": "POST /api/v1/ai/generate-distractors",
            "req_dto": "GenerateDistractorsRequestDTO",
            "res_dto": "GeneratedDistractorsResponseDTO",
            "req_fields": "targetWord: string (required); targetMeaning: string (required); cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1'; contextSentence: string",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "word": "perseverance",\n      "correctMeaning": "Sự kiên trì, bền chí",\n      "distractors": [\n        "Sự chần chừ, do dự",\n        "Lòng khoan dung, độ lượng",\n        "Thái độ hung hăng, khiêu khích"\n      ],\n      "promptTokensUsed": 45,\n      "completionTokensUsed": 38\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/gemini-rate-limit",
            "err_title": "Vượt ngưỡng giới hạn gọi Google Gemini AI",
            "err_status": 429,
            "err_detail": "Tần suất yêu cầu phân tích ngữ pháp vượt ngưỡng cho phép. Tự động kích hoạt Exponential Backoff.",
            "envs": [
                ("GEMINI_API_KEY", "memofit-api", "String", "Có (Secret)", "AIzaSyD-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", "Khóa API Google Generative AI (Gemini 1.5 Pro)"),
                ("GEMINI_MODEL_NAME", "memofit-api", "String", "Không", "gemini-1.5-pro", "Model định danh xử lý sinh câu hỏi ngữ pháp và giải thích lỗi sai")
            ],
            "configs": [
                ("AI_REQUEST_TIMEOUT_MS", "Integer", "8000", "Thời gian tối đa chờ phản hồi từ Gemini trước khi fallback")
            ]
        },
        "LEARNING": {
            "arch_pattern": "Finite State Machine (3-Step Unit Session Orchestrator), Daily Streak Heartbeat Worker",
            "repo": "memofit-api",
            "actor": "Học Viên",
            "client_comp": "Study Session Controller (memofit-web)",
            "service_name": "LearningSessionService & StreakEngine",
            "primary_table": "learning_sessions, session_steps, user_streaks",
            "endpoint": "POST /api/v1/learning-units/:unitId/submit-step",
            "req_dto": "SubmitStepRequestDTO",
            "res_dto": "SubmitStepResponseDTO",
            "req_fields": "sessionId: string (UUID, required); stepType: 'CARD_FLIP' | 'WORD_SCRAMBLE' | 'CLOZE_TEST'; userAnswers: Array<{ wordId: string; isCorrect: boolean; timeSpentSeconds: number }>",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "sessionId": "ses_882012",\n      "completedStep": "WORD_SCRAMBLE",\n      "nextStep": "CLOZE_TEST",\n      "stepScore": 100,\n      "totalSessionProgress": 66.6,\n      "isSessionFinished": false\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/step-order-violation",
            "err_title": "Thứ tự bước học không hợp lệ trong phiên",
            "err_status": 422,
            "err_detail": "Học viên phải hoàn thành Bước 1 (Card Flip) trước khi gửi kết quả Bước 2 (Word Scramble).",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu vết từng bước học và duy trì chuỗi Streak học viên"),
                ("CLIENT_URL", "memofit-api", "URL", "Có", "http://localhost:5173", "Frontend React nhận thông báo kết thúc phiên học")
            ],
            "configs": [
                ("STREAK_RESET_GRACE_HOURS", "Integer", "28", "Thời gian ân hạn chuỗi ngày học Streak (28 tiếng từ 00:00)")
            ]
        },
        "SRS": {
            "arch_pattern": "SuperMemo-2 (SM-2) Spaced Repetition Engine, Next Review Queue Calculator",
            "repo": "memofit-api",
            "actor": "Học Viên / Scheduler",
            "client_comp": "Flashcard SRS Session View (memofit-web)",
            "service_name": "SpacedRepetitionService",
            "primary_table": "user_vocabulary_progress, srs_reviews",
            "endpoint": "POST /api/v1/srs/review",
            "req_dto": "SrsReviewSubmissionDTO",
            "res_dto": "SrsReviewResultDTO",
            "req_fields": "vocabularyId: string (required); quality: number (integer 0-5, required, where 0=Blackout, 5=Perfect)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "vocabularyId": "voc_90218",\n      "repetition": 3,\n      "easeFactor": 2.6,\n      "intervalDays": 6,\n      "nextReviewAt": "2026-11-16T15:00:00.000Z",\n      "masteryLevel": "MEMORIZED"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/invalid-quality-score",
            "err_title": "Điểm đánh giá chất lượng ghi nhớ không hợp lệ",
            "err_status": 400,
            "err_detail": "Chỉ số quality của thuật toán SM-2 bắt buộc là số nguyên nằm trong khoảng từ 0 đến 5.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu trữ lịch sử đánh giá SM-2 và ngày đến hạn ôn tập")
            ],
            "configs": [
                ("SM2_EASE_FACTOR_DEFAULT", "Decimal", "2.5", "Hệ số dễ dàng Ease Factor khởi tạo ban đầu cho từ mới"),
                ("SM2_EASE_FACTOR_MIN", "Decimal", "1.3", "Ngưỡng chặn dưới của Ease Factor ngăn khoảng thời gian co về 0")
            ]
        },
        "PAYMENT": {
            "arch_pattern": "PayOS VietQR Payment Gateway, HMAC SHA256 Signature Verification, Webhook Idempotency Guard",
            "repo": "memofit-api",
            "actor": "Học Viên / PayOS Webhook",
            "client_comp": "VietQR Checkout Modal (memofit-web)",
            "service_name": "PayOSPaymentService",
            "primary_table": "orders, subscriptions, users",
            "endpoint": "POST /api/v1/payment/payos/create",
            "req_dto": "CreatePayOSOrderRequestDTO",
            "res_dto": "PayOSPaymentLinkResponseDTO",
            "req_fields": "planId: string ('PRO_YEARLY' | 'PRO_LIFETIME', required); returnUrl: string (URL, optional)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "orderCode": 892019,\n      "amount": 599000,\n      "checkoutUrl": "https://pay.payos.vn/web/892019",\n      "qrCode": "00020101021238580010A000000727012800069704540114...",\n      "status": "PENDING",\n      "expiresAt": "2026-11-10T15:15:00.000Z"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/invalid-hmac-signature",
            "err_title": "Chữ ký số Webhook PayOS không hợp lệ",
            "err_status": 401,
            "err_detail": "Chữ ký HMAC SHA256 từ webhook không khớp với PAYOS_CHECKSUM_KEY. Yêu cầu bị từ chối.",
            "envs": [
                ("PAYOS_CLIENT_ID", "memofit-api", "String", "Có (Secret)", "c94e82aa-XXXX-XXXX-XXXX-XXXXXXXXXXXX", "Mã định danh ứng dụng PayOS"),
                ("PAYOS_API_KEY", "memofit-api", "String", "Có (Secret)", "b214a123-XXXX-XXXX-XXXX-XXXXXXXXXXXX", "Khóa API tích hợp VietQR PayOS"),
                ("PAYOS_CHECKSUM_KEY", "memofit-api", "String", "Có (Secret)", "e439bb613511...", "Khóa bí mật đối soát chữ ký số HMAC-SHA256"),
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu đơn hàng và cập nhật quyền lợi thuê bao PRO trong $transaction")
            ],
            "configs": [
                ("PRO_SUBSCRIPTION_DAYS", "Integer", "365", "Số ngày hiệu lực của gói PRO sau khi thanh toán thành công")
            ]
        },
        "BILLING": {
            "arch_pattern": "Subscription Lifecycle State Machine, Expiration Background Cron Worker",
            "repo": "memofit-api",
            "actor": "Admin / Hệ Thống Cron",
            "client_comp": "Subscription Management View (memofit-admin)",
            "service_name": "BillingService & SubscriptionCronWorker",
            "primary_table": "subscription_plans, subscriptions, users",
            "endpoint": "GET /api/v1/billing/subscriptions/my",
            "req_dto": "GetMySubscriptionQueryDTO",
            "res_dto": "MySubscriptionStatusDTO",
            "req_fields": "None (lấy userId trực tiếp từ JWT Bearer Token)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "plan": "PRO_YEARLY",\n      "status": "ACTIVE",\n      "startDate": "2026-11-10T15:00:00.000Z",\n      "endDate": "2027-11-10T15:00:00.000Z",\n      "daysRemaining": 365,\n      "isAutoRenew": false\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/subscription-expired",
            "err_title": "Gói thuê bao PRO đã hết thời hạn sử dụng",
            "err_status": 403,
            "err_detail": "Tài khoản đã trở về gói Free. Vui lòng gia hạn gói PRO để tiếp tục truy cập tính năng nâng cao.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Quét các thuê bao hết hạn lúc 00:00 và cập nhật role người dùng")
            ],
            "configs": [
                ("PRO_SUBSCRIPTION_DAYS", "Integer", "365", "Số ngày hiệu lực của gói PRO khi đăng ký mới"),
                ("FREE_TIER_DAILY_VOCAB_LIMIT", "Integer", "20", "Giới hạn số từ học đối với người dùng gói Free")
            ]
        },
        "RBAC": {
            "arch_pattern": "Dynamic RBAC Matrix Guard, Role-Inheritance Tree, Middleware Policy Engine",
            "repo": "memofit-api",
            "actor": "Super Admin / Staff",
            "client_comp": "Roles Permission Matrix View (memofit-admin)",
            "service_name": "RBACService & PolicyGuard",
            "primary_table": "roles, permissions, role_permissions, staff_users",
            "endpoint": "PUT /api/v1/rbac/roles/:roleId/permissions",
            "req_dto": "UpdateRolePermissionsDTO",
            "res_dto": "RolePermissionsResponseDTO",
            "req_fields": "roleId: string (UUID, required); permissionIds: Array<string> (list of permission UUIDs, required)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "roleId": "rol_content_editor",\n      "roleName": "CONTENT_EDITOR",\n      "assignedPermissionsCount": 18,\n      "updatedAt": "2026-11-10T15:00:00.000Z"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/permission-denied",
            "err_title": "Từ chối quyền truy cập do thiếu quyền hạn RBAC",
            "err_status": 403,
            "err_detail": "Tài khoản của bạn không sở hữu quyền 'MANAGE_RBAC_MATRIX' để thực hiện thao tác này.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu trữ ma trận phân quyền động 40+ quyền hạn"),
                ("JWT_SECRET", "memofit-api", "String", "Có (Secret)", "memofit_ultra_secret_key_32chars", "Giải mã Role và Permissions nhúng trong JWT Bearer Token")
            ],
            "configs": [
                ("RBAC_CACHE_TTL_SECONDS", "Integer", "300", "Thời gian lưu bộ nhớ đệm ma trận quyền hạn trước khi đọc lại DB")
            ]
        },
        "CONFIG": {
            "arch_pattern": "Key-Value Dynamic Configuration Store, Hot-Reload Cache Provider",
            "repo": "memofit-api",
            "actor": "Super Admin",
            "client_comp": "System Global Configurations View (memofit-admin)",
            "service_name": "ConfigurationService",
            "primary_table": "system_configurations",
            "endpoint": "PUT /api/v1/system-configurations/:configKey",
            "req_dto": "UpdateConfigValueDTO",
            "res_dto": "ConfigValueResponseDTO",
            "req_fields": "configKey: string (UPPER_SNAKE_CASE, required); configValue: string (JSON stringified, required); description: string",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "configKey": "SM2_EASE_FACTOR_DEFAULT",\n      "configValue": "2.5",\n      "dataType": "DECIMAL",\n      "updatedAt": "2026-11-10T15:00:00.000Z"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/config-immutable",
            "err_title": "Tham số cấu hình hệ thống ở trạng thái Read-Only",
            "err_status": 400,
            "err_detail": "Tham số cấu hình được đánh dấu là bất biến trong runtime và không được phép ghi đè.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Bảng system_configurations chứa toàn bộ tham số động")
            ],
            "configs": [
                ("CONFIG_SYNC_INTERVAL_SECONDS", "Integer", "60", "Chu kỳ đồng bộ tham số mới giữa các worker threads")
            ]
        },
        "EXAM": {
            "arch_pattern": "Adaptive Placement Test Engine, Assessment Grading Strategy",
            "repo": "memofit-api",
            "actor": "Học Viên",
            "client_comp": "Placement Test Runner (memofit-web)",
            "service_name": "PlacementExamService",
            "primary_table": "exams, exam_questions, exam_submissions",
            "endpoint": "POST /api/v1/exams/placement/submit",
            "req_dto": "SubmitPlacementExamDTO",
            "res_dto": "PlacementExamResultDTO",
            "req_fields": "examId: string (UUID, required); answers: Array<{ questionId: string; selectedOption: string; timeSpent: number }>",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "submissionId": "sub_771029",\n      "totalScore": 82,\n      "recommendedCefrLevel": "B1",\n      "unlockedStages": ["A1", "A2", "B1"],\n      "feedback": "Học viên nắm vững ngữ pháp cơ bản, khuyến nghị bắt đầu từ Unit 1 Chặng B1."\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/exam-time-exceeded",
            "err_title": "Thời gian làm bài thi đã vượt quá thời lượng quy định",
            "err_status": 400,
            "err_detail": "Bài thi placement có thời lượng 20 phút. Bài làm nộp muộn hơn 60 giây so với mốc kết thúc.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu ngân hàng câu hỏi đề thi và kết quả chấm điểm phân lớp")
            ],
            "configs": [
                ("PLACEMENT_EXAM_DURATION_MINUTES", "Integer", "20", "Thời lượng làm bài kiểm tra đầu vào")
            ]
        },
        "MEDIA": {
            "arch_pattern": "Multer Storage Engine, Sharp Image Compression, HTTP Range Audio Streaming",
            "repo": "memofit-api",
            "actor": "Admin / Học Viên",
            "client_comp": "Media Uploader / Audio Player (memofit-web / memofit-admin)",
            "service_name": "MediaStorageService",
            "primary_table": "media_files",
            "endpoint": "POST /api/v1/media/upload",
            "req_dto": "UploadMediaFormData (multipart/form-data)",
            "res_dto": "MediaUploadedResponseDTO",
            "req_fields": "file: binary (mp3 / png / jpg / webp, required); category: 'VOCABULARY_AUDIO' | 'TOPIC_BANNER'",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "id": "med_10293",\n      "originalName": "perseverance.mp3",\n      "url": "https://cdn.memofit.vn/audio/perseverance.mp3",\n      "mimeType": "audio/mpeg",\n      "sizeBytes": 48291,\n      "checksum": "sha256:7f8a9b..."\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/unsupported-media-type",
            "err_title": "Định dạng tệp tin tải lên không được hỗ trợ",
            "err_status": 415,
            "err_detail": "Chỉ chấp nhận các tệp âm thanh định dạng .mp3 và hình ảnh định dạng .webp, .png, .jpg.",
            "envs": [
                ("UPLOAD_DIR", "memofit-api", "String", "Không", "uploads/", "Thư mục lưu trữ media trên máy chủ"),
                ("MAX_FILE_SIZE_MB", "memofit-api", "Number", "Không", "10", "Dung lượng tối đa của tệp tải lên (10 MB)")
            ],
            "configs": [
                ("IMAGE_WEBP_QUALITY", "Integer", "85", "Tỷ lệ nén ảnh WebP tối ưu hóa băng thông")
            ]
        },
        "ANALYTICS": {
            "arch_pattern": "Time-Series Aggregation, Real-Time Executive Dashboard Metrics",
            "repo": "memofit-api",
            "actor": "Super Admin / Học Viên",
            "client_comp": "Streak Heatmap & Executive Analytics View (memofit-web / memofit-admin)",
            "service_name": "AnalyticsService",
            "primary_table": "user_streaks, orders, learning_sessions",
            "endpoint": "GET /api/v1/analytics/heatmap",
            "req_dto": "GetHeatmapQueryDTO",
            "res_dto": "HeatmapDataResponseDTO",
            "req_fields": "year: number (e.g. 2026, required); timezone: string (e.g. 'Asia/Ho_Chi_Minh', optional)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "totalActiveDays": 142,\n      "currentStreak": 15,\n      "longestStreak": 42,\n      "activityPoints": [\n        { "date": "2026-11-09", "count": 25, "level": 3 },\n        { "date": "2026-11-10", "count": 18, "level": 2 }\n      ]\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/date-range-invalid",
            "err_title": "Khoảng thời gian thống kê không hợp lệ",
            "err_status": 400,
            "err_detail": "Năm truy vấn dữ liệu không được lớn hơn năm hiện tại.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Tổng hợp dữ liệu chuỗi ngày học và báo cáo doanh thu PayOS")
            ],
            "configs": [
                ("HEATMAP_CACHE_HOURS", "Integer", "1", "Thời gian lưu cache biểu đồ nhiệt trước khi tính toán lại")
            ]
        },
        "PROFILE": {
            "arch_pattern": "User Profile Aggregate, Study Reminders Notification Scheduler",
            "repo": "memofit-api",
            "actor": "Học Viên",
            "client_comp": "Study Goals Modal (memofit-web)",
            "service_name": "UserProfileService",
            "primary_table": "user_profiles, study_goals, notification_settings",
            "endpoint": "PUT /api/v1/user-profiles/goals",
            "req_dto": "UpdateStudyGoalsDTO",
            "res_dto": "StudyGoalsResponseDTO",
            "req_fields": "dailyVocabTarget: number (min 5, max 50, required); reminderTime: string ('HH:mm', required); isReminderEnabled: boolean",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "userId": "usr_991823",\n      "dailyVocabTarget": 20,\n      "reminderTime": "20:00",\n      "isReminderEnabled": true,\n      "updatedAt": "2026-11-10T15:00:00.000Z"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/invalid-goal-target",
            "err_title": "Mục tiêu học tập hàng ngày ngoài giới hạn",
            "err_status": 422,
            "err_detail": "Số lượng từ vựng mục tiêu mỗi ngày phải nằm trong khoảng từ 5 đến 50 từ.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Lưu hồ sơ cá nhân và cài đặt giờ thông báo nhắc nhở")
            ],
            "configs": [
                ("MAX_DAILY_GOAL_LIMIT", "Integer", "50", "Giới hạn tối đa mục tiêu từ học mỗi ngày")
            ]
        },
        "CRM": {
            "arch_pattern": "Customer Support Ledger, Audit Logging Interceptor",
            "repo": "memofit-api",
            "actor": "Staff / Super Admin",
            "client_comp": "Learner CRM Support View (memofit-admin)",
            "service_name": "CRMService",
            "primary_table": "users, crm_support_tickets, audit_logs",
            "endpoint": "GET /api/v1/crm/learners",
            "req_dto": "GetLearnersFilterDTO",
            "res_dto": "LearnersTableListResponseDTO",
            "req_fields": "page: number; limit: number; search: string (email/name); role: 'LEARNER' | 'PRO_LEARNER'",
            "res_sample": '{\n    "success": true,\n    "data": [\n      {\n        "id": "usr_991823",\n        "name": "Nguyen Van A",\n        "email": "learner@memofit.vn",\n        "tier": "PRO",\n        "totalVocabMastered": 142,\n        "streakDays": 15\n      }\n    ],\n    "pagination": { "page": 1, "limit": 20, "totalItems": 120 },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/learner-not-found",
            "err_title": "Không tìm thấy hồ sơ học viên",
            "err_status": 404,
            "err_detail": "Học viên với mã định danh cung cấp không tồn tại trong CSDL.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Truy vấn danh sách học viên và nhật ký hỗ trợ kỹ thuật")
            ],
            "configs": [
                ("CRM_EXPORT_MAX_ROWS", "Integer", "5000", "Giới hạn số dòng xuất báo cáo CRM tối đa")
            ]
        },
        "UI": {
            "arch_pattern": "Atomic Design System, Presentational Component Pattern, Tailwind CSS Tokens",
            "repo": "memofit-web / memofit-admin",
            "actor": "Học Viên / Admin",
            "client_comp": "Shared UI Primitives Library",
            "service_name": "DesignSystemProvider",
            "primary_table": "N/A (Presentation Primitives)",
            "endpoint": "N/A (Client Design System Primitive)",
            "req_dto": "ComponentPropsInterface",
            "res_dto": "JSX.Element / Angular Template",
            "req_fields": "variant: 'primary' | 'secondary' | 'outline'; size: 'sm' | 'md' | 'lg'; disabled?: boolean",
            "res_sample": '{\n    "component": "DesignSystemPrimitive",\n    "state": "Rendered",\n    "status": "PASS"\n  }',
            "err_type": "https://api.memofit.vn/errors/ui-render-error",
            "err_title": "Lỗi render giao diện thành phần",
            "err_status": 500,
            "err_detail": "Thuộc tính prop truyền vào component không đáp ứng định nghĩa type.",
            "envs": [
                ("VITE_API_URL", "memofit-web", "URL", "Có", "http://localhost:3000/api/v1", "Base API kết nối Presentation layer"),
                ("apiUrl", "memofit-admin", "URL", "Có", "http://localhost:3000/api", "Base API phía Admin Portal")
            ],
            "configs": [
                ("THEME_DEFAULT_MODE", "String", "dark", "Giao diện tối mặc định tối ưu hóa cho mắt khi học ban đêm")
            ]
        },
        "UIWEB": {
            "arch_pattern": "React 19 Client-Side Architecture, Framer Motion Choreography, Zustand Store, Axios BFF Interceptor",
            "repo": "memofit-web",
            "actor": "Học Viên",
            "client_comp": "React Web Feature View (memofit-web/src/features/)",
            "service_name": "AxiosBffApiClient & ZustandStore",
            "primary_table": "Local State & Backend PostgreSQL",
            "endpoint": "GET /api/v1/user-profiles/dashboard",
            "req_dto": "DashboardViewQueryDTO",
            "res_dto": "LearnerDashboardDTO",
            "req_fields": "None (tự động đính kèm JWT Bearer Token trong Axios HTTP Interceptor)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "streak": 15,\n      "wordsLearnedToday": 18,\n      "dailyTarget": 20,\n      "currentLevel": "A2",\n      "activeUnit": { "id": "unit_002", "title": "Family & Relationships" }\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/unauthorized",
            "err_title": "Phiên làm việc hết hạn",
            "err_status": 401,
            "err_detail": "Token JWT hết hạn. Hệ thống tự động chuyển hướng về trang /login.",
            "envs": [
                ("VITE_API_URL", "memofit-web", "URL", "Có", "http://localhost:3000/api/v1", "Địa chỉ backend API phục vụ toàn bộ màn hình React Web"),
                ("VITE_APP_ENV", "memofit-web", "String", "Không", "development", "Môi trường ứng dụng web"),
                ("VITE_PAYOS_RETURN_URL", "memofit-web", "URL", "Không", "http://localhost:5173/payment/success", "URL chuyển hướng sau khi thanh toán VietQR")
            ],
            "configs": [
                ("VITE_ENABLE_MOCK", "Boolean", "false", "Tuân thủ nghiêm ngặt Zero-Mock Policy")
            ]
        },
        "UIADM": {
            "arch_pattern": "Angular 21 Standalone Components, Angular Signals State Management, Material Design Data Grids",
            "repo": "memofit-admin",
            "actor": "Admin Quản Trị Viên",
            "client_comp": "Angular Admin View Component (memofit-admin/src/app/)",
            "service_name": "AdminHttpClientService & SignalsStore",
            "primary_table": "Backend PostgreSQL (Prisma ORM)",
            "endpoint": "GET /api/v1/dashboard/admin-summary",
            "req_dto": "AdminSummaryQueryDTO",
            "res_dto": "AdminSummaryResponseDTO",
            "req_fields": "None (tự động đính kèm Bearer Token qua AuthInterceptor)",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "totalLearners": 1520,\n      "proSubscribers": 218,\n      "monthlyRevenue": 130582000,\n      "activeVocabularyCount": 10450\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/admin-forbidden",
            "err_title": "Từ chối truy cập quyền quản trị",
            "err_status": 403,
            "err_detail": "Yêu cầu quyền hạn Admin hoặc Super Admin để xem báo cáo.",
            "envs": [
                ("apiUrl", "memofit-admin", "URL", "Có", "http://localhost:3000/api", "Địa chỉ Backend Express.js phục vụ các màn hình quản trị Angular"),
                ("production", "memofit-admin", "Boolean", "Có", "false", "Cờ chế độ build production của Angular")
            ],
            "configs": [
                ("ADMIN_PAGE_SIZE_DEFAULT", "Integer", "20", "Số dòng mặc định trên bảng dữ liệu quản trị Angular Material")
            ]
        },
        "SYSTEM": {
            "arch_pattern": "Monorepo Architecture, Unified Package Management, Workspaces Orchestration",
            "repo": "Workspace Root",
            "actor": "Kỹ Sư Hệ Thống / DevOps",
            "client_comp": "Root Workspace Scripts",
            "service_name": "SystemBootstrapService",
            "primary_table": "All 28 PostgreSQL Tables",
            "endpoint": "GET /api/v1/health",
            "req_dto": "None",
            "res_dto": "SystemHealthResponseDTO",
            "req_fields": "None",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "status": "UP",\n      "database": "CONNECTED",\n      "redis": "CONNECTED",\n      "version": "1.0.0"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/system-maintenance",
            "err_title": "Hệ thống đang bảo trì",
            "err_status": 503,
            "err_detail": "Hệ thống đang tiến hành nâng cấp định kỳ.",
            "envs": [
                ("NODE_ENV", "All Repos", "String", "Có", "development", "Môi trường runtime toàn hệ thống"),
                ("PORT", "memofit-api", "Number", "Không", "3000", "Cổng kết nối máy chủ API")
            ],
            "configs": [
                ("SYSTEM_MAINTENANCE_MODE", "Boolean", "false", "Cờ kích hoạt chế độ bảo trì toàn hệ thống")
            ]
        },
        "CORE": {
            "arch_pattern": "Data Mapper Pattern, Database Repository Pattern, ACID Transaction Guarantee, Schema 3NF",
            "repo": "memofit-api",
            "actor": "Backend Service Layer",
            "client_comp": "Prisma Client ORM",
            "service_name": "PrismaDatabaseClient",
            "primary_table": "28 PostgreSQL Tables",
            "endpoint": "Prisma Database Migration & Connection Pool",
            "req_dto": "PrismaMigrationDTO",
            "res_dto": "MigrationStatusDTO",
            "req_fields": "schema.prisma mapping definitions",
            "res_sample": '{\n    "success": true,\n    "data": {\n      "appliedMigrations": 28,\n      "schemaState": "SYNCHRONIZED",\n      "connectionPool": "READY"\n    },\n    "timestamp": "2026-11-10T15:00:00.000Z"\n  }',
            "err_type": "https://api.memofit.vn/errors/database-connection-failed",
            "err_title": "Mất kết nối tới cơ sở dữ liệu PostgreSQL",
            "err_status": 500,
            "err_detail": "Không thể thiết lập kết nối tới CSDL. Prisma connection pool timeout sau 5000ms.",
            "envs": [
                ("DATABASE_URL", "memofit-api", "URI", "Có (Secret)", "postgresql://user:pass@localhost:5432/memofit_db", "Chuỗi kết nối CSDL PostgreSQL 28 bảng chuẩn hóa 3NF")
            ],
            "configs": [
                ("PRISMA_POOL_SIZE", "Integer", "20", "Số lượng kết nối tối đa trong Connection Pool của Prisma")
            ]
        }
    }

    count = 0
    for feat in features:
        code = feat["featureCode"]
        module = feat["module"]
        title = feat["title"]
        slug = feat["slug"]
        sprint = feat.get("sprint", "Sprint 1")
        critical = feat.get("criticalPath", False)
        blast = feat.get("blastRadius", "MEDIUM")
        contracts = feat.get("contracts", "N/A")
        plan_p = feat.get("planPath", "")
        doc_p = feat.get("docPath", "")
        test_p = feat.get("testPath", "")
        changelog_p = feat.get("changelogPath", "")
        predecessors = feat.get("predecessors", [])
        successors = feat.get("successors", [])

        if not doc_p:
            continue

        full_doc_p = os.path.join(root, doc_p)
        cfg = domain_configs.get(module, domain_configs["CURRICULUM"])

        critical_badge = "🔴 **[CRITICAL PATH]**" if critical else "🟢 **[NORMAL]**"

        pre_links = []
        for p in predecessors:
            pred_f = features_by_code.get(p)
            if pred_f:
                label = f"{p}: {pred_f['title']}"
                clean_target = clean_vault_p(pred_f.get("docPath", pred_f.get("planPath", "")))
                pre_links.append(f"[[{clean_target}|Hợp đồng {label}]]")
            else:
                pre_links.append(f"`{p}`")
        pre_str = ", ".join(pre_links) if pre_links else "*Không có (Mô hình gốc / Root)*"

        plan_link = f"[[{clean_vault_p(plan_p)}|Kế hoạch Triển khai (plan.md)]]"
        test_link = f"[[{clean_vault_p(test_p)}|Kịch bản Kiểm thử (test-spec.md)]]"
        change_link = f"[[{clean_vault_p(changelog_p)}|Nhật ký Cập nhật (changelog.md)]]"

        env_rows = []
        for env_name, env_repo, env_type, env_req, env_def, env_desc in cfg["envs"]:
            env_rows.append(f"| `{env_name}` | `{env_repo}` | `{env_type}` | {env_req} | `{env_def}` | {env_desc} |")
        env_table_str = "\n".join(env_rows)

        cfg_rows = []
        for c_key, c_type, c_val, c_desc in cfg["configs"]:
            cfg_rows.append(f"| `{c_key}` | `{c_type}` | `{c_val}` | {c_desc} |")
        cfg_table_str = "\n".join(cfg_rows) if cfg_rows else "| *Không có tham số CSDL đặc thù* | - | - | - |"

        is_legacy_flow = "02-flow.md" in doc_p

        header_title = f"# Technical Specification: [{code}] - {title}" if not is_legacy_flow else f"# [{code}] - Sơ Đồ Luồng Hoạt Động & Đặc Tả Kỹ Thuật (Data & Logic Flow)"

        content = f"""{header_title}

- **Mã tính năng**: `{code}`
- **Phân hệ**: `{cfg["repo"]}` | **Sprint**: `{sprint}`
- **Đường găng**: {critical_badge} | **Bán kính tác động**: **`{blast}`**
- **Ngày tạo / Cập nhật**: 2026-11-10

> **Cam kết chất lượng**: 100% Zero-Comment Policy, No-Mock, No-Hardcode, tuân thủ chặt chẽ [[architecture/system-flows/system-architecture-and-data-flows|Sơ Đồ Luồng Dữ Liệu Toàn Cục]] · [[architecture/api-standards|Chuẩn Hóa API RESTful]] · [[architecture/environment-variables-dictionary|Từ Điển Biến Môi Trường]].

---

## 1. TỔNG QUAN KIẾN TRÚC & PATTERN ÁP DỤNG

Tài liệu này đặc tả chi tiết kiến trúc kỹ thuật, luồng xử lý dữ liệu và hợp đồng API chuẩn hóa cho tính năng `{title}` (`{code}`). Tài liệu đóng vai trò **Single Source of Truth** hướng dẫn trực tiếp quá trình viết mã sạch, loại bỏ hoàn toàn comment trong mã nguồn.

- **Kiến trúc áp dụng**: {cfg["arch_pattern"]}.
- **Quy chuẩn định tuyến / Endpoint**: RESTful `kebab-case` danh từ số nhiều, tích hợp Swagger UI `/api-docs`.
- **Hợp đồng dữ liệu kế thừa**: `{contracts}`.

---

## 2. HỢP ĐỒNG DỮ LIỆU & API SPECIFICATIONS (SWAGGER SPECS & RFC 7807)

### 2.1. Danh Sách Endpoint & Phương Thức HTTP

| Phương Thức | Endpoint URI | Phân Quyền Yêu Cầu | Mục Đích Nghiệp Vụ |
| :---: | :--- | :---: | :--- |
| `POST` | `{cfg["endpoint"]}` | `LEARNER / USER` | Thực thi chức năng cốt lõi của tính năng `{code}` |
| `GET` | `{cfg["endpoint"].replace("/verify", "").replace("/submit-step", "/status")}` | `LEARNER / USER` | Truy vấn trạng thái bản ghi và tiến độ thực tế từ CSDL |

### 2.2. Đặc Tả DTO Request Schema (TypeScript & Zod)

```typescript
export interface {cfg["req_dto"]} {{
  // Khai báo kiểu dữ liệu đầu vào chuẩn hóa
  {cfg["req_fields"].replace("; ", ";\\n  ")}
}}
```

### 2.3. Đặc Tả DTO Response 200/201 Thành Công (Envelope Pattern)

```json
{cfg["res_sample"]}
```

### 2.4. Báo Lỗi Chuẩn Hóa Theo Chuẩn Quốc Tế RFC 7807 (Problem Details)

Khi gặp lỗi nghiệp vụ, hệ thống trả về HTTP Status `{cfg["err_status"]}` với định dạng chuẩn `application/problem+json`:

```json
{{
  "type": "{cfg["err_type"]}",
  "title": "{cfg["err_title"]}",
  "status": {cfg["err_status"]},
  "detail": "{cfg["err_detail"]}",
  "instance": "{cfg["endpoint"]}",
  "timestamp": "2026-11-10T15:00:00.000Z"
}}
```

> [!TIP]
> Tất cả endpoint trên đều có thể được kiểm thử trực tiếp trên giao diện Swagger UI tại đường dẫn `http://localhost:3000/api-docs` thông qua nút **Authorize** với Bearer Token.

---

## 3. SƠ ĐỒ LUỒNG DỮ LIỆU CHI TIẾT (SYSTEM ARCHITECTURE & SEQUENCE FLOW)

```mermaid
sequenceDiagram
    autonumber
    actor Actor as {cfg["actor"]}
    participant UI as Presentation ({cfg["client_comp"]})
    participant Guard as Middleware & Security Guards
    participant Service as {cfg["service_name"]}
    participant DB as PostgreSQL ({cfg["primary_table"]})

    Actor->>UI: Thao tác giao diện [{title}]
    UI->>Guard: Gửi Request HTTP kèm JWT Bearer Token
    Note over Guard: Xác thực JWT & Kiểm tra RBAC Matrix Guard
    Guard->>Guard: Kiểm định schema DTO với Zod Validator
    Guard->>Service: Chuyển tiếp DTO hợp lệ vào Service Layer
    Service->>DB: Thực thi truy vấn dữ liệu ($transaction)
    Note over DB: Ghi nhận bản ghi thực tế, kiểm tra tính toàn vẹn khóa ngoại
    DB-->>Service: Trả về tập kết quả dữ liệu từ PostgreSQL
    Service->>Service: Serialize dữ liệu theo DTO Envelope Chuẩn
    Service-->>UI: Response JSON (HTTP 200/201)
    UI-->>Actor: Cập nhật trạng thái giao diện & Thông báo thành công
```

---

## 4. TỪ ĐIỂN BIẾN MÔI TRƯỜNG & THAM SỐ CẤU HÌNH CỦA TASK

### 4.1. Biến Môi Trường (.env) Bắt Buộc & Tùy Chọn

| Tên Biến | Phân Hệ | Kiểu Dữ Liệu | Bắt Buộc | Giá Trị Mẫu | Mục Đích Sử Dụng Trong Task Này |
| :--- | :---: | :---: | :---: | :--- | :--- |
{env_table_str}

### 4.2. Tham Số Cấu Hình Nghiệp Vụ Động (CSDL `system_configurations`)

| Mã Tham Số (`config_key`) | Kiểu Dữ Liệu | Giá Trị Chuẩn | Ý Nghĩa Nghiệp Vụ Cốt Lõi |
| :--- | :---: | :---: | :--- |
{cfg_table_str}

---

## 🔗 MẠNG NƠ-RON & HỢP ĐỒNG KẾ THỪA (CONTRACT LINEAGE)

- 📋 **Kế hoạch Thực thi**: {plan_link}
- 🧪 **Kịch bản Kiểm thử**: {test_link}
- 📝 **Nhật ký Cập nhật**: {change_link}
- 📌 **Hợp đồng API Tiền đề kế thừa**: {pre_str}
- 📑 **Hợp đồng DTO hiện tại**: `{contracts}`
- 🌐 **Hệ Thống & Quy Chuẩn**: [[architecture/system-flows/system-architecture-and-data-flows|Sơ Đồ Luồng Toàn Cục]] · [[architecture/api-standards|Chuẩn Hóa API RESTful]] · [[architecture/environment-variables-dictionary|Từ Điển Biến Môi Trường]]

---
"""

        os.makedirs(os.path.dirname(full_doc_p), exist_ok=True)
        with open(full_doc_p, "w", encoding="utf-8") as f_out:
            f_out.write(content.strip() + "\n")
        count += 1

    print(f"Successfully upgraded {count} technical specification files with 1, 2, 3 details!")

if __name__ == "__main__":
    main()
