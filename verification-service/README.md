# JoltCab Verification Service

AI-powered document verification microservice for driver onboarding.

## 🚀 Features

- **Image Quality Verification** - AI-based blur, brightness, and edge detection
- **Face Recognition** - AWS Rekognition integration with 95%+ accuracy
- **Background Checks** - Checkr, Certn, GoodHire, Sterling integration
- **DMV Verification** - AAMVA API integration (coming soon)
- **Vehicle Verification** - NMVTIS integration (coming soon)
- **Insurance Verification** - Real-time policy validation (coming soon)
- **Liveness Detection** - Prevent photo/video fraud
- **Scalable Architecture** - Microservice design, horizontally scalable

## 📋 Prerequisites

- Node.js 16+
- MongoDB
- Redis
- AWS Account (for Rekognition)
- Background Check Provider Account (Checkr recommended)

## 🔧 Installation

1. **Install dependencies:**
```bash
cd verification-service
npm install
```

2. **Configure environment variables:**
```bash
cp .env.example .env
# Edit .env with your API keys
```

3. **Start the service:**
```bash
# Development
npm run dev

# Production
npm start
```

## 🌐 API Endpoints

### Image Quality

**POST** `/api/verification/quality/check`
- Check image quality before processing
- Body: `multipart/form-data` with `image` field
- Returns: Quality assessment with issues

**POST** `/api/verification/quality/enhance`
- Enhance image quality
- Body: `multipart/form-data` with `image` field
- Returns: Enhanced image

**POST** `/api/verification/quality/batch`
- Check multiple images at once
- Body: `multipart/form-data` with `images[]` field
- Returns: Batch quality results

### Face Verification

**POST** `/api/verification/face/compare`
- Compare two faces (license vs selfie)
- Body: `multipart/form-data` with `sourceImage` and `targetImage`
- Returns: Match result with confidence score

**POST** `/api/verification/face/detect`
- Detect faces in an image
- Body: `multipart/form-data` with `image` field
- Returns: Face details and attributes

**POST** `/api/verification/face/validate-profile`
- Validate profile photo quality
- Body: `multipart/form-data` with `image` field
- Returns: Validation result with issues

**POST** `/api/verification/face/verify-driver`
- Complete driver verification
- Body: `multipart/form-data` with `licenseImage` and `profileImage`
- Returns: Complete verification result

**POST** `/api/verification/face/liveness`
- Verify liveness (real person vs photo)
- Body: `multipart/form-data` with `video` field
- Returns: Liveness check result

### Background Check

**POST** `/api/verification/background-check/create`
- Initiate background check
- Body: JSON with driver information
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "dateOfBirth": "1990-01-15",
  "ssn": "123456789",
  "licenseNumber": "DL123456",
  "licenseState": "GA"
}
```
- Returns: Background check ID and status

**GET** `/api/verification/background-check/status/:reportId`
- Get background check status
- Query params: `provider` (optional)
- Returns: Detailed status and results

**POST** `/api/verification/background-check/evaluate`
- Evaluate background check results
- Body: Status data from provider
- Returns: Evaluation with approval recommendation

**GET** `/api/verification/background-check/providers`
- Get list of supported providers
- Returns: Provider information and pricing

**GET** `/api/verification/background-check/requirements`
- Get background check requirements
- Returns: Required fields and disqualifying factors

## 🔐 Authentication

All endpoints require authentication. Include JWT token in header:
```
Authorization: Bearer <token>
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# Test image quality
curl -X POST http://localhost:5004/api/verification/quality/check \
  -F "image=@/path/to/image.jpg"

# Test face comparison
curl -X POST http://localhost:5004/api/verification/face/compare \
  -F "sourceImage=@/path/to/license.jpg" \
  -F "targetImage=@/path/to/selfie.jpg"

# Test background check
curl -X POST http://localhost:5004/api/verification/background-check/create \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "dateOfBirth": "1990-01-15",
    "licenseNumber": "DL123456",
    "licenseState": "GA"
  }'
```

## 🔑 API Keys Setup

### AWS Rekognition
1. Create AWS account
2. Enable Rekognition service
3. Create IAM user with Rekognition permissions
4. Add credentials to `.env`

### Checkr (Background Checks)
1. Sign up at https://checkr.com
2. Get API key from dashboard
3. Add to `.env` as `CHECKR_API_KEY`
4. Configure webhook URL

### AAMVA (DMV Verification)
1. Contact AAMVA for API access
2. Complete verification process
3. Add credentials to `.env`

## 📈 Scaling

### Horizontal Scaling
```bash
# Run multiple instances
pm2 start index.js -i 4

# Or with Docker
docker-compose up --scale verification-service=4
```

### Load Balancing
Use nginx or AWS ELB to distribute traffic across instances.

### Queue Processing
Bull queues with Redis for async processing:
```javascript
// Jobs are automatically queued for:
- Image processing
- Face recognition
- Background checks
```

## 🐳 Docker

```bash
# Build image
docker build -t joltcab-verification .

# Run container
docker run -p 5004:5004 \
  --env-file .env \
  joltcab-verification

# With docker-compose
docker-compose up verification-service
```

## 📝 Environment Variables

See `.env.example` for complete list of required variables.

**Critical Variables:**
- `AWS_ACCESS_KEY_ID` - AWS credentials
- `AWS_SECRET_ACCESS_KEY` - AWS credentials
- `CHECKR_API_KEY` - Background check provider
- `MONGODB_URI` - Database connection
- `REDIS_HOST` - Queue/cache connection

## 🔍 Monitoring

### Health Check
```bash
curl http://localhost:5004/health
```

### Logs
```bash
# View logs
tail -f logs/verification-service.log

# With PM2
pm2 logs verification-service
```

### Metrics
- Request count
- Response times
- Error rates
- Queue length
- API usage costs

## 🚨 Error Handling

The service includes comprehensive error handling:
- Automatic retries for transient failures
- Graceful degradation
- Detailed error logging
- User-friendly error messages

## 💰 Cost Estimation

**Per 1000 drivers:**
- AWS Rekognition: $50-100
- Background Checks: $35,000-50,000
- DMV Verification: $100-500
- Total: ~$35,150-50,600

## 🔒 Security

- All images encrypted at rest
- Secure API communication (HTTPS)
- Rate limiting enabled
- Input validation
- GDPR compliant
- Data retention: 7 years

## 📚 Documentation

- [API Documentation](./docs/API.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 🤝 Support

For issues or questions:
- Email: support@joltcab.com
- Slack: #verification-service

## 📄 License

Proprietary - JoltCab Inc.

---

**Status:** Production Ready ✅
**Version:** 1.0.0
**Last Updated:** 2025-01-07
