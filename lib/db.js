import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

let pool = null;
let schemaInitialized = false;

// Connect to Postgres if DATABASE_URL is set
if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
      connectionTimeoutMillis: 5000,
    });
  } catch (err) {
    console.log('Postgres connection failed, using local store:', err.message);
    pool = null;
  }
}

// File path for the local JSON backup store
const getFallbackPath = () => {
  const isVercel = process.env.VERCEL === '1' || (process.env.NODE_ENV === 'production' && !process.env.STORAGE_PATH);
  let dir = process.env.STORAGE_PATH || (isVercel ? '/tmp/storage' : path.join(process.cwd(), 'storage'));

  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      dir = '/tmp/storage';
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }
  return path.join(dir, 'data_store.json');
};

const readFallbackStore = () => {
  const filePath = getFallbackPath();
  if (!fs.existsSync(filePath)) {
    return { generations: {}, evaluations: {}, jobs: {} };
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { generations: {}, evaluations: {}, jobs: {} };
  }
};

const writeFallbackStore = (data) => {
  const filePath = getFallbackPath();
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.log('Error writing local data store:', err.message);
  }
};

// Creates tables if schema.sql exists
export async function initDbSchema() {
  if (schemaInitialized || !pool) return;

  try {
    const schemaPath = path.join(process.cwd(), 'lib', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf-8');
      await pool.query(sql);
      schemaInitialized = true;
    }
  } catch (err) {
    console.log('Schema init error:', err.message);
  }
}

// Executes query against Postgres or falls back to local JSON store
export async function query(text, params = []) {
  if (pool) {
    try {
      if (!schemaInitialized) {
        await initDbSchema();
      }
      return await pool.query(text, params);
    } catch (err) {
      console.log('Postgres query error, falling back to local store:', err.message);
    }
  }

  return handleFallbackQuery(text, params);
}

function handleFallbackQuery(text, params = []) {
  const store = readFallbackStore();
  const normalized = text.trim().toUpperCase();

  // Insert generation
  if (normalized.startsWith('INSERT INTO GENERATIONS')) {
    const [
      id,
      user_id,
      prompt,
      improved_prompt,
      negative_prompt,
      model,
      status,
      image_url,
      image_path,
      width,
      height,
      seed,
      duration_ms,
      parent_id,
      version,
      error_message,
    ] = params;

    const item = {
      id,
      user_id: user_id || 'guest',
      prompt,
      improved_prompt: improved_prompt || null,
      negative_prompt: negative_prompt || null,
      model: model || 'flux-free',
      status: status || 'QUEUED',
      image_url: image_url || null,
      image_path: image_path || null,
      width: width || 1024,
      height: height || 1024,
      seed: seed || -1,
      duration_ms: duration_ms || null,
      parent_id: parent_id || null,
      version: version || 1,
      error_message: error_message || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    store.generations[id] = item;
    writeFallbackStore(store);
    return {
      rows: [item],
      command: 'INSERT',
      rowCount: 1,
    };
  }

  // Update generation
  if (normalized.startsWith('UPDATE GENERATIONS')) {
    const id = params[params.length - 1];
    if (store.generations[id]) {
      if (normalized.includes("STATUS = 'FAILED'")) {
        store.generations[id].status = 'FAILED';
        store.generations[id].error_message = params[0];
        store.generations[id].duration_ms = params[1];
      } else if (normalized.includes("STATUS = 'COMPLETED'")) {
        store.generations[id].status = 'COMPLETED';
        store.generations[id].image_url = params[0];
        store.generations[id].image_path = params[1];
        store.generations[id].duration_ms = params[2];
        store.generations[id].error_message = null;
      }
      store.generations[id].updated_at = new Date().toISOString();
      writeFallbackStore(store);
      return {
        rows: [store.generations[id]],
        command: 'UPDATE',
        rowCount: 1,
      };
    }
  }

  // Select generations
  if (normalized.startsWith('SELECT') && normalized.includes('GENERATIONS')) {
    const list = Object.values(store.generations);
    list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // By ID
    if (params.length === 1 && typeof params[0] === 'string' && store.generations[params[0]]) {
      return {
        rows: [store.generations[params[0]]],
        command: 'SELECT',
        rowCount: 1,
      };
    }

    return {
      rows: list,
      command: 'SELECT',
      rowCount: list.length,
    };
  }

  // Delete generation
  if (normalized.startsWith('DELETE FROM GENERATIONS')) {
    const id = params[0];
    if (store.generations[id]) {
      const deleted = store.generations[id];
      delete store.generations[id];
      writeFallbackStore(store);
      return {
        rows: [deleted],
        command: 'DELETE',
        rowCount: 1,
      };
    }
  }

  return {
    rows: [],
    command: 'UNKNOWN',
    rowCount: 0,
  };
}

export default pool;
