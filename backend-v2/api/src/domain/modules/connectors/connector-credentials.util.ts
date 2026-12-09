import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'crypto';

import { ConnectorType } from '../../generated/prisma/client';

const ENC_PREFIX = 'enc:v1:';
const SENSITIVE_CONFIG_KEYS = new Set([
  'token',
  'apiToken',
  'accessToken',
  'refreshToken',
  'connectionString',
]);

export function useConnectorDemo(config: Record<string, unknown>): boolean {
  return config.mode === 'demo' || config.useStub === true;
}

function str(config: Record<string, unknown>, key: string): string | undefined {
  const v = config[key];
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

function deriveConnectorKey(accessSecret: string | undefined): Buffer | null {
  if (!accessSecret || accessSecret.length < 16) {
    // shortcut: plaintext connector config, upgrade when JWT_ACCESS_SECRET is provisioned
    return null;
  }
  return createHash('sha256').update(accessSecret).digest();
}

function encryptString(plain: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(plain, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  const packed = Buffer.concat([iv, tag, ciphertext]);
  return `${ENC_PREFIX}${packed.toString('base64')}`;
}

function decryptString(value: string, key: Buffer): string {
  if (!value.startsWith(ENC_PREFIX)) {
    return value;
  }
  const packed = Buffer.from(value.slice(ENC_PREFIX.length), 'base64');
  const iv = packed.subarray(0, 12);
  const tag = packed.subarray(12, 28);
  const ciphertext = packed.subarray(28);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
    'utf8',
  );
}

function isEncrypted(value: string): boolean {
  return value.startsWith(ENC_PREFIX);
}

/** Encrypt sensitive connector fields before persisting config JSON. */
export function sealConnectorConfig(
  config: Record<string, unknown>,
  accessSecret: string | undefined,
): Record<string, unknown> {
  const key = deriveConnectorKey(accessSecret);
  if (!key) {
    return { ...config };
  }

  const out: Record<string, unknown> = { ...config };
  for (const field of SENSITIVE_CONFIG_KEYS) {
    const raw = out[field];
    if (typeof raw !== 'string' || !raw.trim() || isEncrypted(raw)) {
      continue;
    }
    out[field] = encryptString(raw.trim(), key);
  }
  return out;
}

/** Drop secret fields before a connector row is sent to the client. */
export function redactConnectorConfig(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...config };
  let credentialsConfigured = false;
  for (const field of SENSITIVE_CONFIG_KEYS) {
    const raw = out[field];
    if (typeof raw === 'string' && raw.trim()) {
      credentialsConfigured = true;
      delete out[field];
    }
  }
  if (credentialsConfigured) {
    out.credentialsConfigured = true;
  }
  return out;
}

/** Decrypt connector config for drivers; legacy plaintext values still work. */
export function openConnectorConfig(
  config: Record<string, unknown>,
  accessSecret: string | undefined,
): Record<string, unknown> {
  const key = deriveConnectorKey(accessSecret);
  if (!key) {
    return { ...config };
  }

  const out: Record<string, unknown> = { ...config };
  for (const field of SENSITIVE_CONFIG_KEYS) {
    const raw = out[field];
    if (typeof raw !== 'string' || !raw.trim()) {
      continue;
    }
    try {
      out[field] = decryptString(raw, key);
    } catch {
      out[field] = raw;
    }
  }
  return out;
}

export function hasLiveConnectorConfig(
  type: ConnectorType,
  config: Record<string, unknown>,
): boolean {
  if (useConnectorDemo(config)) {
    return false;
  }

  switch (type) {
    case 'GITHUB':
      return Boolean(str(config, 'token') && str(config, 'owner') && str(config, 'repo'));
    case 'POSTGRESQL':
      return Boolean(str(config, 'connectionString') && str(config, 'sql'));
    case 'NOTION':
      return Boolean(str(config, 'token') && str(config, 'databaseId'));
    case 'SLACK':
      return Boolean(str(config, 'token') && str(config, 'channelId'));
    case 'JIRA':
      return Boolean(
        str(config, 'baseUrl') &&
          str(config, 'email') &&
          str(config, 'apiToken'),
      );
    case 'CONFLUENCE':
      return Boolean(
        str(config, 'baseUrl') &&
          str(config, 'email') &&
          str(config, 'apiToken'),
      );
    case 'GOOGLE_DRIVE':
      return Boolean(str(config, 'accessToken') && str(config, 'folderId'));
    case 'SHAREPOINT':
      return Boolean(
        str(config, 'accessToken') &&
          str(config, 'siteId') &&
          str(config, 'driveId'),
      );
    default:
      return false;
  }
}