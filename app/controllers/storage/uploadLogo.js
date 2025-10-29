/**
 * Upload Logo/Certificate Controllers
 */

const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ storage });

exports.uploadLogoMiddleware = upload.single('logo');
exports.uploadCertificateMiddleware = upload.single('certificate');

exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No logo uploaded' });

    return res.json({ success: true, logo_url: `/uploads/${req.file.filename}` });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.uploadIosCertificate = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No certificate uploaded' });

    return res.json({ success: true, certificate_path: `/uploads/${req.file.filename}` });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
