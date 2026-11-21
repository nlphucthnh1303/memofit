const { badRequest } = require('./apiResponse');

const parsePagination = (query = {}) => {
  const safeQuery = query || {};
  let page = 1;
  let limit = 100;

  if (safeQuery.page !== undefined) {
    const rawPage = String(safeQuery.page).trim();
    const parsedPage = Number(rawPage);
    if (!Number.isInteger(parsedPage) || parsedPage < 1 || rawPage !== String(parsedPage)) {
      throw badRequest('Trang không hợp lệ');
    }
    page = parsedPage;
  }

  if (safeQuery.limit !== undefined) {
    const rawLimit = String(safeQuery.limit).trim();
    const parsedLimit = Number(rawLimit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100 || rawLimit !== String(parsedLimit)) {
      throw badRequest('Giới hạn không hợp lệ');
    }
    limit = parsedLimit;
  }

  const skip = (page - 1) * limit;
  const take = limit;

  return { page, limit, skip, take };
};

const buildMeta = (page, limit, total) => {
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const totalNum = Number(total);
  const totalPages = limitNum > 0 ? Math.ceil(totalNum / limitNum) : 0;

  return {
    page: pageNum,
    limit: limitNum,
    total: totalNum,
    totalPages
  };
};

module.exports = {
  parsePagination,
  buildMeta
};
