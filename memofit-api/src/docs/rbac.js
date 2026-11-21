const { defaultSecurity, createResponses } = require('./components');

const rbacPaths = {
  '/rbac/roles': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy danh sách các vai trò trong hệ thống',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách vai trò thành công')
    },
    post: {
      tags: ['rbac'],
      summary: 'Tạo vai trò mới trong hệ thống',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['role_code', 'name'],
              properties: {
                role_code: { type: 'string', example: 'CONTENT_CREATOR' },
                name: { type: 'string', example: 'Nhân viên biên soạn nội dung' },
                description: { type: 'string', example: 'Quyền tạo và chỉnh sửa bài học, câu hỏi' },
                is_system: { type: 'boolean', example: false }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo vai trò mới thành công')
    }
  },
  '/rbac/roles/{id}': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy chi tiết vai trò theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID của vai trò'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết vai trò thành công')
    }
  },
  '/rbac/roles/{id}/permissions': {
    put: {
      tags: ['rbac'],
      summary: 'Cập nhật danh sách quyền hạn cho vai trò',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID của vai trò'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['permissions'],
              properties: {
                permissions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['module', 'action'],
                    properties: {
                      module: { type: 'string', example: 'VOCABULARY' },
                      action: { type: 'string', example: 'CREATE' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật quyền hạn vai trò thành công')
    }
  },
  '/admin/roles': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy danh sách vai trò quản trị',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách vai trò thành công')
    },
    post: {
      tags: ['rbac'],
      summary: 'Tạo vai trò quản trị mới',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['role_code', 'name'],
              properties: {
                role_code: { type: 'string', example: 'EDITOR' },
                name: { type: 'string', example: 'Biên tập viên' },
                description: { type: 'string', example: 'Quyền duyệt nội dung câu hỏi' },
                is_system: { type: 'boolean', example: false }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo vai trò quản trị thành công')
    }
  },
  '/admin/roles/{id}': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy chi tiết vai trò quản trị theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID của vai trò'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết vai trò thành công')
    }
  },
  '/admin/roles/{id}/permissions': {
    put: {
      tags: ['rbac'],
      summary: 'Cập nhật quyền hạn vai trò quản trị',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID của vai trò'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['permissions'],
              properties: {
                permissions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['module', 'action'],
                    properties: {
                      module: { type: 'string', example: 'QUESTION' },
                      action: { type: 'string', example: 'APPROVE' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật quyền hạn thành công')
    }
  }
};

module.exports = rbacPaths;
