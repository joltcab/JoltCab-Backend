/**
 * Upload File Controller (S3/Local)
 */

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

exports.uploadMiddleware = upload.single('file');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });

    const fileUrl = `/uploads/${req.file.filename}`;

    return res.json({ success: true, file: { url: fileUrl, filename: req.file.filename, size: req.file.size } });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
