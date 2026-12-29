const { defaultSecurity, createResponses } = require('./components');

const subscriptionsPaths = {
  '/subscriptions/plans': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy danh sách các gói dịch vụ đang hoạt động',
      responses: createResponses(200, 'Lấy danh sách gói dịch vụ thành công')
    },
    post: {
      tags: ['subscriptions'],
      summary: 'Tạo gói dịch vụ mới',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['plan_code', 'name', 'duration_days', 'price'],
              properties: {
                plan_code: { type: 'string', example: 'PRO_YEARLY' },
                name: { type: 'string', example: 'Gói Memofit Pro 1 năm' },
                duration_days: { type: 'integer', example: 365 },
                price: { type: 'integer', example: 990000 },
                discount_price: { type: 'integer', example: 690000 },
                features: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['Không giới hạn từ vựng', 'AI phân tích ngữ pháp nâng cao']
                },
                is_active: { type: 'boolean', example: true },
                description: { type: 'string', example: 'Gói đăng ký học toàn diện trong 1 năm' }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo gói dịch vụ thành công')
    }
  },
  '/subscriptions/webhook': {
    post: {
      tags: ['subscriptions'],
      summary: 'Nhận webhook thanh toán từ cổng Stripe',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['type', 'data'],
              properties: {
                id: { type: 'string', example: 'evt_1QStripeWebhookSample' },
                type: { type: 'string', example: 'checkout.session.completed' },
                data: {
                  type: 'object',
                  properties: {
                    object: {
                      type: 'object',
                      properties: {
                        id: { type: 'string', example: 'cs_test_123456' },
                        payment_status: { type: 'string', example: 'paid' },
                        client_reference_id: { type: 'string', example: '123456' }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Xử lý webhook thanh toán thành công')
    }
  },
  '/subscriptions/plans/all': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy toàn bộ danh sách gói dịch vụ (quản trị)',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy toàn bộ gói dịch vụ thành công')
    }
  },
  '/subscriptions/plans/{id}': {
    put: {
      tags: ['subscriptions'],
      summary: 'Cập nhật thông tin gói dịch vụ theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID gói dịch vụ'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'Gói Memofit Pro 1 năm Ưu Đãi' },
                price: { type: 'integer', example: 990000 },
                discount_price: { type: 'integer', example: 590000 },
                is_active: { type: 'boolean', example: true }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật gói dịch vụ thành công')
    },
    delete: {
      tags: ['subscriptions'],
      summary: 'Xóa gói dịch vụ theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID gói dịch vụ'
        }
      ],
      responses: createResponses(200, 'Xóa gói dịch vụ thành công')
    }
  },
  '/subscriptions/checkout': {
    post: {
      tags: ['subscriptions'],
      summary: 'Tạo phiên thanh toán Stripe đăng ký gói dịch vụ',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['planId'],
              properties: {
                planId: { type: 'integer', example: 1 },
                clientUrl: { type: 'string', format: 'uri', example: 'http://localhost:5173' }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Tạo phiên thanh toán thành công')
    }
  },
  '/subscriptions/orders/my': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy lịch sử đơn hàng thanh toán của người dùng hiện tại',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy lịch sử đơn hàng thành công')
    }
  },
  '/subscriptions/my': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy thông tin gói dịch vụ hiện tại của người dùng',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy thông tin gói thuê bao thành công')
    }
  },
  '/subscriptions/admin/active': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy danh sách tất cả thuê bao đang hoạt động (quản trị)',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số lượng mỗi trang' }
      ],
      responses: createResponses(200, 'Lấy danh sách thuê bao hoạt động thành công')
    }
  },
  '/subscriptions/admin/orders': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy danh sách tất cả đơn hàng thanh toán hệ thống (quản trị)',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số lượng mỗi trang' }
      ],
      responses: createResponses(200, 'Lấy danh sách đơn hàng thành công')
    }
  },
  '/subscriptions/admin/cron-expire': {
    post: {
      tags: ['subscriptions'],
      summary: 'Kích hoạt quét thủ công các gói thuê bao quá hạn',
      security: defaultSecurity,
      responses: createResponses(200, 'Quét kiểm tra gói thuê bao quá hạn thành công')
    }
  },
  '/subscriptions/admin/activate': {
    post: {
      tags: ['subscriptions'],
      summary: 'Kích hoạt thủ công gói Pro cho học viên',
      security: defaultSecurity,
      responses: createResponses(201, 'Kích hoạt gói cho học viên thành công')
    }
  },
  '/subscriptions/admin/orders/{id}/approve': {
    post: {
      tags: ['subscriptions'],
      summary: 'Duyệt đơn nâng cấp thủ công',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Duyệt đơn nâng cấp thành công')
    }
  },
  '/subscriptions/admin/activation-codes': {
    get: {
      tags: ['subscriptions'],
      summary: 'Danh sách mã kích hoạt',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách mã kích hoạt thành công')
    },
    post: {
      tags: ['subscriptions'],
      summary: 'Phát hành mã kích hoạt mới',
      security: defaultSecurity,
      responses: createResponses(201, 'Phát hành mã kích hoạt thành công')
    }
  },
  '/subscriptions/admin/activation-codes/{id}/revoke': {
    post: {
      tags: ['subscriptions'],
      summary: 'Thu hồi mã kích hoạt',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Thu hồi mã kích hoạt thành công')
    }
  },
  '/subscriptions/redeem': {
    post: {
      tags: ['subscriptions'],
      summary: 'Học viên nhập mã kích hoạt gói Pro',
      security: defaultSecurity,
      responses: createResponses(200, 'Kích hoạt gói Pro thành công')
    }
  },
  '/subscriptions/verify-session': {
    post: {
      tags: ['subscriptions'],
      summary: 'Xác thực trạng thái phiên thanh toán Stripe sau khi redirect về ứng dụng',
      security: defaultSecurity,
      responses: createResponses(200, 'Xác thực phiên thanh toán thành công')
    }
  },
  '/subscriptions/admin/subscriptions': {
    get: {
      tags: ['subscriptions'],
      summary: 'Lấy danh sách thuê bao lọc theo trạng thái (quản trị)',
      security: defaultSecurity,
      responses: createResponses(200, 'Lấy danh sách thuê bao thành công')
    }
  },
  '/subscriptions/admin/subscriptions/{id}/extend': {
    post: {
      tags: ['subscriptions'],
      summary: 'Gia hạn thêm ngày sử dụng cho thuê bao',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã gia hạn thuê bao')
    }
  },
  '/subscriptions/admin/subscriptions/{id}/cancel': {
    post: {
      tags: ['subscriptions'],
      summary: 'Hủy hiệu lực thuê bao',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã hủy thuê bao')
    }
  },
  '/subscriptions/admin/orders/{id}/reconcile': {
    post: {
      tags: ['subscriptions'],
      summary: 'Đối soát lại trạng thái đơn hàng với Stripe',
      security: defaultSecurity,
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: createResponses(200, 'Đã đối soát đơn hàng')
    }
  }
};

module.exports = subscriptionsPaths;
