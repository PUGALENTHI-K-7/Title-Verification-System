import { Response } from 'express';
import axios from 'axios';
import * as db from '../db';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

const SIMILARITY_SERVICE_URL =
  process.env.SIMILARITY_SERVICE_URL || 'http://similarity-service:3003';

// Threshold in decimal form (0.6 = 60%)
const SIMILARITY_THRESHOLD = parseFloat(
  process.env.SIMILARITY_THRESHOLD || '0.6'
);

// ==============================
// ✅ CREATE TITLE
// ==============================
export const createTitle = async (req: AuthRequest, res: Response) => {
  try {
    const { title_text } = req.body;
    const userId = req.user?.id;

    if (!title_text) {
      return res.status(400).json({
        error: 'Validation',
        message: 'title_text is required',
      });
    }

    // 1️⃣ Fetch existing titles
    const titlesResult = await db.query(
      'SELECT title_text FROM titles'
    );

    const existingTitles: string[] = titlesResult.rows.map(
      (row: any) => row.title_text
    );

    // 2️⃣ Call Similarity Service
    let similarityScore = 0; // stored in DB as 0–1

    try {
      const simResponse = await axios.post(
        `${SIMILARITY_SERVICE_URL}/similarity/check`,
        {
          newTitle: title_text,
          existingTitles,
        }
      );

      // similarity-service returns percentage (e.g., 85.3)
      const similarityPercentage: number =
        simResponse.data.similarity || 0;

      // Convert to 0–1 scale for DB storage
      similarityScore = similarityPercentage / 100;

    } catch (error) {
      logger.error('Similarity Service Error:', { error });

      return res.status(503).json({
        error: 'ServiceUnavailable',
        message: 'Similarity Service unavailable',
      });
    }

    // 3️⃣ Decide Status
    const status =
      similarityScore >= SIMILARITY_THRESHOLD
        ? 'FLAGGED'
        : 'ACCEPTED';

    const matchPercentage = (similarityScore * 100).toFixed(1);

    // 4️⃣ Save to DB
    const result = await db.query(
      `INSERT INTO titles (user_id, title_text, similarity_score, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, title_text, similarityScore, status]
    );

    // 5️⃣ Return Clean Response
    res.status(201).json({
      ...result.rows[0],
      matchPercentage: `${matchPercentage}%`,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Internal',
      message: 'Internal Server Error',
    });
  }
};

// ==============================
// ✅ GET ALL TITLES
// ==============================
export const getTitles = async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query(
      'SELECT * FROM titles ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Internal',
      message: 'Internal Server Error',
    });
  }
};

// ==============================
// ✅ GET TITLE BY ID
// ==============================
export const getTitleById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM titles WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Title not found',
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Internal',
      message: 'Internal Server Error',
    });
  }
};

// ==============================
// ✅ DELETE TITLE
// ==============================
export const deleteTitle = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // 1. Fetch title to check ownership
    const titleResult = await db.query('SELECT * FROM titles WHERE id = $1', [id]);

    if (titleResult.rows.length === 0) {
      return res.status(404).json({
        error: 'NotFound',
        message: 'Title not found',
      });
    }

    const title = titleResult.rows[0];

    // 2. Perform RBAC Check
    // Admin can delete anything. User can only delete their own.
    if (userRole !== 'ADMIN' && title.user_id !== userId) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You are not authorized to delete this title',
      });
    }

    // 3. Delete
    await db.query('DELETE FROM titles WHERE id = $1', [id]);

    res.json({ message: 'Title deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Internal',
      message: 'Internal Server Error',
    });
  }
};

// ==============================
// ✅ BULK DELETE TITLES
// ==============================
export const bulkDeleteTitles = async (req: AuthRequest, res: Response) => {
  try {
    const { ids } = req.body;
    const userRole = req.user?.role;
    const userId = req.user?.id;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "No IDs provided" });
    }

    // RBAC: Only ADMIN can use bulk delete
    if (userRole !== 'ADMIN') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Only admins can perform bulk operations',
      });
    }

    // 1️⃣ Delete Titles
    await db.query(
      `DELETE FROM titles WHERE id = ANY($1::uuid[])`,
      [ids]
    );

    // 2️⃣ 🔥 LOG THE ACTION (CALL USER SERVICE)
    try {
      await axios.post(
        `http://user-service:3001/auth/internal/activity-log`,
        {
          userId,
          action: 'BULK_DELETE_TITLES',
          entityType: 'title',
          entityId: null
        }
      );
    } catch (logError) {
      console.error("Logging failed:", logError);
    }

    res.json({ message: "Selected titles deleted" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ==============================
// ✅ ALL TITLE STATS (Internal - for Admin Dashboard)
// ==============================
export const getAllTitleStats = async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query(`
      SELECT
        COUNT(*) AS "totalTitles",
        COUNT(CASE WHEN status = 'FLAGGED' THEN 1 END) AS "flaggedTitles",
        COUNT(CASE WHEN status = 'ACCEPTED' THEN 1 END) AS "acceptedTitles"
      FROM titles
    `);

    const row = result.rows[0];
    res.json({
      totalTitles: parseInt(row.totalTitles, 10),
      flaggedTitles: parseInt(row.flaggedTitles, 10),
      acceptedTitles: parseInt(row.acceptedTitles, 10),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Internal',
      message: 'Internal Server Error',
    });
  }
};
