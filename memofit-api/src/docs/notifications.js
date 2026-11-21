const { defaultSecurity, createResponses } = require('./components');

const notificationsPaths = {
  '/notifications/due-reviews': {
    get: {
      tags: ['notifications'],
      summary: 'Lấy thông báo số lượng từ vựng cần ôn tập đến hạn',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy thông báo ôn tập thành công')
    }
  }
};

module.exports = notificationsPaths;
