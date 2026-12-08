import dotenv from 'dotenv';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const backendEnvPath = resolve(currentDir, '../../.env');
const rootEnvPath = resolve(currentDir, '../../../.env');

// Load backend/.env first, then fall back to repo-root .env without overwriting existing vars.
dotenv.config({ path: backendEnvPath });
dotenv.config({ path: rootEnvPath });
