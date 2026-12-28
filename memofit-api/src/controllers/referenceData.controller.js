const businessReference = require('../data/reference/business-reference.json');
const catalogOptions = require('../data/reference/catalog-options.json');
const contentOptions = require('../data/reference/content-options.json');
const { notFound, sendSuccess } = require('../utils/apiResponse');

const referenceDataByName = {
  'business-reference': businessReference,
  'catalog-options': catalogOptions,
  'content-options': contentOptions
};

exports.getReferenceData = (req, res, next) => {
  const data = referenceDataByName[req.params.name];
  if (!data) {
    return next(notFound('Không tìm thấy dữ liệu tham chiếu'));
  }
  return sendSuccess(res, data);
};
