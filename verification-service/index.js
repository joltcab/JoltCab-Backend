/**
 * JoltCab Document Verification Microservice
 * AI-powered document verification using AWS Rekognition, Google Cloud Vision, and DMV APIs
 * 
 * This service runs independently and can be scaled horizontally
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.VERIFICATION_SERVICE_PORT || 5004;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Routes
app.use('/api/verification/quality', require('./routes/imageQuality'));
app.use('/api/verification/license', require('./routes/licenseVerification'));
app.use('/api/verification/vehicle', require('./routes/vehicleVerification'));
app.use('/api/verification/insurance', require('./routes/insuranceVerification'));
app.use('/api/verification/face', require('./routes/faceVerification'));
app.use('/api/verification/liveness', require('./routes/livenessDetection'));
app.use('/api/verification/ongoing', require('./routes/ongoingVerification'));

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'JoltCab Verification Service',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal server error',
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 JoltCab Verification Service running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
