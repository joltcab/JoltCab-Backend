# PostgreSQL Migration Status

## ✅ Phase 1: COMPLETED (October 2025)

### Infrastructure ✅
- [x] PostgreSQL database provisioned (Neon Serverless)
- [x] Drizzle ORM installed and configured
- [x] Database connection established (`db/index.ts`)
- [x] Drizzle config created (`drizzle.config.ts`)
- [x] NPM scripts added (`db:push`, `db:migrate`, `db:studio`)

## ✅ Phase 2 (Part 1): COMPLETED (October 2025)

### Critical Tables Added ✅
**9 Additional Tables Created with Full Foreign Keys:**

12. **service_types** - Vehicle service types (UberX, UberXL, etc.)
    - ✅ Foreign Keys: cityId → cities.id, countryId → countries.id
    - ✅ Fare configuration (base, per mile, per minute, minimum, cancellation)
    - ✅ Commission and capacity settings

13. **zones** - Geographic zones for provider queuing
    - ✅ Foreign Keys: cityId → cities.id, countryId → countries.id
    - ✅ JSON: zone boundary locations (lat/lng array)

14. **vehicles** - Vehicle master data
    - ✅ Foreign Keys: serviceTypeId → serviceTypes.id
    - ✅ Vehicle details (model, year, color, plate number)

15. **provider_vehicles** - Many-to-many provider-vehicle relationship
    - ✅ Foreign Keys: providerId → providers.id, vehicleId → vehicles.id
    - ✅ Primary vehicle tracking

16. **documents** - Required document types
    - ✅ Foreign Keys: countryId → countries.id, cityId → cities.id
    - ✅ Requirement and expiry settings

17. **user_documents** - User/provider document uploads
    - ✅ Foreign Keys: userId → users.id, providerId → providers.id, documentId → documents.id
    - ✅ Verification status tracking

18. **surge_hours** - Dynamic pricing/surge configuration
    - ✅ Foreign Keys: cityId → cities.id, countryId → countries.id, serviceTypeId → serviceTypes.id
    - ✅ Time-based surge multipliers

19. **cancellation_reasons** - Predefined cancellation reasons
    - ✅ User/provider specific reasons

20. **admin_settings** - Global application settings
    - ✅ Key-value configuration store
    - ✅ API keys, feature flags, etc.

21. **trip_services** - Trip-specific service configuration
    - ✅ Foreign Keys: tripId → trips.id, serviceTypeId → serviceTypes.id, cityId → cities.id
    - ✅ Pricing details per trip (base fare, per-mile, surge, taxes)

22. **trip_locations** - Real-time trip location tracking
    - ✅ Foreign Keys: tripId → trips.id
    - ✅ Geospatial tracking (provider start, trip start, trip end locations)
    - ✅ Google Maps path data

23. **airports** - Airport zones for special pickup/dropoff
    - ✅ Foreign Keys: cityId → cities.id
    - ✅ KML zone boundaries (polygon coordinates)

24. **corporates** - Corporate/business user accounts
    - ✅ Foreign Keys: countryId → countries.id
    - ✅ Wallet management and bank account details

25. **hotels** - Hotel partner accounts
    - ✅ Foreign Keys: countryId → countries.id, cityId → cities.id
    - ✅ Geospatial location (lat/lng)

26. **partners** - Partner/fleet owner accounts
    - ✅ Foreign Keys: countryId → countries.id, cityId → cities.id
    - ✅ Vehicle details, wallet, bank accounts

27. **dispatchers** - Dispatcher/operator accounts
    - ✅ Foreign Keys: countryId → countries.id, cityId → cities.id
    - ✅ Basic user info for dispatchers

28. **cards** - Saved payment cards (Stripe)
    - ✅ Foreign Keys: userId → users.id
    - ✅ Payment tokens, card type, last 4 digits, default card flag

29. **bank_details** - Bank account information
    - ✅ Polymorphic holder (bankHolderType + bankHolderId)
    - ✅ International banking fields (SWIFT, unique codes)

30. **transfer_history** - Payment transfer records
    - ✅ Foreign Keys: countryId → countries.id
    - ✅ Transfer status tracking, error logging (JSON)

31. **emergency_contact_details** - Emergency contacts for users
    - ✅ Foreign Keys: userId → users.id
    - ✅ Auto-share ride details flag

32. **information** - FAQ/general information pages
    - ✅ No foreign keys (standalone content)
    - ✅ Supports file attachments

33. **languages** - Supported platform languages
    - ✅ Language code (ISO codes like 'en', 'es')
    - ✅ Unique ID for tracking

34. **user_promo_used** - Promo code usage tracking
    - ✅ Foreign Keys: userId → users.id, promoId → promo_codes.id, tripId → trips.id
    - ✅ Currency conversion tracking

35. **support_tickets** - Customer support ticketing system
    - ✅ Foreign Keys: userId → users.id, providerId → providers.id, assignedTo → admins.id, escalatedTo → admins.id, relatedTripId → trips.id, relatedPaymentId → payment_transactions.id
    - ✅ Complex JSON fields: messages, attachments, tags
    - ✅ SLA tracking (response time, resolution time)

