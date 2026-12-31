const { defaultSecurity, createResponses } = require('./components');

const referenceDataPaths = {
  '/reference-data/{name}': {
    get: {
      tags: ['reference-data'],
      summary: 'Lấy dữ liệu tham chiếu cấu hình cho giao diện quản trị',
      security: defaultSecurity,
      parameters: [
        {
          name: 'name',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            enum: ['business-reference', 'catalog-options', 'content-options'],
            example: 'content-options'
          },
          description: 'Tên bộ dữ liệu tham chiếu'
        }
      ],
      responses: createResponses(200, 'Lấy dữ liệu tham chiếu thành công')
    }
  }
};

module.exports = referenceDataPaths;
