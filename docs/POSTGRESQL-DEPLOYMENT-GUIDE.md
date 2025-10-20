# 🚀 PostgreSQL Migration - Production Deployment Guide

## 📋 Overview

This guide covers deploying the new PostgreSQL-based controllers to production with feature flags for safe, gradual rollout.

---

## ✅ What's Been Migrated

**5 New Controller Modules (57 functions total):**

1. **Reports** (8 functions) - Business intelligence & analytics
2. **Referrals** (7 functions) - Viral growth system
3. **Support** (6 functions) - Customer support ticketing
4. **Notifications** (6 functions) - Multi-channel notifications
5. **Settings** (6 functions) - System configuration

---

## 🎯 Deployment Strategy

### Phase 1: Preparation ✅
- [x] PostgreSQL controllers created
- [x] Feature flags configured
- [x] Routes registered in express
- [x] Documentation complete

### Phase 2: Testing (Next Step)
1. **Local Testing:**
   ```bash
   # Enable one feature at a time
   export FEATURE_REPORTS_PG=true
   npm run dev
   # Test reports endpoints
   ```

2. **Integration Tests:**
   ```bash
   npm run test:integration
   ```

### Phase 3: Staged Rollout
1. **Development Environment:**
   ```bash
   USE_POSTGRESQL=true
   ```

2. **Staging Environment:**
   ```bash
   # Enable features individually
   FEATURE_REPORTS_PG=true
   FEATURE_REFERRALS_PG=true
   ```

3. **Production (Gradual):**
   ```bash
   # Week 1: Reports only
   FEATURE_REPORTS_PG=true
   
   # Week 2: Add Referrals
   FEATURE_REFERRALS_PG=true
   
   # Week 3: Add Support & Notifications
   FEATURE_SUPPORT_PG=true
   FEATURE_NOTIFICATIONS_PG=true
   
   # Week 4: Complete migration
   USE_POSTGRESQL=true
   ```

---

## 🔧 Configuration

### Environment Variables

Add to your `.env` file:

```bash
# PostgreSQL Migration Feature Flags
USE_POSTGRESQL=false              # Master switch (overrides all)

# Individual feature flags
FEATURE_REPORTS_PG=false         # Revenue, analytics, dashboards
FEATURE_REFERRALS_PG=false       # Referral codes, rewards
FEATURE_SUPPORT_PG=false         # Support tickets, SLA tracking
FEATURE_NOTIFICATIONS_PG=false   # Push, email, SMS notifications
FEATURE_SETTINGS_PG=false        # System configuration
```

### How Feature Flags Work

1. **Individual Flag:**
   ```bash
   FEATURE_REPORTS_PG=true
   # Only reports use PostgreSQL, rest use MongoDB
   ```

2. **Global Flag:**
   ```bash
   USE_POSTGRESQL=true
   # ALL features use PostgreSQL (overrides individual flags)
   ```

3. **Mixed Mode:**
   ```bash
   FEATURE_REPORTS_PG=true
   FEATURE_REFERRALS_PG=true
   # Reports and Referrals use PostgreSQL, others use MongoDB
   ```

---

## 📡 New API Endpoints

### Reports
```bash
POST /admin/api/reports/revenue      # Revenue analytics
POST /admin/api/reports/realtime     # Real-time dashboard
```

### Referrals
```bash
POST /api/referral/generate    # Generate referral code
POST /api/referral/apply       # Apply referral code
POST /api/referral/stats       # Get referral statistics
POST /api/referral/validate    # Validate referral code
```

### Support
```bash
POST /admin/api/support/create         # Create ticket
POST /admin/api/support/list           # List tickets
POST /admin/api/support/update_status  # Update ticket
```

### Notifications
```bash
POST /admin/api/notifications/send       # Send notification
POST /admin/api/notifications/send_mass  # Mass notification
POST /admin/api/notifications/list       # List notifications
```

### Settings
```bash
POST /admin/api/settings_pg/list         # List all settings
POST /admin/api/settings_pg/get          # Get setting by key
POST /admin/api/settings_pg/update       # Update setting
POST /admin/api/settings_pg/bulk_update  # Bulk update
```

