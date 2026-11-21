class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const sendSuccess = (res, data, options = {}) => {
  const { status = 200, meta, message } = options || {};
  const body = {
    success: true,
    data
  };
  if (meta !== undefined) {
    body.meta = meta;
  }
  if (message !== undefined) {
    body.message = message;
  }
  body.timestamp = new Date().toISOString();
  return res.status(status).json(body);
};

const sendError = (res, status, code, message, details) => {
  const errorObj = {
    code,
    message
  };
  if (details !== undefined) {
    errorObj.details = details;
  }
  return res.status(status).json({
    success: false,
    error: errorObj,
    timestamp: new Date().toISOString()
  });
};

const notFound = (message = 'Tài nguyên không tồn tại') => {
  return new AppError(404, 'NOT_FOUND', message);
};

const badRequest = (message = 'Dữ liệu không hợp lệ', details) => {
  return new AppError(400, 'VALIDATION_ERROR', message, details);
};

const conflict = (message = 'Dữ liệu đã tồn tại') => {
  return new AppError(409, 'CONFLICT', message);
};

const forbidden = (message = 'Không có quyền truy cập') => {
  return new AppError(403, 'FORBIDDEN', message);
};

module.exports = {
  sendSuccess,
  sendError,
  AppError,
  notFound,
  badRequest,
  conflict,
  forbidden
};
