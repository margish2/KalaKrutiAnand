const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
const maxFileSize = parseInt(process.env.MAX_FILE_SIZE || 10 * 1024 * 1024, 10);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${base || 'upload'}-${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image uploads are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxFileSize },
});

const paymentProofUpload = upload.fields([
  { name: 'screenshot', maxCount: 1 },
  { name: 'file', maxCount: 1 },
]);

router.post('/payment-screenshot', paymentProofUpload, (req, res) => {
  try {
    const file = req.files?.screenshot?.[0] || req.files?.file?.[0];

    if (!file) {
      return res.status(400).json({ success: false, error: 'Screenshot file is required' });
    }

    const publicUrl = `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;

    res.json({
      success: true,
      message: 'File uploaded successfully',
      url: publicUrl,
      path: `/uploads/${file.filename}`,
      filename: file.filename,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, error: error.message || 'Upload failed' });
  }
});

module.exports = {
  router,
  paymentProofUpload,
  uploadDir,
};
