export function getEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

export function getWebUrl(): string {
  return getEnv('E2E_WEB_URL');
}

export function getApiUrl(): string {
  return getEnv('E2E_API_URL');
}

export function getDatabaseUrl(): string {
  return getEnv('E2E_DATABASE_URL');
}

export function getAdminUrl(): string {
  return getEnv('E2E_ADMIN_URL');
}
