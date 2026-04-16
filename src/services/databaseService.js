import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultDatabase } from '../data/defaultDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DB_PATH = path.join(ROOT_DIR, 'data', 'db.json');

let writeQueue = Promise.resolve();

export async function readDatabase() {
  try {
    const content = await readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(content);
    return normalizeDatabase(parsed);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeDatabase(defaultDatabase);
      return structuredClone(defaultDatabase);
    }

    throw new Error(`Nao foi possivel ler o banco JSON: ${error.message}`);
  }
}

export async function writeDatabase(data) {
  const normalized = normalizeDatabase(data);

  writeQueue = writeQueue.then(async () => {
    await mkdir(path.dirname(DB_PATH), { recursive: true });
    const tmpPath = `${DB_PATH}.tmp`;
    await writeFile(tmpPath, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
    await rename(tmpPath, DB_PATH);
  });

  return writeQueue;
}

export async function updateDatabase(updater) {
  const db = await readDatabase();
  const result = await updater(db);
  await writeDatabase(db);
  return result;
}

function normalizeDatabase(data) {
  return {
    guilds: data?.guilds && typeof data.guilds === 'object' ? data.guilds : {},
    combats: data?.combats && typeof data.combats === 'object' ? data.combats : {}
  };
}
