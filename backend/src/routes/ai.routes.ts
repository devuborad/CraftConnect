import { Router } from 'express';
import multer from 'multer';
import { enhanceProductImage, generateCatalogue, craftMateChat, generateDescriptions, generatePricing } from '../controllers/ai.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware.js';

const ALLOWED_IMAGE_MIMETYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/jfif',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
  'image/avif',
]);

const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|jfif|png|webp|gif|heic|heif|avif)$/i;

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (_req, file, cb) => {
    const mime = (file.mimetype || '').toLowerCase().split(';')[0].trim();
    const isAllowedMime = ALLOWED_IMAGE_MIMETYPES.has(mime) || mime.startsWith('image/');
    const isOctetWithImageExt =
      (!mime || mime === 'application/octet-stream' || mime === 'binary/octet-stream') &&
      ALLOWED_IMAGE_EXTENSIONS.test(file.originalname || '');

    if (isAllowedMime || isOctetWithImageExt) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid image format (${mime || 'unknown'}). Allowed formats: JPEG, PNG, WEBP.`));
    }
  },
});

const router = Router();

const handleImageUpload = (req: any, res: any, next: any) => {
  upload.single('image')(req, res, (err: any) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({ success: false, message: 'Image file size exceeds maximum limit of 10 MB.' });
        return;
      }
      res.status(400).json({ success: false, message: err.message || 'Invalid image upload payload.' });
      return;
    }
    next();
  });
};

router.post('/image-enhance', optionalAuth, handleImageUpload, enhanceProductImage);
router.post('/catalog', optionalAuth, handleImageUpload, generateCatalogue);
router.post('/catalogue', optionalAuth, handleImageUpload, generateCatalogue);
router.post('/descriptions', generateDescriptions);
router.post('/pricing', optionalAuth, generatePricing);
router.post('/chat', craftMateChat);

export default router;
