const { defaultSecurity, createResponses } = require('./components');

const dashboardPaths = {
  '/dashboard/overview': {
    get: {
      tags: ['dashboard'],
      summary: 'Lấy dữ liệu tổng quan bảng điều khiển quản trị',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy tổng quan bảng điều khiển thành công')
    }
  }
};

module.exports = dashboardPaths;
