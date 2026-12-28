const { defaultSecurity, createResponses } = require('./components');

const authPaths = {
  '/auth/register': {
    post: {
      tags: ['auth'],
      summary: 'Đăng ký tài khoản người dùng mới',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['username', 'email', 'password'],
              properties: {
                username: { type: 'string', example: 'learner01' },
                email: { type: 'string', format: 'email', example: 'learner01@memofit.vn' },
                password: { type: 'string', format: 'password', example: 'Learner@123456' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Đăng ký tài khoản thành công')
    }
  },
  '/auth/login': {
    post: {
      tags: ['auth'],
      summary: 'Đăng nhập vào hệ thống',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' },
                password: { type: 'string', format: 'password', example: 'Learner@123456' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đăng nhập thành công')
    }
  },
  '/auth/logout': {
    post: {
      tags: ['auth'],
      summary: 'Đăng xuất và thu hồi token hiện tại trên máy chủ',
      security: defaultSecurity,
      responses: createResponses(200, 'Đăng xuất thành công')
    }
  },
  '/auth/refresh': {
    post: {
      tags: ['auth'],
      summary: 'Làm mới token xác thực',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['refreshToken'],
              properties: {
                refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Làm mới token thành công')
    }
  },
  '/auth/me': {
    get: {
      tags: ['auth'],
      summary: 'Lấy thông tin tài khoản hiện tại',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy thông tin tài khoản thành công')
    }
  },
  '/auth/otp/send': {
    post: {
      tags: ['auth'],
      summary: 'Gửi mã OTP xác thực qua email',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' },
                type: { type: 'string', enum: ['REGISTER', 'RESET_PASSWORD'], example: 'REGISTER' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đã gửi mã OTP thành công')
    }
  },
  '/auth/otp/verify': {
    post: {
      tags: ['auth'],
      summary: 'Xác thực mã OTP',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'otp'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' },
                otp: { type: 'string', example: '123456' },
                type: { type: 'string', enum: ['REGISTER', 'RESET_PASSWORD'], example: 'REGISTER' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Xác thực OTP thành công')
    }
  },
  '/auth/send-register-otp': {
    post: {
      tags: ['auth'],
      summary: 'Gửi mã OTP đăng ký tài khoản mới',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đã gửi mã OTP đăng ký thành công')
    }
  },
  '/auth/send-forgot-otp': {
    post: {
      tags: ['auth'],
      summary: 'Gửi mã OTP khôi phục mật khẩu đã quên',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đã gửi mã OTP khôi phục mật khẩu')
    }
  },
  '/auth/verify-otp': {
    post: {
      tags: ['auth'],
      summary: 'Kiểm tra tính hợp lệ của mã OTP',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'otp'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' },
                otp: { type: 'string', example: '123456' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Kiểm tra OTP thành công')
    }
  },
  '/auth/reset-password': {
    post: {
      tags: ['auth'],
      summary: 'Thiết lập mật khẩu mới bằng mã OTP',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'otp', 'password'],
              properties: {
                email: { type: 'string', format: 'email', example: 'learner@memofit.vn' },
                otp: { type: 'string', example: '123456' },
                password: { type: 'string', format: 'password', example: 'NewSecret@123' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Đặt lại mật khẩu thành công')
    }
  }
};

module.exports = authPaths;
