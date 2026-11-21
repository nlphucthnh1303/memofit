const { defaultSecurity, createResponses } = require('./components');

const quizSessionsPaths = {
  '/quiz-sessions/time-end/{id}': {
    put: {
      tags: ['quiz-sessions'],
      summary: 'Cập nhật thời gian kết thúc của phiên làm bài',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID phiên làm bài'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                ended_at: { type: 'string', format: 'date-time', example: '2026-11-21T09:30:00.000Z' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật thời gian kết thúc thành công')
    }
  },
  '/quiz-sessions': {
    get: {
      tags: ['quiz-sessions'],
      summary: 'Lấy danh sách các phiên làm bài (quản trị)',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số phiên mỗi trang' }
      ],
      responses: createResponses(200, 'Lấy danh sách phiên làm bài thành công')
    },
    post: {
      tags: ['quiz-sessions'],
      summary: 'Khởi tạo phiên làm bài mới',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['mode'],
              properties: {
                mode: { type: 'string', example: 'EXAM' },
                exam_id: { type: 'integer', example: 1 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Khởi tạo phiên làm bài thành công')
    }
  },
  '/quiz-sessions/{id}': {
    get: {
      tags: ['quiz-sessions'],
      summary: 'Lấy chi tiết phiên làm bài theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID phiên làm bài'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết phiên làm bài thành công')
    },
    put: {
      tags: ['quiz-sessions'],
      summary: 'Cập nhật thông tin phiên làm bài theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID phiên làm bài'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                mode: { type: 'string', example: 'PRACTICE' },
                ended_at: { type: 'string', format: 'date-time', example: '2026-11-21T10:00:00.000Z' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật phiên làm bài thành công')
    },
    delete: {
      tags: ['quiz-sessions'],
      summary: 'Xóa phiên làm bài theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID phiên làm bài'
        }
      ],
      responses: createResponses(200, 'Xóa phiên làm bài thành công')
    }
  }
};

module.exports = quizSessionsPaths;
