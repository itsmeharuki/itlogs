import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const envPath = resolve(root, process.env.BLOCKCHAIN_ENV_FILE || '.env');
export const envFile = {};

if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());

        if (match) {
            envFile[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
        }
    }
}

export function setting(key, fallback = '') {
    return (process.env[key] ?? envFile[key] ?? fallback).trim();
}
export const artifactPath = resolve(
    root,
    setting('BLOCKCHAIN_ARTIFACT_PATH', 'resources/blockchain/EggBatch.json'),
);
