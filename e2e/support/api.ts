import { APIRequestContext, expect } from '@playwright/test';
import { Client } from 'pg';
import { hashSync } from 'bcryptjs';
import { getApiUrl, getDatabaseUrl } from './env';

export const ADMIN_CREDENTIALS = { email: 'admin@memofit.vn', password: 'Admin@123456' };

export function apiUrl(path: string): string {
  return `${getApiUrl().replace(/\/+$/, '')}${path}`;
}

export function bearer(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export async function loginForToken(request: APIRequestContext, email: string, password: string): Promise<string> {
  const response = await request.post(apiUrl('/auth/login'), { data: { email, password } });
  expect(response.status()).toBe(200);
  const body = await response.json();
  return body.data.accessToken as string;
}

export async function withDb<T>(work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

export async function createLearner(runId: string, suffix: string): Promise<{ id: number; email: string; password: string }> {
  const username = `${runId}${suffix}${Date.now()}`;
  const email = `${username}@memofit.test`;
  const password = `Password@${username}`;
  const passwordHash = hashSync(password, 10);
  const id = await withDb(async (client) => {
    const res = await client.query(
      "INSERT INTO users (username, email, password_hash, role, status, is_delete) VALUES ($1, $2, $3, 'USER', 'ACTIVE', '0') RETURNING id",
      [username, email, passwordHash]
    );
    return res.rows[0].id as number;
  });
  return { id, email, password };
}
