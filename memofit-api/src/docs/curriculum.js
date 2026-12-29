const { defaultSecurity, createResponses } = require('./components');

const curriculumPaths = {
  '/curriculum/reading-passages': {
    get: {
      tags: ['curriculum'],
      summary: 'Lấy danh sách các bài đọc ngữ cảnh',
      security: defaultSecurity,
      parameters: [
        { name: 'includeUnapproved', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'is_approved', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'is_ai_generated', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        { name: 'level', in: 'query', schema: { type: 'string' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
        { name: 'page', in: 'query', schema: { type: 'integer', example: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', example: 20 } }
      ],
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
                audio_url: { type: 'string', nullable: true, example: 'https://example.com/passage_audio.mp3' },
                passage_type: { type: 'string', enum: ['SINGLE', 'DOUBLE', 'TRIPLE'], example: 'SINGLE' },
                is_ai_generated: { type: 'boolean', example: true },
                is_approved: { type: 'boolean', example: false }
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
                level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B2' },
                audio_url: { type: 'string', nullable: true, example: 'https://example.com/passage_audio.mp3' },
                passage_type: { type: 'string', enum: ['SINGLE', 'DOUBLE', 'TRIPLE'], example: 'SINGLE' },
                is_ai_generated: { type: 'boolean', example: true },
                is_approved: { type: 'boolean', example: true }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật bài đọc thành công')
    },
    delete: {
      tags: ['curriculum'],
      summary: 'Xóa mềm bài đọc ngữ cảnh theo ID',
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
      responses: createResponses(200, 'Xóa bài đọc thành công')
    }
  }
};

module.exports = curriculumPaths;
