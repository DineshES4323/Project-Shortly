import express from 'express';
import { createShortUrl, getAllUrls, deleteUrl, toggleUrlStatus } from '../controllers/urlController.js';
import protect from '../middleware/authMiddleware.js';
import { validateUrlInput } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/create', protect, validateUrlInput, createShortUrl);
router.get('/all', protect, getAllUrls);
router.delete('/:id', protect, deleteUrl);
router.patch('/:id/toggle', protect, toggleUrlStatus);

export default router;