---

## 🧪 Testing

### 1. Manual Testing

**Test Reports:**
```bash
curl -X POST http://localhost:5000/admin/api/reports/revenue \
  -H "Content-Type: application/json" \
  -d '{
    "date_from": "2025-10-01",
    "date_to": "2025-10-14"
  }'
```

**Test Referrals:**
```bash
curl -X POST http://localhost:5000/api/referral/generate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "user_type": "user"
  }'
```

### 2. Automated Testing

Create test file `tests/postgresql-integration.test.js`:
```javascript
const request = require('supertest');
const app = require('../server');

describe('PostgreSQL Features', () => {
  
  describe('Reports', () => {
    it('should get revenue report', async () => {
      const res = await request(app)
        .post('/admin/api/reports/revenue')
        .send({ date_from: '2025-10-01', date_to: '2025-10-14' });
      expect(res.body.success).toBe(true);
    });
  });

  describe('Referrals', () => {
    it('should generate referral code', async () => {
      const res = await request(app)
        .post('/api/referral/generate')
        .send({ user_id: 1, user_type: 'user' });
      expect(res.body.success).toBe(true);
    });
  });

});
```

Run tests:
```bash
npm test
```

---

## 🔄 Rollback Plan

If issues occur, rollback is instant:

### 1. Disable Feature Flag
```bash
# In .env, set to false:
FEATURE_REPORTS_PG=false
# Restart server - instantly reverts to MongoDB
```

### 2. Emergency Rollback
```bash
# Disable all PostgreSQL features
USE_POSTGRESQL=false
# Restart server
```

### 3. Rollback Changes (if needed)
The Replit platform includes automatic checkpoints. Use the Rollback feature in the UI to restore to a previous checkpoint.

---

## 📊 Monitoring

### Key Metrics to Track

1. **Response Times:**
   - Monitor PostgreSQL query performance
   - Compare with MongoDB baseline

2. **Error Rates:**
   - Track failed requests by feature
   - Monitor database connection errors

3. **Feature Adoption:**
   - % of requests using PostgreSQL
   - User feedback on new features

### Logging

Add to your monitoring:
```javascript
// In each controller
console.log('[PostgreSQL] Reports endpoint called', { 
  feature: 'reports',
  timestamp: new Date(),
  duration: responseTime 
});
```

---

## ⚠️ Important Notes

### Database Requirements
- PostgreSQL database must be running and accessible
- All 41 tables must exist (run `npm run db:push` if needed)
- Database schema version must match Drizzle schema

### Performance Considerations
- PostgreSQL queries are optimized with JOINs (no N+1)
- Proper indexes on all foreign keys
- Pagination on all list endpoints

### Security
- All queries use parameterized statements (SQL injection safe)
- Feature flags provide additional security layer
- bcrypt for password hashing

---

## 🚨 Troubleshooting

### Issue: Feature flag not working
**Solution:**
```bash
# Verify environment variable is set
echo $FEATURE_REPORTS_PG

# Restart server after changing .env
pm2 restart joltcab
```

### Issue: Database connection error
**Solution:**
```bash
# Verify PostgreSQL connection
npm run db:check

# Check DATABASE_URL is correct
echo $DATABASE_URL
```

### Issue: Missing tables
**Solution:**
```bash
# Push schema to database
npm run db:push --force
```

---

## 📝 Checklist

Before going to production:

- [ ] All environment variables configured
- [ ] PostgreSQL database accessible
- [ ] Schema pushed to database (`npm run db:push`)
- [ ] Feature flags tested individually
- [ ] Integration tests passing
- [ ] Monitoring/logging configured
- [ ] Rollback plan tested
- [ ] Team trained on new endpoints
- [ ] Documentation reviewed

---

## 🎉 Success Criteria

Migration is successful when:

1. ✅ All 5 features working with PostgreSQL
2. ✅ No performance degradation
3. ✅ Error rate < 0.1%
4. ✅ 100% feature parity with MongoDB
5. ✅ Positive user feedback

---

**Last Updated:** October 14, 2025  
**Status:** Ready for Testing  
**Next Step:** Integration Testing & Staging Deployment
