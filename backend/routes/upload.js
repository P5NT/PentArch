import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 20MB limit
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

router.post('/', authenticateToken, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      console.error('MULTER ERROR:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'File too large. Max 20MB.' });
      }
      return res.status(400).json({ error: err.message });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
      }

      console.log('Uploading to Cloudinary:', req.file.originalname, req.file.size, 'bytes');

      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

      const result = await cloudinary.uploader.upload(dataURI, {
        folder: 'p3ntagon',
        resource_type: 'auto'
      });

      console.log('Cloudinary success:', result.secure_url);
      res.json({ url: result.secure_url });
    } catch (error) {
      console.error('CLOUDINARY ERROR:', error);
      res.status(500).json({ error: error.message || 'Upload failed.' });
    }
  });
});

export default router;