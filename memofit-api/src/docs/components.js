const defaultSecurity = [{ bearerAuth: [] }];

const schemas = {
  SuccessEnvelope: {
    type: 'object',
    required: ['success', 'data', 'timestamp'],
    properties: {
      success: {
        type: 'boolean',
        example: true
      },
      data: {
        type: 'object',
        description: 'Dữ liệu phản hồi'
      },
      meta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 20 },
          total: { type: 'integer', example: 100 },
          totalPages: { type: 'integer', example: 5 }
        }
      },
      message: {
        type: 'string',
        example: 'Thao tác thành công'
      },
      timestamp: {
        type: 'string',
        format: 'date-time',
        example: '2026-11-21T08:00:00.000Z'
      }
    }
  },
  ErrorDetail: {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        example: 'email'
      },
      message: {
        type: 'string',
        example: 'Email không đúng định dạng'
      }
    }
  },
  ErrorEnvelope: {
    type: 'object',
    required: ['success', 'error', 'timestamp'],
    properties: {
      success: {
        type: 'boolean',
        example: false
      },
      error: {
        type: 'object',
        required: ['code', 'message'],
        properties: {
          code: {
            type: 'string',
            example: 'VALIDATION_ERROR'
          },
          message: {
            type: 'string',
            example: 'Dữ liệu yêu cầu không hợp lệ'
          },
          details: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/ErrorDetail'
            }
          }
        }
      },
      timestamp: {
        type: 'string',
        format: 'date-time',
        example: '2026-11-21T08:00:00.000Z'
      }
    }
  }
};

const createResponses = (successStatus = 200, successDescription = 'Thành công') => {
  return {
    [successStatus]: {
      description: successDescription,
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/SuccessEnvelope'
          }
        }
      }
    },
    400: {
      description: 'Dữ liệu yêu cầu không hợp lệ',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/ErrorEnvelope'
          }
        }
      }
    },
    401: {
      description: 'Chưa xác thực hoặc token không hợp lệ',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/ErrorEnvelope'
          }
        }
      }
    },
    403: {
      description: 'Không có quyền truy cập tài nguyên này',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/ErrorEnvelope'
          }
        }
      }
    },
    404: {
      description: 'Không tìm thấy tài nguyên yêu cầu',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/ErrorEnvelope'
          }
        }
      }
    },
    500: {
      description: 'Lỗi máy chủ nội bộ',
      content: {
        'application/json': {
          schema: {
            $ref: '#/components/schemas/ErrorEnvelope'
          }
        }
      }
    }
  };
};

const securitySchemes = {
  bearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'Xác thực bằng JSON Web Token (Bearer)'
  }
};

module.exports = {
  defaultSecurity,
  schemas,
  securitySchemes,
  createResponses
};
