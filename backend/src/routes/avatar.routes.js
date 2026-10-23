// src/routes/avatar.routes.js
// Routes just wire URLs to controllers + attach middlewares.
// No logic here either.

import { Router } from 'express';
import multer from 'multer';
import * as avatarController from '../controllers/avatar.controller.js';

const router = Router();

// Multer config: keep file in memory as Buffer, don't touch disk yet.
// The service decides what to do with it (save locally or ship to S3).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    allowed.includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error('Only JPEG, PNG, WebP allowed'));
  },
});

router.post('/:userId',            upload.single('avatar'), avatarController.uploadAvatar);
router.get('/:userId',                                       avatarController.getAvatar);
router.delete('/:userId',                                    avatarController.deleteAvatar);
router.get('/jobs/:jobId/status',                            avatarController.getJobStatus);

export default router;