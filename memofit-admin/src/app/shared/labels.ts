export type LabelKind =
  | 'role'
  | 'userStatus'
  | 'subscriptionStatus'
  | 'orderStatus'
  | 'skill'
  | 'part'
  | 'tier'
  | 'questionType'
  | 'dataType'
  | 'permissionAction'
  | 'permissionModule';

const labelMaps: Record<LabelKind, Record<string, string>> = {
  role: {
    USER: 'Học viên',
    PRO_USER: 'Học viên PRO',
    MODERATOR: 'Kiểm duyệt viên',
    ADMIN: 'Quản trị viên',
    SUPER_ADMIN: 'Quản trị cấp cao',
    CONTENT_CREATOR: 'Biên tập nội dung',
    FINANCE_ADMIN: 'Quản trị tài chính',
    CUSTOMER_SUPPORT: 'Chăm sóc học viên'
  },
  userStatus: {
    ACTIVE: 'Đang hoạt động',
    INACTIVE: 'Chưa kích hoạt',
    PENDING: 'Chờ xác thực',
    PENDING_VERIFICATION: 'Chờ xác thực',
    BANNED: 'Đã khóa',
    LOCKED: 'Đã khóa',
    SUSPENDED: 'Tạm khóa'
  },
  subscriptionStatus: {
    ACTIVE: 'Đang hiệu lực',
    EXPIRED: 'Đã hết hạn',
    CANCELLED: 'Đã hủy',
    PENDING: 'Chờ kích hoạt'
  },
  orderStatus: {
    PAID: 'Đã thanh toán',
    PENDING: 'Chờ thanh toán',
    CANCELLED: 'Đã hủy',
    EXPIRED: 'Đã hết hạn',
    FAILED: 'Thất bại'
  },
  skill: {
    FOUNDATION: 'Nền tảng',
    LISTENING: 'Listening',
    READING: 'Reading',
    SPEAKING: 'Speaking',
    WRITING: 'Writing',
    GRAMMAR: 'Ngữ pháp',
    VOCABULARY: 'Từ vựng'
  },
  part: {
    GRAMMAR: 'Ngữ pháp',
    VOCABULARY: 'Từ vựng',
    VOCAB: 'Từ vựng'
  },
  tier: {
    FREE: 'Miễn phí',
    PRO: 'PRO'
  },
  questionType: {
    MULTIPLE_CHOICE: 'Trắc nghiệm',
    CLOZE_TEST: 'Điền chỗ trống',
    DICTATION: 'Chép chính tả',
    LISTEN_SELECT: 'Nghe và chọn',
    LISTEN_TYPE_WORD: 'Nghe và gõ từ',
    LISTEN_TYPE_MEANING: 'Nghe và gõ nghĩa',
    SEE_WORD_TYPE_MEANING: 'Xem từ, gõ nghĩa',
    SEE_MEANING_TYPE_WORD: 'Xem nghĩa, gõ từ',
    COLLOCATION_MATCHING: 'Ghép cụm từ',
    SENTENCE_INSERTION: 'Chèn câu',
    SENTENCE_BUILDING: 'Sắp xếp câu',
    PARAPHRASE: 'Diễn đạt lại',
    ERROR_CORRECTION: 'Sửa lỗi sai',
    GAP_FILL_AUDIO: 'Nghe và điền từ',
    SPEAK_READ_ALOUD: 'Đọc thành tiếng',
    SPEAK_DESCRIBE_PICTURE: 'Mô tả tranh',
    SPEAK_RESPOND_PROMPT: 'Trả lời câu hỏi',
    WRITE_PICTURE_SENTENCE: 'Viết câu theo tranh',
    WRITE_EMAIL_RESPONSE: 'Viết email phản hồi',
    WRITE_OPINION_ESSAY: 'Viết bài luận'
  },
  dataType: {
    STRING: 'Chuỗi',
    INTEGER: 'Số nguyên',
    DECIMAL: 'Số thập phân',
    BOOLEAN: 'Đúng/Sai',
    JSON: 'JSON'
  },
  permissionAction: {
    CREATE: 'Tạo',
    READ: 'Xem',
    UPDATE: 'Sửa',
    DELETE: 'Xóa',
    APPROVE: 'Duyệt'
  },
  permissionModule: {
    USERS: 'Học viên',
    VOCABULARY: 'Từ vựng',
    ORDERS: 'Đơn hàng',
    CURRICULUM: 'Lộ trình & ải học',
    AI_STUDIO: 'Công cụ AI',
    EXAMS: 'Đề thi',
    QUESTIONS: 'Ngân hàng câu hỏi',
    MEDIA: 'Video bài giảng',
    BILLING: 'Gói cước & thuê bao',
    ANALYTICS: 'Báo cáo',
    SYSTEM: 'Hệ thống'
  }
};

const partPattern = /^(?:(LISTENING|READING|SPEAKING|WRITING)_)?PART_(\d+)$/;

function formatPart(value: string): string | null {
  const match = partPattern.exec(value);
  if (!match) {
    return null;
  }
  const skill = match[1] ? `${labelMaps.skill[match[1]]} ` : '';
  return `${skill}Part ${match[2]}`;
}

export function labelFor(kind: LabelKind, value: string | null | undefined, fallback = '—'): string {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  const key = String(value).toUpperCase();
  if (kind === 'part') {
    return formatPart(key) ?? labelMaps.part[key] ?? String(value);
  }
  return labelMaps[kind][key] ?? String(value);
}
