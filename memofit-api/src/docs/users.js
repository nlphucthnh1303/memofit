const { defaultSecurity, createResponses } = require('./components');

const usersPaths = {
  '/users/me': {
    get: {
      tags: ['users'],
      summary: 'Lấy thông tin tài khoản người dùng hiện tại',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy thông tin tài khoản thành công')
    },
    put: {
      tags: ['users'],
      summary: 'Cập nhật thông tin hồ sơ người dùng hiện tại',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                username: { type: 'string', example: 'learner_pro' },
                phoneNumber: { type: 'string', example: '0912345678' },
                avatarUrl: { type: 'string', format: 'uri', example: 'https://example.com/avatar.jpg' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật hồ sơ thành công')
    }
  },
  '/users/me/password': {
    put: {
      tags: ['users'],
      summary: 'Đổi mật khẩu người dùng hiện tại',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['currentPassword', 'newPassword'],
              properties: {
                currentPassword: { type: 'string', format: 'password', example: 'Learner@123456' },
                newPassword: { type: 'string', format: 'password', example: 'Learner@654321' }
              },
              example: {
                currentPassword: 'Learner@123456',
                newPassword: 'Learner@654321'
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đổi mật khẩu thành công')
    }
  },
  '/users/me/study-goals': {
    get: {
      tags: ['users'],
      summary: 'Lấy mục tiêu học tập của người dùng hiện tại',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy mục tiêu học tập thành công')
    },
    put: {
      tags: ['users'],
      summary: 'Cập nhật mục tiêu học tập của người dùng',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                dailyTargetMinutes: { type: 'integer', example: 30 },
                dailyWordsTarget: { type: 'integer', example: 20 },
                targetBand: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], example: 'B2' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật mục tiêu học tập thành công')
    }
  },
  '/users': {
    get: {
      tags: ['users'],
      summary: 'Lấy danh sách người dùng trong hệ thống',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số lượng mục mỗi trang' },
        { name: 'role', in: 'query', schema: { type: 'string' }, description: 'Lọc theo vai trò' },
        { name: 'status', in: 'query', schema: { type: 'string' }, description: 'Lọc theo trạng thái' }
      ],
      responses: createResponses(200, 'Lấy danh sách người dùng thành công')
    },
    post: {
      tags: ['users'],
      summary: 'Tạo tài khoản người dùng mới (dành cho quản trị viên)',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'username', 'password'],
              properties: {
                email: { type: 'string', format: 'email', example: 'newuser@memofit.vn' },
                username: { type: 'string', example: 'newuser' },
                password: { type: 'string', format: 'password', example: 'Password@123' },
                role: { type: 'string', enum: ['USER', 'PRO_USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'], example: 'USER' },
                status: { type: 'string', enum: ['ACTIVE', 'BANNED', 'PENDING_VERIFICATION'], example: 'ACTIVE' },
                phone_number: { type: 'string', example: '0901234567' },
                avatar_url: { type: 'string', format: 'uri', example: 'https://example.com/avatar.jpg' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo tài khoản người dùng thành công')
    }
  },
  '/users/{id}': {
    get: {
      tags: ['users'],
      summary: 'Lấy chi tiết thông tin người dùng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID người dùng'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết người dùng thành công')
    },
    put: {
      tags: ['users'],
      summary: 'Cập nhật thông tin người dùng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID người dùng'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                email: { type: 'string', format: 'email', example: 'updated@memofit.vn' },
                username: { type: 'string', example: 'updated_user' },
                role: { type: 'string', enum: ['USER', 'PRO_USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN'], example: 'PRO_USER' },
                status: { type: 'string', enum: ['ACTIVE', 'BANNED', 'PENDING_VERIFICATION'], example: 'ACTIVE' },
                phone_number: { type: 'string', example: '0909876543' },
                avatar_url: { type: 'string', format: 'uri', example: 'https://example.com/new_avatar.jpg' },
                current_streak: { type: 'integer', example: 5 },
                longest_streak: { type: 'integer', example: 10 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật người dùng thành công')
    },
    delete: {
      tags: ['users'],
      summary: 'Xóa tài khoản người dùng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID người dùng'
        }
      ],
      responses: createResponses(200, 'Xóa người dùng thành công')
    }
  },
  '/users/{id}/password-reset': {
    post: {
      tags: ['users'],
      summary: 'Gửi email đặt lại mật khẩu cho tài khoản được chỉ định',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 2 },
          description: 'ID người dùng'
        }
      ],
      responses: createResponses(200, 'Đã gửi email đặt lại mật khẩu')
    }
  }
};

module.exports = usersPaths;
