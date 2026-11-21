const { defaultSecurity, createResponses } = require('./components');

const systemConfigurationsPaths = {
  '/system-configurations': {
    get: {
      tags: ['system-configurations'],
      summary: 'Lấy danh sách cấu hình hệ thống',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách cấu hình thành công')
    }
  },
  '/system-configurations/{configKey}': {
    get: {
      tags: ['system-configurations'],
      summary: 'Lấy chi tiết cấu hình hệ thống theo khóa',
      security: defaultSecurity,
      parameters: [
        {
          name: 'configKey',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'APP_NAME' },
          description: 'Khóa cấu hình hệ thống'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết cấu hình thành công')
    },
    put: {
      tags: ['system-configurations'],
      summary: 'Cập nhật giá trị cấu hình hệ thống',
      security: defaultSecurity,
      parameters: [
        {
          name: 'configKey',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'APP_NAME' },
          description: 'Khóa cấu hình hệ thống'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['config_value'],
              properties: {
                config_value: { type: 'string', example: 'Memofit Premium' },
                data_type: { type: 'string', enum: ['STRING', 'NUMBER', 'BOOLEAN', 'JSON'], example: 'STRING' },
                description: { type: 'string', example: 'Tên hiển thị ứng dụng' },
                is_public: { type: 'boolean', example: true }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật cấu hình thành công')
    },
    delete: {
      tags: ['system-configurations'],
      summary: 'Xóa cấu hình hệ thống theo khóa',
      security: defaultSecurity,
      parameters: [
        {
          name: 'configKey',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'APP_NAME' },
          description: 'Khóa cấu hình hệ thống'
        }
      ],
      responses: createResponses(200, 'Xóa cấu hình thành công')
    }
  }
};

module.exports = systemConfigurationsPaths;
