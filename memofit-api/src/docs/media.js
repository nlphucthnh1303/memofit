const { defaultSecurity, createResponses } = require('./components');

const mediaPaths = {
  '/media/upload': {
    post: {
      tags: ['media'],
      summary: 'Tải lên tệp hình ảnh vào hệ thống',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['image'],
              properties: {
                image: {
                  type: 'string',
                  format: 'binary',
                  description: 'Tệp hình ảnh đính kèm'
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Tải lên hình ảnh thành công')
    }
  },
  '/media/videos': {
    get: {
      tags: ['media'],
      summary: 'Lấy danh sách video học tiếng Anh',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số video mỗi trang' },
        { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Lọc theo thể loại' },
        { name: 'level', in: 'query', schema: { type: 'string' }, description: 'Lọc theo trình độ' },
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Tìm theo tiêu đề' }
      ],
      responses: createResponses(200, 'Lấy danh sách video thành công')
    },
    post: {
      tags: ['media'],
      summary: 'Thêm video học tiếng Anh mới',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'video_url', 'level', 'category'],
              properties: {
                title: { type: 'string', example: 'Daily English Conversation Practice' },
                video_url: { type: 'string', format: 'uri', example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
                level: { type: 'string', example: 'B1' },
                category: { type: 'string', example: 'Conversation' },
                duration_s: { type: 'integer', example: 300 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo video thành công')
    }
  },
  '/media/videos/{id}': {
    get: {
      tags: ['media'],
      summary: 'Lấy chi tiết thông tin video theo ID',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID video'
        }
      ],
      responses: createResponses(200, 'Lấy thông tin video thành công')
    },
    put: {
      tags: ['media'],
      summary: 'Cập nhật thông tin video theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID video'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'Daily English Conversation Practice - Updated' },
                video_url: { type: 'string', format: 'uri', example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
                level: { type: 'string', example: 'B2' },
                category: { type: 'string', example: 'Advanced Conversation' },
                duration_s: { type: 'integer', example: 320 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật video thành công')
    },
    delete: {
      tags: ['media'],
      summary: 'Xóa video theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID video'
        }
      ],
      responses: createResponses(200, 'Xóa video thành công')
    }
  },
  '/media/videos/{id}/subtitles': {
    post: {
      tags: ['media'],
      summary: 'Lưu danh sách phụ đề song ngữ cho video',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID video'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['subtitles'],
              properties: {
                subtitles: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['start_time', 'end_time', 'text_en'],
                    properties: {
                      start_time: { type: 'number', example: 0 },
                      end_time: { type: 'number', example: 5.5 },
                      text_en: { type: 'string', example: 'Welcome to today English lesson.' },
                      text_vi: { type: 'string', example: 'Chào mừng các bạn đến với bài học hôm nay.' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Lưu phụ đề thành công')
    }
  }
};

module.exports = mediaPaths;
