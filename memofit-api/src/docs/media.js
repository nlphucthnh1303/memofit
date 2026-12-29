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
  '/media/tts': {
    post: {
      tags: ['media'],
      summary: 'Tổng hợp giọng đọc tiếng Anh (Edge TTS)',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['text'],
              properties: {
                text: { type: 'string', example: 'Please confirm the schedule before Friday.' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Tạo âm thanh thành công')
    }
  }
};

module.exports = mediaPaths;
