import { query } from '@/lib/db';
import { deleteImageFromStorage } from './storage';
import crypto from 'crypto';

// Creates a new generation record in the database
export async function createGenerationRecord(params) {
  const id = `gen_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const userId = params.userId || 'guest';
  const model = params.model || 'flux-free';
  const width = params.width || 1024;
  const height = params.height || 1024;
  const seed = params.seed ?? -1;
  const version = params.version || 1;

  const sql = `
    INSERT INTO generations (
      id, user_id, prompt, improved_prompt, negative_prompt,
      model, status, image_url, image_path, width, height,
      seed, duration_ms, parent_id, version, error_message
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    RETURNING *
  `;

  const values = [
    id,
    userId,
    params.prompt,
    params.improvedPrompt || null,
    params.negativePrompt || null,
    model,
    'PROCESSING',
    null,
    null,
    width,
    height,
    seed,
    null,
    params.parentId || null,
    version,
    null,
  ];

  const result = await query(sql, values);
  return result.rows[0];
}

// Marks generation as completed with image URL
export async function updateGenerationCompleted(id, data) {
  const sql = `
    UPDATE generations
    SET status = 'COMPLETED',
        image_url = $1,
        image_path = $2,
        duration_ms = $3,
        error_message = NULL,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $4
  `;
  await query(sql, [data.imageUrl, data.imagePath, data.durationMs, id]);
}

// Marks generation as failed with error message
export async function updateGenerationFailed(id, errorMessage, durationMs) {
  const sql = `
    UPDATE generations
    SET status = 'FAILED',
        error_message = $1,
        duration_ms = $2,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $3
  `;
  await query(sql, [errorMessage, durationMs || null, id]);
}

// Gets a generation record by ID
export async function getGenerationById(id) {
  const sql = `SELECT * FROM generations WHERE id = $1 LIMIT 1`;
  const result = await query(sql, [id]);
  return result.rows[0] || null;
}

// Lists latest generations
export async function listGenerations(params = {}) {
  const limit = params.limit || 50;
  const sql = `
    SELECT * FROM generations
    ORDER BY created_at DESC
    LIMIT $1
  `;
  const result = await query(sql, [limit]);
  return result.rows;
}

// Traces version history (parent -> child generations)
export async function getVersionLineage(id) {
  const current = await getGenerationById(id);
  if (!current) return [];

  // Find root parent
  let root = current;
  const visited = new Set([root.id]);

  while (root.parent_id) {
    if (visited.has(root.parent_id)) break;
    const parent = await getGenerationById(root.parent_id);
    if (!parent) break;
    root = parent;
    visited.add(root.id);
  }

  // Get all descendant versions
  const allResult = await query(`SELECT * FROM generations ORDER BY version ASC, created_at ASC`);
  const allGenerations = allResult.rows;

  const lineageIds = new Set([root.id]);
  let addedNew = true;

  while (addedNew) {
    addedNew = false;
    for (const gen of allGenerations) {
      if (gen.parent_id && lineageIds.has(gen.parent_id) && !lineageIds.has(gen.id)) {
        lineageIds.add(gen.id);
        addedNew = true;
      }
    }
  }

  return allGenerations
    .filter((gen) => lineageIds.has(gen.id))
    .sort((a, b) => (a.version || 1) - (b.version || 1) || new Date(a.created_at) - new Date(b.created_at));
}

// Deletes a generation record
export async function deleteGenerationRecord(id) {
  const record = await getGenerationById(id);
  if (record?.image_path) {
    const filename = record.image_path.split('/').pop();
    if (filename) {
      await deleteImageFromStorage(filename);
    }
  }

  const sql = `DELETE FROM generations WHERE id = $1`;
  await query(sql, [id]);
  return true;
}
