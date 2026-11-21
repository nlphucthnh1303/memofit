const { defaultSecurity, createResponses } = require('./components');

const quizResultsPaths = {
  '/quiz-results': {
    get: {
      tags: ['quiz-results'],
      summary: 'Lấy danh sách kết quả làm bài trắc nghiệm (quản trị)',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số kết quả mỗi trang' }
      ],
      responses: createResponses(200, 'Lấy danh sách kết quả làm bài thành công')
    },
    post: {
      tags: ['quiz-results'],
      summary: 'Lưu kết quả câu trả lời của phiên trắc nghiệm',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['session_id', 'user_answer', 'is_correct', 'response_time_ms'],
              properties: {
                session_id: { type: 'integer', example: 1 },
                question_id: { type: 'integer', example: 5 },
                vocabulary_id: { type: 'integer', example: 2 },
                user_answer: { type: 'string', example: 'bền vững' },
                is_correct: { type: 'boolean', example: true },
                response_time_ms: { type: 'integer', example: 3200 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Lưu kết quả câu trả lời thành công')
    }
  },
  '/quiz-results/{id}': {
    get: {
      tags: ['quiz-results'],
      summary: 'Lấy chi tiết kết quả câu trả lời theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID kết quả làm bài'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết kết quả thành công')
    },
    put: {
      tags: ['quiz-results'],
      summary: 'Cập nhật thông tin kết quả câu trả lời theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID kết quả làm bài'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                user_answer: { type: 'string', example: 'bền vững' },
                is_correct: { type: 'boolean', example: true },
                sm2_score: { type: 'integer', minimum: 0, maximum: 5, example: 5 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật kết quả thành công')
    },
    delete: {
      tags: ['quiz-results'],
      summary: 'Xóa kết quả câu trả lời theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID kết quả làm bài'
        }
      ],
      responses: createResponses(200, 'Xóa kết quả câu trả lời thành công')
    }
  }
};

module.exports = quizResultsPaths;
