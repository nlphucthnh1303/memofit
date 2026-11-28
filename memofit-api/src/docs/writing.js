const { defaultSecurity, createResponses } = require('./components');

const writingPaths = {
  '/writing-prompts': {
    get: {
      tags: ['writing'],
      summary: 'Lấy danh sách đề bài luyện viết theo TOEIC Part, cấp độ CEFR hoặc bộ từ',
      security: defaultSecurity,
      parameters: [
        { name: 'level', in: 'query', schema: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] } },
        { name: 'toeicPart', in: 'query', schema: { type: 'string', enum: ['WRITING_PART_1', 'WRITING_PART_2', 'WRITING_PART_3'] } },
        { name: 'collectionId', in: 'query', schema: { type: 'integer' } },
        { name: 'stageId', in: 'query', schema: { type: 'integer' } }
      ],
      responses: createResponses(200, 'Lấy danh sách đề bài luyện viết thành công')
    },
    post: {
      tags: ['writing'],
      summary: 'Tạo đề bài luyện viết TOEIC mới (Admin/Moderator)',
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
                toeic_part: { type: 'string', enum: ['WRITING_PART_1', 'WRITING_PART_2', 'WRITING_PART_3'] },
                level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                access_tier: { type: 'string', enum: ['FREE', 'PRO'] },
                prompt_text: { type: 'string' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo đề bài luyện viết thành công')
    }
  },
  '/writing-prompts/{id}': {
    get: {
      tags: ['writing'],
      summary: 'Lấy chi tiết đề bài luyện viết và danh sách từ vựng mục tiêu đi kèm',
      security: defaultSecurity,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }
      ],
      responses: createResponses(200, 'Lấy chi tiết đề bài luyện viết thành công')
    },
    put: {
      tags: ['writing'],
      summary: 'Cập nhật đề bài luyện viết TOEIC',
      security: defaultSecurity,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }
      ],
      responses: createResponses(200, 'Cập nhật đề bài luyện viết thành công')
    },
    delete: {
      tags: ['writing'],
      summary: 'Xóa đề bài luyện viết TOEIC',
      security: defaultSecurity,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }
      ],
      responses: createResponses(200, 'Đã xóa đề bài luyện viết')
    }
  },
  '/writing-submissions': {
    get: {
      tags: ['writing'],
      summary: 'Lấy lịch sử các đoạn văn học viên đã lưu nháp hoặc chấm điểm',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'EVALUATED'] } }
      ],
      responses: createResponses(200, 'Lấy lịch sử bài viết thành công')
    },
    post: {
      tags: ['writing'],
      summary: 'Lưu nháp hoặc gửi đoạn văn cho AI chấm điểm và phân tích chi tiết',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['content'],
              properties: {
                promptId: { type: 'integer', example: 5 },
                title: { type: 'string', example: 'Team Collaboration Under a Tight Deadline' },
                content: { type: 'string', example: 'Effective teamwork helps us collaborate and accomplish goals before the deadline.' },
                targetKeywords: { type: 'array', items: { type: 'string' }, example: ['collaborate', 'accomplish', 'deadline'] },
                mode: { type: 'string', enum: ['DRAFT', 'EVALUATE'], default: 'EVALUATE' },
                studyTimeSeconds: { type: 'integer', example: 180 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Lưu hoặc chấm đoạn văn thành công')
    }
  },
  '/writing-submissions/{id}': {
    get: {
      tags: ['writing'],
      summary: 'Xem chi tiết bài viết và phản hồi AI của học viên',
      security: defaultSecurity,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }
      ],
      responses: createResponses(200, 'Lấy chi tiết bài viết thành công')
    },
    delete: {
      tags: ['writing'],
      summary: 'Xóa bài viết khỏi lịch sử học viên',
      security: defaultSecurity,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }
      ],
      responses: createResponses(200, 'Đã xóa bài viết')
    }
  },
  '/writing-submissions/{id}/evaluate': {
    post: {
      tags: ['writing'],
      summary: 'Chấm điểm lại hoặc hoàn thiện đánh giá AI cho một bản nháp đã lưu',
      security: defaultSecurity,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }
      ],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                content: { type: 'string' },
                targetKeywords: { type: 'array', items: { type: 'string' } },
                studyTimeSeconds: { type: 'integer' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Chấm bài viết thành công')
    }
  }
};

module.exports = writingPaths;
