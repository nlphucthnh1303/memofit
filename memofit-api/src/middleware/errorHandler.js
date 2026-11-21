const { AppError, sendError } = require('../utils/apiResponse');
const { ZodError } = require('zod');

const notFoundHandler = (req, res) => {
  return sendError(res, 404, 'NOT_FOUND', 'Tài nguyên không tồn tại');
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError || (err && err.name === 'AppError')) {
    return sendError(res, err.status, err.code, err.message, err.details);
  }

  if (err instanceof ZodError || (err && err.name === 'ZodError')) {
    const details = Array.isArray(err.issues)
      ? err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message
        }))
      : undefined;
    return sendError(res, 400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', details);
  }

  if (err && err.code === 'P2025') {
    return sendError(res, 404, 'NOT_FOUND', 'Không tìm thấy dữ liệu');
  }

  if (err && err.code === 'P2002') {
    return sendError(res, 409, 'CONFLICT', 'Dữ liệu đã tồn tại');
  }

  if (err && err.code === 'P2003') {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Dữ liệu tham chiếu không tồn tại');
  }

  if (err && (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400 && 'body' in err))) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Dữ liệu JSON không hợp lệ');
  }

  if (err && err.type === 'entity.too.large') {
    return sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Dung lượng yêu cầu vượt quá giới hạn');
  }

  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Dung lượng tệp vượt quá giới hạn');
  }

  const explicitStatus = err ? (err.statusCode || err.status) : undefined;
  if (explicitStatus && err && err.code && typeof err.code === 'string' && !/^P\d{4}$/.test(err.code)) {
    return sendError(res, Number(explicitStatus), err.code, err.message);
  }

  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Lỗi máy chủ nội bộ');
};

module.exports = {
  notFoundHandler,
  errorHandler
};
