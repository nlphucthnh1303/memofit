const crypto = require('crypto');

const PREFIX = 'enc:v1:';

const deriveKey = () => {
  const secret = process.env.CONFIG_ENCRYPTION_KEY || process.env.JWT_SECRET || 'memofit_default_dev_encryption_key_32';
  return crypto.createHash('sha256').update(secret).digest();
};

const encryptSecret = (plainText) => {
  if (plainText === null || plainText === undefined || plainText === '') {
    return '';
  }
  const value = String(plainText);
  if (value.startsWith(PREFIX)) {
    return value;
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
};

const decryptSecret = (storedValue) => {
  if (!storedValue || typeof storedValue !== 'string') {
    return '';
  }
  if (!storedValue.startsWith(PREFIX)) {
    return storedValue;
  }
  const parts = storedValue.slice(PREFIX.length).split(':');
  if (parts.length !== 3) {
    return '';
  }
  try {
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv('aes-256-gcm', deriveKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
};

const maskSecret = (plainValue) => {
  if (!plainValue) {
    return '';
  }
  const text = String(plainValue);
  if (text.length <= 4) {
    return '****';
  }
  if (text.length <= 8) {
    return `****${text.slice(-2)}`;
  }
  return `********${text.slice(-4)}`;
};

const isMaskedPlaceholder = (value) => typeof value === 'string' && /^\*{4,}/.test(value.trim());

module.exports = {
  encryptSecret,
  decryptSecret,
  maskSecret,
  isMaskedPlaceholder
};
