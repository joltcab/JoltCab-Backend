# 🚖 JoltCab - Comprehensive Ride-Sharing Platform

![JoltCab](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-20.x-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![License](https://img.shields.io/badge/License-Proprietary-red)

> A complete ride-sharing ecosystem with AI-powered features, WhatsApp integration, and multilingual support.

## 🌟 Features

### Core Platform
- ✅ **Multi-role System**: Users, Drivers, Dispatchers, Partners, Corporate, Hotel Staff
- ✅ **Real-time Tracking**: Socket.IO powered live location updates
- ✅ **Payment Processing**: Stripe integration supporting 135+ currencies
- ✅ **Referral System**: Built-in referral code functionality
- ✅ **2FA Authentication**: Enhanced security with two-factor authentication

### 🤖 AI-Powered Features
- **Dynamic Pricing**: Real-time price adjustments based on demand, weather, and traffic
- **Intelligent Driver Matching**: Smart assignment considering proximity, ratings, and traffic
- **Multilingual Support Chatbot**: 24/7 AI assistance in Spanish and English

### 📱 WhatsApp Integration
- Conversational taxi booking via Twilio
- Location sharing support
- Real-time ride status notifications
- Natural language processing for pickup locations

### 💬 Support Center
- Modern help center with 6 departments
- 24+ FAQs organized by category
- Real-time search functionality
- Integrated AI chat widget with bilingual support

## 🏗️ Architecture

### Tech Stack
- **Backend**: Node.js 20.x + Express 4.x
- **Databases**: 
  - PostgreSQL (Neon) - Primary database with 41 tables
  - MongoDB - Legacy settings (being migrated)
  - Redis - Caching and session management
- **Real-time**: Socket.IO 4.x with Redis adapter
- **ORM**: Drizzle ORM for PostgreSQL, Mongoose for MongoDB
- **Frontend**: EJS templates with Tailwind CSS v4
- **AI**: OpenAI GPT-4o/GPT-4o-mini via Replit AI Integrations

### Database Schema
- **Users & Authentication**: Firebase Admin SDK, JWT, OAuth (Google, Facebook)
- **Trip Management**: 41 comprehensive tables with geospatial support
- **Payment System**: Stripe Payment Intents, refunds, invoicing
- **Support System**: Tickets, departments, FAQ system
- **Analytics**: Trip history, earnings, reports

## 🚀 Quick Start

### Prerequisites
- Node.js 20.x or higher
- PostgreSQL 15+
- MongoDB 7.0+
- Redis 7.0+

### Installation

```bash
# Clone the repository
git clone https://github.com/joltcab/joltcab-backend.git
cd joltcab-backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials

# Run database migrations
npm run db:push

# Build CSS
npm run build:css

# Start the application
npm start
```

### Environment Variables

```bash
# Server
NODE_ENV=development
PORT=5000

# PostgreSQL (Neon)
DATABASE_URL=postgresql://user:password@host:5432/joltcab

# MongoDB
MONGODB_URI=mongodb://localhost:27017/joltcab

# Redis
REDIS_URL=redis://localhost:6379

# Twilio (WhatsApp)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx

# Firebase Admin SDK
# Place serviceAccountKey.json in config/firebase/

# Google Maps API
GOOGLE_MAPS_API_KEY=your_key
```

## 📦 Deployment

### Deploy on Replit (Recommended)

1. Click the "Deploy" button in Replit
2. Select "Reserved VM"
3. Configure machine power (start with 1x)
4. Verify all secrets are set
5. Click "Deploy"

Your app will be live at `https://your-project.replit.app` in 2-3 minutes.

### Deploy on Google Cloud VM

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for detailed instructions.

## 🗂️ Project Structure

```
joltcab-backend/
├── app/
│   ├── controllers/          # Route controllers
│   ├── models/              # Mongoose models (MongoDB)
│   ├── routes/              # Express routes
│   ├── services/            # Business logic & AI services
│   ├── middleware/          # Custom middleware
│   └── views/               # EJS templates
├── config/
│   ├── config.js            # Environment configuration
│   ├── firebase/            # Firebase Admin SDK
│   └── mongoose.js          # MongoDB connection
├── shared/
│   └── schema.ts            # Drizzle ORM schema (PostgreSQL)
├── public/
│   ├── css/                 # Compiled Tailwind CSS
│   ├── js/                  # Client-side JavaScript
│   └── images/              # Static assets
├── scripts/                 # Utility scripts
├── docs/                    # Documentation
└── start.sh                 # Application startup script
```

## 🎯 Key Endpoints

### API Endpoints

```bash
# AI Services
POST /api/ai/dynamic-pricing        # Get dynamic price for trip
POST /api/ai/match-driver           # Find optimal driver
POST /api/ai/support-chat           # AI chatbot interaction

# WhatsApp
POST /whatsapp/webhook              # Twilio webhook

# Authentication
POST /admin/auth/verify             # Firebase admin login
POST /user/login                    # User authentication

# Trips
POST /api/trips/create              # Create new trip
GET  /api/trips/:id                 # Get trip details

# Support
GET  /support                       # Support center page
POST /admin/api/support/create      # Create support ticket
```

## 📊 Features Documentation

- [AI Integration Guide](./docs/AI-INTEGRATION.md)
- [Chat Widget Integration](./docs/CHAT-WIDGET-INTEGRATION.md)
- [WhatsApp Bot Setup](./docs/WHATSAPP-INTEGRATION.md)
- [Database Schema](./docs/DATABASE-SCHEMA.md)
- [API Documentation](./docs/API-REFERENCE.md)

## 🔒 Security

- ✅ Firebase Authentication with Admin SDK
- ✅ JWT token-based API authentication
- ✅ RBAC (Role-Based Access Control) with 8 roles
- ✅ Two-Factor Authentication (2FA)
- ✅ Stripe PCI-compliant payment processing
- ✅ Environment-based configuration
- ✅ Helmet.js security headers
- ✅ Rate limiting on API endpoints

## 🌍 Internationalization

- Spanish (es) - Primary language
- English (en) - Full support
- Powered by i18next with file-based backend

## 🧪 Testing

```bash
# Run tests
npm test

# Test AI endpoints
npm run test:ai

# Test database connection
npm run test:db
```

## 📈 Monitoring & Analytics

- Real-time trip tracking dashboard
- Driver earnings reports
- User activity analytics
- Payment transaction history
- Support ticket metrics

## 🤝 Contributing

This is a proprietary project. Contact the maintainers for contribution guidelines.

## 📄 License

Proprietary - All rights reserved

## 👥 Team

Developed by JoltCab Team

## 📞 Support

- **Technical Support**: support@joltcab.com
- **Documentation**: [docs/](./docs/)
- **Issues**: Contact development team

---

**Version**: 2.0.0  
**Last Updated**: October 2025  
**Status**: Production Ready ✅
