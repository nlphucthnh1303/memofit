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
            "entity": "users & verification_tokens",
            "fixtures": "users (id: 101, email: 'learner.test@memofit.vn', status: 'ACTIVE', role: 'LEARNER'); verification_tokens (id: 501, identifier: 'learner.test@memofit.vn', token_hash: '$2b$10$e...', expires_at: NOW() + INTERVAL '300s', is_consumed: false)",
            "role": "PUBLIC / ANONYMOUS (Chưa xác thực) hoặc LEARNER",
            "jwt": "None (trước khi login) hoặc Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Email, Mật khẩu, Mã OTP",
            "bva": [
                ("Mã OTP (6 chữ số)", "5 chữ số ('12345')", "6 chữ số ('839201')", "6 chữ số chuẩn", "7 chữ số ('1234567')", "Chuỗi chữ ('abcdef')", "Hết hạn lúc T+301s"),
                ("Mật khẩu (Password)", "7 ký tự ('Pass1!')", "8 ký tự ('Passw0rd!')", "12-16 ký tự an toàn", "32 ký tự", "33 ký tự", "Ký tự Unicode/Emoji, script tags"),
                ("Email", "Thiếu @ ('testmemofit')", "Chuẩn ('user@domain.vn')", "Dài 254 ký tự", "Dài 255+ ký tự", "Khoảng trắng '   '", "null / undefined")
            ],
            "decision": [
                ("Thông tin hợp lệ, OTP đúng & còn hạn", "Email chưa tồn tại", "PUBLIC", "Tạo tài khoản mới, cấp JWT tokens", "201 Created / 200 OK"),
                ("Mã OTP chính xác nhưng đã quá 300s", "verification_tokens hết hạn", "PUBLIC", "Từ chối xác thực, báo OTP hết hạn", "400 Bad Request (ERR_OTP_EXPIRED)"),
                ("Mật khẩu sai quá 5 lần liên tiếp", "Tài khoản đang ACTIVE", "PUBLIC", "Tạm khóa đăng nhập 15 phút, gửi cảnh báo", "429 Too Many Requests (ERR_RATE_LIMIT)"),
                ("Refresh token giả mạo hoặc revoked", "users.refresh_token_revoked=true", "LEARNER", "Thu hồi toàn bộ phiên, ép đăng nhập lại", "401 Unauthorized (ERR_TOKEN_REVOKED)")
            ]
        },
        "CURRICULUM": {
            "entity": "learning_paths, path_stages & units",
            "fixtures": "learning_paths (id: 1, title: 'CEFR English Journey', total_levels: 6, is_active: true); path_stages (id: 10, path_id: 1, stage_number: 1, cefr_level: 'A1', title: 'Beginner Foundations', is_active: true); units (id: 101, stage_id: 10, unit_number: 1, title: 'Greetings & Introductions', is_unlocked: true)",
            "role": "CONTENT_EDITOR hoặc SUPER_ADMIN (với Admin) / LEARNER (với Web)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...",
            "boundary_field": "Thứ tự sắp xếp Unit (sort_order), Tên cấp độ CEFR",
            "bva": [
                ("Thứ tự chặng (stage_number)", "0 (Âm/Vô lệ)", "1 (Chặng đầu)", "5-10 (Bình thường)", "50 (Chặng cuối)", "51 (Vượt trần)", "null / Chuỗi text"),
                ("Tiêu đề bài học (title)", "2 ký tự", "3 ký tự ('Unit 1')", "50 ký tự chuẩn", "255 ký tự max", "256 ký tự", "Khoảng trắng rỗng '   '"),
                ("Trạng thái mở khóa (is_unlocked)", "N/A", "false (Khóa)", "N/A", "true (Mở khóa)", "N/A", "SQL Injection / string rác")
            ],
            "decision": [
                ("Hoàn thành bài kiểm tra Placement B1", "Lộ trình A1-C2 sẵn sàng", "LEARNER", "Tự động nhảy cóc, mở khóa toàn bộ Unit A1-A2", "200 OK (Roadmap Updated)"),
                ("Chưa hoàn thành Unit 1 nhưng gọi API vào Unit 2", "Unit 2 đang is_unlocked=false", "LEARNER", "Chặn truy cập bài học, yêu cầu làm tuần tự", "403 Forbidden (ERR_UNIT_LOCKED)"),
                ("Tạo Unit mới với sort_order trùng lặp", "Đã có Unit sort_order=3", "CONTENT_EDITOR", "Tự động đẩy lùi các Unit phía sau (+1)", "201 Created (Auto-Shifted)"),
                ("Xóa Stage đang có 20 Unit con hoạt động", "path_stages chứa phụ thuộc", "SUPER_ADMIN", "Từ chối xóa, yêu cầu di chuyển Unit trước", "409 Conflict (ERR_HAS_DEPENDENCIES)")
            ]
        },
        "VOCABULARY": {
            "entity": "vocabularies, collections & user_vocabularies",
            "fixtures": "collections (id: 1, title: 'Oxford 3000 Core', category: 'GENERAL', total_words: 3000); vocabularies (id: 1001, collection_id: 1, word: 'resilient', ipa: '/rɪˈzɪl.jənt/', part_of_speech: 'adjective', meaning_vi: 'kiên cường, phục hồi nhanh', audio_url: 'https://cdn.memofit.vn/audio/resilient.mp3', example_sentence: 'He was resilient in the face of adversity.'); user_vocabularies (user_id: 101, vocabulary_id: 1001, is_bookmarked: true)",
            "role": "CONTENT_EDITOR (Admin) / LEARNER (Web)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Từ vựng (word), Phiên âm (ipa), File âm thanh (audio_url)",
            "bva": [
                ("Từ vựng (word)", "0 ký tự (Rỗng)", "1 ký tự ('a')", "15 ký tự ('accomplishment')", "100 ký tự", "101 ký tự", "Ký tự có dấu tiếng Việt, số, emoji"),
                ("Phiên âm IPA", "Thiếu gạch chéo 'heləʊ'", "Chuẩn '/həˈləʊ/'", "Ngữ điệu phức tạp", "Dài 100 ký tự", "101 ký tự", "Ký tự rác không thuộc bảng IPA"),
                ("Dung lượng file âm thanh (Audio)", "0 KB (File rỗng)", "1 KB (Hợp lệ)", "500 KB (Chuẩn mp3)", "5 MB (Giới hạn max)", "5.1 MB (Vượt trần)", "File exe, script giả dạng đuôi mp3")
            ],
            "decision": [
                ("Thêm từ mới đầy đủ audio, IPA, ví dụ", "Bộ từ vựng đang ACTIVE", "CONTENT_EDITOR", "Lưu vào kho từ vựng, cấp ID mới", "201 Created (Word Added)"),
                ("Thêm từ vựng đã tồn tại trong cùng bộ", "Trùng lặp (collection_id, word)", "CONTENT_EDITOR", "Báo lỗi từ đã tồn tại, hiển thị link sửa", "409 Conflict (ERR_DUPLICATE_WORD)"),
                ("Upload file Excel import 1000 từ có 5 dòng lỗi", "File hợp lệ format .xlsx", "CONTENT_EDITOR", "Rollback toàn bộ hoặc ghi nhận dòng lỗi", "422 Unprocessable Entity (Row Report)"),
                ("Học viên bookmark từ chưa học bao giờ", "user_vocabularies chưa có bản ghi", "LEARNER", "Tạo bản ghi mới với is_bookmarked=true", "200 OK (Bookmarked)")
            ]
        },
        "AI": {
            "entity": "questions, ai_prompt_templates & quiz_results",
            "fixtures": "ai_prompt_templates (id: 1, template_code: 'PASSAGE_B1_GEN', model_name: 'gemini-1.5-pro', temperature: 0.7, system_prompt: 'You are an expert CEFR English teacher...'); questions (id: 801, question_type: 'MULTIPLE_CHOICE', question_text: 'What does resilient mean?', correct_answer: 'Able to recover quickly', wrong_answers: '[\"Fragile\", \"Lazy\", \"Angry\"]'::json, is_ai_generated: true, is_approved: false)",
            "role": "SUPER_ADMIN hoặc CONTENT_EDITOR",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...",
            "boundary_field": "Nhiệt độ Gemini (temperature), Số lượng từ vựng input (word_count)",
            "bva": [
                ("Tham số Temperature", "-0.1 (Âm)", "0.0 (Tuyệt đối tất định)", "0.7 (Chuẩn sáng tạo cân bằng)", "1.0 (Giới hạn max)", "1.1 (Vượt trần)", "Chuỗi text 'high', null, NaN"),
                ("Số từ vựng đầu vào sinh bài", "0 từ", "1 từ", "5 từ (Chuẩn bài đọc B1)", "10 từ (Tối đa 1 đoạn)", "11 từ", "Từ ngữ bậy bạ, prompt injection"),
                ("Độ dài bài đọc sinh ra (words)", "50 từ (Quá ngắn)", "100 từ (Cận min)", "180 từ (Chuẩn B1)", "300 từ (Cận max)", "350 từ", "Nội dung ảo rỗng (Empty hallucination)")
            ],
            "decision": [
                ("Gửi danh sách 5 từ vựng hợp lệ", "Gemini API phản hồi 200 JSON", "CONTENT_EDITOR", "Sinh bài đọc + 3 câu hỏi trắc nghiệm nháp", "200 OK (is_approved=false)"),
                ("Gemini API timeout quá 15 giây", "Mạng chập chờn / Quota limit", "CONTENT_EDITOR", "Báo lỗi kết nối AI trung thực, không bịa text", "504 Gateway Timeout (Retry button)"),
                ("Học viên nhập câu sai ở bước 3", "quiz_sessions đang active", "LEARNER", "Gemini phân tích lỗi ngữ pháp tiếng Việt", "200 OK (Grammar Diff Shown)"),
                ("Biên tập viên bấm Duyệt câu hỏi AI", "questions.is_approved=false", "CONTENT_EDITOR", "Chuyển is_approved=true, đưa vào ngân hàng", "200 OK (Question Approved)")
            ]
        },
        "LEARNING": {
            "entity": "quiz_sessions, quiz_results & user_path_progress",
            "fixtures": "quiz_sessions (id: 9001, user_id: 101, unit_id: 101, session_type: 'UNIT_STUDY', current_step: 1, total_steps: 3, progress_percentage: 0.0, is_completed: false, started_at: NOW()); user_path_progress (user_id: 101, current_stage_id: 10, current_unit_id: 101, completed_units_count: 0)",
            "role": "LEARNER (Học viên)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Bước học hiện tại (current_step), Tiến độ phần trăm (progress_percentage)",
            "bva": [
                ("Bước học (current_step)", "0 (Bất hợp lệ)", "1 (Flashcard từ vựng)", "2 (Đọc hiểu tương tác)", "3 (Luyện viết output)", "4 (Vượt trần)", "String 'step_one', null"),
                ("Tiến độ bài học (%)", "-1%", "0% (Khởi đầu)", "50% (Hoàn thành bước 2)", "100% (Hoàn thành Unit)", "101%", "NaN, Infinity"),
                ("Thời gian trả lời câu hỏi (seconds)", "0.1s (Quá nhanh/Bot)", "1s", "15s (Trung bình)", "300s (Treo máy)", "301s (Hết phiên)", "Thời gian âm, đồng hồ hệ thống tua ngược")
            ],
            "decision": [
                ("Hoàn thành đủ 3 bước của Unit 1", "Session đang active, 100% câu đúng", "LEARNER", "Ghi nhận completed, mở khóa Unit 2, cộng streak", "200 OK (Unit Completed, Next Unlocked)"),
                ("Làm sai câu sắp xếp từ vựng ở bước 3A", "Câu ghép không đúng trật tự", "LEARNER", "Hiển thị nút Sắp xếp lại, mở drawer giải thích", "200 OK (is_correct=false)"),
                ("Bấm nút Thoát (X) giữa chừng bước 2", "Tiến độ đang 40%", "LEARNER", "Hiển thị Modal cảnh báo lưu dở dang, bảo lưu session", "200 OK (Session Paused)"),
                ("Gọi API bước 3 khi chưa học bước 1 và 2", "quiz_sessions.current_step=1", "LEARNER", "Chặn gian lận nhảy cóc, ép học tuần tự", "403 Forbidden (ERR_STEP_VIOLATION)")
            ]
        },
        "SRS": {
            "entity": "srs_reviews, vocabularies & daily_study_logs",
            "fixtures": "srs_reviews (id: 3001, user_id: 101, vocabulary_id: 1001, repetition_number: 2, easiness_factor: 2.50, interval_days: 6, next_review_at: NOW() - INTERVAL '1 hour', last_reviewed_at: NOW() - INTERVAL '6 days'); vocabularies (id: 1001, word: 'resilient')",
            "role": "LEARNER (Học viên)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Chất lượng nhớ (quality_rating 0-5), Hệ số Easiness Factor (EF)",
            "bva": [
                ("Điểm đánh giá chất lượng (quality)", "-1 (Âm)", "0 (Quên hoàn toàn - Again)", "3 (Đạt chuẩn - Good)", "5 (Rất dễ - Easy)", "6 (Vượt trần)", "String 'good', null, 3.5 float"),
                ("Hệ số dễ (Easiness Factor EF)", "1.29 (Dưới sàn)", "1.30 (Sàn tối thiểu theo SM-2)", "2.50 (Mặc định ban đầu)", "3.00 (Rất cao)", "3.50", "Hệ số âm, số 0"),
                ("Khoảng cách ôn tập (interval_days)", "0 ngày", "1 ngày (Reset chu kỳ)", "6 ngày (Chu kỳ 2)", "180 ngày (Nhớ siêu sâu)", "365 ngày (Trần 1 năm)", "Số âm, ngày trong quá khứ")
            ],
            "decision": [
                ("Đánh giá điểm 5 (Easy) cho từ đến hạn", "repetition_number=2, interval=6", "LEARNER", "Tăng interval lên 15 ngày, tăng EF lên 2.6", "200 OK (Interval: 15 days)"),
                ("Đánh giá điểm 1 (Again) cho từ khó", "repetition_number=5, interval=30", "LEARNER", "Reset repetition về 1, interval về 1 ngày, giảm EF", "200 OK (Reset to Day 1)"),
                ("Học viên vào ôn tập khi không có từ nào đến hạn", "next_review_at > NOW() cho toàn bộ từ", "LEARNER", "Hiển thị Empty State chúc mừng đã hoàn thành ôn tập", "200 OK (Empty Due Queue)"),
                ("Đánh giá lặp lại 2 lần liên tiếp cho 1 từ trong 1 giây", "Network duplicate request", "LEARNER", "Chặn Idempotency, chỉ ghi nhận 1 lần đánh giá", "409 Conflict (ERR_DUPLICATE_REVIEW)")
            ]
        },
        "EXAM": {
            "entity": "exams, exam_questions, questions & exam_submissions",
            "fixtures": "exams (id: 501, title: 'Placement Assessment Test', total_questions: 20, time_limit_minutes: 15, is_active: true); exam_questions (exam_id: 501, question_id: 801, order_index: 1); exam_submissions (id: 7001, user_id: 101, exam_id: 501, score: 0.0, started_at: NOW(), is_submitted: false)",
            "role": "LEARNER (Làm bài) / CONTENT_EDITOR (Soạn đề)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Thời gian làm bài còn lại (remaining_seconds), Số câu trả lời (answered_count)",
            "bva": [
                ("Thời gian đếm ngược (seconds)", "-1s (Quá giờ)", "0s (Hết giờ)", "450s (Còn 7:30)", "900s (Khởi đầu 15:00)", "901s", "Đồng hồ âm, client tua thời gian"),
                ("Số câu chọn đáp án", "0/20 câu (Nộp trắng)", "1/20 câu", "19/20 câu", "20/20 câu (Đầy đủ)", "21 câu (Bất thường)", "Đáp án không nằm trong danh sách câu hỏi"),
                ("Điểm số bài thi (Score)", "-0.5", "0.0 (Liệt)", "75.0 (Cấp độ B1)", "100.0 (Tối đa)", "100.5", "Điểm NaN, null")
            ],
            "decision": [
                ("Nộp bài thi đúng hạn với 16/20 câu đúng", "Đang trong 15 phút làm bài", "LEARNER", "Chấm 80 điểm, đề xuất xếp lớp cấp độ B1", "200 OK (CEFR Level B1)"),
                ("Đồng hồ đếm ngược về 00:00", "Học viên chưa kịp bấm Nộp bài", "LEARNER", "Tự động thu bài, chấm trên số câu đã chọn", "200 OK (Auto-Submitted)"),
                ("Gửi request nộp bài lần 2 cho đề đã nộp", "is_submitted=true", "LEARNER", "Từ chối nộp lại, trả về kết quả đã chấm", "400 Bad Request (ERR_ALREADY_SUBMITTED)"),
                ("Tạo đề thi mới nhưng chọn 0 câu hỏi", "exams.total_questions=0", "CONTENT_EDITOR", "Chặn lưu đề, yêu cầu ít nhất 5 câu hỏi", "422 Unprocessable Entity (ERR_EMPTY_EXAM)")
            ]
        },
        "BILLING": {
            "entity": "subscription_plans, subscriptions & users",
            "fixtures": "subscription_plans (id: 2, plan_code: 'PRO_1YEAR', title: 'Gói PRO 1 Năm', price_vnd: 599000, duration_days: 365, is_active: true); subscriptions (id: 4001, user_id: 101, plan_id: 2, status: 'ACTIVE', start_date: NOW() - INTERVAL '30 days', end_date: NOW() + INTERVAL '335 days', auto_renew: false)",
            "role": "SUPER_ADMIN hoặc ACCOUNTANT (Admin) / LEARNER (Web)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...",
            "boundary_field": "Giá gói cước (price_vnd), Thời hạn gói (duration_days)",
            "bva": [
                ("Giá gói cước (VND)", "-1,000đ", "0đ (Miễn phí)", "599,000đ (Chuẩn gói 1 năm)", "50,000,000đ (Trần max)", "50,000,001đ", "Chuỗi text 'free', số lẻ 1.5đ"),
                ("Số ngày sử dụng (duration_days)", "0 ngày", "1 ngày (Gói dùng thử)", "30 ngày (1 tháng)", "365 ngày (1 năm)", "3660 ngày (10 năm)", "Số ngày âm, null"),
                ("Ngày hết hạn (end_date)", "Quá khứ 1 giây (Hết hạn)", "Hôm nay 00:00", "Tương lai 30 ngày", "Tương lai 365 ngày", "Năm 2099", "Ngày không hợp lệ '2026-02-31'")
            ],
            "decision": [
                ("Tạo gói PRO mới giá 599,000đ, hạn 365 ngày", "plan_code duy nhất chưa tồn tại", "SUPER_ADMIN", "Lưu gói cước, hiển thị trên bảng giá", "201 Created (Plan Created)"),
                ("Worker quét thấy thuê bao có end_date < NOW()", "Status đang là ACTIVE", "SYSTEM_CRON", "Cập nhật status=EXPIRED, hạ quyền về FREE", "200 OK (Auto-Downgraded)"),
                ("Gia hạn thủ công cho học viên có đơn vị lỗi", "Học viên đang active", "SUPER_ADMIN", "Cộng thêm 30 ngày vào end_date hiện tại", "200 OK (Extended +30 days)"),
                ("Sửa giá gói cước về số âm (-50,000đ)", "Admin nhập nhầm", "SUPER_ADMIN", "Chặn validation lỗi giá tiền không được âm", "422 Unprocessable Entity (ERR_INVALID_PRICE)")
            ]
        },
        "PAYMENT": {
            "entity": "orders, subscription_orders & payos_transactions",
            "fixtures": "orders (id: 6001, user_id: 101, plan_id: 2, order_code: 893021, amount: 599000, status: 'PENDING', payment_gateway: 'PAYOS', created_at: NOW()); subscription_orders (order_id: 6001, payos_payment_link_id: 'pl_01HGB8294Z', qr_code: '00020101021238540010A00000072701240006970422011489302152045814530370454065990005802VN62140810MEMOFIT6304E8A2')",
            "role": "LEARNER (Thanh toán) / SYSTEM_WEBHOOK (PayOS gửi tín hiệu)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Số tiền thanh toán (amount), Chữ ký Webhook HMAC SHA256",
            "bva": [
                ("Số tiền thanh toán (VND)", "0đ", "1,000đ (Min PayOS)", "599,000đ (Chuẩn đơn hàng)", "100,000,000đ (Max giao dịch)", "100,000,001đ", "Số tiền float lẻ 599.50đ, null"),
                ("Mã đơn hàng (order_code)", "0 (Số 0)", "1", "893021 (Int 6 số chuẩn)", "9007199254740991 (Max Safe Int)", "Tràn số BigInt", "Chuỗi chứa chữ cái"),
                ("Độ trễ Webhook (latency)", "0.5s (Tức thì)", "5s (Bình thường)", "30s (Mạng chậm)", "120s (Timeout PayOS)", "T+1 ngày (Bắn lại)", "Chữ ký rỗng, chữ ký sai 1 ký tự")
            ],
            "decision": [
                ("Khởi tạo thanh toán gói PRO 599k", "Gói cước đang active", "LEARNER", "Gọi PayOS tạo link thanh toán, trả về VietQR", "200 OK (QR Code Generated)"),
                ("PayOS Webhook bắn về kèm HMAC SHA256 chuẩn", "Đơn hàng đang PENDING", "SYSTEM_WEBHOOK", "Chuyển status=PAID, kích hoạt PRO 365 ngày", "200 OK (Order Activated)"),
                ("Webhook bị hacker giả mạo chữ ký HMAC", "Signature không khớp secret key", "ANONYMOUS", "Chặn đứng ngay lập tức, ghi log cảnh báo an ninh", "401 Unauthorized (ERR_INVALID_SIGNATURE)"),
                ("Học viên quét QR thanh toán thừa hoặc thiếu 1đ", "Số tiền webhook khác đơn hàng", "SYSTEM_WEBHOOK", "Ghi nhận trạng thái MISMATCH, đưa vào hàng đợi đối soát", "422 Unprocessable (ERR_AMOUNT_MISMATCH)")
            ]
        },
        "CRM": {
            "entity": "users, subscriptions, user_path_progress & daily_study_logs",
            "fixtures": "users (id: 101, email: 'learner.test@memofit.vn', full_name: 'Nguyễn Văn Học', phone_number: '0912345678', status: 'ACTIVE', created_at: '2026-01-15T08:00:00Z'); subscriptions (user_id: 101, plan_id: 2, status: 'ACTIVE', end_date: '2027-01-15T08:00:00Z'); daily_study_logs (user_id: 101, study_date: '2026-11-10', total_minutes: 25, words_learned: 12)",
            "role": "CSKH, CONTENT_EDITOR hoặc SUPER_ADMIN",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...",
            "boundary_field": "Bộ lọc trạng thái (status), Từ khóa tìm kiếm học viên (search_query)",
            "bva": [
                ("Từ khóa tìm kiếm (search)", "1 ký tự ('a')", "3 ký tự ('nam')", "50 ký tự chuẩn email", "255 ký tự max", "256 ký tự", "Ký tự SQL wildcard %, _, script XSS"),
                ("Trang phân trang (page)", "Trang 0 (Âm)", "Trang 1 (Trang đầu)", "Trang 10 (Bình thường)", "Trang 1000", "Trang 1001 (Hết data)", "String 'one', page float 1.5"),
                ("Số bản ghi mỗi trang (limit)", "0", "10 (Min)", "20 (Chuẩn giao diện)", "100 (Max trần)", "101 (Vượt trần)", "Limit âm, null")
            ],
            "decision": [
                ("Tìm kiếm theo email 'learner.test@memofit.vn'", "User tồn tại trong hệ thống", "CSKH", "Trả về hồ sơ 360 độ: tiến độ học, đơn hàng đã mua", "200 OK (Profile Found)"),
                ("CSKH bấm Khóa tài khoản học viên (BANNED)", "User đang có status ACTIVE", "CSKH", "Cập nhật status=BANNED, vô hiệu hóa toàn bộ JWT", "200 OK (User Banned)"),
                ("Nhân viên CSKH cố tình gọi API xóa hẳn học viên", "users có quan hệ với 10 bảng", "CSKH", "Chặn quyền 403, chỉ SUPER_ADMIN mới được phép", "403 Forbidden (ERR_INSUFFICIENT_PERMS)"),
                ("Tìm kiếm học viên với từ khóa không khớp ai", "Không có bản ghi thỏa mãn", "CSKH", "Hiển thị bảng rỗng kèm thông báo không tìm thấy", "200 OK (Empty Array [])")
            ]
        },
        "ANALYTICS": {
            "entity": "daily_study_logs, streaks & subscription_orders",
            "fixtures": "streaks (user_id: 101, current_streak: 15, longest_streak: 42, last_activity_date: CURRENT_DATE); daily_study_logs (user_id: 101, study_date: CURRENT_DATE, total_minutes: 18, words_learned: 10); subscription_orders (order_code: 893021, amount: 599000, status: 'PAID', paid_at: NOW())",
            "role": "LEARNER (Xem streak cá nhân) / SUPER_ADMIN (Xem doanh thu tổng)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsInJvbGUiOiJTVVBFUl9BRE1JTiJ9...",
            "boundary_field": "Khoảng thời gian thống kê (date_range), Số ngày Streak",
            "bva": [
                ("Số ngày Streak (current_streak)", "0 ngày (Mới bắt đầu)", "1 ngày (Ngày đầu)", "15 ngày (Bình thường)", "365 ngày (Trọn vẹn 1 năm)", "366 ngày", "Streak âm, số float"),
                ("Khoảng ngày lọc doanh thu (days)", "0 ngày", "1 ngày (Hôm nay)", "30 ngày (Tháng này)", "365 ngày (Năm nay)", "3660 ngày (10 năm)", "Ngày bắt đầu lớn hơn ngày kết thúc"),
                ("Tổng thời gian học/ngày (minutes)", "0 phút", "1 phút", "15 phút (Đạt mục tiêu)", "720 phút (12 tiếng)", "1440 phút (24 tiếng)", "Thời gian âm, null")
            ],
            "decision": [
                ("Học viên học đủ 15 phút hôm nay", "last_activity_date là hôm qua", "LEARNER", "Tăng streak +1, thắp sáng ô ngày trên Heatmap", "200 OK (Streak: 16 days)"),
                ("Học viên bỏ học 1 ngày hôm qua", "last_activity_date là 2 ngày trước", "LEARNER", "Reset streak về 1 hôm nay (Không phạt tim/tiền)", "200 OK (Streak Reset to 1)"),
                ("Admin xem báo cáo doanh thu PayOS 30 ngày", "Có 150 đơn hàng PAID", "SUPER_ADMIN", "Tổng hợp biểu đồ doanh thu theo ngày và tỷ lệ Free->PRO", "200 OK (Revenue Aggregated)"),
                ("Lọc doanh thu với startDate > endDate", "Admin chọn ngày kết thúc trước ngày bắt đầu", "SUPER_ADMIN", "Báo lỗi khoảng ngày không hợp lệ", "422 Unprocessable (ERR_INVALID_DATE_RANGE)")
            ]
        },
        "MEDIA": {
            "entity": "interactive_videos & video_subtitles",
            "fixtures": "interactive_videos (id: 201, title: 'English in Real Life: At the Airport', video_url: 'https://cdn.memofit.vn/videos/airport.mp4', duration_seconds: 180, cefr_level: 'B1'); video_subtitles (id: 5001, video_id: 201, start_time: 12.5, end_time: 16.0, text_en: 'Could I see your boarding pass, please?', text_vi: 'Tôi có thể xem thẻ lên máy bay của bạn không?')",
            "role": "CONTENT_EDITOR (Admin) / LEARNER (Web)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwicm9sZSI6IkxFQVJORVIifQ...",
            "boundary_field": "Mốc thời gian phụ đề (start_time, end_time), Độ dài video",
            "bva": [
                ("Mốc bắt đầu phụ đề (start_time)", "-0.1s (Âm)", "0.0s (Bắt đầu video)", "12.5s (Chuẩn)", "180.0s (Kết thúc video)", "180.1s (Vượt video)", "String '00:12', null, NaN"),
                ("Thời lượng 1 dòng phụ đề (seconds)", "0.1s (Quá chớp nhoáng)", "0.5s (Min)", "3.5s (Chuẩn đọc)", "10.0s (Max 1 câu)", "10.1s", "start_time > end_time"),
                ("Độ phân giải video tải lên", "360p", "720p HD", "1080p Full HD", "4K", "8K (Quá tải băng thông)", "File hỏng không có audio stream")
            ],
            "decision": [
                ("Phát video đến giây 12.5", "Video đang chạy bình thường", "LEARNER", "Tự động highlight dòng phụ đề tương ứng, cuộn transcript", "200 OK (Subtitle Synced)"),
                ("Học viên click vào từ 'boarding' trên phụ đề", "interactive_videos đang phát", "LEARNER", "Video tự động dừng tạm thời, mở Popover tra nghĩa", "200 OK (Video Paused, Word Looked Up)"),
                ("Biên tập viên nhập start_time > end_time", "Lỗi nhập liệu ngược", "CONTENT_EDITOR", "Chặn lưu phụ đề, báo lỗi mốc thời gian", "422 Unprocessable (ERR_TIMELINE_ORDER)"),
                ("Tải video với định dạng không hỗ trợ (.flv)", "Chỉ hỗ trợ .mp4, .webm", "CONTENT_EDITOR", "Từ chối tải lên, yêu cầu file MP4 H.264", "415 Unsupported Media Type")
            ]
        },
        "UI_DEFAULT": {
            "entity": "UI Components, Reactive Forms & State Signals",
            "fixtures": "Client LocalStorage (jwt_token: 'valid_token_string', user_profile: '{id: 101, name: \"Learner\"}'); AppStore Signal (is_authenticated: true, current_theme: 'DARK', active_module: 'DASHBOARD')",
            "role": "LEARNER (Giao diện Web) hoặc ADMIN (Giao diện Admin)",
            "jwt": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            "boundary_field": "Viewport Width (px), Độ trễ mạng (Network Latency ms)",
            "bva": [
                ("Chiều rộng màn hình (Viewport px)", "320px (Màn hình siêu nhỏ)", "375px (iPhone SE)", "768px (iPad)", "1440px (Desktop Full)", "2560px (Màn 2K)", "Xoay ngang màn hình (Orientation Change)"),
                ("Độ trễ mạng API (Latency)", "0ms (Local cache)", "50ms (Mạng nhanh)", "800ms (Bình thường)", "5000ms (Mạng yếu 3G)", "15000ms (Timeout)", "Mất mạng đột ngột (Offline navigator.onLine=false)"),
                ("Độ dài văn bản hiển thị", "0 ký tự (Rỗng)", "1 ký tự", "30 ký tự (Chuẩn)", "100 ký tự (Dài)", "500 ký tự (Gây tràn khung)", "Ký tự Unicode phức tạp không gãy dòng")
            ],
            "decision": [
                ("API trả về 200 JSON hợp lệ", "Component mount thành công", "USER", "Ẩn Skeleton shimmer, render giao diện mượt 60fps", "UI State: SUCCESS"),
                ("Mất mạng hoặc API phản hồi 500", "Component đang fetch data", "USER", "Hiển thị ErrorAlert trung thực kèm nút 'Thử lại' (No-Mock)", "UI State: ERROR_BANNER"),
                ("API trả về danh sách rỗng []", "Không có bản ghi nào trong DB", "USER", "Hiển thị EmptyState card thanh lịch kèm icon hướng dẫn", "UI State: EMPTY_STATE"),
                ("Người dùng click liên tiếp 5 lần vào nút Submit", "Form đang trong trạng thái gửi", "USER", "Nút bị disabled, ngăn chặn duplicate request", "UI State: SUBMITTING_DISABLED")
            ]
        }
    }

    updated_count = 0

    for feat in features:
        code = feat["featureCode"]
        mod = feat.get("module", "CORE")
        title = feat.get("title", "")
        plan_p = clean_vault_p(feat.get("planPath", ""))
        spec_p = clean_vault_p(feat.get("docPath", "")) or plan_p.replace("/plan", "/technical-spec")
        test_p = clean_vault_p(feat.get("testPath", "")) or plan_p.replace("/plan", "/test-spec")
        cl_p = clean_vault_p(feat.get("changelogPath", "")) or plan_p.replace("/plan", "/changelog")
        
        preds = feat.get("predecessors", [])
        succs = feat.get("successors", [])
        crit = feat.get("criticalPath", False)
        blast = feat.get("blastRadius", "LOW")
        sprint = feat.get("sprint", "Sprint 0")
        contracts = feat.get("contracts", "Hợp đồng DTO chuẩn")
        chain_test = feat.get("chainTest", "Kiểm thử luồng tích hợp thực tế")

        pred_test_wikis = []
        for p in preds:
            p_feat = features_by_code.get(p)
            if p_feat:
                p_test_p = clean_vault_p(p_feat.get("testPath", "")) or clean_vault_p(p_feat.get("planPath", "")).replace("/plan", "/test-spec")
                pred_test_wikis.append(f"[[{p_test_p}|Test {p}: {p_feat['title']}]]")
        pred_test_str = ", ".join(pred_test_wikis) if pred_test_wikis else "*Khởi nguyên (Root Test Task)*"

        config_key = mod if mod in domain_configs else ("UI_DEFAULT" if mod in ["UI", "UIWEB", "UIADM"] else "CORE")
        cfg = domain_configs.get(config_key, domain_configs["CORE"] if "CORE" in domain_configs else domain_configs["UI_DEFAULT"])

        bva_rows = ""
        for item in cfg["bva"]:
            bva_rows += f"| **{item[0]}** | `{item[1]}` | `{item[2]}` | `{item[3]}` | `{item[4]}` | `{item[5]}` | `{item[6]}` |\n"

        dec_rows = ""
        for idx, item in enumerate(cfg["decision"], 1):
            dec_rows += f"| `R-{idx:02d}` | {item[0]} | `{item[1]}` | `{item[2]}` | **{item[3]}** | `{item[4]}` |\n"

        test_file = os.path.join(docs_dir, test_p + ".md")

        full_content = f"""# Test Specification: [{code}] - {title}

> **Chuẩn kiểm thử**: Enterprise QA Engineering Standard, Full Boundary Value Analysis (BVA), Decision Table Matrix & Zero-Mock Integration Chain Test.  
> **Phân hệ mục tiêu**: `{mod}` | **Sprint**: `{sprint}`  
> **Cờ đường găng**: {'🔴 **[CRITICAL PATH]**' if crit else '🟢 **[STANDARD]**'} | **Bán kính tác động**: **`{blast}`**  
> **Bộ 4 tài liệu liên kết**: [[{plan_p}|Kế hoạch Triển khai (plan.md)]] · [[{spec_p}|Đặc tả Kỹ thuật (technical-spec.md)]] · [[{cl_p}|Nhật ký Cập nhật (changelog.md)]]

---

## 1. THIẾT LẬP TIỀN ĐIỀU KIỆN & TIỀN GIÁ TRỊ (PRE-CONDITIONS & DB FIXTURES)

### 1.1. Trạng Thái Xác Thực & Phân Quyền (Auth & RBAC State)
- **Vai trò bắt buộc (Required Role)**: `{cfg['role']}`
- **Yêu cầu JWT Token**: `{cfg['jwt']}`
- **Ngữ cảnh phiên làm việc**: Không được phép sử dụng token giả mạo, token phải được ký bằng `JWT_SECRET` hợp lệ của môi trường kiểm thử.

### 1.2. Bản Ghi Cơ Sở Dữ Liệu Tiền Đề Trong PostgreSQL (DB Fixtures)
Toàn bộ các bảng và bản ghi sau bắt buộc phải được nạp sẵn vào cơ sở dữ liệu PostgreSQL trước khi kích hoạt test suite:
```sql
-- Dữ liệu tiền đề bắt buộc (Pre-existing Fixtures)
-- Phân hệ: {cfg['entity']}
-- Bản ghi kiểm thử mẫu:
{cfg['fixtures']}
```
> [!IMPORTANT]
> Tuyệt đối không mock dữ liệu trong bộ nhớ (`mock.ts` hoặc mảng local). Nếu thiếu các bản ghi PostgreSQL trên, test suite phải báo lỗi `PRECONDITION_FAILED` và dừng thực thi ngay lập tức.

---

## 2. MA TRẬN ĐIỀU KIỆN & QUYẾT ĐỊNH (DECISION TABLE MATRIX)

Bảng ma trận phối hợp đa chiều giữa các biến cố đầu vào, trạng thái CSDL tiền đề và kết quả xử lý kỳ vọng:

| Rule ID | Điều Kiện Đầu Vào (Input Cause) | Trạng Thái CSDL Tiền Đề (DB State) | Phân Quyền (RBAC / Auth) | Hành Động Xử Lý Kỳ Vọng (Expected Effect) | Mã HTTP / Trạng Thái UI |
| :---: | :--- | :--- | :---: | :--- | :---: |
{dec_rows}
---

## 3. PHÂN TÍCH GIÁ TRỊ BIÊN (BOUNDARY VALUE ANALYSIS) & PHÂN VÙNG TƯƠNG ĐƯƠNG

Kiểm tra nghiêm ngặt các giá trị cận biên cho các trường dữ liệu trọng yếu (`{cfg['boundary_field']}`):

| Trường Dữ Liệu (Field) | Dưới Biên (Min - 1) | Cận Min (Min) | Giá Trị Chuẩn (Nominal) | Cận Max (Max) | Vượt Biên (Max + 1) | Dữ Liệu Bất Thường / Bẫy Lỗi (Chaos/Edge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
{bva_rows}
---

## 4. BẢNG KỊCH BẢN KIỂM THỬ CHI TIẾT (TEST EXECUTION SUITE)

### 4.1. Nhóm Kịch Bản Chuẩn (Happy Path Suite)

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-{code}-01` | Thực thi nghiệp vụ thành công với dữ liệu chuẩn | DB chứa đầy đủ bản ghi tiền đề hợp lệ, quyền `{cfg['role']}` | Payload hợp lệ, đầy đủ trường bắt buộc theo đặc tả DTO | Phản hồi `200 OK` hoặc `201 Created`, trả về JSON đúng schema | Bản ghi mới được tạo hoặc cập nhật đúng cột trong PostgreSQL, UI hiển thị thông báo thành công |
| `TC-{code}-02` | Truy vấn và render danh sách phân trang | CSDL có sẵn ít nhất 20 bản ghi hoạt động | Query params: `page=1&limit=10&sortBy=created_at&order=desc` | Trả về đúng 10 bản ghi đầu tiên, kèm metadata `total_items`, `total_pages` | Bảng dữ liệu hiển thị đúng 10 dòng, thanh phân trang sáng số trang hiện tại |

### 4.2. Nhóm Kịch Bản Cận Biên & Dữ Liệu Bất Thường (Boundary & Edge Cases)

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-{code}-03` | Nhập trường độ dài đúng cận Min và Max | DB sẵn sàng nhận dữ liệu | Chuỗi đúng độ dài cận Min (ví dụ 3 ký tự) và cận Max (ví dụ 255 ký tự) | Chấp nhận hợp lệ, không bị cắt ngắn dữ liệu (`substring truncate`) | CSDL lưu trọn vẹn chuỗi độ dài cực đại, không vỡ layout UI |
| `TC-{code}-04` | Xử lý chuỗi ký tự Unicode tiếng Việt và Emoji | DB sử dụng mã hóa `UTF8` | Payload chứa chuỗi có dấu tiếng Việt đầy đủ và ký tự Emoji (`🔥`, `💡`, `🎉`) | Lưu và hiển thị trọn vẹn ký tự Unicode, không bị lỗi font hoặc `????` | Bản ghi CSDL hiển thị đúng nguyên văn tiếng Việt |
| `TC-{code}-05` | Gửi dữ liệu chuỗi khoảng trắng hoặc rỗng | Endpoint nhận request | Payload chứa chuỗi toàn khoảng trắng `"   "` hoặc rỗng `""` | Báo lỗi validation `422 Unprocessable Entity` kèm thông báo lỗi cụ thể | CSDL không tạo bản ghi rác, input vi phạm bị viền đỏ |

### 4.3. Nhóm Kịch Bản Bẫy Lỗi & Tiêu Cực (Negative & Security Cases)

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-{code}-06` | Truy cập trái phép không có Token hoặc sai Role | Không gửi header Authorization hoặc Token của role bị cấm | Gửi request bình thường | Chặn ngay tại Middleware RBAC, trả về `401 Unauthorized` hoặc `403 Forbidden` | Không có câu lệnh SQL nào được kích hoạt, chặn đứng từ tầng Guard |
| `TC-{code}-07` | Thử nghiệm SQL Injection và XSS Payload | Bảng dữ liệu được bảo vệ qua Prisma ORM | Input chứa `' OR '1'='1` hoặc `<script>alert(1)</script>` | Hệ thống tự động escape ký tự an toàn hoặc ném lỗi validation | Không thực thi câu lệnh SQL ngoài ý muốn, không execute mã độc script trên DOM |
| `TC-{code}-08` | Xung đột khóa Unique Key (Trùng lặp dữ liệu) | Bản ghi với mã / tên định danh đã tồn tại trong DB | Gửi payload tạo mới có cùng trường Unique | Trả về `409 Conflict`, báo lỗi cụ thể trường bị trùng lặp | CSDL giữ nguyên trạng thái, không ghi đè dữ liệu cũ |

### 4.4. Nhóm Kịch Bản Tải Cao & Bất Đồng Bộ (Concurrency & Chaos Cases)

| Test Case ID | Tên Kịch Bản | Tiền Giá Trị (Fixture State) | Dữ Liệu Đầu Vào (Input Data) | Kết Quả Kỳ Vọng (Expected Output) | Trạng Thái Sau Test (Post-condition DB/UI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-{code}-09` | Gửi đồng thời 2 request trùng lặp (Race Condition) | CSDL trong trạng thái ban đầu | 2 HTTP requests gửi song song cùng mili-giây (Idempotency Key test) | Đúng 1 request thành công `200/201`, request thứ 2 bị chặn `409 Conflict` | CSDL không bao giờ sinh ra 2 bản ghi trùng lặp do trễ transaction |
| `TC-{code}-10` | Mất kết nối CSDL giữa chừng (Transaction Rollback) | Ngắt kết nối PostgreSQL tạm thời trong lúc đang ghi multi-table | Thực hiện action liên đới nhiều bảng | Toàn bộ transaction bị Rollback hoàn toàn (ACID compliant), trả về `500 Internal Error` | Không phát sinh dữ liệu mồ côi (orphaned rows) ở bất kỳ bảng nào |

---

## 5. KIỂM THỬ TÍCH HỢP LIÊN TÍNH NĂNG & CHỐNG GIAN LẬN (INTEGRATION & INTEGRITY)

### 5.1. Khớp Thần Kinh Kiểm Thử Chuỗi (Integration Chain Lineage)
- 📋 **Kế hoạch Tính năng**: [[{plan_p}|Plan: {code}]]
- 📑 **Đặc tả Kỹ thuật**: [[{spec_p}|Technical Spec: {code}]]
- 🔗 **Chuỗi kiểm thử tiền đề bắt buộc**: {pred_test_str}

### 5.2. Kịch Bản Tích Hợp Chuỗi Thực Tế (E2E Integration Scenario)
- **Kịch bản tích hợp**: `{chain_test}`
- **Hợp đồng kế thừa**: `{contracts}`
- **Tính toàn vẹn Transaction**: Toàn bộ luồng xử lý phải được bọc trong Prisma `$transaction`. Khi xảy ra lỗi ở bất kỳ bước nào trong chuỗi, toàn bộ trạng thái của các bảng liên quan phải tự động phục hồi về nguyên trạng.

### 5.3. Tiêu Chí Nghiệm Thu Chống Gian Lận (Anti-Cheat & Strict Guardrails)
- [ ] **Zero-Mock Policy**: Toàn bộ dữ liệu kiểm thử được truy vấn từ PostgreSQL thật và backend API thật, không chứa bất kỳ file `mock.ts` hoặc mảng fake data nào.
- [ ] **Zero-Hardcode Policy**: Không hardcode secret keys, URLs (`localhost`), token test. Toàn bộ đọc từ biến môi trường `.env`.
- [ ] **Zero-Fallback Policy**: Khi API lỗi hoặc mất mạng, giao diện hiển thị Error Banner trung thực kèm nút Thử lại, cấm tự ý giả lập thành công.
- [ ] **Zero-Comment Policy**: Toàn bộ mã nguồn triển khai không chứa bất kỳ dòng comment nào.
- [ ] **Strict UI Guardrails**: Không tự ý thêm `helperText`, label gọn gàng không chú thích thừa, nút tạo mới luôn nằm trên Header điều hướng.
"""

        with open(test_file, "w", encoding="utf-8") as tf:
            tf.write(full_content)
        updated_count += 1

    print(f"Enterprise Test Specification Upgrade Complete: 100% ({updated_count} files) upgraded!")

main()
