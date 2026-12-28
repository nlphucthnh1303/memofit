const { PrismaClient } = require('@prisma/client');

const DEFAULT_POOL_SIZE = 20;

const resolvePoolSize = () => {
  const parsed = Number.parseInt(process.env.PRISMA_POOL_SIZE || '', 10);
  if (Number.isInteger(parsed) && parsed > 0) {
    return parsed;
  }
  return DEFAULT_POOL_SIZE;
};

const buildDatasourceUrl = (rawUrl, poolSize) => {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return undefined;
  }
  if (/[?&]connection_limit=\d+/.test(rawUrl)) {
    return rawUrl;
  }
  const separator = rawUrl.includes('?') ? '&' : '?';
  return `${rawUrl}${separator}connection_limit=${poolSize}`;
};

const datasourceUrl = buildDatasourceUrl(process.env.DATABASE_URL, resolvePoolSize());

const prisma = datasourceUrl
  ? new PrismaClient({ datasources: { db: { url: datasourceUrl } } })
  : new PrismaClient();

module.exports = prisma;