36. **email_details** - Email templates for system emails
    - ✅ No foreign keys (template storage)
    - ✅ Unique IDs for template identification

37. **sms_details** - SMS templates for system messages
    - ✅ No foreign keys (template storage)
    - ✅ Unique IDs for template identification

38. **admin_notifications** - Real-time admin notifications
    - ✅ Foreign Keys: userId → users.id, providerId → providers.id, tripId → trips.id
    - ✅ Read/unread tracking with timestamps
    - ✅ Type categorization with indexes

39. **admin_notification_settings** - Admin notification preferences
    - ✅ Foreign Keys: adminId → admins.id (unique)
    - ✅ Complex JSON: enabled_notifications (12 types), quiet_hours
    - ✅ Frequency and delivery preferences

40. **provider_daily_earnings** - Daily earnings reports for drivers
    - ✅ Foreign Keys: providerId → providers.id
    - ✅ Comprehensive financial tracking (23+ financial fields)
    - ✅ Multi-currency support (admin currency conversion)

41. **provider_weekly_earnings** - Weekly earnings aggregates
    - ✅ Foreign Keys: providerId → providers.id
    - ✅ Date range tracking (start/end dates)
    - ✅ References to daily earnings (JSON array)

### Schema Design ✅
**41 Total Tables with Full Referential Integrity:**

1. **users** - Main user entity
   - ✅ Foreign Keys: referredBy → users.id, currentTripId → trips.id
   - ✅ Geolocation: homeLocationLat/Lng, workLocationLat/Lng
   - ✅ Indexes: email, phone, country, referral_code

2. **providers** - Driver/provider entity  
   - ✅ Foreign Keys: cityid → cities.id, countryId → countries.id, referredBy → providers.id
   - ✅ Geolocation: providerLocationLat/Lng, providerPreviousLocationLat/Lng
   - ✅ Indexes: country+service+type, device info

3. **trips** - Ride/trip entity
   - ✅ Foreign Keys: userId → users.id, providerId → providers.id, confirmedProvider → providers.id, currentProvider → providers.id, promoId → promoCodes.id
   - ✅ Geolocation: sourceLocationLat/Lng, destinationLocationLat/Lng, providerLocationLat/Lng
   - ✅ Indexes: userId, providerId, status, createdAt

4. **countries** - Country master data
   - ✅ All business logic fields (referrals, phone number config, timezones)
   - ✅ Indexes: countryname + isBusiness

5. **cities** - City master data
   - ✅ Foreign Keys: countryId → countries.id
   - ✅ Geolocation: cityLatLongLat/Lng
   - ✅ Payment and business config fields

6. **admins** - Admin users
   - ✅ Full RBAC support with roleId
   - ✅ 2FA fields, session management
   - ✅ Indexes: email, username

7. **roles** - Admin roles
   - ✅ Permission system with JSON field
   - ✅ System roles flagging

8. **promo_codes** - Promotional codes
   - ✅ Foreign Keys: countryId → countries.id
   - ✅ Expiry and usage tracking
   - ✅ Indexes: promocode + country, state, expiry

9. **reviews** - Trip ratings
   - ✅ Foreign Keys: tripId → trips.id, userId → users.id, providerId → providers.id
   - ✅ Separate user and provider ratings

10. **wallet_history** - Wallet transactions
    - ✅ Foreign Keys: userId → users.id, providerId → providers.id, tripId → trips.id
    - ✅ Transaction tracking

11. **payment_transactions** - Payment records
    - ✅ Foreign Keys: tripId → trips.id, userId → users.id, providerId → providers.id
    - ✅ Gateway, status, error tracking

### Data Migration Tools ✅
- [x] Migration script created (`scripts/migrate-mongo-to-postgres.js`)
- [x] Mongoose connection handling
- [x] ObjectId → Integer mapping
- [x] Geolocation conversion ([lng, lat] → lat/lng fields)
- [x] Sequence reset logic (prevents ID conflicts)
- [x] **Boolean preservation fixed** (uses `??` instead of `||` to prevent false → true conversion)
- [x] NPM command: `npm run db:migrate`

### Developer Tools ✅
- [x] Query helper created (`db/queries.ts`)
- [x] Example queries for all main entities
- [x] Migration examples (Mongoose → Drizzle)
- [x] Geospatial query examples (Haversine formula)
- [x] **Auth helpers created** (`db/auth-helpers.ts`)
  - User authentication (find by email, phone, social ID, token)
  - Provider authentication (same queries)
  - Admin authentication (find by email, username, token)
  - Utility functions (password hashing, token generation, unique ID generation)
  - Ready for gradual controller migration

### Documentation ✅
- [x] replit.md updated with PostgreSQL info
- [x] Schema comments and documentation
- [x] Migration guide in queries.ts

---

## 🔄 Phase 2: TODO (Next Steps)

### Remaining Tables (40+)
These tables need to be added to complete the schema:

