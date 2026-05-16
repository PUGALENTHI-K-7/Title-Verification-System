import { Router } from 'express';
import { checkSimilarity } from '../controllers/similarity.controller';

const router = Router();

router.post('/check', checkSimilarity);

export default router;
