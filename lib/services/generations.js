/**
 * Generation Database Operations Service
 * --------------------------------------
 * Provides parameterized CRUD operations and version lineage tracking
 * for generation records across PostgreSQL and the local fallback data store.
 */

import { query } from '@/lib/db';
import { deleteImageFromStorage } from './storage';
import crypto from 'crypto';

/**
 * Creates an initial generation record with 'PROCESSING' status.
 * 
 * @param {Object} params - Generation options
 * @returns {Promise<Object>} The newly created generation record
 */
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

/**
 * Updates a generation record to 'COMPLETED' status upon successful synthesis.
 * 
 * @param {string} id - Generation record ID
 * @param {Object} data - Result metadata (imageUrl, imagePath, durationMs)
 */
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

/**
 * Updates a generation record to 'FAILED' status with the error description.
 * 
 * @param {string} id - Generation record ID
 * @param {string} errorMessage - User-friendly error message
 * @param {number} [durationMs] - Elapsed time before failure
 */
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

/**
 * Retrieves a single generation record by its unique ID.
 * 
 * @param {string} id - Generation ID
 * @returns {Promise<Object | null>} The generation record or null
 */
export async function getGenerationById(id) {
  const sql = `SELECT * FROM generations WHERE id = $1 LIMIT 1`;
  const result = await query(sql, [id]);
  return result.rows[0] || null;
}

/**
 * Retrieves a list of generation records ordered from newest to oldest.
 * 
 * @param {Object} [params] - Query options (limit, userId, status)
 * @returns {Promise<Array>} List of generation records
 */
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

/**
 * Retrieves the full version lineage tree for a generation record.
 * Traces up to the root original parent (v1) and collects all descendant edits.
 * 
 * @param {string} id - Any generation ID in the lineage chain
 * @returns {Promise<Array>} Ordered list of generation versions [v1, v2, v3, ...]
 */
export async function getVersionLineage(id) {
  const current = await getGenerationById(id);
  if (!current) return [];

  // 1. Trace backwards to find the root ancestor
  let root = current;
  const visited = new Set([root.id]);

  while (root.parent_id) {
    if (visited.has(root.parent_id)) break; // Prevent cyclic references
    const parent = await getGenerationById(root.parent_id);
    if (!parent) break;
    root = parent;
    visited.add(root.id);
  }

  // 2. Fetch all generations to reconstruct descendant tree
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

  // 3. Filter and sort lineage records by version number
  const lineage = allGenerations
    .filter((gen) => lineageIds.has(gen.id))
    .sort((a, b) => (a.version || 1) - (b.version || 1) || new Date(a.created_at) - new Date(b.created_at));

  return lineage;
}

/**
 * Deletes a generation record and safely removes its associated image file from disk.
 * 
 * @param {string} id - Generation ID
 * @returns {Promise<boolean>} True if record was deleted
 */
export async function deleteGenerationRecord(id) {
  const record = await getGenerationById(id);
  if (record && record.image_path) {
    const filename = record.image_path.split('/').pop();
    if (filename) {
      await deleteImageFromStorage(filename);
    }
  }

  const sql = `DELETE FROM generations WHERE id = $1`;
  await query(sql, [id]);
  return true;
}
