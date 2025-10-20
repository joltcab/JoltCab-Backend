/**
 * Background Check Routes
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const backgroundCheckService = require('../services/backgroundCheckService');

/**
 * POST /api/verification/background-check/create
 * Initiate background check for driver
 */
router.post('/create', [
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('phone').notEmpty(),
    body('dateOfBirth').isDate(),
    body('ssn').optional(),
    body('licenseNumber').notEmpty(),
    body('licenseState').notEmpty(),
    body('address').optional(),
    body('city').optional(),
    body('state').optional(),
    body('zipcode').optional()
], async (req, res) => {
    try {
        // Validate input
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const driverData = {
            firstName: req.body.firstName,
            middleName: req.body.middleName,
            lastName: req.body.lastName,
            email: req.body.email,
            phone: req.body.phone,
            dateOfBirth: req.body.dateOfBirth,
            ssn: req.body.ssn,
            licenseNumber: req.body.licenseNumber,
            licenseState: req.body.licenseState,
            address: req.body.address,
            city: req.body.city,
            state: req.body.state,
            zipcode: req.body.zipcode
        };

        const result = await backgroundCheckService.createBackgroundCheck(driverData);

        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        console.error('Background check creation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/verification/background-check/status/:reportId
 * Get background check status
 */
router.get('/status/:reportId', async (req, res) => {
    try {
        const { reportId } = req.params;
        const provider = req.query.provider || process.env.BACKGROUND_CHECK_PROVIDER || 'checkr';

        const result = await backgroundCheckService.getBackgroundCheckStatus(reportId, provider);

        res.json({
            success: true,
            ...result
        });
    } catch (error) {
        console.error('Status check error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/background-check/evaluate
 * Evaluate background check results
 */
router.post('/evaluate', async (req, res) => {
    try {
        const statusData = req.body;

        if (!statusData.provider || !statusData.status) {
            return res.status(400).json({
                success: false,
                error: 'Provider and status data required'
            });
        }

        const evaluation = backgroundCheckService.evaluateBackgroundCheck(statusData);

        res.json({
            success: true,
            evaluation: evaluation
        });
    } catch (error) {
        console.error('Evaluation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/verification/background-check/webhook
 * Webhook endpoint for background check updates
 */
router.post('/webhook', async (req, res) => {
    try {
        const webhookData = req.body;
        
        console.log('Background check webhook received:', {
            provider: req.query.provider,
            event: webhookData.type || webhookData.event,
            reportId: webhookData.id || webhookData.report_id,
            timestamp: new Date().toISOString()
        });

        // TODO: Process webhook data
        // - Update database
        // - Send notifications
        // - Trigger next steps in verification flow

        res.json({
            success: true,
            message: 'Webhook received'
        });
    } catch (error) {
        console.error('Webhook processing error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/verification/background-check/providers
 * Get list of supported background check providers
 */
router.get('/providers', (req, res) => {
    res.json({
        success: true,
        providers: [
            {
                id: 'checkr',
                name: 'Checkr',
                description: 'Most popular for rideshare/delivery',
                turnaround: '1-3 business days',
                cost: '$35-50',
                recommended: true
            },
            {
                id: 'certn',
                name: 'Certn',
                description: 'Canadian & US drivers',
                turnaround: '1-2 business days',
                cost: '$25-40',
                recommended: false
            },
            {
                id: 'goodhire',
                name: 'GoodHire',
                description: 'Comprehensive checks',
                turnaround: '1-3 business days',
                cost: '$30-45',
                recommended: false
            },
            {
                id: 'sterling',
                name: 'Sterling',
                description: 'Enterprise-level checks',
                turnaround: '2-5 business days',
                cost: '$40-60',
                recommended: false
            }
        ]
    });
});

/**
 * GET /api/verification/background-check/requirements
 * Get background check requirements
 */
router.get('/requirements', (req, res) => {
    res.json({
        success: true,
        requirements: {
            required_fields: [
                'firstName',
                'lastName',
                'email',
                'phone',
                'dateOfBirth',
                'licenseNumber',
                'licenseState'
            ],
            optional_fields: [
                'middleName',
                'ssn',
                'address',
                'city',
                'state',
                'zipcode'
            ],
            checks_performed: [
                'Criminal Record Search (7 years)',
                'Motor Vehicle Report (MVR)',
                'SSN Trace & Verification',
                'Sex Offender Registry',
                'Global Watchlist Search',
                'County & National Criminal Search'
            ],
            disqualifying_factors: {
                automatic_rejection: [
                    'Felony conviction (violent crimes)',
                    'Sex offender registry match',
                    'Active warrant',
                    'DUI/DWI in last 7 years',
                    'Reckless driving in last 3 years',
                    'License suspension in last 3 years',
                    'More than 3 moving violations in 3 years',
                    'Terrorist watchlist match'
                ],
                manual_review: [
                    'Misdemeanor conviction (case by case)',
                    'Old felony (10+ years, non-violent)',
                    'Minor traffic violations',
                    'Disputed records'
                ]
            }
        }
    });
});

module.exports = router;
