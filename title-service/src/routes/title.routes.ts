import { Router } from 'express';
import * as titleController from '../controllers/title.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticateToken, titleController.createTitle);
router.get('/', authenticateToken, titleController.getTitles);
router.get('/all-stats', authenticateToken, titleController.getAllTitleStats);
router.get('/:id', authenticateToken, titleController.getTitleById);
router.post('/bulk-delete', authenticateToken, titleController.bulkDeleteTitles);
router.delete('/:id', authenticateToken, titleController.deleteTitle);

export default router;