**Documents & Verification:**
- ~~documents~~ ✅
- ~~user_documents~~ ✅
- provider_document (specific provider docs)
- provider_vehicle_document  
- partner_vehicle_document

**Locations & Zones:**
- airport
- airporttocity
- cityzone
- citytocity
- redzone_area
- zonevalue
- ~~service_types~~ ✅
- ~~zones~~ ✅
- ~~vehicles~~ ✅
- ~~provider_vehicles~~ ✅

**Trip Details:**
- trip_service
- trip_location
- citytype
- type

**User Types:**
- corporate
- hotel
- partner
- dispatcher

**Financial:**
- card
- bank_detail
- transfer_history

**Communication:**
- email_detail
- sms_detail  
- support_ticket
- information
- languages

**Analytics:**
- provider_daily_analytic
- provider_daily_earning
- provider_weekly_earning
- partner_weekly_earning
- activity_log

**Other:**
- task
- emergency_contact_detail
- admin_settings
- admin_notification
- admin_notification_settings

### Controller Updates
**Pattern:** Replace Mongoose queries with Drizzle

```javascript
// BEFORE (Mongoose)
const user = await User.findOne({ email: email });

// AFTER (Drizzle)
const user = await findUserByEmail(email);
```

**Priority Order:**
1. User controllers (`app/user_controllers/*.js`)
2. Provider controllers (`app/provider_controllers/*.js`)
3. Trip/booking controllers
4. Admin controllers (`app/admin_controllers/*.js`)
5. Remaining controllers

### Geolocation Enhancement
- [ ] Install PostGIS extension
- [ ] Migrate lat/lng to PostGIS geometry columns
- [ ] Update geospatial queries to use PostGIS functions
- [ ] Performance testing with large datasets

### Testing & Validation
- [ ] Run data migration on development database
- [ ] Verify data integrity (counts, relationships)
- [ ] Test critical workflows:
  - User registration/login
  - Driver signup/approval
  - Trip booking flow
  - Payment processing
  - Geolocation matching
- [ ] Performance benchmarking
- [ ] Gradual rollout plan

### Deployment
- [ ] Update start.sh (remove MongoDB startup eventually)
- [ ] Environment variables check
- [ ] Backup strategy
- [ ] Rollback plan
- [ ] Update deployment config

---

## ⚠️ Known Limitations (Phase 1)

### Incomplete Foreign Keys
Some integer fields do NOT have `.references()` because parent tables don't exist yet:

**In providers table:**
- `serviceType` - needs `service_types` table
- `admintypeid` - needs clarification on reference
- `zoneQueueId` - needs `zones` table

**In trips table:**  
- `serviceTypeId` - needs `service_types` table
- `carRentalId` - needs `car_rentals` table (if applicable)
- `userTypeId` - may reference `types` or user types
- `providerTypeId` - may reference `types` or provider types
- `tripServiceCityTypeId` - needs `trip_service_city_types` table

**Resolution:** These will get `.references()` added in Phase 2 when parent tables are migrated.

### Partial Data Migration
The migration script currently only migrates:
- Countries
- Cities  
- Users

**TODO:** Add migration functions for:
- Providers
- Trips
- Admins
- Promo Codes
- Reviews
- Wallet History
- Payment Transactions

---

## 🎯 Success Criteria

### Phase 1 ✅ (Current)
- [x] PostgreSQL running and accessible
- [x] 11 core tables with proper schema
- [x] Foreign keys for primary relationships
- [x] Migration script framework ready
- [x] Query helper with examples

### Phase 2 (Next)
- [ ] All 50+ tables migrated
- [ ] All foreign keys defined
- [ ] Full data migration successful
- [ ] Critical controllers updated
- [ ] Basic functionality tested

### Phase 3 (Final)
- [ ] All controllers updated
- [ ] PostGIS geolocation working
- [ ] Full test suite passing
- [ ] MongoDB removed from stack
- [ ] Production deployment ready

---

## 📊 Migration Commands

```bash
# Push schema changes to PostgreSQL
npm run db:push

# Force push (if there are type conflicts)
npm run db:push -- --force

# Migrate data from MongoDB to PostgreSQL
npm run db:migrate

# Open Drizzle Studio (database GUI)
npm run db:studio
```

---

## 🔐 Security Notes

- All passwords properly hashed
- Foreign key constraints enforce data integrity
- No secrets in codebase (use environment variables)
- Migration script uses connection pooling
- Prepared statements prevent SQL injection

---

## 💡 Developer Notes

**Why PostgreSQL over MongoDB?**
1. ✅ Native transactions (ACID compliance)
2. ✅ True referential integrity with foreign keys
3. ✅ Superior geospatial queries (PostGIS)
4. ✅ Better for financial/transactional data
5. ✅ Native auto-increment (no plugins needed)
6. ✅ Replit integration with rollback support

**Why Drizzle over Prisma?**
1. ✅ Lighter and faster
2. ✅ Better TypeScript inference
3. ✅ More flexible SQL queries
4. ✅ Direct SQL when needed
5. ✅ Smaller bundle size

---

Last Updated: October 14, 2025
