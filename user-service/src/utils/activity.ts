import * as db from '../db';

/**
 * Centralized activity logging helper.
 * Call this after any significant action to create an audit trail.
 */
export const logActivity = async (
    userId: string,
    action: string,
    entityType?: string,
    entityId?: string
): Promise<void> => {
    try {
        await db.query(
            `INSERT INTO activity_logs (user_id, action, entity_type, entity_id)
             VALUES ($1, $2, $3, $4)`,
            [userId, action, entityType ?? null, entityId ?? null]
        );
    } catch (err) {
        // Non-fatal: log error but don't throw — never block main operation
        console.error('[logActivity] Failed to write activity log:', err);
    }
};
