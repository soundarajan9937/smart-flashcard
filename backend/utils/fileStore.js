import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

const EMPTY_STORE = {
  questions: [],
  flashcards: [],
  testAttempts: [],
  profiles: {},
};

const ensureStoreFile = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify(EMPTY_STORE, null, 2), 'utf8');
  }
};

export const generateId = () => crypto.randomUUID();

export const readStore = () => {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
      testAttempts: Array.isArray(parsed.testAttempts) ? parsed.testAttempts : [],
      profiles: parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {},
    };
  } catch (err) {
    console.error('[FileStore Read Error]:', err.message);
    return { ...EMPTY_STORE };
  }
};

export const writeStore = (data) => {
  ensureStoreFile();
  const tempFile = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, STORE_FILE);
};

export const updateStore = (mutator) => {
  const store = readStore();
  const result = mutator(store);
  writeStore(store);
  return result;
};

export const getOrCreateProfile = (clientId) => {
  return updateStore((store) => {
    if (!store.profiles[clientId]) {
      store.profiles[clientId] = {
        clientId,
        name: 'Learner',
        dailyGoal: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
    return store.profiles[clientId];
  });
};
