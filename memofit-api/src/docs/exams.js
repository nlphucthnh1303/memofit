const { defaultSecurity, createResponses } = require('./components');

const examsPaths = {
  '/exams/{id}/submit': {
    post: {
      tags: ['exams'],
      summary: 'Nộp bài thi kiểm tra năng lực',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bài thi'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['answers'],
              properties: {
                answers: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['question_id', 'user_answer'],
                    properties: {
                      question_id: { type: 'integer', example: 10 },
                      user_answer: { type: 'string', example: 'sustainable' }
                    }
                  }
                },
                time_spent_seconds: { type: 'integer', example: 320 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Nộp bài thi thành công')
    }
  },
  '/exams/{id}/sessions/{sessionId}': {
    get: {
      tags: ['exams'],
      summary: 'Lấy chi tiết kết quả và đáp án một lần làm đề thi',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bài thi'
        },
        {
          name: 'sessionId',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 12 },
          description: 'ID phiên làm bài'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết kết quả bài thi thành công')
    }
  },
  '/exams': {
    get: {
      tags: ['exams'],
      summary: 'Lấy danh sách các bài thi kiểm tra năng lực',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 }, description: 'Số lượng bài thi mỗi trang' },
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Tìm theo tiêu đề đề thi' },
        { name: 'exam_type', in: 'query', schema: { type: 'string', enum: ['PART_PRACTICE', 'FULL_MOCK'] } },
        { name: 'skill', in: 'query', schema: { type: 'string' } },
        { name: 'toeic_part', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['DRAFT', 'PUBLISHED'] } },
        { name: 'access_tier', in: 'query', schema: { type: 'string', enum: ['FREE', 'PRO'] } }
      ],
      responses: createResponses(200, 'Lấy danh sách bài thi thành công')
    },
    post: {
      tags: ['exams'],
      summary: 'Tạo bài thi mới',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'total_questions', 'time_limit_minutes'],
              properties: {
                title: { type: 'string', example: 'Bài kiểm tra năng lực B1 - Đề số 1' },
                description: { type: 'string', example: 'Đánh giá kỹ năng từ vựng và đọc hiểu trình độ B1' },
                exam_type: { type: 'string', enum: ['PART_PRACTICE', 'FULL_MOCK'] },
                skill: { type: 'string', enum: ['LISTENING', 'READING', 'SPEAKING', 'WRITING'] },
                toeic_part: { type: 'string', example: 'PART_7' },
                status: { type: 'string', enum: ['DRAFT', 'PUBLISHED'] },
                access_tier: { type: 'string', enum: ['FREE', 'PRO'] },
                total_questions: { type: 'integer', example: 40 },
                time_limit_minutes: { type: 'integer', example: 60 },
                duration_minutes: { type: 'integer', example: 60 },
                passing_score: { type: 'integer', example: 70 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo bài thi thành công')
    }
  },
  '/exams/{id}': {
    get: {
      tags: ['exams'],
      summary: 'Lấy thông tin chi tiết bài thi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bài thi'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết bài thi thành công')
    },
    put: {
      tags: ['exams'],
      summary: 'Cập nhật thông tin bài thi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bài thi'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'Bài kiểm tra năng lực B1 - Cập nhật' },
                description: { type: 'string', example: 'Mô tả bài thi sau cập nhật' },
                total_questions: { type: 'integer', example: 45 },
                time_limit_minutes: { type: 'integer', example: 50 },
                passing_score: { type: 'integer', example: 75 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật bài thi thành công')
    },
    delete: {
      tags: ['exams'],
      summary: 'Xóa bài thi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bài thi'
        }
      ],
      responses: createResponses(200, 'Xóa bài thi thành công')
    }
  }
};

module.exports = examsPaths;
