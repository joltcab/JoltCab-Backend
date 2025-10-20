/**
 * Image Quality Verification Routes
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const imageQualityService = require('../services/imageQualityService');

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB max
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image files are allowed'), false);
        }
        cb(null, true);
    }
});

/**
 * POST /api/verification/quality/check
 * Check image quality before processing
 */
router.post('/check', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const results = await imageQualityService.checkQuality(req.file.buffer);

        res.json({
            success: results.passed,
            results: results,
            message: results.passed 
                ? 'Image quality is acceptable' 
                : 'Image quality issues detected'
        });
    } catch (error) {
        console.error('Image quality check error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/quality/enhance
 * Enhance image quality
 */
router.post('/enhance', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const enhancedImage = await imageQualityService.enhanceImage(req.file.buffer);

        res.set('Content-Type', 'image/jpeg');
        res.send(enhancedImage);
    } catch (error) {
        console.error('Image enhancement error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/quality/batch
 * Check multiple images at once
 */
router.post('/batch', upload.array('images', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No image files provided'
            });
        }

        const results = await Promise.all(
            req.files.map(async (file, index) => {
                try {
                    const result = await imageQualityService.checkQuality(file.buffer);
                    return {
                        index: index,
                        filename: file.originalname,
                        passed: result.passed,
                        issues: result.issues,
                        scores: result.scores
                    };
                } catch (error) {
                    return {
                        index: index,
                        filename: file.originalname,
                        passed: false,
                        error: error.message
                    };
                }
            })
        );

        const allPassed = results.every(r => r.passed);

        res.json({
            success: allPassed,
            totalImages: results.length,
            passedCount: results.filter(r => r.passed).length,
            failedCount: results.filter(r => !r.passed).length,
            results: results
        });
    } catch (error) {
        console.error('Batch quality check error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
