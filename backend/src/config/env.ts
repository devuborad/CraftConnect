import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const ENV_FILE_PATH = path.resolve(process.cwd(), '.env');
let lastEnvMtimeMs = 0;

function syncEnvFile(): void {
  try {
    if (fs.existsSync(ENV_FILE_PATH)) {
      const mtimeMs = fs.statSync(ENV_FILE_PATH).mtimeMs;
      if (mtimeMs !== lastEnvMtimeMs) {
        dotenv.config({ path: ENV_FILE_PATH, override: true });
        lastEnvMtimeMs = mtimeMs;
      }
    } else if (lastEnvMtimeMs === 0) {
      dotenv.config();
      lastEnvMtimeMs = -1;
    }
  } catch {
    // Keep existing process.env if .env cannot be read
  }
}

syncEnvFile();

export const ENV = {
  get PORT(): string {
    syncEnvFile();
    return process.env.PORT || '5000';
  },
  get DB_HOST(): string {
    syncEnvFile();
    return process.env.DB_HOST || 'localhost';
  },
  get DB_PORT(): number {
    syncEnvFile();
    return parseInt(process.env.DB_PORT || '3306', 10);
  },
  get DB_USER(): string {
    syncEnvFile();
    return process.env.DB_USER || 'root';
  },
  get DB_PASSWORD(): string {
    syncEnvFile();
    return process.env.DB_PASSWORD ?? 'root';
  },
  get DB_NAME(): string {
    syncEnvFile();
    return process.env.DB_NAME || 'craftconnect';
  },
  get JWT_SECRET(): string {
    syncEnvFile();
    return process.env.JWT_SECRET || 'craftconnect_super_secret_jwt_key_2026';
  },
  get FRONTEND_URL(): string {
    syncEnvFile();
    return process.env.FRONTEND_URL || 'http://localhost:5173';
  },
  get GEMINI_API_KEY(): string {
    syncEnvFile();
    return (process.env.GEMINI_API_KEY || '').trim();
  },
  get GEMINI_KEYS(): string[] {
    syncEnvFile();
    const mainKey = (process.env.GEMINI_API_KEY || '').trim();
    const rawList = (process.env.GEMINI_KEYS || '')
      .split(/[\s,;]+/)
      .map((k) => k.trim())
      .filter(Boolean);
    const combined = [mainKey, ...rawList].filter(Boolean);
    const unique = combined.filter((v, i, a) => a.indexOf(v) === i);
    return unique;
  },
  get GEMINI_MODEL(): string {
    syncEnvFile();
    return (process.env.GEMINI_MODEL || '').trim() || 'gemini-3.5-flash-lite';
  },
  get GEMINI_IMAGE_MODEL(): string {
    syncEnvFile();
    return (process.env.GEMINI_IMAGE_MODEL || '').trim() || 'gemini-3.1-flash-image';
  },
};
