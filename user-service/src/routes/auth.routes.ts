import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/admin.middleware';

const router = Router();

/**
 * Public Routes
 */
router.post('/register', authController.register);
router.post('/login', authController.login);

/**
 * Authenticated User Route
 */
router.get('/me', authenticateToken, authController.me);

/**
 * 🔐 Admin Only Route
 * Get all users
 */
router.get(
  '/admin/users',
  authenticateToken,
  requireAdmin,
  authController.getAllUsers
);

/**
 * 🔐 Admin Only Route
 * Admin Dashboard stats
 */
router.get(
  '/admin/dashboard',
  authenticateToken,
  requireAdmin,
  authController.getAdminDashboardStats
);

/**
 * 🔐 Admin Only — Update user role
 */
router.patch(
  '/admin/users/:id/role',
  authenticateToken,
  requireAdmin,
  authController.updateUserRole
);

/**
 * 🔐 Admin Only — Delete user
 */
router.delete(
  '/admin/users/:id',
  authenticateToken,
  requireAdmin,
  authController.deleteUser
);

/**
 * 🔐 Admin Only — Activity logs (paginated)
 */
router.get(
  '/admin/activity-logs',
  authenticateToken,
  requireAdmin,
  authController.getActivityLogs
);

/**
 * 🔒 INTERNAL ROUTE (Service-to-Service Logging)
 * This is NOT exposed to frontend
 */
router.post(
  '/internal/activity-log',
  authController.internalLogActivity
);

export default router;
