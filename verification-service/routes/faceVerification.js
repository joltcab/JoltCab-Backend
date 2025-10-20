/**
 * Face Verification Routes
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const faceVerificationService = require('../services/faceVerificationService');

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB max
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image files are allowed'), false);
        }
        cb(null, true);
    }
});

/**
 * POST /api/verification/face/compare
 * Compare two faces (license photo vs selfie)
 */
router.post('/compare', upload.fields([
    { name: 'sourceImage', maxCount: 1 },
    { name: 'targetImage', maxCount: 1 }
]), async (req, res) => {
    try {
        if (!req.files.sourceImage || !req.files.targetImage) {
            return res.status(400).json({
                success: false,
                error: 'Both source and target images are required'
            });
        }

        const sourceBuffer = req.files.sourceImage[0].buffer;
        const targetBuffer = req.files.targetImage[0].buffer;

        const result = await faceVerificationService.compareFaces(sourceBuffer, targetBuffer);

        res.json({
            success: result.match,
            ...result
        });
    } catch (error) {
        console.error('Face comparison error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/face/detect
 * Detect faces in an image
 */
router.post('/detect', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const result = await faceVerificationService.detectFaces(req.file.buffer);

        res.json(result);
    } catch (error) {
        console.error('Face detection error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/face/validate-profile
 * Validate profile photo quality
 */
router.post('/validate-profile', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const result = await faceVerificationService.validateProfilePhoto(req.file.buffer);

        res.json(result);
    } catch (error) {
        console.error('Profile validation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/face/extract-from-license
 * Extract face from driver's license
 */
router.post('/extract-from-license', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const result = await faceVerificationService.extractFaceFromLicense(req.file.buffer);

        res.json(result);
    } catch (error) {
        console.error('Face extraction error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/face/verify-driver
 * Complete driver verification (license + profile photo)
 */
router.post('/verify-driver', upload.fields([
    { name: 'licenseImage', maxCount: 1 },
    { name: 'profileImage', maxCount: 1 }
]), async (req, res) => {
    try {
        if (!req.files.licenseImage || !req.files.profileImage) {
            return res.status(400).json({
                success: false,
                error: 'Both license and profile images are required'
            });
        }

        const licenseBuffer = req.files.licenseImage[0].buffer;
        const profileBuffer = req.files.profileImage[0].buffer;

        const result = await faceVerificationService.verifyDriver(licenseBuffer, profileBuffer);

        res.json(result);
    } catch (error) {
        console.error('Driver verification error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/face/liveness
 * Verify liveness (real person vs photo/video)
 */
router.post('/liveness', upload.single('video'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No video file provided'
            });
        }

        const sessionId = req.body.sessionId || Date.now().toString();
        const result = await faceVerificationService.verifyLiveness(sessionId, req.file.buffer);

        res.json(result);
    } catch (error) {
        console.error('Liveness verification error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
