import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as db from '../db';
import { logger } from '../utils/logger';
import { logActivity } from '../utils/activity';

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
}

const JWT_SECRET = process.env.JWT_SECRET;

/* =======================================================
   REGISTER
======================================================= */
export const register = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Validation', message: 'Email and password required' });
        }

        const existing = await db.query('SELECT * FROM users WHERE email = $1', [email]);

        if (existing.rows.length > 0) {
            return res.status(409).json({ error: 'Conflict', message: 'Email already exists' });
        }

        const hash = await bcrypt.hash(password, 10);

        const result = await db.query(
            `INSERT INTO users (email, password_hash, role)
             VALUES ($1, $2, $3)
             RETURNING id, email, role, created_at`,
            [email, hash, 'user']
        );

        const user = result.rows[0];

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(201).json({ ...user, token });

    } catch (err) {
        logger.error('Registration error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   LOGIN
======================================================= */
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Unauthorized', message: 'Invalid credentials' });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password_hash);

        if (!match) {
            return res.status(401).json({ error: 'Unauthorized', message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({ token, role: user.role });

    } catch (err) {
        logger.error('Login error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   CURRENT USER
======================================================= */
export const me = async (req: any, res: Response) => {
    res.json(req.user);
};

/* =======================================================
   ADMIN - GET ALL USERS
======================================================= */
export const getAllUsers = async (req: any, res: Response) => {
    try {
        const result = await db.query(
            'SELECT id, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (err) {
        logger.error('Fetch users error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   ADMIN DASHBOARD STATS
======================================================= */
export const getAdminDashboardStats = async (req: any, res: Response) => {
    try {
        const usersResult = await db.query('SELECT COUNT(*) FROM users');
        const totalUsers = parseInt(usersResult.rows[0].count, 10);

        res.json({
            totalUsers,
            totalTitles: 0,
            flaggedTitles: 0,
            acceptedTitles: 0
        });

    } catch (err) {
        logger.error('Admin stats error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   ADMIN - UPDATE ROLE
======================================================= */
export const updateUserRole = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        const requesterId = req.user?.id;

        const VALID_ROLES = ['ADMIN', 'user'];

        if (!VALID_ROLES.includes(role)) {
            return res.status(400).json({ error: 'Validation', message: 'Invalid role' });
        }

        if (id === requesterId && role !== 'ADMIN') {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'You cannot remove your own ADMIN role'
            });
        }

        const result = await db.query(
            `UPDATE users
             SET role = $1, updated_at = NOW()
             WHERE id = $2
             RETURNING id, email, role, created_at`,
            [role, id]
        );

        await logActivity(requesterId, `ROLE_CHANGE:${role}`, 'user', id);

        res.json(result.rows[0]);

    } catch (err) {
        logger.error('Update role error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   ADMIN - DELETE USER
======================================================= */
export const deleteUser = async (req: any, res: Response) => {
    try {
        const { id } = req.params;
        const requesterId = req.user?.id;

        if (id === requesterId) {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'You cannot delete your own account'
            });
        }

        await db.query('DELETE FROM users WHERE id = $1', [id]);

        await logActivity(requesterId, 'USER_DELETED', 'user', id);

        res.json({ message: 'User deleted successfully' });

    } catch (err) {
        logger.error('Delete user error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   INTERNAL LOGGING
======================================================= */
export const internalLogActivity = async (req: Request, res: Response) => {
    try {
        const { userId, action, entityType, entityId } = req.body;

        await db.query(
            `INSERT INTO activity_logs (user_id, action, entity_type, entity_id)
             VALUES ($1, $2, $3, $4)`,
            [userId, action, entityType || null, entityId || null]
        );

        res.status(201).json({ message: 'Activity logged' });
    } catch (err) {
        logger.error('Internal log error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};

/* =======================================================
   ADMIN - ACTIVITY LOGS (PAGINATED)
======================================================= */
export const getActivityLogs = async (req: any, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 25;
        const offset = (page - 1) * limit;

        const logsResult = await db.query(
            `SELECT 
                al.id,
                al.user_id,
                al.action,
                al.entity_type,
                al.entity_id,
                al.created_at,
                u.email AS user_email
             FROM activity_logs al
             LEFT JOIN users u ON u.id = al.user_id
             ORDER BY al.created_at DESC
             LIMIT $1 OFFSET $2`,
            [limit, offset]
        );

        const countResult = await db.query(`SELECT COUNT(*) FROM activity_logs`);
        const total = parseInt(countResult.rows[0].count, 10);

        res.json({
            logs: logsResult.rows,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        });

    } catch (err) {
        logger.error('Get logs error', { error: err });
        res.status(500).json({ error: 'Internal', message: 'Internal Server Error' });
    }
};