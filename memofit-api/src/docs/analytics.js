const { defaultSecurity, createResponses } = require('./components');

const analyticsPaths = {
  '/analytics/streak': {
    get: {
      tags: ['analytics'],
      summary: 'Lấy thông tin chuỗi ngày học liên tục (streak) của người dùng',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy thông tin streak thành công')
    }
  },
  '/analytics/heatmap': {
    get: {
      tags: ['analytics'],
      summary: 'Lấy biểu đồ nhiệt hoạt động học tập theo ngày trong năm',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy biểu đồ nhiệt thành công')
    }
  },
  '/analytics/record': {
    post: {
      tags: ['analytics'],
      summary: 'Ghi nhận dữ liệu hoạt động học tập cá nhân',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                wordsLearned: { type: 'integer', example: 10 },
                studyTimeSeconds: { type: 'integer', example: 900 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Ghi nhận hoạt động thành công')
    }
  },
  '/analytics/executive': {
    get: {
      tags: ['analytics'],
      summary: 'Lấy báo cáo phân tích tổng quan cho ban điều hành (quản trị)',
      description: 'Lấy số liệu tổng quan điều hành gồm số lượng học viên (USER, PRO_USER), số học viên đang hoạt động, từ vựng, bài thi, gói dịch vụ và doanh thu',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy báo cáo điều hành thành công')
    }
  },
  '/analytics/executive-series': {
    get: {
      tags: ['analytics'],
      summary: 'Lấy chuỗi thời gian tăng trưởng học viên và doanh thu cho báo cáo điều hành',
      security: defaultSecurity,
      parameters: [{ name: 'days', in: 'query', schema: { type: 'integer', default: 7 } }],
      responses: createResponses(200, 'Lấy chuỗi dữ liệu điều hành thành công')
    }
  }
};

module.exports = analyticsPaths;
