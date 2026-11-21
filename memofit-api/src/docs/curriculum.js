const { defaultSecurity, createResponses } = require('./components');

const curriculumPaths = {
  '/curriculum/paths': {
    get: {
      tags: ['curriculum'],
      summary: 'Lấy danh sách các lộ trình học tập',
      parameters: [
        { name: 'target_band', in: 'query', schema: { type: 'string' }, description: 'Lọc theo trình độ mục tiêu' }
      ],
      responses: createResponses(200, 'Lấy danh sách lộ trình thành công')
    },
    post: {
      tags: ['curriculum'],
      summary: 'Tạo mới lộ trình học tập',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'target_band'],
              properties: {
                title: { type: 'string', example: 'Lộ trình Tiếng Anh Giao Tiếp B1' },
                target_band: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B1' },
                order_index: { type: 'integer', example: 1 },
                description: { type: 'string', example: 'Khóa học từ nền tảng đạt chuẩn B1 CEFR' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo lộ trình thành công')
    }
  },
  '/curriculum/paths/{id}': {
    get: {
      tags: ['curriculum'],
      summary: 'Lấy chi tiết lộ trình học tập theo ID',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID lộ trình'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết lộ trình thành công')
    },
    put: {
      tags: ['curriculum'],
      summary: 'Cập nhật lộ trình học tập theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID lộ trình'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'Lộ trình Tiếng Anh Giao Tiếp B1 - Nâng Cấp' },
                target_band: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B1' },
                order_index: { type: 'integer', example: 2 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật lộ trình thành công')
    },
    delete: {
      tags: ['curriculum'],
      summary: 'Xóa lộ trình học tập theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID lộ trình'
        }
      ],
      responses: createResponses(200, 'Xóa lộ trình thành công')
    }
  },
  '/curriculum/stages/{id}': {
    get: {
      tags: ['curriculum'],
      summary: 'Lấy chi tiết chặng học theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID chặng học'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết chặng học thành công')
    },
    put: {
      tags: ['curriculum'],
      summary: 'Cập nhật thông tin chặng học theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID chặng học'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'Chặng 1: Giới thiệu bản thân và bạn bè' },
                order_index: { type: 'integer', example: 1 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật chặng học thành công')
    },
    delete: {
      tags: ['curriculum'],
      summary: 'Xóa chặng học theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID chặng học'
        }
      ],
      responses: createResponses(200, 'Xóa chặng học thành công')
    }
  },
  '/curriculum/stages/{id}/session/start': {
    post: {
      tags: ['curriculum'],
      summary: 'Bắt đầu phiên học cho chặng học',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID chặng học'
        }
      ],
      responses: createResponses(200, 'Bắt đầu phiên học thành công')
    }
  },
  '/curriculum/stages/{id}/session/complete': {
    post: {
      tags: ['curriculum'],
      summary: 'Hoàn thành phiên học của chặng học',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID chặng học'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['score'],
              properties: {
                score: { type: 'number', minimum: 0, maximum: 100, example: 85 },
                studyTimeSeconds: { type: 'integer', example: 600 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Hoàn thành phiên học thành công')
    }
  },
  '/curriculum/stages': {
    post: {
      tags: ['curriculum'],
      summary: 'Tạo mới chặng học trong lộ trình',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['path_id', 'title'],
              properties: {
                path_id: { type: 'integer', example: 1 },
                title: { type: 'string', example: 'Chặng 1: Giới thiệu bản thân và gia đình' },
                order_index: { type: 'integer', example: 1 },
                collection_id: { type: 'integer', example: 2 },
                passage_id: { type: 'integer', example: 3 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo chặng học thành công')
    }
  },
  '/curriculum/reading-passages': {
    get: {
      tags: ['curriculum'],
      summary: 'Lấy danh sách các bài đọc ngữ cảnh',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách bài đọc thành công')
    },
    post: {
      tags: ['curriculum'],
      summary: 'Tạo mới bài đọc ngữ cảnh',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'content'],
              properties: {
                title: { type: 'string', example: 'The Impact of Climate Change' },
                content: { type: 'string', example: 'Climate change is leading to weather extremes worldwide...' },
                level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B2' },
                audio_url: { type: 'string', format: 'uri', example: 'https://example.com/passage_audio.mp3' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo bài đọc thành công')
    }
  },
  '/curriculum/reading-passages/{id}': {
    put: {
      tags: ['curriculum'],
      summary: 'Cập nhật bài đọc ngữ cảnh theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bài đọc'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'The Global Impact of Climate Change' },
                content: { type: 'string', example: 'Updated passage content discussing environmental solutions...' },
                level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B2' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật bài đọc thành công')
    }
  }
};

module.exports = curriculumPaths;
