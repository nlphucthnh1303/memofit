const { defaultSecurity, createResponses } = require('./components');

const examQuestionsPaths = {
  '/exam-questions/multiple': {
    post: {
      tags: ['exam-questions'],
      summary: 'Thêm nhiều câu hỏi vào đề thi cùng lúc',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'array',
              items: {
                type: 'object',
                required: ['exam_id', 'question_id'],
                properties: {
                  exam_id: { type: 'integer', example: 1 },
                  question_id: { type: 'integer', example: 10 },
                  order_index: { type: 'integer', example: 1 }
                }
              }
            }
          }
        }
      },
      responses: {
        ...createResponses(201, 'Thêm câu hỏi vào đề thi thành công'),
        400: {
          description: 'Dữ liệu yêu cầu không hợp lệ hoặc câu hỏi chưa được duyệt',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorEnvelope'
              }
            }
          }
        },
        409: {
          description: 'Câu hỏi đã tồn tại trong đề thi',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorEnvelope'
              }
            }
          }
        }
      }
    }
  },
  '/exam-questions': {
    get: {
      tags: ['exam-questions'],
      summary: 'Lấy danh sách các liên kết câu hỏi trong đề thi',
      security: defaultSecurity,
      parameters: [
        { name: 'exam_id', in: 'query', schema: { type: 'integer' }, description: 'Lọc theo ID đề thi' }
      ],
      responses: createResponses(200, 'Lấy danh sách câu hỏi đề thi thành công')
    },
    post: {
      tags: ['exam-questions'],
      summary: 'Thêm một câu hỏi vào đề thi',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['exam_id', 'question_id'],
              properties: {
                exam_id: { type: 'integer', example: 1 },
                question_id: { type: 'integer', example: 10 },
                order_index: { type: 'integer', example: 1 }
              }
            }
          }
        }
      },
      responses: {
        ...createResponses(201, 'Thêm câu hỏi vào đề thi thành công'),
        400: {
          description: 'Dữ liệu yêu cầu không hợp lệ hoặc câu hỏi chưa được duyệt',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorEnvelope'
              }
            }
          }
        },
        409: {
          description: 'Câu hỏi đã tồn tại trong đề thi',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorEnvelope'
              }
            }
          }
        }
      }
    }
  },
  '/exam-questions/{id}': {
    get: {
      tags: ['exam-questions'],
      summary: 'Lấy chi tiết liên kết câu hỏi đề thi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID liên kết câu hỏi'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết liên kết thành công')
    },
    put: {
      tags: ['exam-questions'],
      summary: 'Cập nhật thứ tự câu hỏi trong đề thi',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID liên kết câu hỏi'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                order_index: { type: 'integer', example: 3 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật thứ tự câu hỏi thành công')
    },
    delete: {
      tags: ['exam-questions'],
      summary: 'Xóa câu hỏi khỏi đề thi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID liên kết câu hỏi'
        }
      ],
      responses: createResponses(200, 'Xóa câu hỏi khỏi đề thi thành công')
    }
  }
};

module.exports = examQuestionsPaths;
