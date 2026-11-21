const { defaultSecurity, createResponses } = require('./components');

const userVocabularyProgressPaths = {
  '/user-vocabulary-progress/due': {
    get: {
      tags: ['user-vocabulary-progress'],
      summary: 'Lấy danh sách từ vựng đến hạn ôn tập hôm nay',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách từ vựng đến hạn thành công')
    }
  },
  '/user-vocabulary-progress/review': {
    post: {
      tags: ['user-vocabulary-progress'],
      summary: 'Ghi nhận kết quả ôn tập từ vựng theo thuật toán SM-2',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['vocabulary_id', 'rating'],
              properties: {
                vocabulary_id: { type: 'integer', example: 1 },
                rating: { type: 'integer', minimum: 0, maximum: 5, example: 4 },
                study_time_seconds: { type: 'integer', example: 15 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Ghi nhận ôn tập thành công')
    }
  },
  '/user-vocabulary-progress': {
    post: {
      tags: ['user-vocabulary-progress'],
      summary: 'Khởi tạo tiến độ học từ vựng cho người dùng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['user_id', 'vocabulary_id'],
              properties: {
                user_id: { type: 'integer', example: 2 },
                vocabulary_id: { type: 'integer', example: 1 },
                repetitions: { type: 'integer', example: 0 },
                interval_days: { type: 'integer', example: 1 },
                ease_factor: { type: 'number', example: 2.5 },
                status: { type: 'string', enum: ['learning', 'mastered', 'warning', 'expired'], example: 'learning' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Khởi tạo tiến độ từ vựng thành công')
    }
  },
  '/user-vocabulary-progress/{id}': {
    get: {
      tags: ['user-vocabulary-progress'],
      summary: 'Lấy chi tiết tiến độ từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID tiến độ từ vựng'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết tiến độ thành công')
    },
    put: {
      tags: ['user-vocabulary-progress'],
      summary: 'Cập nhật tiến độ từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID tiến độ từ vựng'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                repetitions: { type: 'integer', example: 3 },
                interval_days: { type: 'integer', example: 6 },
                ease_factor: { type: 'number', example: 2.6 },
                status: { type: 'string', enum: ['learning', 'mastered', 'warning', 'expired'], example: 'mastered' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật tiến độ thành công')
    },
    delete: {
      tags: ['user-vocabulary-progress'],
      summary: 'Xóa tiến độ từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID tiến độ từ vựng'
        }
      ],
      responses: createResponses(200, 'Xóa tiến độ thành công')
    }
  }
};

module.exports = userVocabularyProgressPaths;
