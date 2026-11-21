const { defaultSecurity, createResponses } = require('./components');

const questionsPaths = {
  '/questions/multiple': {
    post: {
      tags: ['questions'],
      summary: 'Tạo nhiều câu hỏi trắc nghiệm cùng lúc',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'array',
              items: {
                type: 'object',
                required: ['question_type', 'question_text', 'correct_answer'],
                properties: {
                  question_type: {
                    type: 'string',
                    enum: ['LISTEN_TYPE_MEANING', 'LISTEN_TYPE_WORD', 'SEE_WORD_TYPE_MEANING', 'SEE_MEANING_TYPE_WORD', 'CLOZE_TEST', 'MULTIPLE_CHOICE'],
                    example: 'MULTIPLE_CHOICE'
                  },
                  question_text: { type: 'string', example: 'Choose the correct meaning of sustainable' },
                  correct_answer: { type: 'string', example: 'bền vững' },
                  options: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['bền vững', 'nguy hiểm', 'nhanh chóng', 'tạm thời']
                  },
                  explanation: { type: 'string', example: 'Sustainable có nghĩa là có thể duy trì lâu dài.' },
                  is_approved: { type: 'boolean', example: true }
                }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo nhiều câu hỏi thành công')
    }
  },
  '/questions/generate-ai': {
    post: {
      tags: ['questions'],
      summary: 'Sinh câu hỏi tự động bằng AI từ danh sách từ vựng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['vocabulary_list'],
              properties: {
                vocabulary_list: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['id', 'word', 'meaning'],
                    properties: {
                      id: { type: 'integer', example: 1 },
                      word: { type: 'string', example: 'resilience' },
                      meaning: { type: 'string', example: 'khả năng phục hồi' }
                    }
                  }
                },
                config: {
                  type: 'object',
                  properties: {
                    question_types: { type: 'string', example: 'MULTIPLE_CHOICE' }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Sinh câu hỏi bằng AI thành công')
    }
  },
  '/questions/generate-static': {
    post: {
      tags: ['questions'],
      summary: 'Sinh câu hỏi cố định từ danh sách từ vựng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['vocabulary_list'],
              properties: {
                vocabulary_list: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['id', 'word', 'meaning'],
                    properties: {
                      id: { type: 'integer', example: 1 },
                      word: { type: 'string', example: 'resilience' },
                      meaning: { type: 'string', example: 'khả năng phục hồi' }
                    }
                  }
                },
                config: {
                  type: 'object',
                  properties: {
                    question_types: { type: 'string', example: 'SEE_WORD_TYPE_MEANING' }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Sinh câu hỏi cố định thành công')
    }
  },
  '/questions/{id}/moderate': {
    put: {
      tags: ['questions'],
      summary: 'Kiểm duyệt hoặc từ chối câu hỏi trong ngân hàng',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID câu hỏi'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                is_approved: { type: 'boolean', example: true },
                question_text: { type: 'string', example: 'What is the correct meaning of resilience?' },
                correct_answer: { type: 'string', example: 'khả năng phục hồi' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Kiểm duyệt câu hỏi thành công')
    }
  },
  '/questions/quizs/{exam_id}/{session_id}': {
    get: {
      tags: ['questions'],
      summary: 'Lấy danh sách câu hỏi làm bài cho phiên thi cụ thể',
      security: defaultSecurity,
      parameters: [
        {
          name: 'exam_id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID đề thi'
        },
        {
          name: 'session_id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 10 },
          description: 'ID phiên làm bài'
        }
      ],
      responses: createResponses(200, 'Lấy danh sách câu hỏi phiên thi thành công')
    }
  },
  '/questions': {
    get: {
      tags: ['questions'],
      summary: 'Lấy danh sách câu hỏi trong ngân hàng câu hỏi',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số câu hỏi mỗi trang' },
        { name: 'is_approved', in: 'query', schema: { type: 'boolean' }, description: 'Lọc câu hỏi đã duyệt' }
      ],
      responses: createResponses(200, 'Lấy danh sách câu hỏi thành công')
    },
    post: {
      tags: ['questions'],
      summary: 'Tạo câu hỏi mới vào ngân hàng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['question_type', 'question_text', 'correct_answer'],
              properties: {
                vocabulary_id: { type: 'integer', example: 1 },
                stage_id: { type: 'integer', example: 2 },
                question_type: {
                  type: 'string',
                  enum: ['LISTEN_TYPE_MEANING', 'LISTEN_TYPE_WORD', 'SEE_WORD_TYPE_MEANING', 'SEE_MEANING_TYPE_WORD', 'CLOZE_TEST', 'MULTIPLE_CHOICE'],
                  example: 'MULTIPLE_CHOICE'
                },
                question_text: { type: 'string', example: 'What is the primary meaning of resilience?' },
                correct_answer: { type: 'string', example: 'khả năng phục hồi' },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['khả năng phục hồi', 'sự thất bại', 'sự suy giảm', 'sự nhượng bộ']
                },
                explanation: { type: 'string', example: 'Resilience là danh từ thể hiện khả năng phục hồi.' },
                is_approved: { type: 'boolean', example: false }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo câu hỏi thành công')
    }
  },
  '/questions/{id}': {
    get: {
      tags: ['questions'],
      summary: 'Lấy chi tiết thông tin câu hỏi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID câu hỏi'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết câu hỏi thành công')
    },
    put: {
      tags: ['questions'],
      summary: 'Cập nhật thông tin câu hỏi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID câu hỏi'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                question_text: { type: 'string', example: 'What is the updated meaning of resilience?' },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['khả năng phục hồi', 'sự yếu đuối', 'sự thất vọng', 'sự hoang mang']
                },
                explanation: { type: 'string', example: 'Giải thích chi tiết hơn cho câu hỏi.' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật câu hỏi thành công')
    },
    delete: {
      tags: ['questions'],
      summary: 'Xóa câu hỏi theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID câu hỏi'
        }
      ],
      responses: createResponses(200, 'Xóa câu hỏi thành công')
    }
  }
};

module.exports = questionsPaths;
