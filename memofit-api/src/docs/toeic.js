const { defaultSecurity, createResponses } = require('./components');

const toeicPaths = {
  '/toeic/access-context': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy trạng thái gói PRO và lượt AI Credits còn lại của học viên',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy thông tin quyền truy cập thành công')
    }
  },
  '/toeic/foundation': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy danh sách Unit, Lesson và chủ đề Nền tảng TOEIC (Từ vựng, Ngữ pháp, Bài tập)',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy nội dung nền tảng TOEIC thành công')
    }
  },
  '/toeic/foundation/lessons/{id}': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy danh sách từ vựng chi tiết thuộc một Lesson nền tảng',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
      responses: createResponses(200, 'Lấy chi tiết bài học từ vựng thành công')
    }
  },
  '/toeic/foundation-units': {
    post: {
      tags: ['toeic'],
      summary: 'Tạo mới Unit nền tảng TOEIC',
      security: defaultSecurity,
      responses: createResponses(201, 'Tạo Unit nền tảng thành công')
    }
  },
  '/toeic/foundation-units/{id}': {
    put: {
      tags: ['toeic'],
      summary: 'Cập nhật Unit nền tảng TOEIC',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Cập nhật Unit nền tảng thành công')
    },
    delete: {
      tags: ['toeic'],
      summary: 'Xóa Unit nền tảng TOEIC',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã xóa Unit nền tảng')
    }
  },
  '/toeic/foundation-units/{id}/vocabularies': {
    post: {
      tags: ['toeic'],
      summary: 'Gán danh sách từ vựng từ Kho từ vựng vào Unit nền tảng',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Gán từ vựng vào Unit thành công')
    }
  },
  '/toeic/foundation-levels/{level}': {
    put: {
      tags: ['toeic'],
      summary: 'Cập nhật thông tin cấp độ CEFR (A1–C2) cho phần Nền tảng',
      security: defaultSecurity,
      parameters: [{ name: 'level', in: 'path', required: true, schema: { type: 'string', example: 'A1' } }],
      responses: createResponses(200, 'Cập nhật cấp độ CEFR thành công')
    }
  },
  '/toeic/foundation-lessons': {
    post: {
      tags: ['toeic'],
      summary: 'Tạo mới Lesson thuộc Unit nền tảng TOEIC',
      security: defaultSecurity,
      responses: createResponses(201, 'Tạo Lesson nền tảng thành công')
    }
  },
  '/toeic/foundation-lessons/{id}': {
    put: {
      tags: ['toeic'],
      summary: 'Cập nhật Lesson nền tảng TOEIC',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Cập nhật Lesson nền tảng thành công')
    },
    delete: {
      tags: ['toeic'],
      summary: 'Xóa Lesson nền tảng TOEIC',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã xóa Lesson nền tảng')
    }
  },
  '/toeic/foundation/{id}': {
    put: {
      tags: ['toeic'],
      summary: 'Cập nhật chủ đề Nền tảng TOEIC (access_tier, cefr_level, grammar_notes)',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                cefr_level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                access_tier: { type: 'string', enum: ['FREE', 'PRO'] },
                grammar_notes: { type: 'array', items: { type: 'object' } }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật chủ đề nền tảng thành công')
    }
  },
  '/toeic/practice': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy danh sách bài tập TOEIC theo kỹ năng, Part hoặc chủ đề Nền tảng',
      security: defaultSecurity,
      parameters: [
        { name: 'skill', in: 'query', schema: { type: 'string', enum: ['FOUNDATION', 'LISTENING', 'READING', 'SPEAKING', 'WRITING'] } },
        { name: 'part', in: 'query', schema: { type: 'string', example: 'PART_5' } },
        { name: 'collectionId', in: 'query', schema: { type: 'integer' } },
        { name: 'cefrLevel', in: 'query', schema: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] } },
        { name: 'includeUnapproved', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'onlyReference', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } }
      ],
      responses: createResponses(200, 'Lấy danh sách bài tập TOEIC thành công')
    }
  },
  '/toeic/practice/{id}/submit': {
    post: {
      tags: ['toeic'],
      summary: 'Nộp và chấm tự động bài tập TOEIC (Listening, Reading, Collocation, Scramble, MCQ)',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['answer'],
              properties: {
                answer: { type: 'string', example: 'efficiently' },
                responseTimeMs: { type: 'integer', example: 3200 },
                studyTimeSeconds: { type: 'integer', example: 45 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đã chấm bài tập thành công')
    }
  },
  '/toeic/speaking-prompts': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy danh sách đề luyện nói TOEIC Speaking (Part 1 - Part 5)',
      security: defaultSecurity,
      parameters: [
        { name: 'part', in: 'query', schema: { type: 'string' } },
        { name: 'level', in: 'query', schema: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] } },
        { name: 'collectionId', in: 'query', schema: { type: 'integer' } }
      ],
      responses: createResponses(200, 'Lấy danh sách đề luyện nói thành công')
    },
    post: {
      tags: ['toeic'],
      summary: 'Tạo đề luyện nói TOEIC Speaking mới (Admin/Moderator)',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'prompt_text'],
              properties: {
                title: { type: 'string' },
                toeic_part: { type: 'string', enum: ['SPEAKING_PART_1', 'SPEAKING_PART_2', 'SPEAKING_PART_3', 'SPEAKING_PART_4', 'SPEAKING_PART_5'] },
                level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                prompt_text: { type: 'string' },
                access_tier: { type: 'string', enum: ['FREE', 'PRO'] }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo đề luyện nói thành công')
    }
  },
  '/toeic/speaking-prompts/{id}': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy chi tiết đề luyện nói TOEIC Speaking',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Lấy chi tiết đề luyện nói thành công')
    },
    put: {
      tags: ['toeic'],
      summary: 'Cập nhật đề luyện nói TOEIC Speaking',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Cập nhật đề luyện nói thành công')
    },
    delete: {
      tags: ['toeic'],
      summary: 'Xóa đề luyện nói TOEIC Speaking',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã xóa đề luyện nói')
    }
  },
  '/toeic/speaking-submissions': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy lịch sử bài nói đã chấm của học viên',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy lịch sử bài nói thành công')
    },
    post: {
      tags: ['toeic'],
      summary: 'Nộp bản ghi âm/transcript luyện nói để AI chấm theo Rubric TOEIC Speaking',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['transcript'],
              properties: {
                promptId: { type: 'integer', example: 1 },
                transcript: { type: 'string', example: 'Two passengers are standing at the departure gate.' },
                durationSeconds: { type: 'integer', example: 30 },
                targetKeywords: { type: 'array', items: { type: 'string' } }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Chấm bài luyện nói thành công')
    }
  },
  '/toeic/adaptive/overview': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy tổng hợp lỗi sai, từ vựng yếu và Mục tiêu hôm nay (Daily Mix)',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy dữ liệu thích ứng thành công')
    }
  },
  '/toeic/adaptive/drills': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy bài tập ôn luyện nhắm vào các lỗi sai gần nhất của học viên',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy bài tập ôn lỗi sai thành công')
    }
  },
  '/toeic/adaptive/generate-drill': {
    post: {
      tags: ['toeic'],
      summary: 'Yêu cầu AI sinh bài tập ôn luyện cá nhân hóa từ nhật ký lỗi sai',
      security: defaultSecurity,
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                count: { type: 'integer', example: 4 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'AI sinh bài tập ôn lỗi sai thành công')
    }
  },
  '/toeic/adaptive/errors/{id}/resolve': {
    patch: {
      tags: ['toeic'],
      summary: 'Đánh dấu đã khắc phục một lỗi sai trong nhật ký cá nhân',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã đánh dấu khắc phục lỗi sai')
    }
  },
  '/toeic/templates': {
    get: {
      tags: ['toeic'],
      summary: 'Lấy danh sách câu hỏi mẫu chuẩn (Layer 1 Reference Templates)',
      security: defaultSecurity,
      parameters: [
        { name: 'skill', in: 'query', schema: { type: 'string' } },
        { name: 'part', in: 'query', schema: { type: 'string' } }
      ],
      responses: createResponses(200, 'Lấy danh sách mẫu chuẩn thành công')
    }
  },
  '/toeic/templates/import': {
    post: {
      tags: ['toeic'],
      summary: 'Nhập hàng loạt câu hỏi mẫu chuẩn từ file .xlsx hoặc .json',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: { file: { type: 'string', format: 'binary' } }
            }
          }
        }
      },
      responses: createResponses(201, 'Nhập câu hỏi mẫu chuẩn thành công')
    }
  },
  '/toeic/templates/{id}/generate-isomorphic': {
    post: {
      tags: ['toeic'],
      summary: 'AI sinh câu hỏi đồng dạng từ mẫu chuẩn và lưu bản nháp chờ duyệt (Layer 2)',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                count: { type: 'integer', example: 3 },
                collectionId: { type: 'integer' },
                vocabularyIds: { type: 'array', items: { type: 'integer' } },
                autoSaveDraft: { type: 'boolean', default: true }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Sinh câu hỏi đồng dạng chờ duyệt thành công')
    }
  },
  '/toeic/dashboard': {
    get: {
      tags: ['toeic'],
      summary: 'Dashboard tiến độ kỹ năng, Daily Mix và bản đồ điểm yếu của học viên',
      security: defaultSecurity,
      responses: createResponses(200, 'Tải dashboard học viên thành công')
    }
  }
};

module.exports = toeicPaths;
