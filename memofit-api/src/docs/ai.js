const { defaultSecurity, createResponses } = require('./components');

const aiPaths = {
  '/ai/generate-passage': {
    post: {
      tags: ['ai'],
      summary: 'Yêu cầu AI sinh bài đọc ngữ cảnh theo chủ đề và từ vựng mục tiêu',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['topic', 'targetBand', 'targetWords'],
              properties: {
                topic: { type: 'string', example: 'Bảo vệ môi trường và năng lượng tái tạo' },
                targetBand: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B2' },
                targetWords: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['sustainable', 'ecosystem', 'renewable', 'depletion']
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'AI sinh bài đọc ngữ cảnh thành công')
    }
  },
  '/ai/generate-questions': {
    post: {
      tags: ['ai'],
      summary: 'Yêu cầu AI sinh ngân hàng câu hỏi từ danh sách từ vựng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['vocabularyIds'],
              properties: {
                vocabularyIds: {
                  type: 'array',
                  items: { type: 'integer' },
                  example: [1, 2, 3]
                },
                questionType: {
                  type: 'string',
                  enum: ['MULTIPLE_CHOICE', 'CLOZE_TEST', 'SEE_WORD_TYPE_MEANING'],
                  example: 'MULTIPLE_CHOICE'
                },
                autoSave: { type: 'boolean', example: false },
                stageId: { type: 'integer', example: 1 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'AI sinh câu hỏi thành công')
    }
  },
  '/ai/analyze-error': {
    post: {
      tags: ['ai'],
      summary: 'Yêu cầu AI phân tích lỗi sai ngữ pháp và giải thích chi tiết',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['questionText', 'userAnswer', 'correctAnswer'],
              properties: {
                questionText: { type: 'string', example: 'She ___ to the market yesterday.' },
                userAnswer: { type: 'string', example: 'go' },
                correctAnswer: { type: 'string', example: 'went' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'AI phân tích lỗi sai thành công')
    }
  },
  '/ai/prompt-templates': {
    get: {
      tags: ['ai'],
      summary: 'Lấy danh sách các mẫu prompt Gemini AI',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy mẫu prompt thành công')
    },
    put: {
      tags: ['ai'],
      summary: 'Cập nhật cấu hình mẫu prompt Gemini AI Studio',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['templates'],
              properties: {
                templates: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['id', 'title', 'temperature', 'system_prompt'],
                    properties: {
                      id: { type: 'string', example: 'MULTIPLE_CHOICE' },
                      title: { type: 'string', example: 'Mẫu Prompt Câu Hỏi Trắc Nghiệm' },
                      temperature: { type: 'number', example: 0.7 },
                      system_prompt: { type: 'string', example: 'Bạn là chuyên gia khảo thí tiếng Anh tạo câu hỏi trắc nghiệm chuẩn CEFR.' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật mẫu prompt thành công')
    }
  }
};

module.exports = aiPaths;
