const { sendError } = require('../utils/apiResponse');

const validate = ({ body, query, params } = {}) => {
  return (req, res, next) => {
    const issues = [];

    if (params) {
      const parsedParams = params.safeParse(req.params);
      if (!parsedParams.success) {
        issues.push(...parsedParams.error.issues);
      } else {
        req.validatedParams = parsedParams.data;
      }
    }

    if (query) {
      const parsedQuery = query.safeParse(req.query);
      if (!parsedQuery.success) {
        issues.push(...parsedQuery.error.issues);
      } else {
        req.validatedQuery = parsedQuery.data;
      }
    }

    if (body) {
      const parsedBody = body.safeParse(req.body);
      if (!parsedBody.success) {
        issues.push(...parsedBody.error.issues);
      } else {
        req.body = parsedBody.data;
      }
    }

    if (issues.length > 0) {
      const details = issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }));
      return sendError(res, 400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ', details);
    }

    return next();
  };
};

validate.validate = validate;

module.exports = validate;
