import { Router } from 'express';
import pool from '../db/pool.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (!env.databaseUrl) {
      return res.status(503).json({
        status: 'error',
        db: 'not_configured',
        message: 'DATABASE_URL is not set',
      });
    }

    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', db: 'ok' });
    } catch (err) {
      res.status(503).json({
        status: 'error',
        db: 'unreachable',
        message: err.message,
      });
    }
  })
);

export default router;
