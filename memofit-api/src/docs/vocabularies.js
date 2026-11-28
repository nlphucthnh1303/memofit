const { defaultSecurity, createResponses } = require('./components');

const vocabulariesPaths = {
  '/vocabularies/personal-save': {
    post: {
      tags: ['vocabularies'],
      summary: 'Lưu từ vựng gợi ý từ bài viết vào sổ tay cá nhân và hàng đợi SM-2',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['word', 'meaning'],
              properties: {
                word: { type: 'string', example: 'resilience' },
                meaning: { type: 'string', example: 'khả năng phục hồi' },
                pos: { type: 'string', example: 'noun' },
                ipa: { type: 'string', example: '/rɪˈzɪl.jəns/' },
                exampleSentence: { type: 'string', example: 'Organizational resilience helps teams adapt.' },
                personalNote: { type: 'string', example: 'Lưu từ bài viết B2' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Lưu từ vựng vào sổ tay và SM-2 thành công')
    }
  },
  '/vocabularies/saved': {
    get: {
      tags: ['vocabularies'],
      summary: 'Lấy danh sách từ vựng đã lưu trong sổ tay',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách từ vựng đã lưu thành công')
    },
    post: {
      tags: ['vocabularies'],
      summary: 'Lưu từ vựng vào sổ tay cá nhân',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['vocabularyId'],
              properties: {
                vocabularyId: { type: 'integer', example: 1 },
                personalNote: { type: 'string', example: 'Chú ý đi cùng giới từ to' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Lưu từ vựng thành công')
    }
  },
  '/vocabularies/saved/{vocabId}': {
    put: {
      tags: ['vocabularies'],
      summary: 'Cập nhật ghi chú cá nhân cho từ vựng đã lưu',
      security: defaultSecurity,
      parameters: [
        {
          name: 'vocabId',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID từ vựng đã lưu'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                personalNote: { type: 'string', example: 'Ghi chú cập nhật ví dụ ngữ cảnh mới' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật ghi chú thành công')
    },
    delete: {
      tags: ['vocabularies'],
      summary: 'Xóa từ vựng khỏi sổ tay cá nhân',
      security: defaultSecurity,
      parameters: [
        {
          name: 'vocabId',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID từ vựng cần xóa khỏi sổ tay'
        }
      ],
      responses: createResponses(200, 'Xóa từ vựng khỏi sổ tay thành công')
    }
  },
  '/vocabularies/detail/collection/{collection_id}': {
    get: {
      tags: ['vocabularies'],
      summary: 'Lấy chi tiết danh sách từ vựng theo ID bộ sưu tập',
      security: defaultSecurity,
      parameters: [
        {
          name: 'collection_id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bộ sưu tập'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết danh sách từ vựng thành công')
    }
  },
  '/vocabularies/detail/{vocabulary_id}': {
    get: {
      tags: ['vocabularies'],
      summary: 'Lấy thông tin chi tiết đầy đủ của một từ vựng',
      security: defaultSecurity,
      parameters: [
        {
          name: 'vocabulary_id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID từ vựng'
        }
      ],
      responses: createResponses(200, 'Lấy thông tin từ vựng thành công')
    }
  },
  '/vocabularies/search/{keyword}/{limit}': {
    get: {
      tags: ['vocabularies'],
      summary: 'Tìm kiếm từ vựng theo từ khóa và giới hạn số lượng',
      security: defaultSecurity,
      parameters: [
        {
          name: 'keyword',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'sustain' },
          description: 'Từ khóa tìm kiếm'
        },
        {
          name: 'limit',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 10 },
          description: 'Số lượng kết quả tối đa'
        }
      ],
      responses: createResponses(200, 'Tìm kiếm từ vựng thành công')
    }
  },
  '/vocabularies/import/template': {
    get: {
      tags: ['vocabularies'],
      summary: 'Tải tệp mẫu Excel nhập từ vựng hàng loạt',
      security: defaultSecurity,
      responses: createResponses(200, 'Tải tệp mẫu thành công')
    }
  },
  '/vocabularies/import/preview': {
    post: {
      tags: ['vocabularies'],
      summary: 'Xem trước và kiểm tra tính hợp lệ dữ liệu tệp Excel',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: {
                file: {
                  type: 'string',
                  format: 'binary',
                  description: 'Tệp bảng tính Excel (.xlsx)'
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Phân tích tệp mẫu thành công')
    }
  },
  '/vocabularies/import/confirm': {
    post: {
      tags: ['vocabularies'],
      summary: 'Xác nhận nhập từ vựng hàng loạt vào cơ sở dữ liệu',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['collection_id', 'user_id', 'vocabularies'],
              properties: {
                collection_id: { type: 'integer', example: 1 },
                user_id: { type: 'integer', example: 2 },
                vocabularies: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['word', 'meaning'],
                    properties: {
                      word: { type: 'string', example: 'sustainable' },
                      meaning: { type: 'string', example: 'bền vững' },
                      pos: { type: 'string', example: 'adjective' },
                      ipa: { type: 'string', example: '/səˈsteɪnəbl/' },
                      example_sentence: { type: 'string', example: 'We need sustainable practices.' },
                      example_meaning: { type: 'string', example: 'Chúng ta cần các thực hành bền vững.' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Nhập từ vựng hàng loạt thành công')
    }
  },
  '/vocabularies/collection/{id}': {
    get: {
      tags: ['vocabularies'],
      summary: 'Lấy danh sách từ vựng thuộc bộ sưu tập',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bộ sưu tập'
        }
      ],
      responses: createResponses(200, 'Lấy danh sách từ vựng thành công')
    }
  },
  '/vocabularies': {
    get: {
      tags: ['vocabularies'],
      summary: 'Lấy danh sách tất cả từ vựng',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số mục mỗi trang' },
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Tìm theo từ hoặc nghĩa' }
      ],
      responses: createResponses(200, 'Lấy danh sách từ vựng thành công')
    },
    post: {
      tags: ['vocabularies'],
      summary: 'Thêm mới từ vựng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['collection_id', 'word', 'meaning'],
              properties: {
                collection_id: { type: 'integer', example: 1 },
                word: { type: 'string', example: 'resilience' },
                meaning: { type: 'string', example: 'khả năng phục hồi' },
                pos: { type: 'string', example: 'noun' },
                ipa: { type: 'string', example: '/rɪˈzɪliəns/' },
                audio_url: { type: 'string', format: 'uri', example: 'https://example.com/resilience.mp3' },
                example_sentence: { type: 'string', example: 'Courage and resilience are essential.' },
                example_meaning: { type: 'string', example: 'Lòng can đảm và sự kiên cường là cần thiết.' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo từ vựng thành công')
    }
  },
  '/vocabularies/{id}': {
    get: {
      tags: ['vocabularies'],
      summary: 'Lấy thông tin từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID từ vựng'
        }
      ],
      responses: createResponses(200, 'Lấy thông tin từ vựng thành công')
    },
    put: {
      tags: ['vocabularies'],
      summary: 'Cập nhật từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID từ vựng'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                word: { type: 'string', example: 'resilience' },
                meaning: { type: 'string', example: 'khả năng phục hồi, kiên cường' },
                pos: { type: 'string', example: 'noun' },
                ipa: { type: 'string', example: '/rɪˈzɪliəns/' },
                example_sentence: { type: 'string', example: 'Economic resilience is vital.' },
                example_meaning: { type: 'string', example: 'Khả năng phục hồi kinh tế là cốt lõi.' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật từ vựng thành công')
    },
    delete: {
      tags: ['vocabularies'],
      summary: 'Xóa từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID từ vựng'
        }
      ],
      responses: createResponses(200, 'Xóa từ vựng thành công')
    }
  }
};

module.exports = vocabulariesPaths;
