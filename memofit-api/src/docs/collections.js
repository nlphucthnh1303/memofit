const { defaultSecurity, createResponses } = require('./components');

const collectionsPaths = {
  '/collections': {
    get: {
      tags: ['collections'],
      summary: 'Lấy danh sách các bộ từ vựng',
      security: defaultSecurity,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Số trang' },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Số lượng bộ từ vựng mỗi trang' },
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Tìm kiếm theo tiêu đề' },
        { name: 'sort', in: 'query', schema: { type: 'string', enum: ['order', 'desc', 'asc'] }, description: 'Sắp xếp' },
        { name: 'is_public', in: 'query', schema: { type: 'string', enum: ['true', 'false'] }, description: 'Lọc trạng thái công khai' }
      ],
      responses: createResponses(200, 'Lấy danh sách bộ từ vựng thành công')
    },
    post: {
      tags: ['collections'],
      summary: 'Tạo bộ từ vựng mới',
      security: defaultSecurity,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title'],
              properties: {
                title: { type: 'string', example: 'Từ vựng IELTS Chủ đề Môi trường' },
                description: { type: 'string', example: 'Tổng hợp từ vựng band 6.5 - 7.5 về sinh thái học' },
                cover_image: { type: 'string', format: 'uri', example: 'https://example.com/cover.jpg' },
                user_id: { type: 'integer', example: 2 },
                is_public: { type: 'boolean', example: true },
                is_system: { type: 'boolean', example: false },
                order_index: { type: 'integer', example: 0 }
              }
            }
          }
        }
      },
      responses: createResponses(201, 'Tạo bộ từ vựng thành công')
    }
  },
  '/collections/{id}': {
    get: {
      tags: ['collections'],
      summary: 'Lấy thông tin chi tiết bộ từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bộ từ vựng'
        }
      ],
      responses: createResponses(200, 'Lấy chi tiết bộ từ vựng thành công')
    },
    put: {
      tags: ['collections'],
      summary: 'Cập nhật thông tin bộ từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bộ từ vựng'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'Từ vựng IELTS Môi trường - Bản nâng cao' },
                description: { type: 'string', example: 'Bổ sung thêm collocations và ví dụ thực tế' },
                cover_image: { type: 'string', format: 'uri', example: 'https://example.com/cover2.jpg' },
                is_public: { type: 'boolean', example: true },
                order_index: { type: 'integer', example: 1 }
              }
            }
          }
        }
      },
      responses: createResponses(200, 'Cập nhật bộ từ vựng thành công')
    },
    delete: {
      tags: ['collections'],
      summary: 'Xóa bộ từ vựng theo ID',
      security: defaultSecurity,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', example: 1 },
          description: 'ID bộ từ vựng'
        }
      ],
      responses: createResponses(200, 'Xóa bộ từ vựng thành công')
    }
  }
};

module.exports = collectionsPaths;
