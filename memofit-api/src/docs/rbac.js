const { defaultSecurity, createResponses } = require('./components');

const rbacPaths = {
  '/rbac/my-permissions': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy danh sách quyền của tài khoản quản trị đang đăng nhập',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách quyền thành công')
    }
  },
  '/rbac/catalog': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy danh mục phân hệ và hành động phân quyền',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh mục phân quyền thành công')
    }
  },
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
    },
    put: {
      tags: ['rbac'],
      summary: 'Cập nhật tên hoặc mô tả vai trò tùy chỉnh',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID của vai trò'
        }
      ],
      responses: createResponses(200, 'Cập nhật vai trò thành công')
    },
    delete: {
      tags: ['rbac'],
      summary: 'Xóa vai trò tùy chỉnh',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID của vai trò'
        }
      ],
      responses: createResponses(200, 'Xóa vai trò thành công')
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
  '/rbac/plan-entitlements/{planCode}': {
    put: {
      tags: ['rbac'],
      summary: 'Cập nhật cấu hình menu và hạn mức AI theo gói đăng ký',
      security: defaultSecurity,
      parameters: [{ name: 'planCode', in: 'path', required: true, schema: { type: 'string', example: 'FREE' } }],
      responses: createResponses(200, 'Cập nhật cấu hình gói thành công')
    }
  },
  '/rbac/accounts/{userId}/overrides': {
    post: {
      tags: ['rbac'],
      summary: 'Thêm cấu hình ghi đè menu hoặc hạn mức AI cho tài khoản học viên',
      security: defaultSecurity,
      parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'integer', example: 2 } }],
      responses: createResponses(201, 'Thêm ghi đè thành công')
    }
  },
  '/rbac/accounts/{userId}/overrides/{overrideId}': {
    delete: {
      tags: ['rbac'],
      summary: 'Gỡ cấu hình ghi đè của tài khoản học viên',
      security: defaultSecurity,
      parameters: [
        { name: 'userId', in: 'path', required: true, schema: { type: 'integer', example: 2 } },
        { name: 'overrideId', in: 'path', required: true, schema: { type: 'string', example: 'ai:2' } }
      ],
      responses: createResponses(200, 'Gỡ ghi đè thành công')
    }
  },
  '/admin/plan-entitlements/{planCode}': {
    put: {
      tags: ['rbac'],
      summary: 'Cập nhật cấu hình menu và hạn mức AI theo gói đăng ký',
      security: defaultSecurity,
      parameters: [{ name: 'planCode', in: 'path', required: true, schema: { type: 'string', example: 'FREE' } }],
      responses: createResponses(200, 'Cập nhật cấu hình gói thành công')
    }
  },
  '/admin/accounts/{userId}/overrides': {
    post: {
      tags: ['rbac'],
      summary: 'Thêm cấu hình ghi đè menu hoặc hạn mức AI cho tài khoản học viên',
      security: defaultSecurity,
      parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'integer', example: 2 } }],
      responses: createResponses(201, 'Thêm ghi đè thành công')
    }
  },
  '/admin/accounts/{userId}/overrides/{overrideId}': {
    delete: {
      tags: ['rbac'],
      summary: 'Gỡ cấu hình ghi đè của tài khoản học viên',
      security: defaultSecurity,
      parameters: [
        { name: 'userId', in: 'path', required: true, schema: { type: 'integer', example: 2 } },
        { name: 'overrideId', in: 'path', required: true, schema: { type: 'string', example: 'ai:2' } }
      ],
      responses: createResponses(200, 'Gỡ ghi đè thành công')
    }
  },
  '/admin/my-permissions': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy danh sách quyền của tài khoản quản trị đang đăng nhập',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách quyền thành công')
    }
  },
  '/admin/catalog': {
    get: {
      tags: ['rbac'],
      summary: 'Lấy danh mục phân hệ và hành động phân quyền',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh mục phân quyền thành công')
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
    },
    put: {
      tags: ['rbac'],
      summary: 'Cập nhật tên hoặc mô tả vai trò tùy chỉnh',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID của vai trò'
        }
      ],
      responses: createResponses(200, 'Cập nhật vai trò thành công')
    },
    delete: {
      tags: ['rbac'],
      summary: 'Xóa vai trò tùy chỉnh',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID của vai trò'
        }
      ],
      responses: createResponses(200, 'Xóa vai trò thành công')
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
